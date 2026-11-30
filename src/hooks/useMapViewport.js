import { useCallback, useEffect, useRef, useState } from "react";
import { DESKTOP_MIN, planFocus } from "./mapFocus";

export const FULL_VIEWBOX = { x: 0, y: 0, w: 1200, h: 459.57 };
const MIN_W = 150;
const DRAG_THRESHOLD = 4; // piksel sebelum gerakan dianggap menggeser peta

const clampBox = (v) => ({
  ...v,
  x: Math.max(0, Math.min(FULL_VIEWBOX.w - v.w, v.x)),
  y: Math.max(0, Math.min(FULL_VIEWBOX.h - v.h, v.y)),
});

/**
 * Mengelola viewBox SVG peta secara imperatif (cepat, tanpa re-render per frame):
 * animasi zoom, tombol zoom, dan geser peta dengan klik-kiri + tahan (drag).
 * `viewport` (state) di-update maksimal sekali per frame untuk lapisan yang
 * perlu tahu bagian peta yang terlihat (mis. label kisi koordinat).
 */
export function useMapViewport() {
  const svgRef = useRef(null);
  const boxRef = useRef({ ...FULL_VIEWBOX });
  const animRef = useRef(null);
  const syncRafRef = useRef(null);
  const panRef = useRef(null);
  const draggedRef = useRef(false);

  const [viewport, setViewport] = useState(() => ({
    box: { ...FULL_VIEWBOX },
    visible: { ...FULL_VIEWBOX },
    unitsPerPx: 1.25,
  }));
  const [isPanning, setIsPanning] = useState(false);

  const syncViewport = useCallback(() => {
    if (syncRafRef.current) return;
    syncRafRef.current = requestAnimationFrame(() => {
      syncRafRef.current = null;
      const svg = svgRef.current;
      const box = { ...boxRef.current };
      const cw = svg?.clientWidth || 0;
      const ch = svg?.clientHeight || 0;
      if (!cw || !ch) {
        setViewport({ box, visible: box, unitsPerPx: box.w / 960 });
        return;
      }
      // preserveAspectRatio="meet": area yang benar-benar terlihat bisa lebih luas dari viewBox
      const k = Math.min(cw / box.w, ch / box.h);
      const w = cw / k;
      const h = ch / k;
      setViewport({
        box,
        visible: { x: box.x + box.w / 2 - w / 2, y: box.y + box.h / 2 - h / 2, w, h },
        unitsPerPx: 1 / k,
      });
    });
  }, []);

  const applyBox = useCallback(
    (b) => {
      boxRef.current = b;
      const svg = svgRef.current;
      if (svg) {
        svg.setAttribute(
          "viewBox",
          `${b.x.toFixed(2)} ${b.y.toFixed(2)} ${b.w.toFixed(2)} ${b.h.toFixed(2)}`
        );
        svg.setAttribute("data-zoomed", b.w < FULL_VIEWBOX.w - 0.5 ? "1" : "0");
      }
      syncViewport();
    },
    [syncViewport]
  );

  const cancelAnimation = useCallback(() => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  const animateViewBox = useCallback(
    (target, duration = 600) => {
      cancelAnimation();
      if (!svgRef.current) return;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced || duration <= 0) {
        applyBox({ ...target });
        return;
      }

      const start = { ...boxRef.current };
      const t0 = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);

      const step = (now) => {
        const p = Math.min((now - t0) / duration, 1);
        const k = ease(p);
        applyBox({
          x: start.x + (target.x - start.x) * k,
          y: start.y + (target.y - start.y) * k,
          w: start.w + (target.w - start.w) * k,
          h: start.h + (target.h - start.h) * k,
        });
        animRef.current = p < 1 ? requestAnimationFrame(step) : null;
      };
      animRef.current = requestAnimationFrame(step);
    },
    [applyBox, cancelAnimation]
  );

  /**
   * Fokus ke satu/lebih titik (`pts`) dengan lebar viewBox `w`.
   * Mengembalikan sisi panel yang dipilih ("left" | "right") agar titik tidak tertutup.
   */
  const focusOn = useCallback(
    (pts, w) => {
      const svg = svgRef.current;
      const isDesktop = typeof window !== "undefined" && window.innerWidth >= DESKTOP_MIN;
      const { box, side } = planFocus({
        pts,
        w,
        aspect: FULL_VIEWBOX.h / FULL_VIEWBOX.w,
        cw: svg?.clientWidth || 0,
        ch: svg?.clientHeight || 0,
        isDesktop,
        clamp: clampBox,
      });
      animateViewBox(box);
      return side;
    },
    [animateViewBox]
  );

  const zoomToPoint = useCallback(
    (px, py) => {
      const isDesktop = typeof window !== "undefined" && window.innerWidth >= DESKTOP_MIN;
      return focusOn([{ x: px, y: py }], isDesktop ? 560 : 600);
    },
    [focusOn]
  );

  const zoomBy = useCallback(
    (factor) => {
      const cur = boxRef.current;
      const w = Math.max(MIN_W, Math.min(FULL_VIEWBOX.w, cur.w * factor));
      const h = (w * FULL_VIEWBOX.h) / FULL_VIEWBOX.w;
      const cx = cur.x + cur.w / 2;
      const cy = cur.y + cur.h / 2;
      animateViewBox(clampBox({ x: cx - w / 2, y: cy - h / 2, w, h }), 350);
    },
    [animateViewBox]
  );

  const resetView = useCallback(
    () => animateViewBox(FULL_VIEWBOX, 500),
    [animateViewBox]
  );

  /** Koordinat layar -> koordinat peta (satuan viewBox). */
  const clientToSvg = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  }, []);

  /* ---------- Geser peta: klik-kiri + tahan lalu seret ---------- */
  const endPan = useCallback((e) => {
    const st = panRef.current;
    if (!st || (e && st.id !== e.pointerId)) return;
    if (st.active) {
      try {
        svgRef.current?.releasePointerCapture(st.id);
      } catch {
        /* pointer sudah dilepas */
      }
      draggedRef.current = true;
      setIsPanning(false);
    }
    panRef.current = null;
  }, []);

  const onPointerDown = useCallback((e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    draggedRef.current = false;
    panRef.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      box: { ...boxRef.current },
      active: false,
    };
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      const st = panRef.current;
      if (!st || st.id !== e.pointerId) return;
      const dx = e.clientX - st.sx;
      const dy = e.clientY - st.sy;

      if (!st.active) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        st.active = true;
        cancelAnimation();
        // Capture baru dipasang setelah benar-benar menyeret,
        // supaya klik biasa pada pin tetap sampai ke pin.
        try {
          svgRef.current?.setPointerCapture(e.pointerId);
        } catch {
          /* abaikan */
        }
        setIsPanning(true);
      }

      const svg = svgRef.current;
      const ctm = svg?.getScreenCTM();
      const k = ctm ? ctm.a : (svg?.clientWidth || 960) / st.box.w; // piksel per satuan peta
      applyBox(
        clampBox({
          ...st.box,
          x: st.box.x - dx / k,
          y: st.box.y - dy / k,
        })
      );
    },
    [applyBox, cancelAnimation]
  );

  const panHandlers = {
    onPointerDown,
    onPointerMove,
    onPointerUp: endPan,
    onPointerCancel: endPan,
  };

  /** True jika gestur terakhir adalah geseran (dipakai untuk mengabaikan klik setelah drag). */
  const wasDragged = useCallback(() => draggedRef.current, []);

  useEffect(() => {
    const svg = svgRef.current;
    const onResize = () => syncViewport();
    const onWheel = (e) => {
      if (!svg || e.deltaY === 0) return;
      e.preventDefault();
      cancelAnimation();

      const cur = boxRef.current;
      const delta = Math.max(-150, Math.min(150, e.deltaY));
      const factor = Math.pow(1.0018, delta);
      const w = Math.max(MIN_W, Math.min(FULL_VIEWBOX.w, cur.w * factor));
      if (w === cur.w) return;
      const h = (w * FULL_VIEWBOX.h) / FULL_VIEWBOX.w;

      const pt = clientToSvg(e.clientX, e.clientY);
      const rx = pt ? (pt.x - cur.x) / cur.w : 0.5;
      const ry = pt ? (pt.y - cur.y) / cur.h : 0.5;
      const ax = pt ? pt.x : cur.x + cur.w / 2;
      const ay = pt ? pt.y : cur.y + cur.h / 2;

      applyBox(clampBox({ x: ax - rx * w, y: ay - ry * h, w, h }));
    };

    window.addEventListener("resize", onResize);
    if (svg) svg.addEventListener("wheel", onWheel, { passive: false });
    syncViewport();
    return () => {
      window.removeEventListener("resize", onResize);
      if (svg) svg.removeEventListener("wheel", onWheel);
      cancelAnimation();
      if (syncRafRef.current) cancelAnimationFrame(syncRafRef.current);
    };
  }, [applyBox, cancelAnimation, clientToSvg, syncViewport]);

  return {
    svgRef,
    boxRef,
    viewport,
    isPanning,
    panHandlers,
    wasDragged,
    animateViewBox,
    zoomToPoint,
    focusOn,
    zoomBy,
    resetView,
    clientToSvg,
  };
}
