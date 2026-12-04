import { useState } from 'react';
import { ChevronDown, Lock as LockIcon, Plus, Minus, Sparkles } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import {
  BITRATES,
  DURATIONS,
  FREE_MAX_DURATION,
  GRAIN_NOTES,
  GRAIN_VALUES,
  PRESETS,
  RATIOS,
  RESOLUTIONS,
  ZOOMS,
} from '../../lib/data.js';
import { cx, Dropdown, MenuItem, SectionLabel } from '../ui.jsx';

function FieldButton({ children, onClick, muted }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'field flex items-center justify-between gap-2 text-left',
        muted ? 'text-ink-faint' : 'text-ink',
      )}
    >
      <span className="truncate text-[12px] font-medium">{children}</span>
      <ChevronDown className="w-3.5 h-3.5 shrink-0 text-ink-faint" strokeWidth={2} />
    </button>
  );
}

export default function ConfigPanel() {
  const { config, setConfig, premium, pushToast, dims } = useStudio();
  const [showMinimal, setShowMinimal] = useState(false);

  const grainNote = GRAIN_NOTES[config.grain] || GRAIN_NOTES[3];

  const applyPreset = (preset) => {
    if (preset.premium && !premium) {
      pushToast({
        title: 'PREMIUM',
        message: 'Resolusi 4K khusus lisensi premium (free maksimal 2K).',
        tone: 'premium',
      });
      return;
    }
    setConfig({ resolution: preset.resolution, bitrate: preset.bitrate });
  };

  return (
    <div className="space-y-5">
      {/* hero stats */}
      <div className="grid grid-cols-2 gap-4 pb-5 border-b border-line">
        <div>
          <p className="label mb-1.5">Resolusi</p>
          <p className="font-mono text-[15px] leading-none font-medium tabular tracking-[-0.02em]">
            {dims.width}×{dims.height}
          </p>
        </div>
        <div>
          <p className="label mb-1.5">Durasi</p>
          <p className="font-mono text-[15px] leading-none font-medium tabular tracking-[-0.02em]">
            {config.duration}s
            <span className="text-ink-faint text-[11px] ml-1.5">{config.duration * config.fps}f</span>
          </p>
        </div>
      </div>

      {/* presets */}
      <div>
        <SectionLabel right={<span className="normal-case tracking-normal">Auto bitrate</span>}>Preset</SectionLabel>
        <div className="grid grid-cols-4 gap-1.5">
          {PRESETS.map((p) => {
            const active = config.resolution === p.resolution;
            const locked = p.premium && !premium;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={cx(
                  'rounded-[10px] border px-1.5 py-2 text-center transition-all',
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                )}
              >
                <span className="flex items-center justify-center gap-0.5 text-[10px] font-semibold whitespace-nowrap">
                  {p.label.replace(' UHD', '').replace(' QHD', '')}
                  {locked && <LockIcon className="w-2.5 h-2.5 opacity-60" strokeWidth={2.4} />}
                </span>
                <span className={cx('block text-[8px] font-mono mt-0.5 whitespace-nowrap', active ? 'text-white/60' : 'text-ink-faint')}>
                  {p.bitrate} Mbps
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ratio + resolution */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <SectionLabel>Rasio</SectionLabel>
          <div className="seg w-full">
            {RATIOS.map((r) => (
              <button
                key={r}
                type="button"
                data-active={config.ratio === r}
                onClick={() => setConfig({ ratio: r })}
                className="seg-item flex-1 px-0"
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div>
          <SectionLabel right="Free: 2K">Resolusi</SectionLabel>
          <div className="seg w-full">
            {Object.entries(RESOLUTIONS).map(([key, res]) => {
              const locked = key === '4K' && !premium;
              return (
                <button
                  key={key}
                  type="button"
                  data-active={config.resolution === key}
                  onClick={() => {
                    if (locked) {
                      pushToast({
                        title: 'PREMIUM',
                        message: 'Resolusi 4K khusus lisensi premium (free maksimal 2K).',
                        tone: 'premium',
                      });
                      return;
                    }
                    setConfig({ resolution: key });
                  }}
                  className={cx('seg-item flex-1 px-0', locked && 'opacity-40')}
                  title={locked ? 'Premium' : ''}
                >
                  {res.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* fps + duration */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <SectionLabel>Frame rate</SectionLabel>
          <div className="seg w-full">
            {[24, 30, 60].map((f) => (
              <button
                key={f}
                type="button"
                data-active={config.fps === f}
                onClick={() => setConfig({ fps: f })}
                className="seg-item flex-1 px-0"
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div>
          <SectionLabel>Durasi</SectionLabel>
          <Dropdown
            width="w-40"
            trigger={({ toggle }) => <FieldButton onClick={toggle}>{config.duration} detik</FieldButton>}
          >
            {({ close }) => (
              <div className="max-h-56 overflow-y-auto custom-scrollbar space-y-0.5">
                {DURATIONS.map((d) => {
                  const locked = d > FREE_MAX_DURATION && !premium;
                  return (
                    <MenuItem
                      key={d}
                      active={config.duration === d}
                      onClick={() => {
                        if (locked) {
                          pushToast({
                            title: 'PREMIUM',
                            message: 'Durasi di atas 15 detik memerlukan lisensi premium.',
                            tone: 'premium',
                          });
                          close();
                          return;
                        }
                        setConfig({ duration: d });
                        close();
                      }}
                    >
                      <span className="flex items-center gap-1.5">
                        {d} detik
                        {locked && <LockIcon className="w-2.5 h-2.5 text-ink-faint" strokeWidth={2.4} />}
                      </span>
                    </MenuItem>
                  );
                })}
              </div>
            )}
          </Dropdown>
        </div>
      </div>

      {/* bitrate */}
      <div>
        <SectionLabel right={`${config.bitrate} Mbps`}>Bitrate</SectionLabel>
        <div className="grid grid-cols-4 gap-1.5">
          {BITRATES.map((b) => (
            <button
              key={b.value}
              type="button"
              onClick={() => setConfig({ bitrate: b.value })}
              className={cx(
                'h-8 rounded-[9px] border text-[10px] font-medium transition-all',
                config.bitrate === b.value
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
              )}
            >
              {b.value}M
            </button>
          ))}
        </div>
      </div>

      {/* grain */}
      <div>
        <SectionLabel right={`${config.grain}%`}>Film grain</SectionLabel>
        <Dropdown
          width="w-56"
          trigger={({ toggle }) => <FieldButton onClick={toggle}>{grainNote.title}</FieldButton>}
        >
          {({ close }) => (
            <div className="space-y-0.5">
              {GRAIN_VALUES.map((g) => (
                <MenuItem
                  key={g}
                  active={config.grain === g}
                  onClick={() => {
                    setConfig({ grain: g });
                    close();
                  }}
                >
                  {GRAIN_NOTES[g].title}
                </MenuItem>
              ))}
            </div>
          )}
        </Dropdown>
        <p className="mt-2 text-[10.5px] leading-relaxed text-ink-faint">{grainNote.note}</p>
      </div>

      {/* minimal size */}
      <div className="rounded-xl border border-line">
        <button
          type="button"
          onClick={() => setShowMinimal((v) => !v)}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left"
        >
          <span className="text-[11.5px] font-medium">Output minimal size</span>
          {showMinimal ? (
            <Minus className="w-3.5 h-3.5 text-ink-faint" strokeWidth={2} />
          ) : (
            <Plus className="w-3.5 h-3.5 text-ink-faint" strokeWidth={2} />
          )}
        </button>
        {showMinimal && (
          <div className="px-3 pb-3 space-y-2">
            <p className="text-[10.5px] leading-relaxed text-ink-faint">
              Menambah byte kosong di akhir file — tidak menaikkan kualitas. Kualitas ditentukan bitrate.
            </p>
            <button
              type="button"
              onClick={() => {
                if (config.format === 'mov') {
                  pushToast({
                    title: 'KHUSUS MP4',
                    message: 'Target minimal size hanya berlaku untuk format MP4.',
                    tone: 'warn',
                  });
                  return;
                }
                const next = !config.minimalSize;
                setConfig({ minimalSize: next });
                pushToast({
                  title: next ? 'AKTIF' : 'NONAKTIF',
                  message: next ? 'Target minimal size dinyalakan.' : 'Target minimal size dimatikan.',
                  tone: 'info',
                });
              }}
              className={cx('btn w-full', config.minimalSize ? 'btn-ink' : 'btn-line')}
            >
              {config.minimalSize ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>
        )}
      </div>

      {/* zoom + format */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <SectionLabel right={`${config.zoom.toFixed(2)}×`}>Zoom</SectionLabel>
          <Dropdown
            width="w-44"
            align="left"
            trigger={({ toggle }) => (
              <FieldButton onClick={toggle}>{ZOOMS.find((z) => z.value === config.zoom)?.label || '1.00x'}</FieldButton>
            )}
          >
            {({ close }) => (
              <div className="space-y-0.5">
                {ZOOMS.map((z) => (
                  <MenuItem
                    key={z.value}
                    active={config.zoom === z.value}
                    onClick={() => {
                      setConfig({ zoom: z.value });
                      close();
                    }}
                  >
                    {z.label}
                  </MenuItem>
                ))}
              </div>
            )}
          </Dropdown>
        </div>

        <div>
          <SectionLabel>Format</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'mp4', label: 'MP4', hint: 'Universal' },
              { id: 'mov', label: 'MOV', hint: 'Alpha' },
            ].map((f) => {
              const locked = f.id === 'mov' && !premium;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      pushToast({
                        title: 'PREMIUM',
                        message: 'Format MOV alpha 32-bit memerlukan lisensi premium.',
                        tone: 'premium',
                      });
                      return;
                    }
                    setConfig({ format: f.id });
                  }}
                  className={cx(
                    'h-10 rounded-[9px] border px-2 text-left transition-all flex flex-col justify-center',
                    config.format === f.id
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-surface text-ink-soft hover:border-line-strong',
                  )}
                >
                  <span className="text-[11px] font-semibold leading-none">{f.label}</span>
                  <span
                    className={cx(
                      'text-[8px] font-mono uppercase tracking-[0.08em] leading-none mt-1',
                      config.format === f.id ? 'text-white/50' : 'text-ink-faint',
                    )}
                  >
                    {locked ? 'lock' : f.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-ink-faint pt-1">
        <Sparkles className="w-3 h-3 mt-0.5 shrink-0" strokeWidth={1.8} />
        Latar solid/gradasi → MP4. Kode transparan (clearRect) → MOV alpha.
      </p>
    </div>
  );
}
