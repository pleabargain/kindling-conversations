// Plays a session through docs/kindling.wasm in Node, the way the page does, and times it.
// Usage: node tools/smoke.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from '../docs/engine.js';

const wasm = readFileSync(new URL('../docs/kindling.wasm', import.meta.url));
assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(wasm)), [], 'the module imports nothing');
const step = await load(wasm);
let model = null, seed = 1, slowest = 0;
const send = (verb, arg = '') => {
  const t = performance.now();
  const reply = step({ model, verb, arg, seed: seed++, day: '2026-12-28', saved: ['arts-02'], recent: [], font: '115:easy' });
  slowest = Math.max(slowest, performance.now() - t);
  model = reply.model;
  return reply;
};
const has = (reply, text) => assert.ok(reply.html.includes(text), `expected "${text}"`);

has(send('init'), 'December 28');
has(send('tab', 'browse'), '<strong>360</strong>');
has(send('query', 'money'), 'match your filters');
has(send('query', 'zzzz'), 'No sparks match that mix.');
send('clear');
for (let i = 0; i < 30; i++) send('more');
assert.equal(model.limit, 372);
assert.equal(send('more').html.split("class='prompt-card'").length - 1, 360);
assert.deepEqual(send('save', 'play-30').saved, ['arts-02', 'play-30']);
has(send('draw'), 'draw-overlay');
const memory = [];
for (let i = 0; i < 400; i++) { send('next'); memory.push(model.recent.length); }
assert.equal(model.recent.length, 60);
assert.ok(send('key', 'Escape').handled);
assert.equal(model.session, null);

has(send('open_link', 'card=words-01'), 'Shared card');
has(send('share_card', 'words-01'), 'https://wa.me/?text=');
assert.ok(send('share_copy').copy.endsWith('#card=words-01'));
assert.equal(send('share_native').share.url, 'https://pleabargain.github.io/kindling-conversations/#card=words-01');
send('shared', 'copied');
assert.equal(model.share, null);
assert.equal(send('open_link', 'main-content').handled, false);
assert.equal(model.size + model.face, '115easy');
assert.equal(send('size', '150').font, '150:easy');
assert.throws(() => step({ nonsense: true }), /refused/);
console.log(`ok: ${wasm.length} bytes, slowest step ${slowest.toFixed(1)} ms`);
