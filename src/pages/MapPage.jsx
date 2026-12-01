import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MapBase from "../components/BaseMap";
import { FULL_VIEWBOX, useMapViewport } from "../hooks/useMapViewport";
import { CHAPTERS } from "../data/historyData";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  CompassResetIcon,
  GridIcon,
  MinusIcon,
  PinIcon,
  PlayIcon,
  PlusIcon,
  QuizScrollIcon,
  RetryIcon,
  RouteIcon,
  SidebarPanelIcon,
  StopIcon,
  TagIcon,
  VolumeIcon,
} from "../components/Icons";

const AUTOPLAY_MS = 4500;
const PANEL_EXIT_MS = 220;

const MOBILE_VIEWBOX = { x: 365, y: 0, w: 325, h: 615 };

function getDefaultViewBox() {
  if (typeof window !== "undefined" && window.innerWidth < 768) {
    return MOBILE_VIEWBOX;
  }
  return FULL_VIEWBOX;
}

function routeGeometry(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const sx = a.x + ux * 7;
  const sy = a.y + uy * 7;
  const ex = b.x - ux * 10;
  const ey = b.y - uy * 10;
  const bend = Math.min(105, Math.max(18, len * 0.18));
  const cx = (sx + ex) / 2 - uy * bend;
  const cy = (sy + ey) / 2 + ux * bend;
  return `M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
}

const CHAPTER_COLORS = {
  1: "#904D00",
  2: "#9E2A2B",
  3: "#1E5F8A",
  4: "#2D6A4F",
};

const LAYER_ITEMS = [
  { key: "events", label: "Titik Peristiwa", desc: "pin titik", Icon: PinIcon },
  { key: "routes", label: "Rute Perjalanan", desc: "garis alur", Icon: RouteIcon },
  { key: "labels", label: "Label Peta", desc: "tahun dan nama", Icon: TagIcon },
  { key: "grid", label: "Grid Koordinat Laut", desc: "garis lintang dan bujur", Icon: GridIcon },
];

export default function MapPage({
  activeChapterIdx,
  onSelectChapter,
  passedChapters,
  visitedByChapter,
  onMarkVisited,
  onResetVisited,
  onOpenQuiz,
}) {
  const chapter = CHAPTERS[activeChapterIdx];
  const events = chapter.events;
  const routes = useMemo(() => chapter.routes || [], [chapter]);
  const chapterColor = CHAPTER_COLORS[chapter.id] || "#904D00";
  const visitedSet = visitedByChapter[activeChapterIdx] || [];
  const hasAnyVisited = Object.values(visitedByChapter).some(
    (arr) => Array.isArray(arr) && arr.length > 0
  );

  const [activeEventIdx, setActiveEventIdx] = useState(0);
  const [activeRouteIdx, setActiveRouteIdx] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [isClosingPanel, setIsClosingPanel] = useState(false);
  const [panelSide, setPanelSide] = useState("left"); // sisi kartu deskripsi di desktop
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [layers, setLayers] = useState({
    events: true,
    routes: true,
    labels: true,
    grid: true,
  });

  const closeTimerRef = useRef(null);

  const {
    svgRef,
    viewport,
    isPanning,
    panHandlers,
    wasDragged,
    animateViewBox,
    zoomToPoint,
    focusOn,
    zoomBy,
  } = useMapViewport();

  // zoom default mobile saat halaman/babak pertama kali dibuka
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      animateViewBox(MOBILE_VIEWBOX);
    }
  }, [animateViewBox]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const goToEvent = useCallback(
    (idx) => {
      const ev = events[idx];
      if (!ev) return;
      clearCloseTimer();
      setIsClosingPanel(false);
      stopSpeech();
      setSpeechNotice("");
      setActiveRouteIdx(null);
      setActiveEventIdx(idx);
      setPanelOpen(true);
      onMarkVisited(activeChapterIdx, ev.id);
      setPanelSide(zoomToPoint(ev.coords.x, ev.coords.y));
    },
    [activeChapterIdx, clearCloseTimer, events, onMarkVisited, stopSpeech, zoomToPoint]
  );

  const openEvent = useCallback(
    (idx) => {
      setIsAutoPlaying(false);
      setMobileDrawerOpen(false);
      goToEvent(idx);
    },
    [goToEvent]
  );

  const goToRoute = useCallback(
    (idx) => {
      const fromEv = events[idx];
      const toEv = events[idx + 1];
      if (!fromEv || !toEv) return;
      clearCloseTimer();
      setIsClosingPanel(false);
      stopSpeech();
      setSpeechNotice("");
      setActiveRouteIdx(idx);
      setPanelOpen(true);

      const minX = Math.min(fromEv.coords.x, toEv.coords.x);
      const maxX = Math.max(fromEv.coords.x, toEv.coords.x);
      const minY = Math.min(fromEv.coords.y, toEv.coords.y);
      const maxY = Math.max(fromEv.coords.y, toEv.coords.y);
      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
      const spanX = Math.max(maxX - minX, 160);
      const spanY = Math.max(maxY - minY, 80);
      const wFromX = spanX * (isDesktop ? 2.1 : 1.5);
      const wFromY = (spanY * 1.9 * FULL_VIEWBOX.w) / FULL_VIEWBOX.h;
      const w = Math.min(FULL_VIEWBOX.w, Math.max(520, wFromX, wFromY));
      setPanelSide(focusOn([fromEv.coords, toEv.coords], w));
    },
    [clearCloseTimer, events, focusOn, stopSpeech]
  );

  const openRoute = useCallback(
    (idx) => {
      setIsAutoPlaying(false);
      setMobileDrawerOpen(false);
      goToRoute(idx);
    },
    [goToRoute]
  );

  const finishClosePanel = useCallback(() => {
    clearCloseTimer();
    setActiveRouteIdx(null);
    setPanelOpen(false);
    setIsClosingPanel(false);
  }, [clearCloseTimer]);

  const handleClosePanel = useCallback(() => {
    setIsAutoPlaying(false);
    stopSpeech();
    setSpeechNotice("");
    animateViewBox(getDefaultViewBox());

    if (!panelOpen || isClosingPanel) return;
    setIsClosingPanel(true);
    clearCloseTimer();
    closeTimerRef.current = setTimeout(finishClosePanel, PANEL_EXIT_MS);
  }, [animateViewBox, clearCloseTimer, finishClosePanel, isClosingPanel, panelOpen, stopSpeech]);

  const handleToggleAutoPlay = useCallback(() => {
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      return;
    }
    setMobileDrawerOpen(false);
    if (events.length <= 1) {
      goToEvent(0);
      return;
    }
    if (!panelOpen || isClosingPanel) {
      const startIdx = activeEventIdx >= events.length - 1 ? 0 : activeEventIdx;
      goToEvent(startIdx);
      setIsAutoPlaying(true);
      return;
    }
    if (activeRouteIdx === null && activeEventIdx >= events.length - 1) {
      goToEvent(0);
    }
    setIsAutoPlaying(true);
  }, [activeEventIdx, activeRouteIdx, events.length, goToEvent, isAutoPlaying, isClosingPanel, panelOpen]);

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    if (activeRouteIdx === null && activeEventIdx >= events.length - 1) {
      return undefined;
    }
    const timer = setTimeout(() => {
      if (activeRouteIdx !== null) {
        const nextEvIdx = activeRouteIdx + 1;
        goToEvent(nextEvIdx);
        if (nextEvIdx >= events.length - 1) {
          setIsAutoPlaying(false);
        }
      } else if (routes[activeEventIdx]) {
        goToRoute(activeEventIdx);
      } else {
        const nextEvIdx = activeEventIdx + 1;
        goToEvent(nextEvIdx);
        if (nextEvIdx >= events.length - 1) {
          setIsAutoPlaying(false);
        }
      }
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [activeEventIdx, activeRouteIdx, events.length, goToEvent, goToRoute, isAutoPlaying, routes]);

  const handleZoomBy = zoomBy;
  const handleResetView = useCallback(() => {
    animateViewBox(getDefaultViewBox());
  }, [animateViewBox]);

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechNotice("Device ini belum mendukung fitur suara bawaan.");
      return;
    }
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    stopSpeech();
    setSpeechNotice("");
    const activeRoute = activeRouteIdx !== null ? routes[activeRouteIdx] : null;
    const text = activeRoute
      ? `${events[activeRouteIdx].shortLabel} ke ${events[activeRouteIdx + 1].shortLabel}. ${activeRoute.title}. ${activeRoute.story} ${activeRoute.note || ""}`
      : (() => {
          const ev = events[activeEventIdx];
          return `${ev.year}, ${ev.title} di ${ev.location}. Kenapa terjadi: ${ev.trigger} Jalannya peristiwa: ${ev.story} Dampaknya: ${ev.impact} Fakta menarik: ${ev.fact}`;
        })();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = 0.98;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => {
      setIsSpeaking(false);
      setSpeechNotice("Suara Bahasa Indonesia tidak tersedia di perangkat ini.");
    };
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    return () => {
      clearCloseTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearCloseTimer]);

  const orderedMarkers = useMemo(() => {
    const items = events.map((ev, idx) => ({ ev, idx }));
    if (!panelOpen || activeRouteIdx !== null) return items;
    return items.sort((a, b) =>
      a.idx === activeEventIdx ? 1 : b.idx === activeEventIdx ? -1 : 0
    );
  }, [events, panelOpen, activeEventIdx, activeRouteIdx]);

  const activeEvent = events[activeEventIdx];
  const activeRoute = activeRouteIdx !== null ? routes[activeRouteIdx] : null;
  const routeFromEv = activeRouteIdx !== null ? events[activeRouteIdx] : null;
  const routeToEv = activeRouteIdx !== null ? events[activeRouteIdx + 1] : null;

  const panelAnimClass = isClosingPanel
    ? panelSide === "right"
      ? "panel-slide-out-right"
      : "panel-slide-out-left"
    : panelSide === "right"
      ? "panel-slide-in-right"
      : "panel-slide-in-left";

  const panelKey = `${panelSide}-${
    activeRouteIdx !== null ? `route-${activeRouteIdx}` : `event-${activeEventIdx}`
  }`;

  const sidebarSections = (
    <>
      {/* Bagian 1: Babak Sejarah */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Babak Sejarah
          </h2>
          {hasAnyVisited || passedChapters.length > 0 ? (
            <button
              type="button"
              onClick={onResetVisited}
              title="Reset progres jelajah dan kuis"
              className="px-2 py-0.5 border border-rule/40 bg-paper text-ink-muted hover:text-ink hover:border-rule font-mono text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
            >
              <RetryIcon className="w-3 h-3" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
        <div className="space-y-1.5">
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === activeChapterIdx;
            const isPassed = passedChapters.includes(idx);
            const chVisited = (visitedByChapter[idx] || []).length;
            const dotColor = CHAPTER_COLORS[ch.id] || "#904D00";

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  stopSpeech();
                  onSelectChapter(idx);
                }}
                className={`w-full min-h-[44px] px-2.5 py-2 border text-left transition flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson ${
                  isActive
                    ? "bg-paper border-rule border-l-4 border-l-brown"
                    : "bg-transparent border-rule/25 hover:bg-paper/70 hover:border-rule"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-4 h-4 shrink-0 flex items-center justify-center font-mono text-[10px] font-bold border ${
                      isPassed
                        ? "bg-forest border-rule text-sheet"
                        : isActive
                          ? "border-rule bg-brown text-sheet"
                          : "border-rule/50 bg-paper text-ink"
                    }`}
                  >
                    {isPassed ? <CheckIcon className="w-3 h-3" /> : ch.id}
                  </span>
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 font-display text-xs sm:text-sm font-bold text-ink truncate">
                      <span
                        className="w-2 h-2 shrink-0"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span className="truncate">{ch.title}</span>
                    </span>
                    <span className="block font-mono text-[11px] text-ink-muted tabular-nums">
                      ({ch.periodLabel})
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums shrink-0">
                  {chVisited}/{ch.events.length}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="border-t border-rule/25" />

      {/* Bagian 2: Daftar Peristiwa di Babak Ini */}
      <section>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted font-semibold mb-2.5">
          Peristiwa di Babak Ini
        </h2>
        <div className="space-y-1.5">
          {events.map((ev, idx) => {
            const isSelected = panelOpen && !isClosingPanel && idx === activeEventIdx;
            const isVisited = visitedSet.includes(ev.id);

            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => openEvent(idx)}
                className={`w-full min-h-[40px] px-2.5 py-1.5 border text-left transition flex items-start justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson ${
                  isSelected
                    ? "bg-paper border-rule border-l-4 border-l-crimson text-brown"
                    : "border-transparent hover:bg-paper/70 text-ink"
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-xs font-semibold truncate">
                    {idx + 1}. {ev.shortLabel}
                  </span>
                  <span className="block font-mono text-[11px] text-ink-muted tabular-nums">
                    {ev.year}
                  </span>
                </div>
                {isVisited && (
                  <CheckIcon className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <div className="border-t border-rule/25" />

      {/* Bagian 3: Lapisan Peta */}
      <section>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted font-semibold mb-2.5">
          Lapisan Peta
        </h2>
        <div className="space-y-1.5">
          {LAYER_ITEMS.map(({ key, label, desc, Icon }) => {
            const checked = layers[key];
            return (
              <button
                key={key}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() =>
                  setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
                }
                className="w-full min-h-[40px] px-2 py-1 hover:bg-paper/70 text-left flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
              >
                <span
                  className={`w-4 h-4 shrink-0 flex items-center justify-center border ${
                    checked
                      ? "bg-brown border-rule text-sheet"
                      : "border-rule/50 bg-paper"
                  }`}
                >
                  {checked && <CheckIcon className="w-3 h-3" />}
                </span>
                <Icon className="w-3.5 h-3.5 shrink-0 text-brown" />
                <span className="text-xs">
                  <strong className="text-ink font-semibold">{label}</strong>{" "}
                  <span className="text-ink-muted">({desc})</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-paper overflow-hidden">
      {/* AREA PETA UTAMA + HUD */}
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-sea">
        {/* Panggung SVG Peta (Full di antara Navbar dan Timeline) */}
        <div className="archival-map archival-map-interactive w-full h-full md:-translate-y-8">
          <svg
            ref={svgRef}
            viewBox="0 0 1200 459.57"
            preserveAspectRatio="xMidYMid meet"
            className={`w-full h-full ${isPanning ? "is-panning" : ""}`}
            {...panHandlers}
            role="img"
            aria-label={`Peta interaktif ${chapter.title} (${chapter.periodLabel})`}
          >
            <defs>
              <marker id="map-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill="#4A4238" />
              </marker>
              <marker id="map-arrow-active" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill="#9E2A2B" />
              </marker>
            </defs>

            {/* Lapisan dasar: laut, kisi koordinat, daratan, nama laut, bingkai */}
            <MapBase
              showGrid={layers.grid}
              showNames={layers.labels}
              viewport={viewport}
            />

            {/* Garis Rute Perjalanan */}
            {layers.routes && (
              <g className="routes-layer">
                {events.map((ev, idx) => {
                  if (idx >= events.length - 1) return null;
                  const next = events[idx + 1];
                  const routeMeta = routes[idx];
                  const d = routeGeometry(ev.coords, next.coords);
                  const isRouteSelected = panelOpen && !isClosingPanel && activeRouteIdx === idx;
                  const isTraversed = panelOpen && !isClosingPanel && activeRouteIdx === null && idx < activeEventIdx;

                  return (
                    <g
                      key={`route-${ev.id}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Jalur dari ${ev.shortLabel} ke ${next.shortLabel}${routeMeta?.title ? `: ${routeMeta.title}` : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (wasDragged()) return;
                        openRoute(idx);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openRoute(idx);
                        }
                      }}
                      className="group cursor-pointer focus:outline-none"
                    >
                      <path d={d} fill="none" stroke="transparent" strokeWidth="14" />
                      <path
                        d={d}
                        fill="none"
                        stroke="#FAF5E8"
                        strokeWidth={isRouteSelected ? "5" : "3.5"}
                        strokeLinecap="round"
                        opacity="0.75"
                      />
                      {!(isTraversed || isRouteSelected) && (
                        <path
                          d={d}
                          fill="none"
                          stroke="#4A4238"
                          strokeWidth="1.8"
                          strokeDasharray="5 5"
                          opacity="0.7"
                          markerEnd="url(#map-arrow)"
                          className="group-hover:opacity-100"
                        />
                      )}
                      {(isTraversed || isRouteSelected) && (
                        <path
                          d={d}
                          fill="none"
                          stroke="#9E2A2B"
                          strokeWidth={isRouteSelected ? "2.8" : "2.4"}
                          strokeLinecap="round"
                          markerEnd="url(#map-arrow-active)"
                          className="map-route-active"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Penanda Arah Den Haag khusus Bagian 4 (KMB 1949) */}
                {chapter.id === 4 && (
                  <g aria-hidden="true">
                    <path
                      d="M 315,330 Q 210,305 120,260"
                      fill="none"
                      stroke="#904D00"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <rect
                      x="18"
                      y="238"
                      width="134"
                      height="24"
                      fill="#FAF5E8"
                      stroke="#2B251E"
                      strokeWidth="1.2"
                    />
                    <polygon
                      points="28,250 35,246 35,254"
                      fill="#904D00"
                    />
                    <text
                      x="89"
                      y="253.5"
                      textAnchor="middle"
                      fill="#904D00"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      Den Haag (KMB)
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* Titik / Pin Peristiwa */}
            {layers.events && (
              <g className="markers-layer">
                {orderedMarkers.map(({ ev, idx }) => {
                  const isActive =
                    panelOpen &&
                    !isClosingPanel &&
                    ((activeRouteIdx === null && idx === activeEventIdx) ||
                      (activeRouteIdx !== null && (idx === activeRouteIdx || idx === activeRouteIdx + 1)));
                  const isVisited = visitedSet.includes(ev.id);
                  const dotFill = isActive
                    ? "#9E2A2B"
                    : isVisited
                      ? "#2D6A4F"
                      : chapterColor;

                  return (
                    <g
                      key={ev.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${ev.year}, ${ev.title} di ${ev.location}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (wasDragged()) return;
                        openEvent(idx);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openEvent(idx);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <circle
                        cx={ev.coords.x}
                        cy={ev.coords.y}
                        r={11}
                        fill="transparent"
                      />
                      {isActive && (
                        <circle
                          cx={ev.coords.x}
                          cy={ev.coords.y}
                          r={8.5}
                          fill="none"
                          stroke="#9E2A2B"
                          strokeWidth="2"
                          className="map-pin-pulse"
                        />
                      )}
                      <circle
                        cx={ev.coords.x}
                        cy={ev.coords.y}
                        r={isActive ? 7.2 : 5.4}
                        fill={dotFill}
                        stroke="#FAF5E8"
                        strokeWidth="1.8"
                      />
                      <text
                        x={ev.coords.x}
                        y={ev.coords.y + 2.8}
                        textAnchor="middle"
                        fill="#FAF5E8"
                        fontSize="7.2"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                        pointerEvents="none"
                      >
                        {idx + 1}
                      </text>
                      {layers.labels && (
                        <>
                          <text
                            x={ev.coords.x}
                            y={ev.coords.y - 10}
                            textAnchor="middle"
                            fill="#904D00"
                            fontSize="8.8"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono, monospace"
                            paintOrder="stroke"
                            stroke="#FAF5E8"
                            strokeWidth="3"
                            strokeLinejoin="round"
                            pointerEvents="none"
                          >
                            {ev.year}
                          </text>
                          <text
                            x={ev.coords.x}
                            y={ev.coords.y + 16}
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
                            {ev.shortLabel}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        </div>

        {/* Bayangan tepi kertas tua */}
        <div className="map-vignette" aria-hidden="true" />

        {/* OVERLAY KIRI ATAS: Info Ringkas atau Kartu Detail Melayang */}
        {!panelOpen ? (
          <div className="hidden md:flex flex-col items-start gap-1 absolute top-2.5 left-2.5 z-10 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-1.5 px-2 py-1 bg-sheet/95 border border-rule font-mono text-[13.5px] font-semibold text-brown shadow-sm tabular-nums leading-tight">
              <PinIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Bagian {chapter.id}: {chapter.title} ({visitedSet.length}/{events.length})
              </span>
            </div>
            <div className="pointer-events-auto inline-flex items-center px-2 py-0.5 bg-paper/95 border border-rule/50 text-[11px] text-ink-muted shadow-sm leading-tight">
              Klik titik atau jalur di peta untuk membaca cerita · drag untuk menggeser peta
            </div>
          </div>
        ) : activeRoute && routeFromEv && routeToEv ? (
          <aside
            key={panelKey}
            aria-live="polite"
            onAnimationEnd={(e) => {
              if (isClosingPanel && e.target === e.currentTarget) finishClosePanel();
            }}
            className={`absolute top-2.5 left-2.5 right-2.5 max-h-[calc(100%-145px)] md:w-[372px] md:max-h-[calc(100%-132px)] md:top-3.5 ${panelSide === "right" ? "md:left-auto md:right-3.5" : "md:right-auto md:left-3.5"} z-20 bg-sheet/[0.97] border-2 border-rule shadow-lg flex flex-col ${panelAnimClass} ${isClosingPanel ? "pointer-events-none" : ""}`}
          >
            {/* Header Kartu Jalur */}
            <div className="flex items-start justify-between gap-2 px-4 pt-3 pb-2.5 border-b border-rule bg-paper/70">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold tabular-nums">
                  Bagian {chapter.id} · Jalur Peristiwa
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug mt-0.5">
                  {activeRoute.title}
                </h2>
                <p className="font-mono text-xs text-ink-muted mt-1 tabular-nums flex items-center gap-1.5 flex-wrap">
                  <span>
                    {routeFromEv.year} → {routeToEv.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <RouteIcon className="w-3.5 h-3.5 shrink-0 text-brown" />
                  <span>
                    {routeFromEv.shortLabel} → {routeToEv.shortLabel}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleClosePanel}
                aria-label="Tutup panel dan kembali ke peta penuh"
                className="shrink-0 w-9 h-9 bg-sheet border border-rule text-ink hover:bg-paper flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Isi Penjelasan Jalur */}
            <div className="flex-1 overflow-y-auto overscroll-contain chrono-scroll px-4 py-3 space-y-3 text-sm leading-relaxed">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold mb-1">
                  Alur Keterkaitan
                </h3>
                <p className="drop-cap text-ink leading-relaxed">
                  {activeRoute.story}
                </p>
              </div>

              {activeRoute.note && (
                <div className="p-3 bg-paper border-l-4 border-brown">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold">
                    Makna Peralihan
                  </p>
                  <p className="text-sm text-ink mt-0.5">{activeRoute.note}</p>
                </div>
              )}

              {speechNotice && (
                <p className="font-mono text-xs text-crimson" role="status">
                  {speechNotice}
                </p>
              )}
            </div>

            {/* Aksi Kartu Jalur */}
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-t border-rule bg-paper/70">
              <button
                type="button"
                onClick={handleSpeak}
                className={`min-h-[44px] sm:min-h-[36px] px-3 border font-mono text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                  isSpeaking
                    ? "bg-crimson text-sheet border-rule"
                    : "bg-sheet text-ink border-rule hover:bg-paper"
                }`}
              >
                {isSpeaking ? (
                  <>
                    <StopIcon className="w-3.5 h-3.5" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <VolumeIcon className="w-3.5 h-3.5" />
                    <span>Bacakan</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => openEvent(activeRouteIdx)}
                className="min-h-[44px] sm:min-h-[36px] flex-1 px-3 border border-rule bg-sheet font-mono text-xs font-semibold text-ink hover:bg-paper inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{routeFromEv.shortLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => openEvent(activeRouteIdx + 1)}
                className="min-h-[44px] sm:min-h-[36px] flex-1 px-3 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <span className="truncate">{routeToEv.shortLabel}</span>
                <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </aside>
        ) : (
          activeEvent && (
            <aside
              key={panelKey}
              aria-live="polite"
              onAnimationEnd={(e) => {
                if (isClosingPanel && e.target === e.currentTarget) finishClosePanel();
              }}
              className={`absolute top-2.5 left-2.5 right-2.5 max-h-[calc(100%-145px)] md:w-[372px] md:max-h-[calc(100%-132px)] md:top-3.5 ${panelSide === "right" ? "md:left-auto md:right-3.5" : "md:right-auto md:left-3.5"} z-20 bg-sheet/[0.97] border-2 border-rule shadow-lg flex flex-col ${panelAnimClass} ${isClosingPanel ? "pointer-events-none" : ""}`}
            >
              {/* Header Kartu Detail */}
              <div className="flex items-start justify-between gap-2 px-4 pt-3 pb-2.5 border-b border-rule bg-paper/70">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold tabular-nums">
                    Bagian {chapter.id} · {chapter.periodLabel}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug mt-0.5">
                    {activeEvent.title}
                  </h2>
                  <p className="font-mono text-xs text-ink-muted mt-1 tabular-nums flex items-center gap-1.5">
                    <span>{activeEvent.year}</span>
                    <span aria-hidden="true">·</span>
                    <PinIcon className="w-3.5 h-3.5 shrink-0 text-brown" />
                    <span>{activeEvent.location}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClosePanel}
                  aria-label="Tutup panel dan kembali ke peta penuh"
                  className="shrink-0 w-9 h-9 bg-sheet border border-rule text-ink hover:bg-paper flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              {activeEvent.figures?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 px-4 py-2 border-b border-rule/30 bg-sheet">
                  {activeEvent.figures.map((fig) => (
                    <span
                      key={fig}
                      className="font-mono text-[11px] px-2 py-0.5 bg-paper border border-rule/30 text-ink"
                    >
                      {fig}
                    </span>
                  ))}
                </div>
              )}

              {/* Isi Cerita */}
              <div className="flex-1 overflow-y-auto overscroll-contain chrono-scroll px-4 py-3 space-y-3 text-sm leading-relaxed">
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold">
                    Kenapa Terjadi
                  </h3>
                  <p className="text-ink mt-0.5">{activeEvent.trigger}</p>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold mb-1">
                    Jalannya Peristiwa
                  </h3>
                  <p className="drop-cap text-ink leading-relaxed">
                    {activeEvent.story}
                  </p>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold">
                    Dampaknya
                  </h3>
                  <p className="text-ink mt-0.5">{activeEvent.impact}</p>
                </div>

                <div className="p-3 bg-paper border-l-4 border-brown">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-brown font-semibold">
                    Fakta Menarik
                  </p>
                  <p className="text-sm text-ink mt-0.5">{activeEvent.fact}</p>
                </div>

                {speechNotice && (
                  <p className="font-mono text-xs text-crimson" role="status">
                    {speechNotice}
                  </p>
                )}
              </div>

              {/* Aksi Kartu */}
              <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-t border-rule bg-paper/70">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className={`min-h-[44px] sm:min-h-[36px] px-3 border font-mono text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                    isSpeaking
                      ? "bg-crimson text-sheet border-rule"
                      : "bg-sheet text-ink border-rule hover:bg-paper"
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <StopIcon className="w-3.5 h-3.5" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <VolumeIcon className="w-3.5 h-3.5" />
                      <span>Bacakan</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={activeEventIdx === 0}
                  onClick={() =>
                    routes[activeEventIdx - 1]
                      ? openRoute(activeEventIdx - 1)
                      : openEvent(activeEventIdx - 1)
                  }
                  className="min-h-[44px] sm:min-h-[36px] flex-1 px-3 border border-rule bg-sheet font-mono text-xs font-semibold text-ink hover:bg-paper inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Sebelum</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeEventIdx < events.length - 1) {
                      if (routes[activeEventIdx]) {
                        openRoute(activeEventIdx);
                      } else {
                        openEvent(activeEventIdx + 1);
                      }
                    } else {
                      stopSpeech();
                      onOpenQuiz();
                    }
                  }}
                  className="min-h-[44px] sm:min-h-[36px] flex-1 px-3 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <span>
                    {activeEventIdx === events.length - 1
                      ? "Kuis"
                      : "Berikutnya"}
                  </span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          )
        )}

        {/* KONTROL ZOOM KANAN ATAS PETA */}
        <div className={`absolute top-3 z-10 flex flex-col gap-2 ${panelOpen && !isClosingPanel && panelSide === "right" ? "left-3" : "right-3"}`}>
          <div className="bg-sheet/95 border border-rule divide-y divide-rule/30 shadow-md">
            <button
              type="button"
              onClick={() => handleZoomBy(0.72)}
              aria-label="Perbesar peta"
              title="Perbesar"
              className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomBy(1.38)}
              aria-label="Perkecil peta"
              title="Perkecil"
              className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset zoom peta"
              title="Reset Zoom"
              className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
            >
              <CompassResetIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Tampilkan atau sembunyikan sidebar"
            title={sidebarOpen ? "Sembunyikan Sidebar" : "Tampilkan Sidebar"}
            className="hidden md:flex w-10 h-10 bg-sheet/95 border border-rule items-center justify-center text-ink hover:bg-paper hover:text-brown shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
          >
            <SidebarPanelIcon open={sidebarOpen} className="w-4 h-4" />
          </button>
        </div>

        {/* TIMELINE BAWAH MELAYANG DENGAN GRADIENT SCRIM ARSIP */}
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-transparent bg-gradient-to-t from-paper via-paper/90 to-transparent px-3 sm:px-5 pt-8 pb-3">
          {/* Tahun Besar Terpusat */}
          <div className="text-center mb-2">
            <div className="font-display text-2xl sm:text-3xl font-bold text-brown leading-none tabular-nums -translate-y-2.5">
              {panelOpen && !isClosingPanel && activeRoute && routeFromEv && routeToEv
                ? `${routeFromEv.year} → ${routeToEv.year}`
                : panelOpen && !isClosingPanel && activeEvent
                  ? activeEvent.year
                  : chapter.periodLabel}
            </div>
            <div className="inline-flex items-center gap-1.5 mt-1 px-3 py-0.5 bg-sheet/95 border border-rule/50 font-mono text-[11px] text-ink max-w-full truncate">
              {panelOpen && !isClosingPanel && activeRoute && routeFromEv && routeToEv
                ? `${activeRoute.title} — ${routeFromEv.shortLabel} ke ${routeToEv.shortLabel}`
                : panelOpen && !isClosingPanel && activeEvent
                  ? `${activeEvent.title} — ${activeEvent.location}`
                  : `${chapter.title} · ${visitedSet.length}/${events.length} titik dijelajahi`}
            </div>
          </div>

          {/* Baris Scrubber + Langkah Manual + Tombol Kuis */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleToggleAutoPlay}
                aria-pressed={isAutoPlaying}
                aria-label={
                  isAutoPlaying
                    ? "Hentikan alur otomatis"
                    : "Putar alur otomatis dari posisi saat ini"
                }
                title={
                  isAutoPlaying
                    ? "Hentikan alur otomatis"
                    : "Putar otomatis alur sejarah"
                }
                className={`h-10 px-2.5 border font-mono text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                  isAutoPlaying
                    ? "bg-crimson text-sheet border-rule hover:opacity-90"
                    : "bg-sheet text-ink border-rule hover:bg-paper"
                }`}
              >
                {isAutoPlaying ? (
                  <>
                    <StopIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Batal</span>
                  </>
                ) : (
                  <>
                    <PlayIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Auto</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!panelOpen || isClosingPanel || (activeRouteIdx === null && activeEventIdx === 0)}
                onClick={() => {
                  if (activeRouteIdx !== null) {
                    openEvent(activeRouteIdx);
                  } else if (routes[activeEventIdx - 1]) {
                    openRoute(activeEventIdx - 1);
                  } else {
                    openEvent(activeEventIdx - 1);
                  }
                }}
                aria-label="Langkah sebelumnya"
                title="Langkah Sebelumnya"
                className="w-10 h-10 border border-rule bg-sheet text-ink hover:bg-paper flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={
                  panelOpen && !isClosingPanel && activeRouteIdx === null && activeEventIdx === events.length - 1
                }
                onClick={() => {
                  if (!panelOpen || isClosingPanel) {
                    openEvent(0);
                  } else if (activeRouteIdx !== null) {
                    openEvent(activeRouteIdx + 1);
                  } else if (routes[activeEventIdx]) {
                    openRoute(activeEventIdx);
                  } else {
                    openEvent(activeEventIdx + 1);
                  }
                }}
                aria-label="Langkah berikutnya"
                title="Langkah Berikutnya"
                className="w-10 h-10 border border-rule bg-sheet text-ink hover:bg-paper flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-w-[140px] space-y-1">
              <input
                type="range"
                min={0}
                max={events.length - 1}
                value={activeEventIdx}
                aria-label={`Linimasa peristiwa ${chapter.title}`}
                onChange={(e) => openEvent(Number(e.target.value))}
                className="chrono-slider"
              />
              <div className="flex items-center justify-between gap-1">
                {events.map((ev, idx) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => openEvent(idx)}
                    className={`font-mono text-[10px] sm:text-[11px] tabular-nums cursor-pointer transition ${
                      panelOpen && !isClosingPanel && idx === activeEventIdx
                        ? "text-brown font-bold underline"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {ev.year}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onOpenQuiz();
              }}
              className="min-h-[44px] sm:min-h-[38px] px-4 border border-rule bg-brown text-sheet font-mono text-xs font-semibold shrink-0 hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
            >
              <QuizScrollIcon className="w-4 h-4" />
              <span>Kuis</span>
            </button>
          </div>
        </div>
      </div>

      {/* PANEL BAWAH MOBILE (COLLAPSIBLE DRAWER SETENGAH LAYAR) */}
      <div
        className={`md:hidden shrink-0 bg-sheet border-t-2 border-rule z-20 flex flex-col transition-[height] duration-300 ease-out ${
          mobileDrawerOpen ? "h-[50dvh]" : "h-[48px]"
        }`}
      >
        <button
          type="button"
          onClick={() => setMobileDrawerOpen((prev) => !prev)}
          aria-expanded={mobileDrawerOpen}
          aria-controls="mobile-map-drawer"
          className="w-full h-[46px] shrink-0 px-4 bg-paper hover:bg-sheet/80 flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-crimson"
        >
          <span className="w-8 h-1 bg-rule/35" aria-hidden="true" />
          <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-brown">
            <GridIcon className="w-3.5 h-3.5 shrink-0" />
            <span>Babak &amp; Peristiwa</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                mobileDrawerOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </span>
        </button>

        {mobileDrawerOpen && (
          <div
            id="mobile-map-drawer"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain chrono-scroll border-t border-rule/40 p-4 space-y-5"
          >
            {sidebarSections}
          </div>
        )}
      </div>

      {/* BILAH SAMPING KANAN (DESKTOP) */}
      {sidebarOpen && (
        <aside
          aria-label="Panel Babak Sejarah dan Lapisan Peta"
          className="hidden md:block md:w-[320px] shrink-0 bg-sheet border-l-2 border-rule overflow-y-auto chrono-scroll p-4 space-y-5"
        >
          {sidebarSections}
        </aside>
      )}
    </div>
  );
}