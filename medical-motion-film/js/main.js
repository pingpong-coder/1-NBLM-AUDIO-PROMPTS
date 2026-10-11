// =============================================================================
// Main — application bootstrap: wires the Clock, SceneManager and the player
// controls (play/pause, scrubber, mute, audio loader, export) together.
// =============================================================================

import { Clock } from './engine/clock.js';
import { SceneManager } from './engine/sceneManager.js';
import { FILM_TIMELINE } from './data/script-data.js';
import { VideoExporter, downloadBlob } from './export/videoExporter.js';

function fmt(t) {
  t = Math.max(0, Math.floor(t));
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function boot() {
  // gsap is loaded globally via CDN script tag (see index.html).
  const gsap = window.gsap;

  const audioEl = document.getElementById('audioEl');
  const clock = new Clock(FILM_TIMELINE.totalDuration, audioEl);

  const scene = new SceneManager({
    gsap,
    whiteboardSvg: document.getElementById('whiteboardLayer'),
    worldSvg: document.getElementById('worldLayer'),
    graphicsSvg: document.getElementById('graphicsLayer'),
    transitionSvg: document.getElementById('transitionLayer'),
    hudRoot: document.getElementById('hudOverlay'),
    sceneSlateEl: document.getElementById('sceneSlate'),
    captionsSpeakerEl: document.getElementById('captionsSpeaker'),
    captionsTextEl: document.getElementById('captionsText'),
    progressFillEl: document.getElementById('progressFill'),
  });

  document.getElementById('timeTotal').textContent = fmt(FILM_TIMELINE.totalDuration);

  // --- Scrubber scene markers ---
  const markersEl = document.getElementById('scrubberMarkers');
  FILM_TIMELINE.scenes.forEach(s => {
    const m = document.createElement('div');
    m.className = 'scrubber-marker';
    m.style.insetInlineStart = `${(s.start / FILM_TIMELINE.totalDuration) * 100}%`;
    m.title = s.title;
    markersEl.appendChild(m);
  });

  const scrubberFill = document.getElementById('scrubberFill');
  const scrubberHandle = document.getElementById('scrubberHandle');
  const timeCurrentEl = document.getElementById('timeCurrent');

  function renderFrame(t) {
    scene.render(t);
    const pct = Math.min(100, (t / clock.duration) * 100);
    scrubberFill.style.width = `${pct}%`;
    scrubberHandle.style.insetInlineStart = `${pct}%`;
    timeCurrentEl.textContent = fmt(t);
  }

  clock.onTick((t) => renderFrame(t));
  renderFrame(0);

  // --- Play / Pause ---
  const btnPlay = document.getElementById('btnPlay');
  const iconPlay = btnPlay.querySelector('.icon-play');
  const iconPause = btnPlay.querySelector('.icon-pause');
  function syncPlayIcon() {
    iconPlay.hidden = clock.playing;
    iconPause.hidden = !clock.playing;
  }
  btnPlay.addEventListener('click', () => { clock.toggle(); syncPlayIcon(); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      clock.toggle();
      syncPlayIcon();
    }
  });
  audioEl.addEventListener('pause', syncPlayIcon);
  audioEl.addEventListener('play', syncPlayIcon);

  // --- Scrubber interaction ---
  const scrubber = document.getElementById('scrubber');
  function seekFromEvent(e) {
    const rect = scrubber.getBoundingClientRect();
    const isRtl = getComputedStyle(document.documentElement).direction === 'rtl';
    let ratio = (e.clientX - rect.left) / rect.width;
    if (isRtl) ratio = 1 - ratio;
    clock.seek(ratio * clock.duration);
  }
  let dragging = false;
  scrubber.addEventListener('mousedown', (e) => { dragging = true; seekFromEvent(e); });
  window.addEventListener('mousemove', (e) => { if (dragging) seekFromEvent(e); });
  window.addEventListener('mouseup', () => { dragging = false; });

  // --- Mute ---
  const btnMute = document.getElementById('btnMute');
  btnMute.addEventListener('click', () => {
    audioEl.muted = !audioEl.muted;
    btnMute.style.opacity = audioEl.muted ? '0.5' : '1';
  });

  // --- Load original audio file for perfect sync ---
  document.getElementById('audioFileInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    clock.attachAudio(file);
  });

  // --- Export ---
  const btnExport = document.getElementById('btnExport');
  const exportOverlay = document.getElementById('exportOverlay');
  const exportProgressFill = document.getElementById('exportProgressFill');
  const btnExportCancel = document.getElementById('btnExportCancel');
  let exporter = null;

  btnExport.addEventListener('click', () => {
    exportOverlay.hidden = false;
    exporter = new VideoExporter({
      clock,
      onProgress: (p) => { exportProgressFill.style.width = `${p * 100}%`; },
      onDone: (blob, ext) => {
        exportOverlay.hidden = true;
        downloadBlob(blob, `medical-motion-film.${ext}`);
      },
      onError: (msg) => {
        exportOverlay.hidden = true;
        alert(msg);
      },
    });
    exporter.start();
  });
  btnExportCancel.addEventListener('click', () => {
    exporter?.stop();
    exportOverlay.hidden = true;
  });

  // Exposed for debugging / console scripting (e.g. `__film.clock.seek(42)`).
  window.__film = { clock, scene, renderFrame };
}

boot();
