import { useCallback, useState } from "react";
import Navbar from "./components/Navbar";
import MapPage from "./pages/MapPage";
import QuizPage from "./pages/QuizPage";
import CustomPage from "./pages/CustomPage";
import { isQuizPassed } from "./data/historyData";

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

  const handleCompleteQuiz = useCallback((chapterIdx, score, total) => {
    setQuizBestScores((prev) => ({
      ...prev,
      [chapterIdx]: Math.max(prev[chapterIdx] ?? 0, score),
    }));
    if (isQuizPassed(score, total)) {
      setPassedChapters((prev) =>
        prev.includes(chapterIdx) ? prev : [...prev, chapterIdx]
      );
    }
  }, []);

  return (
    <div className="h-[100dvh] flex flex-col bg-paper text-ink overflow-hidden">
      {/* Navbar Utama (Terkunci di paling atas) */}
      <div className="shrink-0 z-30">
        <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Area Konten Utama */}
      {activeTab === "map" ? (
        <main className="flex-1 min-h-0 w-full overflow-hidden">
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
        <main className="flex-1 min-h-0 w-full overflow-y-auto md:overflow-hidden chrono-scroll">
          <CustomPage />
        </main>
      ) : (
        <main className="flex-1 min-h-0 w-full overflow-y-auto chrono-scroll">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
            <QuizPage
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