/**
 * main.js
 * ------------------------------------------------------------------
 * Bootstraps the whole production: builds the stage, characters,
 * environment, camera, HUD, audio sync, scene manager, timeline
 * editor and wires up the player controls + export.
 */
/* global gsap */
import { FILM_DURATION, WHITEBOARD_DURATION } from './data/timeline.js';
import { CameraController } from './engine/cameraController.js';
import { AudioSync } from './engine/audioSync.js';
import { SceneManager } from './engine/sceneManager.js';
import { TimelineEditor } from './engine/timelineEditor.js';
import { ExportEngine } from './engine/exportEngine.js';
import { buildEnvironment } from './scenes/environment.js';
import { playWhiteboardIntro } from './scenes/whiteboardIntro.js';
import { createNurse } from './characters/nurse.js';
import { createPatient } from './characters/patient.js';
import { HudManager } from './hud/hudManager.js';

function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

function boot() {
  const svg = document.getElementById('svg-stage');
  const cameraLayer = document.getElementById('camera-layer');
  const environmentLayer = document.getElementById('environment-layer');
  const charactersLayer = document.getElementById('characters-layer');
  const paperBg = document.getElementById('paper-bg');

  const environment = buildEnvironment();
  environmentLayer.appendChild(environment.whiteboardLayer);
  environmentLayer.appendChild(environment.premiumLayer);

  const nurse = createNurse();
  const patient = createPatient();
  gsap.set(nurse.root, { x: 1120, y: 480 });
  gsap.set(patient.root, { x: 560, y: 560, opacity: 0 });
  charactersLayer.appendChild(patient.root);
  charactersLayer.appendChild(nurse.root);
  gsap.set(nurse.root, { opacity: 0 });

  const camera = new CameraController(cameraLayer);
  camera.goTo('wide', 'static');

  const hud = new HudManager(document.getElementById('hud-layer'));
  const subtitleEl = document.getElementById('subtitle');
  const sceneLabelEl = document.getElementById('scene-label');
  const progressFill = document.getElementById('progress-fill');
  const timeLabel = document.getElementById('time-label');

  const sceneManager = new SceneManager({
    camera, nurse, patient, hud, environment, subtitleEl, sceneLabelEl,
  });

  const audio = new AudioSync({ duration: FILM_DURATION });

  // Reveal the premium characters/environment once the whiteboard →
  // motion-graphics cinematic transformation begins. Self-sufficient:
  // works whether it was reached by playing through the intro OR by
  // scrubbing/seeking straight past it (timeline editor, restart, etc.).
  let charactersRevealed = false;
  function revealCharacters() {
    if (charactersRevealed) return;
    charactersRevealed = true;
    gsap.to([nurse.root, patient.root], { opacity: 1, duration: 0.8, ease: 'power2.out' });
    gsap.to(paperBg, { opacity: 0, duration: 1.2 });
    gsap.to(environment.premiumLayer, { opacity: 1, duration: 1.2, ease: 'power2.out' });
    gsap.to(environment.whiteboardLayer, { opacity: 0, duration: 1.2 });
  }

  let introStarted = false;
  function resetToIntroState() {
    introStarted = false;
    charactersRevealed = false;
    gsap.set([nurse.root, patient.root], { opacity: 0 });
    gsap.set(paperBg, { opacity: 1 });
    gsap.set(environment.whiteboardLayer, { opacity: 1 });
    gsap.set(environment.premiumLayer, { opacity: 0 });
  }
  function maybeStartIntro(t) {
    if (introStarted || t <= 0 || t >= WHITEBOARD_DURATION) return;
    introStarted = true;
    playWhiteboardIntro({
      stage: svg,
      environment,
      onComplete: revealCharacters,
    });
  }

  audio.onTick((t) => {
    maybeStartIntro(t);
    if (t >= WHITEBOARD_DURATION - 1.2) revealCharacters();
    sceneManager.tick(t);
    progressFill.style.width = `${Math.min(100, (t / FILM_DURATION) * 100)}%`;
    timeLabel.textContent = `${formatTime(t)} / ${formatTime(FILM_DURATION)}`;
    timelineEditor.update(t);
    if (t >= FILM_DURATION) {
      audio.pause();
      playBtn.textContent = '▶ تشغيل';
    }
  });

  // Kick off frame 0 state immediately (paused) so the stage isn't blank.
  sceneManager.tick(0);

  // ---- Timeline editor ---------------------------------------------------
  const timelineEditor = new TimelineEditor({
    container: document.getElementById('timeline-editor'),
    onSeek: (t) => {
      if (t < WHITEBOARD_DURATION) {
        resetToIntroState();
      } else {
        introStarted = true;
        revealCharacters();
      }
      audio.currentTime = t;
      sceneManager.currentSegmentId = null;
      sceneManager.tick(t);
    },
  });

  // ---- Player controls ----------------------------------------------------
  const playBtn = document.getElementById('btn-play');
  const restartBtn = document.getElementById('btn-restart');
  const speedSelect = document.getElementById('speed-select');
  const captionsBtn = document.getElementById('btn-captions');
  const fullscreenBtn = document.getElementById('btn-fullscreen');
  const audioInput = document.getElementById('audio-input');
  const exportBtn = document.getElementById('btn-export');
  const stageEl = document.getElementById('stage');

  playBtn.addEventListener('click', () => {
    if (audio.playing) {
      audio.pause();
      playBtn.textContent = '▶ تشغيل';
    } else {
      audio.play();
      playBtn.textContent = '⏸ إيقاف';
    }
  });

  restartBtn.addEventListener('click', () => {
    audio.restart();
    resetToIntroState();
    sceneManager.currentSegmentId = null;
    sceneManager.tick(0);
  });

  speedSelect.addEventListener('change', (e) => { audio.rate = Number(e.target.value); });

  let captionsOn = true;
  captionsBtn.addEventListener('click', () => {
    captionsOn = !captionsOn;
    captionsBtn.setAttribute('aria-pressed', String(captionsOn));
    document.querySelector('.subtitle-bar').style.display = captionsOn ? '' : 'none';
  });

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) stageEl.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  audioInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    await audio.loadFile(file);
  });

  const exportEngine = new ExportEngine({ stageEl, audioSync: audio });
  let exportSession = null;
  exportBtn.addEventListener('click', async () => {
    if (!exportSession) {
      exportBtn.textContent = '⏺ جاري التسجيل… (إيقاف)';
      audio.restart();
      audio.play();
      playBtn.textContent = '⏸ إيقاف';
      exportSession = await exportEngine.recordWebM({ fps: 30 });
    } else {
      await exportEngine.stopAndDownload(exportSession);
      exportSession = null;
      exportBtn.textContent = '⬇ تصدير WebM';
    }
  });
}

document.addEventListener('DOMContentLoaded', boot);
