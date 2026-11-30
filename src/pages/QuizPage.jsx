import { useMemo, useState } from "react";
import { CHAPTERS } from "../data/historyData";
import QuizBuilder from "../components/QuizBuilder";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function normalizeChapterQuizzes() {
  return CHAPTERS.map((ch, idx) => {
    const rawList = Array.isArray(ch.quiz)
      ? ch.quiz
      : Array.isArray(ch.quiz?.questions)
        ? ch.quiz.questions
        : Array.isArray(ch.questions)
          ? ch.questions
          : [];

    const questions = rawList.map((item, qIdx) => ({
      id: item.id || `ch-${ch.id}-q-${qIdx}`,
      question: item.question || item.prompt || "",
      options: item.options || item.choices || [],
      correctIndex:
        typeof item.correctIndex === "number"
          ? item.correctIndex
          : typeof item.answerIndex === "number"
            ? item.answerIndex
            : 0,
      explanation: item.explanation || "",
    }));

    return {
      id: `chapter-quiz-${ch.id}`,
      chapterIndex: idx,
      isBuiltIn: true,
      title: `Babak ${ch.id}: ${ch.title}`,
      periodLabel: ch.periodLabel,
      description: `Evaluasi pemahaman materi ${ch.title} (${ch.periodLabel}).`,
      questions,
    };
  }).filter((q) => q.questions.length > 0);
}

export default function QuizPage({
  activeChapterIdx = 0,
  onSelectChapter,
  passedChapters = [],
  quizBestScores = {},
  onCompleteQuiz,
  onGoToMap,
  customQuizzes: externalQuizzes,
  onChangeCustomQuizzes,
}) {
  const [internalQuizzes, setInternalQuizzes] = useState([]);
  const customQuizzes = externalQuizzes ?? internalQuizzes;
  const setCustomQuizzes = onChangeCustomQuizzes ?? setInternalQuizzes;

  const [viewMode, setViewMode] = useState("list"); // "list" | "builder" | "play"
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState("");

  const builtInQuizzes = useMemo(() => normalizeChapterQuizzes(), []);

  const handleOpenCreate = () => {
    setEditingQuiz(null);
    setNotice("");
    setViewMode("builder");
  };

  const handleOpenEdit = (quiz) => {
    setEditingQuiz(quiz);
    setNotice("");
    setViewMode("builder");
  };

  const handleSaveQuiz = (quizPayload) => {
    setCustomQuizzes((prev) => {
      const exists = prev.some((item) => item.id === quizPayload.id);
      return exists
        ? prev.map((item) => (item.id === quizPayload.id ? quizPayload : item))
        : [quizPayload, ...prev];
    });
    setEditingQuiz(null);
    setViewMode("list");
    setNotice(`Kuis "${quizPayload.title}" berhasil ditambahkan.`);
  };

  const handleDeleteQuiz = (quiz) => {
    setCustomQuizzes((prev) => prev.filter((item) => item.id !== quiz.id));
    setNotice(`Kuis "${quiz.title}" telah dihapus.`);
  };

  const handleStartQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setAnswers({});
    setSubmitted(false);
    setNotice("");
    setViewMode("play");
  };

  const handleSelectAnswer = (qId, optIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!selectedQuiz) return;
    setSubmitted(true);

    const correctCount = selectedQuiz.questions.reduce(
      (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );

    if (
      selectedQuiz.isBuiltIn &&
      typeof selectedQuiz.chapterIndex === "number" &&
      typeof onCompleteQuiz === "function"
    ) {
      onCompleteQuiz(selectedQuiz.chapterIndex, correctCount);
    }
  };

  /* -------------------- TAMPILAN 1: BUILDER KUIS -------------------- */
  if (viewMode === "builder") {
    return (
      <div className="max-w-4xl w-full mx-auto">
        <QuizBuilder
          initialQuiz={editingQuiz}
          onSave={handleSaveQuiz}
          onCancel={() => {
            setEditingQuiz(null);
            setViewMode("list");
          }}
        />
      </div>
    );
  }

  /* -------------------- TAMPILAN 2: MENGERJAKAN KUIS -------------------- */
  if (viewMode === "play" && selectedQuiz) {
    const total = selectedQuiz.questions.length;
    const answeredCount = Object.keys(answers).length;
    const correctCount = selectedQuiz.questions.reduce(
      (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const score = Math.round((correctCount / total) * 100);

    return (
      <div className="max-w-4xl w-full mx-auto space-y-5">
        <div className="bg-sheet border border-rule p-5 sm:p-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-brown font-semibold">
              {selectedQuiz.isBuiltIn ? selectedQuiz.periodLabel : "Kuis Mandiri"}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-ink mt-0.5">
              {selectedQuiz.title}
            </h1>
            {selectedQuiz.description && (
              <p className="text-sm text-ink-muted mt-1">{selectedQuiz.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className="min-h-[38px] px-3.5 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet cursor-pointer"
          >
            ← Daftar Kuis
          </button>
        </div>

        {submitted && (
          <div className="bg-sheet border-2 border-brown p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  Hasil Pengerjaan
                </p>
                <p className="font-display text-3xl font-bold text-ink mt-0.5 tabular-nums">
                  Nilai: {score} / 100
                </p>
                <p className="font-mono text-xs text-ink-muted mt-1">
                  Benar {correctCount} dari {total} soal
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {typeof onGoToMap === "function" && (
                  <button
                    type="button"
                    onClick={onGoToMap}
                    className="min-h-[40px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet cursor-pointer"
                  >
                    Kembali ke Peta
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStartQuiz(selectedQuiz)}
                  className="min-h-[40px] px-4 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  Ulangi Kuis
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {selectedQuiz.questions.map((q, idx) => {
            const picked = answers[q.id];
            return (
              <div key={q.id} className="bg-sheet border border-rule p-5 space-y-3">
                <p className="font-mono text-xs font-bold text-brown">
                  Pertanyaan {idx + 1} dari {total}
                </p>
                <p className="text-base font-semibold text-ink leading-relaxed">
                  {q.question}
                </p>

                <div className="space-y-2 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRight = q.correctIndex === optIdx;
                    let cardStyle = "bg-paper/70 border-rule/50 hover:bg-paper";

                    if (submitted) {
                      if (isRight) {
                        cardStyle = "bg-paper border-forest border-2 font-semibold";
                      } else if (isPicked && !isRight) {
                        cardStyle = "bg-paper border-crimson border-2";
                      } else {
                        cardStyle = "bg-paper/40 border-rule/30 opacity-75";
                      }
                    } else if (isPicked) {
                      cardStyle = "bg-paper border-brown border-2 font-semibold";
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelectAnswer(q.id, optIdx)}
                        className={`w-full p-3 border text-left flex items-center gap-3 transition cursor-pointer disabled:cursor-default ${cardStyle}`}
                      >
                        <span className="w-7 h-7 shrink-0 border border-rule bg-sheet font-mono text-xs font-bold flex items-center justify-center">
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-sm text-ink">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && q.explanation && (
                  <div className="p-3 bg-paper border-l-4 border-brown text-xs text-ink">
                    <strong className="font-mono uppercase text-brown">Pembahasan: </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="bg-sheet border border-rule p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              Terjawab: {answeredCount} / {total} soal
            </span>
            <button
              type="button"
              disabled={answeredCount < total}
              onClick={handleSubmitQuiz}
              className="min-h-[42px] px-6 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Selesai &amp; Lihat Nilai
            </button>
          </div>
        )}
      </div>
    );
  }

  /* -------------------- TAMPILAN 3: DAFTAR KUIS -------------------- */
  return (
    <div className="space-y-6">
      <section className="bg-sheet border border-rule p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-brown font-semibold">
            Evaluasi Pembelajaran Sejarah
          </p>
          <h1 className="font-display text-2xl font-bold text-ink mt-0.5">
            Bank Kuis &amp; Studio Soal
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Kerjakan kuis per babak sejarah atau buat paket soal mandiri untuk sesi pembelajaran.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {typeof onGoToMap === "function" && (
            <button
              type="button"
              onClick={onGoToMap}
              className="min-h-[42px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet cursor-pointer"
            >
              ← Kembali ke Peta
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="min-h-[42px] px-5 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            + Buat Kuis Sendiri
          </button>
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className="p-3.5 bg-sheet border border-rule border-l-4 border-l-brown font-mono text-xs text-ink"
        >
          {notice}
        </div>
      )}

      {/* Bagian A: Kuis Buatan Sendiri (In-Memory) */}
      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-wider text-brown font-semibold">
          Kuis Mandiri ({customQuizzes.length})
        </h2>

        {customQuizzes.length === 0 ? (
          <div className="bg-sheet/70 border border-dashed border-rule p-6 text-center space-y-2">
            <p className="text-sm text-ink font-medium">
              Belum ada kuis mandiri yang dibuat pada sesi ini.
            </p>
            <p className="text-xs text-ink-muted">
              Klik tombol <strong>+ Buat Kuis Sendiri</strong> di atas untuk menyusun soal pilihan ganda beserta kunci jawaban dan pembahasannya.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customQuizzes.map((quiz) => (
              <article
                key={quiz.id}
                className="bg-sheet border border-rule border-l-4 border-l-brown p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                    <span>Kuis Mandiri</span>
                    <span className="tabular-nums">{quiz.questions.length} Soal</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink mt-1">
                    {quiz.title}
                  </h3>
                  {quiz.description && (
                    <p className="text-xs text-ink-muted mt-1 line-clamp-2">
                      {quiz.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rule/30">
                  <button
                    type="button"
                    onClick={() => handleStartQuiz(quiz)}
                    className="min-h-[36px] px-4 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    Kerjakan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(quiz)}
                    className="min-h-[36px] px-3 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuiz(quiz)}
                    className="min-h-[36px] px-3 border border-rule/50 bg-paper font-mono text-xs text-crimson hover:border-crimson cursor-pointer ml-auto"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Bagian B: Kuis Bawaan Babak Sejarah */}
      {builtInQuizzes.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-wider text-brown font-semibold">
            Kuis Babak Sejarah ({builtInQuizzes.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {builtInQuizzes.map((quiz) => {
              const isPassed = passedChapters.includes(quiz.chapterIndex);
              const isCurrent = quiz.chapterIndex === activeChapterIdx;
              const bestScore = quizBestScores[quiz.chapterIndex];

              return (
                <article
                  key={quiz.id}
                  className={`bg-sheet border p-5 flex flex-col justify-between gap-4 ${
                    isCurrent ? "border-rule border-2" : "border-rule"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                      <span>{quiz.periodLabel}</span>
                      <span className="tabular-nums">
                        {quiz.questions.length} Soal
                        {typeof bestScore === "number"
                          ? ` · Skor Terbaik: ${bestScore}/${quiz.questions.length}`
                          : ""}
                        {isPassed ? " · Lulus" : ""}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-ink mt-1">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-ink-muted mt-1">{quiz.description}</p>
                  </div>

                  <div className="pt-2 border-t border-rule/30">
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof onSelectChapter === "function") {
                          onSelectChapter(quiz.chapterIndex);
                        }
                        handleStartQuiz(quiz);
                      }}
                      className="min-h-[36px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-brown hover:text-sheet transition cursor-pointer"
                    >
                      Mulai Kuis Babak
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}