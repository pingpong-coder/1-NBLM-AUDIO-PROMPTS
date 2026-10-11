/**
 * hud/hudManager.js
 * ------------------------------------------------------------------
 * Drives every "Motion Graphic HUD" element requested in the brief:
 * Vitals Monitor, Pain Scale, Medication Cards, Checklist, Timeline,
 * Warning Icons, Progress Indicators, Patient File, Lab-style panels.
 *
 * Every clinical action mentioned in the dialogue is rendered as a
 * genuine small motion graphic (never just plain text): thermometer
 * reading, inflating BP cuff, ECG heartbeat, pain scale marker,
 * three-layer wound cross-section, antibiotic "reduces bacteria"
 * animation, breathing lungs, sit→stand→walk ambulation, etc.
 */

/* global gsap */
import {
  thermometerIcon, bpCuffIcon, ecgHeartIcon, lungsIcon, painFaceIcons,
  warningTriangle, bellIcon, drainBagIcon,
} from './icons.js';

function card(innerHtml, extraClass = '') {
  return `<div class="hud-card ${extraClass}">${innerHtml}</div>`;
}

function listRows(items, checked = false) {
  return `<ul class="hud-list">${items.map((t, i) => `
    <li class="hud-list-item" style="transition-delay:${i * 0.08}s">
      <span class="hud-tick ${checked ? 'is-checked' : ''}">✓</span><span>${t}</span>
    </li>`).join('')}</ul>`;
}

const RENDERERS = {
  handwash: () => card(`
    <h4>تعقيم اليدين</h4>
    <div class="handwash-anim"><div class="hw-hand"></div><div class="hw-bubble b1"></div><div class="hw-bubble b2"></div><div class="hw-bubble b3"></div></div>
    <p class="hud-sub">إجراء السلامة الأول قبل أي تواصل مباشر مع المريضة</p>
  `, 'hud-handwash'),

  patientFile: (p) => card(`
    <h4>ملف المريضة</h4>
    <div class="file-row"><span class="file-label">${p.field === 'name' ? 'الاسم' : p.field === 'wristband' ? 'سوار التعريف' : p.field === 'surgeonDecision' ? 'القرار الطبي' : p.field === 'history' ? 'التاريخ المرضي' : 'ملاحظة'}</span>
    <span class="file-value">${p.value || 'جاري المطابقة…'}</span></div>
    <div class="file-check">✔ مطابق</div>
  `, 'hud-file'),

  checklist: (p) => card(`
    <h4>خطة اليوم</h4>
    ${listRows(p.items, !!p.confirm)}
  `, 'hud-checklist'),

  painPulseHint: () => card(`<div class="pulse-badge">⚠ إحساس بألم موضعي</div>`, 'hud-badge'),

  motionTriggers: (p) => card(`
    <h4>الوجع يزيد عند</h4>
    <div class="trigger-row">${p.triggers.map((t) => `<span class="trigger-chip">→ ${t}</span>`).join('')}</div>
  `, 'hud-triggers'),

  painScale: (p) => card(`
    <h4>مقياس الألم (0–10)</h4>
    <div class="pain-scale-track">
      <div class="pain-scale-fill"></div>
      <div class="pain-scale-marker" data-value="${p.value ?? ''}">${p.value ?? ''}</div>
    </div>
    <div class="pain-scale-faces">${painFaceIcons.map((f) => `<span>${f}</span>`).join('')}</div>
  `, 'hud-pain-scale'),

  symptomTimeline: (p) => card(`
    <h4>تسلسل الأعراض قبل الدخول</h4>
    <div class="symptom-line"><div class="symptom-progress"></div></div>
    ${listRows(p.steps)}
  `, 'hud-symptom-timeline'),

  vitalsSequence: (p) => card(`
    <h4>قياس العلامات الحيوية</h4>
    <div class="vitals-steps">
      ${p.steps.map((s) => `
        <div class="vital-step" data-tool="${s.tool}">
          <div class="vital-icon">
            ${s.tool === 'thermometer' ? thermometerIcon() : s.tool === 'pulse' ? ecgHeartIcon() : s.tool === 'bloodPressure' ? bpCuffIcon() : lungsIcon()}
          </div>
          <div class="vital-reading">${s.reading}</div>
          <div class="vital-status status-${s.status}">${s.status === 'normal' ? '✔ طبيعي' : '▲ مرتفع قليلًا'}</div>
          ${s.note ? `<div class="vital-note">${s.note}</div>` : ''}
        </div>`).join('')}
    </div>
  `, 'hud-vitals-sequence'),

  vitalsMonitor: () => card(`
    <h4>شاشة المراقبة</h4>
    <div class="monitor-grid">
      <div>🌡️ 37.8°C</div><div>❤️ 92/min</div><div>🫁 20/min</div><div>🩸 118/76</div>
    </div>
  `, 'hud-monitor'),

  warningIcon: (p) => card(`
    <h4>${p.level === 'alert' ? 'علامات يجب الإبلاغ عنها فورًا' : 'تحت المراقبة'}</h4>
    <div class="warning-grid level-${p.level}">
      ${(p.items || [p.label]).map((t) => `<div class="warning-chip">${warningTriangle()}<span>${t}</span></div>`).join('')}
    </div>
  `, `hud-warning level-${p.level}`),

  infectionWarning: (p, secondary) => card(`
    <h4>علامات الالتهاب المحتملة</h4>
    <div class="infection-icons">
      ${p.icons.map((t) => `<div class="infection-chip">${warningTriangle()}<span>${t}</span></div>`).join('')}
    </div>
    ${secondary ? `
      <div class="drain-panel">
        ${drainBagIcon()}
        <div class="drain-stats">
          <div>الكمية: ${secondary.params.volume}</div>
          <div>اللون: ${secondary.params.color === 'serosanguinous' ? 'سائل خفيف ممزوج بدم بسيط' : secondary.params.color}</div>
          <div>المدة: آخر ${secondary.params.hours} ساعة</div>
          <div>الأنبوب: ${secondary.params.tubeStatus}</div>
        </div>
      </div>` : ''}
  `, 'hud-infection'),

  woundCrossSection: (p) => card(p.mode === 'hint-throb' ? `
      <div class="wound-hint">◎ منطقة الجرح</div>
    ` : `
      <h4>فحص الجرح — تكبير سينمائي</h4>
      <div class="wound-location">${p.location || ''}</div>
      <div class="wound-cross-section">
        <div class="wound-layer layer-skin">الجلد</div>
        <div class="wound-layer layer-sutures">${(p.layers || []).includes('غرز') ? 'الغرز' : ''}</div>
        <div class="wound-layer layer-redness">احمرار خفيف</div>
        <div class="wound-layer layer-exudate">إفراز خفيف على الشاش</div>
      </div>
  `, p.mode === 'hint-throb' ? 'hud-wound-hint' : 'hud-wound'),

  nutritionCard: (p) => card(`
    <h4>التغذية والسوائل</h4>
    ${p.meals ? `<div class="hud-row">عدد الوجبات: ${p.meals} (${p.portion})</div>` : ''}
    <div class="hud-row">السوائل: ${p.fluids}${p.targetFluids ? ` → <strong>${p.targetFluids}</strong>` : ''}</div>
    ${p.animateTarget ? `<div class="progress-track"><div class="progress-fill"></div></div>` : ''}
  `, 'hud-nutrition'),

  eliminationCard: (p) => card(`
    <h4>الإخراج</h4>
    <div class="hud-row">البراز: ${p.bowel}${p.baselineBowel ? ` (المعتاد: ${p.baselineBowel})` : ''}</div>
    <div class="hud-row">البول: ${p.urine}${p.baselineUrine ? ` (المعتاد: ${p.baselineUrine})` : ''}</div>
  `, 'hud-elimination'),

  sleepCard: (p) => card(`
    <h4>النوم</h4>
    <div class="hud-row">الليلة: ${p.current} — المعتاد: ${p.baseline}</div>
    <div class="hud-row small">السبب: ${p.cause}</div>
  `, 'hud-sleep'),

  medicineCard: (p) => card(`
    <h4>الأدوية</h4>
    <div class="medicine-cards">
      ${p.cards.map((m) => `
        <div class="medicine-card type-${m.type}">
          <div class="medicine-name">${m.name}</div>
          <div class="medicine-dose">${m.dose}</div>
          ${m.note ? `<div class="medicine-note">${m.note}</div>` : ''}
        </div>`).join('')}
    </div>
    ${p.animation === 'reduce-bacteria' ? `
      <div class="bacteria-anim"><span class="bact b1"></span><span class="bact b2"></span><span class="bact b3"></span><span class="bact b4"></span></div>
      <div class="hud-row small">${p.note || ''}</div>` : ''}
  `, 'hud-medicine'),

  splintingDemo: () => card(`
    <h4>تقنية إسناد الجرح</h4>
    <div class="splint-anim"><div class="splint-pillow"></div><div class="splint-arm left"></div><div class="splint-arm right"></div></div>
    <p class="hud-sub">اسندي الجرح بالمخدة عند الكحة أو الحركة</p>
  `, 'hud-splint'),

  breathingLungs: (p) => card(`
    <h4>تمارين التنفس العميق</h4>
    <div class="lungs-anim">${lungsIcon()}</div>
    <div class="breath-phases">${p.phases.map((ph) => `<span class="breath-phase">${ph}</span>`).join(' ← ')}</div>
    <div class="hud-row small">${p.repeat} مرات ${p.frequency}</div>
  `, 'hud-breathing'),

  ambulationSequence: (p, secondary) => card(`
    <h4>برنامج الحركة المبكرة</h4>
    <div class="ambulation-steps">
      ${p.steps.map((s) => `<div class="ambulation-step"><span class="amb-arrow">→</span>${s}</div>`).join('')}
    </div>
    <div class="hud-row small">الفائدة: ${p.benefits.join(' • ')}</div>
    ${secondary ? `<div class="lungs-anim small">${lungsIcon()}</div>` : ''}
  `, 'hud-ambulation'),

  summaryTimeline: (p) => card(`
    <h4>ملخص خطة الرعاية</h4>
    <div class="summary-line"><div class="summary-progress"></div></div>
    ${listRows(p.items, true)}
  `, 'hud-summary'),

  callBell: () => card(`
    <div class="bell-anim">${bellIcon()}</div>
    <p class="hud-sub">دوسي على الجرس في أي وقت</p>
  `, 'hud-bell'),
};

export class HudManager {
  constructor(container) {
    this.primary = container.querySelector('#hud-primary');
    this.secondary = container.querySelector('#hud-secondary');
    this._activeId = null;
  }

  show(spec) {
    if (!spec) { this.hide(); return; }
    if (spec.id === this._activeId) return; // already showing
    this._activeId = spec.id;
    const render = RENDERERS[spec.id];
    if (!render) { this.hide(); return; }

    const html = render(spec.params || {}, spec.secondary || null);
    this._swap(this.primary, html);
    this._animateIn(this.primary);
    this._postAnimate(spec, this.primary);
  }

  hide() {
    this._activeId = null;
    this._swap(this.primary, '');
    this._swap(this.secondary, '');
  }

  _swap(container, html) {
    if (!container) return;
    gsap.to(container, {
      opacity: 0, duration: 0.25, onComplete: () => {
        container.innerHTML = html;
      },
    });
  }

  _animateIn(container) {
    gsap.fromTo(container, { opacity: 0, y: 14, scale: 0.97 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.5, delay: 0.28, ease: 'power2.out',
    });
    gsap.utils.toArray(container.querySelectorAll('.hud-list-item')).forEach((li, i) => {
      gsap.fromTo(li, { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.35, delay: 0.4 + i * 0.09, ease: 'power2.out' });
    });
  }

  _postAnimate(spec, root) {
    const t = gsap.delayedCall(0.3, () => {
      switch (spec.id) {
        case 'painScale': {
          const marker = root.querySelector('.pain-scale-marker');
          const fill = root.querySelector('.pain-scale-fill');
          const v = spec.params.value;
          if (marker && v != null) {
            gsap.to(fill, { width: `${v * 10}%`, duration: 0.8, ease: 'power2.out' });
            gsap.to(marker, { left: `${v * 10}%`, duration: 0.8, ease: 'back.out(1.4)' });
          }
          break;
        }
        case 'vitalsSequence': {
          const steps = root.querySelectorAll('.vital-step');
          gsap.fromTo(steps, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.35, ease: 'power2.out' });
          root.querySelectorAll('.thermo-fill').forEach((f) => gsap.fromTo(f, { height: 10 }, { height: 34, y: -24, duration: 1, ease: 'power2.out' }));
          root.querySelectorAll('.icon-ecg .ecg-trace').forEach((p) => {
            const len = p.getTotalLength();
            gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'none', repeat: -1 });
          });
          root.querySelectorAll('.icon-ecg .ecg-heart').forEach((h) => gsap.to(h, { scale: 1.18, duration: 0.45, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 50%' }));
          root.querySelectorAll('.bp-cuff').forEach((c) => gsap.fromTo(c, { scaleX: 0.85 }, { scaleX: 1.08, duration: 1, ease: 'sine.inOut', yoyo: true, repeat: 1, transformOrigin: '50% 50%' }));
          break;
        }
        case 'nutritionCard': {
          const fill = root.querySelector('.progress-fill');
          if (fill) gsap.fromTo(fill, { width: '66%' }, { width: '100%', duration: 1.1, ease: 'power2.out' });
          break;
        }
        case 'medicineCard': {
          const cards = root.querySelectorAll('.medicine-card');
          gsap.fromTo(cards, { opacity: 0, rotateY: -40 }, { opacity: 1, rotateY: 0, duration: 0.55, stagger: 0.2, ease: 'power2.out' });
          root.querySelectorAll('.bact').forEach((b, i) => gsap.to(b, { scale: 0.2, opacity: 0, duration: 1.4, delay: 0.6 + i * 0.2, ease: 'power2.in', repeat: -1, repeatDelay: 1 }));
          break;
        }
        case 'breathingLungs': {
          root.querySelectorAll('.lung-left, .lung-right').forEach((l) => gsap.to(l, { scale: 1.14, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
          const phases = root.querySelectorAll('.breath-phase');
          gsap.fromTo(phases, { opacity: 0.3 }, { opacity: 1, duration: 0.5, stagger: 1.1, repeat: -1, repeatDelay: 1 });
          break;
        }
        case 'ambulationSequence': {
          const steps = root.querySelectorAll('.ambulation-step');
          gsap.fromTo(steps, { opacity: 0.3, x: -10 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.5 });
          break;
        }
        case 'symptomTimeline': {
          const prog = root.querySelector('.symptom-progress');
          if (prog) gsap.fromTo(prog, { width: 0 }, { width: '100%', duration: 1.6, ease: 'power1.inOut' });
          break;
        }
        case 'summaryTimeline': {
          const prog = root.querySelector('.summary-progress');
          if (prog) gsap.fromTo(prog, { width: 0 }, { width: '100%', duration: 2, ease: 'power1.inOut' });
          break;
        }
        case 'infectionWarning': {
          root.querySelectorAll('.infection-chip').forEach((c, i) => gsap.to(c, { scale: 1.06, duration: 0.5, delay: i * 0.1, yoyo: true, repeat: 3, ease: 'sine.inOut' }));
          break;
        }
        case 'warningIcon': {
          if (spec.params.level === 'alert') {
            gsap.to(root, { boxShadow: '0 0 0 4px rgba(224,90,90,0.35)', duration: 0.5, yoyo: true, repeat: 5 });
          }
          break;
        }
        case 'callBell': {
          gsap.to(root.querySelector('.bell-anim'), { rotation: 8, duration: 0.25, yoyo: true, repeat: 7, transformOrigin: '50% 0%', ease: 'sine.inOut' });
          break;
        }
        case 'splintingDemo': {
          gsap.to(root.querySelector('.splint-pillow'), { scale: 1.08, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 50%' });
          break;
        }
        default: break;
      }
    });
    return t;
  }
}
