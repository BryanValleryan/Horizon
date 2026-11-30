import { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import MapPage from "./pages/MapPage";
import QuizPage from "./pages/QuizPage";

const STORAGE_KEY = "jejak_nusantara_v1";

const DEFAULT_PERSISTED = {
  passedChapters: [],
  quizBestScores: {},
  visitedByChapter: {},
};

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw);
    return {
      passedChapters: Array.isArray(parsed.passedChapters)
        ? parsed.passedChapters
        : [],
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === "object"
          ? parsed.quizBestScores
          : {},
      visitedByChapter:
        parsed.visitedByChapter && typeof parsed.visitedByChapter === "object"
          ? parsed.visitedByChapter
          : {},
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export default function App() {
  const [persisted, setPersisted] = useState(() => loadPersistedState());
  const [activeTab, setActiveTab] = useState("map");
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [persisted]);

  const handleMarkVisited = useCallback((chapterIdx, eventId) => {
    setPersisted((prev) => {
      const existing = prev.visitedByChapter[chapterIdx] || [];
      if (existing.includes(eventId)) return prev;
      return {
        ...prev,
        visitedByChapter: {
          ...prev.visitedByChapter,
          [chapterIdx]: [...existing, eventId],
        },
      };
    });
  }, []);

  const handleCompleteQuiz = useCallback((chapterIdx, score) => {
    setPersisted((prev) => {
      const prevBest = prev.quizBestScores[chapterIdx] ?? 0;
      const bestScore = Math.max(prevBest, score);
      const passed = score >= 3;
      const passedSet = new Set(prev.passedChapters);
      if (passed) passedSet.add(chapterIdx);

      return {
        ...prev,
        passedChapters: [...passedSet],
        quizBestScores: {
          ...prev.quizBestScores,
          [chapterIdx]: bestScore,
        },
      };
    });
  }, []);

  return (
    <div className="min-h-screen md:h-screen flex flex-col bg-paper text-ink md:overflow-hidden">
      {/* Navbar Utama */}
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Area Konten Utama */}
      {activeTab === "map" ? (
        <main className="flex-1 w-full md:overflow-hidden">
          <MapPage
            key={activeChapterIdx}
            activeChapterIdx={activeChapterIdx}
            onSelectChapter={setActiveChapterIdx}
            passedChapters={persisted.passedChapters}
            visitedByChapter={persisted.visitedByChapter}
            onMarkVisited={handleMarkVisited}
            onOpenQuiz={() => setActiveTab("quiz")}
          />
        </main>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 overflow-y-auto chrono-scroll">
          {activeTab === "custom" && (
            <section className="bg-sheet border border-rule p-6">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Studio Kreator
              </p>
              <h1 className="font-display text-2xl font-bold mt-1">
                Editor Peta &amp; Kuis Mandiri
              </h1>
              <p className="text-ink-muted mt-2">
                Halaman untuk menambah titik lokasi, membuat jalur berpanah, impor gambar peta, dan menyusun soal kuis sendiri.
              </p>
            </section>
          )}

          {activeTab === "quiz" && (
            <QuizPage
              key={activeChapterIdx}
              activeChapterIdx={activeChapterIdx}
              onSelectChapter={setActiveChapterIdx}
              passedChapters={persisted.passedChapters}
              quizBestScores={persisted.quizBestScores}
              onCompleteQuiz={handleCompleteQuiz}
              onGoToMap={() => setActiveTab("map")}
            />
          )}
        </main>
      )}
    </div>
  );
}
