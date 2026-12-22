/* Offline check with jsdom (no browser needed): npm i jsdom, then node tests/app.test.cjs
   Covers: first-launch language picker, all three languages, no missing text, calculator maths
   (Chave 2014 with height, Chave 2005 without), girth to diameter, loud errors, tabs, Aa, share box,
   and that no <select>, spinner or placeholder text is used. */
const {JSDOM, VirtualConsole} = require('jsdom');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const errors = [];
function boot(storage = {}) {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented: window.scrollTo/.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(html.replace(/<script src="[^"]+" defer><\/script>/g, ''), {url: 'https://stanleywoosweeleong.github.io/CarbonCredit/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc});
  const w = dom.window;
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  w.scrollTo = () => {};
  const s = w.localStorage.getItem('carboncredit-language');
  w.document.getElementById('langpick').hidden = ['en', 'zh', 'ms'].includes(s);
  for (const f of ['strings.js', 'art.js', 'register.js', 'app.js']) { const el = w.document.createElement('script'); el.textContent = fs.readFileSync(path.join(root, f), 'utf8'); w.document.body.append(el); }
  return w;
}
const D = boot().CC;
for (const [k, v] of Object.entries(D.str)) {
  for (const l of ['en', 'zh', 'ms']) assert.ok(typeof v[l] === 'string' && v[l].length, `${k} missing ${l}`);
  if (v.en.length > 14) { assert.notEqual(v.zh, v.en, `${k} zh is English`); assert.notEqual(v.ms, v.en, `${k} ms is English`); }
  assert.ok(!/应用|\bapp\b/i.test(v.zh), `${k}: use 软件 in Chinese`);
  assert.ok(!/公顷|hectare/i.test(v.zh + v.en + v.ms), `${k}: acres, not hectares`);
  assert.ok(!/\bpig|babi|猪|chicken|ayam|鸡/i.test(v.zh + v.en + v.ms), `${k}: no pig or chicken`);
}
for (const r of D.refs) for (const l of ['en', 'zh', 'ms']) assert.ok(r.use[l], 'ref use ' + l);
for (const t of D.trees) for (const l of ['en', 'zh', 'ms']) assert.ok(t.name[l], 'tree name ' + l);

const w = boot();
const $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
const type = (id, v) => { const el = $('#' + id); el.value = v; el.dispatchEvent(new w.Event('input', {bubbles: true})); };
assert.equal($('#langpick').hidden, false);
assert.equal($('main').inert, true);
assert.equal($$('select').length, 0, 'no dropdowns');
assert.equal($$('[placeholder]').length, 0, 'no placeholder text');
assert.equal($$('input[type=number]').length, 0, 'no spinner inputs');
assert.deepEqual($$('#langpick [data-lang]').map(b => b.textContent), ['中文', 'English', 'Malay']);
$('#langpick [data-lang="zh"]').click();
assert.equal($('#langLabel').textContent, '中文');
assert.deepEqual($$('[data-t]').filter(e => !e.textContent.trim()).map(e => e.dataset.t), []);
assert.equal($$('#road li').length, 8);
assert.equal($$('#dataGrid .data-card').length, 7);

// Calculator
$('[data-goto="calc"]').click();
assert.equal($('#panel-calc').hidden, false);
assert.match($('#result').textContent, /选好树种/);
$('[data-tree="durian"]').click();
type('size', '94.25');
type('height', '15');
const r = w.carbonCredit.calculate();
assert.ok(Math.abs(r.d - 94.25 / Math.PI) < 1e-9);
assert.ok(Math.abs(r.agb - 0.0673 * Math.pow(0.49 * r.d * r.d * 15, 0.976)) < 1e-9);
assert.ok(Math.abs(r.co2 - r.agb * 1.325 * 0.47 * 44 / 12) < 1e-9);
assert.ok(r.co2 > 780 && r.co2 < 860, 'durian 30 cm x 15 m about 0.82 t CO2: ' + r.co2);
assert.match($('#result').textContent, /这棵树大约储存了/);
assert.match($('#result').textContent, /Chave 等 2014/);

// No height: Chave 2005
type('height', '');
const r2 = w.carbonCredit.calculate(); const l = Math.log(r2.d);
assert.ok(Math.abs(r2.agb - 0.49 * Math.exp(-1.499 + 2.148 * l + 0.207 * l * l - 0.0281 * l * l * l)) < 1e-9);
assert.match($('#result').textContent, /Chave 等 2005/);

// Block, acres, age
type('count', '40'); type('area', '1'); type('age', '10');
assert.match($('#result').textContent, /40 棵树合计/);
assert.match($('#result').textContent, /每英亩/);
assert.match($('#result').textContent, /平均每年/);

// Loud errors
type('size', '9,5'); assert.equal(w.carbonCredit.calculate().state, 'error'); assert.match($('#result').textContent, /不是软件看得懂的数字/);
type('size', '1,250'); assert.equal(w.carbonCredit.calculate().state, 'ok', 'comma as thousands separator');
type('size', '10'); assert.match($('#result').textContent, /不到 5 厘米/);
type('count', '2.5'); assert.equal(w.carbonCredit.calculate().state, 'error');
type('count', '');
$('[data-tree="custom"]').click(); assert.equal($('#customBox').hidden, false); assert.equal(w.carbonCredit.calculate().state, 'error');
type('density', '2'); assert.match($('#result').textContent, /0.1 到 1.5/);
type('density', '0.6'); assert.equal(w.carbonCredit.calculate().state, 'ok');

// Diameter mode converts the typed girth
$('[data-tree="other"]').click(); type('size', '94.2');
$('[data-meas="diam"]').click(); assert.equal($('#size').value, '30'); assert.match($('#sizeLabel').textContent, /直径/);
const saved = w.localStorage.getItem('carboncredit-inputs'); assert.match(saved, /"type":"other"/);

// Malay
$('#langBtn').click(); $('#langpick [data-lang="ms"]').click();
assert.equal($('#langLabel').textContent, 'BM');
assert.match($('#result').textContent, /Pokok ini menyimpan/);
assert.deepEqual($$('[data-t]').filter(e => !e.textContent.trim()).map(e => e.dataset.t), []);

// English, sources
$('#langBtn').click(); $('#langpick [data-lang="en"]').click();
$('#tab-sources').click(); assert.equal($('#panel-sources').hidden, false);
assert.equal($$('#references .reference').length, D.refs.length);
assert.equal($$('#wdTable tr').length, D.trees.filter(t => t.wd).length);

// Aa, share
$('#sizeBtn').click(); assert.equal(w.document.documentElement.dataset.textsize, '1');
$('#shareBtn').click(); assert.equal($('#shareDlg').hidden, false); assert.match($('#shareWa').href, /CarbonCredit/);
$('#shareClose').click(); assert.equal($('#shareDlg').hidden, true);

// Reload with saved language and inputs
const w3 = boot({'carboncredit-language': 'zh', 'carboncredit-inputs': saved});
assert.equal(w3.document.getElementById('langpick').hidden, true);
assert.equal(w3.carbonCredit.calculate().state, 'ok');

// ---------- Tree register (VM0047 census route) ----------
{
  const w4 = boot({'carboncredit-language': 'en'});
  const $ = s => w4.document.querySelector(s), $$ = s => [...w4.document.querySelectorAll(s)];
  const R = w4.CCRegister;
  let pos = {latitude: 3.5000, longitude: 102.4000, accuracy: 4};
  Object.defineProperty(w4.navigator, 'geolocation', {value: {getCurrentPosition: ok => ok({coords: pos})}, configurable: true});
  w4.confirm = () => true;
  $('#tab-register').click(); assert.equal($('#panel-register').hidden, false);
  assert.deepEqual($$('[data-t]').filter(e => !e.textContent.trim() && !e.closest('[hidden]')).map(e => e.dataset.t), []);
  assert.match($('#eligResult').textContent, /Answer all six/);
  for (const q of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']) $(`[data-q="${q}"][data-v="a"]`).click();
  assert.match($('#eligResult').textContent, /looks like a fit/);
  $('[data-q="q3"][data-v="b"]').click();
  assert.match($('#eligResult').textContent, /about 20 planted trees per acre/);
  $('[data-q="q3"][data-v="a"]').click();
  $('#addTree').click(); assert.equal($('#regErrs').hidden, false); assert.equal($$('#regErrs li').length, 2);
  const yr = String(new Date().getFullYear() - 3);
  for (let i = 0; i < 4; i++) {
    $('[data-rtype="durian"]').click();
    const y = $('#regYear'); y.value = yr; y.dispatchEvent(new w4.Event('input', {bubbles: true}));
    pos = {latitude: 3.5 + i * 0.0002, longitude: 102.4, accuracy: 4};
    $('#gpsBtn').click(); assert.match($('#gpsStatus').textContent, /Position saved/);
    $('#addTree').click();
  }
  assert.equal(R.data.trees.length, 4); assert.equal(R.data.trees[3].no, 'T-004');
  $('[data-rtype="rubber"]').click(); $('#addTree').click(); assert.equal(R.data.trees.length, 5); assert.equal(R.data.trees[4].lat, null);
  assert.match($('#regList').textContent, /tag only/); assert.match($('#toast').textContent, /without a position/);
  $('[data-deltree="' + R.data.trees[4].id + '"]').click(); assert.equal(R.data.trees.length, 4); R.data.next = 5;
  assert.match($('#regMap').innerHTML, /<svg/);
  assert.match($('#regResult').textContent, /finished check/);
  $('#startCheck').click();
  const mark = (no, st, g) => { const t = R.data.trees.find(x => x.no === no); $(`.check-row[data-tree="${t.id}"] [data-status="${st}"]`).click(); if (g) { const i = $(`.check-row[data-tree="${t.id}"] [data-f="g"]`); i.value = g; i.dispatchEvent(new w4.Event('input', {bubbles: true})); } };
  mark('T-001', 'alive', '40'); mark('T-002', 'alive', '50'); mark('T-003', 'alive', '45'); mark('T-004', 'alive', '42');
  assert.match($('#regResult').textContent, /starting point/);
  R.data.checks[0].date = `${new Date().getFullYear() - 2}-01-15`;
  w4.carbonCredit.render();
  assert.equal($('#startCheck').hidden, false);
  $('#startCheck').click();
  mark('T-001', 'alive', '90'); mark('T-002', 'alive', '100'); mark('T-003', 'dead'); mark('T-004', 'alive', '95');
  const s = R.summary(R.data.checks[1]);
  assert.equal(s.N, 4); assert.equal(s.dead, 1); assert.ok(Math.abs(s.M - 0.25) < 1e-12); assert.equal(s.measured, 3); assert.ok(s.complete);
  const co2 = g => w4.carbonCredit.treeCalc(0.49, g / Math.PI, null).co2 / 1000;
  const v = [90, 100, 95].map(co2), mean = v.reduce((a, b) => a + b) / 3;
  assert.ok(Math.abs(s.mean - mean) < 1e-12);
  assert.ok(Math.abs(s.stock - 4 * 0.75 * mean) < 1e-12);
  const sd = Math.sqrt(v.reduce((a, x) => a + (x - mean) ** 2, 0) / 2), half = 2.920 * sd / Math.sqrt(3) / mean;
  assert.ok(Math.abs(s.unc - Math.min(1, Math.max(0, half - 0.1))) < 1e-12);
  const s0 = R.summary(R.data.checks[0]), delta = s.stock - s0.stock, expect = delta * (1 - s.unc) * 0.88;
  assert.match($('#regResult').textContent, /At most about/);
  assert.ok($('#regResult').textContent.includes(expect.toFixed(2)), 'shows ' + expect.toFixed(2) + ' in: ' + $('#regResult').textContent);
  assert.ok(Math.abs(R.t90(1e6) - 1.645) < 1e-4); assert.ok(Math.abs(R.t90(120) - 1.658) < 1e-9); assert.equal(R.t90(10), 1.812); assert.ok(Math.abs(R.t90(35) - 1.6905) < 1e-9);
  for (const l of ['ms', 'zh']) { $('#langBtn').click(); $(`#langpick [data-lang="${l}"]`).click(); assert.deepEqual($$('#panel-register [data-t]').filter(e => !e.textContent.trim() && !e.closest('[hidden]')).map(e => e.dataset.t), []); }
  assert.match($('#regResult').textContent, /最多约/);
  const saved = JSON.parse(w4.localStorage.getItem('carboncredit-register-v1')); assert.equal(saved.trees.length, 4);
  $(`[data-deltree="${R.data.trees[0].id}"]`).click(); assert.equal(R.data.trees.length, 3);
  assert.ok(R.data.checks.every(c => !Object.keys(c.entries).includes(saved.trees[0].id)));
  for (let i = 0; i < 101; i++) R.data.trees.push({id: 'x' + i, no: 'X' + i, type: 'rubber', year: 2020, lat: 3.6 + i * 1e-4, lon: 102.5, acc: 3});
  w4.carbonCredit.render(); assert.match($('#censusNote').textContent, /100/);
  console.log('register checks passed; example upper estimate', expect.toFixed(3), 't CO2e');
}
assert.deepEqual(errors, []);
console.log('all checks passed; durian 30 cm x 15 m:', r.co2.toFixed(0), 'kg CO2');
