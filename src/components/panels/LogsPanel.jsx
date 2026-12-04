import { Copy, Trash2 } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import { cx } from '../ui.jsx';

const KIND_COLOR = {
  info: 'text-ink-soft',
  success: 'text-emerald-600',
  warn: 'text-amber-600',
  error: 'text-accent',
  system: 'text-ink',
};

export default function LogsPanel() {
  const { logs, setLogs, pushToast, addLog } = useStudio();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="label">{logs.length} entri</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Salin log"
            onClick={async () => {
              const text = logs.map((l) => `[${l.time}] ${l.message}`).join('\n');
              try {
                await navigator.clipboard.writeText(text);
                pushToast({ title: 'COPIED', message: 'Log disalin ke clipboard.', tone: 'success' });
              } catch {
                pushToast({ title: 'GAGAL', message: 'Clipboard tidak tersedia.', tone: 'error' });
              }
            }}
            className="btn btn-ghost !h-7 !px-2"
          >
            <Copy className="w-3 h-3" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            title="Bersihkan"
            onClick={() => {
              setLogs([]);
              addLog('Log dibersihkan.', 'system');
            }}
            className="btn btn-ghost !h-7 !px-2 hover:text-accent"
          >
            <Trash2 className="w-3 h-3" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-paper/60 p-3 font-mono text-[10px] leading-relaxed max-h-[calc(100vh-260px)] overflow-y-auto custom-scrollbar">
        {logs.length === 0 ? (
          <p className="py-8 text-center text-ink-faint">Belum ada aktivitas</p>
        ) : (
          logs.map((l, i) => (
            <div key={i} className="flex gap-2 py-1 border-b border-line/60 last:border-0">
              <span className="shrink-0 text-ink-faint tabular">{l.time}</span>
              <span className={cx('break-words', KIND_COLOR[l.kind] || KIND_COLOR.info)}>{l.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
