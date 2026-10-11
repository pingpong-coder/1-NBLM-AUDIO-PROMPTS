/**
 * characters/base.js
 * ------------------------------------------------------------------
 * Shared helpers for building clean, flat, professional vector
 * characters (Osmosis / Lecturio style) with fully rigged parts so
 * GSAP can animate eyes, head, hands and chest independently.
 */

/* global gsap */

export const NS = 'http://www.w3.org/2000/svg';

export function el(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

export function group(attrs = {}) { return el('g', attrs); }

/** Idle breathing loop applied to the chest/torso part of any character. */
export function breathingLoop(target, { rate = 3.6, amount = 0.015 } = {}) {
  return gsap.to(target, {
    duration: rate / 2,
    scaleY: 1 + amount,
    scaleX: 1 - amount * 0.4,
    transformOrigin: '50% 100%',
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}

/** Natural, irregular eye-blink loop. */
export function blinkLoop(eyelids) {
  function cycle() {
    const delay = 2.4 + Math.random() * 2.6;
    gsap.to(eyelids, {
      scaleY: 0.05,
      duration: 0.08,
      transformOrigin: '50% 50%',
      delay,
      yoyo: true,
      repeat: 1,
      repeatDelay: 0.05,
      onComplete: cycle,
    });
  }
  cycle();
}

/** Small continuous head sway so the character never looks frozen. */
export function headSway(head) {
  return gsap.to(head, {
    duration: 4.5,
    rotation: 1.6,
    transformOrigin: '50% 100%',
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}

/** Weight shift for standing/sitting characters. */
export function weightShift(torso) {
  return gsap.to(torso, {
    duration: 6,
    x: '+=3',
    rotation: 0.6,
    transformOrigin: '50% 100%',
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}
