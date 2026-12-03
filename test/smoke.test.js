const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const windows = [];
after(() => windows.forEach(w => w.close()));

function load() {
  const errors = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'http://localhost/',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {}, set: () => true });
      w.addEventListener('error', e => errors.push(e.message));
    },
  });
  windows.push(dom.window);
  return { w: dom.window, d: dom.window.document, errors };
}
const $ = (d, id) => d.getElementById(id);
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const stored = w => JSON.parse(w.localStorage.getItem('healthTracker.v1'));

test('loads without script errors', () => {
  const { errors, d } = load();
  assert.deepStrictEqual(errors, []);
  assert.ok($(d, 'overview').children.length > 0);
});

test('adds a supplement and ticks it', () => {
  const { w, d } = load();
  $(d, 'suppName').value = 'Vitamin D';
  $(d, 'suppDose').value = '2000 IU';
  click(w, $(d, 'suppAdd'));
  const box = d.querySelector('#suppList input[type=checkbox]');
  assert.ok(box, 'supplement checkbox rendered');
  box.checked = true;
  box.dispatchEvent(new w.Event('change', { bubbles: true }));
  const db = stored(w);
  assert.strictEqual(db.supplements.length, 1);
  const day = Object.values(db.days)[0];
  assert.deepStrictEqual(day.taken, [db.supplements[0].id]);
  assert.match($(d, 'suppProgress').textContent, /1\/1/);
});

test('saves weight', () => {
  const { w, d } = load();
  $(d, 'weight').value = '80.5';
  click(w, $(d, 'weightSave'));
  assert.strictEqual(Object.values(stored(w).days)[0].weight, 80.5);
});

test('logs food and totals calories', () => {
  const { w, d } = load();
  $(d, 'foodName').value = 'Oats';
  $(d, 'foodCal').value = '400';
  $(d, 'foodP').value = '15';
  click(w, $(d, 'foodAdd'));
  assert.match($(d, 'calTotal').textContent, /400/);
  assert.strictEqual(Object.values(stored(w).days)[0].food[0].p, 15);
});

test('water, sleep and exercise', () => {
  const { w, d } = load();
  click(w, $(d, 'wPlus')); click(w, $(d, 'wPlus')); click(w, $(d, 'wMinus'));
  $(d, 'sleep').value = '7.5'; click(w, $(d, 'sleepSave'));
  $(d, 'exType').value = 'Walk'; $(d, 'exMin').value = '30'; click(w, $(d, 'exAdd'));
  const day = Object.values(stored(w).days)[0];
  assert.strictEqual(day.water, 1);
  assert.strictEqual(day.sleep, 7.5);
  assert.strictEqual(day.workouts[0].min, 30);
});

test('escapes HTML in user text', () => {
  const { w, d } = load();
  $(d, 'foodName').value = '<img src=x onerror=alert(1)>';
  click(w, $(d, 'foodAdd'));
  assert.strictEqual($(d, 'foodList').querySelector('img'), null);
});

test('trends tab renders without errors', () => {
  const { w, d, errors } = load();
  click(w, d.querySelector('[data-tab=trends]'));
  assert.strictEqual($(d, 'trends').hidden, false);
  assert.ok($(d, 'summary').innerHTML.includes('<tr>'));
  assert.deepStrictEqual(errors, []);
});

test('static files are valid', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  assert.ok(manifest.name && manifest.start_url);
  assert.doesNotThrow(() => new (require('node:vm').Script)(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')));
  assert.ok(fs.existsSync(path.join(root, 'icon.svg')));
});
