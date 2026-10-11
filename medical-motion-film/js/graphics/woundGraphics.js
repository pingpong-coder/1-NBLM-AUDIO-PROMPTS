// =============================================================================
// Wound Graphics — three-layer cinematic cross-section + closed surgical
// drain (JP bulb) with fluid-level readout.
// =============================================================================

import { svg, group } from '../engine/svgHelpers.js';

export function createWoundCrossSection(gsap) {
  const root = group({ transform: 'translate(560,560) scale(1.1)' }, [
    // Layer 1 — skin
    svg('path', { class: 'layer-skin', d: 'M -140,-60 Q 0,-100 140,-60 L 140,-20 Q 0,-45 -140,-20 Z', fill: '#EFC9A6' }),
    // Layer 2 — subcutaneous with redness halo
    svg('ellipse', { class: 'layer-redness', cx: 0, cy: -10, rx: 150, ry: 46, fill: '#E7786B', opacity: 0 }),
    svg('path', { class: 'layer-subq', d: 'M -140,-20 Q 0,-45 140,-20 L 140,24 Q 0,2 -140,24 Z', fill: '#F4AE92' }),
    // Layer 3 — wound bed with sutures
    svg('ellipse', { class: 'wound-bed', cx: 0, cy: 6, rx: 86, ry: 20, fill: '#E8859A' }),
    group({ class: 'sutures' }, [0, 1, 2, 3, 4].map(i =>
      svg('line', { x1: -64 + i * 32, y1: -10, x2: -64 + i * 32, y2: 22, stroke: '#7A3B33', 'stroke-width': 3 })
    )),
    svg('circle', { class: 'exudate', cx: 40, cy: 14, r: 7, fill: '#F6E7D8', stroke: '#D8C3A3', 'stroke-width': 1.5, opacity: 0 }),
    svg('text', { x: -150, y: -80, 'font-size': 16, 'font-weight': 800, fill: '#0B6FA8', text: 'الجلد' }),
    svg('text', { class: 'label-subq', x: -150, y: 0, 'font-size': 16, 'font-weight': 800, fill: '#0B6FA8', text: 'تحت الجلد', opacity: 0 }),
    svg('text', { class: 'label-bed', x: -40, y: 50, 'font-size': 16, 'font-weight': 800, fill: '#0B6FA8', text: 'أرضية الجرح', opacity: 0 }),
  ]);

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0, scale: 0.85 })
    .to(root, { opacity: 1, scale: 1.1, duration: 0.25, ease: 'power2.out' }, 0)
    .to(root.querySelector('.label-subq'), { opacity: 1, duration: 0.1 }, 0.3)
    .to(root.querySelector('.label-bed'), { opacity: 1, duration: 0.1 }, 0.45)
    .to(root.querySelector('.layer-redness'), { opacity: 0.45, duration: 0.25 }, 0.55)
    .to(root.querySelector('.exudate'), { opacity: 1, duration: 0.2 }, 0.7)
    .to(root, { opacity: 0, duration: 0.15 }, 0.95);
  return { root, timeline: tl };
}

export function createDrainBulb(gsap) {
  const root = group({ transform: 'translate(760,660)' }, [
    svg('path', { d: 'M -40,-40 C -20,-10 20,-10 40,-40', fill: 'none', stroke: '#C7CED2', 'stroke-width': 6 }),
    svg('ellipse', { cx: 0, cy: 10, rx: 46, ry: 54, fill: '#F6F1E6', stroke: '#C7CED2', 'stroke-width': 3 }),
    svg('ellipse', { class: 'fluid', cx: 0, cy: 34, rx: 36, ry: 10, fill: '#D98D7B' }),
    svg('text', { class: 'ml-reading', x: 56, y: 14, 'font-size': 20, 'font-weight': 800, fill: '#0E2230', text: '0 مل' }),
  ]);
  const fluid = root.querySelector('.fluid');
  const reading = root.querySelector('.ml-reading');
  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.15 }, 0)
    .to(fluid, { attr: { ry: 30, cy: 20 }, duration: 0.5, ease: 'power1.out' }, 0.15)
    .call(() => reading.textContent = '40 مل', [], 0.55)
    .to(root, { opacity: 0, duration: 0.15 }, 0.95);
  return { root, timeline: tl };
}
