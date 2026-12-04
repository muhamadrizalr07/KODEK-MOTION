import { useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, CircleDashed, Play, Zap } from 'lucide-react';
import { useStudio } from '../store.jsx';
import { buildPaint } from '../lib/source.js';
import { exportPngSequence, exportVideo, isMp4Supported } from '../lib/export.js';
import { cx, ProgressBar } from './ui.jsx';

const ENGINE_MODES = [
  { value: 'turbo', label: 'Turbo' },
  { value: 'realtime', label: 'Real-time' },
  { value: 'compat', label: 'Compat' },
];

const FORMATS = [
  { value: 'mov', label: 'MOV' },
  { value: 'mp4', label: 'MP4' },
  { value: 'png', label: 'PNG' },
];

export default function RenderPanel() {
  const { config, setConfig, dims, code, svgCode, mode, addLog, pushToast, premium, openModal } = useStudio();
  const [engine, setEngine] = useState('turbo');
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const signalRef = useRef({ cancelled: false });

  const isSvg = mode === 'svg';
  const formatLabel = { mov: 'MOV', mp4: 'MP4', png: 'PNG' }[config.format] || 'MP4';
  const buttonLabel = useMemo(
    () => (isSvg ? 'Mulai render PNG' : `Mulai render ${config.format === 'png' ? 'PNG' : formatLabel}`),
    [config.format, formatLabel, isSvg],
  );

  const runRender = async () => {
    if (busy) return;
    signalRef.current = { cancelled: false };

    let paint;
    try {
      paint = buildPaint({ mode, code, svgCode, dims, config });
    } catch (e) {
      pushToast({
        title: 'RENDER GAGAL',
        message:
          e.code === 'EMPTY'
            ? 'Kode masih kosong — tempel kode draw() di terminal editor.'
            : e.code === 'NO_DRAW'
              ? 'Fungsi draw() tidak ditemukan. Tempel kode atau klik Contoh di terminal.'
              : `Sintaks error: ${e.message}`,
        tone: 'error',
      });
      addLog(`❌ ${e.code === 'NO_DRAW' ? 'Fungsi draw() tidak ditemukan' : `Sintaks error: ${e.message}`}`, 'error');
      return;
    }

    if (config.format === 'mov' && !premium) {
      pushToast({
        title: 'PREMIUM REQUIRED',
        message: 'Format MOV (alpha 32-bit) memerlukan lisensi premium.',
        tone: 'premium',
      });
      openModal({ type: 'license' });
      return;
    }

    setBusy(true);
    setProgress({ frame: 0, total: Math.round(config.fps * config.duration), stage: 'init' });
    addLog(
      `⚡ Render ${formatLabel} dimulai (${dims.width}×${dims.height}, ${config.fps} fps, ${config.duration}s)…`,
      'info',
    );

    try {
      if (isSvg || config.format === 'png' || config.format === 'mov') {
        const res = await exportPngSequence({
          paint,
          width: dims.width,
          height: dims.height,
          fps: config.fps,
          duration: config.duration,
          onProgress: setProgress,
          signal: signalRef.current,
        });
        pushToast({
          title: 'RENDER SELESAI',
          message:
            config.format === 'mov'
              ? `${res.frames} frame PNG alpha dikemas — import ke NLE sebagai image sequence.`
              : `${res.frames} frame PNG · ${(res.bytes / 1048576).toFixed(1)} MB`,
          tone: 'success',
        });
        addLog(`✅ Selesai: ${res.frames} frame PNG (${(res.bytes / 1048576).toFixed(1)} MB).`, 'success');
      } else {
        const res = await exportVideo({
          paint,
          width: dims.width,
          height: dims.height,
          fps: config.fps,
          duration: config.duration,
          bitrateMbps: config.bitrate,
          onProgress: setProgress,
          signal: signalRef.current,
        });
        pushToast({
          title: 'RENDER SELESAI',
          message: `.${res.ext.toUpperCase()} · ${(res.bytes / 1048576).toFixed(2)} MB`,
          tone: 'success',
        });
        addLog(`✨ Selesai: .${res.ext.toUpperCase()} (${(res.bytes / 1048576).toFixed(2)} MB).`, 'success');
      }
    } catch (e) {
      if (e.message === 'CANCELLED') {
        pushToast({ title: 'DIBATALKAN', message: 'Render dihentikan.', tone: 'warn' });
        addLog('🛑 Render dibatalkan.', 'warn');
      } else {
        pushToast({ title: 'RENDER GAGAL', message: e.message, tone: 'error' });
        addLog(`❌ ${e.message}`, 'error');
      }
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const pct = progress ? Math.round((progress.frame / Math.max(1, progress.total)) * 100) : 0;
  const mp4Ok = isMp4Supported();

  return (
    <section className="shrink-0 m-3 mt-3 rounded-[18px] border border-line bg-surface px-4 py-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* left cluster */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 min-w-0">
          <div className="flex items-center gap-2">
            <span className="label">Engine</span>
            <div className="seg">
              {ENGINE_MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  data-active={engine === m.value}
                  onClick={() => {
                    setEngine(m.value);
                    pushToast({
                      title: 'ENGINE',
                      message:
                        m.value === 'turbo'
                          ? 'Turbo GPU: render asinkron tercepat.'
                          : m.value === 'realtime'
                            ? 'Real-time: sinkron dengan playback.'
                            : 'Compat: fallback paling kompatibel.',
                      tone: 'info',
                    });
                  }}
                  className="seg-item"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <span className="hidden sm:block w-px h-5 bg-line" />

          <div className="flex items-center gap-2">
            <span className="label">Format</span>
            <div className="seg">
              {FORMATS.map((f) => {
                const locked = f.value === 'mov' && !premium;
                return (
                  <button
                    key={f.value}
                    type="button"
                    data-active={config.format === f.value}
                    onClick={() => {
                      if (locked) {
                        pushToast({
                          title: 'PREMIUM REQUIRED',
                          message: 'Format MOV (alpha 32-bit) memerlukan lisensi premium.',
                          tone: 'premium',
                        });
                        return;
                      }
                      setConfig({ format: f.value });
                    }}
                    className={cx('seg-item', locked && 'opacity-40')}
                    title={locked ? 'MOV memerlukan Premium' : ''}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <span className="font-mono text-[10px] text-ink-faint tabular whitespace-nowrap">
            {config.resolution} · {config.fps}fps · {config.ratio}
            {isSvg && ' · svg'}
          </span>
        </div>

        {/* right cluster */}
        <div className="flex items-center gap-3 shrink-0 w-full lg:w-auto">
          {busy ? (
            <div className="flex-1 lg:w-[280px]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="label !text-ink">
                  {progress?.stage === 'zip' ? 'Mengemas zip…' : 'Merender…'}
                </span>
                <span className="font-mono text-[10px] text-ink-soft tabular">
                  {progress ? `${progress.frame}/${progress.total}` : '0'} · {pct}%
                </span>
              </div>
              <ProgressBar value={pct} />
              <button
                type="button"
                onClick={() => {
                  signalRef.current.cancelled = true;
                }}
                className="mt-1.5 text-[10px] font-medium text-ink-faint hover:text-accent transition-colors"
              >
                Batalkan
              </button>
            </div>
          ) : (
            <>
              <span className="hidden xl:flex items-center gap-1.5 text-[10px] font-mono text-ink-faint">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {mp4Ok ? 'mp4 ready' : 'webm fallback'}
              </span>
              <button type="button" onClick={runRender} className="btn btn-accent h-10 px-5 text-[12px] flex-1 lg:flex-none">
                <Play className="w-3.5 h-3.5" strokeWidth={2.6} fill="currentColor" />
                {buttonLabel}
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70" strokeWidth={2.4} />
              </button>
            </>
          )}
        </div>
      </div>

      {config.format === 'mp4' && !mp4Ok && (
        <p className="mt-2 text-[10px] font-mono text-ink-faint flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Browser ini tidak punya encoder MP4 — hasil akan berupa .webm
        </p>
      )}
    </section>
  );
}
