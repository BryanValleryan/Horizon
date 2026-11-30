/**
 * Perhitungan murni (tanpa React) untuk memfokuskan peta pada titik/jalur
 * dan memilih sisi panel deskripsi (kiri/kanan) agar titik tidak tertutup.
 */

export const PANEL_INSET_PX = 386; // kartu deskripsi: w-[372px] + 14px jarak tepi
export const BOTTOM_HUD_PX = 130; // timeline/scrim melayang di bawah (desktop)
export const STAGE_SHIFT_PX = 32; // md:-translate-y-8 pada panggung peta
export const DESKTOP_MIN = 768;
const SAFE_GAP_PX = 24; // jarak minimum titik dari tepi panel

/** Posisi layar (px) sebuah titik peta untuk viewBox tertentu (meet, berpusat). */
export function screenPos(box, px, py, cw, ch) {
  const k = Math.min(cw / box.w, ch / box.h);
  return {
    x: (px - (box.x + box.w / 2 - cw / k / 2)) * k,
    y: (py - (box.y + box.h / 2 - ch / k / 2)) * k,
  };
}

/** Pecahan (0..1) posisi target di layar: tengah area yang bebas dari panel. */
function anchorFor(side, cw, ch, isDesktop) {
  if (!isDesktop) return { ax: 0.5, ay: 0.48 };
  const ax = side === "right" ? (cw - PANEL_INSET_PX) / 2 / cw : (PANEL_INSET_PX + cw) / 2 / cw;
  const ay = ((ch - BOTTOM_HUD_PX) / 2 + STAGE_SHIFT_PX) / ch;
  return { ax, ay };
}

function boxFor(side, { cx, cy, w, aspect, cw, ch, isDesktop }) {
  const h = w * aspect;
  const { ax, ay } = anchorFor(side, cw, ch, isDesktop);
  const k = Math.min(cw / w, ch / h);
  const vw = cw / k;
  const vh = ch / k;
  return { x: cx + (0.5 - ax) * vw - w / 2, y: cy + (0.5 - ay) * vh - h / 2, w, h };
}

/**
 * Pilih sisi panel & viewBox. Default panel di kiri; jika setelah di-clamp ke
 * lembar peta titik tertutup panel (titik di ekstrim kiri), panel pindah ke kanan.
 * `pts` = titik yang harus tetap terlihat (satu titik, atau dua ujung jalur).
 */
export function planFocus({ pts, w, aspect, cw, ch, isDesktop, clamp }) {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const args = { cx, cy, w, aspect, cw, ch, isDesktop };

  const left = clamp(boxFor("left", args));
  if (!isDesktop || !cw || !ch) return { box: left, side: "left" };

  // Jarak aman terkecil titik dari sisi panel (negatif = tertutup)
  const clearance = (box, side) => {
    const sx = pts.map((p) => screenPos(box, p.x, p.y, cw, ch).x);
    return side === "left"
      ? Math.min(...sx) - PANEL_INSET_PX
      : cw - PANEL_INSET_PX - Math.max(...sx);
  };

  const cl = clearance(left, "left");
  if (cl >= SAFE_GAP_PX) return { box: left, side: "left" };

  const right = clamp(boxFor("right", args));
  const cr = clearance(right, "right");
  return cr > cl ? { box: right, side: "right" } : { box: left, side: "left" };
}
