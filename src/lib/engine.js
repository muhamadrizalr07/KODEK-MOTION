// Canvas / SVG rendering engine helpers: compile user code, lint, beautify, paint frames.

let grainTile = null;
let grainKey = '';

function buildGrain(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Overlay a film-grain layer (anti-banding) at the given percentage. */
export function paintGrain(ctx, w, h, pct) {
  if (!pct) return;
  const key = `${w}x${h}`;
  if (!grainTile || grainKey !== key) {
    grainTile = buildGrain(Math.min(w, 1200), Math.min(h, 1200));
    grainKey = key;
  }
  ctx.save();
  ctx.globalAlpha = (pct / 100) * 1.15;
  ctx.globalCompositeOperation = 'overlay';
  const pattern = ctx.createPattern(grainTile, 'repeat');
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function compileDraw(code, mode = 'canvas') {
  const trimmed = (code || '').trim();
  if (!trimmed) {
    const err = new Error('Kode Kosong');
    err.code = 'EMPTY';
    throw err;
  }
  // Strip a leading comment-only document so the empty-state placeholder compiles to nothing.
  const body = `${trimmed}\n;return (typeof draw === "function") ? draw : (typeof render === "function" ? render : null);`;
  let fn;
  try {
    // eslint-disable-next-line no-new-func
    fn = new Function(body)();
  } catch (e) {
    const err = new Error(e.message || 'Syntax Error');
    err.code = 'SYNTAX';
    err.detail = e;
    throw err;
  }
  if (!fn) {
    const err = new Error('Fungsi draw tidak ditemukan.');
    err.code = 'NO_DRAW';
    throw err;
  }
  return fn;
}

/** Very small static check: try to compile and look for the draw signature. */
export function lintCode(code) {
  const trimmed = (code || '').trim();
  if (!trimmed) {
    return { state: 'empty', message: 'ℹ️ Editor kosong. Tempel kode draw() untuk mulai.' };
  }
  const withoutComments = trimmed
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .trim();
  if (!withoutComments) {
    return { state: 'idle', message: '💤 Hanya komentar terdeteksi — belum ada kode aktif.' };
  }
  try {
    // eslint-disable-next-line no-new-func
    new Function(`${withoutComments}\n;`);
  } catch (e) {
    return { state: 'error', message: `⚠️ ${e.message}` };
  }
  if (!/function\s+draw|draw\s*=|function\s+render/.test(withoutComments)) {
    return { state: 'warn', message: '⚠️ Fungsi draw() belum dideklarasikan.' };
  }
  return { state: 'clean', message: '✨ Code Clean: No syntax errors detected!' };
}

/** Lightweight JS indenter used by the BEAUTIFY button. */
export function beautify(code) {
  const lines = String(code ?? '').replace(/\r\n/g, '\n').split('\n');
  let depth = 0;
  const out = [];
  for (let raw of lines) {
    const line = raw.trim();
    if (!line) {
      out.push('');
      continue;
    }
    const closes = (line.match(/^[)}\]]+/) || [''])[0].length;
    depth = Math.max(0, depth - closes);
    const pad = '  '.repeat(depth);
    let text = line;
    if (/^(\/\/|\/\*|\*)/.test(line)) text = line;
    else text = line.replace(/\s*([{}])\s*/g, (m, b) => (b === '{' ? ' {' : ' }')).replace(/\s+/g, ' ');
    out.push(pad + text);
    const opens = (line.match(/[{([]/g) || []).length;
    const closeCount = (line.match(/[})\]]/g) || []).length;
    depth = Math.max(0, depth + opens - closeCount + closes);
  }
  return out.join('\n');
}

export function formatTime(seconds, withMs = false) {
  if (!Number.isFinite(seconds)) seconds = 0;
  const s = Math.max(0, seconds);
  if (withMs) return `${s.toFixed(2)}s`;
  const m = Math.floor(s / 60);
  const rest = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

/** Clear a canvas then run the user's draw function with the grain overlay. */
export function paintFrame(ctx, drawFn, t, w, h, grain = 0) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  try {
    drawFn(ctx, t, w, h);
  } catch (e) {
    ctx.restore();
    throw e;
  }
  ctx.restore();
  paintGrain(ctx, w, h, grain);
}

/** Create a blank offscreen canvas at export resolution. */
export function createFrameCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

/** Render one frame to an offscreen canvas at full export resolution. */
export function renderFrameToCanvas(drawFn, t, w, h, grain) {
  const { canvas, ctx } = createFrameCanvas(w, h);
  paintFrame(ctx, drawFn, t, w, h, grain);
  return canvas;
}

/** Render one SVG frame and return its serialized markup. */
export function renderSvgMarkup(drawFn, w, h, frame, progress) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', String(w));
  svg.setAttribute('height', String(h));
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  drawFn(svg, w, h, frame, progress);
  return new XMLSerializer().serializeToString(svg);
}

/** Rasterize SVG markup onto a canvas of the requested size. */
export async function svgMarkupToCanvas(markup, w, h) {
  const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Gagal rasterisasi frame SVG.'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Paint one rasterized SVG frame (plus grain) onto a 2D context. */
export async function paintSvgToCtx(ctx, svgDraw, t, fps, duration, w, h, grain = 0) {
  const frame = Math.max(0, Math.round(t * fps));
  const progress = duration ? Math.min(1, Math.max(0, t / duration)) : 0;
  const markup = renderSvgMarkup(svgDraw, w, h, frame, progress);
  const frameCanvas = await svgMarkupToCanvas(markup, w, h);
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(frameCanvas, 0, 0, w, h);
  paintGrain(ctx, w, h, grain);
}

/** Generic frame painter used by the export pipeline (canvas or svg source). */
export function makeCanvasPainter(drawFn, w, h, grain) {
  return (ctx, t) => {
    paintFrame(ctx, drawFn, t, w, h, grain);
    return true;
  };
}

export function makeSvgPainter(svgDraw, w, h, grain, fps, duration) {
  return async (ctx, t) => {
    await paintSvgToCtx(ctx, svgDraw, t, fps, duration, w, h, grain);
    return true;
  };
}


export function canvasToBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
