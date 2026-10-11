/**
 * cameraController.js
 * ------------------------------------------------------------------
 * Gives the whole film a cinematic camera instead of a static frame.
 * Operates purely by transforming a single <g id="camera-layer"> that
 * wraps the entire stage, so every scene, character and HUD panel
 * pans/zooms together like a real camera move.
 *
 * Shot presets map directly to the vocabulary requested by the brief:
 * wide / medium / close-up / extreme-close-up / top-view /
 * over-the-shoulder / tracking / pan / zoom / dolly / push-in / pull-out.
 */

/* global gsap */

const VIEWBOX = { w: 1600, h: 900 };

// Each preset describes a target viewBox-relative transform (scale + focal point).
const SHOTS = {
  wide: { scale: 1.0, x: 0, y: 0 },
  medium: { scale: 1.25, x: 0, y: 10 },
  'close-up': { scale: 1.65, x: 0, y: 30 },
  'extreme-close-up': { scale: 2.2, x: 0, y: 60 },
  'top-view': { scale: 1.3, x: 0, y: -20, skewHint: true },
  'over-the-shoulder': { scale: 1.5, x: -120, y: 20 },
};

export class CameraController {
  constructor(cameraLayer) {
    this.layer = cameraLayer;
    this.focalX = VIEWBOX.w / 2;
    this.focalY = VIEWBOX.h / 2;
    this.scale = 1;
    this._driftTween = null;
    gsap.set(this.layer, { transformOrigin: '50% 50%' });
    this._startIdleDrift();
  }

  /** Subtle, continuous Ken-Burns drift so nothing is ever perfectly frozen. */
  _startIdleDrift() {
    if (this._driftTween) this._driftTween.kill();
    this._driftTween = gsap.to(this.layer, {
      duration: 14,
      x: '+=6',
      y: '+=4',
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Moves the camera to a named shot, optionally with a specific "move"
   * style (pan-left/right, dolly-in, push-in, pull-out, tracking,
   * zoom-cinematic, static-drift).
   */
  goTo(shotName = 'medium', move = 'static', duration = 1.1) {
    const preset = SHOTS[shotName] || SHOTS.medium;
    const tl = gsap.timeline();
    let { scale } = preset;
    let dx = 0; let dy = 0;

    switch (move) {
      case 'pan-left': dx = -60; break;
      case 'pan-right': dx = 60; break;
      case 'dolly-in': scale *= 1.08; break;
      case 'push-in': scale *= 1.15; break;
      case 'pull-out': scale *= 0.9; break;
      case 'zoom-cinematic': scale *= 1.35; duration = 1.6; break;
      case 'tracking': dx = 30; dy = -10; break;
      default: break;
    }

    tl.to(this.layer, {
      duration,
      scale,
      x: dx,
      y: dy,
      ease: 'power2.inOut',
    }, 0);

    this.scale = scale;
    return tl;
  }

  shake(amount = 6, duration = 0.4) {
    return gsap.fromTo(this.layer, { x: '+=0' }, {
      x: `+=${amount}`, duration: duration / 6, repeat: 5, yoyo: true, ease: 'power1.inOut',
    });
  }
}
