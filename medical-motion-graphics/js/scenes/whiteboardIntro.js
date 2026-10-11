/**
 * scenes/whiteboardIntro.js
 * ------------------------------------------------------------------
 * Stage 1 of the film (0s → WHITEBOARD_DURATION):
 *   Ivory medical paper background → realistic hand holding a black
 *   pen → draws the hospital room progressively via real SVG path
 *   animation (nothing appears before it is drawn) → cinematic
 *   "liquid / mask reveal" transformation into the premium vector
 *   motion-graphics scene → hand disappears → characters start moving.
 */

/* global gsap */
import { el, group } from '../characters/base.js';
import { drawSequence, prepareForDraw } from '../engine/svgDrawEngine.js';

function buildHand() {
  const hand = group({ id: 'drawing-hand' });
  hand.appendChild(el('path', {
    d: 'M -6 0 L 70 -34 L 76 -24 L 10 10 Z', fill: '#2b2320',
  }));
  hand.appendChild(el('ellipse', { cx: -14, cy: 4, rx: 22, ry: 15, fill: '#e8b48c' }));
  hand.appendChild(el('circle', { cx: 78, cy: -28, r: 3, fill: '#1d2b33' }));
  gsap.set(hand, { x: 60, y: 760, opacity: 0 });
  return hand;
}

export function playWhiteboardIntro({ stage, environment, onComplete }) {
  const tl = gsap.timeline({ onComplete });
  const hand = buildHand();
  stage.appendChild(hand);

  const paths = Array.from(environment.whiteboardLayer.querySelectorAll('path'));
  paths.forEach((p) => prepareForDraw(p));

  tl.to(hand, { opacity: 1, duration: 0.2 });
  drawSequence(paths, { stagger: 0.25, perPathDuration: 0.9, hand, timeline: tl });
  tl.to(hand, { opacity: 0, duration: 0.3 });

  // Cinematic transformation: whiteboard ink → premium motion graphics.
  tl.to(environment.whiteboardLayer, { opacity: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.1');
  tl.fromTo(environment.premiumLayer, { opacity: 0, scale: 1.04 }, {
    opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out', transformOrigin: '50% 50%',
  }, '<');
  // Mask reveal ring to sell the "liquid transition" feel.
  const reveal = el('circle', {
    cx: 800, cy: 450, r: 0, fill: 'none', stroke: '#2ea7b0', 'stroke-width': 3, opacity: 0.0,
  });
  stage.appendChild(reveal);
  tl.fromTo(reveal, { r: 10, opacity: 0.8 }, { r: 900, opacity: 0, duration: 1.1, ease: 'power3.out' }, '<');
  tl.call(() => reveal.remove());

  return tl;
}
