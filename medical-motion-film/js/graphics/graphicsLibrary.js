// =============================================================================
// Graphics Manager — single dispatcher for every "procedure becomes a motion
// graphic" moment. Lazily builds each graphic once, then drives it purely by
// progress (0..1) so timeline scrubbing is always frame-accurate.
// =============================================================================

import { createThermometer, createBpCuff, createEcgPulse } from './vitalsGraphics.js';
import { createWoundCrossSection, createDrainBulb } from './woundGraphics.js';
import { createLungsBreathing, createLungsAlveoliExpand, createWalkingSequence } from './breathingWalking.js';
import { createGenericGraphic, GRAPHIC_DEFS } from './iconLibrary.js';

// Keys that are rendered inside the HUD layer (medication cards) rather than
// as world-space motion graphics — the GraphicsManager ignores them.
export const HUD_OWNED_KEYS = new Set([
  'medCardCeftriaxone', 'medCardMetronidazole', 'medCardParacetamol', 'medCardPantoprazole', 'bacteriaReduceAnim',
]);

const CUSTOM_BUILDERS = {
  thermometer: createThermometer,
  bpCuff: createBpCuff,
  ecgPulse: createEcgPulse,
  woundCrossSection: createWoundCrossSection,
  drainBulb: createDrainBulb,
  lungsBreathing: createLungsBreathing,
  lungsAlveoliExpand: createLungsAlveoliExpand,
  walkingSequence: createWalkingSequence,
};

export class GraphicsManager {
  constructor(layerEl, gsap) {
    this.layerEl = layerEl;
    this.gsap = gsap;
    this.cache = new Map();
    this.activeKeys = new Set();
  }

  _ensure(key) {
    if (this.cache.has(key)) return this.cache.get(key);
    let built = null;
    if (CUSTOM_BUILDERS[key]) built = CUSTOM_BUILDERS[key](this.gsap);
    else if (GRAPHIC_DEFS[key]) built = createGenericGraphic(key, this.gsap);
    if (!built) return null;
    this.layerEl.appendChild(built.root);
    this.cache.set(key, built);
    return built;
  }

  /** keys: array of graphic keys that should be active THIS frame, with a
   * shared localProgress 0..1 representing position within the owning line. */
  setActive(keys, localProgress) {
    const want = new Set(keys.filter(k => !HUD_OWNED_KEYS.has(k)));
    for (const k of want) {
      const g = this._ensure(k);
      if (g) g.timeline.progress(Math.min(0.999, Math.max(0, localProgress)));
    }
    // Hide anything that was active before but isn't anymore.
    for (const k of this.activeKeys) {
      if (!want.has(k) && this.cache.has(k)) {
        this.cache.get(k).root.style.opacity = '0';
      }
    }
    this.activeKeys = want;
  }
}
