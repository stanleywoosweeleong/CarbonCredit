'use strict';
/* Carbon Credit: basics, tree carbon calculator, sources, tabs, language, text size, share box and updates. */
(() => {
const D = window.CC, ART = window.CCArt;
const $ = s => document.querySelector(s);
const LANG_KEY = 'carboncredit-language', SIZE_KEY = 'carboncredit-textsize', TAB_KEY = 'carboncredit-tab', INPUT_KEY = 'carboncredit-inputs';
const APP_URL = 'https://stanleywoosweeleong.github.io/CarbonCredit/';
const LABELS = {zh:'中文', en:'EN', ms:'BM'};
const TABS = ['basics', 'calc', 'register', 'sources'];

/* Science constants (see Sources). */
const ROOT_RATIO = 0.325;   // IPCC 2019 Refinement Table 4.4: tropical rainforest, Asia, planted, AGB ≤ 125 t/ha
const CARBON_FRACTION = 0.47; // IPCC 2006 Table 4.3, tropical
const CO2_PER_C = 44 / 12;
const agbWithHeight = (wd, d, h) => 0.0673 * Math.pow(wd * d * d * h, 0.976);           // Chave et al. 2014, kg
const agbNoHeight = (wd, d) => { const l = Math.log(d); return wd * Math.exp(-1.499 + 2.148 * l + 0.207 * l * l - 0.0281 * l * l * l); }; // Chave et al. 2005 moist, kg

let lang = 'zh';
try { const s = localStorage.getItem(LANG_KEY); if (['en','zh','ms'].includes(s)) lang = s; } catch {}
const tx = key => { const e = D.str[key]; return e ? (e[lang] ?? e.en) : key; };
const fill = (key, vars) => tx(key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const pick = obj => obj[lang] ?? obj.en;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('visible'); clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('visible'), 5000); }

/* ---------- numbers: a dot is the decimal mark; a comma only separates thousands ---------- */
function parseNum(raw) {
 const s = String(raw ?? '').trim().replace(/\s+/g, '');
 if (!s) return null;
 let t = s;
 if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
 if (!/^(\d+(\.\d*)?|\.\d+)$/.test(t)) return NaN;
 return Number(t);
}
const nf = (v, dp) => v.toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp});
function dpFor(v) { return v >= 100 ? 0 : v >= 10 ? 1 : 2; }
/* A mass in kg shown as kg below 1,000 kg and as tonnes above. */
function mass(kg) {
 if (kg < 1000) return {num: nf(kg, dpFor(kg)), unit: tx('kg')};
 const t = kg / 1000; return {num: nf(t, t >= 100 ? 1 : 2), unit: tx('t')};
}
const massText = kg => { const m = mass(kg); return `${m.num} ${m.unit}`; };

/* ---------- inputs (remembered on this phone) ---------- */
const FIELDS = ['size', 'density', 'height', 'age', 'count', 'area'];
let inputs = {type: null, meas: 'girth', size: '', density: '', height: '', age: '', count: '', area: ''};
try { const p = JSON.parse(localStorage.getItem(INPUT_KEY) || 'null'); if (p && typeof p === 'object') { for (const k of Object.keys(inputs)) if (typeof p[k] === 'string') inputs[k] = p[k]; if (!D.trees.some(t => t.id === inputs.type)) inputs.type = null; if (!['girth','diam'].includes(inputs.meas)) inputs.meas = 'girth'; } } catch {}
const saveInputs = () => { try { localStorage.setItem(INPUT_KEY, JSON.stringify(inputs)); } catch {} };

/* One tree: wood density (g/cm³), diameter at 1.3 m (cm), height (m) or null. Masses in kg. */
function treeCalc(wd, d, h) {
 const agb = h != null ? agbWithHeight(wd, d, h) : agbNoHeight(wd, d);
 const bgb = agb * ROOT_RATIO, total = agb + bgb, carbon = total * CARBON_FRACTION, co2 = carbon * CO2_PER_C;
 return {agb, bgb, total, carbon, co2};
}

function calculate() {
 const errs = [], warns = [];
 const tree = D.trees.find(t => t.id === inputs.type);
 const numbers = {};
 for (const f of FIELDS) { numbers[f] = parseNum(inputs[f]); if (Number.isNaN(numbers[f])) errs.push(fill('badNumber', {v: esc(inputs[f])})); }
 const nothing = !tree && numbers.size == null;
 if (nothing && !errs.length) return {state: 'empty'};
 if (!tree) errs.push(tx('needType'));
 let wd = null;
 if (tree) {
  if (tree.id === 'custom') {
   if (numbers.density == null) errs.push(tx('needCustom'));
   else if (!Number.isNaN(numbers.density)) { if (numbers.density < 0.1 || numbers.density > 1.5) errs.push(fill('badDensity', {v: esc(inputs.density)})); else wd = numbers.density; }
  } else wd = tree.wd;
 }
 let d = null;
 if (numbers.size == null) errs.push(tx('needSize'));
 else if (!Number.isNaN(numbers.size)) {
  if (numbers.size <= 0) errs.push(fill('badZero', {f: tx(inputs.meas === 'girth' ? 'mGirth' : 'mDiam')}));
  else d = inputs.meas === 'girth' ? numbers.size / Math.PI : numbers.size;
 }
 const h = numbers.height;
 if (h != null && !Number.isNaN(h) && (h <= 0 || h > 90)) errs.push(fill('badHeight', {v: esc(inputs.height)}));
 const age = numbers.age;
 if (age != null && !Number.isNaN(age) && age <= 0) errs.push(fill('badZero', {f: tx('dAge')}));
 const count = numbers.count;
 if (count != null && !Number.isNaN(count) && (count < 1 || !Number.isInteger(count))) errs.push(tx('badCount'));
 const area = numbers.area;
 if (area != null && !Number.isNaN(area) && area <= 0) errs.push(fill('badZero', {f: tx('areaField').replace(/[（(].*$/, '').trim()}));
 if (errs.length) return {state: 'error', errs};
 if (d < 5) warns.push(tx('tooSmall'));
 if (d > 212) warns.push(tx('tooBig'));
 const useH = h != null;
 const {agb, bgb, total, carbon, co2} = treeCalc(wd, d, useH ? h : null);
 const n = count == null ? 1 : count;
 return {state: 'ok', warns, tree, wd, d, useH, agb, bgb, total, carbon, co2, n, area, age};
}

function renderResult() {
 const r = calculate(), box = $('#result');
 if (r.state === 'empty') { box.dataset.tone = 'none'; box.innerHTML = `<p class="verdict-label">${tx('resultTitle')}</p><p class="pending">${tx('needInput')}</p>`; return r; }
 if (r.state === 'error') { box.dataset.tone = 'error'; box.innerHTML = `<p class="verdict-label">${tx('resultTitle')}</p><ul class="errs">${r.errs.map(e => `<li>${e}</li>`).join('')}</ul>`; return r; }
 const big = mass(r.co2);
 const lines = [];
 if (inputs.meas === 'girth') lines.push(fill('diamFromGirth', {d: nf(r.d, 1), g: esc(inputs.size)}));
 lines.push(tx(r.useH ? 'eqH' : 'eqNoH'));
 const extra = [];
 if (r.n > 1) extra.push(fill('blockLine', {n: nf(r.n, 0), x: `<b>${massText(r.co2 * r.n)}</b>`}));
 if (r.area != null) extra.push(fill('perAcre', {x: `<b>${massText(r.co2 * r.n / r.area)}</b>`}));
 if (r.age != null) extra.push(`${fill('perYear', {x: `<b>${massText(r.co2 / r.age)}</b>`, a: nf(r.age, r.age % 1 ? 1 : 0)})} <span class="est-tag">${tx('estTag')}</span>`);
 const step = (icon, label, kg, est) => `<li><span class="chain-icon">${ART.icons[icon]}</span><span class="chain-label">${label}${est ? ` <span class="est-tag">${tx('estTag')}</span>` : ''}</span><span class="chain-val">${massText(kg)}</span></li>`;
 box.dataset.tone = r.warns.length ? 'warn' : 'ok';
 box.innerHTML = `<p class="verdict-label">${tx('resultTitle')}</p>
  ${r.warns.map(w => `<p class="warn">${w}</p>`).join('')}
  <p class="big-lead">${tx('bigOne')}</p>
  <p class="big-num">${big.num} <small>${big.unit}</small></p>
  <p class="big-sub">${tx('ofCo2')}${r.co2 >= 1000 ? '' : ` · ${nf(r.co2 / 1000, 3)} ${tx('t')}`} <span class="est-tag">${tx('estTag')}</span></p>
  ${extra.length ? `<div class="extra">${extra.map(x => `<p>${x}</p>`).join('')}</div>` : ''}
  <div class="meta">${lines.map(l => `<p>${l}</p>`).join('')}</div>
  <h4>${tx('chainTitle')}</h4>
  <ol class="chain">${step('agb', tx('cAgb'), r.agb)}${step('bgb', tx('cBgb'), r.bgb, true)}${step('total', tx('cTotal'), r.total)}${step('carbon', tx('cCarbon'), r.carbon)}${step('co2', tx('cCo2'), r.co2)}</ol>`;
 return r;
}

function renderTreeChoices() {
 $('#treeChoices').innerHTML = D.trees.map(t => `<button type="button" class="choice tree-choice" data-tree="${t.id}" aria-pressed="${inputs.type === t.id}"><span class="tc-name">${esc(pick(t.name))}</span>${t.wd ? `<span class="tc-wd">${tx('densityShort')} ${nf(t.wd, 2)}</span>` : ''}</button>`).join('');
 $('#customBox').hidden = inputs.type !== 'custom';
 $('#otherHelp').hidden = inputs.type !== 'other';
}
function renderMeasure() {
 document.querySelectorAll('#measChoices [data-meas]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.meas === inputs.meas)));
 $('#sizeLabel').innerHTML = tx(inputs.meas === 'girth' ? 'girthField' : 'diamField');
}
function fillFields() { for (const f of FIELDS) { const el = $('#' + f); if (el && el.value !== inputs[f]) el.value = inputs[f]; } }

$('#treeChoices').addEventListener('click', e => {
 const b = e.target.closest('[data-tree]'); if (!b) return;
 inputs.type = b.dataset.tree; saveInputs(); renderTreeChoices(); renderResult();
 if (inputs.type === 'custom') setTimeout(() => $('#density').focus(), 30);
});
$('#measChoices').addEventListener('click', e => {
 const b = e.target.closest('[data-meas]'); if (!b || b.dataset.meas === inputs.meas) return;
 /* keep the same tree: convert the number already typed */
 const v = parseNum(inputs.size);
 if (v != null && !Number.isNaN(v) && v > 0) inputs.size = String(+(b.dataset.meas === 'diam' ? v / Math.PI : v * Math.PI).toFixed(1));
 inputs.meas = b.dataset.meas; saveInputs(); renderMeasure(); fillFields(); renderResult();
});
$('#calcForm').addEventListener('input', e => { const id = e.target.id; if (FIELDS.includes(id)) { inputs[id] = e.target.value; saveInputs(); renderResult(); } });
$('#calcForm').addEventListener('submit', e => e.preventDefault());
$('#clearBtn').addEventListener('click', () => { inputs = {type: null, meas: 'girth', size: '', density: '', height: '', age: '', count: '', area: ''}; saveInputs(); fillFields(); renderTreeChoices(); renderMeasure(); renderResult(); });

/* ---------- Basics tab ---------- */
function renderBasics() {
 $('#heroArt').innerHTML = ART.hero();
 $('#artE').innerHTML = ART.e();
 $('#artNeq').innerHTML = ART.neq();
 $('#artStep1').innerHTML = ART.step1();
 $('#artStep2').innerHTML = ART.step2();
 $('#artBuffer').innerHTML = ART.buffer(tx);
 const road = [['measure','r1'],['calc','r2'],['baseline','r3'],['additional','r4'],['verify','r5'],['buffer','r6'],['issue','r7'],['trade','r8']];
 $('#road').innerHTML = road.map(([ic, k], i) => `<li class="${i < 2 ? 'here' : ''}"><span class="road-icon">${ART.icons[ic]}<span class="road-num">${i + 1}</span></span><div><h3>${tx(k + 'T')}</h3><p>${tx(k)}</p></div></li>`).join('');
 const data = [['species','dSpecies'],['age','dAge'],['dbh','dDbh'],['height','dHeight'],['density','dDensity'],['biomass','dBiomass'],['cf','dCf']];
 $('#dataGrid').innerHTML = data.map(([ic, k]) => `<div class="data-card"><span class="data-icon">${ART.icons[ic]}</span><div><h3>${tx(k)}</h3><p>${tx(k + 'T')}</p><p class="in-app"><b>${tx('inApp')}</b>${tx(k + 'A')}</p></div></div>`).join('');
}

/* ---------- Sources tab ---------- */
function renderSources() {
 $('#references').innerHTML = D.refs.map((r, i) => `<article class="panel reference"><span class="ref-number">[${i + 1}]</span><div><p class="cite">${esc(r.cite)}</p><details class="ref-more"><summary>${tx('showMore')}</summary><p>${esc(pick(r.use))}</p><a class="ref-link" href="${esc(r.url)}" target="_blank" rel="noopener">${tx('open')} ↗</a></details></div></article>`).join('');
 $('#wdTable').innerHTML = D.trees.filter(t => t.wd).map(t => `<tr><th scope="row">${esc(pick(t.name))}${t.sci ? ` <i>${esc(t.sci)}</i>` : ''}</th><td>${nf(t.wd, 2)}</td></tr>`).join('');
}

/* ---------- static text ---------- */
function applyText() {
 document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
 document.querySelectorAll('[data-t]').forEach(el => { el.innerHTML = tx(el.dataset.t); });
 document.querySelectorAll('[data-aria]').forEach(el => { const v = tx(el.dataset.aria); el.setAttribute('aria-label', v); el.title = v; });
 $('#langLabel').textContent = LABELS[lang];
 { const u = document.getElementById('updateToast'); if (u) u.textContent = tx('updateReady'); }
 document.title = tx('docTitle');
 $('#artGirth').innerHTML = ART.girth(tx);
 $('#artHeight').innerHTML = ART.height(tx);
 $('#artStock').innerHTML = ART.stock();
 showSize();
}

/* ---------- tabs ---------- */
const tabButtons = [...document.querySelectorAll('.tabbar [data-tab]')];
const panels = [...document.querySelectorAll('main [data-tab]')];
const tabFrom = v => { v = String(v || '').replace(/^#/, ''); return TABS.includes(v) ? v : null; };
let currentTab = null;
function showTab(tab, {push = false} = {}) {
 tab = tabFrom(tab) || 'basics';
 panels.forEach(p => { p.hidden = p.dataset.tab !== tab; });
 tabButtons.forEach(b => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('active', on); });
 try { localStorage.setItem(TAB_KEY, tab); } catch {}
 if (push && location.hash !== '#' + tab) history.pushState({tab}, '', '#' + tab);
 if (currentTab && currentTab !== tab) window.scrollTo(0, 0);
 currentTab = tab;
}
tabButtons.forEach((b, i) => {
 b.addEventListener('click', () => showTab(b.dataset.tab, {push: true}));
 b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabButtons[(i + d + tabButtons.length) % tabButtons.length]; n.focus(); showTab(n.dataset.tab, {push: true}); });
});
document.addEventListener('click', e => { const g = e.target.closest('[data-goto]'); if (g) showTab(g.dataset.goto, {push: true}); });
window.addEventListener('popstate', () => showTab(tabFrom(location.hash) || 'basics'));
window.addEventListener('hashchange', () => { const t = tabFrom(location.hash); if (t && t !== currentTab) showTab(t); });

/* ---------- language: full-screen picker on first launch and from the header button ---------- */
function render() { applyText(); renderBasics(); renderTreeChoices(); renderMeasure(); fillFields(); renderResult(); renderSources(); if (window.CCRegister) window.CCRegister.render(); }
const langpick = $('#langpick');
const behind = () => document.querySelectorAll('body>header,body>nav,body>main,body>footer');
function showPicker(on) {
 langpick.hidden = !on;
 document.documentElement.classList.toggle('picking', on);
 behind().forEach(n => { n.inert = on; });
 if (on) setTimeout(() => (langpick.querySelector(`[data-lang="${lang}"]`) || langpick).focus(), 30);
}
langpick.addEventListener('click', e => {
 const b = e.target.closest('[data-lang]'); if (!b) return;
 lang = b.dataset.lang;
 try { localStorage.setItem(LANG_KEY, lang); } catch {}
 render(); showPicker(false); window.scrollTo(0, 0);
});
$('#langBtn').addEventListener('click', () => showPicker(true));
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || langpick.hidden) return; let saved = null; try { saved = localStorage.getItem(LANG_KEY); } catch {} if (saved) showPicker(false); });

/* ---------- Aa text size (three steps, remembered) ---------- */
function showSize() {
 const z = Number(document.documentElement.dataset.textsize || 0), b = $('#sizeBtn');
 b.setAttribute('aria-label', tx('size' + z)); b.title = tx('size' + z); b.dataset.level = String(z);
}
$('#sizeBtn').addEventListener('click', () => {
 const z = (Number(document.documentElement.dataset.textsize || 0) + 1) % 3;
 if (z) document.documentElement.dataset.textsize = String(z); else delete document.documentElement.dataset.textsize;
 try { if (z) localStorage.setItem(SIZE_KEY, String(z)); else localStorage.removeItem(SIZE_KEY); } catch {}
 showSize();
});

/* ---------- share box (the QR code is drawn in index.html, so it works offline) ---------- */
const dlg = $('#shareDlg'), status = $('#shareStatus');
let back = null, installPrompt = null;
const say = (msg, err) => { status.classList.toggle('error', !!err); status.textContent = msg; };
function openShare() {
 back = document.activeElement;
 $('#shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(tx('shareMsg') + ' ' + APP_URL);
 let native = false; try { native = !!navigator.share && window.top === window; } catch {}
 $('#shareMore').hidden = !native;
 let standalone = false; try { standalone = matchMedia('(display-mode: standalone)').matches; } catch {}
 $('#install').hidden = standalone;
 say('');
 behind().forEach(n => { n.inert = true; });
 dlg.hidden = false;
 setTimeout(() => $('#shareClose').focus(), 30);
}
function closeShare() { dlg.hidden = true; behind().forEach(n => { n.inert = false; }); if (back && back.focus) back.focus(); }
$('#shareBtn').addEventListener('click', openShare);
$('#shareClose').addEventListener('click', closeShare);
dlg.addEventListener('click', e => { if (e.target === dlg) closeShare(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.hidden) closeShare(); });
$('#shareCopy').addEventListener('click', () => {
 const el = $('#shareUrl');
 const fallback = () => { el.focus(); const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); let ok = false; try { ok = document.execCommand('copy'); } catch {} say(ok ? tx('copied') : tx('copyFail'), !ok); };
 try { navigator.clipboard.writeText(APP_URL).then(() => say(tx('copied')), fallback); } catch { fallback(); }
});
$('#shareMore').addEventListener('click', () => { navigator.share({title: tx('appName'), text: tx('shareMsg'), url: APP_URL}).catch(() => {}); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
$('#install').addEventListener('click', async () => {
 if (installPrompt) { await installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; }
 else say(tx('installHelp'));
});
window.addEventListener('appinstalled', () => { $('#install').hidden = true; });

/* ---------- start ---------- */
let savedTab = null; try { savedTab = localStorage.getItem(TAB_KEY); } catch {}
const startTab = tabFrom(location.hash) || tabFrom(savedTab) || 'basics';
if (window.CCRegister) window.CCRegister.init({tx, fill, pick, esc, nf, parseNum, massText, toast, treeCalc});
render();
showTab(startTab);
if (!langpick.hidden) showPicker(true);

/* ---------- updates: fresh files on every open, then a one-tap reload ---------- */
if ('serviceWorker' in navigator) {
 const hadController = !!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(r => r.update()).catch(() => { if (!navigator.serviceWorker.controller) toast(tx('offlineSetup')); });
 navigator.serviceWorker.addEventListener('controllerchange', () => {
  if (!hadController || $('#updateToast')) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'updateToast'; b.className = 'update-toast'; b.textContent = tx('updateReady');
  b.addEventListener('click', () => location.reload()); document.body.append(b);
 });
}
window.carbonCredit = {render, showTab, calculate, treeCalc, get lang() { return lang; }, get inputs() { return inputs; }};
})();
