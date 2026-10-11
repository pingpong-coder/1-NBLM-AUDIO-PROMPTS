// =============================================================================
// World Builder — Phase 2 "Premium Medical Motion Graphics" environment.
// A calm, minimalistic modern hospital room: soft palette, natural light,
// window, privacy curtain, bedside monitor stand + IV pole.
// =============================================================================

import { svg, group } from '../engine/svgHelpers.js';
import { NurseCharacter } from '../characters/nurseCharacter.js';
import { PatientCharacter } from '../characters/patientCharacter.js';

export function buildWorld(svgEl, gsap) {
  const bg = group({}, [
    svg('rect', { class: 'room-bg', x: 0, y: 0, width: 1600, height: 900 }),
    svg('rect', { class: 'room-floor', x: 0, y: 760, width: 1600, height: 140 }),
    svg('rect', { class: 'room-wall-accent', x: 0, y: 0, width: 1600, height: 760 }),
    svg('rect', { class: 'room-window-sky', x: 1180, y: 110, width: 260, height: 220, rx: 10 }),
    svg('g', { stroke: '#AFC6CF', 'stroke-width': 4 }, [
      svg('line', { x1: 1310, y1: 110, x2: 1310, y2: 330 }),
      svg('line', { x1: 1180, y1: 220, x2: 1440, y2: 220 }),
    ]),
    svg('rect', { x: 1170, y: 100, width: 280, height: 240, rx: 12, fill: 'none', stroke: '#CBD5DC', 'stroke-width': 8 }),
  ]);

  // Soft daylight glow
  const defs = svg('defs', {}, [
    (() => {
      const rg = svg('radialGradient', { id: 'daylight', cx: '85%', cy: '15%', r: '60%' });
      rg.appendChild(svg('stop', { offset: '0%', 'stop-color': '#FFFDF2', 'stop-opacity': 0.55 }));
      rg.appendChild(svg('stop', { offset: '100%', 'stop-color': '#FFFDF2', 'stop-opacity': 0 }));
      return rg;
    })(),
  ]);
  const glow = svg('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#daylight)' });

  // Monitor stand (device housing the vitals graphics render on top of this).
  const monitorStand = group({ id: 'monitorStand' }, [
    svg('rect', { x: 1185, y: 430, width: 150, height: 110, rx: 10, fill: '#17344A' }),
    svg('rect', { x: 1197, y: 442, width: 126, height: 70, rx: 6, fill: '#0B2334' }),
    svg('rect', { x: 1240, y: 540, width: 40, height: 90, fill: '#4A5F6B' }),
    svg('rect', { x: 1210, y: 628, width: 100, height: 14, rx: 6, fill: '#33464F' }),
  ]);

  const ivPole = group({}, [
    svg('line', { x1: 980, y1: 340, x2: 980, y2: 700, stroke: '#C7CED2', 'stroke-width': 6 }),
    svg('ellipse', { cx: 980, cy: 700, rx: 46, ry: 10, fill: '#C7CED2' }),
    svg('rect', { x: 955, y: 320, width: 50, height: 60, rx: 10, fill: '#CFF3F6', stroke: '#9FD8E0', 'stroke-width': 3 }),
  ]);

  const curtain = svg('rect', { id: 'privacyCurtain', x: -620, y: 0, width: 620, height: 900, fill: '#DCEDEF', opacity: 0.96 });

  const patient = new PatientCharacter(gsap);
  const nurse = new NurseCharacter(gsap);

  svgEl.append(defs, bg, glow, ivPole, monitorStand, patient.root, nurse.root, curtain);

  return { nurse, patient, monitorStand, curtain };
}
