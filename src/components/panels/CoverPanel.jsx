import { useState } from 'react';
import { Download } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import { buildPaint } from '../../lib/source.js';
import { exportCover } from '../../lib/export.js';
import { cx, SectionLabel } from '../ui.jsx';

export default function CoverPanel() {
  const { config, setConfig, dims, code, svgCode, mode, pushToast, addLog } = useStudio();
  const [busy, setBusy] = useState(false);
  const duration = Math.max(1, config.duration);

  const setTime = (t) => setConfig({ coverTime: Math.min(duration, Math.max(0, Number(t.toFixed(1)))) });

  const download = async () => {
    setBusy(true);
    try {
      const paint = buildPaint({ mode, code, svgCode, dims, config });
      await exportCover({ paint, width: dims.width, height: dims.height, time: config.coverTime });
      pushToast({
        title: 'COVER TERSIMPAN',
        message: `Frame ${config.coverTime.toFixed(1)}s · ${dims.width}×${dims.height} · JPG`,
        tone: 'success',
      });
      addLog(`🖼️ Cover ${config.coverTime.toFixed(1)}s diunduh.`, 'success');
    } catch (e) {
      pushToast({
        title: 'COVER GAGAL',
        message:
          e.code === 'EMPTY' || e.code === 'NO_DRAW'
            ? 'Kode animasi masih kosong. Tempel kode draw() dulu.'
            : e.message,
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  const quick = [
    { label: 'Awal', value: 0 },
    { label: 'Tengah', value: duration / 2 },
    { label: 'Akhir', value: duration },
  ];

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-baseline justify-between">
          <p className="label">Frame cover</p>
          <p className="font-mono text-[10px] text-ink-faint tabular">
            {dims.width}×{dims.height}
          </p>
        </div>

        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="font-mono text-[30px] leading-none font-medium tabular tracking-[-0.03em]">
            {config.coverTime.toFixed(1)}
          </span>
          <span className="font-mono text-[11px] text-ink-faint">/ {duration}s</span>
        </div>

        <div className="mt-4 px-0.5">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={config.coverTime}
            onChange={(e) => setTime(Number(e.target.value))}
            className="range-accent"
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {quick.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => setTime(b.value)}
              className={cx(
                'h-8 rounded-[9px] border text-[10.5px] font-medium transition-all',
                Math.abs(config.coverTime - b.value) < 0.05
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
              )}
            >
              {b.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={download} disabled={busy} className="btn btn-ink mt-3 w-full">
          <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
          {busy ? 'Membuat cover…' : 'Unduh cover JPG'}
        </button>
      </div>

      <div className="border-t border-line pt-4">
        <SectionLabel>Panduan microstock</SectionLabel>
        <ul className="space-y-2 text-[10.5px] leading-relaxed text-ink-faint">
          <li className="flex gap-2">
            <span className="text-accent">—</span>
            Rasio 16:9 atau 9:16 untuk video stock.
          </li>
          <li className="flex gap-2">
            <span className="text-accent">—</span>
            Bitrate 25 Mbps+ untuk Full HD, 80 Mbps+ untuk 4K.
          </li>
          <li className="flex gap-2">
            <span className="text-accent">—</span>
            Simpan cover JPG untuk thumbnail portfolio.
          </li>
        </ul>
      </div>
    </div>
  );
}
