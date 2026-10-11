// =============================================================================
// Medication Graphics — Medicine Cards with a micro "bacteria reduction"
// motion graphic for the two antibiotics (Ceftriaxone / Metronidazole).
// =============================================================================

import { el } from '../engine/svgHelpers.js';

export const MED_DEFS = {
  medCardCeftriaxone: {
    name: 'سيفترياكسون (Ceftriaxone)', dose: '1 جرام', freq: 'كل 12 ساعة', antibiotic: true,
    purpose: 'مضاد حيوي يعالج العدوى ويمنع انتشارها',
    icon: '💊',
  },
  medCardMetronidazole: {
    name: 'ميترونيدازول (Metronidazole)', dose: '500 مللي جرام', freq: 'كل 8 ساعات', antibiotic: true,
    purpose: 'مضاد حيوي يعالج العدوى ويمنع انتشارها',
    icon: '💊',
  },
  medCardParacetamol: {
    name: 'باراسيتامول (Paracetamol)', dose: '1 جرام وريدي', freq: 'كل 8 ساعات', antibiotic: false,
    purpose: 'يخفف الألم والحرارة',
    icon: '🩹',
  },
  medCardPantoprazole: {
    name: 'بانتوبرازول (Pantoprazole)', dose: '40 مللي جرام', freq: 'مرة واحدة يوميًا', antibiotic: false,
    purpose: 'يحمي المعدة',
    icon: '🛡️',
  },
};

export function buildMedicationPanel(container, gsap) {
  const rows = {};
  Object.entries(MED_DEFS).forEach(([key, def]) => {
    const row = el('div', { class: 'med-card' });
    const iconWrap = el('div', { class: 'icon' });
    iconWrap.style.fontSize = '26px';
    iconWrap.style.display = 'flex';
    iconWrap.style.alignItems = 'center';
    iconWrap.style.justifyContent = 'center';
    iconWrap.textContent = def.icon;

    const info = el('div', { class: 'info' });
    const name = el('b', { text: def.name });
    const details = el('span', { text: `${def.dose} — ${def.freq} — ${def.purpose}` });
    info.append(name, details);
    row.append(iconWrap, info);
    container.appendChild(row);
    rows[key] = { row, iconWrap, pulsed: false };
  });

  return {
    rows,
    show(key) {
      const r = rows[key];
      if (!r) return;
      r.row.classList.add('visible');
      if (MED_DEFS[key].antibiotic && !r.pulsed) {
        r.pulsed = true;
        // Bacteria-reduction micro animation: icon pulses and "shrinks the infection".
        gsap.fromTo(r.iconWrap, { scale: 0.6, rotate: -8 }, { scale: 1, rotate: 0, duration: 0.5, ease: 'back.out(2)' });
        gsap.to(r.iconWrap, { scale: 1.12, duration: 0.5, repeat: 3, yoyo: true, delay: 0.5, ease: 'sine.inOut' });
      }
    },
    hideAll() {
      Object.values(rows).forEach(r => r.row.classList.remove('visible'));
    },
  };
}
