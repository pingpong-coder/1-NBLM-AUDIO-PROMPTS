// =============================================================================
// Scene Manager — the film's central director. Receives the current time (t)
// every frame from the Clock and updates every visual system accordingly.
// Entirely driven by t, so scrubbing the timeline is always frame-accurate.
// =============================================================================

import { FILM_TIMELINE } from '../data/script-data.js';
import { WhiteboardEngine, WHITEBOARD_DURATION } from './whiteboardEngine.js';
import { buildWorld } from './worldBuilder.js';
import { CameraEngine } from './cameraEngine.js';
import { TransitionFX } from './transitions.js';
import { GraphicsManager } from '../graphics/graphicsLibrary.js';
import { HudManager } from '../hud/hudManager.js';
import { clamp } from './svgHelpers.js';

const TRANSITION_START = 11; // whiteboard -> premium motion graphics crossfade window
const TRANSITION_END = WHITEBOARD_DURATION + 2.5;

function classifyNurseGesture(action) {
  if (action.includes('handwash')) return 'handwash';
  if (action.includes('measure') || action.includes('vitals')) return 'measure';
  if (action.includes('examine') || action.includes('wound')) return 'examine';
  if (action.includes('present') || action.includes('medication')) return 'present';
  if (action.includes('teach') || action.includes('splint') || action.includes('breathing')) return 'teach';
  if (action.includes('farewell') || action.includes('exit')) return 'wave';
  if (action.includes('confirm') || action.includes('ask')) return 'nod';
  return 'talk';
}

function classifyPatientGesture(action) {
  if (action.includes('pain') || action.includes('wince')) return 'point-abdomen';
  if (action.includes('consent') || action.includes('agree') || action.includes('nod') || action.includes('thank')) return 'nod';
  if (action.includes('splint') || action.includes('try-splinting')) return 'splint';
  if (action.includes('breathing')) return 'breathe-deep';
  return 'listen';
}

export class SceneManager {
  constructor({ gsap, whiteboardSvg, worldSvg, graphicsSvg, transitionSvg, hudRoot, sceneSlateEl, captionsSpeakerEl, captionsTextEl, progressFillEl }) {
    this.gsap = gsap;
    this.lines = FILM_TIMELINE.lines;
    this.totalDuration = FILM_TIMELINE.totalDuration;
    this.scenesById = Object.fromEntries(FILM_TIMELINE.scenes.map(s => [s.id, s]));

    this.whiteboard = new WhiteboardEngine(whiteboardSvg);
    this.worldSvg = worldSvg;
    this.world = buildWorld(worldSvg, gsap);
    this.camera = new CameraEngine(document.getElementById('cameraRig'));
    this.transitionFx = new TransitionFX(transitionSvg, gsap);
    this.graphics = new GraphicsManager(graphicsSvg, gsap);
    this.hud = new HudManager(hudRoot, gsap);

    this.sceneSlateEl = sceneSlateEl;
    this.captionsSpeakerEl = captionsSpeakerEl;
    this.captionsTextEl = captionsTextEl;
    this.progressFillEl = progressFillEl;

    this._lastLineId = -1;
    this._lastSceneId = null;
    this._lastT = 0;
    this._transitioned = false;
  }

  _findLine(t) {
    const lines = this.lines;
    let lo = 0, hi = lines.length - 1;
    if (t <= lines[0].start) return lines[0];
    if (t >= lines[hi].end) return lines[hi];
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lines[mid].start <= t) lo = mid; else hi = mid - 1;
    }
    return lines[lo];
  }

  render(t) {
    this._renderWhiteboardPhase(t);

    const line = this._findLine(t);
    const localProgress = clamp((t - line.start) / Math.max(0.3, line.end - line.start));

    this._renderCaptions(line);
    this._renderSceneSlate(line, t);
    this._renderProgress(t);

    this.camera.setShot(line.camera, localProgress);

    const scene = this.scenesById[line.scene];
    this.hud.update(line, scene.hudKeys, t);

    this.graphics.setActive(line.graphics, localProgress);

    const nurseG = classifyNurseGesture(line.action);
    const patientG = classifyPatientGesture(line.action);
    this.world.nurse.gesture(nurseG, localProgress);
    this.world.patient.gesture(patientG, localProgress);
    this.world.patient.setPain(this.hud._painLevelAt(t));

    // Scene-change transition (only when progressing naturally forward).
    if (line.scene !== this._lastSceneId) {
      if (this._lastSceneId !== null && Math.abs(t - this._lastT) < 2.2 && t > this._lastT) {
        this.transitionFx.play(line.effects?.[0]);
      }
      this._lastSceneId = line.scene;
    }

    this._lastLineId = line.id;
    this._lastT = t;
  }

  _renderWhiteboardPhase(t) {
    if (t <= TRANSITION_END) {
      this.whiteboard.update(Math.min(t, WHITEBOARD_DURATION));
    }
    if (t < TRANSITION_START) {
      this.whiteboard.svgEl.style.opacity = '1';
      this.worldSvg.style.opacity = '0';
    } else if (t < TRANSITION_END) {
      const p = clamp((t - TRANSITION_START) / (TRANSITION_END - TRANSITION_START));
      this.whiteboard.svgEl.style.opacity = `${1 - p}`;
      this.worldSvg.style.opacity = `${p}`;
      if (!this._transitioned && p > 0.05) {
        this._transitioned = true;
        this.transitionFx.play('medical-hud');
      }
    } else {
      this.whiteboard.svgEl.style.opacity = '0';
      this.worldSvg.style.opacity = '1';
    }
  }

  _renderCaptions(line) {
    if (this.captionsTextEl.textContent !== line.text) {
      this.captionsTextEl.textContent = line.text;
      this.captionsSpeakerEl.textContent = line.speakerName;
    }
  }

  _renderSceneSlate(line, t) {
    const title = this.scenesById[line.scene].title;
    if (this.sceneSlateEl.textContent !== title) {
      this.sceneSlateEl.textContent = title;
    }
    this.sceneSlateEl.classList.toggle('visible', t > 1.5);
  }

  _renderProgress(t) {
    const pct = clamp(t / this.totalDuration) * 100;
    this.progressFillEl.style.width = `${pct}%`;
  }
}
