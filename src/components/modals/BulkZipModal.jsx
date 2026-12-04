import { useRef, useState } from 'react';
import { unzipSync, zipSync } from 'fflate';
import { Archive, FileText, Lock as LockIcon, Play, Trash2, Upload } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import Modal from '../Modal.jsx';
import { buildPaint } from '../../lib/source.js';
import { canvasToBlob, createFrameCanvas, downloadBlob } from '../../lib/engine.js';
import { collectPngFrames, recordCanvas } from '../../lib/export.js';
import { cx, ProgressBar } from '../ui.jsx';

const FORMATS = [
  { id: 'video', label: 'Video', hint: 'satu video per file' },
  { id: 'png', label: 'PNG seq', hint: 'folder frame per file' },
  { id: 'cover', label: 'Cover', hint: 'satu frame per file' },
];

export default function BulkZipModal() {
  const { closeModal, premium, openModal, pushToast, addLog, config, dims } = useStudio();
  const [files, setFiles] = useState([]);
  const [format, setFormat] = useState('video');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ index: 0, total: 0, name: '', frame: 0, frames: 0, stage: '' });
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const signalRef = useRef({ cancelled: false });

  const ingest = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.zip')) {
      pushToast({ title: 'FORMAT SALAH', message: 'Unggah file .zip ya.', tone: 'error' });
      return;
    }
    try {
      const entries = unzipSync(new Uint8Array(await file.arrayBuffer()));
      const found = [];
      Object.entries(entries).forEach(([name, data]) => {
        if (!/\.txt$/i.test(name)) return;
        const code = new TextDecoder().decode(data);
        if (code.trim()) found.push({ name, base: name.replace(/\.txt$/i, '').split('/').pop(), code, size: data.length });
      });
      if (!found.length) {
        pushToast({ title: 'TIDAK ADA FILE', message: 'Tidak ditemukan file .txt di dalam ZIP.', tone: 'error' });
        return;
      }
      setFiles(found);
      setResults([]);
      addLog(`📂 ${found.length} file .txt terdeteksi dari ${file.name}.`, 'success');
      pushToast({ title: 'ZIP SIAP', message: `${found.length} file kode terdeteksi.`, tone: 'success' });
    } catch (e) {
      pushToast({ title: 'ZIP GAGAL', message: e.message, tone: 'error' });
    }
  };

  const renderOne = async (f, paint, w, h) => {
    if (format === 'video') {
      const res = await recordCanvas({
        paint,
        width: w,
        height: h,
        fps: config.fps,
        duration: config.duration,
        bitrateMbps: config.bitrate,
        onProgress: (p) => setProgress((prev) => ({ ...prev, frame: p.frame, frames: p.total, stage: 'render' })),
        signal: signalRef.current,
      });
      const buf = new Uint8Array(await res.blob.arrayBuffer());
      return { name: `${f.base}.${res.ext}`, buf, bytes: res.blob.size, kind: res.ext };
    }

    if (format === 'png') {
      const frames = await collectPngFrames({
        paint,
        width: w,
        height: h,
        fps: config.fps,
        duration: config.duration,
        onProgress: (p) => setProgress((prev) => ({ ...prev, frame: p.frame, frames: p.total, stage: 'raster' })),
        signal: signalRef.current,
      });
      const entries = frames.map((buf, i) => [`${f.base}/frame_${String(i).padStart(5, '0')}.png`, buf]);
      const bytes = entries.reduce((n, [, b]) => n + b.byteLength, 0);
      return { entries, bytes, name: `${f.base}/ · ${frames.length} frame`, kind: 'png' };
    }

    // cover
    const { canvas, ctx } = createFrameCanvas(w, h);
    await paint(ctx, Math.min(config.coverTime, config.duration - 0.05), Math.round(config.coverTime));
    const blob = await canvasToBlob(canvas, 'image/png');
    const buf = new Uint8Array(await blob.arrayBuffer());
    return { name: `${f.base}_cover.png`, buf, bytes: blob.size, kind: 'png' };
  };

  const runBulk = async () => {
    if (!files.length || busy) return;
    signalRef.current = { cancelled: false };
    setBusy(true);
    setResults([]);
    setProgress({ index: 0, total: files.length, name: '', frame: 0, frames: 0, stage: 'start' });

    const master = {};
    const done = [];
    let ok = 0;
    let totalBytes = 0;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (signalRef.current.cancelled) break;
      setProgress({ index: i + 1, total: files.length, name: f.name, frame: 0, frames: 0, stage: 'render' });
      try {
        const paint = buildPaint({ mode: 'canvas', code: f.code, svgCode: '', dims, config });
        const res = await renderOne(f, paint, dims.width, dims.height);
        if (res.entries) res.entries.forEach(([name, buf]) => (master[name] = buf));
        else master[res.name] = res.buf;
        totalBytes += res.bytes;
        ok += 1;
        done.push({ name: f.name, status: 'ok', label: res.name, bytes: res.bytes });
        addLog(`✅ Bulk ${i + 1}/${files.length}: ${res.name} (${(res.bytes / 1048576).toFixed(2)} MB)`, 'success');
      } catch (e) {
        if (e.message === 'CANCELLED') break;
        done.push({ name: f.name, status: 'error', label: e.message, bytes: 0 });
        addLog(`❌ Bulk gagal ${f.name}: ${e.message}`, 'error');
      }
      setResults([...done]);
    }

    if (Object.keys(master).length) {
      setProgress((p) => ({ ...p, stage: 'zip' }));
      const zipped = zipSync(master, { level: 0 });
      downloadBlob(new Blob([zipped], { type: 'application/zip' }), `kodek-bulk-${Date.now()}.zip`);
      pushToast({
        title: 'BULK SELESAI',
        message: `${ok}/${files.length} file · ${(totalBytes / 1048576).toFixed(1)} MB isi · master ZIP diunduh.`,
        tone: 'success',
      });
      addLog(`🎉 Bulk selesai: ${ok}/${files.length} file (${format}).`, 'success');
    } else if (signalRef.current.cancelled) {
      pushToast({ title: 'DIBATALKAN', message: 'Bulk render dihentikan.', tone: 'warn' });
    }

    setBusy(false);
    setProgress((p) => ({ ...p, stage: 'done' }));
  };

  const estSeconds = Math.round(files.length * config.duration * (format === 'video' ? 1.15 : 0.5));

  return (
    <Modal onClose={closeModal} maxWidth="max-w-md">
      <h2 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.015em] pr-8">
        Bulk render ZIP
        <span className="text-[8.5px] font-mono uppercase tracking-[0.12em] text-accent">premium</span>
      </h2>
      <p className="mt-1 text-[10.5px] leading-relaxed text-ink-faint">
        Setiap file <span className="font-mono">.txt</span> dirender penuh lalu dikemas dalam satu master ZIP.
      </p>

      {!premium ? (
        <div className="mt-4 rounded-xl border border-line p-5 text-center">
          <LockIcon className="mx-auto w-4 h-4 text-ink-faint" strokeWidth={1.8} />
          <p className="mt-2 text-[11.5px] text-ink-soft">Render bulk memerlukan lisensi premium.</p>
          <button type="button" onClick={() => openModal({ type: 'license' })} className="btn btn-ink mt-3 w-full">
            Aktivasi lisensi
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="label shrink-0">Output</span>
            <div className="seg">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  data-active={format === f.id}
                  onClick={() => setFormat(f.id)}
                  title={f.hint}
                  className="seg-item"
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="ml-auto font-mono text-[9.5px] text-ink-faint">
              {dims.width}×{dims.height} · {config.fps}fps · {config.duration}s
            </span>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              ingest(e.dataTransfer.files?.[0]);
            }}
            className="cursor-pointer rounded-xl border border-dashed border-line-strong p-5 text-center hover:border-ink transition-colors"
          >
            <Upload className="mx-auto w-4 h-4 text-ink-faint" strokeWidth={1.6} />
            <p className="mt-2 text-[11.5px] font-medium">Pilih atau tarik file .ZIP</p>
            <p className="mt-0.5 text-[10px] text-ink-faint">Berisi file .txt dengan fungsi draw()</p>
            <input
              ref={inputRef}
              type="file"
              accept=".zip,application/zip"
              className="hidden"
              onChange={(e) => ingest(e.target.files?.[0])}
            />
          </div>

          {files.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <p className="label">{files.length} file · ~{estSeconds}s</p>
                <button
                  type="button"
                  onClick={() => {
                    setFiles([]);
                    setResults([]);
                  }}
                  className="flex items-center gap-1 text-[10px] font-medium text-ink-faint hover:text-accent transition-colors"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={1.8} />
                  Hapus
                </button>
              </div>

              <div className="max-h-40 overflow-y-auto custom-scrollbar rounded-xl border border-line divide-y divide-line">
                {files.map((f) => {
                  const r = results.find((x) => x.name === f.name);
                  return (
                    <div key={f.name} className="flex items-center gap-2 px-3 py-2">
                      <FileText className="w-3 h-3 text-ink-faint shrink-0" strokeWidth={1.8} />
                      <span className="truncate text-[10.5px]">{f.name}</span>
                      <span
                        className={cx(
                          'ml-auto shrink-0 text-[9px] font-mono',
                          r?.status === 'ok' && 'text-emerald-600',
                          r?.status === 'error' && 'text-accent',
                          !r && 'text-ink-faint',
                        )}
                      >
                        {r ? (r.status === 'ok' ? `${(r.bytes / 1048576).toFixed(1)} MB` : 'gagal') : `${f.size} B`}
                      </span>
                    </div>
                  );
                })}
              </div>

              {busy && (
                <div>
                  <div className="flex items-center justify-between mb-1.5 gap-2">
                    <span className="text-[10px] font-mono text-ink-soft truncate">
                      {progress.stage === 'zip' ? 'Mengemas ZIP…' : `${progress.index}/${progress.total} · ${progress.name}`}
                    </span>
                    <span className="text-[10px] font-mono text-ink-faint tabular shrink-0">
                      {progress.frames ? `${progress.frame}/${progress.frames}` : '…'}
                    </span>
                  </div>
                  <ProgressBar
                    value={
                      progress.stage === 'zip'
                        ? 100
                        : ((progress.index - 1 + (progress.frames ? progress.frame / progress.frames : 0)) /
                            Math.max(1, progress.total)) *
                          100
                    }
                  />
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={runBulk}
                  className={cx('btn flex-1 h-10', busy ? 'btn-line' : 'btn-accent')}
                >
                  <Play className="w-3.5 h-3.5" strokeWidth={2.4} fill="currentColor" />
                  {busy ? 'Merender…' : `Mulai bulk render (${files.length})`}
                </button>
                {busy && (
                  <button
                    type="button"
                    onClick={() => {
                      signalRef.current.cancelled = true;
                    }}
                    className="btn btn-line h-10"
                  >
                    Stop
                  </button>
                )}
              </div>

              <p className="text-[9.5px] leading-relaxed text-ink-faint">
                {format === 'video'
                  ? 'Video dirender real-time; biarkan tab tetap aktif. Satu video per file di dalam ZIP.'
                  : format === 'png'
                    ? 'Setiap file menjadi folder frame PNG 32-bit di dalam ZIP (ukurannya besar).'
                    : 'Satu frame cover PNG per file.'}
              </p>
            </>
          )}
        </div>
      )}

      <div className="mt-4 flex justify-end border-t border-line pt-3">
        <button type="button" onClick={closeModal} className="btn btn-ghost !h-8">
          Tutup
        </button>
      </div>
    </Modal>
  );
}
