import { useState } from "react";
import Navbar from "./components/Navbar";

export default function App() {
  const [activeTab, setActiveTab] = useState("map");

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      {/* Navbar Utama */}
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Area Konten Utama Sementara */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "map" && (
          <section className="bg-sheet border border-rule p-6">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Ruang Jelajah Utama
            </p>
            <h1 className="font-display text-2xl font-bold mt-1">
              Peta Sejarah Interaktif Nusantara
            </h1>
            <p className="text-ink-muted mt-2">
              Kanvas peta SVG, linimasa 1596–1949, dan panel cerita akan ditempatkan di sini.
            </p>
          </section>
        )}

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
          <section className="bg-sheet border border-rule p-6">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Evaluasi Pemahaman
            </p>
            <h1 className="font-display text-2xl font-bold mt-1">
              Mini Kuis Sejarah per Bagian
            </h1>
            <p className="text-ink-muted mt-2">
              Halaman pengerjaan soal pilihan ganda berjenjang untuk menguji pemahaman materi tiap periode.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}