// =============================================================================
// Whiteboard Engine — Phase 1 "Hybrid Whiteboard" opening sequence.
// Draws the hospital room progressively with true SVG path-length animation,
// with a realistic hand+pen cursor following the live stroke. Nothing appears
// before it is drawn (stroke-dashoffset gating).
// =============================================================================

import { svg, group, prepareDrawOn, setDrawProgress, pointOnPath, clamp, lerp } from './svgHelpers.js';

export const WHITEBOARD_DURATION = 13; // seconds — within the required 10–15s window

// Each stroke: a hand-drawn component of the scene, with its own time window
// (fractions of WHITEBOARD_DURATION) so the room assembles piece by piece.
const STROKES = [
  { id: 'room',    from: 0.00, to: 0.16, d: 'M 110,130 L 110,800 L 1490,800 L 1490,130 L 110,130 M 1150,170 L 1400,170 L 1400,340 L 1150,340 L 1150,170 M 1275,170 L 1275,340 M 1150,255 L 1400,255 M 150,130 L 150,210 L 230,210 L 230,130' },
  { id: 'floor',   from: 0.14, to: 0.20, d: 'M 110,800 L 1490,800 M 300,800 L 300,760 M 500,800 L 500,760 M 700,800 L 700,760 M 900,800 L 900,760 M 1100,800 L 1100,760 M 1300,800 L 1300,760' },
  { id: 'bed',     from: 0.19, to: 0.37, d: 'M 420,560 L 420,750 M 900,560 L 900,750 M 405,750 L 935,750 M 420,560 L 900,560 L 900,600 L 420,600 Z M 400,540 L 400,620 L 430,620 L 430,540 Z' },
  { id: 'patient', from: 0.36, to: 0.54, d: 'M 470,520 a 32,32 0 1,0 64,0 a 32,32 0 1,0 -64,0 M 520,545 C 600,560 760,560 840,555 C 870,553 880,570 875,590 C 860,610 650,620 540,612 C 500,608 490,580 500,560 Z M 560,560 L 560,600 M 650,562 L 650,602 M 740,560 L 745,600' },
  { id: 'nurse',   from: 0.53, to: 0.72, d: 'M 1060,430 a 30,30 0 1,0 60,0 a 30,30 0 1,0 -60,0 M 1090,460 L 1090,500 M 1050,500 L 1130,500 L 1140,650 L 1105,650 L 1100,560 L 1080,650 L 1040,650 Z M 1050,500 L 1010,560 M 1130,500 L 1175,555 M 1140,650 L 1150,730 M 1040,650 L 1030,730 M 1090,460 L 1065,420 M 1090,460 L 1118,420' },
  { id: 'monitor', from: 0.71, to: 0.84, d: 'M 1190,420 L 1190,610 L 1360,610 L 1360,420 Z M 1250,460 L 1270,460 L 1280,440 L 1295,500 L 1310,470 L 1325,480 L 1345,480 M 1255,610 L 1255,660 L 1295,660 L 1295,610 M 1230,660 L 1320,660' },
  { id: 'ivpole',  from: 0.83, to: 0.90, d: 'M 970,300 L 970,700 M 940,700 L 1000,700 M 955,300 L 985,300 L 985,340 L 955,340 Z M 970,300 L 925,280 M 970,300 L 1015,280' },
  { id: 'file',    from: 0.89, to: 0.97, d: 'M 1280,680 L 1280,790 L 1400,790 L 1400,680 Z M 1330,672 L 1350,672 L 1350,688 L 1330,688 Z M 1296,705 L 1384,705 M 1296,725 L 1384,725 M 1296,745 L 1360,745 M 1296,765 L 1370,765' },
  { id: 'clock',   from: 0.96, to: 1.0, d: 'M 300,210 a 46,46 0 1,0 0.1,0 M 300,210 L 300,180 M 300,210 L 322,222' },
];

export class WhiteboardEngine {
  constructor(svgEl) {
    this.svgEl = svgEl;
    this._build();
  }

  _build() {
    const defs = svg('defs', {}, [
      (() => {
        const rg = svg('radialGradient', { id: 'paperVignette', cx: '50%', cy: '45%', r: '75%' });
        rg.appendChild(svg('stop', { offset: '60%', 'stop-color': '#000', 'stop-opacity': '0' }));
        rg.appendChild(svg('stop', { offset: '100%', 'stop-color': '#5b4d2e', 'stop-opacity': '0.18' }));
        return rg;
      })(),
    ]);

    const bg = svg('rect', { class: 'paper-bg', x: 0, y: 0, width: 1600, height: 900 });
    const vignette = svg('rect', { class: 'paper-vignette', x: 0, y: 0, width: 1600, height: 900 });

    this.strokeEls = STROKES.map(s => svg('path', { class: 'sketch-path', d: s.d }));

    this.hand = this._buildHand();

    this.svgEl.append(defs, bg, vignette, group({}, this.strokeEls), this.hand);

    this.lengths = this.strokeEls.map(p => prepareDrawOn(p));
  }

  _buildHand() {
    // Stylised realistic hand holding a pen, drawn in neutral pose pointing down-right.
    const g = group({ class: 'drawing-hand', transform: 'translate(0,0)' });
    const pen = svg('path', { d: 'M -6,-62 L 6,-62 L 10,-6 L 0,10 L -10,-6 Z', fill: '#2B2B2B' });
    const penTip = svg('circle', { cx: 0, cy: 10, r: 3, fill: '#111' });
    const palm = svg('path', {
      d: 'M -28,-10 C -34,-30 -20,-52 0,-50 C 20,-52 36,-30 30,-10 C 34,6 24,26 2,30 C -20,34 -34,8 -28,-10 Z',
      fill: '#E7B38A', stroke: '#C98F63', 'stroke-width': 2,
    });
    const thumb = svg('path', { d: 'M -26,-8 C -40,-14 -44,2 -32,10 C -24,15 -16,8 -18,-2 Z', fill: '#E7B38A', stroke: '#C98F63', 'stroke-width': 2 });
    g.append(palm, thumb, pen, penTip);
    g.style.opacity = '0';
    return g;
  }

  /** t is the absolute whiteboard-phase time in seconds (0..WHITEBOARD_DURATION). */
  update(t) {
    const g = clamp(t / WHITEBOARD_DURATION);
    let handShown = false;

    STROKES.forEach((s, i) => {
      const local = clamp((g - s.from) / Math.max(0.0001, s.to - s.from));
      const path = this.strokeEls[i];
      setDrawProgress(path, this.lengths[i], local);

      if (local > 0.001 && local < 0.999) {
        const { x, y, angle } = pointOnPath(path, this.lengths[i], local);
        this.hand.style.opacity = '1';
        this.hand.setAttribute('transform', `translate(${x},${y}) rotate(${angle + 90})`);
        handShown = true;
      }
    });

    if (!handShown) this.hand.style.opacity = '0';
  }

  get progress() {
    return 0; // reserved
  }
}
