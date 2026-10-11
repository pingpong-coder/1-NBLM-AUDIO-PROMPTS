// =============================================================================
// SVG helper utilities shared across the engine, characters and graphics.
// =============================================================================

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svg(tag, attrs = {}, children = []) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'text') { el.textContent = v; continue; }
    el.setAttribute(k, v);
  }
  for (const c of children) if (c) el.appendChild(c);
  return el;
}

export function group(attrs = {}, children = []) {
  return svg('g', attrs, children);
}

export function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t);
}

/** Prepares a path element for a hand-drawn "draw-on" reveal animation. */
export function prepareDrawOn(pathEl) {
  const len = pathEl.getTotalLength();
  pathEl.style.strokeDasharray = `${len}`;
  pathEl.style.strokeDashoffset = `${len}`;
  return len;
}

/** Sets draw-on progress 0..1 directly (scrub safe, no tween needed). */
export function setDrawProgress(pathEl, len, progress) {
  pathEl.style.strokeDashoffset = `${len * (1 - clamp(progress))}`;
}

/** Returns the point + tangent angle (deg) along a path at a given progress 0..1. */
export function pointOnPath(pathEl, len, progress) {
  const p = pathEl.getPointAtLength(len * clamp(progress));
  const p2 = pathEl.getPointAtLength(Math.min(len, len * clamp(progress) + 0.5));
  const angle = Math.atan2(p2.y - p.y, p2.x - p.x) * (180 / Math.PI);
  return { x: p.x, y: p.y, angle };
}

export function el(tag, attrs = {}) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  return node;
}
