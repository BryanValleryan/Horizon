# Jejak Nusantara

**Peta sejarah interaktif Indonesia** - belajar sejarah lewat peta, linimasa, kuis, dan editor peta buatan sendiri.

Dibuat untuk lomba **"Crack The Egg"** pada event **Horizon**, dengan tema **SDG 4 (Quality Education)** dan sub-tema *Membangun Platform Pembelajaran Digital Interaktif melalui Visualisasi dan Simulasi*.

## Tim Magzteum

| No | Nama |
|---|---|
| 1 | Bryan Valleryan Alvonso Gaming Crazy Killer |
| 2 | Francent Jienarta |
| 3 | Justin Yuslih |
---

## Daftar Isi

- [Tim Magzteum](#tim-magzteum)
- [Latar Belakang](#latar-belakang)
- [Tujuan](#tujuan)
- [Pengguna Sasaran](#pengguna-sasaran)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Struktur Proyek](#struktur-proyek)
- [Cara Menjalankan](#cara-menjalankan)
- [Cara Penggunaan](#cara-penggunaan)
- [Privasi Data](#privasi-data)

---

## Latar Belakang

Pelajaran sejarah sering terasa seperti hafalan tanggal dan nama. Beberapa masalah yang ingin dijawab oleh proyek ini:

- Siswa sulit membayangkan **di mana** dan **kapan** peristiwa terjadi, serta bagaimana satu peristiwa berhubungan dengan peristiwa lain.
- Banyak sekolah, terutama di daerah, hanya memiliki buku teks dan peta dinding statis. Media interaktif jarang tersedia.
- Guru membutuhkan cara sederhana untuk membuat materi visual sendiri tanpa keahlian desain atau pemrograman.
- Siswa dengan kebutuhan baca atau akses yang berbeda jarang dilayani oleh media belajar digital.

Jejak Nusantara menjawabnya dengan menghadirkan sejarah sebagai **peta yang bisa dijelajahi**: setiap peristiwa punya lokasi, sebab, cerita, dan dampak, lalu pemahaman siswa diuji lewat kuis.

## Tujuan

| Tujuan | Indikator keberhasilan (target awal, perlu divalidasi) |
|---|---|
| Membuat sejarah mudah dipahami secara visual | Pengguna menyelesaikan penelusuran linimasa sampai peristiwa terakhir |
| Menguji pemahaman | Skor rata-rata kuis di atas 3 dari 5 |
| Memberdayakan guru dan siswa membuat materi sendiri | Pengguna baru bisa membuat 3 titik dan 2 jalur dalam kurang dari 5 menit tanpa bantuan |
| Dapat dipakai siapa saja | Fitur utama berjalan di HP dan desktop, serta fitur baca bisa dipakai lewat keyboard |


## Pengguna Sasaran

- **Siswa SMP/SMA (13–18 tahun)** - belajar di HP atau laptop, butuh penjelasan singkat dan visual, suka kuis.
- **Guru sejarah** - butuh alat bantu mengajar gratis, tanpa instalasi, dengan fitur membuat peta dan presentasi sendiri.
- **Siswa dengan kebutuhan akses berbeda**  butuh navigasi keyboard, bantuan suara, dan animasi yang bisa dikurangi.

---

## Fitur

Website memiliki tiga menu utama: **Map**, **Customize**, dan **Quiz**.

### 1. Map — Jelajah Sejarah

Peta SVG Indonesia dengan **18 peristiwa sejarah** yang dikelompokkan dalam **4 babak**:

| Babak | Periode | Tema |
|---|---|---|
| 1 | 1596–1799 | Kedatangan Belanda & Monopoli VOC |
| 2 | 1800–1912 | Hindia Belanda & Perlawanan Daerah |
| 3 | 1908–1945 | Pergerakan Nasional hingga Proklamasi |
| 4 | 1945–1949 | Agresi Militer Belanda hingga KMB |

Fitur di dalamnya:

- **Titik peristiwa di peta** — titik aktif diberi penanda khusus; klik titik untuk membuka detail.
- **Linimasa** — slider, tombol *Sebelum/Berikutnya*, dan **putar otomatis** (pindah peristiwa tiap 4,5 detik).
- **Kartu cerita per peristiwa** — tahun, judul, lokasi, tokoh, **pemicu**, cerita, **dampak**, dan **fakta menarik**, sehingga siswa memahami alur sebab-akibat.
- **Rute perjalanan** — garis alur antar peristiwa dengan kartu penjelasan untuk tiap jalur.
- **Lapisan peta** yang bisa dinyalakan/dimatikan: titik peristiwa, rute perjalanan, label peta, dan grid koordinat laut.
- **Zoom & geser peta** (tombol perbesar, perkecil, dan reset).
- **Bacakan** — membacakan cerita dengan suara bawaan perangkat (Web Speech API).
- **Pelacak progres** — jumlah titik yang sudah dijelajahi per babak dan penanda babak yang sudah lulus kuis.
- **Tampilan responsif** — panel samping di desktop, panel bawah yang bisa dilipat di HP.

### 2. Quiz — Uji Pemahaman

- **Kuis bawaan per babak** — 5 soal pilihan ganda per babak, ditampilkan satu per satu.
- Setelah menjawab, **jawaban benar ditandai** dan **pembahasan** muncul.
- Di akhir, tampil **skor** dengan opsi mengulang. Skor terbaik tiap babak disimpan selama sesi; babak dianggap lulus jika skor ≥ 3 dari 5.
- **Kuis Mandiri** — guru atau siswa dapat membuat kuis sendiri (judul, deskripsi, soal pilihan ganda A–D, kunci jawaban, dan pembahasan), lalu mengerjakannya.

### 3. Customize — Studio Peta Sejarah Buatan Sendiri

Editor untuk membuat peta sejarah sendiri tanpa kemampuan desain atau pemrograman.

- **Tambah titik** dengan klik/sentuh peta, atau tombol **Tambah di tengah peta** (alternatif tanpa mouse).
- **Buat jalur berpanah** antar dua titik (pilih titik asal, lalu titik tujuan). Tekan `Esc` untuk membatalkan.
- **Judul dan penjelasan** untuk setiap titik dan jalur (judul maks. 60 karakter, penjelasan maks. 600 karakter).
- **Ubah, hapus satu item, atau hapus semua** (konfirmasi dua klik). Menghapus titik ikut menghapus jalur yang terhubung.
- **Mode Lihat** — menampilkan penjelasan tanpa bentuk isian.
- **Mode Presentasi** — pilih titik awal, lalu peta terbentuk **langkah demi langkah** mengikuti jalur (titik → jalur → titik tujuan, percabangan ditelusuri satu per satu). Kontrol: slider langkah, sebelumnya/berikutnya, putar otomatis (5 detik), bacakan, dan selesai.
- **Simpan otomatis** di peramban (localStorage).
- **Ekspor & Impor** peta sebagai file JSON, untuk membuka peta di perangkat lain.

### Aksesibilitas

- Titik, jalur, dan tombol memiliki `aria-label` dan dapat difokuskan lewat keyboard.
- Animasi mengikuti preferensi sistem `prefers-reduced-motion`.
- Fitur **Bacakan** untuk bantuan suara.
- Area sentuh yang nyaman dan tata letak responsif untuk layar HP.

---

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework UI | [React](https://react.dev) 19 (function component + hooks) |
| Build tool | [Vite](https://vite.dev) 8 dengan `@vitejs/plugin-react` |
| Styling | [Tailwind CSS](https://tailwindcss.com) 4 via `@tailwindcss/vite` (`@import "tailwindcss"` + `@theme`) |
| Linting | ESLint 10 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |
| Peta | SVG Indonesia yang disederhanakan (`src/assets/peta_indonesia.svg`), dirender inline lewat impor `?raw` |
| Suara | Web Speech API (`speechSynthesis`) |
| Penyimpanan | `localStorage` (peta buatan sendiri) |
| Font | Playfair Display, Lora, IBM Plex Mono lewat Google Fonts (dengan cadangan font sistem) |
| Backend | Tidak ada — seluruhnya berjalan di sisi klien |

## Struktur Proyek

```
Horizon/
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── public/                   # favicon & ikon
└── src/
    ├── main.jsx                  # entry point
    ├── App.jsx                   # state global (progres, skor kuis) & navigasi tab
    ├── index.css / App.css       # tema Tailwind & gaya kustom
    ├── assets/
    │   └── peta_indonesia.svg    # peta dasar
    ├── data/
    │   └── historyData.js        # 4 babak, 18 peristiwa, rute, dan bank soal kuis
    ├── pages/
    │   ├── MapPage.jsx           # jelajah sejarah (peta + linimasa)
    │   ├── QuizPage.jsx          # kuis bawaan & kuis mandiri
    │   └── CustomPage.jsx        # editor peta, mode lihat, dan presentasi
    ├── components/
    │   ├── Navbar.jsx
    │   ├── BaseMap.jsx           # lapisan dasar peta (laut, daratan, grid, kompas)
    │   ├── MapView.jsx
    │   ├── QuizBuilder.jsx       # form pembuat kuis mandiri
    │   └── Icons.jsx
    └── hooks/
        ├── useMapViewport.js     # zoom & pan peta
        └── mapFocus.js           # perhitungan fokus peta ke suatu titik
```

---

## Cara Menjalankan

**Prasyarat:** [Node.js](https://nodejs.org) versi LTS terbaru dan npm. Koneksi internet dibutuhkan untuk memuat font Google Fonts (jika offline, font cadangan sistem dipakai).

```bash
# 1. Masuk ke folder proyek
cd Horizon

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

Untuk membuat versi produksi:

```bash
npm run build     # hasil di folder dist/
npm run preview   # pratinjau hasil build secara lokal
npm run lint      # cek kode dengan ESLint
```

Hasil build berupa file statis, sehingga dapat di-host di layanan statis mana pun (GitHub Pages, Netlify, Vercel, dan sebagainya).

---

## Cara Penggunaan

### Untuk siswa

1. Buka menu **Map**, lalu pilih salah satu babak di panel samping.
2. Geser **slider linimasa**, tekan *Sebelum/Berikutnya*, atau **klik titik** di peta untuk membaca cerita peristiwa.
3. Tekan **Bacakan** jika ingin cerita dibacakan, atau tekan **putar otomatis** agar peristiwa berganti sendiri.
4. Atur **Lapisan Peta** (misalnya nyalakan Rute Perjalanan) untuk melihat alur antar peristiwa.
5. Setelah menjelajah, buka menu **Quiz**, pilih babak, dan kerjakan 5 soal. Baca pembahasan setiap jawaban.
6. Ulangi kuis sampai skor memuaskan.

### Untuk guru: membuat peta dan presentasi

1. Buka menu **Customize**.
2. Klik peta (atau **Tambah di tengah peta**) untuk menambah titik, lalu isi **judul** dan **penjelasan** di panel samping.
3. Hubungkan titik dengan **jalur**: pilih titik asal, lalu titik tujuan. Isi judul dan penjelasan jalur.
4. Pilih **titik awal** pada bagian Presentasi, lalu klik **Mulai Presentasi**. Gunakan slider atau tombol berikutnya untuk menampilkan peta secara bertahap di kelas.
5. Gunakan **Ekspor** untuk menyimpan peta sebagai file JSON, dan **Impor** untuk memuatnya kembali di perangkat lain.

### Untuk guru: membuat kuis sendiri

1. Buka menu **Quiz**, lalu klik **+ Buat Kuis Sendiri**.
2. Isi judul, deskripsi, dan soal pilihan ganda (opsi A–D), tandai kunci jawaban, dan tulis pembahasan.
3. Simpan, lalu kerjakan dari bagian **Kuis Mandiri**.

---

## Privasi Data

Tidak ada pengumpulan data dan tidak ada server. Peta buatan sendiri hanya tersimpan di peramban pengguna (localStorage). Progres jelajah dan skor kuis hanya disimpan di memori selama sesi berjalan.

---

*Jejak Nusantara — Team Magzteum untuk lomba Crack The Egg, Horizon. SDG 4: Pendidikan Berkualitas.*