const NAV_ITEMS = [
  { id: "map", label: "Map" },
  { id: "custom", label: "Customize" },
  { id: "quiz", label: "Quiz" },
];

export default function Navbar({ activeTab, onTabChange }) {
  return (
    <header className="w-full bg-sheet border-b-2 border-rule">
      <div className="border-b border-rule mb-[2px]">
        <div className="w-full mx-auto px-4 sm:px-12 sm:pr-20 flex items-center justify-between min-h-[48px]">
          
          {/* Bagian Kiri: Judul Website */}
          <button
            type="button"
            onClick={() => onTabChange("map")}
            className="py-1.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
          >
            <span className="font-display text-lg sm:text-xl font-bold tracking-wider uppercase text-ink leading-none">
              Jejak Nusantara
            </span>
          </button>

          {/* Bagian Kanan: Navigasi Text Button tanpa Border & tanpa Box Merah */}
          <nav
            aria-label="Navigasi Utama"
            className="flex items-center gap-5 sm:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`min-h-[44px] inline-flex items-center font-display text-sm sm:text-base tracking-wide cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                    isActive
                      ? "text-brown font-bold"
                      : "text-ink-muted font-medium hover:text-ink"
                  }`}
                >
                  <span
                    className={`py-0.5 ${
                      isActive ? "border-b-2 border-brown" : "border-b-2 border-transparent"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

        </div>
      </div>
    </header>
  );
}