import { useEffect, useState } from "react";
import { CloseIcon, MenuIcon } from "./Icons";

const NAV_ITEMS = [
  { id: "map", label: "Map" },
  { id: "custom", label: "Customize" },
  { id: "quiz", label: "Quiz" },
];

export default function Navbar({ activeTab, onTabChange }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleSelect = (id) => {
    onTabChange(id);
    setMenuOpen(false);
  };

  return (
    <header className="w-full bg-sheet border-b-2 border-rule z-30 relative">
      {/* Backdrop agar tap di luar area menu langsung menutup pop-up */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
          className="sm:hidden fixed inset-0 bg-ink/15 z-10"
        />
      )}

      {/* Bar Utama Navbar */}
      <div className="relative z-20 bg-sheet border-b border-rule mb-[2px]">
        <div className="w-full mx-auto px-4 sm:px-10 sm:pr-20 flex items-center justify-between min-h-[48px]">
          {/* Bagian Kiri: Judul Website */}
          <button
            type="button"
            onClick={() => handleSelect("map")}
            className="py-1.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
          >
            <span
              style={{ fontFamily: "'IM Fell English SC', serif" }}
              className="text-lg sm:text-lg font-normal uppercase tracking-[0.10em] text-ink select-none"
            >
              <span className="text-dark-brown">Jejak Nusantara</span>
            </span>
          </button>

          {/* Bagian Kanan (Desktop): Navigasi */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden sm:flex items-center gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`min-h-[44px] inline-flex items-center font-display text-base tracking-wide cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                    isActive
                      ? "text-brown font-bold"
                      : "text-ink-muted font-medium hover:text-ink"
                  }`}
                >
                  <span
                    className={`py-0.5 ${
                      isActive
                        ? "border-b-2 border-brown"
                        : "border-b-2 border-transparent"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Bagian Kanan (Mobile): Tombol Hamburger Tanpa Border & Background */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="sm:hidden min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center bg-transparent border-0 text-ink hover:text-brown cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
          >
            {menuOpen ? (
              <CloseIcon className="w-5 h-5" />
            ) : (
              <MenuIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Panel Menu Mobile (Pop-up Melayang di Atas Konten) */}
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Navigasi Mobile"
          className="sm:hidden absolute top-full left-0 right-0 z-20 bg-sheet border-b-2 border-rule px-4 py-3 space-y-1.5 shadow-lg"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`w-full min-h-[44px] px-3 py-2 border text-left font-display text-base tracking-wide flex items-center justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                  isActive
                    ? "bg-paper border-rule border-l-4 border-l-brown text-brown font-bold"
                    : "bg-transparent border-rule/25 text-ink hover:bg-paper/70 hover:border-rule"
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}