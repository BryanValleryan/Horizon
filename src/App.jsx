import { useCallback, useState } from "react";
import Navbar from "./components/Navbar";
import MapPage from "./pages/MapPage";
import QuizPage from "./pages/QuizPage";
import CustomPage from "./pages/CustomPage";

export default function App() {
  const [passedChapters, setPassedChapters] = useState([]);
  const [quizBestScores, setQuizBestScores] = useState({});
  const [visitedByChapter, setVisitedByChapter] = useState({});
  const [customQuizzes, setCustomQuizzes] = useState([]);
  const [activeTab, setActiveTab] = useState("map");
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const handleMarkVisited = useCallback((chapterIdx, eventId) => {
    setVisitedByChapter((prev) => {
      const existing = prev[chapterIdx] || [];
      if (existing.includes(eventId)) return prev;
      return {
        ...prev,
        [chapterIdx]: [...existing, eventId],
      };
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    setVisitedByChapter({});
    setPassedChapters([]);
    setQuizBestScores({});
  }, []);

  const handleCompleteQuiz = useCallback((chapterIdx, score) => {
    setQuizBestScores((prev) => ({
      ...prev,
      [chapterIdx]: Math.max(prev[chapterIdx] ?? 0, score),
    }));
    if (score >= 3) {
      setPassedChapters((prev) =>
        prev.includes(chapterIdx) ? prev : [...prev, chapterIdx]
      );
    }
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
            passedChapters={passedChapters}
            visitedByChapter={visitedByChapter}
            onMarkVisited={handleMarkVisited}
            onResetVisited={handleResetProgress}
            onOpenQuiz={() => setActiveTab("quiz")}
          />
        </main>
      ) : activeTab === "custom" ? (
        <main className="flex-1 w-full md:overflow-hidden">
          <CustomPage />
        </main>
      ) : (
        <main className="flex-1 w-full overflow-y-auto chrono-scroll">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
            <QuizPage
              key={activeChapterIdx}
              activeChapterIdx={activeChapterIdx}
              onSelectChapter={setActiveChapterIdx}
              passedChapters={passedChapters}
              quizBestScores={quizBestScores}
              onCompleteQuiz={handleCompleteQuiz}
              onGoToMap={() => setActiveTab("map")}
              customQuizzes={customQuizzes}
              onChangeCustomQuizzes={setCustomQuizzes}
            />
          </div>
        </main>
      )}
    </div>
  );
}