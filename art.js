'use strict';
/* Drawn illustrations (SVG strings). Labels inside a drawing come from the chosen language. */
(() => {
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg = (vb, body, cls = '') => `<svg class="art ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
const T = 'font-family="Inter,system-ui,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei,Noto Sans SC,sans-serif"';

/* small pieces */
const tree = (x, y, s = 1, crown = '#4f9a58', trunk = '#7a5233') =>
 `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 L-4 -46 H4 L6 0 Z" fill="${trunk}"/><circle cx="0" cy="-62" r="26" fill="${crown}"/><circle cx="-20" cy="-48" r="18" fill="${crown}"/><circle cx="20" cy="-48" r="18" fill="${crown}"/><circle cx="0" cy="-44" r="16" fill="#3d844a"/></g>`;
const coin = (x, y, r, label = '') =>
 `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#e7b84a"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#9a6b1f" stroke-width="${Math.max(2, r / 12)}"/><circle cx="${x}" cy="${y}" r="${r * 0.78}" fill="none" stroke="#c4902f" stroke-width="2" stroke-dasharray="2 5"/>${label ? `<text x="${x}" y="${y + r * 0.22}" text-anchor="middle" font-size="${r * 0.62}" font-weight="800" fill="#5a3d0c" ${T}>${esc(label)}</text>` : ''}</g>`;
const atom = (x, y, r, fill, label, sub = '', ink = '#fff') =>
 `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><text x="${x}" y="${y + r * 0.3}" text-anchor="middle" font-size="${r * 0.9}" font-weight="800" fill="${ink}" ${T}>${esc(label)}</text>${sub ? `<text x="${x}" y="${y + r + 20}" text-anchor="middle" font-size="16" font-weight="700" fill="#2d3e46" ${T}>${esc(sub)}</text>` : ''}</g>`;
const arrow = (x1, y, x2, col = '#56707b') => `<path d="M${x1} ${y} H${x2 - 8}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M${x2 - 12} ${y - 8} L${x2} ${y} L${x2 - 12} ${y + 8}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

const A = {};

/* Basics hero: a cloud of CO₂e weighing one tonne equals one credit coin. */
A.hero = () => svg('0 0 340 250',
 `<circle cx="170" cy="125" r="118" fill="#e3ebe7"/>
  <path d="M44 150c-20 0-30-26-12-38-6-24 22-40 40-26 8-24 46-26 56-2 20-6 36 10 30 28 16 6 14 38-10 38z" fill="#c9d6dc" stroke="#7f98a3" stroke-width="3"/>
  <text x="102" y="132" text-anchor="middle" font-size="30" font-weight="800" fill="#1f3d4a" ${T}>1 t</text>
  <text x="102" y="160" text-anchor="middle" font-size="20" font-weight="800" fill="#1f3d4a" ${T}>CO₂e</text>
  <text x="196" y="146" text-anchor="middle" font-size="44" font-weight="800" fill="#1f3d4a" ${T}>=</text>
  ${coin(268, 132, 52, '1')}
  <path d="M60 205h220" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>`);

/* What does the e mean: different gases converted into one unit. */
A.e = () => svg('0 0 300 150',
 `${atom(40, 46, 26, '#6d8792', 'CO₂')}${atom(40, 108, 26, '#a8794a', 'CH₄')}
  ${arrow(76, 46, 150)}${arrow(76, 108, 150)}
  <rect x="160" y="40" width="124" height="74" rx="12" fill="#1f3d4a"/>
  <text x="222" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" ${T}>tCO₂e</text>`);

/* A tree is not a credit. */
A.neq = () => svg('0 0 300 150',
 `<path d="M24 128h96" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>${tree(72, 128, 1.2)}
  <text x="160" y="96" text-anchor="middle" font-size="56" font-weight="800" fill="#b2442c" ${T}>≠</text>
  ${coin(238, 80, 42, '1')}`);

/* Step 1: tree weighed, times 0.47 gives carbon. */
A.step1 = () => svg('0 0 300 140',
 `<path d="M14 116h88" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>${tree(58, 116, 1)}
  <path d="M58 116c-6 8-16 12-26 14M58 116c6 8 16 12 26 14M58 116v16" stroke="#b08a5c" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${arrow(108, 70, 168)}<text x="138" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="#1f3d4a" ${T}>× 0.47</text>
  ${atom(222, 70, 34, '#3b3f42', 'C')}`);

/* Step 2: C + O + O = CO₂, 12 + 16 + 16 = 44. */
A.step2 = () => svg('0 0 300 140',
 `${atom(34, 58, 24, '#3b3f42', 'C', '12')}<text x="72" y="66" text-anchor="middle" font-size="26" font-weight="800" fill="#1f3d4a" ${T}>+</text>
  ${atom(108, 58, 22, '#c2412d', 'O', '16')}${atom(156, 58, 22, '#c2412d', 'O', '16')}
  ${arrow(186, 58, 222)}
  <g><circle cx="244" cy="58" r="15" fill="#c2412d"/><circle cx="284" cy="58" r="15" fill="#c2412d"/><circle cx="264" cy="58" r="20" fill="#3b3f42"/><text x="264" y="65" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" ${T}>C</text></g>
  <text x="264" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#2d3e46" ${T}>CO₂ = 44</text>`);

/* Buffer: at least 12% held back. */
A.buffer = (tx) => svg('0 0 300 90',
 `<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#f6dfae"/><path d="M0 0v8" stroke="#c9922e" stroke-width="3"/></pattern></defs>
  <rect x="8" y="16" width="250" height="40" rx="6" fill="#4f9a58"/><rect x="226" y="16" width="66" height="40" rx="6" fill="url(#hatch)" stroke="#c9922e" stroke-width="2"/>
  <text x="117" y="43" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" ${T}>≤ 88%</text>
  <text x="259" y="43" text-anchor="middle" font-size="16" font-weight="800" fill="#5c3f08" ${T}>≥ 12%</text>
  <text x="259" y="80" text-anchor="middle" font-size="14" font-weight="700" fill="#5c3f08" ${T}>${esc(tx('r6T'))}</text>`);

/* Stock, not credit: a tree holding CO₂ and a coin still to be earned. */
A.stock = () => svg('0 0 200 120',
 `<path d="M10 104h90" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>${tree(55, 104, 1)}
  <text x="55" y="66" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" ${T}>CO₂</text>
  <circle cx="150" cy="56" r="34" fill="none" stroke="#c9922e" stroke-width="3" stroke-dasharray="6 5"/>
  <text x="150" y="68" text-anchor="middle" font-size="34" font-weight="800" fill="#c9922e" ${T}>?</text>`);

/* Small line icons for the road, the data list and the result chain. */
const I = (body) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
A.icons = {
 measure: I('<path d="M24 44V20"/><circle cx="24" cy="13" r="9"/><path d="M14 30c3 3 17 3 20 0"/><path d="M14 30v4c3 3 17 3 20 0v-4"/>'),
 calc: I('<rect x="10" y="6" width="28" height="36" rx="4"/><path d="M15 13h18v7H15z"/><path d="M16 27h2M23 27h2M30 27h2M16 34h2M23 34h2M30 34h2"/>'),
 baseline: I('<path d="M6 42h36M6 42V8"/><path d="M10 34h28" stroke-dasharray="3 4"/><path d="M10 34c8-2 14-10 28-20"/>'),
 additional: I('<path d="M6 42h36"/><rect x="10" y="26" width="10" height="16"/><rect x="26" y="14" width="10" height="28"/><path d="M31 4v8M27 8h8"/>'),
 verify: I('<circle cx="20" cy="20" r="12"/><path d="M29 29l12 12"/><path d="M14 20l4 4 8-8"/>'),
 buffer: I('<path d="M24 5l16 6v12c0 10-7 17-16 20-9-3-16-10-16-20V11z"/><path d="M17 24h14"/>'),
 issue: I('<path d="M12 5h18l8 8v30H12z"/><path d="M30 5v8h8"/><circle cx="25" cy="29" r="6"/><path d="M21 34l-2 7 6-3 6 3-2-7"/>'),
 trade: I('<path d="M8 16h28l-7-7M40 32H12l7 7"/>'),
 species: I('<path d="M24 44V22"/><path d="M24 22c-10 0-16-6-16-14 10 0 16 6 16 14zM24 26c8 0 14-5 14-12-8 0-14 5-14 12z"/>'),
 age: I('<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="4"/>'),
 dbh: I('<path d="M18 44V4M30 44V4"/><path d="M16 24h16" stroke-dasharray="2 3"/><path d="M8 24h4M36 24h4"/><path d="M6 44h36"/>'),
 height: I('<path d="M30 44V12"/><circle cx="30" cy="10" r="7"/><path d="M10 6v38M6 10l4-4 4 4M6 40l4 4 4-4"/>'),
 density: I('<rect x="8" y="16" width="22" height="22" rx="2"/><path d="M8 16l8-8h22l-8 8M30 38l8-8V8"/><path d="M14 24h10M14 30h10"/>'),
 biomass: I('<path d="M24 8v6M10 14h28"/><path d="M10 14l-6 14h12zM38 14l-6 14h12z"/><path d="M18 42h12M24 14v28"/>'),
 cf: I('<circle cx="24" cy="24" r="17" fill="currentColor"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" stroke="none" font-family="Inter,system-ui,sans-serif">C</text>'),
 agb: I('<path d="M24 42V26"/><circle cx="24" cy="17" r="11"/><path d="M8 42h32"/>'),
 bgb: I('<path d="M6 12h36"/><path d="M24 12v10M24 22c-5 4-10 8-14 16M24 22c5 4 10 8 14 16M24 22v18"/>'),
 total: I('<path d="M24 6v6M8 12h32"/><path d="M8 12l-5 12h10zM40 12l-5 12h10z"/><path d="M24 12v28M16 40h16"/>'),
 carbon: I('<circle cx="24" cy="24" r="17" fill="currentColor"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" stroke="none" font-family="Inter,system-ui,sans-serif">C</text>'),
 co2: I('<path d="M12 36c-6 0-9-7-5-11-1-7 6-11 11-7 3-7 14-7 16 0 6-1 10 4 8 9 5 2 4 9-2 9z"/>')
};

/* How to measure the girth: tape at 1.3 m, and above a buttress. */
A.girth = (tx) => svg('0 -12 340 242',
 `<path d="M10 210h320" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 210 L66 40 H96 L102 210 Z" fill="#8a603b"/><circle cx="81" cy="30" r="34" fill="#4f9a58"/>
  <ellipse cx="81" cy="112" rx="21" ry="6" fill="none" stroke="#e0b44c" stroke-width="5"/>
  <path d="M120 210V112" stroke="#1f3d4a" stroke-width="3"/><path d="M114 118l6-6 6 6M114 204l6 6 6-6" fill="none" stroke="#1f3d4a" stroke-width="3"/>
  <text x="128" y="166" font-size="18" font-weight="800" fill="#1f3d4a" ${T}>1.3 m</text>
  <text x="128" y="104" font-size="15" font-weight="800" fill="#7a5418" ${T}>${esc(tx('artTape'))}</text><path d="M126 106l-20 4" stroke="#7a5418" stroke-width="2"/>
  <path d="M202 210c-30 0-36-8-26-14 10-8 18-20 20-44 L202 40 H232 L238 152c2 24 10 36 20 44 10 6 4 14-26 14z" fill="#8a603b"/><circle cx="217" cy="30" r="34" fill="#4f9a58"/>
  <ellipse cx="218" cy="132" rx="19" ry="6" fill="none" stroke="#e0b44c" stroke-width="5"/>
  <text x="250" y="124" font-size="15" font-weight="800" fill="#7a5418" ${T}>${esc(tx('artButtress'))}</text><path d="M248 126l-10 4" stroke="#7a5418" stroke-width="2"/>`, 'how-svg');

/* Stick method for height. */
A.height = (tx) => svg('0 0 340 246',
 `<path d="M10 200h320" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>
  ${tree(262, 200, 1.8)}
  <g stroke="#1f3d4a" stroke-width="4" stroke-linecap="round" fill="none"><circle cx="40" cy="132" r="9" fill="#f1d9b5"/><path d="M40 141v34M40 175l-10 25M40 175l10 25M40 150l30 -6"/></g>
  <path d="M72 124v36" stroke="#b07a3a" stroke-width="6" stroke-linecap="round"/>
  <path d="M42 132L262 42M42 132L262 200" stroke="#c9922e" stroke-width="2.5" stroke-dasharray="6 6"/>
  <path d="M40 214H262" stroke="#1f3d4a" stroke-width="3"/><path d="M48 208l-8 6 8 6M254 208l8 6-8 6" fill="none" stroke="#1f3d4a" stroke-width="3"/>
  <text x="151" y="240" text-anchor="middle" font-size="17" font-weight="800" fill="#1f3d4a" ${T}>${esc(tx('artDist'))}</text>`, 'how-svg');

/* Census route: scattered trees among crops fit, a dense orchard does not. */
A.density = (tx) => svg('0 0 340 150',
 `<rect x="6" y="10" width="150" height="104" rx="10" fill="#eef3e6" stroke="#4f9a58" stroke-width="3"/>
  ${[30,52,74,96,118,140].map(x => `<path d="M${x - 8} ${30} v76" stroke="#b9cf8f" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 7"/>`).join('')}
  ${tree(44, 66, 0.5)}${tree(118, 98, 0.5)}
  <rect x="184" y="10" width="150" height="104" rx="10" fill="#f7ece4" stroke="#b2442c" stroke-width="3"/>
  ${[[206,52],[236,52],[266,52],[296,52],[322,52],[206,98],[236,98],[266,98],[296,98],[322,98]].map(([x, y]) => tree(x, y, 0.42)).join('')}
  <text x="81" y="138" text-anchor="middle" font-size="15" font-weight="800" fill="#1f5a32" ${T}>✓ ${esc(tx('artFits'))}</text>
  <text x="259" y="138" text-anchor="middle" font-size="15" font-weight="800" fill="#8f2a1b" ${T}>✗ ${esc(tx('artDense'))}</text>`);

/* A registered tree: number tag and GPS pin. */
A.tag = (tx) => svg('0 0 300 150',
 `<path d="M20 136h150" stroke="#9fb5ad" stroke-width="4" stroke-linecap="round"/>${tree(88, 136, 1.3)}
  <path d="M95 104 l26 4" stroke="#6b4710" stroke-width="2"/><rect x="118" y="96" width="62" height="28" rx="5" fill="#fff" stroke="#6b4710" stroke-width="2.5"/>
  <text x="149" y="115" text-anchor="middle" font-size="15" font-weight="800" fill="#17252b" ${T}>T-001</text>
  <text x="149" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="#6b4710" ${T}>${esc(tx('artTagged'))}</text>
  <path d="M236 96c-[REDACTED-PAN] 30-20 30-48z" fill="#c2412d"/><circle cx="236" cy="34" r="8" fill="#fff"/>
  <ellipse cx="236" cy="132" rx="26" ry="6" fill="none" stroke="#c2412d" stroke-width="2" stroke-dasharray="4 4"/>
  <text x="236" y="122" text-anchor="middle" font-size="14" font-weight="800" fill="#17252b" ${T}>GPS</text>`);

window.CCArt = A;
})();
