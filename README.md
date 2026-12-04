# KODEK — code to motion

A fully working rebuild of **[motion.loncengstock.my.id](https://motion.loncengstock.my.id/)** — a browser-based
motion-graphics studio that turns a `draw(ctx, time, w, h)` JavaScript function into rendered stock video.

Built from scratch with **React 19 + Vite 7 + Tailwind CSS v4**. Struktur, alur, dan salinan bahasa Indonesia
mengikuti situs aslinya, tetapi **nama, tampilan, dan panel prompt sudah dirombak**:

- **Nama**: KODEK (brand unik, bukan nama situs asli). Semua teks brand diambil dari satu file —
  [`src/lib/brand.js`](src/lib/brand.js) — jadi bisa diganti lagi dalam satu baris.
- **Tampilan**: minimalis editorial — latar terang, tipografi tegas, satu warna aksen, garis rambut, tanpa glow.
- **Prompt AI**: keempat tab (Template / Single prompt / Animasi icon / Footage) memakai **panel kontrol bersama**,
  jadi template bisa dipilih lalu dikustomisasi (tema, gaya, scene, background) dan prompt ikut berubah.

![Sebelum vs sesudah](docs/before-after.png)

---

## Cara menjalankan (Bahasa Indonesia)

**Syarat:** Node.js 20+ ([nodejs.org](https://nodejs.org)) dan browser Chromium/Chrome terbaru.

### 1. Cara paling cepat — klik dua kali

Buka folder `motion-studio`, klik dua kali **`start.bat`**.
Skrip itu otomatis menginstall dependency (sekali saja), menyalakan server, dan membuka browser di
`http://localhost:5175`.

> **Untuk pemakaian pribadi (tanpa Node.js sama sekali):** build versi portable sekali —
> `npm run build:portable` — lalu klik dua kali **`buka-portable.bat`** (atau buka langsung
> `dist-portable/index.html`). Seluruh aplikasi ada di dalam **satu file HTML ±497 KB**, bisa disimpan di
> folder mana pun, dijalankan dari flashdisk, dan dibuka tanpa terminal/instalasi. Perlu build ulang
> (`npm run build:portable`) setiap kali kode diubah.

### 2. Lewat terminal

```bat
cd motion-studio
npm install          :: hanya sekali, butuh internet
npm run dev
```

Buka **http://localhost:5175** (pakai `localhost`, jangan `127.0.0.1` — Vite mengikat ke IPv6).

> Jika PowerShell menolak `npm` dengan pesan *"running scripts is disabled"*, pakai `npm.cmd run dev`
> atau jalankan `start.bat`.

### 3. Build produksi (file statis)

```bat
npm run build        :: hasilnya di folder dist/
npm run preview      :: uji hasil build di http://localhost:4173
```

Isi folder `dist/` bisa langsung di-upload ke Netlify / Vercel / Nginx / GitHub Pages — tidak butuh server
Node.js sama sekali.

### Deploy gratis (opsional)

Aplikasi ini **100% static** — tanpa server, database, API key, maupun proses build di sisi server. Hasil
`npm run build` (folder `dist/`) bisa ditaruh di hosting gratis mana pun.

| Hosting | Cara | Catatan |
| --- | --- | --- |
| **Netlify Drop** | buka [app.netlify.com/drop](https://app.netlify.com/drop), tarik folder `dist/` | paling cepat, tanpa akun Git; `netlify.toml` sudah disiapkan |
| **Vercel** | `npx vercel` di folder ini, atau import repo di [vercel.com](https://vercel.com) | `vercel.json` sudah disiapkan; gratis untuk hobby |
| **Cloudflare Pages** | connect repo → build command `npm run build`, output dir `dist` | bandwidth besar, gratis |
| **GitHub Pages** | push ke GitHub → workflow `.github/workflows/deploy-pages.yml` jalan otomatis | aktifkan *Settings → Pages → Source: GitHub Actions* |
| **Surge / Firebase** | `npx surge dist` / `firebase deploy` | alternatif ringan |

Catatan penting:

- Untuk **GitHub Pages project site** (`username.github.io/nama-repo/`) build harus memakai base path:
  `VITE_BASE=/nama-repo/ npm run build`. Workflow yang saya sertakan sudah mengurus ini otomatis.
- Aplikasi ini **tanpa router**, jadi tidak butuh aturan redirect khusus (konfigurasi di atas tetap aman).
- **HTTPS wajib** untuk tombol PASTE (Clipboard API). Semua hosting di atas sudah HTTPS; kalau disajikan lewat
  `http://` biasa tombol PASTE akan gagal.
- Ekspor video berjalan **di browser pengunjung** (MediaRecorder) — hosting tidak dibebani proses render.
- Font (Space Grotesk / Inter / JetBrains Mono) diambil dari Google Fonts saat runtime, jadi butuh koneksi
  internet. Bisa di-self-host kalau mau 100% offline.
- Ukuran hasil build ringan: ±400 KB JS + 90 KB CSS (≈123 KB gzip) — jauh di bawah batas gratis mana pun.

### Membuka Full Access (fitur premium)

Klon ini meniru paywall studio aslinya, tetapi lisensinya **simulasi lokal** — tidak ada server pembayaran.
Ada tiga cara membuka seluruh fitur:

1. **Satu klik** — `BELI LISENSI` → tab **2. Masukkan Lisensi** → tombol **AKTIFKAN DEMO FULL ACCESS (1 KLIK)**.
2. **Kode lisensi** — isi salah satu kode demo di tab yang sama:

   | Kode | Paket |
   | --- | --- |
   | `MS-PRO-DEMO-2026` | Lifetime (semua fitur) |
   | `MS-30D-DEMO-2026` | 30 hari |
   | `VIBE-14D-DEMO` | 14 hari |

3. **URL** — tambahkan `?premium=1`, misalnya `http://localhost:5175/?premium=1`.

Yang terbuka setelah aktivasi: resolusi **4K UHD**, durasi sampai **60 detik**, format **MOV ✨ ALPHA**,
**SVG Motion Studio** (preview vektor + ekspor PNG sequence), **Asset Library** (upload lokal),
**Bulk ZIP**, dan Target Minimal Size. Status tersimpan di `localStorage`; tombol **HAPUS** di tab lisensi
mengembalikan ke Free Access.

> Catatan: ini kode demo buatan untuk klon ini. Paywall produk asli di `motion.loncengstock.my.id`
> tetap milik pengembangnya dan tidak bisa—juga tidak seharusnya—dilewati dari sini.


1. Tutup modal promo (atau tekan **COBA GRATIS DULU**) untuk masuk ke studio.
2. Di panel **QUICK PASTE HUB**, klik tombol kecil **`Contoh`** untuk memuat animasi demo, atau tempel
   fungsi `draw(ctx, time, w, h)` Anda sendiri.
3. Atur rasio/resolusi/FPS di tab **CONFIG** di kanan.
4. Tekan **MULAI RENDER MP4 (TURBO)** untuk mengunduh hasil render.
5. Untuk membuka fitur premium (4K, MOV, durasi 60 detik): **BELI LISENSI** → tab
   *2. Masukkan Lisensi* → isi `MS-PRO-DEMO-2026`.

### Jika ada masalah

| Gejala | Solusi |
| --- | --- |
| `npm` tidak bisa dijalankan | Pakai `npm.cmd`, atau klik `start.bat` |
| `Port 5175 is already in use` | Tutup server lain, atau ubah `port` di `vite.config.js` |
| Folder `node_modules` terhapus | Jalankan `npm install` lagi |
| Halaman kosong / unduhan tidak jalan | Pakai Chrome/Edge terbaru, bukan browser lama |
| Tombol render tidak menghasilkan apa pun | Isi kode `draw()` dulu — kode kosong memang tidak merender apa pun |


---

## Ringkasan perintah

```bash
cd motion-studio
npm install              # sekali saja

npm run dev              # development, hot reload → http://localhost:5175
npm run build            # build statis → dist/
npm run preview          # uji hasil build → http://localhost:4173
npm run build:portable   # build 1 file HTML → dist-portable/index.html
```

`dist/` is a static bundle — it can be hosted anywhere (Netlify, Vercel, Nginx, GitHub Pages).

---

## What the app does

1. Write (or paste) a Canvas 2D animation function in the floating **Quick Paste Hub**:

   ```js
   function draw(ctx, time, w, h) {
     ctx.clearRect(0, 0, w, h);
     ctx.fillStyle = '#22d3ee';
     ctx.beginPath();
     ctx.arc(w / 2, h / 2, 120 + Math.sin(time * 2) * 30, 0, Math.PI * 2);
     ctx.fill();
   }
   ```

2. The **live viewport** renders it in real time on an alpha checkerboard, with a scrub-able timeline.
3. **CONFIG** controls ratio, resolution, FPS, duration, bitrate, film grain, zoom and export format.
4. **Render** produces a real file: `MP4` (H.264 via `MediaRecorder`), `PNG SEQ (ZIP)`, or `MOV`-style alpha frame
   sequence, plus a **Cover** JPG grab and a **LOGS** activity feed.

Press **`Contoh`** in the terminal header row to load one of five bundled demo scenes (HUD loader, growth chart,
particle network, kinetic type, alpha reveal).

---

## Screens

| | |
|---|---|
| Studio (terminal tertutup) | ![Main](docs/screenshot-main.png) |
| Terminal editor mengambang | ![Terminal](docs/screenshot-terminal.png) |
| Promo modal (kunjungan pertama) | ![Promo](docs/screenshot-promo.png) |
| Modal lisensi / pembayaran | ![License](docs/screenshot-license.png) |
| Prompt AI — template + panel kontrol | ![Prompt](docs/screenshot-prompt.png) |
| Template diterapkan ke panel kontrol | ![Prompt applied](docs/screenshot-prompt-applied.png) |
| Panduan MOV alpha | ![Guides](docs/screenshot-guides.png) |
| Tampilan mobile | ![Mobile](docs/screenshot-mobile.png) |

---

## Aturan prompt AI (template baru)

Generator prompt di `src/lib/prompts.js` mengikuti alur **10 konsep → pilih nomor → kode Canvas**:

1. Prompt meminta AI membuat **10 konsep berbeda** (judul, ringkasan visual, struktur scene, gaya motion,
   nilai jual microstock), lalu **menunggu** nomor dipilih.
2. Setelah pengguna mengetik “Nomor 1/2/…”, AI langsung menulis kode `draw(ctx, time, width, height)`.
3. Aturan kode: Canvas API murni, tanpa DOM/React/library/asset eksternal, responsif FHD–4K memakai
   `width`, `height`, `minSide`, loop seamless, tanpa flicker/objek terpotong/teks bertumpuk.
4. Aturan waktu: `time` dalam **detik** — wajib `const t = time;`, dilarang `time * 0.001`, `time / 1000`,
   `performance.now()`, `Date.now()`, `requestAnimationFrame()`; timeline memakai `loopT`, `currentScene`,
   `sceneProgress`.
5. Nilai **Tema / Durasi / Jumlah Scene / Gaya Visual / Rasio / Resolusi / Latar Belakang** diisi otomatis dari
   panel kontrol (jadi prompt selalu sama dengan setting yang akan dirender).

## Feature coverage

### Reproduced faithfully

- **Header** — logo mark, wordmark `KODEK / CODE TO MOTION`, `Beli Lisensi`, mode tabs
  (`CANVAS` / `SVG MOTION` / `KODE JS` / `VISUAL LAYER`), `SEMBUNYIKAN TERMINAL`, `PROMPT AI`, `AI GENERATORS`
  dropdown, `BULK ZIP`.
- **Live Viewport Monitor** — panel header with `1920x1080 • 30 FPS`, ALPHA background switcher (checkerboard,
  dark, green screen, blue screen), `PANDUAN MOV ALPHA`, GRID overlay menu (rule of thirds, golden ratio,
  crosshair, safe area, 8×8), `PREVIEW OPTIMAL`, `TERMINAL`, `COVER (7.5S)`, `RESET`, fullscreen.
- **Timeline** — play/pause, restart, live timecode, click/drag scrubbing, aksen progress bar.
- **Engine Render card** — TURBO / REAL-TIME / COMPAT selector, MOV / MP4 / PNG SEQ formats, resolution • fps • ratio
  meta, live render progress with cancel.
- **Sidebar CONFIG** — 4 microstock presets, ratio, resolution, frame rate, duration, bitrate, film-grain select with
  the original advisory copy, "Output Minimal Size" accordion, zoom, format cards and the auto-format guide.
- **ASSETS / COVER / LOGS** — premium-gated asset library, cover-frame picker (slider + presets + JPG download),
  engine activity log with copy/clear.
- **Modals** — first-visit promo (14-day 10k offer), payment/license modal with three tabs
  (`Order`, `Masukkan Lisensi`, `Fitur Full Access`), QuickTime MOV Alpha guide (3 tabs),
  AI prompt generator (4 tabs dengan **panel kontrol bersama**: tema, kategori, gaya, scene, durasi, rasio,
  resolusi, background — template bisa diterapkan lalu dikustomisasi), Bulk ZIP (video / PNG seq / cover,
  progres per file + tombol stop).
- **Toasts** — kartu putih dengan garis aksen tipis (`PREMIUM REQUIRED`, `RENDER SELESAI`, dll).
- **Free-tier gating** — 2K max, 15 s max, MOV locked, SVG/Assets/Bulk locked, with the same toast + upgrade prompts.
- **Keyboard** — `G` toggles the composition grid, `Space` toggles playback.

### Adapted for a standalone build

| Original | Clone |
| --- | --- |
| WebCodecs GPU worker + MP4 muxer | `MediaRecorder` (real `.mp4` H.264 in Chromium; `.webm` fallback elsewhere) |
| QuickTime MOV with 32-bit alpha | `PNG SEQ (ZIP)` export of 32-bit alpha frames — import as an image sequence in any NLE |
| Bulk render of full ZIP videos | Implemented: setiap `.txt` dirender **video penuh**, dikemas jadi satu master ZIP (opsi: Video / PNG seq / Cover) |
| Lynk.id payment + licence server | Local licence activation with demo codes (below); purchase buttons link to Lynk.id |
| AI generation backend | Prompt builder + curated prompt library, copy-to-clipboard for ChatGPT/Claude/Gemini |
| SVG Motion studio | Implemented: live SVG vector preview + PNG-sequence export (premium only) |

### Demo licence codes

| Code | Plan |
| --- | --- |
| `MS-PRO-DEMO-2026` | Lifetime — unlocks everything |
| `MS-30D-DEMO-2026` | 30 days |
| `VIBE-14D-DEMO` | 14 days |

Any code of 6+ characters activates a plan; the prefix picks the duration. Licences, config and code are persisted in
`localStorage`. Use the **HAPUS** button in tab 2 to return to the free tier.

---

## Project structure

```
motion-studio/
├─ index.html
├─ vite.config.js
├─ src/
│  ├─ main.jsx              # React root
│  ├─ App.jsx               # shell, modal router, first-visit promo
│  ├─ store.jsx             # context: config, code, licence, logs, toasts, playback
│  ├─ index.css             # Tailwind v4 theme, fonts, checkerboard, animations
│  ├─ lib/
│  │  ├─ data.js            # resolutions, presets, grain notes, demo scenes
│  │  ├─ engine.js          # compile draw(), lint, beautify, grain, frame painting
│  │  ├─ export.js          # PNG-seq ZIP, MediaRecorder video, cover JPG
│  │  └─ prompts.js         # prompt library + prompt builder
│  └─ components/
│     ├─ Header.jsx, Sidebar.jsx, ViewportPanel.jsx, RenderPanel.jsx
│     ├─ PreviewCanvas.jsx  # rAF render loop, fit/zoom, grid overlay
│     ├─ FloatingTerminal.jsx  # draggable Quick Paste Hub
│     ├─ panels/            # Config, Assets, Cover, Logs
│     ├─ modals/            # Promo, License, Guides, PromptAi, BulkZip
│     ├─ Modal.jsx, Toasts.jsx, ui.jsx
└─ docs/                    # screenshots
```

---

## Design notes

Tampilan dirombak total ke arah **minimalis editorial** — terang, lapang, satu aksen, tanpa glow/neon.

- **Permukaan**: kertas `#F5F4F1` untuk halaman, `#FFFFFF` untuk panel, garis rambut `#E4E2DB`.
- **Tinta**: `#14140F` (utama), `#5C5D55` (sekunder), `#8E8F85` (redup).
- **Aksen tunggal**: `#FF4D00` — hanya untuk tab aktif, playhead, dan CTA render.
- **Panggung preview** gelap `#0B0B0A` dengan checkerboard gelap: kontras tinggi, konten jadi pusat perhatian.
- **Tipografi**: Space Grotesk (judul, tracking rapat), Inter (UI 10–14 px), JetBrains Mono (angka/timecode).
- **Komponen**: `.panel`, `.btn-*`, `.seg`, `.field`, `.label` di `src/index.css` — skala konsisten, sudut 9–18 px,
  bayangan sangat halus (bukan glow).
- **Motion**: hanya `fadeIn` / `riseIn` / `toastIn` halus (≤ 200 ms).
- **Checkerboard** alpha, film grain, dan grid overlay tetap digambar di canvas, jadi frame ekspor identik preview.

## Known limitations

- Video export runs in real time through `MediaRecorder`; a 15 s render takes ~15 s.
- PNG sequence export at 4K/30 FPS is memory- and CPU-heavy (browser-side encoding).
- No backend: licence validation, payment and AI generation are simulated locally.
- The original's SVG Motion editor and multi-layer asset compositing are represented by their gated entry screens.
