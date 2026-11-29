import { useState } from "react";
import Navbar from "./components/Navbar";
import MapPage from "./pages/MapPage";

export default function App() {
  const [activeTab, setActiveTab] = useState("map");

  return (
    <div className="h-screen flex flex-col bg-paper text-ink overflow-hidden">
      {/* Navbar Utama */}
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Area Konten Utama */}
      {activeTab === "map" ? (
        <main className="flex-1 w-full overflow-hidden">
          <MapPage />
        </main>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 overflow-y-auto">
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
      )}
    </div>
  );
}