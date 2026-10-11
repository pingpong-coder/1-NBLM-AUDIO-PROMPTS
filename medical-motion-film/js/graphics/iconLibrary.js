// =============================================================================
// Icon Library — generic, reusable "motion moment" factory for every smaller
// clinical cue in the transcript (hand hygiene, wristband check, symptom
// icons, fluids, elimination, sleep, allergy, call bell, etc.). Each moment
// draws itself on, animates in, holds, then clears — so nothing is ever a
// static picture; every cue is a short authored motion graphic.
// =============================================================================

import { svg, group } from '../engine/svgHelpers.js';

function ring(cx, cy, r, color) {
  return svg('circle', { class: 'ring', cx, cy, r, fill: 'none', stroke: color, 'stroke-width': 4 });
}

/** Circle circumference computed analytically (no DOM/getTotalLength dependency,
 *  so draw-on rings can be built before being attached to the document). */
function circleLength(r) {
  return 2 * Math.PI * r;
}

/** Analytic length of the fixed wave path used by buildWave(), measured once. */
const WAVE_PATH_D = 'M -90,0 Q -67,-30 -45,0 T 0,0 T 45,0 T 90,0';
function quadraticLength(p0, c, p1, steps = 40) {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x;
    const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y;
    len += Math.hypot(x - prev.x, y - prev.y);
    prev = { x, y };
  }
  return len;
}
// M -90,0 Q -67,-30 -45,0 T 0,0 T 45,0 T 90,0
// The "T" command mirrors the previous control point around the current point.
const WAVE_LENGTH = (() => {
  let start = { x: -90, y: 0 };
  let ctrl = { x: -67, y: -30 };
  let end = { x: -45, y: 0 };
  let total = quadraticLength(start, ctrl, end);
  const segEnds = [0, 0, 45, 90];
  for (let i = 0; i < 3; i++) {
    const mirroredCtrl = { x: 2 * end.x - ctrl.x, y: 2 * end.y - ctrl.y };
    const nextEnd = { x: segEnds[i + 1], y: 0 };
    total += quadraticLength(end, mirroredCtrl, nextEnd);
    start = end; ctrl = mirroredCtrl; end = nextEnd;
  }
  return total;
})();

function emojiGlyph(text, size = 54) {
  const t = svg('text', { 'font-size': size, 'text-anchor': 'middle', dy: size * 0.32, text });
  return t;
}

function buildSingle(gsap, def) {
  const { x, y, glyph, label, color } = def;
  const r = ring(0, 0, 46, color);
  const g = emojiGlyph(glyph);
  const l = label ? svg('text', { y: 72, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: color, text: label }) : null;
  const root = group({ transform: `translate(${x},${y})` }, [r, g, l]);
  const len = circleLength(46);
  r.style.strokeDasharray = `${len}`;
  r.style.strokeDashoffset = `${len}`;

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.06 }, 0)
    .to(r, { strokeDashoffset: 0, duration: 0.35, ease: 'power1.out' }, 0.04)
    .from(g, { scale: 0.3, duration: 0.3, ease: 'back.out(2.2)', transformOrigin: '50% 50%' }, 0.3)
    .to(root, { opacity: 1 }, 0.85)
    .to(root, { opacity: 0, duration: 0.12 }, 0.95);
  if (l) tl.from(l, { opacity: 0, y: 80, duration: 0.25 }, 0.4);
  return { root, timeline: tl };
}

function buildMulti(gsap, def) {
  const { x, y, items, color } = def; // items: [{glyph,label}]
  const spacing = 110;
  const startX = -((items.length - 1) * spacing) / 2;
  const kids = items.map((it, i) => {
    const gx = startX + i * spacing;
    const r = ring(gx, 0, 36, color);
    const g = emojiGlyph(it.glyph, 40);
    g.setAttribute('transform', `translate(${gx},0)`);
    const l = svg('text', { x: gx, y: 58, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: color, text: it.label });
    return { r, g, l };
  });
  const root = group({ transform: `translate(${x},${y})` }, kids.flatMap(k => [k.r, k.g, k.l]));
  kids.forEach(k => {
    const len = circleLength(36);
    k.r.style.strokeDasharray = `${len}`;
    k.r.style.strokeDashoffset = `${len}`;
  });

  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 }).to(root, { opacity: 1, duration: 0.05 }, 0);
  kids.forEach((k, i) => {
    const t0 = 0.06 + i * 0.14;
    tl.to(k.r, { strokeDashoffset: 0, duration: 0.3, ease: 'power1.out' }, t0)
      .from(k.g, { scale: 0.2, duration: 0.3, ease: 'back.out(2.4)', transformOrigin: '50% 50%' }, t0 + 0.1)
      .from(k.l, { opacity: 0, duration: 0.2 }, t0 + 0.2);
  });
  tl.to(root, { opacity: 0, duration: 0.12 }, 0.95);
  return { root, timeline: tl };
}

function buildWave(gsap, def) {
  const { x, y, color, label } = def;
  const p = svg('path', { d: WAVE_PATH_D, fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' });
  const l = svg('text', { y: 36, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: color, text: label });
  const root = group({ transform: `translate(${x},${y})` }, [p, l]);
  const len = WAVE_LENGTH;
  p.style.strokeDasharray = `${len}`;
  p.style.strokeDashoffset = `${len}`;
  const tl = gsap.timeline({ paused: true });
  tl.set(root, { opacity: 0 })
    .to(root, { opacity: 1, duration: 0.06 }, 0)
    .to(p, { strokeDashoffset: 0, duration: 0.5, ease: 'sine.inOut' }, 0.05)
    .from(l, { opacity: 0, duration: 0.2 }, 0.5)
    .to(root, { opacity: 0, duration: 0.12 }, 0.95);
  return { root, timeline: tl };
}

export const GRAPHIC_DEFS = {
  handwash:          { type: 'single', x: 1180, y: 300, glyph: '🧼', label: 'غسل الأيدي', color: '#0B6FA8' },
  wristbandMatch:    { type: 'single', x: 420, y: 330, glyph: '🪪', label: 'مطابقة السوار', color: '#0B6FA8' },
  checklistPlan:     { type: 'single', x: 1180, y: 300, glyph: '📋', label: 'خطة اليوم', color: '#0B6FA8' },
  curtainClose:      { type: 'single', x: 1180, y: 300, glyph: '🚪', label: 'إغلاق الستارة', color: '#0B6FA8' },
  painTwinge:        { type: 'single', x: 420, y: 330, glyph: '😣', label: 'إرهاق خفيف', color: '#F2924A' },
  painPulseIcon:     { type: 'single', x: 420, y: 330, glyph: '📍', label: 'الألم حول الجرح', color: '#E24B41' },
  bodyMovementPain:  { type: 'single', x: 420, y: 330, glyph: '🤕', label: 'يزيد مع الحركة', color: '#E24B41' },
  painScaleIntro:    { type: 'single', x: 420, y: 330, glyph: '🔢', label: 'مقياس 0 إلى 10', color: '#0B6FA8' },
  painScaleValue6:   { type: 'single', x: 420, y: 330, glyph: '6️⃣', label: 'شدة الألم الآن', color: '#E24B41' },
  pillowRelief:      { type: 'single', x: 420, y: 330, glyph: '🛏️', label: 'إسناد بمخدة', color: '#15A678' },
  painScaleValue3:   { type: 'single', x: 420, y: 330, glyph: '3️⃣', label: 'بعد المسكن', color: '#15A678' },
  fileNote:          { type: 'single', x: 1180, y: 300, glyph: '📝', label: 'تسجيل في الملف', color: '#0B6FA8' },
  symptomTimeline:   { type: 'multi', x: 760, y: 260, color: '#0B6FA8', items: [
    { glyph: '📍', label: 'حول السرة' }, { glyph: '➡️', label: 'لأسفل يمين' }, { glyph: '📈', label: 'اشتد الألم' },
  ] },
  feverIcon:         { type: 'single', x: 420, y: 330, glyph: '🤒', label: 'حرارة', color: '#E24B41' },
  vomitIcon:         { type: 'single', x: 420, y: 330, glyph: '🤢', label: 'رجوع مرتين', color: '#F2924A' },
  appetiteDownIcon:  { type: 'single', x: 420, y: 330, glyph: '🍽️', label: 'فقدان الشهية', color: '#F2924A' },
  patientFileCheckmark:{ type: 'single', x: 1180, y: 300, glyph: '✅', label: 'مطابق للملف', color: '#15A678' },
  feverWarningIcon:  { type: 'single', x: 1030, y: 450, glyph: '🌡️', label: 'حرارة أعلى من الطبيعي', color: '#E24B41' },
  inflammationIcons: { type: 'multi', x: 560, y: 260, color: '#E24B41', items: [
    { glyph: '🔥', label: 'حرارة موضعية' }, { glyph: '🔴', label: 'احمرار' }, { glyph: '🧪', label: 'صديد' }, { glyph: '👃', label: 'ريحة وحشة' },
  ] },
  respirationWave:   { type: 'wave', x: 1030, y: 500, color: '#4FE3C1', label: 'التنفس 20/د' },
  mealTray:          { type: 'single', x: 420, y: 330, glyph: '🍲', label: 'وجبات خفيفة', color: '#0B6FA8' },
  fluidGlass:        { type: 'single', x: 420, y: 330, glyph: '🥤', label: 'لتر سوائل', color: '#0B6FA8' },
  fluidGlassFill:    { type: 'single', x: 420, y: 330, glyph: '💧', label: 'زيادة لـ 1.5 لتر', color: '#15A678' },
  bathroomIcon:      { type: 'single', x: 420, y: 330, glyph: '🚽', label: 'الإخراج', color: '#0B6FA8' },
  comparisonChart:   { type: 'single', x: 1180, y: 300, glyph: '📊', label: 'مقارنة بالمعدل الطبيعي', color: '#0B6FA8' },
  sleepIcon:         { type: 'single', x: 420, y: 330, glyph: '😴', label: '٥ ساعات نوم', color: '#0B6FA8' },
  medScheduleTimeline:{ type: 'single', x: 1180, y: 300, glyph: '🗓️', label: 'تنظيم مواعيد الأدوية', color: '#0B6FA8' },
  noAllergyIcon:     { type: 'single', x: 420, y: 330, glyph: '🚫', label: 'لا حساسية / لا نقل دم', color: '#15A678' },
  familyHistoryIcon: { type: 'single', x: 1180, y: 300, glyph: '👪', label: 'التاريخ العائلي', color: '#0B6FA8' },
  pillowSplintDemo:  { type: 'single', x: 420, y: 330, glyph: '🧷', label: 'إسناد الجرح بالمخدة', color: '#15A678' },
  warningSignsChecklist: { type: 'multi', x: 800, y: 250, color: '#E24B41', items: [
    { glyph: '⚠️', label: 'وجع مفاجئ شديد' }, { glyph: '🎈', label: 'انتفاخ جديد' }, { glyph: '🤮', label: 'رجوع متكرر' },
    { glyph: '🌡️', label: 'ارتفاع حرارة' }, { glyph: '🩸', label: 'نزيف أو صديد' }, { glyph: '🫁', label: 'ضيق نفس / تورم رجل' },
  ] },
  summaryTimeline:   { type: 'single', x: 1180, y: 300, glyph: '🗂️', label: 'تلخيص الخطة الكاملة', color: '#0B6FA8' },
  callBellIcon:      { type: 'single', x: 420, y: 330, glyph: '🔔', label: 'جرس الاستدعاء', color: '#0B6FA8' },
  doorExit:          { type: 'single', x: 1300, y: 300, glyph: '🚪', label: 'مغادرة الغرفة', color: '#0B6FA8' },
};

export function createGenericGraphic(key, gsap) {
  const def = GRAPHIC_DEFS[key];
  if (!def) return null;
  if (def.type === 'multi') return buildMulti(gsap, def);
  if (def.type === 'wave') return buildWave(gsap, def);
  return buildSingle(gsap, def);
}
