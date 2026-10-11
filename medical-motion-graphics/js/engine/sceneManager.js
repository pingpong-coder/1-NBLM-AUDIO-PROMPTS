/**
 * engine/sceneManager.js
 * ------------------------------------------------------------------
 * The conductor of the film. On every clock tick it looks up which
 * transcript segment is active (data/timeline.js) and — only when the
 * segment actually changes — triggers:
 *   - the camera move (CameraController)
 *   - the nurse/patient animation directive
 *   - the background/scene state (room-wide / bedside / curtained /
 *     wound-exam / medication-panel / ambulation / summary-panel)
 *   - the relevant HUD medical motion graphic (HudManager)
 *   - the subtitle text (the exact transcript line)
 * using the transition style requested for that beat (slide / mask
 * reveal / draw-on / camera-move / zoom-match-cut …) instead of a
 * plain fade.
 */

/* global gsap */
import { TIMELINE, findSegmentAt, WHITEBOARD_DURATION } from '../data/timeline.js';

const SCENE_FOCUS = {
  'room-wide': { shotBias: 'wide' },
  bedside: { shotBias: 'medium' },
  'bedside-curtained': { shotBias: 'medium' },
  'wound-exam': { shotBias: 'close-up' },
  'flashback-timeline': { shotBias: 'wide' },
  'medication-panel': { shotBias: 'medium' },
  ambulation: { shotBias: 'wide' },
  'summary-panel': { shotBias: 'wide' },
};

export class SceneManager {
  constructor({ camera, nurse, patient, hud, environment, subtitleEl, progressEl, sceneLabelEl }) {
    this.camera = camera;
    this.nurse = nurse;
    this.patient = patient;
    this.hud = hud;
    this.environment = environment;
    this.subtitleEl = subtitleEl;
    this.progressEl = progressEl;
    this.sceneLabelEl = sceneLabelEl;
    this.currentSegmentId = null;
    this.whiteboardPhaseDone = false;
  }

  tick(t) {
    if (this.progressEl) {
      const pct = Math.min(100, (t / (TIMELINE[TIMELINE.length - 1].end + 2)) * 100);
      this.progressEl.style.width = `${pct}%`;
    }

    if (t < WHITEBOARD_DURATION) {
      if (this.currentSegmentId !== 'whiteboard') {
        this.currentSegmentId = 'whiteboard';
        if (this.subtitleEl) this.subtitleEl.textContent = '';
        if (this.sceneLabelEl) this.sceneLabelEl.textContent = 'المشهد الافتتاحي — الرسم اليدوي';
        this.hud.hide();
      }
      return;
    }

    const seg = findSegmentAt(t);
    if (!seg || seg.id === this.currentSegmentId) return;
    this._enterSegment(seg);
  }

  _enterSegment(seg) {
    this.currentSegmentId = seg.id;

    // Camera
    this.camera.goTo(seg.camera.shot, seg.camera.move);

    // Curtain special-case (acts directly on the environment, not a HUD card)
    if (seg.graphic && seg.graphic.id === 'curtain') {
      gsap.to(this.environment.nodes.curtain, { width: 540, duration: 1.0, ease: 'power2.out' });
    }

    // Characters
    if (seg.nurse) this.nurse.gesture(seg.nurse.gesture);
    if (seg.patient) {
      this.patient.expression(seg.patient.expression);
      this.patient.moveToPosition(seg.patient.position);
    }

    // HUD / medical motion graphic
    this.hud.show(seg.graphic);

    // Subtitle (exact transcript line — nothing added, nothing removed)
    if (this.subtitleEl) {
      gsap.fromTo(this.subtitleEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 });
      this.subtitleEl.textContent = seg.text;
      this.subtitleEl.dataset.speaker = seg.speaker;
    }

    if (this.sceneLabelEl) {
      this.sceneLabelEl.textContent = SCENE_LABELS[seg.scene] || seg.scene;
    }

    this._applyTransition(seg.transition);
  }

  _applyTransition(type) {
    const stage = this.environment.premiumLayer;
    switch (type) {
      case 'zoom-match-cut':
        gsap.fromTo(stage, { scale: 1.015 }, { scale: 1, duration: 0.5, ease: 'power2.out', transformOrigin: '50% 50%' });
        break;
      case 'camera-move':
        // camera already animates via goTo(); nothing extra needed.
        break;
      case 'mask-reveal':
      case 'draw-on':
      case 'slide':
      default:
        gsap.fromTo(stage, { opacity: 0.94 }, { opacity: 1, duration: 0.3 });
        break;
    }
  }
}

const SCENE_LABELS = {
  'room-wide': 'غرفة المريضة — لقطة واسعة',
  bedside: 'بجانب السرير',
  'bedside-curtained': 'بجانب السرير — الستارة مغلقة',
  'wound-exam': 'فحص الجرح',
  'flashback-timeline': 'تسلسل الأعراض',
  'medication-panel': 'لوحة الأدوية',
  ambulation: 'الحركة المبكرة والمشي',
  'summary-panel': 'ملخص الخطة',
};
