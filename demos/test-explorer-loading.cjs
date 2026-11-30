const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const tick = () => new Promise(resolve => setImmediate(resolve));
function harness() {
  class Element {
    constructor(tag = '') { this.tag = tag; this.children = []; this.value = ''; this.style = {}; this.listeners = {}; this.attributes = {}; this.hidden = false; }
    append(...nodes) { this.children.push(...nodes); if (this.tag === 'select' && !this.value && nodes[0]) this.value = nodes[0].value; }
    replaceChildren(...nodes) { this.children = [...nodes]; }
    addEventListener(event, listener) { this.listeners[event] = listener; }
    setAttribute(name, value) { this.attributes[name] = value; }
    removeAttribute(name) { delete this.attributes[name]; delete this[name]; }
  }
  const ids = ['dataset', 'metric', 'search', 'note', 'status', 'download', 'head', 'rows', 'bars', 'caption'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element(['dataset', 'metric'].includes(id) ? 'select' : '')]));
  const catalog = ['alpha', 'beta'].map(key => ({ key, title: key, label: 'category', metric: 'value', note: 'Test fixture' }));
  const routes = { 'demos/alpha.json': () => Promise.resolve({ ok: true, json: async () => [{ category: 'Alpha fixture', value: 2 }] }) };
  const fetch = url => url === 'demos/catalog.json' ? Promise.resolve({ ok: true, json: async () => catalog }) : routes[url]();
  const context = vm.createContext({ document: { querySelector: key => elements[key.slice(1)], createElement: tag => new Element(tag) }, fetch,
    history: { replaceState() {} }, location: { hash: '' }, Blob, URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} } });
  vm.runInContext(fs.readFileSync(require.resolve('./explorer.js'), 'utf8'), context);
  return { elements, routes };
}

test('a failed replacement dataset clears stale rows, bars and download', async () => {
  const { elements, routes } = harness(); await tick();
  assert.equal(elements.rows.children.length, 1);
  routes['demos/beta.json'] = async () => ({ ok: false });
  elements.dataset.value = 'beta'; await elements.dataset.listeners.change(); await tick();
  assert.equal(elements.rows.children.length, 0);
  assert.equal(elements.bars.children.length, 0);
  assert.equal(elements.download.hidden, true);
  assert.equal(elements.download.href, undefined);
  assert.equal(elements.metric.disabled, true);
  assert.match(elements.status.textContent, /could not be loaded/i);
});
test('an older failed request cannot overwrite the current successful scope', async () => {
  const { elements, routes } = harness(); await tick();
  let rejectOld;
  routes['demos/beta.json'] = () => new Promise((_, reject) => { rejectOld = reject; });
  elements.dataset.value = 'beta'; const oldRequest = elements.dataset.listeners.change();
  elements.dataset.value = 'alpha'; await elements.dataset.listeners.change();
  rejectOld(new Error('Old request failed')); await oldRequest; await tick();
  assert.equal(elements.rows.children.length, 1);
  assert.equal(elements.download.hidden, false);
  assert.match(elements.status.textContent, /1 rows match/);
});
test('empty data is rejected and selecting a valid dataset recovers the explorer', async () => {
  const { elements, routes } = harness(); await tick();
  routes['demos/beta.json'] = async () => ({ ok: true, json: async () => [] });
  elements.dataset.value = 'beta'; await elements.dataset.listeners.change();
  assert.equal(elements.download.hidden, true);
  elements.dataset.value = 'alpha'; await elements.dataset.listeners.change();
  assert.equal(elements.metric.disabled, false);
  assert.equal(elements.search.disabled, false);
  assert.equal(elements.download.hidden, false);
  assert.equal(elements.rows.children.length, 1);
});


// Shared .button display must not override the unavailable-download state.
test('download is hidden before load and has an explicit hidden-state style', () => {
  assert.match(fs.readFileSync(require.resolve('../explore.html'), 'utf8'), /id="download"[^>]*\bhidden/);
  assert.match(fs.readFileSync(require.resolve('./explorer.css'), 'utf8'), /#download\[hidden\]\s*\{\s*display:\s*none/);
});
