import { useState } from "react";
import { CHAPTERS } from "../data/historyData";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  AtlasMapIcon,
  CheckIcon,
  CloseIcon,
  RetryIcon,
} from "../components/Icons";

export default function QuizPage({
  activeChapterIdx,
  onSelectChapter,
  passedChapters,
  quizBestScores,
  onCompleteQuiz,
  onGoToMap,
}) {
  const chapter = CHAPTERS[activeChapterIdx];
  const questions = chapter.quiz;

  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[qIdx];
  const isAnswered = selectedOpt !== null;
  const passed = score >= 3;
  const hasNextChapter = activeChapterIdx < CHAPTERS.length - 1;

  const handleSelectOption = (optIdx) => {
    if (isAnswered) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.ans) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextStep = () => {
    if (qIdx < questions.length - 1) {
      setQIdx((prev) => prev + 1);
      setSelectedOpt(null);
      return;
    }
    setFinished(true);
    onCompleteQuiz(activeChapterIdx, score);
  };

  const handleRetry = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="space-y-5">
      {/* Pemilih Bagian untuk Kuis (semua terbuka bebas) */}
      <section
        aria-label="Pilih Bagian Kuis"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
      >
        {CHAPTERS.map((ch, idx) => {
          const isActive = idx === activeChapterIdx;
          const isPassed = passedChapters.includes(idx);
          const best = quizBestScores[idx];

          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectChapter(idx)}
              className={`min-h-[44px] p-3 border text-left transition flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                isActive
                  ? "bg-sheet border-rule border-b-2 border-b-brown"
                  : "bg-sheet/60 border-rule/40 hover:border-rule"
              }`}
            >
              <div className="min-w-0">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                  Bagian {ch.id} · {ch.periodLabel}
                </span>
                <span className="block font-display text-sm font-bold text-ink truncate">
                  {ch.title}
                </span>
              </div>
              <span
                className={`shrink-0 font-mono text-[11px] px-2 py-0.5 border tabular-nums inline-flex items-center gap-1 ${
                  isPassed
                    ? "bg-forest text-sheet border-rule"
                    : "bg-paper text-ink-muted border-rule/30"
                }`}
              >
                {isPassed && <CheckIcon className="w-3 h-3" />}
                <span>
                  {isPassed
                    ? `${best ?? 3}/5`
                    : best !== undefined
                      ? `${best}/5`
                      : "0/5"}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Kartu Soal atau Ringkasan Skor */}
      <section className="bg-sheet border-2 border-rule p-4 sm:p-6 max-w-3xl mx-auto">
        {!finished ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-brown font-semibold">
                  Bagian {chapter.id} · {chapter.title}
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-ink mt-0.5">
                  Mini Kuis Pemahaman
                </h1>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 bg-paper border border-rule tabular-nums font-semibold">
                Soal {qIdx + 1} dari {questions.length}
              </span>
            </div>

            <p className="text-base sm:text-lg font-semibold text-ink leading-relaxed">
              {currentQ.q}
            </p>

            <div className="space-y-2.5" role="group" aria-label="Pilihan Jawaban">
              {currentQ.opts.map((opt, idx) => {
                const isCorrectOpt = idx === currentQ.ans;
                const isChosen = idx === selectedOpt;

                let stateClass =
                  "bg-paper border-rule/40 hover:border-rule text-ink";
                if (isAnswered) {
                  if (isCorrectOpt) {
                    stateClass =
                      "border-2 border-forest bg-forest/15 text-ink font-semibold";
                  } else if (isChosen) {
                    stateClass =
                      "border-2 border-crimson bg-crimson/15 text-ink";
                  } else {
                    stateClass =
                      "bg-paper/60 border-rule/20 text-ink-muted";
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full min-h-[44px] px-4 py-3 border text-left text-sm sm:text-base transition flex items-start gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${stateClass} ${
                      isAnswered ? "cursor-default" : "cursor-pointer"
                    }`}
                  >
                    <span className="font-mono text-xs font-bold px-1.5 py-0.5 border border-rule/40 bg-sheet shrink-0 mt-0.5">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                role="status"
                aria-live="polite"
                className={`p-3.5 border-l-4 ${
                  selectedOpt === currentQ.ans
                    ? "border-forest bg-forest/10"
                    : "border-crimson bg-crimson/10"
                }`}
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider mb-1 inline-flex items-center gap-1.5">
                  {selectedOpt === currentQ.ans ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 text-forest" />
                      <span>Jawaban Benar</span>
                    </>
                  ) : (
                    <>
                      <CloseIcon className="w-3.5 h-3.5 text-crimson" />
                      <span>Jawaban Belum Tepat</span>
                    </>
                  )}
                </p>
                <p className="text-sm text-ink">{currentQ.exp}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-rule/30">
              <button
                type="button"
                onClick={onGoToMap}
                className="min-h-[44px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Kembali ke Peta</span>
              </button>

              {isAnswered && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="min-h-[44px] px-5 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <span>
                    {qIdx < questions.length - 1
                      ? "Soal Berikutnya"
                      : "Lihat Hasil Skor"}
                  </span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="pb-3 border-b border-rule">
              <p className="font-mono text-xs uppercase tracking-widest text-brown font-semibold">
                Hasil Evaluasi · Bagian {chapter.id}
              </p>
              <h1 className="font-display text-2xl font-bold text-ink mt-1">
                Skor Kamu:{" "}
                <span className="tabular-nums">
                  {score} / {questions.length}
                </span>
              </h1>
            </div>

            <div
              className={`p-4 border-l-4 ${
                passed
                  ? "border-forest bg-forest/10"
                  : "border-crimson bg-crimson/10"
              }`}
            >
              {passed ? (
                hasNextChapter ? (
                  <p className="text-sm sm:text-base text-ink">
                    Bagian ini tuntas dengan baik! Kamu dapat melanjutkan ke{" "}
                    <strong>
                      Bagian {activeChapterIdx + 2} (
                      {CHAPTERS[activeChapterIdx + 1].title})
                    </strong>{" "}
                    atau menjelajahi bagian lain kapan saja.
                  </p>
                ) : (
                  <p className="text-sm sm:text-base text-ink">
                    Luar biasa! Kamu telah menuntaskan seluruh perjalanan sejarah
                    Nusantara dari kedatangan Belanda (1596) hingga KMB (1949).
                  </p>
                )
              ) : (
                <p className="text-sm sm:text-base text-ink">
                  Skor belum mencapai target <strong>3 dari 5 soal</strong>.
                  Kamu dapat meninjau kembali cerita di peta atau langsung
                  mencoba ulang kuis ini.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[44px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <RetryIcon className="w-3.5 h-3.5" />
                <span>Ulangi Kuis</span>
              </button>
              <button
                type="button"
                onClick={onGoToMap}
                className="min-h-[44px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                <AtlasMapIcon className="w-3.5 h-3.5" />
                <span>Kembali ke Peta</span>
              </button>
              {hasNextChapter && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(activeChapterIdx + 1);
                    onGoToMap();
                  }}
                  className="min-h-[44px] px-5 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                >
                  <span>Lanjut ke Bagian {activeChapterIdx + 2}</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
