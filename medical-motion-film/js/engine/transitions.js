// =============================================================================
// Transitions — scene-change motion transitions (never a plain cross-fade):
// diagonal mask reveal, medical-HUD sweep, slide wipe, zoom match-cut flash.
// =============================================================================

import { svg } from './svgHelpers.js';

const STYLES = ['mask-reveal', 'medical-hud', 'slide', 'zoom-match-cut'];

export class TransitionFX {
  constructor(layerEl, gsap) {
    this.layerEl = layerEl;
    this.gsap = gsap;
    this._i = 0;
  }

  play(kind) {
    const style = STYLES.includes(kind) ? kind : STYLES[this._i++ % STYLES.length];
    const { gsap } = this;

    if (style === 'mask-reveal') {
      const c = svg('circle', { cx: 800, cy: 450, r: 0, fill: '#0B6FA8', opacity: 0.0 });
      this.layerEl.appendChild(c);
      gsap.fromTo(c, { attr: { r: 0 }, opacity: 0.55 }, {
        attr: { r: 1400 }, opacity: 0, duration: 0.6, ease: 'power2.out',
        onComplete: () => c.remove(),
      });
    } else if (style === 'slide') {
      const r = svg('rect', { x: -1600, y: 0, width: 1600, height: 900, fill: '#EEF2F5' });
      this.layerEl.appendChild(r);
      gsap.fromTo(r, { x: -1600 }, { x: 1600, duration: 0.5, ease: 'power3.inOut', onComplete: () => r.remove() });
    } else if (style === 'zoom-match-cut') {
      const c = svg('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#0E2230', opacity: 0 });
      this.layerEl.appendChild(c);
      gsap.fromTo(c, { opacity: 0, attr: { width: 1600, height: 900, x: 0, y: 0 } }, {
        opacity: 0.4, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.inOut', onComplete: () => c.remove(),
      });
    } else { // medical-hud
      const r = svg('rect', { x: 0, y: 440, width: 1600, height: 0, fill: '#15A678', opacity: 0.35 });
      this.layerEl.appendChild(r);
      gsap.fromTo(r, { attr: { height: 0, y: 450 } }, {
        attr: { height: 900, y: 0 }, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1, onComplete: () => r.remove(),
      });
    }
  }
}
