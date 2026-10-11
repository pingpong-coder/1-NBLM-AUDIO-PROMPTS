/**
 * hud/icons.js
 * ------------------------------------------------------------------
 * Small reusable inline-SVG icon markup for the medical HUD cards.
 * Kept as plain markup strings (not DOM nodes) because the HUD layer
 * is an HTML overlay rendered with innerHTML for simplicity; GSAP then
 * selects the resulting elements by class/id to animate them.
 */

export const thermometerIcon = () => `
<svg viewBox="0 0 40 100" class="icon-thermo">
  <rect x="15" y="6" width="10" height="62" rx="5" fill="#eef4f6" stroke="#9fb3bb" stroke-width="2"/>
  <circle cx="20" cy="78" r="14" fill="#eef4f6" stroke="#9fb3bb" stroke-width="2"/>
  <rect class="thermo-fill" x="17" y="60" width="6" height="10" fill="#e05a5a"/>
  <circle class="thermo-bulb" cx="20" cy="78" r="9" fill="#e05a5a"/>
</svg>`;

export const bpCuffIcon = () => `
<svg viewBox="0 0 120 90" class="icon-bp">
  <rect x="10" y="30" width="70" height="34" rx="10" fill="#bfe3ee" stroke="#8fc6d6" stroke-width="2" class="bp-cuff"/>
  <rect x="84" y="38" width="24" height="18" rx="4" fill="#2ea7b0"/>
  <circle cx="96" cy="47" r="3" fill="#ffffff"/>
</svg>`;

export const ecgHeartIcon = () => `
<svg viewBox="0 0 120 60" class="icon-ecg">
  <path class="ecg-trace" d="M0 30 L28 30 L36 8 L46 52 L56 30 L120 30"
    fill="none" stroke="#48c78e" stroke-width="3"/>
  <path class="ecg-heart" d="M30 46 C 22 36, 6 38, 6 26 C 6 16, 20 12, 30 24 C 40 12, 54 16, 54 26 C 54 38, 38 36, 30 46 Z"
    fill="#e05a5a" transform="translate(60,4) scale(0.55)"/>
</svg>`;

export const lungsIcon = () => `
<svg viewBox="0 0 160 120" class="icon-lungs">
  <path d="M80 10 L80 50" stroke="#9fb3bb" stroke-width="5" fill="none"/>
  <path class="lung-left" d="M80 50 Q40 50 30 85 Q22 112 45 112 Q68 112 72 85 Q75 65 80 50 Z" fill="#8fd0e6"/>
  <path class="lung-right" d="M80 50 Q120 50 130 85 Q138 112 115 112 Q92 112 88 85 Q85 65 80 50 Z" fill="#8fd0e6"/>
  <g class="lung-alveoli-left"><circle cx="48" cy="90" r="6" fill="#bfe7ee"/><circle cx="60" cy="98" r="5" fill="#bfe7ee"/></g>
  <g class="lung-alveoli-right"><circle cx="112" cy="90" r="6" fill="#bfe7ee"/><circle cx="100" cy="98" r="5" fill="#bfe7ee"/></g>
</svg>`;

export const painFaceIcons = ['😌', '🙂', '😐', '😕', '😣', '😖'];

export const warningTriangle = () => `
<svg viewBox="0 0 40 36" class="icon-warning"><path d="M20 2 L38 33 L2 33 Z" fill="#e05a5a"/>
<rect x="18" y="13" width="4" height="12" fill="#ffffff"/><circle cx="20" cy="28" r="2.2" fill="#ffffff"/></svg>`;

export const bellIcon = () => `
<svg viewBox="0 0 40 40" class="icon-bell"><path d="M20 4 C12 4 10 12 10 18 L10 24 L6 30 L34 30 L30 24 L30 18 C30 12 28 4 20 4 Z" fill="#2ea7b0"/>
<circle cx="20" cy="34" r="3" fill="#2ea7b0"/></svg>`;

export const drainBagIcon = () => `
<svg viewBox="0 0 60 80" class="icon-drain"><path d="M15 10 L45 10 L45 45 Q45 60 30 60 Q15 60 15 45 Z" fill="#eef4f6" stroke="#9fb3bb" stroke-width="2"/>
<rect class="drain-fluid" x="18" y="42" width="24" height="14" fill="#e3a9a0"/></svg>`;
