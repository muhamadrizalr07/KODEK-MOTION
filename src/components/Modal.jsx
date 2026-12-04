import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cx } from './ui.jsx';

export default function Modal({ children, onClose, maxWidth = 'max-w-xl', className, hideClose = false, padded = true }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-[3px]" onClick={onClose} />
      <div
        className={cx(
          'relative w-full bg-surface border border-line rounded-[22px] animate-riseIn',
          'shadow-[0_40px_100px_-40px_rgba(20,20,15,0.55)] max-h-[92vh] overflow-y-auto custom-scrollbar',
          maxWidth,
          padded && 'p-5 sm:p-6',
          className,
        )}
      >
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 grid place-items-center w-8 h-8 rounded-full border border-line bg-surface text-ink-faint hover:text-ink hover:border-line-strong transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
