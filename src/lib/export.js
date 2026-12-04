import { zipSync } from 'fflate';
import { canvasToBlob, createFrameCanvas, downloadBlob } from './engine.js';

const MP4_CANDIDATES = [
  'video/mp4;codecs=avc1.42E01E',
  'video/mp4;codecs=avc1',
  'video/mp4',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
];

export function pickVideoMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const m of MP4_CANDIDATES) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {
      /* ignore */
    }
  }
  return null;
}

export function extForMime(mime) {
  return mime && mime.includes('mp4') ? 'mp4' : 'webm';
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Render a PNG sequence and return the frames (no download).
 * `paint(ctx, t, frameIndex)` may be async (SVG renderer).
 */
export async function collectPngFrames({ paint, width, height, fps, duration, onProgress, signal }) {
  const total = Math.max(1, Math.round(fps * duration));
  const { canvas, ctx } = createFrameCanvas(width, height);
  const frames = [];
  for (let i = 0; i < total; i++) {
    if (signal?.cancelled) throw new Error('CANCELLED');
    await paint(ctx, i / fps, i);
    const blob = await canvasToBlob(canvas, 'image/png');
    frames.push(new Uint8Array(await blob.arrayBuffer()));
    onProgress?.({ frame: i + 1, total, stage: 'raster' });
    if (i % 6 === 0) await wait(0);
  }
  return frames;
}

/** PNG sequence → ZIP download. */
export async function exportPngSequence({ paint, width, height, fps, duration, onProgress, signal }) {
  const total = Math.max(1, Math.round(fps * duration));
  const frames = await collectPngFrames({ paint, width, height, fps, duration, onProgress, signal });
  const files = {};
  frames.forEach((buf, i) => {
    files[`frame_${String(i).padStart(5, '0')}.png`] = buf;
  });
  onProgress?.({ frame: total, total, stage: 'zip' });
  const zipped = zipSync(files, { level: 0 });
  const blob = new Blob([zipped], { type: 'application/zip' });
  downloadBlob(blob, `motion-frames-${Date.now()}.zip`);
  return { bytes: blob.size, frames: total };
}

/** Record the animation with MediaRecorder; returns the blob (no download). */
export async function recordCanvas({ paint, width, height, fps, duration, bitrateMbps, onProgress, signal }) {
  const mime = pickVideoMime();
  if (!mime) throw new Error('Browser ini tidak mendukung perekaman canvas.');

  const { canvas, ctx } = createFrameCanvas(width, height);
  await paint(ctx, 0, 0);

  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: Math.round((bitrateMbps || 25) * 1_000_000),
  });
  const chunks = [];
  rec.ondataavailable = (e) => {
    if (e.data && e.data.size) chunks.push(e.data);
  };

  const stopped = new Promise((resolve) => {
    rec.onstop = () => resolve();
  });

  rec.start(120);
  const total = Math.max(1, Math.round(fps * duration));
  const startedAt = performance.now();
  let lastPainted = -1;
  let paintError = null;

  await new Promise((resolve) => {
    const tick = async () => {
      if (signal?.cancelled) {
        resolve();
        return;
      }
      const elapsed = (performance.now() - startedAt) / 1000;
      const frame = Math.min(total - 1, Math.floor(elapsed * fps));
      if (frame !== lastPainted) {
        lastPainted = frame;
        try {
          await paint(ctx, frame / fps, frame);
        } catch (e) {
          paintError = e;
          resolve();
          return;
        }
        onProgress?.({ frame: Math.min(frame + 1, total), total, stage: 'encode' });
      }
      if (elapsed >= duration) {
        setTimeout(resolve, 220);
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  if (rec.state !== 'inactive') rec.stop();
  await stopped;
  stream.getTracks().forEach((t) => t.stop());

  if (signal?.cancelled) throw new Error('CANCELLED');
  if (paintError) throw paintError;
  if (!chunks.length) throw new Error('Perekaman gagal: tidak ada data video.');

  const blob = new Blob(chunks, { type: mime });
  const ext = extForMime(mime);
  return { blob, mime, ext, frames: total };
}

/** Record + download a single video. */
export async function exportVideo(opts) {
  const res = await recordCanvas(opts);
  downloadBlob(res.blob, `motion-render-${Date.now()}.${res.ext}`);
  return { bytes: res.blob.size, mime: res.mime, ext: res.ext, frames: res.frames };
}

/** Grab a single frame as JPG (cover/thumbnail). */
export async function exportCover({ paint, width, height, time }) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  await paint(ctx, time, Math.round(time));
  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
  if (!blob) throw new Error('Gagal menghasilkan gambar cover');
  downloadBlob(blob, `cover_${time.toFixed(1)}s_${width}x${height}.jpg`);
  return { bytes: blob.size };
}

export function isMp4Supported() {
  return pickVideoMime()?.includes('mp4') ?? false;
}
