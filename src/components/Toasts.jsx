import { X } from 'lucide-react';
import { useStudio } from '../store.jsx';
import { cx } from './ui.jsx';

const ACCENTS = {
  info: 'border-l-ink',
  premium: 'border-l-accent',
  success: 'border-l-emerald-500',
  warn: 'border-l-amber-500',
  error: 'border-l-red-500',
};

export default function Toasts() {
  const { toasts, dismissToast } = useStudio();
  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 w-[300px] max-w-[calc(100vw-24px)] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cx(
            'pointer-events-auto relative rounded-xl border border-line border-l-2 bg-surface px-3.5 py-3 pr-8',
            'shadow-[0_18px_40px_-18px_rgba(20,20,15,0.35)] animate-toastIn',
            ACCENTS[t.tone] || ACCENTS.info,
          )}
        >
          <p className="label !text-ink leading-snug">{t.title}</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">{t.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="absolute top-2.5 right-2.5 text-ink-faint hover:text-ink transition"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      ))}
    </div>
  );
}
