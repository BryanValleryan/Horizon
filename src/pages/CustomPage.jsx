import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MapBase, { MAP_H, MAP_W } from "../components/BaseMap";
import { useMapViewport } from "../hooks/useMapViewport";
import {
  AddPinIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  CompassResetIcon,
  CursorIcon,
  DownloadIcon,
  GridIcon,
  LinkRouteIcon,
  MinusIcon,
  PauseIcon,
  PinIcon,
  PlayIcon,
  PlusIcon,
  SidebarPanelIcon,
  StopIcon,
  SwapIcon,
  TagIcon,
  TrashIcon,
  UploadIcon,
  VolumeIcon,
} from "../components/Icons";

const STORAGE_KEY = "jejak_nusantara_custom_v1";
const AUTOPLAY_MS = 5000;
const TITLE_MAX = 60;
const DESC_MAX = 600;

const EMPTY = { points: [], routes: [], seq: 1 };

/* ---------------------------------------------------------------- *
 * Data: validasi, penyimpanan, urutan presentasi
 * ---------------------------------------------------------------- */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round1 = (v) => Math.round(v * 10) / 10;

function sanitize(raw) {
  if (!raw || typeof raw !== "object") return { ...EMPTY };
  const points = (Array.isArray(raw.points) ? raw.points : [])
    .filter(
      (p) =>
        p &&
        typeof p.id === "string" &&
        Number.isFinite(p.x) &&
        Number.isFinite(p.y)
    )
    .map((p) => ({
      id: p.id,
      x: clamp(p.x, 0, MAP_W),
      y: clamp(p.y, 0, MAP_H),
      title: String(p.title ?? "").slice(0, TITLE_MAX),
      desc: String(p.desc ?? "").slice(0, DESC_MAX),
    }));
  const ids = new Set(points.map((p) => p.id));
  const routes = (Array.isArray(raw.routes) ? raw.routes : [])
    .filter(
      (r) =>
        r &&
        typeof r.id === "string" &&
        ids.has(r.from) &&
        ids.has(r.to) &&
        r.from !== r.to
    )
    .map((r) => ({
      id: r.id,
      from: r.from,
      to: r.to,
      title: String(r.title ?? "").slice(0, TITLE_MAX),
      desc: String(r.desc ?? "").slice(0, DESC_MAX),
    }));
  const maxN = [...points, ...routes].reduce((m, it) => {
    const n = parseInt(it.id.slice(1), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 0);
  return { points, routes, seq: maxN + 1 };
}

function loadCustom() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

/**
 * Urutan langkah: titik awal -> jalur keluar -> titik tujuan -> dst.
 * Percabangan ditelusuri satu per satu; titik yang tidak terjangkau
 * ditampilkan setelah penelusuran selesai.
 */
function buildSteps(points, routes, startId) {
  const steps = [];
  const seenP = new Set();
  const seenR = new Set();

  const walk = (pid) => {
    seenP.add(pid);
    steps.push({ type: "point", id: pid });
    for (const r of routes) {
      if (r.from !== pid || seenR.has(r.id)) continue;
      seenR.add(r.id);
      steps.push({ type: "route", id: r.id });
      if (!seenP.has(r.to)) walk(r.to);
    }
  };

  if (points.some((p) => p.id === startId)) walk(startId);
  for (const p of points) {
    if (seenP.has(p.id)) continue;
    seenP.add(p.id);
    steps.push({ type: "point", id: p.id });
  }
  for (const r of routes) {
    if (seenR.has(r.id)) continue;
    seenR.add(r.id);
    steps.push({ type: "route", id: r.id });
  }
  return steps;
}

/** Garis melengkung berpanah antar dua titik (mengikuti tangen kurva & berhenti sebelum tepi titik). */
function routeGeometry(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bend = len < 18 ? 0 : Math.min(45, len * 0.18);
  const cx = (a.x + b.x) / 2 - uy * bend;
  const cy = (a.y + b.y) / 2 + ux * bend;

  const sdx = cx - a.x;
  const sdy = cy - a.y;
  const slen = Math.hypot(sdx, sdy) || 1;
  const startPad = Math.min(7, len * 0.25);
  const sx = a.x + (sdx / slen) * startPad;
  const sy = a.y + (sdy / slen) * startPad;

  const edx = b.x - cx;
  const edy = b.y - cy;
  const elen = Math.hypot(edx, edy) || 1;
  const endPad = Math.min(10, len * 0.35);
  const ex = b.x - (edx / elen) * endPad;
  const ey = b.y - (edy / elen) * endPad;

  return {
    d: `M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`,
    lx: 0.25 * sx + 0.5 * cx + 0.25 * ex,
    ly: 0.25 * sy + 0.5 * cy + 0.25 * ey,
  };
}

const LAYER_ITEMS = [
  { key: "labels", label: "Label Peta", desc: "tahun dan nama", Icon: TagIcon },
  { key: "grid", label: "Grid Koordinat Laut", desc: "garis lintang dan bujur", Icon: GridIcon },
];

const MODES = [
  { key: "edit", label: "Edit" },
  { key: "view", label: "Lihat" },
  { key: "present", label: "Presentasi" },
];

const TOOLS = [
  { key: "select", label: "Pilih & Geser", Icon: CursorIcon },
  { key: "add", label: "Tambah Titik", Icon: AddPinIcon },
  { key: "link", label: "Hubungkan", Icon: LinkRouteIcon },
];

const TOOL_HINTS = {
  select: "Klik titik/jalur untuk memilih. Drag titik untuk memindahkannya, atau gunakan tombol panah.",
  add: "Klik atau sentuh peta untuk menambah titik. Bisa juga dengan tombol “Tambah di tengah peta”.",
  link: "Klik titik asal, lalu klik titik tujuan untuk membuat jalur berpanah.",
};

const btnBase =
  "min-h-[44px] sm:min-h-[36px] px-3 border font-mono text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson disabled:opacity-40 disabled:cursor-not-allowed";
const btnPlain = `${btnBase} border-rule bg-sheet text-ink hover:bg-paper`;
const btnDanger = `${btnBase} border-rule bg-sheet text-crimson hover:bg-paper`;
const btnPrimary = `${btnBase} border-rule bg-brown text-sheet hover:opacity-90`;
const sectionTitle =
  "font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted font-semibold mb-2.5";
const fieldClass =
  "w-full border border-rule bg-paper px-2.5 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-crimson";

export default function CustomPage() {
  const [data, setData] = useState(() => loadCustom());
  const [mode, setMode] = useState("edit");
  const [tool, setTool] = useState("select");
  const [selected, setSelected] = useState(null); // { type: "point" | "route", id }
  const [linkFrom, setLinkFrom] = useState(null);
  const [notice, setNotice] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [layers, setLayers] = useState({ labels: true, grid: true });

  // Presentasi
  const [startId, setStartId] = useState("");
  const [steps, setSteps] = useState(null); // null = belum dimulai
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const {
    svgRef,
    viewport,
    boxRef,
    isPanning,
    panHandlers,
    wasDragged,
    zoomBy,
    resetView,
    clientToSvg,
  } = useMapViewport();

  const fileRef = useRef(null);
  const dragRef = useRef(null);
  const { points, routes } = data;

  const pointById = useMemo(() => new Map(points.map((p) => [p.id, p])), [points]);
  const routeById = useMemo(() => new Map(routes.map((r) => [r.id, r])), [routes]);
  const pointNo = useMemo(() => new Map(points.map((p, i) => [p.id, i + 1])), [points]);

  const pointName = useCallback(
    (id) => {
      const p = pointById.get(id);
      return p ? p.title.trim() || `Titik ${pointNo.get(id)}` : "?";
    },
    [pointById, pointNo]
  );
  const routeName = useCallback(
    (r) => r.title.trim() || `${pointName(r.from)} → ${pointName(r.to)}`,
    [pointName]
  );

  /* ---------- penyimpanan otomatis ---------- */
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* kuota penuh / mode privat */
    }
  }, [data]);

  /* ---------- suara ---------- */
  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => () => stopSpeech(), [stopSpeech]);

  const speak = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setNotice("Device ini belum mendukung fitur suara bawaan.");
      return;
    }
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = 0.98;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => {
      setIsSpeaking(false);
      setNotice("Suara Bahasa Indonesia tidak tersedia di perangkat ini.");
    };
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  /* ---------- konfirmasi hapus semua (dua klik) ---------- */
  useEffect(() => {
    if (!confirmClear) return undefined;
    const t = setTimeout(() => setConfirmClear(false), 4000);
    return () => clearTimeout(t);
  }, [confirmClear]);

  /* ---------- Escape: batalkan penghubungan / pilihan ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setLinkFrom(null);
      setNotice("");
      if (mode !== "present") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  /* ---------- putar otomatis presentasi ---------- */
  useEffect(() => {
    if (!playing || !steps) return undefined;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const t = setTimeout(() => {
      stopSpeech();
      setStepIdx((i) => i + 1);
    }, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [playing, steps, stepIdx, stopSpeech]);

  /* ---------- perubahan data ---------- */
  const addPointAt = useCallback(
    (x, y) => {
      const id = `p${data.seq}`;
      setData((d) => ({
        ...d,
        seq: d.seq + 1,
        points: [
          ...d.points,
          { id, x: round1(clamp(x, 10, MAP_W - 10)), y: round1(clamp(y, 10, MAP_H - 10)), title: "", desc: "" },
        ],
      }));
      setSelected({ type: "point", id });
      setNotice("");
    },
    [data.seq]
  );

  const addPointAtCenter = () => {
    const b = boxRef.current;
    // sedikit digeser agar titik baru tidak menumpuk
    const jitter = (points.length % 5) * 6;
    addPointAt(b.x + b.w / 2 + jitter, b.y + b.h / 2 + jitter);
  };

  const movePoint = useCallback((id, x, y) => {
    setData((d) => ({
      ...d,
      points: d.points.map((p) =>
        p.id === id
          ? { ...p, x: round1(clamp(x, 6, MAP_W - 6)), y: round1(clamp(y, 6, MAP_H - 6)) }
          : p
      ),
    }));
  }, []);

  const updateItem = (type, id, patch) => {
    setData((d) =>
      type === "point"
        ? { ...d, points: d.points.map((p) => (p.id === id ? { ...p, ...patch } : p)) }
        : { ...d, routes: d.routes.map((r) => (r.id === id ? { ...r, ...patch } : r)) }
    );
  };

  const deleteSelected = () => {
    if (!selected) return;
    setData((d) =>
      selected.type === "point"
        ? {
            ...d,
            points: d.points.filter((p) => p.id !== selected.id),
            routes: d.routes.filter((r) => r.from !== selected.id && r.to !== selected.id),
          }
        : { ...d, routes: d.routes.filter((r) => r.id !== selected.id) }
    );
    if (linkFrom === selected.id) setLinkFrom(null);
    setSelected(null);
    setNotice(
      selected.type === "point"
        ? "Titik dan jalur yang terhubung dihapus."
        : "Jalur dihapus."
    );
  };

  const reverseRoute = (id) => {
    setData((d) => ({
      ...d,
      routes: d.routes.map((r) => (r.id === id ? { ...r, from: r.to, to: r.from } : r)),
    }));
  };

  const clearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setData({ ...EMPTY });
    setSelected(null);
    setLinkFrom(null);
    setConfirmClear(false);
    setNotice("Semua titik dan jalur dihapus.");
  };

  /* ---------- ekspor / impor ---------- */
  const exportJson = () => {
    const payload = { app: "jejak-nusantara", version: 1, points, routes };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "peta-jejak-nusantara.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setNotice("Peta diekspor ke peta-jejak-nusantara.json.");
  };

  const importJson = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = sanitize(JSON.parse(String(reader.result)));
        if (!next.points.length && !next.routes.length) {
          setNotice("Berkas tidak berisi titik atau jalur yang valid.");
          return;
        }
        setData(next);
        setSelected(null);
        setLinkFrom(null);
        setSteps(null);
        setMode("edit");
        setNotice(`Peta diimpor: ${next.points.length} titik, ${next.routes.length} jalur.`);
      } catch {
        setNotice("Berkas tidak dapat dibaca. Pastikan formatnya JSON hasil ekspor.");
      }
    };
    reader.onerror = () => setNotice("Gagal membaca berkas.");
    reader.readAsText(file);
  };

  /* ---------- interaksi peta ---------- */
  const handlePointActivate = (id) => {
    if (mode === "present") return;
    if (mode === "edit" && tool === "link") {
      if (!linkFrom) {
        setLinkFrom(id);
        setNotice(`Dari “${pointName(id)}”. Sekarang klik titik tujuan.`);
        return;
      }
      if (linkFrom === id) {
        setLinkFrom(null);
        setNotice("Penghubungan dibatalkan.");
        return;
      }
      if (routes.some((r) => r.from === linkFrom && r.to === id)) {
        setNotice("Jalur dengan arah yang sama sudah ada.");
        setLinkFrom(null);
        return;
      }
      const rid = `r${data.seq}`;
      setData((d) => ({
        ...d,
        seq: d.seq + 1,
        routes: [...d.routes, { id: rid, from: linkFrom, to: id, title: "", desc: "" }],
      }));
      setSelected({ type: "route", id: rid });
      setLinkFrom(null);
      setNotice("Jalur dibuat. Isi judul dan penjelasannya di panel samping.");
      return;
    }
    setSelected({ type: "point", id });
  };

  const handleRouteActivate = (id) => {
    if (mode === "present") return;
    if (mode === "edit" && tool === "link") return;
    setSelected({ type: "route", id });
  };

  const handleSvgClick = (e) => {
    if (wasDragged()) return; // klik yang mengikuti geseran peta diabaikan
    if (mode !== "edit") return;
    if (tool === "add") {
      const p = clientToSvg(e.clientX, e.clientY);
      if (p && p.x >= 0 && p.x <= MAP_W && p.y >= 0 && p.y <= MAP_H) addPointAt(p.x, p.y);
    } else if (tool === "select") {
      setSelected(null);
    } else if (tool === "link") {
      setLinkFrom(null);
    }
  };

  const canDrag = mode === "edit" && tool === "select";

  const onPointPointerDown = (e, id) => {
    if (!canDrag || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.stopPropagation(); // jangan memulai geser peta
    dragRef.current = { id, sx: e.clientX, sy: e.clientY, active: false };
  };

  const onPointPointerMove = (e) => {
    const st = dragRef.current;
    if (!st) return;
    if (!st.active) {
      if (Math.hypot(e.clientX - st.sx, e.clientY - st.sy) < 4) return;
      st.active = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* abaikan */
      }
    }
    const p = clientToSvg(e.clientX, e.clientY);
    if (p) movePoint(st.id, p.x, p.y);
  };

  const onPointPointerUp = (e) => {
    if (dragRef.current?.active) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* abaikan */
      }
    }
    dragRef.current = null;
  };

  const onPointKeyDown = (e, id) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handlePointActivate(id);
      return;
    }
    if (!canDrag || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const p = pointById.get(id);
    if (!p) return;
    const step = e.shiftKey ? 12 : 4;
    const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
    const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
    movePoint(id, p.x + dx, p.y + dy);
    setSelected({ type: "point", id });
  };

  /* ---------- gerakkan titik terpilih dengan tombol panah keyboard ---------- */
  useEffect(() => {
    if (!canDrag || selected?.type !== "point") return undefined;
    const pointId = selected.id;
    const onArrowKey = (e) => {
      if (e.defaultPrevented || !e.key.startsWith("Arrow")) return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const p = pointById.get(pointId);
      if (!p) return;
      e.preventDefault();
      const step = e.shiftKey ? 12 : 4;
      const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
      const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
      movePoint(pointId, p.x + dx, p.y + dy);
    };
    window.addEventListener("keydown", onArrowKey);
    return () => window.removeEventListener("keydown", onArrowKey);
  }, [canDrag, selected, pointById, movePoint]);

  /* ---------- presentasi ---------- */
  const changeMode = (m) => {
    if (m === mode) return;
    stopSpeech();
    setPlaying(false);
    setLinkFrom(null);
    setNotice("");
    if (m !== "present") setSteps(null);
    if (m === "present") {
      setSelected(null);
      setStartId((cur) => (pointById.has(cur) ? cur : points[0]?.id ?? ""));
    }
    setMode(m);
  };

  const startPresentation = () => {
    const sid = pointById.has(startId) ? startId : points[0]?.id;
    if (!sid) return;
    const built = buildSteps(points, routes, sid);
    setSteps(built);
    setStepIdx(0);
    setPlaying(false);
    setNotice("");
  };

  const finishPresentation = () => {
    stopSpeech();
    setPlaying(false);
    setSteps(null);
  };

  const goStep = (i) => {
    if (!steps) return;
    stopSpeech();
    setStepIdx(clamp(i, 0, steps.length - 1));
  };

  const activeStep = steps ? steps[stepIdx] : null;

  const visible = useMemo(() => {
    if (mode !== "present" || !steps) return null;
    const pts = new Set();
    const rts = new Set();
    steps.slice(0, stepIdx + 1).forEach((s) => (s.type === "point" ? pts : rts).add(s.id));
    return { pts, rts };
  }, [mode, steps, stepIdx]);

  /* ---------- item yang sedang ditampilkan pada kartu ---------- */
  const activeItem = useMemo(() => {
    const ref = mode === "present" ? activeStep : selected;
    if (!ref) return null;
    if (ref.type === "point") {
      const p = pointById.get(ref.id);
      return p ? { type: "point", item: p, name: pointName(p.id), sub: `Titik ${pointNo.get(p.id)}` } : null;
    }
    const r = routeById.get(ref.id);
    return r
      ? {
          type: "route",
          item: r,
          name: routeName(r),
          sub: r.title.trim() ? `Jalur: ${pointName(r.from)} → ${pointName(r.to)}` : "Jalur",
        }
      : null;
  }, [mode, activeStep, selected, pointById, routeById, pointName, routeName, pointNo]);

  const speakActive = () => {
    if (!activeItem) return;
    const desc = activeItem.item.desc.trim() || "Belum ada penjelasan.";
    speak(`${activeItem.sub}. ${activeItem.name}. ${desc}`);
  };

  const cursorStyle = mode === "edit" && tool === "add" ? "crosshair" : mode === "edit" && tool === "link" ? "pointer" : undefined;
  const selectedPoint = selected?.type === "point" ? pointById.get(selected.id) : null;
  const selectedRoute = selected?.type === "route" ? routeById.get(selected.id) : null;
  const inPresentation = mode === "present" && steps;

  const isPointSelected = (id) =>
    (mode === "present" && activeStep?.type === "point" && activeStep.id === id) ||
    (mode !== "present" && selected?.type === "point" && selected.id === id);
  const isRouteSelected = (id) =>
    (mode === "present" && activeStep?.type === "route" && activeStep.id === id) ||
    (mode !== "present" && selected?.type === "route" && selected.id === id);

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-paper overflow-y-auto md:overflow-hidden">
      {/* ===== AREA PETA ===== */}
      <div className="relative flex-1 min-h-[340px] md:min-h-0 flex flex-col overflow-hidden bg-sea">
        <div className="archival-map archival-map-interactive w-full h-[340px] sm:h-[420px] md:h-full">
          <svg
            ref={svgRef}
            viewBox="0 0 1200 459.57"
            preserveAspectRatio="xMidYMid meet"
            className={isPanning ? "is-panning" : undefined}
            style={cursorStyle ? { cursor: cursorStyle } : undefined}
            role="group"
            aria-label="Peta buatan sendiri"
            {...panHandlers}
            onClick={handleSvgClick}
          >
            <defs>
              <marker id="cust-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill="#4A4238" />
              </marker>
              <marker id="cust-arrow-active" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill="#9E2A2B" />
              </marker>
            </defs>

            <MapBase showGrid={layers.grid} showNames={layers.labels} viewport={viewport} />

            {/* Jalur berpanah */}
            <g>
              {routes.map((r) => {
                const a = pointById.get(r.from);
                const b = pointById.get(r.to);
                if (!a || !b) return null;
                if (visible && !visible.rts.has(r.id)) return null;
                const g = routeGeometry(a, b);
                const sel = isRouteSelected(r.id);
                return (
                  <g
                    key={r.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Jalur dari ${pointName(r.from)} ke ${pointName(r.to)}${r.title ? `: ${r.title}` : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (wasDragged()) return;
                      handleRouteActivate(r.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleRouteActivate(r.id);
                      }
                    }}
                    className="group focus:outline-none"
                    style={{ cursor: mode === "present" ? "default" : "pointer" }}
                  >
                    <path d={g.d} fill="none" stroke="transparent" strokeWidth="14" />
                    <path
                      d={g.d}
                      fill="none"
                      stroke="#FAF5E8"
                      strokeWidth={sel ? "5" : "3.5"}
                      strokeLinecap="round"
                      opacity="0.75"
                    />
                    {!sel && (
                      <path
                        d={g.d}
                        fill="none"
                        stroke="#4A4238"
                        strokeWidth="1.8"
                        strokeDasharray="5 5"
                        opacity="0.7"
                        markerEnd="url(#cust-arrow)"
                        className="group-hover:opacity-100"
                      />
                    )}
                    {sel && (
                      <path
                        d={g.d}
                        fill="none"
                        stroke="#9E2A2B"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        markerEnd="url(#cust-arrow-active)"
                        className={mode === "present" ? "map-route-active" : undefined}
                      />
                    )}
                    {layers.labels && r.title.trim() && (
                      <text
                        x={g.lx}
                        y={g.ly - 4}
                        textAnchor="middle"
                        fill="#9E2A2B"
                        fontSize="8.5"
                        fontStyle="italic"
                        fontFamily="Lora, Georgia, serif"
                        paintOrder="stroke"
                        stroke="#FAF5E8"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        pointerEvents="none"
                      >
                        {r.title}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Titik */}
            <g>
              {points.map((p) => {
                if (visible && !visible.pts.has(p.id)) return null;
                const sel = isPointSelected(p.id);
                const isFrom = linkFrom === p.id;
                const fill = sel ? "#9E2A2B" : isFrom ? "#2D6A4F" : "#904D00";
                return (
                  <g
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Titik ${pointNo.get(p.id)}: ${pointName(p.id)}`}
                    onPointerDown={(e) => onPointPointerDown(e, p.id)}
                    onPointerMove={onPointPointerMove}
                    onPointerUp={onPointPointerUp}
                    onPointerCancel={onPointPointerUp}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (wasDragged()) return;
                      handlePointActivate(p.id);
                    }}
                    onKeyDown={(e) => onPointKeyDown(e, p.id)}
                    className="focus:outline-none"
                    style={{ cursor: canDrag ? "move" : mode === "present" ? "default" : "pointer" }}
                  >
                    <circle cx={p.x} cy={p.y} r="13" fill="transparent" />
                    {(sel || isFrom) && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="8.5"
                        fill="none"
                        stroke={isFrom ? "#2D6A4F" : "#9E2A2B"}
                        strokeWidth="2"
                        className="map-pin-pulse"
                      />
                    )}
                    <circle cx={p.x} cy={p.y} r={sel ? 7.4 : 6} fill={fill} stroke="#FAF5E8" strokeWidth="1.8" />
                    <text
                      x={p.x}
                      y={p.y + 2.8}
                      textAnchor="middle"
                      fill="#FAF5E8"
                      fontSize="7.4"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                      pointerEvents="none"
                    >
                      {pointNo.get(p.id)}
                    </text>
                    {layers.labels && p.title.trim() && (
                      <text
                        x={p.x}
                        y={p.y + 18}
                        textAnchor="middle"
                        fill="#1A1612"
                        fontSize="9.8"
                        fontWeight="700"
                        fontFamily="Lora, Georgia, serif"
                        paintOrder="stroke"
                        stroke="#FAF5E8"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                        pointerEvents="none"
                      >
                        {p.title}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div className="map-vignette" aria-hidden="true" />

        {/* Info kiri atas / kartu detail */}
        {activeItem && mode !== "edit" ? (
          <aside
            aria-live="polite"
            className="w-full md:w-[372px] md:max-h-[calc(100%-150px)] md:absolute md:top-3.5 md:left-3.5 z-20 bg-sheet/95 md:backdrop-blur-sm border-t-2 md:border-2 border-rule shadow-lg flex flex-col"
          >
            <div className="px-4 pt-3 pb-2.5 border-b border-rule bg-paper/70">
              <p className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold">
                {activeItem.sub}
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug mt-0.5 break-words">
                {activeItem.name}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto chrono-scroll px-4 py-3 text-sm leading-relaxed">
              <p className="text-ink whitespace-pre-line break-words">
                {activeItem.item.desc.trim() || (
                  <span className="text-ink-muted italic">Belum ada penjelasan.</span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 border-t border-rule bg-paper/70">
              <button
                type="button"
                onClick={speakActive}
                className={`${btnBase} ${isSpeaking ? "bg-crimson text-sheet border-rule" : "bg-sheet text-ink border-rule hover:bg-paper"}`}
              >
                {isSpeaking ? <StopIcon className="w-3.5 h-3.5" /> : <VolumeIcon className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? "Stop" : "Bacakan"}</span>
              </button>
            </div>
          </aside>
        ) : (
          <div className="hidden md:flex flex-col items-start gap-1.5 absolute top-3.5 left-3.5 z-10 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 bg-sheet/95 border border-rule font-mono text-xs font-semibold text-brown shadow-sm tabular-nums">
              <PinIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Peta Buatan Sendiri · {points.length} titik · {routes.length} jalur
              </span>
            </div>
            <div className="pointer-events-auto inline-flex items-center px-3 py-1 bg-paper/95 border border-rule/50 text-xs text-ink-muted shadow-sm max-w-[420px]">
              {mode === "edit"
                ? TOOL_HINTS[tool]
                : mode === "view"
                  ? "Klik titik atau jalur untuk membaca penjelasannya."
                  : "Pilih titik awal di panel samping, lalu mulai presentasi."}
            </div>
          </div>
        )}

        {/* Kontrol zoom & bilah samping */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
          <div className="bg-sheet/95 border border-rule divide-y divide-rule/30 shadow-md">
            <button type="button" onClick={() => zoomBy(0.72)} aria-label="Perbesar peta" title="Perbesar" className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson">
              <PlusIcon className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => zoomBy(1.38)} aria-label="Perkecil peta" title="Perkecil" className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson">
              <MinusIcon className="w-4 h-4" />
            </button>
            <button type="button" onClick={resetView} aria-label="Reset peta penuh" title="Reset Peta Penuh" className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson">
              <CompassResetIcon className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Tampilkan atau sembunyikan bilah samping"
            title={sidebarOpen ? "Sembunyikan Bilah Samping" : "Tampilkan Bilah Samping"}
            className="hidden md:flex w-10 h-10 bg-sheet/95 border border-rule items-center justify-center text-ink hover:bg-paper hover:text-brown shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
          >
            <SidebarPanelIcon open={sidebarOpen} className="w-4 h-4" />
          </button>
        </div>

        {/* Kontrol presentasi (bawah) */}
        {inPresentation && (
          <div className="md:absolute md:bottom-0 md:left-0 md:right-0 z-10 bg-sheet md:bg-transparent md:bg-gradient-to-t md:from-paper md:via-paper/90 md:to-transparent px-3 sm:px-5 pt-3 md:pt-8 pb-3 border-t-2 border-rule md:border-t-0">
            <div className="text-center mb-2">
              <div className="font-display text-xl sm:text-2xl font-bold text-brown leading-none tabular-nums">
                Langkah {stepIdx + 1} dari {steps.length}
              </div>
              {activeItem && (
                <div className="inline-flex items-center mt-1 px-3 py-0.5 bg-sheet/95 border border-rule/50 font-mono text-[11px] text-ink max-w-full truncate">
                  {activeItem.sub} — {activeItem.name}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" disabled={stepIdx === 0} onClick={() => goStep(stepIdx - 1)} aria-label="Langkah sebelumnya" className="w-10 h-10 border border-rule bg-sheet text-ink hover:bg-paper flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson">
                  <ArrowLeftIcon className="w-4 h-4" />
                </button>
                <button type="button" disabled={stepIdx >= steps.length - 1} onClick={() => goStep(stepIdx + 1)} aria-label="Langkah berikutnya" className="w-10 h-10 border border-rule bg-sheet text-ink hover:bg-paper flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson">
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-w-[150px]">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, steps.length - 1)}
                  value={stepIdx}
                  aria-label="Langkah presentasi"
                  onChange={(e) => goStep(Number(e.target.value))}
                  className="chrono-slider"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (stepIdx >= steps.length - 1) setStepIdx(0);
                  setPlaying((v) => !v);
                }}
                className={`${btnBase} shrink-0 ${playing ? "bg-brown text-sheet border-rule" : "bg-sheet text-ink border-rule hover:bg-paper"}`}
              >
                {playing ? <PauseIcon className="w-3.5 h-3.5" /> : <PlayIcon className="w-3.5 h-3.5" />}
                <span>{playing ? "Jeda" : "Putar Otomatis"}</span>
              </button>
              <button type="button" onClick={finishPresentation} className={`${btnPrimary} shrink-0`}>
                <CloseIcon className="w-3.5 h-3.5" />
                <span>Selesai</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== BILAH SAMPING ===== */}
      {sidebarOpen && (
        <aside
          aria-label="Panel Editor Peta"
          className="w-full md:w-[340px] shrink-0 bg-sheet border-t-2 md:border-t-0 md:border-l-2 border-rule overflow-y-auto chrono-scroll p-4 space-y-5"
        >
          <section>
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Studio Kreator</p>
            <h1 className="font-display text-xl font-bold mt-0.5 leading-tight">Custom Peta Sejarah</h1>
            <div role="tablist" aria-label="Mode" className="grid grid-cols-3 mt-3 border border-rule">
              {MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.key}
                  onClick={() => changeMode(m.key)}
                  className={`min-h-[44px] sm:min-h-[38px] font-mono text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-crimson ${
                    mode === m.key ? "bg-brown text-sheet" : "bg-sheet text-ink hover:bg-paper"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {notice && (
              <p role="status" className="mt-2.5 font-mono text-xs text-crimson">
                {notice}
              </p>
            )}
          </section>

          {/* ---------- MODE EDIT ---------- */}
          {mode === "edit" && (
            <>
              <section>
                <h2 className={sectionTitle}>Alat</h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {TOOLS.map(({ key, label, Icon }) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={tool === key}
                      onClick={() => {
                        setTool(key);
                        setLinkFrom(null);
                        setNotice("");
                      }}
                      className={`min-h-[56px] px-1.5 py-1.5 border flex flex-col items-center justify-center gap-1 font-mono text-[11px] font-semibold text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                        tool === key ? "bg-paper border-rule border-b-4 border-b-brown text-brown" : "bg-sheet border-rule/40 text-ink hover:bg-paper"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-ink-muted leading-relaxed">{TOOL_HINTS[tool]}</p>
                <button type="button" onClick={addPointAtCenter} className={`${btnPlain} w-full mt-2`}>
                  <AddPinIcon className="w-3.5 h-3.5" />
                  <span>Tambah di tengah peta</span>
                </button>
              </section>

              {(selectedPoint || selectedRoute) && (
                <section className="border border-rule/50 bg-paper/60 p-3 space-y-2.5">
                  <h2 className={`${sectionTitle} mb-0!`}>
                    {selectedPoint ? `Titik ${pointNo.get(selectedPoint.id)}` : "Jalur"}
                  </h2>
                  {selectedRoute && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-ink min-w-0 break-words">
                        {pointName(selectedRoute.from)} <span aria-hidden="true">→</span> {pointName(selectedRoute.to)}
                      </span>
                      <button type="button" onClick={() => reverseRoute(selectedRoute.id)} className={`${btnPlain} min-h-[32px]! shrink-0`} title="Balikkan arah jalur">
                        <SwapIcon className="w-3.5 h-3.5" />
                        <span>Balik</span>
                      </button>
                    </div>
                  )}
                  <label className="block">
                    <span className="block mb-1 font-mono text-[11px] text-ink-muted">Judul</span>
                    <input
                      type="text"
                      maxLength={TITLE_MAX}
                      value={(selectedPoint || selectedRoute).title}
                      onChange={(e) => updateItem(selected.type, selected.id, { title: e.target.value })}
                      placeholder={selectedPoint ? `Titik ${pointNo.get(selectedPoint.id)}` : "mis. Pelayaran pertama"}
                      className={fieldClass}
                    />
                  </label>
                  <label className="block">
                    <span className="block mb-1 font-mono text-[11px] text-ink-muted">Penjelasan</span>
                    <textarea
                      rows={5}
                      maxLength={DESC_MAX}
                      value={(selectedPoint || selectedRoute).desc}
                      onChange={(e) => updateItem(selected.type, selected.id, { desc: e.target.value })}
                      placeholder="Ceritakan apa yang terjadi di sini…"
                      className={`${fieldClass} resize-y`}
                    />
                    <span className="block text-right font-mono text-[10px] text-ink-muted tabular-nums">
                      {(selectedPoint || selectedRoute).desc.length}/{DESC_MAX}
                    </span>
                  </label>
                  <button type="button" onClick={deleteSelected} className={`${btnDanger} w-full`}>
                    <TrashIcon className="w-3.5 h-3.5" />
                    <span>{selectedPoint ? "Hapus titik (dan jalurnya)" : "Hapus jalur"}</span>
                  </button>
                </section>
              )}
            </>
          )}

          {/* ---------- MODE PRESENTASI ---------- */}
          {mode === "present" && (
            <section>
              <h2 className={sectionTitle}>Presentasi</h2>
              {!inPresentation ? (
                <div className="space-y-2.5">
                  {points.length === 0 ? (
                    <p className="text-sm text-ink-muted">Belum ada titik. Buat titik di mode Edit terlebih dahulu.</p>
                  ) : (
                    <>
                      <label className="block">
                        <span className="block mb-1 font-mono text-[11px] text-ink-muted">Titik awal</span>
                        <select value={startId} onChange={(e) => setStartId(e.target.value)} className={fieldClass}>
                          {points.map((p) => (
                            <option key={p.id} value={p.id}>
                              {pointNo.get(p.id)}. {pointName(p.id)}
                            </option>
                          ))}
                        </select>
                      </label>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        Urutan: titik awal, jalur yang keluar dari titik itu, titik tujuan, dan seterusnya. Percabangan ditelusuri satu per satu; titik yang tidak terjangkau ditampilkan di akhir.
                      </p>
                      <button type="button" onClick={startPresentation} className={`${btnPrimary} w-full`}>
                        <PlayIcon className="w-3.5 h-3.5" />
                        <span>Mulai Presentasi</span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <ol className="space-y-1">
                  {steps.map((s, i) => {
                    const label =
                      s.type === "point"
                        ? pointName(s.id) === `Titik ${pointNo.get(s.id)}`
                          ? pointName(s.id)
                          : `Titik ${pointNo.get(s.id)}: ${pointName(s.id)}`
                        : `Jalur: ${routeName(routeById.get(s.id))}`;
                    return (
                      <li key={`${s.type}-${s.id}`}>
                        <button
                          type="button"
                          onClick={() => goStep(i)}
                          aria-current={i === stepIdx ? "step" : undefined}
                          className={`w-full min-h-[40px] px-2.5 py-1.5 border text-left text-xs flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson ${
                            i === stepIdx
                              ? "bg-paper border-rule border-l-4 border-l-crimson text-brown font-semibold"
                              : i < stepIdx
                                ? "border-transparent text-ink"
                                : "border-transparent text-ink-muted hover:bg-paper/70"
                          }`}
                        >
                          <span className="font-mono tabular-nums w-5 shrink-0">{i + 1}.</span>
                          <span className="truncate">{label}</span>
                          {i < stepIdx && <CheckIcon className="w-3.5 h-3.5 text-forest shrink-0 ml-auto" />}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          )}

          {/* ---------- DAFTAR ITEM (Edit & Lihat) ---------- */}
          {mode !== "present" && (
            <section>
              <h2 className={sectionTitle}>Titik &amp; Jalur</h2>
              {points.length === 0 ? (
                <p className="text-sm text-ink-muted leading-relaxed">
                  Belum ada titik. Pilih alat “Tambah Titik” lalu klik peta, atau pakai tombol “Tambah di tengah peta”.
                </p>
              ) : (
                <div className="space-y-1">
                  {points.map((p) => {
                    const sel = selected?.type === "point" && selected.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handlePointActivate(p.id)}
                        className={`w-full min-h-[40px] px-2.5 py-1.5 border text-left text-xs flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson ${
                          sel ? "bg-paper border-rule border-l-4 border-l-crimson text-brown font-semibold" : "border-transparent text-ink hover:bg-paper/70"
                        }`}
                      >
                        <span className="w-5 h-5 shrink-0 flex items-center justify-center bg-brown text-sheet font-mono text-[10px] font-bold">
                          {pointNo.get(p.id)}
                        </span>
                        <span className="truncate">{pointName(p.id)}</span>
                      </button>
                    );
                  })}
                  {routes.map((r) => {
                    const sel = selected?.type === "route" && selected.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleRouteActivate(r.id)}
                        className={`w-full min-h-[40px] px-2.5 py-1.5 border text-left text-xs flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson ${
                          sel ? "bg-paper border-rule border-l-4 border-l-crimson text-brown font-semibold" : "border-transparent text-ink hover:bg-paper/70"
                        }`}
                      >
                        <LinkRouteIcon className="w-4 h-4 shrink-0 text-crimson" />
                        <span className="truncate">{routeName(r)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          <div className="border-t border-rule/25" />

          {/* ---------- LAPISAN ---------- */}
          <section>
            <h2 className={sectionTitle}>Lapisan Peta</h2>
            <div className="space-y-1.5">
              {LAYER_ITEMS.map(({ key, label, desc, Icon }) => {
                const checked = layers[key];
                return (
                  <button
                    key={key}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className="w-full min-h-[40px] px-2 py-1 hover:bg-paper/70 text-left flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
                  >
                    <span className={`w-4 h-4 shrink-0 flex items-center justify-center border ${checked ? "bg-brown border-rule text-sheet" : "border-rule/50 bg-paper"}`}>
                      {checked && <CheckIcon className="w-3 h-3" />}
                    </span>
                    <Icon className="w-3.5 h-3.5 shrink-0 text-brown" />
                    <span className="text-xs">
                      <strong className="text-ink font-semibold">{label}</strong> <span className="text-ink-muted">({desc})</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ---------- DATA ---------- */}
          {mode === "edit" && (
            <>
              <div className="border-t border-rule/25" />
              <section>
                <h2 className={sectionTitle}>Simpan &amp; Bagikan</h2>
                <p className="text-xs text-ink-muted leading-relaxed mb-2">
                  Peta tersimpan di device ini. Ekspor untuk buka di device lain.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={exportJson} disabled={!points.length} className={btnPlain}>
                    <DownloadIcon className="w-3.5 h-3.5" />
                    <span>Ekspor</span>
                  </button>
                  <button type="button" onClick={() => fileRef.current?.click()} className={btnPlain}>
                    <UploadIcon className="w-3.5 h-3.5" />
                    <span>Impor</span>
                  </button>
                </div>
                <input ref={fileRef} type="file" accept="application/json,.json" onChange={importJson} className="hidden" />
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={!points.length && !routes.length}
                  className={`${btnBase} w-full mt-1.5 ${confirmClear ? "bg-crimson text-sheet border-rule" : "bg-sheet text-crimson border-rule hover:bg-paper"}`}
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  <span>{confirmClear ? "Klik lagi untuk menghapus semua" : "Hapus semua"}</span>
                </button>
              </section>
            </>
          )}
        </aside>
      )}
    </div>
  );
}
