/**
 * svgDrawEngine.js
 * ------------------------------------------------------------------
 * Reusable "pen draws the path" utility used by:
 *   - The whiteboard opening sequence (hand draws the hospital room)
 *   - Any "draw-on" transition used later in the premium film
 *     (arrows, icons, underlines, checklist ticks, etc.)
 *
 * No drawing is ever shown before it is actually drawn: every path
 * starts fully hidden via stroke-dasharray/stroke-dashoffset and is
 * revealed progressively, exactly matching the pen/hand tip position
 * (driven by GSAP MotionPathPlugin when a hand cursor is supplied).
 */

/* global gsap, MotionPathPlugin */

export function prepareForDraw(path) {
  const length = path.getTotalLength();
  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length}`;
  path.dataset.length = String(length);
  return length;
}

/**
 * Animates a single <path> being drawn, optionally moving a "hand" group
 * along the exact same path so the pen tip always matches the ink.
 *
 * @param {SVGPathElement} path
 * @param {Object} opts
 * @param {number} opts.duration
 * @param {SVGGElement} [opts.hand] - group to move along the path (pen/hand asset)
 * @param {gsap.core.Timeline} [opts.timeline] - attach to an existing timeline
 * @param {number|string} [opts.position] - GSAP timeline position
 */
export function drawPath(path, opts = {}) {
  const { duration = 1.2, hand = null, timeline = null, position = '+=0', ease = 'none' } = opts;
  const length = path.dataset.length ? Number(path.dataset.length) : prepareForDraw(path);
  const tl = timeline || gsap.timeline();

  tl.to(path, { strokeDashoffset: 0, duration, ease }, position);

  if (hand) {
    tl.to(hand, {
      duration,
      ease,
      motionPath: {
        path,
        align: path,
        alignOrigin: [0.15, 0.9],
        autoRotate: false,
      },
    }, position);
  }
  return tl;
}

/**
 * Draws a whole group of paths sequentially (or with slight overlap),
 * used for the whiteboard intro (room → bed → nurse → patient → monitors
 * → chart → environment) and for any multi-stroke icon later in the film.
 */
export function drawSequence(paths, opts = {}) {
  const { stagger = 0.08, perPathDuration = 0.9, hand = null, timeline = null } = opts;
  const tl = timeline || gsap.timeline();
  paths.forEach((path, i) => {
    prepareForDraw(path);
    drawPath(path, {
      duration: perPathDuration,
      hand,
      timeline: tl,
      position: i === 0 ? 0 : `-=${Math.max(0, perPathDuration - stagger)}`,
    });
  });
  return tl;
}

export function hideInstantly(path) {
  prepareForDraw(path);
}
