/**
 * characters/patient.js
 * ------------------------------------------------------------------
 * Mona — the patient. Lying in bed post-appendectomy. Her facial
 * expression and posture change live with the dialogue: neutral →
 * tired → pain (wince) → relief → calm, plus the sit/stand/walk
 * sequence for the ambulation scene.
 */

/* global gsap */
import { el, group, breathingLoop, blinkLoop } from './base.js';

const PATIENT_PALETTE = {
  gown: '#f3eef0',
  gownShade: '#e3d8dc',
  skin: '#f0c4a4',
  skinShade: '#dba982',
  hair: '#3a2a22',
  blanket: '#cfe8ee',
};

export function createPatient() {
  const root = group({ id: 'char-patient', transform: 'translate(0,0)' });

  const bedBase = group({ class: 'patient-bed' });
  bedBase.appendChild(el('rect', { x: -140, y: 60, width: 280, height: 18, rx: 6, fill: '#d7dee2' }));
  bedBase.appendChild(el('rect', { x: -130, y: 75, width: 10, height: 30, fill: '#b9c3c8' }));
  bedBase.appendChild(el('rect', { x: 120, y: 75, width: 10, height: 30, fill: '#b9c3c8' }));
  root.appendChild(bedBase);

  const body = group({ class: 'patient-body' });
  body.appendChild(el('path', { d: 'M -100 40 Q -40 20 40 24 Q 90 26 110 44 L 110 58 Q 0 70 -100 58 Z', fill: PATIENT_PALETTE.blanket }));

  const torso = group({ class: 'patient-torso' });
  torso.appendChild(el('path', { d: 'M -70 10 Q -20 -6 40 2 Q 60 6 58 30 L -64 30 Z', fill: PATIENT_PALETTE.gown }));
  torso.appendChild(el('circle', { cx: -4, cy: 14, r: 5, fill: '#e7cfd6' }));
  body.appendChild(torso);

  const armPatient = group({ class: 'patient-arm', transform: 'translate(18,8)' });
  armPatient.appendChild(el('path', { d: 'M 0 0 Q 26 6 30 24', fill: 'none', stroke: PATIENT_PALETTE.gown, 'stroke-width': 16, 'stroke-linecap': 'round' }));
  armPatient.appendChild(el('circle', { cx: 30, cy: 26, r: 7.5, fill: PATIENT_PALETTE.skin }));
  body.appendChild(armPatient);

  root.appendChild(body);

  const head = group({ class: 'patient-head', transform: 'translate(-56,-4)' });
  head.appendChild(el('ellipse', { cx: 0, cy: 0, rx: 27, ry: 25, fill: PATIENT_PALETTE.skin }));
  head.appendChild(el('path', { d: 'M -27 -4 Q -30 -30 0 -30 Q 28 -28 25 2 Q 16 -14 0 -14 Q -16 -14 -27 -4 Z', fill: PATIENT_PALETTE.hair }));

  const eyes = group({ class: 'patient-eyes' });
  eyes.appendChild(el('circle', { cx: -9, cy: 2, r: 3.2, fill: '#2b2320' }));
  eyes.appendChild(el('circle', { cx: 9, cy: 2, r: 3.2, fill: '#2b2320' }));
  head.appendChild(eyes);

  const eyelids = group({ class: 'patient-eyelids' });
  eyelids.appendChild(el('rect', { x: -13, y: -2, width: 8, height: 6, fill: PATIENT_PALETTE.skin }));
  eyelids.appendChild(el('rect', { x: 5, y: -2, width: 8, height: 6, fill: PATIENT_PALETTE.skin }));
  head.appendChild(eyelids);

  const brows = group({ class: 'patient-brows' });
  const browL = el('path', { d: 'M -14 -6 Q -9 -9 -4 -6', fill: 'none', stroke: PATIENT_PALETTE.hair, 'stroke-width': 2, 'stroke-linecap': 'round' });
  const browR = el('path', { d: 'M 4 -6 Q 9 -9 14 -6', fill: 'none', stroke: PATIENT_PALETTE.hair, 'stroke-width': 2, 'stroke-linecap': 'round' });
  brows.appendChild(browL); brows.appendChild(browR);
  head.appendChild(brows);

  const mouth = el('path', { class: 'patient-mouth', d: 'M -8 14 Q 0 16 8 14', fill: 'none', stroke: PATIENT_PALETTE.skinShade, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  head.appendChild(mouth);

  root.appendChild(head);

  breathingLoop(torso, { rate: 4.6, amount: 0.014 });
  blinkLoop(eyelids);

  const expressionShapes = {
    neutral: { mouth: 'M -8 14 Q 0 16 8 14', brow: 0, headTilt: 0 },
    'neutral-speak': { mouth: 'M -8 13 Q 0 19 8 13', brow: 0, headTilt: 1 },
    'warm-smile': { mouth: 'M -9 13 Q 0 22 9 13', brow: -1, headTilt: 2 },
    attentive: { mouth: 'M -7 14 Q 0 16 7 14', brow: 1, headTilt: 0 },
    tired: { mouth: 'M -8 16 Q 0 14 8 16', brow: 2, headTilt: 4 },
    'mild-pain': { mouth: 'M -8 17 Q 0 12 8 17', brow: 6, headTilt: -2 },
    'describe-pain': { mouth: 'M -9 18 Q 0 11 9 18', brow: 7, headTilt: -2 },
    'wince-move': { mouth: 'M -9 19 Q 0 10 9 19', brow: 9, headTilt: -4 },
    thinking: { mouth: 'M -6 15 Q 0 15 6 15', brow: 3, headTilt: 3 },
    'moderate-pain': { mouth: 'M -8 18 Q 0 11 8 18', brow: 8, headTilt: -3 },
    relief: { mouth: 'M -8 13 Q 0 19 8 13', brow: -1, headTilt: 1 },
    curious: { mouth: 'M -6 15 Q 0 16 6 15', brow: 2, headTilt: 2 },
    recall: { mouth: 'M -7 15 Q 0 15 7 15', brow: 2, headTilt: -1 },
    relax: { mouth: 'M -8 14 Q 0 17 8 14', brow: -1, headTilt: 0 },
    calm: { mouth: 'M -8 14 Q 0 17 8 14', brow: 0, headTilt: 0 },
    worried: { mouth: 'M -8 17 Q 0 13 8 17', brow: 7, headTilt: -2 },
    determined: { mouth: 'M -7 15 Q 0 16 7 15', brow: 4, headTilt: 0 },
    'focused-breathing': { mouth: 'M -6 15 Q 0 20 6 15', brow: 1, headTilt: 1 },
    trying: { mouth: 'M -6 15 Q 0 15 6 15', brow: 3, headTilt: 1 },
    reassured: { mouth: 'M -8 13 Q 0 19 8 13', brow: -1, headTilt: 1 },
    grateful: { mouth: 'M -9 13 Q 0 21 9 13', brow: -1, headTilt: 2 },
    'grateful-relieved': { mouth: 'M -9 13 Q 0 22 9 13', brow: -2, headTilt: 2 },
    content: { mouth: 'M -8 13 Q 0 19 8 13', brow: -1, headTilt: 1 },
  };

  function expression(name = 'neutral') {
    const cfg = expressionShapes[name] || expressionShapes.neutral;
    const tl = gsap.timeline();
    tl.to(mouth, { attr: { d: cfg.mouth }, duration: 0.45, ease: 'power2.out' }, 0);
    tl.to(browL, { y: cfg.brow, duration: 0.45, ease: 'power2.out' }, 0);
    tl.to(browR, { y: cfg.brow, duration: 0.45, ease: 'power2.out' }, 0);
    tl.to(head, { rotation: cfg.headTilt, duration: 0.5, ease: 'power2.out', transformOrigin: '50% 100%' }, 0);
    return tl;
  }

  const positions = {
    'bed-resting': { x: 0, y: 0, headY: 0 },
    'settle-back': { x: 0, y: 2, headY: 1 },
    'shift-position': { x: 6, y: 0, headY: 0 },
    'reveal-wound': { x: 0, y: 0, headY: 0 },
    'hug-pillow': { x: 0, y: 0, headY: 0 },
    'hold-pillow': { x: 0, y: 0, headY: 0 },
    'sit-stand-walk': { x: 40, y: -30, headY: -30 },
  };

  function moveToPosition(name) {
    const p = positions[name] || positions['bed-resting'];
    return gsap.to(root, { x: p.x, y: p.y, duration: 1.1, ease: 'power2.inOut' });
  }

  return {
    root, head, torso, mouth, brows, eyes, eyelids, armPatient, expression, moveToPosition,
  };
}
