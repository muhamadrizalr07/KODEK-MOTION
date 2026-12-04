import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  Film,
  Grid3x3,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  TerminalSquare,
  Zap,
} from 'lucide-react';
import { useStudio } from '../store.jsx';
import { ALPHA_MODES, GRID_MODES } from '../lib/data.js';
import { buildPaint } from '../lib/source.js';
import { exportCover } from '../lib/export.js';
import PreviewCanvas from './PreviewCanvas.jsx';
import { cx, Dropdown, MenuItem, ToolButton } from './ui.jsx';

function Timeline({ canvasApi }) {
  const { config, playing, setPlaying, playhead, pushToast } = useStudio();
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const seekTo = useCallback(
    (clientX) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      canvasApi.current?.seek(ratio * config.duration);
    },
    [canvasApi, config.duration],
  );

  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => seekTo(e.clientX);
    const up = () => setDragging(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [dragging, seekTo]);

  const progress = Math.min(100, (playhead / Math.max(0.001, config.duration)) * 100);

  return (
    <div className="flex items-center gap-3 px-0.5 shrink-0">
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? 'Pause' : 'Play'}
        className="grid place-items-center w-9 h-9 rounded-full bg-ink text-white hover:bg-black transition-colors shrink-0"
      >
        {playing ? (
          <Pause className="w-3.5 h-3.5" strokeWidth={2.4} fill="currentColor" />
        ) : (
          <Play className="w-3.5 h-3.5 ml-0.5" strokeWidth={2.4} fill="currentColor" />
        )}
      </button>

      <button
        type="button"
        title="Ulangi dari Awal"
        onClick={() => {
          canvasApi.current?.seek(0);
          setPlaying(true);
          pushToast({ title: 'RESTART', message: 'Preview diulang dari frame 0.', tone: 'info' });
        }}
        className="btn btn-ghost !w-9 !px-0 shrink-0"
        aria-label="Restart"
      >
        <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
      </button>

      <span className="font-mono text-[10.5px] tabular text-ink-soft shrink-0">
        <span className="text-ink">{playhead.toFixed(2)}s</span>
        <span className="text-ink-faint"> / {config.duration}s</span>
      </span>

      <div
        ref={trackRef}
        onPointerDown={(e) => {
          setDragging(true);
          seekTo(e.clientX);
        }}
        className="group relative flex-1 h-6 flex items-center cursor-pointer"
      >
        <div className="relative w-full h-[3px] rounded-full bg-line overflow-visible">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-accent"
            style={{ width: `${progress}%` }}
          />
          <div
            className={cx(
              'absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-accent ring-2 ring-surface',
              'transition-opacity',
              dragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
            )}
            style={{ left: `${progress}%` }}
          />
        </div>
      </div>

      <span className="font-mono text-[10px] text-ink-faint tabular shrink-0 w-9 text-right">
        {Math.round(progress)}%
      </span>
    </div>
  );
}

export default function ViewportPanel() {
  const {
    config,
    setConfig,
    dims,
    openModal,
    setTerminalOpen,
    pushToast,
    premium,
    code,
    svgCode,
    mode,
    addLog,
    setPlaying,
  } = useStudio();

  const canvasApi = useRef(null);
  const panelRef = useRef(null);
  const [coverBusy, setCoverBusy] = useState(false);

  const alphaMode = ALPHA_MODES.find((m) => m.value === config.alpha) || ALPHA_MODES[0];
  const gridMode = GRID_MODES.find((g) => g.value === config.grid);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const next = config.grid ? null : 'thirds';
        setConfig({ grid: next });
        pushToast({
          title: 'GRID',
          message: next ? `Grid aktif — ${GRID_MODES[0].label}` : 'Grid dimatikan',
          tone: 'info',
        });
      }
      if (e.code === 'Space' && !e.target.matches('input,textarea')) {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [config.grid, setConfig, pushToast, setPlaying]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await panelRef.current?.requestFullscreen();
      else await document.exitFullscreen();
    } catch (e) {
      pushToast({ title: 'FULLSCREEN', message: `Gagal mode layar penuh: ${e.message}`, tone: 'error' });
    }
  };

  const grabCover = async () => {
    if (coverBusy) return;
    setCoverBusy(true);
    try {
      const paint = buildPaint({ mode, code, svgCode, dims, config });
      await exportCover({ paint, width: dims.width, height: dims.height, time: config.coverTime });
      pushToast({
        title: 'COVER TERSIMPAN',
        message: `Frame ${config.coverTime.toFixed(1)}s (${dims.width}×${dims.height}) diunduh sebagai JPG.`,
        tone: 'success',
      });
      addLog(`🖼️ Cover frame ${config.coverTime.toFixed(1)}s diunduh.`, 'success');
    } catch (e) {
      pushToast({
        title: 'COVER GAGAL',
        message:
          e.code === 'EMPTY' || e.code === 'NO_DRAW'
            ? 'Kode animasi masih kosong. Tempel kode draw() atau klik Contoh di terminal.'
            : `Gagal mengunduh cover: ${e.message}`,
        tone: 'error',
      });
    } finally {
      setCoverBusy(false);
    }
  };

  return (
    <section
      ref={panelRef}
      className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-surface m-3 mb-0 lg:min-h-0 min-h-[400px] flex-1"
    >
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-line">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap">Live viewport</h2>
          <span className="font-mono text-[10px] text-ink-faint tabular whitespace-nowrap">
            {dims.width}×{dims.height} · {config.fps} fps
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Dropdown
            width="w-56"
            align="right"
            trigger={({ toggle }) => (
              <button
                type="button"
                onClick={toggle}
                title="Latar belakang preview"
                className="btn btn-ghost"
              >
                <span
                  className={cx(
                    'w-2.5 h-2.5 rounded-full border',
                    alphaMode.value === 'alpha' ? 'border-line-strong checkerboard' : 'border-transparent',
                  )}
                  style={{ background: alphaMode.color || undefined }}
                />
                {alphaMode.value === 'alpha' ? 'Alpha' : alphaMode.label}
                <ChevronDown className="w-3 h-3 text-ink-faint" strokeWidth={2.4} />
              </button>
            )}
          >
            {({ close }) => (
              <div className="space-y-0.5">
                <p className="px-2 pb-1 pt-0.5 label">Latar preview</p>
                {ALPHA_MODES.map((m) => (
                  <MenuItem
                    key={m.value}
                    active={config.alpha === m.value}
                    hint={m.hint}
                    onClick={() => {
                      setConfig({ alpha: m.value });
                      close();
                      if (m.value === 'alpha') {
                        pushToast({
                          title: 'ALPHA',
                          message: premium
                            ? 'Mode alpha transparan aktif — latar catur ditampilkan.'
                            : 'Preview alpha aktif. Format MOV memerlukan Premium.',
                          tone: 'info',
                        });
                      }
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cx('w-3 h-3 rounded-[3px] border border-line', m.value === 'alpha' && 'checkerboard')}
                        style={{ background: m.color || undefined }}
                      />
                      {m.label}
                    </span>
                  </MenuItem>
                ))}
              </div>
            )}
          </Dropdown>

          <span className="w-px h-4 bg-line mx-0.5" />

          <ToolButton onClick={() => openModal({ type: 'guides' })} title="Panduan ekspor MOV Alpha">
            <Film className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span className="hidden xl:inline">Panduan MOV</span>
          </ToolButton>

          <div className="flex items-center">
            <Dropdown
              width="w-52"
              align="right"
              trigger={({ toggle }) => (
                <button
                  type="button"
                  onClick={toggle}
                  title="Grid overlay komposisi (shortcut: G)"
                  className={cx('btn btn-ghost', config.grid && 'text-ink')}
                >
                  <Grid3x3 className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span className="hidden xl:inline">Grid</span>
                </button>
              )}
            >
              {({ close }) => (
                <div className="space-y-0.5">
                  <p className="px-2 pb-1 pt-0.5 label">Jenis grid</p>
                  {GRID_MODES.map((g) => (
                    <MenuItem
                      key={g.value}
                      active={config.grid === g.value}
                      onClick={() => {
                        setConfig({ grid: g.value });
                        close();
                        pushToast({ title: 'GRID', message: `Aktif — ${g.label}`, tone: 'info' });
                      }}
                    >
                      {g.label}
                    </MenuItem>
                  ))}
                  <div className="border-t border-line mt-1 pt-1">
                    <MenuItem
                      onClick={() => {
                        setConfig({ grid: null });
                        close();
                      }}
                    >
                      Nonaktifkan
                    </MenuItem>
                  </div>
                </div>
              )}
            </Dropdown>
            <button
              type="button"
              title="Grid cepat"
              onClick={() => setConfig({ grid: config.grid ? null : 'thirds' })}
              className="grid place-items-center w-7 h-8 -ml-1 text-ink-faint hover:text-ink transition"
            >
              <ChevronDown className="w-3 h-3" strokeWidth={2.4} />
            </button>
          </div>

          <ToolButton
            onClick={() => {
              const next = !config.previewOptimal;
              setConfig({ previewOptimal: next });
              pushToast({
                title: 'PREVIEW',
                message: next ? 'Mode hemat GPU (export tetap full res).' : 'Mode full res native.',
                tone: 'info',
              });
            }}
            title="Resolusi preview vs export"
            active={config.previewOptimal}
          >
            <Zap className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span className="hidden xl:inline">{config.previewOptimal ? 'Hemat' : 'Full res'}</span>
            <span className="xl:hidden">{config.previewOptimal ? 'Eco' : 'Full'}</span>
          </ToolButton>

          <ToolButton onClick={() => setTerminalOpen((v) => !v)} title="Buka terminal editor">
            <TerminalSquare className="w-3.5 h-3.5" strokeWidth={1.8} />
          </ToolButton>

          <ToolButton onClick={grabCover} title={`Unduh cover ${config.coverTime.toFixed(1)}s`} disabled={coverBusy}>
            <Camera className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span className="font-mono text-[10px] tabular">{config.coverTime.toFixed(1)}s</span>
          </ToolButton>

          <button
            type="button"
            onClick={() => canvasApi.current?.seek(0)}
            className="btn btn-ghost hidden sm:inline-flex"
            title="Reset frame"
          >
            Reset
          </button>

          <ToolButton onClick={toggleFullscreen} title="Fullscreen">
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.8} />
          </ToolButton>
        </div>
      </div>

      {/* stage + timeline */}
      <div className="flex-1 flex flex-col min-h-0 p-3 gap-2.5">
        <PreviewCanvas ref={canvasApi} />
        <Timeline canvasApi={canvasApi} />
      </div>
    </section>
  );
}
