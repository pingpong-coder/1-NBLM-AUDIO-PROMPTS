/**
 * scenes/environment.js
 * ------------------------------------------------------------------
 * Builds the hospital-room environment in two parallel layers:
 *   1. `whiteboardLayer`  — ink-line outline paths (ivory paper look)
 *      used for the hand-drawn opening sequence.
 *   2. `premiumLayer`     — flat, filled, high-end medical motion
 *      graphics version used for the rest of the film.
 *
 * Both layers describe the SAME room (bed, patient, nurse silhouette
 * cue, monitors, patient file, curtain, window) so the cinematic
 * transformation from sketch → premium graphics reads as one
 * continuous object, not a scene cut.
 */
import { el, group } from '../characters/base.js';

export function buildEnvironment() {
  const whiteboardLayer = group({ id: 'whiteboard-layer' });
  const premiumLayer = group({ id: 'premium-layer', opacity: 0 });

  // ---- Whiteboard ink paths (order = draw order) -----------------------
  const inkPaths = [
    // room frame
    'M 60 760 L 60 140 L 1540 140 L 1540 760 Z',
    // window
    'M 1180 190 L 1420 190 L 1420 380 L 1180 380 Z M 1300 190 L 1300 380 M 1180 285 L 1420 285',
    // bed frame
    'M 300 560 L 300 650 Q 300 670 320 670 L 980 670 Q 1000 670 1000 650 L 1000 560',
    'M 300 560 L 1000 560',
    'M 330 500 Q 340 420 430 420 Q 520 420 520 500 L 520 560 L 330 560 Z', // pillow/headrest hint
    // patient silhouette (lying)
    'M 360 470 Q 500 440 650 448 Q 780 452 860 470 Q 870 500 850 520 L 380 520 Q 360 500 360 470 Z',
    'M 330 440 Q 300 410 320 380 Q 345 358 372 380 Q 392 408 362 440 Z', // head
    // nurse silhouette (standing)
    'M 1120 420 L 1120 640 M 1080 460 Q 1120 440 1160 460 M 1090 500 L 1150 500 M 1095 640 L 1095 600 M 1145 640 L 1145 600',
    'M 1120 360 m -26 0 a 26 26 0 1 0 52 0 a 26 26 0 1 0 -52 0', // nurse head circle
    // monitor stand
    'M 220 300 L 220 560 M 180 260 L 260 260 L 260 340 L 180 340 Z',
    'M 190 280 L 250 280 M 190 300 L 230 300 M 190 320 L 240 320', // monitor waveform hint lines
    // patient file / clipboard
    'M 1250 480 L 1340 480 L 1340 590 L 1250 590 Z M 1262 500 L 1328 500 M 1262 520 L 1328 520 M 1262 540 L 1310 540',
    // curtain track
    'M 60 150 L 1540 150',
    'M 1000 150 L 1000 420',
  ];

  inkPaths.forEach((d) => {
    whiteboardLayer.appendChild(el('path', {
      d, fill: 'none', stroke: '#1d2b33', 'stroke-width': 4,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }));
  });

  // ---- Premium flat vector version --------------------------------------
  const floor = el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#eef4f6' });
  const wallBack = el('rect', { x: 0, y: 0, width: 1600, height: 560, fill: '#e4f1f3' });
  const floorArea = el('rect', { x: 0, y: 560, width: 1600, height: 340, fill: '#dce9ec' });
  premiumLayer.appendChild(floor);
  premiumLayer.appendChild(wallBack);
  premiumLayer.appendChild(floorArea);

  const window1 = group();
  window1.appendChild(el('rect', { x: 1180, y: 160, width: 260, height: 220, rx: 10, fill: '#bfe3ee', stroke: '#9fd0df', 'stroke-width': 4 }));
  window1.appendChild(el('rect', { x: 1295, y: 160, width: 10, height: 220, fill: '#9fd0df' }));
  window1.appendChild(el('rect', { x: 1180, y: 265, width: 260, height: 10, fill: '#9fd0df' }));
  premiumLayer.appendChild(window1);

  const curtainTrack = el('line', { x1: 60, y1: 150, x2: 1540, y2: 150, stroke: '#cfd8dc', 'stroke-width': 6 });
  premiumLayer.appendChild(curtainTrack);
  const curtain = el('rect', { id: 'premium-curtain', x: 1000, y: 150, width: 0, height: 430, fill: '#ffffff', opacity: 0.94 });
  premiumLayer.appendChild(curtain);

  const monitorStand = group();
  monitorStand.appendChild(el('rect', { x: 190, y: 330, width: 10, height: 230, fill: '#b9c3c8' }));
  monitorStand.appendChild(el('rect', { x: 150, y: 220, width: 160, height: 110, rx: 10, fill: '#1c2b33' }));
  monitorStand.appendChild(el('rect', { x: 162, y: 232, width: 136, height: 86, rx: 4, fill: '#0b1b1e' }));
  const ecgTrace = el('path', {
    id: 'env-ecg-trace', d: 'M 170 275 L 190 275 L 198 255 L 206 295 L 214 275 L 300 275',
    fill: 'none', stroke: '#48e08a', 'stroke-width': 2.4,
  });
  monitorStand.appendChild(ecgTrace);
  premiumLayer.appendChild(monitorStand);

  const bed = group({ id: 'premium-bed' });
  bed.appendChild(el('rect', { x: 300, y: 560, width: 700, height: 24, rx: 8, fill: '#cfd8dc' }));
  bed.appendChild(el('rect', { x: 320, y: 584, width: 16, height: 70, fill: '#b9c3c8' }));
  bed.appendChild(el('rect', { x: 964, y: 584, width: 16, height: 70, fill: '#b9c3c8' }));
  bed.appendChild(el('path', { d: 'M 330 560 Q 340 470 440 470 Q 520 470 520 560 Z', fill: '#ffffff' }));
  bed.appendChild(el('rect', { x: 330, y: 540, width: 650, height: 24, fill: '#eaf3f5' }));
  premiumLayer.appendChild(bed);

  const file = group({ id: 'premium-file' });
  file.appendChild(el('rect', { x: 1250, y: 470, width: 100, height: 130, rx: 6, fill: '#ffffff', stroke: '#cfd8dc', 'stroke-width': 2 }));
  file.appendChild(el('rect', { x: 1262, y: 488, width: 76, height: 6, rx: 3, fill: '#2ea7b0' }));
  file.appendChild(el('rect', { x: 1262, y: 504, width: 76, height: 6, rx: 3, fill: '#cfe3e6' }));
  file.appendChild(el('rect', { x: 1262, y: 520, width: 50, height: 6, rx: 3, fill: '#cfe3e6' }));
  premiumLayer.appendChild(file);

  return { whiteboardLayer, premiumLayer, nodes: { curtain, ecgTrace, bed, file } };
}
