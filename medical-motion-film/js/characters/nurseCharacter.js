// =============================================================================
// Nurse Character — "Karim" — vector rig built as nested SVG groups so that
// individual limbs / face parts can be independently animated with GSAP.
// Friendly, calm, Scrubs + ID badge + stethoscope + tablet.
// =============================================================================

import { svg, group } from '../engine/svgHelpers.js';

export class NurseCharacter {
  constructor(gsap) {
    this.gsap = gsap;
    this.root = this._build();
    this._idle();
  }

  _build() {
    const root = group({ class: 'char-nurse', transform: 'translate(1040,370)' });

    this.legs = group({}, [
      svg('rect', { class: 'scrub-bottom', x: -34, y: 150, width: 24, height: 90, rx: 10 }),
      svg('rect', { class: 'scrub-bottom', x: 10, y: 150, width: 24, height: 90, rx: 10 }),
      svg('ellipse', { class: 'shoe', cx: -22, cy: 246, rx: 20, ry: 10 }),
      svg('ellipse', { class: 'shoe', cx: 22, cy: 246, rx: 20, ry: 10 }),
    ]);

    this.body = group({ class: 'gsap-origin-chest' }, [
      svg('path', { class: 'scrub-top', d: 'M -52,70 C -56,40 -40,10 0,8 C 40,10 56,40 52,70 L 46,158 L -46,158 Z' }),
      svg('rect', { class: 'badge', x: 14, y: 88, width: 20, height: 26, rx: 3 }),
      svg('circle', { class: 'badge', cx: 24, cy: 96, r: 5 }),
      svg('path', { class: 'stethoscope', d: 'M -20,30 C -26,55 -26,70 -14,78 C -2,86 10,80 10,66' }),
      svg('circle', { fill: '#2B2B2B', cx: -14, cy: 78, r: 6 }),
    ]);

    this.armLeft = group({ class: 'gsap-origin-head', transform: 'translate(-48,30)' }, [
      svg('path', { class: 'scrub-top', d: 'M 0,0 C -22,10 -30,40 -22,74 L -4,70 C -10,46 -4,24 10,10 Z' }),
      svg('circle', { class: 'skin', cx: -20, cy: 76, r: 13 }),
    ]);

    this.armRight = group({ class: 'gsap-origin-head', transform: 'translate(48,30)' }, [
      svg('path', { class: 'scrub-top', d: 'M 0,0 C 22,10 30,38 24,66 L 6,64 C 10,42 4,22 -8,10 Z' }),
      svg('circle', { class: 'skin', cx: 24, cy: 70, r: 13 }),
      // small tablet held in hand
      svg('rect', { x: 14, y: 56, width: 26, height: 34, rx: 4, fill: '#F5F7F8', stroke: '#B9C4CB', 'stroke-width': 2 }),
      svg('rect', { x: 18, y: 61, width: 18, height: 10, rx: 2, fill: '#CFF3F6' }),
    ]);

    this.head = group({ class: 'gsap-origin-head', transform: 'translate(0,-6)' }, [
      svg('path', { class: 'hair', d: 'M -34,-10 C -38,-40 -10,-58 0,-58 C 10,-58 38,-40 34,-10 C 34,-28 20,-36 0,-36 C -20,-36 -34,-28 -34,-10 Z' }),
      svg('circle', { class: 'skin', cx: 0, cy: -16, r: 34 }),
      group({ class: 'eye', transform: 'translate(-12,-18)' }, [svg('ellipse', { rx: 4.2, ry: 5.2, fill: '#1C1C1E' })]),
      group({ class: 'eye', transform: 'translate(12,-18)' }, [svg('ellipse', { rx: 4.2, ry: 5.2, fill: '#1C1C1E' })]),
      svg('path', { class: 'eye-lid', d: 'M -18,-18 Q -12,-18 -6,-18', fill: 'none', stroke: '#E7B38A', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }),
      svg('path', { class: 'eye-lid', d: 'M 6,-18 Q 12,-18 18,-18', fill: 'none', stroke: '#E7B38A', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }),
      svg('path', { class: 'mouth', d: 'M -10,2 Q 0,10 10,2', fill: 'none', stroke: '#8A4B3B', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    ]);
    this.eyeLids = this.head.querySelectorAll('.eye-lid');
    this.mouth = this.head.querySelector('.mouth');

    root.append(this.legs, this.armLeft, this.body, this.armRight, this.head);
    return root;
  }

  _idle() {
    const { gsap } = this;
    // Breathing
    gsap.to(this.body, { scaleY: 1.025, scaleX: 1.01, duration: 2.1, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%' });
    // Weight shift
    gsap.to(this.root, { x: '+=4', duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    // Head micro movement
    gsap.to(this.head, { rotate: 2.5, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    // Blink
    const blink = () => {
      gsap.to(this.eyeLids, {
        opacity: 1, duration: 0.07, yoyo: true, repeat: 1,
        onComplete: () => gsap.delayedCall(2 + Math.random() * 3, blink),
      });
    };
    gsap.delayedCall(1.5, blink);
  }

  /** Discrete gesture dispatch driven by a keyword classified from the line's action id. */
  gesture(kind, localProgress) {
    const { gsap } = this;
    if (this._last === kind) return;
    this._last = kind;
    gsap.killTweensOf(this.armRight);
    gsap.killTweensOf(this.head);
    switch (kind) {
      case 'handwash':
        gsap.fromTo(this.armRight, { rotate: 0 }, { rotate: -18, duration: 0.5, yoyo: true, repeat: 5, ease: 'sine.inOut', transformOrigin: '0% 0%' });
        break;
      case 'measure':
        gsap.fromTo(this.armRight, { rotate: 0 }, { rotate: -28, duration: 0.6, ease: 'power1.inOut' });
        break;
      case 'examine':
        gsap.to(this.root, { rotate: 6, duration: 0.8, ease: 'power1.inOut', transformOrigin: '50% 100%' });
        break;
      case 'present':
        gsap.fromTo(this.armRight, { rotate: 0 }, { rotate: -16, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '0% 0%' });
        break;
      case 'teach':
        gsap.to(this.armLeft, { rotate: -22, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '0% 0%' });
        break;
      case 'wave':
        gsap.fromTo(this.armRight, { rotate: 0 }, { rotate: -40, duration: 0.35, yoyo: true, repeat: 5, ease: 'sine.inOut', transformOrigin: '0% 0%' });
        break;
      case 'nod':
        gsap.fromTo(this.head, { rotate: 0 }, { rotate: 8, duration: 0.3, yoyo: true, repeat: 3, ease: 'power1.inOut' });
        break;
      default:
        gsap.fromTo(this.armLeft, { rotate: 0 }, { rotate: -10, duration: 0.7, yoyo: true, repeat: 1, ease: 'sine.inOut', transformOrigin: '0% 0%' });
    }
  }
}
