import { useEffect, useRef, useState } from 'react';

export const cx = (...parts) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------ */
/* Segmented control                                                   */
/* ------------------------------------------------------------------ */
export function Segmented({ options, value, onChange, className, size }) {
  return (
    <div className={cx('seg', className)}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            data-active={active}
            onClick={() => !opt.disabled && onChange(opt.value)}
            title={opt.title || ''}
            className={cx('seg-item', size === 'sm' && 'h-[22px] px-2 text-[10px]')}
            style={opt.disabled ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dropdown                                                            */
/* ------------------------------------------------------------------ */
export function Dropdown({ trigger, children, align = 'right', width = 'w-56', className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={cx('relative', className)} ref={ref}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div
          className={cx(
            'absolute top-full mt-1.5 z-50 rounded-xl border border-line bg-surface p-1 animate-riseIn',
            'shadow-[0_16px_40px_-16px_rgba(20,20,15,0.28)]',
            align === 'right' ? 'right-0' : 'left-0',
            width,
          )}
        >
          {children({ close: () => setOpen(false) })}
        </div>
      )}
    </div>
  );
}

export function MenuItem({ children, onClick, active, hint, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11.5px] text-left transition-colors',
        active ? 'bg-accent-soft text-accent-ink font-semibold' : 'text-ink-soft hover:bg-ink/[0.05] hover:text-ink',
        className,
      )}
    >
      <span className="truncate">{children}</span>
      {hint && <span className="text-[9.5px] font-mono text-ink-faint shrink-0">{hint}</span>}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */
export function ToolButton({ children, onClick, tone = 'ghost', title, className, active, disabled }) {
  const tones = {
    ghost: 'btn-ghost',
    line: 'btn-line',
    ink: 'btn-ink',
    accent: 'btn-accent',
  };
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cx('btn', tones[tone], active && 'bg-ink/[0.06] text-ink', className)}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Small bits                                                          */
/* ------------------------------------------------------------------ */
export function SectionLabel({ children, right, className }) {
  return (
    <div className={cx('flex items-center justify-between mb-2', className)}>
      <span className="label">{children}</span>
      {right && <span className="text-[10px] font-mono text-ink-faint tabular">{right}</span>}
    </div>
  );
}

export function Card({ children, className }) {
  return <div className={cx('rounded-xl border border-line bg-surface', className)}>{children}</div>;
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="w-full flex items-center justify-between gap-3 text-left">
      <span>
        <span className="block text-[12px] font-medium text-ink">{label}</span>
        {hint && <span className="block text-[11px] text-ink-faint mt-0.5 leading-snug">{hint}</span>}
      </span>
      <span
        className={cx(
          'shrink-0 w-9 rounded-full transition-colors relative',
          checked ? 'bg-ink' : 'bg-line-strong',
        )}
        style={{ height: 20 }}
      >
        <span
          className={cx(
            'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200',
            checked ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  );
}

export function ProgressBar({ value, tone = 'accent', className }) {
  const tones = {
    accent: 'bg-accent',
    ink: 'bg-ink',
  };
  return (
    <div className={cx('w-full h-[3px] rounded-full bg-line overflow-hidden', className)}>
      <div
        className={cx('h-full rounded-full transition-[width] duration-150', tones[tone])}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
