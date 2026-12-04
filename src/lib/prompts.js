// Prompt library + prompt builder untuk modal "Prompt AI".

export const CATEGORIES = [
  { id: 'business', label: '💼 Business & Finance', themes: ['Business', 'Finance', 'Investment', 'Banking', 'Digital Payment', 'Cryptocurrency', 'Blockchain', 'Stock Market', 'Trading Dashboard', 'Tax & Accounting', 'Invoice & Payment', 'Business Growth', 'Startup', 'Teamwork', 'Corporate Presentation', 'Remote Work', 'Office Workflow', 'Project Management', 'Productivity'] },
  { id: 'tech', label: '⚡ Technology & AI', themes: ['AI Neural Network', 'Machine Learning', 'Cybersecurity', 'Cloud Computing', 'Data Center', 'SaaS Dashboard', 'Automation', 'Robotics', 'Quantum Computing', 'IoT Network'] },
  { id: 'ecom', label: '📣 E-Commerce & Marketing', themes: ['E-Commerce', 'Product Launch', 'Social Media Ads', 'Email Marketing', 'SEO Growth', 'Cart & Checkout', 'Discount Promo', 'Influencer Campaign', 'Brand Identity', 'Analytics Funnel'] },
  { id: 'edu', label: '🎓 Education & Healthcare', themes: ['Online Learning', 'Medical Care', 'Pharmacy', 'Mental Health', 'Fitness Tracking', 'Hospital Dashboard', 'Science Lab', 'Graduation', 'Language Learning', 'Telemedicine'] },
  { id: 'life', label: '☀️ Lifestyle, Fitness & Sports', themes: ['Yoga', 'Gym Workout', 'Running', 'Nutrition', 'Meditation', 'Travel Vlog', 'Coffee Shop', 'Home Interior', 'Pet Care', 'Daily Routine'] },
  { id: 'holiday', label: '🛍️ Holidays & Celebrations', themes: ['Ramadan', 'Eid Al-Fitr', 'Christmas', 'New Year', 'Chinese New Year', 'Diwali', 'Halloween', 'Valentine', 'Birthday', 'Independence Day'] },
  { id: 'nature', label: '🏝️ Nature, Travel & Services', themes: ['Mountain Landscape', 'Ocean Waves', 'Forest Sunrise', 'Desert Dunes', 'City Skyline', 'Travel Booking', 'Logistics Delivery', 'Real Estate', 'Solar Energy', 'Weather Forecast'] },
  { id: 'arch', label: '🏠 Architecture & Legal Services', themes: ['Architecture Blueprint', 'Construction Site', 'Legal Consultation', 'Contract Signing', 'Insurance', 'Bank Building', 'Smart Home', 'Urban Planning', 'Law Firm', 'Property Investment'] },
  { id: 'ui', label: '🎨 UI Elements & Backdrops', themes: ['Lower Thirds', 'HUD Elements', 'Loading Spinner', 'Social Icons', 'Call To Action', 'Green Screen Frame', 'Gradient Backdrop', 'Particle Background', 'Grid Overlay', 'Transition Wipes'] },
];

export const STYLE_CATEGORIES = [
  { id: 'vector', label: '📐 Vector & Flat Design', styles: ['Flat Vector', 'Modern Flat Vector', 'Bold Vector', 'Minimal Vector', 'Premium Vector', 'Line Art', 'Outline Style', 'Monoline', 'Thick Stroke', 'Doodle Style', 'Hand Drawn', 'Cartoon Vector', 'Cute Rounded', 'Playful Colorful', 'Pastel Soft'] },
  { id: 'corp', label: '🏢 Corporate & Minimal', styles: ['Corporate Minimal', 'Swiss Grid', 'Editorial Clean', 'Monochrome', 'Executive Blue', 'Premium Dark', 'Serif Elegant', 'Geometric Minimal'] },
  { id: 'grad', label: '🌈 Gradients & Backdrops', styles: ['Mesh Gradient', 'Aurora Gradient', 'Duotone Gradient', 'Neon Gradient', 'Soft Pastel Gradient', 'Dark Luxury Gradient'] },
  { id: 'ui3d', label: '🔮 Modern UI & 3D Glass', styles: ['Glassmorphism', 'Neumorphism', 'Soft 3D', 'Isometric 3D', 'Clay Render', 'Frosted Glass Card'] },
  { id: 'cyber', label: '🤖 Cyber, Tech & AI HUD', styles: ['Cyberpunk HUD', 'Sci-Fi Interface', 'Neon Wireframe', 'Data Vis HUD', 'Terminal Green', 'Blueprint Tech'] },
  { id: 'retro', label: '🕹️ High Contrast & Retro', styles: ['Retro 80s', 'VHS Glitch', 'Halftone Pop', 'Bauhaus Bold', 'Risograph'] },
  { id: 'texture', label: '💎 Textures & Materials', styles: ['Paper Cut', 'Foil Metallic', 'Marble Luxe', 'Concrete Brutalist', 'Noise Grain', 'Liquid Chrome'] },
  { id: 'industry', label: '🎬 Industry & Motion Niches', styles: ['Microstock Clean', 'Broadcast News', 'Sports Energy', 'Kids Friendly', 'Cinematic Teal-Orange'] },
  { id: 'green', label: '🟢 Green Screen & Transparent', styles: ['Green Screen #00FF00', 'Alpha Transparent', 'Black Matte', 'Blue Screen'] },
];

export const BACKGROUNDS = [
  { id: 'auto', emoji: '🎯', label: 'Bebas AI (Default)', format: 'MP4', desc: 'Bebas sesuai rekomendasi kreatif AI — ekspor MP4 H.264 (universal microstock).' },
  { id: 'transparent', emoji: '✨', label: 'Transparan MOV', format: 'MOV', desc: 'Elemen murni di atas layer transparan (format MOV alpha).' },
  { id: 'green', emoji: '🟢', label: 'Green Screen', format: 'MP4', desc: 'Chroma key #00FF00 untuk kompositing di NLE.' },
  { id: 'dark', emoji: '🌑', label: 'Dark Modern', format: 'MP4', desc: 'Latar gelap modern mewah (#0a0d14) dengan elemen cerah kontras.' },
  { id: 'light', emoji: '⚪', label: 'Light Clean', format: 'MP4', desc: 'Latar terang bersih minimalis (#FFFFFF / #F8FAFC).' },
  { id: 'gradient', emoji: '🎨', label: 'Gradient', format: 'MP4', desc: 'Gradient artistik kontemporer senada tema visual.' },
  { id: 'blue', emoji: '🔵', label: 'Blue Screen', format: 'MP4', desc: 'Chroma key #0000FF untuk kompositing alternatif.' },
];

export const ICON_PROMPTS = [
  ['HUD Loading Ring', 'Animasi loading ring HUD futuristik dengan tick marks berputar, glow cyan, dan angka persentase di tengah.'],
  ['Growth Bar Chart', 'Bar chart pertumbuhan 7 batang dengan gradien amber ke oranye, label nilai muncul berurutan, garis baseline halus.'],
  ['Particle Network', 'Jaringan partikel 46 node dengan garis penghubung dinamis dan inti glow indigo, cocok untuk tema AI.'],
  ['Kinetic Typography', 'Reveal tipografi kinetik kata MOTION / STUDIO / STOCK dengan underline sweep cyan dan counter 01/03.'],
  ['Location Pin Drop', 'Pin lokasi jatuh dengan bounce, ripple ring, dan label alamat muncul halus untuk konten travel.'],
  ['Shopping Cart Flow', 'Ikon keranjang belanja dengan produk meluncur masuk, badge harga pop, dan checkmark checkout.'],
  ['Secure Shield Scan', 'Perisai keamanan dengan scan line vertikal, hexagon grid, dan status ENCRYPTED berkedip.'],
  ['Cloud Upload', 'Ikon cloud dengan panah upload, progress arc, dan partikel data mengalir ke atas.'],
  ['Social Like Burst', 'Ikon hati dengan burst ring, partikel kecil, dan angka like bertambah untuk konten marketing.'],
  ['Clock Countdown', 'Jam countdown dengan arc progress, angka mono besar, dan getaran halus saat mendekati nol.'],
];

export const FOOTAGE_PROMPTS = [
  ['Cinematic Fog Layers', 'Footage loop lapisan kabut sinematik bergerak lambat, gradien teal-orange, grain halus 3%.'],
  ['Abstract Wave Mesh', 'Mesh gelombang abstrak mengalir dengan warna ungu-biru, cocok untuk background presentasi.'],
  ['Data Stream Lines', 'Garis data vertikal mengalir cepat dengan glow cyan di latar gelap, tema cyber security.'],
  ['Liquid Gradient Blob', 'Blob gradien cair bergerak organik dengan blur lembut, background premium modern.'],
  ['Particle Dust Field', 'Medan debu partikel mengambang dengan kedalaman bokeh, nuansa sinematik gelap.'],
  ['Grid Tunnel Motion', 'Terowongan grid perspektif bergerak maju dengan neon magenta, retro-futuristik.'],
  ['Light Leak Sweep', 'Sweep light leak hangat melintasi frame gelap, tekstur film analog.'],
  ['Topographic Lines', 'Garis topografi bertumpuk yang berdenyut, gaya editorial minimal.'],
];

export const CONCEPT_TEMPLATES = [
  { name: 'Corporate Infographics & Charts', theme: 'Corporate Presentation', style: 'Flat Vector', scenes: 1 },
  { name: 'Fintech Dashboard Motion', theme: 'Trading Dashboard', style: 'Premium Dark', scenes: 1 },
  { name: 'Crypto & Blockchain Explainer', theme: 'Blockchain', style: 'Sci-Fi Interface', scenes: 3 },
  { name: 'E-Commerce Product Promo', theme: 'Product Launch', style: 'Bold Vector', scenes: 3 },
  { name: 'AI & Neural Network Abstract', theme: 'AI Neural Network', style: 'Neon Wireframe', scenes: 1 },
  { name: 'Healthcare & Telemedicine', theme: 'Telemedicine', style: 'Pastel Soft', scenes: 3 },
  { name: 'Ramadan / Eid Greeting', theme: 'Ramadan', style: 'Foil Metallic', scenes: 3 },
  { name: 'Real Estate Showcase', theme: 'Real Estate', style: 'Editorial Clean', scenes: 3 },
  { name: 'UI Kit — Lower Thirds Pack', theme: 'Lower Thirds', style: 'Glassmorphism', scenes: 3 },
  { name: 'Green Screen Element Pack', theme: 'Green Screen Frame', style: 'Green Screen #00FF00', scenes: 1 },
];

const RESOLUTION_LABEL = {
  '720p': '720p (HD)',
  '1080p': '1080p (Full HD)',
  '2K': '2K (QHD)',
  '4K': '4K (UHD)',
};

const BACKGROUND_LINE = {
  auto: 'Bebas / Disesuaikan secara artistik oleh AI',
  transparent:
    'Transparan / alpha channel — wajib ctx.clearRect(0, 0, width, height) di awal draw, tanpa background solid',
  green: 'Green Screen #00FF00 murni — wajib ctx.fillRect penuh #00FF00 di awal draw',
  blue: 'Blue Screen #0000FF murni — wajib ctx.fillRect penuh #0000FF di awal draw',
  dark: 'Dark Modern — warna gelap elegan, kontras tinggi',
  light: 'Light Clean — terang minimalis (#FFFFFF / #F8FAFC)',
  gradient: 'Gradient harmonis senada tema visual',
};

/**
 * Prompt lengkap sesuai aturan studio:
 * 10 konsep → pilih nomor → kode Canvas (time dalam detik, loop seamless).
 */
export function buildPrompt({
  theme,
  style,
  duration = 10,
  scenes = 1,
  ratio = '16:9',
  resolution = '1080p',
  background = 'auto',
}) {
  const bgLine = BACKGROUND_LINE[background] || BACKGROUND_LINE.auto;
  const resLine = RESOLUTION_LABEL[resolution] || resolution;
  const sceneCount = Math.max(1, Number(scenes) || 1);
  const dur = Number(duration) || 10;

  return `Kamu adalah Motion Graphics Designer profesional dan JavaScript Canvas API Developer untuk video microstock premium.

Buat 10 konsep video berbeda berdasarkan pengaturan berikut:

Tema: ${theme || 'Corporate Infographics & Charts'}
Durasi: ${dur} detik
Jumlah Scene: ${sceneCount}
Gaya Visual: ${style || 'Flat Vector'}
Rasio: ${ratio}
Resolusi: ${resLine}
Latar Belakang: ${bgLine}

Setiap konsep wajib berisi:
- Judul
- Ringkasan visual
- Struktur scene
- Gaya motion
- Nilai jual microstock

Aturan konsep:
- Semua konsep harus berbeda.
- Visual harus premium, modern, komersial, dan layak untuk Shutterstock, Adobe Stock, Pond5, Storyblocks, dan Vecteezy.
- Hindari visual terlalu sederhana, kosong, terlalu flat, atau hanya 1 objek tanpa detail.
- Semua konsep harus realistis dibuat menggunakan Canvas API.
- Jangan gunakan logo, brand, karakter berlisensi, atau asset eksternal.

Setelah memberi 10 konsep, tunggu saya memilih nomor.

Jika saya mengetik “Nomor 1”, “Nomor 2”, dan seterusnya, langsung buat kode JavaScript Canvas lengkap berdasarkan konsep tersebut.

ATURAN KODE:
- Output hanya kode JavaScript.
- Wajib ada function draw(ctx, time, width, height).
- Canvas API murni.
- Tanpa HTML, CSS, DOM, React, Remotion, dan library eksternal.
- Tanpa asset eksternal.
- Visual harus premium, rapi, tajam, dan responsif untuk FHD, 2K, dan 4K.
- Gunakan width, height, dan minSide agar ukuran elemen proporsional.
- Loop harus seamless.
- Gunakan semua scene yang diminta.
- Animasi harus tetap bergerak dari awal sampai akhir durasi.
- Hindari flicker, objek terpotong, teks bertumpuk, dan gerakan patah.
- Optimalkan agar tetap kuat di browser.

ATURAN LATAR BELAKANG / BACKGROUND:
· Background: ${bgLine}.
· AI dipersilakan memilih latar belakang terbaik (warna solid bernuansa elegan, dark modern kontras tinggi, gradient harmonis, atau transparan bila tema memerlukan) yang paling memperkuat estetika visual serta kontras objek utama.

ATURAN TIME MOTION STUDIO:
Parameter time sudah dalam satuan DETIK.

Wajib gunakan:
const t = time;

Dilarang:
const t = time * 0.001;
const t = time / 1000;
performance.now();
Date.now();
requestAnimationFrame();

Gunakan timeline seperti ini:

const t = time;
const duration = ${dur};
const sceneCount = ${sceneCount};
const loopT = t % duration;
const sceneDuration = duration / sceneCount;
const currentScene = Math.floor(loopT / sceneDuration);
const sceneProgress = (loopT % sceneDuration) / sceneDuration;

Semua animasi harus memakai t, loopT, currentScene, dan sceneProgress.

Jika jumlah scene hanya 1, jangan memaksa pergantian scene. Buat satu visual utama yang tetap hidup sepanjang durasi.

Saat membuat kode, jangan beri penjelasan. Output hanya kode JavaScript siap copy.`;
}

export function buildTemplatePrompt(t, opts = {}) {
  return buildPrompt({
    theme: t.name || t.theme,
    style: t.style,
    duration: opts.duration ?? 10,
    scenes: t.scenes,
    ratio: opts.ratio ?? '16:9',
    resolution: opts.resolution ?? '1080p',
    background: opts.background ?? 'auto',
  });
}
