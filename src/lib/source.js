import { compileDraw, makeCanvasPainter, makeSvgPainter } from './engine.js';

/**
 * Build a frame painter for the active source mode.
 * Both painters share the signature `(ctx, t, frameIndex) => void | Promise<void>`.
 */
export function buildPaint({ mode, code, svgCode, dims, config }) {
  if (mode === 'svg') {
    const svgDraw = compileDraw(svgCode, 'svg');
    return makeSvgPainter(svgDraw, dims.width, dims.height, config.grain, config.fps, config.duration);
  }
  const drawFn = compileDraw(code);
  return makeCanvasPainter(drawFn, dims.width, dims.height, config.grain);
}

/** Human readable label for the active source. */
export function sourceLabel(mode) {
  return mode === 'svg' ? 'SVG MOTION' : 'CANVAS';
}
