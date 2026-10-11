// =============================================================================
// Vitals Graphics — Thermometer / Blood-Pressure Cuff / ECG+Respiration.
// Each is a self-contained GSAP timeline authored over 0..1 and simply
// scrubbed with timeline.progress(p) by the SceneManager — fully scrub-safe.
// =============================================================================

import { svg, group } from '../engine/svgHelpers.js';

/**
 * Analytic length of a simple "M x,y L x,y L x,y ..." polyline path.
 * Avoids calling the DOM's getTotalLength() (which throws if the element
 * has not yet been attached to a rendered document), keeping graphic
 * builders safe to construct before they are appended to the layer.
 */
function polylineLength(d) {
  const pts = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  let len = 0;
  for (let i = 2; i < pts.length; i += 2) {
    const dx = pts[i] - pts[i - 2];
    const dy = pts[i + 1] - pts[i - 1];
    len += Math.hypot(dx, dy);
  }
  return len;
}

export function createThermometer(gsap) {
  const root = group({ transform: 'translate(760,430)' }, [
    svg('rect', { x: -10, y: -90, width: 20, height: 110, rx: 10, fill: '#fff', stroke: '#B9C4CB', 'stroke-width': 3 }),
    svg('circle', { cx: 0, cy: 24, r: 20, fill: '#fff', stroke: '#B9C4CB', 'stroke-width': 3 }),
    svg('rect', { class: 'mercury', x: -5, y: -10, width: 10, height: 30, fill: '#E24B41' }),
    svg('circle', { class: 'mercury-bulb', cx: 0, cy: 24, r: 13, fill: '#E24B41' }),
    svg('text', { x: 36, y: 10, 'font-size': 30, 'font-weight': 800, fill: '#0E2230', class: 'reading', text: '--' }),
    svg('text', { x: 36, y: 34, 'font-size': 13, fill: '#5A7384', text: '°C' }),
  ]);
  const mercury = root.querySelector('.mercury');
  const reading = root.querySelector('.reading');

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0, y: 20 })
    .to(root, { opacity: 1, y: 0, duration: 0.18 }, 0)
    .fromTo(mercury, { attr: { height: 4, y: 16 } }, { attr: { height: 30, y: -10 }, duration: 0.45, ease: 'power1.out' }, 0.1)
    .call(() => reading.textContent = '37.8', [], 0.55)
    .to(root, { opacity: 1 }, 0.9)
    .to(root, { opacity: 0, duration: 0.1 }, 0.98);
  return { root, timeline: tl };
}

export function createBpCuff(gsap) {
  const root = group({ transform: 'translate(900,470)' }, [
    svg('ellipse', { class: 'arm', cx: 0, cy: 0, rx: 22, ry: 60, fill: '#EFC9A6' }),
    svg('rect', { class: 'cuff', x: -30, y: -34, width: 60, height: 50, rx: 14, fill: '#0B6FA8', opacity: 0.92 }),
    svg('rect', { x: -8, y: 24, width: 16, height: 46, fill: '#C7CED2' }),
    svg('circle', { cx: 0, cy: 76, r: 20, fill: '#17344A' }),
    svg('text', { class: 'bp-reading', x: 40, y: -6, 'font-size': 26, 'font-weight': 800, fill: '#0E2230', text: '--/--' }),
  ]);
  const cuff = root.querySelector('.cuff');
  const reading = root.querySelector('.bp-reading');
  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.15 }, 0)
    .to(cuff, { attr: { width: 74, x: -37 }, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.1)
    .call(() => reading.textContent = '118/76', [], 0.72)
    .to(root, { opacity: 0, duration: 0.1 }, 0.98);
  return { root, timeline: tl };
}

export function createEcgPulse(gsap) {
  const w = 300, h = 70;
  const beatPath = 'M0,35 L40,35 L52,8 L64,62 L76,20 L88,35 L120,35 L132,15 L144,55 L156,35 L300,35';
  const root = group({ transform: 'translate(1030,560)' }, [
    svg('rect', { x: -10, y: -10, width: w + 20, height: h + 20, rx: 10, fill: '#0B2334' }),
    svg('path', { class: 'ecg-line', d: beatPath, fill: 'none', stroke: '#4FE3C1', 'stroke-width': 3 }),
    svg('text', { class: 'hr-reading', x: 0, y: -18, 'font-size': 20, 'font-weight': 800, fill: '#9FE8FF', text: 'HR --' }),
    svg('text', { x: 230, y: -18, 'font-size': 16, 'font-weight': 700, fill: '#9FE8FF', class: 'rr-reading', text: 'RR --' }),
  ]);
  const line = root.querySelector('.ecg-line');
  const hr = root.querySelector('.hr-reading');
  const rr = root.querySelector('.rr-reading');
  const len = polylineLength(beatPath);
  line.style.strokeDasharray = `${len}`;
  line.style.strokeDashoffset = `${len}`;

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.1 }, 0)
    .call(() => hr.textContent = 'HR 92', [], 0.05)
    .to(line, { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, 0.1)
    .call(() => rr.textContent = 'RR 20', [], 0.75)
    .to(root, { opacity: 0, duration: 0.1 }, 0.98);
  return { root, timeline: tl };
}
