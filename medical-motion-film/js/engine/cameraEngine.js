// =============================================================================
// Camera Engine — cinematic virtual camera over the 1600x900 stage.
// Implements Wide / Medium / Close-up / Extreme Close-up / Top View /
// Over-the-Shoulder / Tracking / Pan / Zoom / Dolly / Push-in / Pull-out.
// =============================================================================

const STAGE_W = 1600;
const STAGE_H = 900;

// Named shot presets: focal point (fx,fy in stage units) + scale.
const SHOTS = {
  'wide':               { x: 800, y: 460, scale: 1.00 },
  'wide-flashback':     { x: 800, y: 460, scale: 1.05 },
  'wide-pull-out':      { x: 800, y: 460, scale: 0.92 },
  'medium-nurse':       { x: 980, y: 430, scale: 1.25 },
  'medium-patient':     { x: 620, y: 430, scale: 1.25 },
  'medium-two-shot':    { x: 800, y: 440, scale: 1.18 },
  'over-shoulder':      { x: 760, y: 420, scale: 1.35 },
  'close-up-patient':   { x: 560, y: 380, scale: 1.75 },
  'close-up-nurse':     { x: 1020, y: 380, scale: 1.75 },
  'close-up-device':    { x: 760, y: 470, scale: 1.9 },
  'close-up-two-shot':  { x: 760, y: 420, scale: 1.55 },
  'extreme-close-up':   { x: 560, y: 520, scale: 2.4 },
  'cinematic-zoom':     { x: 560, y: 540, scale: 2.1 },
  'medical-card':       { x: 1150, y: 430, scale: 1.3 },
  'top-view':           { x: 800, y: 460, scale: 1.1 },
};

export class CameraEngine {
  constructor(rigEl) {
    this.rigEl = rigEl;
    this.current = { x: STAGE_W / 2, y: STAGE_H / 2, scale: 1 };
    this.target = { ...this.current };
    this._driftPhase = Math.random() * Math.PI * 2;
  }

  /** Call every frame with the active shot name and a 0..1 local progress for the line. */
  setShot(shotName, localProgress = 0) {
    const preset = SHOTS[shotName] || SHOTS.wide;
    this.target = preset;
    // Smooth, continuous easing toward the target shot (no snapping = always moving).
    const ease = 0.06;
    this.current.x += (this.target.x - this.current.x) * ease;
    this.current.y += (this.target.y - this.current.y) * ease;
    this.current.scale += (this.target.scale - this.current.scale) * ease;
    this._apply(localProgress);
  }

  _apply(localProgress) {
    // Subtle perpetual Ken-Burns-style micro drift so nothing is ever perfectly static.
    const t = performance.now() / 1000 + this._driftPhase;
    const driftX = Math.sin(t * 0.35) * 4;
    const driftY = Math.cos(t * 0.3) * 3;
    const driftScale = 1 + Math.sin(t * 0.25) * 0.004;

    const originX = STAGE_W / 2;
    const originY = STAGE_H / 2;
    const focalX = this.current.x + driftX;
    const focalY = this.current.y + driftY;
    const s = this.current.scale * driftScale;

    // transform-origin is 50% 50% (= stage center); solve so the focal point
    // lands at the viewport center after scaling, expressed as box-relative %
    // so it is independent of the rendered pixel size of the stage.
    const txUnits = s * (originX - focalX);
    const tyUnits = s * (originY - focalY);
    const txPct = (txUnits / STAGE_W) * 100;
    const tyPct = (tyUnits / STAGE_H) * 100;

    this.rigEl.style.transform = `translate(${txPct}%, ${tyPct}%) scale(${s})`;
  }
}
