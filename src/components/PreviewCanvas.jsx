import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { compileDraw, paintFrame } from '../lib/engine.js';
import { useStudio } from '../store.jsx';
import { GRID_MODES, ALPHA_MODES } from '../lib/data.js';
import { cx } from './ui.jsx';

function useFitSize(ref, aspect, zoom) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const availW = Math.max(0, rect.width * 0.92);
      const availH = Math.max(0, rect.height * 0.9);
      if (!availW || !availH) return;
      let w = availW;
      let h = w / aspect;
      if (h > availH) {
        h = availH;
        w = h * aspect;
      }
      setSize({ width: Math.round(w * zoom), height: Math.round(h * zoom) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, aspect, zoom]);
  return size;
}

const PreviewCanvas = forwardRef(function PreviewCanvas(props, ref) {
  const { config, dims, code, svgCode, mode, playing, setPlayhead, playhead } = useStudio();
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const svgRef = useRef(null);
  const drawRef = useRef(null);
  const svgDrawRef = useRef(null);
  const timeRef = useRef(0);
  const seekRef = useRef(null);
  const lastPaint = useRef(0);

  const aspect = dims.width / dims.height;
  const size = useFitSize(stageRef, aspect, config.zoom);

  const internal = (() => {
    const cap = config.previewOptimal ? 1280 : 2400;
    const scale = Math.min(1, cap / Math.max(dims.width, dims.height));
    return { width: Math.round(dims.width * scale), height: Math.round(dims.height * scale) };
  })();

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = internal.width;
      canvasRef.current.height = internal.height;
    }
  }, [internal.width, internal.height]);

  useEffect(() => {
    if (mode === 'svg') {
      try {
        svgDrawRef.current = compileDraw(svgCode, 'svg');
      } catch {
        svgDrawRef.current = null;
      }
    } else {
      try {
        drawRef.current = compileDraw(code, 'canvas');
      } catch {
        drawRef.current = null;
      }
    }
  }, [mode, code, svgCode]);

  useEffect(() => {
    if (seekRef.current === null && Number.isFinite(playhead)) timeRef.current = playhead;
  }, [playhead]);

  useEffect(() => {
    let raf = 0;
    let mounted = true;
    let prev = performance.now();

    const loop = (now) => {
      if (!mounted) return;
      const dt = Math.min(0.12, (now - prev) / 1000);
      prev = now;

      if (seekRef.current !== null) {
        timeRef.current = seekRef.current;
        seekRef.current = null;
      } else if (playing) {
        timeRef.current = (timeRef.current + dt) % Math.max(0.1, config.duration);
      }

      if (mode === 'svg') {
        const el = svgRef.current;
        if (el) {
          if (svgDrawRef.current) {
            try {
              el.replaceChildren();
              svgDrawRef.current(
                el,
                internal.width,
                internal.height,
                Math.round(timeRef.current * config.fps),
                Math.min(1, timeRef.current / Math.max(0.001, config.duration)),
              );
            } catch {
              el.replaceChildren();
            }
          } else {
            el.replaceChildren();
          }
        }
      } else {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (ctx && canvas) {
          try {
            if (drawRef.current) {
              paintFrame(ctx, drawRef.current, timeRef.current, canvas.width, canvas.height, config.grain);
            } else {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
          } catch {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }
        }
      }

      if (now - lastPaint.current > 90) {
        lastPaint.current = now;
        setPlayhead(timeRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
    };
  }, [playing, config.duration, config.grain, config.fps, mode, internal.width, internal.height, setPlayhead]);

  const doSeek = (t) => {
    timeRef.current = t;
    seekRef.current = t;
    setPlayhead(t);
  };

  useImperativeHandle(ref, () => ({
    seek: doSeek,
    getCanvas: () => canvasRef.current,
    getSize: () => internal,
  }));

  const alphaMode = ALPHA_MODES.find((m) => m.value === config.alpha) || ALPHA_MODES[0];
  const gridMode = GRID_MODES.find((g) => g.value === config.grid);

  return (
    <div
      ref={stageRef}
      data-stage
      className="relative flex-1 min-h-[240px] sm:min-h-[300px] flex items-center justify-center overflow-hidden rounded-[12px] bg-stage"
    >
      <div
        className="relative max-h-full max-w-full flex items-center justify-center"
        style={{ width: size.width || undefined }}
      >
        <div
          className="relative overflow-hidden rounded-[3px] ring-1 ring-white/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]"
          style={{
            width: size.width || 1,
            height: size.height || 1,
            background: alphaMode.value === 'alpha' ? undefined : alphaMode.color,
          }}
        >
          {alphaMode.value === 'alpha' && <div className="absolute inset-0 checkerboard-dark" />}

          <canvas
            ref={canvasRef}
            data-preview-canvas
            className={cx('absolute inset-0 w-full h-full', mode === 'svg' && 'hidden')}
          />

          <svg
            ref={svgRef}
            data-preview-svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${internal.width} ${internal.height}`}
            preserveAspectRatio="xMidYMid meet"
            className={cx('absolute inset-0 w-full h-full', mode !== 'svg' && 'hidden')}
          />

          {config.grid && gridMode && <GridOverlay mode={gridMode.value} />}

          <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none z-10">
            <span className="flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 text-[9px] font-medium text-white/80 backdrop-blur-sm">
              <span
                className={cx(
                  'w-1.5 h-1.5 rounded-full',
                  alphaMode.value === 'alpha' ? 'bg-accent' : 'bg-white/60',
                )}
              />
              {mode === 'svg' ? 'SVG Vector' : alphaMode.value === 'alpha' ? 'Alpha Transparan' : alphaMode.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

function GridOverlay({ mode }) {
  const stroke = 'rgba(255,255,255,0.35)';
  const faint = 'rgba(255,255,255,0.16)';
  const lines = [];
  const v = (x) => (
    <line key={`v${x}`} x1={`${x}%`} y1="0%" x2={`${x}%`} y2="100%" stroke={stroke} strokeWidth="0.6" />
  );
  const h = (y) => (
    <line key={`h${y}`} x1="0%" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke={stroke} strokeWidth="0.6" />
  );

  if (mode === 'thirds') {
    lines.push(v(33.333), v(66.666), h(33.333), h(66.666));
  } else if (mode === 'golden') {
    lines.push(v(38.2), v(61.8), h(38.2), h(61.8));
  } else if (mode === 'crosshair') {
    lines.push(
      <line key="cv" x1="50%" y1="0%" x2="50%" y2="100%" stroke={stroke} strokeWidth="0.6" />,
      <line key="ch" x1="0%" y1="50%" x2="100%" y2="50%" stroke={stroke} strokeWidth="0.6" />,
      <circle key="cc" cx="50%" cy="50%" r="0.5" fill="none" stroke={stroke} strokeWidth="0.8" />,
    );
  } else if (mode === 'safe') {
    lines.push(
      <rect key="title" x="10%" y="10%" width="80%" height="80%" fill="none" stroke={stroke} strokeWidth="0.6" />,
      <rect key="action" x="5%" y="5%" width="90%" height="90%" fill="none" stroke={faint} strokeWidth="0.6" strokeDasharray="2 2" />,
    );
  } else if (mode === 'eighths') {
    for (let i = 1; i < 8; i++) {
      if (i === 4) continue;
      lines.push(v((i / 8) * 100), h((i / 8) * 100));
    }
  }

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
      {lines}
    </svg>
  );
}

export default PreviewCanvas;
