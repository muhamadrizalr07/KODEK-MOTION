// Studio configuration data, presets and demo scenes.

export const RATIOS = ['16:9', '9:16', '1:1'];

export const RESOLUTIONS = {
  '720p': { label: '720p', tier: 'HD', short: 720 },
  '1080p': { label: '1080p', tier: 'FHD', short: 1080 },
  '2K': { label: '2K', tier: 'QHD', short: 1440 },
  '4K': { label: '4K', tier: 'UHD', short: 2160 },
};

const SHORT_SIDE = { '720p': 720, '1080p': 1080, '2K': 1440, '4K': 2160 };

export function dimensions(ratio, resolution) {
  const short = SHORT_SIDE[resolution] ?? 1080;
  switch (ratio) {
    case '9:16':
      return { width: short, height: Math.round((short * 16) / 9) };
    case '1:1':
      return { width: short, height: short };
    default:
      return { width: Math.round((short * 16) / 9), height: short };
  }
}

export const DURATIONS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
export const FREE_MAX_DURATION = 15;

export const BITRATES = [
  { value: 8, label: '8M (HD)', mbps: 8 },
  { value: 25, label: '25M (FHD)', mbps: 25 },
  { value: 45, label: '45M (2K)', mbps: 45 },
  { value: 80, label: '80M (4K)', mbps: 80 },
];

export const GRAIN_NOTES = {
  0: { title: 'Mati (0%)', note: 'Mati: visual flat/vector berisiko bitrate sangat rendah dan peringatan kualitas.' },
  1: { title: '1%', note: 'Sangat halus, hampir tak terlihat. Bisa jadi belum cukup menaikkan bitrate.' },
  2: { title: '2%', note: 'Halus. Cukup untuk sebagian besar grafik vector gelap.' },
  3: { title: '3% (Rekomendasi)', note: '✓ Rekomendasi. Seimbang: bitrate terpakai, noise nyaris tak terlihat.' },
  4: { title: '4%', note: 'Sedikit lebih terlihat, masih aman untuk microstock.' },
  5: { title: '5%', note: 'Sedang. Cocok untuk tekstur film yang disengaja.' },
  6: { title: '6%', note: 'Di atas rekomendasi: butiran noise mulai bisa terlihat di area flat/gelap.' },
  7: { title: '7%', note: 'Noise terlihat jelas (berbintik). Pakai hanya jika 3% masih memicu peringatan kualitas.' },
  8: { title: '8%', note: 'Maksimum. Noise sangat terlihat, hanya untuk gaya film grain berat.' },
};

export const GRAIN_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const ZOOMS = [
  { value: 0.25, label: '0.25x' },
  { value: 0.5, label: '0.50x' },
  { value: 0.75, label: '0.75x' },
  { value: 1, label: '1.00x (Normal)' },
  { value: 1.25, label: '1.25x' },
  { value: 1.5, label: '1.50x' },
  { value: 2, label: '2.00x' },
];

export const ALPHA_MODES = [
  { value: 'alpha', label: 'Alpha Transparan', hint: 'Catur / transparan', color: null },
  { value: 'dark', label: 'Dark Solid', hint: '#000000', color: '#000000' },
  { value: 'green', label: 'Green Screen', hint: '#00FF00', color: '#00ff00' },
  { value: 'blue', label: 'Blue Screen', hint: '#0000FF', color: '#0000ff' },
];

export const GRID_MODES = [
  { value: 'thirds', label: 'Rule of Thirds (3×3)', short: 'RULE OF THIRDS (3×3)' },
  { value: 'golden', label: 'Golden Ratio', short: 'GOLDEN RATIO' },
  { value: 'crosshair', label: 'Crosshair & Center', short: 'CROSSHAIR' },
  { value: 'safe', label: 'Safe Area (Broadcast)', short: 'SAFE AREA' },
  { value: 'eighths', label: 'Precision Grid (8×8)', short: 'PRECISION 8×8' },
];

export const PRESETS = [
  { id: '720', label: 'HD 720p', meta: '1280x720 • 8 Mbps', resolution: '720p', bitrate: 8 },
  { id: '1080', label: 'FHD 1080p', meta: '1920x1080 • 25 Mbps', resolution: '1080p', bitrate: 25 },
  { id: '2k', label: '2K QHD', meta: '2560x1440 • 45 Mbps', resolution: '2K', bitrate: 45 },
  { id: '4k', label: '4K UHD', meta: '3840x2160 • 80 Mbps', resolution: '4K', bitrate: 80, premium: true },
];

export const DEFAULT_CODE = `/* Ketik atau tempel kode Canvas draw() Anda di sini... */

/* Signature:
   draw(ctx, time, w, h)
   - ctx   : CanvasRenderingContext2D
   - time  : detik berjalan (0 → durasi)
   - w, h  : ukuran kanvas logis
*/

// Contoh cepat — hapus komentar di bawah ini:
//
// function draw(ctx, time, w, h) {
//   ctx.clearRect(0, 0, w, h);
//   const r = 120 + Math.sin(time * 2) * 30;
//   ctx.strokeStyle = '#22d3ee';
//   ctx.lineWidth = 8;
//   ctx.beginPath();
//   ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
//   ctx.stroke();
// }
`;

const HUD = `// HUD Loader — radar sweep + tick ring + percentage
function draw(ctx, time, w, h) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, t = time;
  const R = Math.min(w, h) * 0.3;

  // outer tick ring
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2 + t * 0.25;
    const long = i % 10 === 0;
    ctx.strokeStyle = long ? "rgba(56,189,248,0.9)" : "rgba(56,189,248,0.35)";
    ctx.lineWidth = long ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86);
    ctx.lineTo(Math.cos(a) * R * (long ? 0.99 : 0.94), Math.sin(a) * R * (long ? 0.99 : 0.94));
    ctx.stroke();
  }
  // sweep
  const sweep = (t * 1.6) % (Math.PI * 2);
  const g = ctx.createConicGradient ? ctx.createConicGradient(sweep, 0, 0) : null;
  if (g) {
    g.addColorStop(0, "rgba(34,211,238,0.55)");
    g.addColorStop(0.12, "rgba(34,211,238,0)");
    g.addColorStop(1, "rgba(34,211,238,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // percentage
  const pct = Math.round((Math.sin(t * 0.9) * 0.5 + 0.5) * 100);
  ctx.fillStyle = "#e2f7ff";
  ctx.font = "700 " + Math.round(R * 0.42) + "px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pct + "%", cx, cy);

  ctx.fillStyle = "rgba(34,211,238,0.85)";
  ctx.font = "600 " + Math.round(R * 0.1) + "px JetBrains Mono, monospace";
  ctx.fillText("SYSTEM SCAN", cx, cy + R * 0.32);
}
`;

const BARS = `// Growth Bar Chart — rising bars, baseline, value labels
function draw(ctx, time, w, h) {
  ctx.clearRect(0, 0, w, h);
  const t = time;
  const pad = w * 0.08;
  const base = h * 0.78;
  const bw = (w - pad * 2) / 7;

  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    const y = base - ((base - h * 0.16) / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath(); ctx.moveTo(pad, base); ctx.lineTo(w - pad, base); ctx.stroke();

  const values = [0.32, 0.5, 0.42, 0.66, 0.74, 0.6, 0.92];
  values.forEach((v, i) => {
    const p = Math.max(0, Math.min(1, (t - i * 0.12) * 1.6));
    const bh = (base - h * 0.16) * v * p;
    const x = pad + i * bw + bw * 0.22;
    const bwid = bw * 0.56;
    const g = ctx.createLinearGradient(0, base - bh, 0, base);
    g.addColorStop(0, "#fbbf24");
    g.addColorStop(1, "#f97316");
    ctx.fillStyle = g;
    ctx.beginPath();
    const r = Math.min(10, bwid * 0.25);
    ctx.roundRect ? ctx.roundRect(x, base - bh, bwid, bh, [r, r, 0, 0]) : ctx.rect(x, base - bh, bwid, bh);
    ctx.fill();
    if (p > 0.95) {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "600 " + Math.round(bw * 0.28) + "px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(Math.round(v * 100), x + bwid / 2, base - bh - bw * 0.16);
    }
  });

  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.font = "700 " + Math.round(w * 0.036) + "px Space Grotesk, sans-serif";
  ctx.fillText("REVENUE GROWTH", pad, h * 0.13);
  ctx.fillStyle = "rgba(251,191,36,0.9)";
  ctx.font = "600 " + Math.round(w * 0.02) + "px JetBrains Mono, monospace";
  ctx.fillText("+128% YoY", pad, h * 0.13 + w * 0.035);
}
`;

const PARTICLES = `// Particle Network — nodes, links, glow core
function draw(ctx, time, w, h) {
  ctx.clearRect(0, 0, w, h);
  const n = 46, pts = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + time * 0.18;
    const r = (Math.sin(i * 1.7 + time * 0.6) * 0.5 + 0.5) * Math.min(w, h) * 0.42;
    pts.push([w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a * 1.3) * r * 0.8]);
  }
  const reach = Math.min(w, h) * 0.22;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
      const d = Math.hypot(dx, dy);
      if (d < reach) {
        ctx.strokeStyle = "rgba(129,140,248," + (0.5 * (1 - d / reach)).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
      }
    }
  }
  pts.forEach(([x, y], i) => {
    const pulse = 2.4 + Math.sin(time * 3 + i) * 1.6;
    ctx.beginPath();
    ctx.fillStyle = i % 5 === 0 ? "#f472b6" : "#a5b4fc";
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.fill();
  });
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) * 0.3);
  g.addColorStop(0, "rgba(99,102,241,0.30)");
  g.addColorStop(1, "rgba(99,102,241,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
`;

const TYPE = `// Kinetic Typography — masked word reveal with underline sweep
function draw(ctx, time, w, h) {
  ctx.clearRect(0, 0, w, h);
  const words = ["KODEK", "MOTION", "STOCK"];
  const seg = 1.6;
  const idx = Math.floor(time / seg) % words.length;
  const local = (time % seg) / seg;
  const ease = local < 0.2 ? local / 0.2 : 1;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, h * 0.3, w, h * 0.4);
  ctx.clip();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 " + Math.round(w * 0.15) + "px Space Grotesk, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const y = h * 0.5 + (1 - ease) * h * 0.16;
  ctx.fillText(words[idx], w / 2, y);
  ctx.restore();

  ctx.fillStyle = "#22d3ee";
  const sweep = Math.min(1, local / 0.7);
  ctx.fillRect(w * 0.2, h * 0.66, w * 0.6 * sweep, Math.max(3, h * 0.008));
  ctx.fillStyle = "rgba(148,163,184,0.85)";
  ctx.font = "600 " + Math.round(w * 0.018) + "px JetBrains Mono, monospace";
  ctx.textAlign = "center";
  ctx.fillText("0" + (idx + 1) + " / 03", w / 2, h * 0.74);
}
`;

const ALPHA = `// Alpha Logo Reveal — transparent friendly (MOV / PNG sequence)
function draw(ctx, time, w, h) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2;
  const t = Math.min(1, time / 1.8);
  const e = 1 - Math.pow(1 - t, 3);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.35);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const r = Math.min(w, h) * (0.2 + i * 0.07) * e;
    ctx.strokeStyle = ["rgba(34,211,238,0.95)", "rgba(99,102,241,0.75)", "rgba(244,114,182,0.5)"][i];
    ctx.lineWidth = 6 - i * 1.5;
    ctx.setLineDash(i === 1 ? [18, 12] : []);
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.globalAlpha = e;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "800 " + Math.round(w * 0.055) + "px Space Grotesk, sans-serif";
  ctx.fillText("KODEK", cx, cy - w * 0.012);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "700 " + Math.round(w * 0.02) + "px JetBrains Mono, monospace";
  ctx.fillText("A L P H A   3 2 - B I T", cx, cy + w * 0.042);
  ctx.globalAlpha = 1;
}
`;

export const DEMO_SCENES = [
  { id: 'hud', name: 'HUD Loader', code: HUD, tint: 'cyan' },
  { id: 'bars', name: 'Growth Chart', code: BARS, tint: 'amber' },
  { id: 'particles', name: 'Particle Network', code: PARTICLES, tint: 'indigo' },
  { id: 'type', name: 'Kinetic Type', code: TYPE, tint: 'cyan' },
  { id: 'alpha', name: 'Alpha Reveal', code: ALPHA, tint: 'fuchsia' },
];

const SVG_RINGS = `// SVG Motion — rings + label, fully vector & alpha friendly
function draw(svg, w, h, frame, progress) {
  const cx = w / 2, cy = h / 2;
  const t = frame / 30;
  const pulse = 1 + Math.sin(t * 2) * 0.06;
  const rot = (t * 40) % 360;
  const base = Math.min(w, h) * 0.26 * pulse;

  const rings = [0, 1, 2].map((i) => {
    const r = base * (1 + i * 0.34);
    const colors = ["#22d3ee", "#818cf8", "#f472b6"];
    const dash = i === 1 ? 'stroke-dasharray="26 16"' : "";
    return \`<circle cx="\${cx}" cy="\${cy}" r="\${r.toFixed(2)}" fill="none"
      stroke="\${colors[i]}" stroke-width="\${7 - i}" opacity="\${0.95 - i * 0.2}"
      transform="rotate(\${rot * (1 + i * 0.5)} \${cx} \${cy})" \${dash} />\`;
  }).join("");

  svg.innerHTML = \`
    <rect width="100%" height="100%" fill="transparent" />
    \${rings}
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central"
      font-family="Space Grotesk, Inter, sans-serif" font-weight="700"
      font-size="\${Math.round(w * 0.075)}" fill="#ffffff">KODEK</text>
    <text x="50%" y="\${h / 2 + w * 0.062}" text-anchor="middle"
      font-family="JetBrains Mono, monospace" font-size="\${Math.round(w * 0.018)}"
      letter-spacing="6" fill="#fbbf24">S V G   M O T I O N</text>
  \`;
}
`;

const SVG_BARS = `// SVG Motion — animated bar chart with <rect> + <text>
function draw(svg, w, h, frame, progress) {
  const values = [0.32, 0.5, 0.42, 0.66, 0.74, 0.92];
  const pad = w * 0.08;
  const base = h * 0.78;
  const bw = (w - pad * 2) / values.length;

  const bars = values.map((v, i) => {
    const local = Math.max(0, Math.min(1, progress * 1.8 - i * 0.09));
    const bh = (base - h * 0.16) * v * local;
    const x = pad + i * bw + bw * 0.2;
    const w2 = bw * 0.6;
    const color = i === values.length - 1 ? "#fbbf24" : "#f97316";
    return \`<rect x="\${x.toFixed(1)}" y="\${(base - bh).toFixed(1)}" width="\${w2.toFixed(1)}"
      height="\${bh.toFixed(1)}" rx="\${Math.min(10, w2 * 0.2).toFixed(1)}" fill="\${color}" opacity="0.95" />\`;
  }).join("");

  svg.innerHTML = \`
    <rect width="100%" height="100%" fill="transparent" />
    <line x1="\${pad}" y1="\${base}" x2="\${w - pad}" y2="\${base}"
      stroke="rgba(255,255,255,0.35)" stroke-width="2" />
    \${bars}
    <text x="\${pad}" y="\${h * 0.13}" fill="#ffffff" font-family="Space Grotesk, Inter, sans-serif"
      font-weight="700" font-size="\${Math.round(w * 0.038)}">SVG GROWTH</text>
  \`;
}
`;

export const DEFAULT_SVG_CODE = SVG_RINGS;

export const SVG_SCENES = [
  { id: 'rings', name: 'SVG Rings', code: SVG_RINGS },
  { id: 'sbar', name: 'SVG Bar Chart', code: SVG_BARS },
];

export const DEFAULT_LOGS = [
  { time: '00:00:00', message: '🚀 KODEK engine siap (Mode Turbo GPU Worker Aktif)', kind: 'system' },
];
