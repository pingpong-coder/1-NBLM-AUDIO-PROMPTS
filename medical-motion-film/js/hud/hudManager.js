// =============================================================================
// HUD Manager — screen-locked medical broadcast overlay: Patient File,
// Vitals Monitor, Pain Scale, Medication Cards, Checklist, Warning chips and
// the overall progress indicator.
// =============================================================================

import { el } from '../engine/svgHelpers.js';
import { buildMedicationPanel } from '../graphics/medicationGraphics.js';

const CHECKLIST_ITEMS = [
  { tag: 'confirm', label: 'التحقق من الهوية والموافقة' },
  { tag: 'infection-watch', label: 'مراقبة علامات الالتهاب' },
  { tag: 'fluids-goal', label: 'زيادة السوائل تدريجيًا' },
  { tag: 'elimination', label: 'متابعة الإخراج' },
  { tag: 'sleep-plan', label: 'تنظيم مواعيد النوم' },
  { tag: 'splinting', label: 'إسناد الجرح' },
  { tag: 'breathing', label: 'تمارين التنفس العميق' },
  { tag: 'mobilization', label: 'المشي المبكر' },
  { tag: 'warning-signs', label: 'معرفة علامات الخطر' },
  { tag: 'full-summary', label: 'تلخيص خطة الرعاية' },
];

export class HudManager {
  constructor(hudRoot, gsap) {
    this.hudRoot = hudRoot;
    this.gsap = gsap;
    this.cards = {};
    this._achievedTags = new Set();
    this._build();
  }

  _card(id, extraClass = '') {
    const node = el('div', { class: `hud-card ${extraClass}`, id: `hud-${id}` });
    this.hudRoot.appendChild(node);
    this.cards[id] = node;
    return node;
  }

  _build() {
    // Patient File -----------------------------------------------------
    const file = this._card('patientFile');
    file.innerHTML = `<h4><span class="dot"></span> ملف المريضة</h4>`;
    this.fileRows = {
      name: this._fileRow(file, 'الاسم', '—'),
      day: this._fileRow(file, 'اليوم بعد العملية', '—'),
      match: this._fileRow(file, 'مطابقة السوار', '—'),
      family: this._fileRow(file, 'تاريخ عائلي', '—'),
    };

    // Vitals Monitor -----------------------------------------------------
    const vitals = this._card('vitalsMonitor');
    vitals.innerHTML = `
      <h4><span class="dot"></span> مراقبة العلامات الحيوية</h4>
      <div class="vital-grid">
        <div class="vital-item"><div class="vital-label">الحرارة</div><div class="vital-value" data-k="temp">--</div><div class="vital-unit">°C</div></div>
        <div class="vital-item"><div class="vital-label">النبض</div><div class="vital-value" data-k="hr">--</div><div class="vital-unit">BPM</div></div>
        <div class="vital-item"><div class="vital-label">التنفس</div><div class="vital-value" data-k="rr">--</div><div class="vital-unit">/دقيقة</div></div>
        <div class="vital-item"><div class="vital-label">الضغط</div><div class="vital-value" data-k="bp">--/--</div><div class="vital-unit">mmHg</div></div>
      </div>`;
    this.vitalEls = {
      temp: vitals.querySelector('[data-k="temp"]'),
      hr: vitals.querySelector('[data-k="hr"]'),
      rr: vitals.querySelector('[data-k="rr"]'),
      bp: vitals.querySelector('[data-k="bp"]'),
    };

    // Pain Scale -----------------------------------------------------
    const pain = this._card('painScale');
    pain.innerHTML = `
      <h4><span class="dot"></span> مقياس الألم (0 - 10)</h4>
      <div class="pain-scale-bar"><div class="pain-scale-marker" style="inset-inline-start:0%"></div></div>
      <div class="pain-scale-labels"><span>0 — لا يوجد ألم</span><span>10 — أشد ألم</span></div>
      <div class="pain-scale-value">0</div>`;
    this.painMarker = pain.querySelector('.pain-scale-marker');
    this.painValueEl = pain.querySelector('.pain-scale-value');

    // Medication Panel -----------------------------------------------------
    const meds = this._card('medicationPanel');
    meds.innerHTML = `<h4><span class="dot"></span> بطاقات الأدوية</h4>`;
    this.medicationPanel = buildMedicationPanel(meds, this.gsap);

    // Checklist -----------------------------------------------------
    const checklist = this._card('checklist');
    checklist.innerHTML = `<h4><span class="dot"></span> خطة الرعاية اليوم</h4>`;
    this.checklistItems = {};
    CHECKLIST_ITEMS.forEach(item => {
      const row = el('div', { class: 'checklist-item' });
      row.innerHTML = `<span class="box"></span><span>${item.label}</span>`;
      checklist.appendChild(row);
      this.checklistItems[item.tag] = row;
    });
  }

  _fileRow(container, label, value) {
    const row = el('div', { class: 'file-row' });
    row.innerHTML = `<span>${label}</span><b class="val">${value}</b>`;
    container.appendChild(row);
    return row.querySelector('.val');
  }

  _show(id) { this.cards[id]?.classList.add('visible'); }
  _hide(id) { this.cards[id]?.classList.remove('visible'); }

  /** Called every frame with the current line, scene hud keys, and localProgress. */
  update(line, sceneHudKeys, t) {
    // Visibility: a card is visible if the current scene references it.
    Object.keys(this.cards).forEach(id => {
      if (sceneHudKeys.includes(id)) this._show(id); else this._hide(id);
    });

    // --- Patient File progressive reveal ---
    if (t >= 14) this.fileRows.name.textContent = 'منى أحمد حسن';
    if (t >= 17) this.fileRows.day.textContent = 'اليوم الثالث بعد استئصال الزائدة الدودية';
    if (t >= 17) this.fileRows.match.textContent = 'مطابق ✓';
    if (t >= 250) this.fileRows.family.textContent = 'الأم: ضغط وسكر مضبوط';

    // --- Vitals numbers ---
    if (t >= 99) {
      if (t >= 100) this.vitalEls.temp.textContent = '37.8';
      if (t >= 100) this.vitalEls.hr.textContent = '92';
      if (t >= 100) this.vitalEls.rr.textContent = '20';
      if (t >= 100) this.vitalEls.bp.textContent = '118/76';
      this.vitalEls.temp.classList.toggle('flag', t >= 122);
    }

    // --- Pain scale ---
    const pain = this._painLevelAt(t);
    this.painMarker.style.insetInlineStart = `${pain * 10}%`;
    this.painValueEl.textContent = Math.round(pain);

    // --- Medication cards ---
    (line.graphics || []).forEach(g => {
      if (g.startsWith('medCard')) this.medicationPanel.show(g);
    });

    // --- Checklist completion ---
    (line.hud || []).forEach(h => {
      const [, tag] = h.split(':');
      if (tag && this.checklistItems[tag]) {
        this._achievedTags.add(tag);
      }
    });
    Object.entries(this.checklistItems).forEach(([tag, rowEl]) => {
      rowEl.classList.toggle('done', this._achievedTags.has(tag));
    });
  }

  /** Continuous pain-level curve (0-10) across the whole film, used both for
   * the HUD pain-scale marker and the patient's facial expression. */
  _painLevelAt(t) {
    const kf = [
      [0, 0], [40, 2], [47, 4], [63, 5], [70, 6], [77, 3],
      [184, 3.5], [309, 4], [327, 5.2], [345, 3], [381, 1.5],
    ];
    if (t <= kf[0][0]) return kf[0][1];
    for (let i = 0; i < kf.length - 1; i++) {
      const [t0, v0] = kf[i];
      const [t1, v1] = kf[i + 1];
      if (t >= t0 && t <= t1) {
        const p = (t - t0) / (t1 - t0);
        return v0 + (v1 - v0) * p;
      }
    }
    return kf[kf.length - 1][1];
  }
}
