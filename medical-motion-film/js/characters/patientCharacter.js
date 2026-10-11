// =============================================================================
// Patient Character — "Mona" — reclined vector rig. Facial expression blends
// continuously with the current pain level (0-10) driven by the director,
// and eases toward "resting" as care measures (pillow splint, analgesia,
// deep breathing) are explained.
// =============================================================================

import { svg, group, lerp, clamp } from '../engine/svgHelpers.js';

export class PatientCharacter {
  constructor(gsap) {
    this.gsap = gsap;
    this.root = this._build();
    this._idle();
  }

  _build() {
    const root = group({ class: 'char-patient', transform: 'translate(520,470)' });

    this.bed = group({}, [
      svg('rect', { class: 'bed-frame', x: -170, y: 90, width: 420, height: 46, rx: 8 }),
      svg('path', { class: 'bed-rail', d: 'M -170,70 L -170,20 M 250,70 L 250,20' }),
    ]);

    this.blanket = svg('path', {
      class: 'blanket',
      d: 'M -150,20 C -40,0 140,0 210,24 C 232,32 230,70 210,80 C 120,96 -60,96 -150,80 C -168,76 -168,28 -150,20 Z',
    });

    this.pillow = svg('ellipse', { class: 'pillow', cx: -140, cy: -6, rx: 60, ry: 30 });

    this.torso = group({ class: 'gsap-origin-chest' }, [
      svg('path', { class: 'gown', d: 'M -100,-10 C -40,-26 40,-26 96,-6 L 96,40 C 30,56 -50,56 -100,40 Z' }),
    ]);

    this.armNear = group({ class: 'gsap-origin-head', transform: 'translate(40,14)' }, [
      svg('path', { class: 'gown', d: 'M 0,0 C 30,2 54,14 62,34 L 46,44 C 36,28 18,18 -2,16 Z' }),
      svg('circle', { class: 'skin', cx: 58, cy: 42, r: 12 }),
    ]);

    this.head = group({ class: 'gsap-origin-head', transform: 'translate(-118,-10)' }, [
      svg('path', { class: 'hair', d: 'M -32,6 C -40,-26 -14,-46 2,-44 C 24,-42 38,-20 32,8 C 30,-10 14,-22 0,-22 C -14,-22 -28,-8 -32,6 Z' }),
      svg('ellipse', { class: 'skin', cx: 0, cy: 6, rx: 30, ry: 28 }),
      group({ class: 'brow brow-l', transform: 'translate(-11,-9)' }, [svg('path', { d: 'M -7,0 Q 0,-2 7,0', fill: 'none', stroke: '#3B2A1E', 'stroke-width': 3, 'stroke-linecap': 'round' })]),
      group({ class: 'brow brow-r', transform: 'translate(11,-9)' }, [svg('path', { d: 'M -7,0 Q 0,-2 7,0', fill: 'none', stroke: '#3B2A1E', 'stroke-width': 3, 'stroke-linecap': 'round' })]),
      group({ class: 'eye', transform: 'translate(-11,0)' }, [svg('ellipse', { rx: 3.6, ry: 4.4, fill: '#1C1C1E' })]),
      group({ class: 'eye', transform: 'translate(11,0)' }, [svg('ellipse', { rx: 3.6, ry: 4.4, fill: '#1C1C1E' })]),
      svg('path', { class: 'eye-lid', d: 'M -16,0 Q -11,0 -6,0', fill: 'none', stroke: '#EFC9A6', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }),
      svg('path', { class: 'eye-lid', d: 'M 6,0 Q 11,0 16,0', fill: 'none', stroke: '#EFC9A6', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }),
      svg('path', { class: 'mouth', d: 'M -9,16 Q 0,20 9,16', fill: 'none', stroke: '#9C5B4A', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    ]);
    this.eyeLids = this.head.querySelectorAll('.eye-lid');
    this.mouth = this.head.querySelector('.mouth');
    this.brows = this.head.querySelectorAll('.brow');

    root.append(this.bed, this.pillow, this.torso, this.armNear, this.blanket, this.head);
    return root;
  }

  _idle() {
    const { gsap } = this;
    gsap.to(this.torso, { scaleY: 1.035, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '0% 100%' });
    gsap.to(this.head, { rotate: 1.6, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const blink = () => {
      gsap.to(this.eyeLids, {
        opacity: 1, duration: 0.07, yoyo: true, repeat: 1,
        onComplete: () => gsap.delayedCall(2.4 + Math.random() * 3, blink),
      });
    };
    gsap.delayedCall(1, blink);
  }

  /** painLevel: 0..10 continuous value — morphs brows/mouth into a pained grimace. */
  setPain(painLevel) {
    const p = clamp(painLevel / 10);
    this.gsap.to(this.brows, { rotate: (i) => (i === 0 ? -1 : 1) * lerp(0, 16, p), y: lerp(0, -3, p), duration: 0.6, overwrite: 'auto' });
    this.gsap.to(this.mouth, { attr: { d: `M -9,${16 - lerp(0, 6, p)} Q 0,${20 - lerp(0, 16, p)} 9,${16 - lerp(0, 6, p)}` }, duration: 0.6, overwrite: 'auto' });
  }

  gesture(kind) {
    const { gsap } = this;
    if (this._last === kind) return;
    this._last = kind;
    gsap.killTweensOf(this.armNear);
    switch (kind) {
      case 'point-abdomen':
        gsap.fromTo(this.armNear, { rotate: 0 }, { rotate: -30, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut', transformOrigin: '0% 0%' });
        break;
      case 'nod':
        gsap.fromTo(this.head, { rotate: 0 }, { rotate: 6, duration: 0.3, yoyo: true, repeat: 3, ease: 'power1.inOut' });
        break;
      case 'splint':
        gsap.to(this.armNear, { rotate: -46, duration: 0.5, ease: 'power1.out' });
        break;
      case 'breathe-deep':
        gsap.to(this.torso, { scaleY: 1.08, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: 1, transformOrigin: '0% 100%' });
        break;
      default:
        break;
    }
  }
}
