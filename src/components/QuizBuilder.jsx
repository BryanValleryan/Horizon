import { useState } from "react";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function createEmptyQuestion() {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
  };
}

export default function QuizBuilder({ initialQuiz = null, onSave, onCancel }) {
  const [title, setTitle] = useState(initialQuiz?.title || "");
  const [description, setDescription] = useState(initialQuiz?.description || "");
  const [questions, setQuestions] = useState(
    initialQuiz?.questions?.length ? initialQuiz.questions : [createEmptyQuestion()]
  );
  const [errorMsg, setErrorMsg] = useState("");

  const updateQuestionField = (qIdx, field, value) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIdx ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (qIdx, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        const nextOptions = [...q.options];
        nextOptions[optIdx] = value;
        return { ...q, options: nextOptions };
      })
    );
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  };

  const handleRemoveQuestion = (qIdx) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIdx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!title.trim()) {
      setErrorMsg("Judul kuis wajib diisi.");
      return;
    }

    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!q.question.trim()) {
        setErrorMsg(`Pertanyaan pada soal nomor ${i + 1} belum diisi.`);
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setErrorMsg(`Semua pilihan jawaban (A–D) pada soal nomor ${i + 1} wajib diisi.`);
        return;
      }
    }

    onSave({
      id: initialQuiz?.id || `quiz-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      questions: questions.map((q) => ({
        ...q,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        explanation: q.explanation.trim(),
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Editor */}
      <div className="bg-sheet border border-rule p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-brown font-semibold">
            Studio Pembuat Kuis
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-ink mt-0.5">
            {initialQuiz ? "Edit Kuis Sejarah" : "Buat Kuis Baru"}
          </h1>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[40px] px-4 border border-rule bg-paper font-mono text-xs font-semibold text-ink hover:bg-sheet cursor-pointer"
        >
          ← Kembali ke Daftar Kuis
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 bg-sheet border-2 border-crimson font-mono text-xs text-crimson font-semibold"
        >
          {errorMsg}
        </div>
      )}

      {/* Bagian 1: Identitas Kuis */}
      <section className="bg-sheet border border-rule p-5 sm:p-6 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-wider text-brown font-semibold border-b border-rule/30 pb-2">
          1. Identitas Kuis
        </h2>

        <div>
          <label className="block font-mono text-xs font-semibold text-ink mb-1">
            Judul Kuis <span className="text-crimson">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Ulangan Harian — Pergerakan Nasional"
            className="w-full px-3 py-2 bg-paper border border-rule text-sm text-ink focus:outline-2 focus:outline-brown"
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-semibold text-ink mb-1">
            Deskripsi / Petunjuk Pengerjaan (Opsional)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tuliskan petunjuk singkat atau cakupan materi..."
            className="w-full px-3 py-2 bg-paper border border-rule text-sm text-ink focus:outline-2 focus:outline-brown"
          />
        </div>
      </section>

      {/* Bagian 2: Daftar Soal */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-wider text-brown font-semibold">
          2. Daftar Pertanyaan ({questions.length} Soal)
        </h2>

        {questions.map((q, qIdx) => (
          <div
            key={q.id}
            className="bg-sheet border border-rule border-l-4 border-l-brown p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-brown">
                Soal #{qIdx + 1}
              </span>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(qIdx)}
                  className="px-2.5 py-1 border border-rule/50 bg-paper font-mono text-[11px] text-crimson hover:border-crimson cursor-pointer"
                >
                  Hapus Soal
                </button>
              )}
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold text-ink mb-1">
                Pertanyaan <span className="text-crimson">*</span>
              </label>
              <textarea
                rows={2}
                value={q.question}
                onChange={(e) => updateQuestionField(qIdx, "question", e.target.value)}
                placeholder="Tuliskan pertanyaan sejarah di sini..."
                className="w-full px-3 py-2 bg-paper border border-rule text-sm text-ink focus:outline-2 focus:outline-brown"
              />
            </div>

            <div className="space-y-2">
              <p className="font-mono text-xs font-semibold text-ink">
                Pilihan Jawaban{" "}
                <span className="text-ink-muted font-normal">
                  (Klik huruf untuk menandai kunci jawaban benar)
                </span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctIndex === optIdx;
                  return (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2 p-2 border ${
                        isCorrect
                          ? "bg-paper border-forest border-2"
                          : "bg-paper/60 border-rule/50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => updateQuestionField(qIdx, "correctIndex", optIdx)}
                        title="Tandai sebagai jawaban benar"
                        className={`w-8 h-8 shrink-0 font-mono text-xs font-bold border cursor-pointer ${
                          isCorrect
                            ? "bg-forest text-sheet border-rule"
                            : "bg-sheet text-ink border-rule/60 hover:bg-paper"
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </button>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                        placeholder={`Jawaban ${OPTION_LETTERS[optIdx]}...`}
                        className="flex-1 bg-transparent text-sm text-ink focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold text-ink mb-1">
                Pembahasan Jawaban (Opsional)
              </label>
              <input
                type="text"
                value={q.explanation}
                onChange={(e) => updateQuestionField(qIdx, "explanation", e.target.value)}
                placeholder="Contoh: Sumpah Pemuda diikrarkan pada Kongres Pemuda II tanggal 28 Oktober 1928."
                className="w-full px-3 py-2 bg-paper border border-rule/60 text-sm text-ink focus:outline-2 focus:outline-brown"
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddQuestion}
          className="w-full py-3 border-2 border-dashed border-rule bg-paper/70 hover:bg-sheet font-mono text-xs font-semibold text-brown cursor-pointer"
        >
          + Tambah Pertanyaan Baru
        </button>
      </section>

      {/* Tombol Simpan */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[42px] px-5 border border-rule bg-sheet font-mono text-xs font-semibold text-ink hover:bg-paper cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          className="min-h-[42px] px-6 border border-rule bg-brown text-sheet font-mono text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          Simpan Kuis
        </button>
      </div>
    </form>
  );
}