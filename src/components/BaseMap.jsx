import { memo } from "react";
import petaIndonesiaSvg from "../assets/peta_indonesia.svg?raw";

/* ------------------------------------------------------------------ *
 * Proyeksi peta: equirectangular, dikalibrasi terhadap peta_indonesia.svg
 * (viewBox 0 0 1200 459.57). Dipakai untuk kisi koordinat & hiasan peta.
 * ------------------------------------------------------------------ */
export const MAP_W = 1200;
export const MAP_H = 459.57;
const PX_PER_DEG = 25.52;
const X0 = -2411.5;
const Y0 = 166.8;

export const lonToX = (lon) => PX_PER_DEG * lon + X0;
export const latToY = (lat) => Y0 - PX_PER_DEG * lat;
export const xToLon = (x) => (x - X0) / PX_PER_DEG;
export const yToLat = (y) => (Y0 - y) / PX_PER_DEG;

/* ------------------------------------------------------------------ *
 * Memecah SVG Wikimedia menjadi kelompok bergaya kelas (bukan atribut
 * warna) supaya palet peta kuno bisa diatur dari index.css.
 * ------------------------------------------------------------------ */
const inner = petaIndonesiaSvg
  .replace(/^[\s\S]*?<svg[^>]*>/i, "")
  .replace(/<\/svg>\s*$/i, "");

const groups = inner.match(/<g\s[\s\S]*?<\/g>/g) || [];
const head = (g) => g.match(/^<g[^>]*>/)[0];
const body = (g) => g.replace(/^<g[^>]*>/, "").replace(/<\/g>$/, "");

let land = "";
let foreign = "";
let lakes = "";
let borders = "";
let bordersThick = "";
let coast = "";

for (const g of groups) {
  const h = head(g);
  if (h.includes("#fefee4")) land += body(g);
  else if (h.includes("#e0e0e0")) foreign += body(g);
  else if (h.includes("#c8ebff")) lakes += body(g);
  else if (h.includes("#646464") && h.includes('stroke-width="3"')) bordersThick += body(g);
  else if (h.includes("#646464")) borders += body(g);
  else if (h.includes("#0978ab")) coast += body(g);
}

const SEA_SVG = `<rect class="map-sea" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>`;
const HALO_SVG = `<g class="map-halo">${foreign}${land}</g>`;
const LAND_SVG = `<g class="map-land-foreign">${foreign}</g><g class="map-land">${land}</g>`;
const LINES_SVG =
  `<g class="map-coast">${coast}</g>` +
  `<g class="map-lake">${lakes}</g>` +
  `<g class="map-border">${borders}</g>` +
  `<g class="map-border-thick">${bordersThick}</g>`;

const Raw = ({ html }) => (
  <g aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
);
const SeaLayer = memo(() => <Raw html={SEA_SVG} />);
const HaloLayer = memo(() => <Raw html={HALO_SVG} />);
const LandLayer = memo(() => <Raw html={LAND_SVG} />);
const LineLayer = memo(() => <Raw html={LINES_SVG} />);

/* ------------------------------------------------------------------ *
 * Nama laut ala atlas lama
 * ------------------------------------------------------------------ */
const SEA_NAMES = [
  { t: "SAMUDRA HINDIA", lon: 97.7, lat: -5.2, rot: 50, s: 12 },
  { t: "LAUT CINA SELATAN", lon: 108.4, lat: 4.2, rot: 0, s: 11 },
  { t: "LAUT JAWA", lon: 110.9, lat: -5.0, rot: 0, s: 11 },
  { t: "SELAT MAKASSAR", lon: 117.7, lat: -0.6, rot: 78, s: 7.5 },
  { t: "LAUT SULAWESI", lon: 121.6, lat: 3.4, rot: 0, s: 9 },
  { t: "LAUT FLORES", lon: 120.6, lat: -7.3, rot: 0, s: 7.5 },
  { t: "LAUT BANDA", lon: 128.4, lat: -6.0, rot: 0, s: 9 },
  { t: "LAUT ARAFURA", lon: 136.9, lat: -8.7, rot: 0, s: 10 },
  { t: "LAUT TIMOR", lon: 128.6, lat: -10.6, rot: -6, s: 8 },
  { t: "SAMUDRA PASIFIK", lon: 136.9, lat: 4.6, rot: 0, s: 12 },
];

const SeaNames = memo(function SeaNames() {
  return (
    <g aria-hidden="true">
      {SEA_NAMES.map((n) => {
        const x = lonToX(n.lon);
        const y = latToY(n.lat);
        return (
          <text
            key={n.t}
            x={x}
            y={y}
            fontSize={n.s}
            textAnchor="middle"
            transform={n.rot ? `rotate(${n.rot} ${x} ${y})` : undefined}
            className="map-sea-name"
          >
            {n.t}
          </text>
        );
      })}
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * Bingkai peta & mawar angin
 * ------------------------------------------------------------------ */
const MapFrame = memo(function MapFrame() {
  return (
    <g aria-hidden="true" pointerEvents="none">
      <rect x="3" y="3" width={MAP_W - 6} height={MAP_H - 6} className="map-frame-outer" />
      <rect x="7" y="7" width={MAP_W - 14} height={MAP_H - 14} className="map-frame-inner" />
    </g>
  );
});

const CompassRose = memo(function CompassRose() {
  const kite = (len, w) => `M0,${-len} L${w},${-w} L0,0 L${-w},${-w} Z`;
  return (
    <g aria-hidden="true" pointerEvents="none" transform={`translate(${lonToX(99.3)} ${latToY(-9.4)})`}>
      <circle r="23" className="map-compass-ring" />
      <circle r="17" className="map-compass-ring" />
      {[45, 135, 225, 315].map((a) => (
        <path key={a} d={kite(19, 3.4)} transform={`rotate(${a})`} className="map-compass-minor" />
      ))}
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d={kite(29, 5)} transform={`rotate(${a})`} className={a === 0 ? "map-compass-north" : "map-compass-major"} />
      ))}
      <text y="-33" textAnchor="middle" fontSize="9" className="map-compass-letter">U</text>
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * Kisi koordinat laut (graticule)
 * Garis di bawah daratan agar hanya tampak di atas laut; label tepi
 * mengikuti bagian peta yang sedang terlihat dan berukuran tetap di layar.
 * ------------------------------------------------------------------ */
const range = (from, to, step) => {
  const out = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
};

const LON_MAJOR = range(95, 140, 5);
const LAT_MAJOR = [5, 0, -5, -10];
const LON_MINOR = range(95, 141, 1).filter((v) => v % 5 !== 0);
const LAT_MINOR = range(-11, 6, 1).filter((v) => v % 5 !== 0);

const GraticuleLines = memo(function GraticuleLines({ detail }) {
  return (
    <g aria-hidden="true" pointerEvents="none">
      {detail && (
        <g className="map-grid-minor">
          {LON_MINOR.map((lon) => (
            <line key={`lo${lon}`} x1={lonToX(lon)} y1="0" x2={lonToX(lon)} y2={MAP_H} />
          ))}
          {LAT_MINOR.map((lat) => (
            <line key={`la${lat}`} x1="0" y1={latToY(lat)} x2={MAP_W} y2={latToY(lat)} />
          ))}
        </g>
      )}
      <g className="map-grid-major">
        {LON_MAJOR.map((lon) => (
          <line key={`LO${lon}`} x1={lonToX(lon)} y1="0" x2={lonToX(lon)} y2={MAP_H} />
        ))}
        {LAT_MAJOR.map((lat) => (
          <line
            key={`LA${lat}`}
            x1="0"
            y1={latToY(lat)}
            x2={MAP_W}
            y2={latToY(lat)}
            className={lat === 0 ? "map-grid-equator" : undefined}
          />
        ))}
      </g>
    </g>
  );
});

const lonText = (lon) => `${lon}° BT`;
const latText = (lat) =>
  lat === 0 ? "0° Khatulistiwa" : lat > 0 ? `${lat}° LU` : `${-lat}° LS`;

function GraticuleLabels({ visible, unitsPerPx, detail }) {
  const u = unitsPerPx;
  const x0 = Math.max(0, visible.x);
  const x1 = Math.min(MAP_W, visible.x + visible.w);
  const y0 = Math.max(0, visible.y);
  const y1 = Math.min(MAP_H, visible.y + visible.h);
  const fs = 10 * u;

  // Interval label menyesuaikan lebar layar agar teks tidak bertumpuk
  const pxPerDeg = PX_PER_DEG / u;
  const pickStep = (minPx) =>
    (detail ? [1, 2, 5, 10] : [5, 10, 20]).find((st) => st * pxPerDeg >= minPx) ?? 20;
  const lonStep = pickStep(64);
  const latStep = pickStep(30);

  const lons = range(Math.ceil(xToLon(x0) / lonStep) * lonStep, Math.floor(xToLon(x1) / lonStep) * lonStep, lonStep);
  const lats = range(Math.ceil(yToLat(y1) / latStep) * latStep, Math.floor(yToLat(y0) / latStep) * latStep, latStep);

  return (
    <g aria-hidden="true" pointerEvents="none" fontSize={fs} className="map-grid-label">
      {lons.map((lon) => {
        const x = lonToX(lon);
        if (x < x0 + 18 * u || x > x1 - 18 * u) return null;
        return (
          <text key={`tl${lon}`} x={x} y={y0 + 20 * u} textAnchor="middle">
            {lonText(lon)}
          </text>
        );
      })}
      {lats.map((lat) => {
        const y = latToY(lat);
        if (y < y0 + 30 * u || y > y1 - 10 * u) return null;
        return (
          <text key={`ll${lat}`} x={x0 + 14 * u} y={y - 3 * u} textAnchor="start">
            {latText(lat)}
          </text>
        );
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * Komponen utama: semua lapisan dasar peta (di bawah pin & rute)
 * ------------------------------------------------------------------ */
export default function MapBase({ showGrid = true, showNames = true, viewport }) {
  const detail = viewport.box.w < 420;
  return (
    <>
      <defs>
        <clipPath id="map-sheet-clip">
          <rect x="0" y="0" width={MAP_W} height={MAP_H} />
        </clipPath>
      </defs>
      {/* Konten dipotong pada lembar peta agar daratan di luar bingkai (mis. Australia) tidak bocor */}
      <g clipPath="url(#map-sheet-clip)">
        <SeaLayer />
        <HaloLayer />
        {showGrid && <GraticuleLines detail={detail} />}
        <LandLayer />
        <LineLayer />
        {showNames && <SeaNames />}
        <MapFrame />
        <CompassRose />
      </g>
      {showGrid && (
        <GraticuleLabels
          visible={viewport.visible}
          unitsPerPx={viewport.unitsPerPx}
          detail={detail}
        />
      )}
    </>
  );
}
