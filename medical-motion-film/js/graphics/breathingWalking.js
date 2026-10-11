// =============================================================================
// Breathing & Mobilization Graphics — Lungs inhale/hold/exhale + alveoli
// expansion, and the sit → stand → walk mobilization sequence with motion
// arrows.
// =============================================================================

import { svg, group } from '../engine/svgHelpers.js';

export function createLungsBreathing(gsap) {
  const root = group({ transform: 'translate(560,460) scale(1.05)' }, [
    svg('path', { class: 'lung lung-l', d: 'M -10,-70 C -60,-70 -80,-10 -70,40 C -64,70 -30,78 -14,58 C -6,40 -8,-10 -10,-70 Z', fill: '#E79B9B' }),
    svg('path', { class: 'lung lung-r', d: 'M 10,-70 C 60,-70 80,-10 70,40 C 64,70 30,78 14,58 C 6,40 8,-10 10,-70 Z', fill: '#E79B9B' }),
    svg('line', { x1: 0, y1: -80, x2: 0, y2: -20, stroke: '#B97C7C', 'stroke-width': 8 }),
    svg('text', { class: 'phase-label', x: 0, y: 100, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#0B6FA8', text: 'شهيق' }),
  ]);
  const lungL = root.querySelector('.lung-l');
  const lungR = root.querySelector('.lung-r');
  const label = root.querySelector('.phase-label');

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.08 }, 0)
    .call(() => label.textContent = 'شهيق عميق', [], 0.02)
    .to([lungL, lungR], { scale: 1.22, duration: 0.33, ease: 'sine.out', transformOrigin: '50% 50%' }, 0.05)
    .call(() => label.textContent = 'حبس النفس (3 ثواني)', [], 0.42)
    .to([lungL, lungR], { scale: 1.22, duration: 0.2 }, 0.42)
    .call(() => label.textContent = 'زفير بالراحة', [], 0.66)
    .to([lungL, lungR], { scale: 1, duration: 0.3, ease: 'sine.in', transformOrigin: '50% 50%' }, 0.68)
    .to(root, { opacity: 0, duration: 0.1 }, 0.97);
  return { root, timeline: tl };
}

export function createLungsAlveoliExpand(gsap) {
  const dots = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    dots.push(svg('circle', { class: 'alveolus', cx: Math.cos(angle) * 40, cy: Math.sin(angle) * 40, r: 10, fill: '#F2C6C6' }));
  }
  const root = group({ transform: 'translate(760,420)' }, [
    svg('circle', { cx: 0, cy: 0, r: 46, fill: '#FBE4E4' }),
    ...dots,
    svg('text', { y: 86, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#0B6FA8', text: 'الحويصلات الهوائية تتمدد' }),
  ]);
  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0, scale: 0.7 })
    .to(root, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.6)' }, 0)
    .to(dots, { scale: 1.5, duration: 0.5, stagger: 0.03, transformOrigin: '50% 50%', ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.3)
    .to(root, { opacity: 0, duration: 0.15 }, 0.95);
  return { root, timeline: tl };
}

export function createWalkingSequence(gsap) {
  function stickFigure(pose) {
    const g = group({ class: `pose pose-${pose}` });
    g.append(
      svg('circle', { cx: 0, cy: -58, r: 14, fill: '#2B2B2B' }),
      svg('line', { x1: 0, y1: -44, x2: 0, y2: 0, stroke: '#2B2B2B', 'stroke-width': 6 }),
    );
    if (pose === 'sit') {
      g.append(
        svg('line', { x1: 0, y1: -20, x2: 30, y2: -10, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: 0, y1: 0, x2: -22, y2: 20, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: -22, y1: 20, x2: -10, y2: 40, stroke: '#2B2B2B', 'stroke-width': 6 }),
      );
    } else if (pose === 'stand') {
      g.append(
        svg('line', { x1: 0, y1: -30, x2: 22, y2: -10, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: 0, y1: 0, x2: -12, y2: 40, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: 0, y1: 0, x2: 12, y2: 40, stroke: '#2B2B2B', 'stroke-width': 6 }),
      );
    } else {
      g.append(
        svg('line', { x1: 0, y1: -30, x2: 26, y2: -22, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: 0, y1: -20, x2: -22, y2: -6, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: 0, y1: 0, x2: 22, y2: 36, stroke: '#2B2B2B', 'stroke-width': 6 }),
        svg('line', { x1: 0, y1: 0, x2: -20, y2: 30, stroke: '#2B2B2B', 'stroke-width': 6 }),
      );
    }
    return g;
  }

  const sit = stickFigure('sit');
  const stand = stickFigure('stand');
  const walk = stickFigure('walk');
  [sit, stand, walk].forEach(g => g.style.opacity = '0');

  const arrow = svg('path', { d: 'M -60,120 L 140,120 M 110,106 L 140,120 L 110,134', fill: 'none', stroke: '#15A678', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  arrow.style.opacity = '0';

  const root = group({ transform: 'translate(500,560)' }, [sit, stand, walk, arrow,
    svg('text', { class: 'step-label', y: 160, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#0B6FA8', text: 'الجلوس' }),
  ]);
  const label = root.querySelector('.step-label');

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.05 }, 0)
    .call(() => label.textContent = 'الجلوس على طرف السرير', [], 0.0)
    .to(sit.style, { opacity: 1, duration: 0.15 }, 0.02)
    .to(sit.style, { opacity: 0, duration: 0.1 }, 0.33)
    .call(() => label.textContent = 'الوقوف', [], 0.33)
    .to(stand.style, { opacity: 1, duration: 0.15 }, 0.35)
    .to(arrow.style, { opacity: 1, duration: 0.15 }, 0.45)
    .to(stand.style, { opacity: 0, duration: 0.1 }, 0.63)
    .call(() => label.textContent = 'المشي خطوة بخطوة', [], 0.63)
    .to(walk.style, { opacity: 1, duration: 0.15 }, 0.65)
    .to(root, { x: '+=18' }, 0.7)
    .to(root, { opacity: 0, duration: 0.12 }, 0.95);
  return { root, timeline: tl };
}
