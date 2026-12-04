import { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardPaste, Eraser, Play, Wand2, X } from 'lucide-react';
import { useStudio } from '../store.jsx';
import { beautify, compileDraw, lintCode } from '../lib/engine.js';
import { DEMO_SCENES, SVG_SCENES } from '../lib/data.js';
import { cx } from './ui.jsx';

const SIZES = [
  { id: 'SM', width: 340, textarea: 100 },
  { id: 'MD', width: 400, textarea: 132 },
  { id: 'LG', width: 480, textarea: 184 },
  { id: 'XL', width: 580, textarea: 264 },
];

export default function FloatingTerminal() {
  const {
    mode,
    code,
    setCode,
    svgCode,
    setSvgCode,
    terminalOpen,
    setTerminalOpen,
    pushToast,
    addLog,
    setPlaying,
  } = useStudio();
  const [size, setSize] = useState('MD');
  const [pos, setPos] = useState(null);
  const [dragging, setDragging] = useState(false);
  const panelRef = useRef(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  const isSvg = mode === 'svg';
  const activeCode = isSvg ? svgCode : code;
  const setActiveCode = isSvg ? setSvgCode : setCode;

  const lint = useMemo(() => lintCode(activeCode), [activeCode]);
  const cfg = SIZES.find((s) => s.id === size) || SIZES[1];

  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => {
      const p = panelRef.current;
      if (!p) return;
      setPos({
        left: Math.min(window.innerWidth - p.offsetWidth - 8, Math.max(8, e.clientX - dragOffset.current.x)),
        top: Math.min(window.innerHeight - 80, Math.max(60, e.clientY - dragOffset.current.y)),
      });
    };
    const up = () => setDragging(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    document.body.classList.add('dragging');
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.classList.remove('dragging');
    };
  }, [dragging]);

  const onHeaderDown = (e) => {
    if (e.target.closest('button')) return;
    const rect = panelRef.current.getBoundingClientRect();
    dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setPos({ left: rect.left, top: rect.top });
    setDragging(true);
  };

  if (!terminalOpen) {
    return (
      <button
        type="button"
        onClick={() => setTerminalOpen(true)}
        className="hidden lg:flex fixed bottom-5 right-5 z-40 items-center gap-2 h-10 px-4 rounded-full bg-ink text-white text-[11.5px] font-medium shadow-[0_14px_30px_-14px_rgba(20,20,15,0.8)] hover:bg-black transition-colors animate-riseIn"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
        Terminal
      </button>
    );
  }

  const style = pos ? { left: pos.left, top: pos.top, width: cfg.width } : { right: 20, top: 92, width: cfg.width };

  const applyBeautify = () => {
    try {
      setActiveCode(beautify(activeCode));
      pushToast({ title: 'FORMAT', message: 'Kode dirapikan otomatis.', tone: 'success' });
      addLog('✨ Kode dirapikan (Beautified).', 'success');
    } catch (e) {
      pushToast({ title: 'FORMAT GAGAL', message: e.message, tone: 'error' });
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) throw new Error('Clipboard kosong');
      setActiveCode(text);
      pushToast({ title: 'PASTE', message: 'Kode ditempel dari clipboard.', tone: 'success' });
      addLog('📋 Kode ditempel dari clipboard.', 'success');
    } catch (e) {
      pushToast({
        title: 'PASTE GAGAL',
        message: `Tempel manual dengan Ctrl+V. (${e.message})`,
        tone: 'error',
      });
    }
  };

  const renderPreview = () => {
    try {
      compileDraw(activeCode, isSvg ? 'svg' : 'canvas');
      pushToast({
        title: 'PREVIEW',
        message: `Kode valid — preview ${isSvg ? 'SVG' : 'canvas'} direstart.`,
        tone: 'success',
      });
      addLog(`▶️ Preview ${isSvg ? 'SVG' : 'canvas'} direstart.`, 'info');
      setPlaying(true);
    } catch (e) {
      pushToast({
        title: 'PREVIEW GAGAL',
        message:
          e.code === 'EMPTY'
            ? 'Kode masih kosong.'
            : e.code === 'NO_DRAW'
              ? 'Fungsi draw() tidak ditemukan.'
              : e.message,
        tone: 'error',
      });
    }
  };

  const loadSample = () => {
    const scenes = isSvg ? SVG_SCENES : DEMO_SCENES;
    const key = `motion-studio-clone:demo:${isSvg ? 'svg' : 'canvas'}`;
    const idx = scenes.findIndex((s) => s.id === (localStorage.getItem(key) || ''));
    const next = scenes[(idx + 1) % scenes.length];
    setActiveCode(next.code);
    localStorage.setItem(key, next.id);
    addLog(`✨ Contoh dimuat: ${next.name}`, 'info');
    pushToast({ title: 'CONTOH', message: `${next.name} dimuat.`, tone: 'info' });
  };

  const lintTone =
    lint.state === 'clean'
      ? 'text-emerald-600'
      : lint.state === 'error'
        ? 'text-accent'
        : lint.state === 'warn'
          ? 'text-amber-600'
          : 'text-ink-faint';

  return (
    <div ref={panelRef} className="fixed z-40 max-w-[calc(100vw-24px)] animate-riseIn" style={style}>
      <div className="rounded-2xl border border-line bg-surface shadow-[0_30px_70px_-30px_rgba(20,20,15,0.5)] overflow-hidden">
        {/* header / drag */}
        <div
          onPointerDown={onHeaderDown}
          className={cx(
            'flex items-center justify-between gap-2 px-3 h-10 border-b border-line select-none',
            dragging ? 'cursor-grabbing' : 'cursor-grab',
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="grid grid-cols-2 gap-[2px] w-2.5 h-2.5 shrink-0 opacity-60">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="w-[3px] h-[3px] rounded-full bg-ink" />
              ))}
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
            <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-ink-soft truncate">
              {isSvg ? 'Terminal SVG' : 'Quick paste hub'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTerminalOpen(false)}
            className="text-ink-faint hover:text-ink transition"
            aria-label="Tutup"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="p-3 space-y-2.5">
          <p className="text-[9.5px] font-mono uppercase tracking-[0.1em] text-ink-faint leading-relaxed">
            {isSvg ? 'draw(svg, width, height, frame, progress)' : 'draw(ctx, time, w, h)'}
          </p>

          <div className="relative">
            <textarea
              value={activeCode}
              onChange={(e) => setActiveCode(e.target.value)}
              spellCheck={false}
              style={{ height: cfg.textarea }}
              className="w-full rounded-xl border border-line bg-paper/70 p-2.5 text-[10.5px] leading-relaxed font-mono text-ink outline-none resize-none custom-scrollbar focus:border-ink transition-colors"
              placeholder={isSvg ? '<svg> markup…' : 'function draw(ctx, time, w, h) { … }'}
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <button type="button" onClick={applyBeautify} className="btn btn-line !h-6 !px-2 !text-[9.5px]">
                Format
              </button>
              <button type="button" onClick={pasteFromClipboard} className="btn btn-line !h-6 !px-2 !text-[9.5px]">
                <ClipboardPaste className="w-2.5 h-2.5" strokeWidth={2} />
                Paste
              </button>
            </div>
          </div>

          <div className="flex items-start justify-between gap-2">
            <span className="label shrink-0 mt-0.5">Lint</span>
            <span className={cx('text-[10px] font-mono leading-relaxed text-right break-words', lintTone)}>
              {lint.message}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-2.5">
            <div className="flex items-center gap-2">
              <span className="label">Panel</span>
              <div className="seg !p-[2px]">
                {SIZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-active={size === s.id}
                    onClick={() => setSize(s.id)}
                    className="seg-item !h-[20px] !px-1.5 !text-[9px]"
                  >
                    {s.id}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={loadSample}
                className="text-[9.5px] font-medium text-ink-faint hover:text-ink underline underline-offset-2 decoration-line-strong transition-colors"
              >
                Contoh
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveCode('');
                addLog('🧹 Editor dikosongkan.', 'warn');
                pushToast({ title: 'CLEAR', message: 'Editor dikosongkan.', tone: 'warn' });
              }}
              className="btn btn-ghost !h-8 hover:!text-accent"
              title="Kosongkan"
            >
              <Eraser className="w-3 h-3" strokeWidth={1.8} />
            </button>
            <button type="button" onClick={applyBeautify} className="btn btn-line !h-8 flex-1">
              <Wand2 className="w-3 h-3" strokeWidth={1.8} />
              Beautify
            </button>
            <button type="button" onClick={renderPreview} className="btn btn-ink !h-8 flex-1">
              <Play className="w-3 h-3" strokeWidth={2.4} fill="currentColor" />
              Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
