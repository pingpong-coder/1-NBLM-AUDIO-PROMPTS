/**
 * characters/nurse.js
 * ------------------------------------------------------------------
 * Karim — the nurse. Friendly, calm, professional. Wears scrubs,
 * ID badge and a stethoscope, carries a tablet/patient file.
 * Built as a rigged flat-vector SVG group so every part (head, eyes,
 * arm, hand, torso) can be animated independently by GSAP.
 */

/* global gsap */
import { el, group, breathingLoop, blinkLoop, headSway } from './base.js';

const NURSE_PALETTE = {
  scrub: '#2ea7b0',
  scrubShade: '#248a92',
  skin: '#e8b48c',
  skinShade: '#d49b70',
  hair: '#2b2320',
  badge: '#ffffff',
  steth: '#3a4752',
};

export function createNurse() {
  const root = group({ id: 'char-nurse', transform: 'translate(0,0)' });

  const legs = group({ class: 'nurse-legs' });
  legs.appendChild(el('rect', { x: -34, y: 70, width: 26, height: 80, rx: 10, fill: NURSE_PALETTE.scrubShade }));
  legs.appendChild(el('rect', { x: 8, y: 70, width: 26, height: 80, rx: 10, fill: NURSE_PALETTE.scrubShade }));
  root.appendChild(legs);

  const torso = group({ class: 'nurse-torso' });
  torso.appendChild(el('path', {
    d: 'M -48 -10 Q 0 -40 48 -10 L 44 85 Q 0 100 -44 85 Z', fill: NURSE_PALETTE.scrub,
  }));
  // ID badge
  torso.appendChild(el('rect', { x: 14, y: 10, width: 16, height: 22, rx: 2, fill: NURSE_PALETTE.badge, stroke: '#cfd8dc', 'stroke-width': 1 }));
  torso.appendChild(el('circle', { cx: 22, cy: 17, r: 3, fill: '#2ea7b0' }));
  // stethoscope
  const steth = el('path', {
    d: 'M -30 -2 Q -34 20 -14 26 Q 2 30 2 14', fill: 'none', stroke: NURSE_PALETTE.steth, 'stroke-width': 4, 'stroke-linecap': 'round',
  });
  torso.appendChild(steth);
  root.appendChild(torso);

  // Arms (left = screen-left holding tablet, right = gesture arm)
  const armRight = group({ class: 'nurse-arm-right', transform: 'translate(40,10)' });
  armRight.appendChild(el('path', { d: 'M 0 0 Q 26 10 24 40', fill: 'none', stroke: NURSE_PALETTE.scrub, 'stroke-width': 18, 'stroke-linecap': 'round' }));
  armRight.appendChild(el('circle', { cx: 24, cy: 44, r: 9, fill: NURSE_PALETTE.skin }));
  root.appendChild(armRight);

  const armLeft = group({ class: 'nurse-arm-left', transform: 'translate(-40,10)' });
  armLeft.appendChild(el('path', { d: 'M 0 0 Q -22 14 -18 42', fill: 'none', stroke: NURSE_PALETTE.scrub, 'stroke-width': 18, 'stroke-linecap': 'round' }));
  armLeft.appendChild(el('circle', { cx: -18, cy: 46, r: 9, fill: NURSE_PALETTE.skin }));
  // tablet
  const tablet = el('rect', { x: -34, y: 38, width: 26, height: 34, rx: 3, fill: '#20343d', stroke: '#0f1c21', 'stroke-width': 1.5 });
  const tabletScreen = el('rect', { x: -31, y: 41, width: 20, height: 28, rx: 1, fill: '#bfe7ee' });
  armLeft.appendChild(tablet);
  armLeft.appendChild(tabletScreen);
  root.appendChild(armLeft);

  // Head
  const head = group({ class: 'nurse-head', transform: 'translate(0,-55)' });
  head.appendChild(el('circle', { cx: 0, cy: 0, r: 30, fill: NURSE_PALETTE.skin }));
  head.appendChild(el('path', { d: 'M -30 -6 Q -30 -34 0 -34 Q 30 -34 30 -6 Q 24 -16 0 -16 Q -24 -16 -30 -6 Z', fill: NURSE_PALETTE.hair }));
  // cap
  head.appendChild(el('path', { d: 'M -26 -18 Q 0 -30 26 -18', fill: 'none', stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round' }));

  const eyes = group({ class: 'nurse-eyes' });
  const eyeL = el('circle', { cx: -10, cy: 2, r: 3.4, fill: '#2b2320' });
  const eyeR = el('circle', { cx: 10, cy: 2, r: 3.4, fill: '#2b2320' });
  eyes.appendChild(eyeL); eyes.appendChild(eyeR);
  head.appendChild(eyes);

  const eyelids = group({ class: 'nurse-eyelids' });
  const lidL = el('rect', { x: -14.5, y: -2, width: 9, height: 6, fill: NURSE_PALETTE.skin });
  const lidR = el('rect', { x: 5.5, y: -2, width: 9, height: 6, fill: NURSE_PALETTE.skin });
  eyelids.appendChild(lidL); eyelids.appendChild(lidR);
  head.appendChild(eyelids);

  const mouth = el('path', { class: 'nurse-mouth', d: 'M -9 15 Q 0 21 9 15', fill: 'none', stroke: NURSE_PALETTE.skinShade, 'stroke-width': 2.4, 'stroke-linecap': 'round' });
  head.appendChild(mouth);

  root.appendChild(head);

  const parts = {
    root, head, eyes, eyelids, mouth, torso, armRight, armLeft, legs, tablet, steth,
  };

  breathingLoop(torso, { rate: 4.2, amount: 0.012 });
  blinkLoop(eyelids);
  headSway(head);

  function gesture(name) {
    const tl = gsap.timeline();
    switch (name) {
      case 'introduce':
        tl.to(armRight, { rotation: -16, duration: 0.5, transformOrigin: '0 0', ease: 'power2.out' })
          .to(armRight, { rotation: 0, duration: 0.6, ease: 'power2.inOut' });
        break;
      case 'point-wristband':
      case 'point-curtain':
      case 'point-call-bell':
        tl.to(armRight, { rotation: -34, x: 54, duration: 0.5, ease: 'power2.out' })
          .to(armRight, { rotation: 0, x: 40, duration: 0.7, ease: 'power2.inOut', delay: 0.4 });
        break;
      case 'explain-checklist':
      case 'present-scale':
      case 'present-summary':
      case 'present-goal':
      case 'present-medicine-card':
      case 'warn-list':
      case 'compare-baseline':
      case 'ask-safety':
      case 'teach-splinting':
      case 'demonstrate-breathing':
        tl.to([armRight, armLeft], {
          rotation: (i) => (i === 0 ? -20 : 14), duration: 0.6, ease: 'power2.out', transformOrigin: '0 0',
        }).to([armRight, armLeft], { rotation: 0, duration: 0.8, ease: 'power2.inOut' });
        break;
      case 'write-note':
        tl.to(armLeft, { y: -6, duration: 0.3, repeat: 5, yoyo: true, ease: 'sine.inOut' });
        break;
      case 'measure-vitals':
      case 'examine-wound':
      case 'inspect-drain':
      case 'prepare-equipment':
      case 'assist-mobilize':
        tl.to(armRight, { rotation: -28, duration: 0.5, ease: 'power2.out' })
          .to(armRight, { rotation: -10, duration: 1.0, ease: 'sine.inOut', yoyo: true, repeat: 1 });
        break;
      case 'nod':
      case 'confirm':
        tl.to(head, { y: '+=6', duration: 0.22, repeat: 3, yoyo: true, ease: 'power1.inOut' });
        break;
      case 'smile':
        tl.to(mouth, { attr: { d: 'M -10 14 Q 0 26 10 14' }, duration: 0.4, ease: 'power2.out' })
          .to(mouth, { attr: { d: 'M -9 15 Q 0 21 9 15' }, duration: 0.6, delay: 1.2 });
        break;
      case 'concerned-lean':
        tl.to(root, { x: '+=6', duration: 0.6, ease: 'power2.out' }).to(root, { x: 0, duration: 0.8, delay: 1 });
        break;
      case 'reassure':
      case 'reassure-explain':
        tl.to(armRight, { rotation: -10, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' });
        break;
      case 'wave-goodbye':
        tl.to(armRight, { rotation: -40, duration: 0.3 })
          .to(armRight, { rotation: -20, duration: 0.25, repeat: 4, yoyo: true, ease: 'sine.inOut' });
        break;
      case 'ask':
      case 'listen':
      default:
        tl.to(head, { rotation: 3, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' });
        break;
    }
    return tl;
  }

  function moveTo(x, y, duration = 1.2) {
    return gsap.to(root, { x, y, duration, ease: 'power2.inOut' });
  }

  return { ...parts, gesture, moveTo };
}
