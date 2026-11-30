import { useCallback, useEffect, useMemo, useState } from "react";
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
  PlusIcon,
  QuizScrollIcon,
  RouteIcon,
  SidebarPanelIcon,
  StopIcon,
  TagIcon,
  VolumeIcon,
} from "../components/Icons";

const CHAPTER_COLORS = {
  1: "#904D00",
  2: "#9E2A2B",
  3: "#1E5F8A",
  4: "#2D6A4F",
};

const LAYER_ITEMS = [
  { key: "events", label: "Titik Peristiwa", desc: "pin & nomor urutan", Icon: PinIcon },
  { key: "routes", label: "Rute Perjalanan", desc: "garis alur antarlokasi", Icon: RouteIcon },
  { key: "labels", label: "Label Peta", desc: "tahun & nama tempat", Icon: TagIcon },
  { key: "grid", label: "Grid Koordinat Laut", desc: "garis lintang/bujur", Icon: GridIcon },
];

export default function MapPage({
  activeChapterIdx,
  onSelectChapter,
  passedChapters,
  visitedByChapter,
  onMarkVisited,
  onOpenQuiz,
}) {
  const chapter = CHAPTERS[activeChapterIdx];
  const events = chapter.events;
  const chapterColor = CHAPTER_COLORS[chapter.id] || "#904D00";
  const visitedSet = visitedByChapter[activeChapterIdx] || [];

  const [activeEventIdx, setActiveEventIdx] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [layers, setLayers] = useState({
    events: true,
    routes: true,
    labels: true,
    grid: true,
  });

  const {
    svgRef,
    viewport,
    isPanning,
    panHandlers,
    animateViewBox,
    zoomToPoint,
    zoomBy,
    resetView,
  } = useMapViewport();

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const openEvent = useCallback(
    (idx) => {
      const ev = events[idx];
      if (!ev) return;
      stopSpeech();
      setSpeechNotice("");
      setActiveEventIdx(idx);
      setPanelOpen(true);
      onMarkVisited(activeChapterIdx, ev.id);
      zoomToPoint(ev.coords.x, ev.coords.y);
    },
    [activeChapterIdx, events, onMarkVisited, stopSpeech, zoomToPoint]
  );

  const handleClosePanel = useCallback(() => {
    stopSpeech();
    setSpeechNotice("");
    setPanelOpen(false);
    animateViewBox(FULL_VIEWBOX);
  }, [animateViewBox, stopSpeech]);

  const handleZoomBy = zoomBy;
  const handleResetView = resetView;

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechNotice("Peramban ini belum mendukung fitur suara bawaan.");
      return;
    }
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    stopSpeech();
    setSpeechNotice("");
    const ev = events[activeEventIdx];
    const text = `${ev.year}, ${ev.title} di ${ev.location}. Kenapa terjadi: ${ev.trigger} Jalannya peristiwa: ${ev.story} Dampaknya: ${ev.impact} Fakta menarik: ${ev.fact}`;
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
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const orderedMarkers = useMemo(() => {
    const items = events.map((ev, idx) => ({ ev, idx }));
    if (!panelOpen) return items;
    return items.sort((a, b) =>
      a.idx === activeEventIdx ? 1 : b.idx === activeEventIdx ? -1 : 0
    );
  }, [events, panelOpen, activeEventIdx]);

  const activeEvent = events[activeEventIdx];

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-paper overflow-y-auto md:overflow-hidden">
      {/* AREA PETA UTAMA + HUD */}
      <div className="relative flex-1 min-h-[340px] md:min-h-0 flex flex-col overflow-hidden bg-sea">
        {/* Panggung SVG Peta */}
        <div className="archival-map archival-map-interactive w-full h-[310px] sm:h-[380px] md:h-full">
          <svg
            ref={svgRef}
            viewBox="0 0 1200 459.57"
            preserveAspectRatio="xMidYMid meet"
            className={isPanning ? "is-panning" : undefined}
            {...panHandlers}
            role="img"
            aria-label={`Peta interaktif ${chapter.title} (${chapter.periodLabel})`}
          >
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
                  const mx = (ev.coords.x + next.coords.x) / 2;
                  const my = Math.min(ev.coords.y, next.coords.y) - 26;
                  const d = `M ${ev.coords.x},${ev.coords.y} Q ${mx},${my} ${next.coords.x},${next.coords.y}`;
                  const isTraversed = panelOpen && idx < activeEventIdx;

                  return (
                    <g key={`route-${ev.id}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke="#4A4238"
                        strokeWidth="1.6"
                        strokeDasharray="5 5"
                        opacity="0.45"
                      />
                      {isTraversed && (
                        <path
                          d={d}
                          fill="none"
                          stroke="#9E2A2B"
                          strokeWidth="2.4"
                          strokeLinecap="round"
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
                  const isActive = panelOpen && idx === activeEventIdx;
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
                      onClick={() => openEvent(idx)}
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
          <div className="hidden md:flex flex-col items-start gap-1.5 absolute top-3.5 left-3.5 z-10 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 bg-sheet/95 border border-rule font-mono text-xs font-semibold text-brown shadow-sm tabular-nums">
              <PinIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Bagian {chapter.id}: {chapter.title} ({visitedSet.length}/{events.length})
              </span>
            </div>
            <div className="pointer-events-auto inline-flex items-center px-3 py-1 bg-paper/95 border border-rule/50 text-xs text-ink-muted shadow-sm">
              Klik titik di peta untuk zoom &amp; membaca cerita · tahan klik kiri lalu seret untuk menggeser
            </div>
          </div>
        ) : (
          activeEvent && (
            <aside
              aria-live="polite"
              className="w-full md:w-[372px] md:max-h-[calc(100%-132px)] md:absolute md:top-3.5 md:left-3.5 z-20 bg-sheet/95 md:backdrop-blur-sm border-t-2 md:border-2 border-rule shadow-lg flex flex-col"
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
              <div className="flex-1 overflow-y-auto chrono-scroll px-4 py-3 space-y-3 text-sm leading-relaxed">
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
                  onClick={() => openEvent(activeEventIdx - 1)}
                  className="min-h-[44px] sm:min-h-[36px] flex-1 px-3 border border-rule bg-sheet font-mono text-xs font-semibold text-ink hover:bg-paper inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Sblm</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeEventIdx < events.length - 1) {
                      openEvent(activeEventIdx + 1);
                    } else {
                      stopSpeech();
                      onOpenQuiz();
                    }
                  }}
                  className="min-h-[44px] sm:min-h-[36px] flex-1 px-3 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <span>
                    {activeEventIdx === events.length - 1
                      ? "Kuis 5 Soal"
                      : "Berikutnya"}
                  </span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          )
        )}

        {/* KONTROL ZOOM KANAN ATAS PETA */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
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
              aria-label="Reset peta penuh"
              title="Reset Peta Penuh"
              className="w-10 h-10 flex items-center justify-center text-ink hover:bg-paper hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
            >
              <CompassResetIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Tampilkan atau sembunyikan bilah samping"
            title={sidebarOpen ? "Sembunyikan Bilah Samping" : "Tampilkan Bilah Samping"}
            className="hidden md:flex w-10 h-10 bg-sheet/95 border border-rule items-center justify-center text-ink hover:bg-paper hover:text-brown shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson"
          >
            <SidebarPanelIcon open={sidebarOpen} className="w-4 h-4" />
          </button>
        </div>

        {/* TIMELINE BAWAH MELAYANG DENGAN GRADIENT SCRIM ARSIP */}
        <div className="md:absolute md:bottom-0 md:left-0 md:right-0 z-10 bg-sheet md:bg-transparent md:bg-gradient-to-t md:from-paper md:via-paper/90 md:to-transparent px-3 sm:px-5 pt-3 md:pt-8 pb-3 border-t-2 border-rule md:border-t-0">
          {/* Tahun Besar Terpusat */}
          <div className="text-center mb-2">
            <div className="font-display text-2xl sm:text-3xl font-bold text-brown leading-none tabular-nums">
              {panelOpen && activeEvent ? activeEvent.year : chapter.periodLabel}
            </div>
            <div className="inline-flex items-center gap-1.5 mt-1 px-3 py-0.5 bg-sheet/95 border border-rule/50 font-mono text-[11px] text-ink max-w-full truncate">
              {panelOpen && activeEvent
                ? `${activeEvent.title} — ${activeEvent.location}`
                : `${chapter.title} · ${visitedSet.length}/${events.length} titik dijelajahi`}
            </div>
          </div>

          {/* Baris Scrubber + Langkah Manual + Tombol Kuis */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={!panelOpen || activeEventIdx === 0}
                onClick={() => openEvent(activeEventIdx - 1)}
                aria-label="Peristiwa sebelumnya"
                title="Peristiwa Sebelumnya"
                className="w-10 h-10 border border-rule bg-sheet text-ink hover:bg-paper flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={panelOpen && activeEventIdx === events.length - 1}
                onClick={() =>
                  openEvent(panelOpen ? activeEventIdx + 1 : 0)
                }
                aria-label="Peristiwa berikutnya"
                title="Peristiwa Berikutnya"
                className="w-10 h-10 border border-rule bg-sheet text-ink hover:bg-paper flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-w-[170px] space-y-1">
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
                      panelOpen && idx === activeEventIdx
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
              <span>Kuis 5 Soal</span>
            </button>
          </div>
        </div>
      </div>

      {/* BILAH SAMPING KANAN */}
      {sidebarOpen && (
        <aside
          aria-label="Panel Babak Sejarah dan Lapisan Peta"
          className="w-full md:w-[320px] shrink-0 bg-sheet border-t-2 md:border-t-0 md:border-l-2 border-rule overflow-y-auto chrono-scroll p-4 space-y-5"
        >
          {/* Bagian 1: Babak Sejarah (semua terbuka bebas) */}
          <section>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted font-semibold mb-2.5">
              Babak Sejarah
            </h2>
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
                const isSelected = panelOpen && idx === activeEventIdx;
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

            </div>
          </section>
        </aside>
      )}
    </div>
  );
}
