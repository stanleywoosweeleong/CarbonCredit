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
  for (const f of ['strings.js', 'art.js', 'app.js']) { const el = w.document.createElement('script'); el.textContent = fs.readFileSync(path.join(root, f), 'utf8'); w.document.body.append(el); }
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
assert.deepEqual(errors, []);
console.log('all checks passed; durian 30 cm x 15 m:', r.co2.toFixed(0), 'kg CO2');
