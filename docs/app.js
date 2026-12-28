// The browser side of Kindling. All state changes, search, shuffling and HTML come from Blood
// (kindling.wasm); this file forwards events, patches the DOM, and does what WebAssembly cannot:
// storage, sharing, focus and timers.
import { load } from './engine.js';

const SAVED_KEY = 'kindling.saved.v1';
const RECENT_KEY = 'kindling.recent.v1';
const root = document.getElementById('root');

let step, model = null;
let toastId = null, toastTimer = 0;
let dialogOpen = false, focusBefore = null, overflowBefore = '';

function readIds(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch { return []; }
}
function writeIds(key, ids) {
  try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* Full or blocked: keep going. */ }
}
function today() {
  const d = new Date(), two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** Sends one message to Blood and shows the result. Returns whether Blood used the message. */
function send(verb, arg = '') {
  const starting = model === null;
  const reply = step({
    model, verb, arg,
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
    day: today(),
    saved: starting ? readIds(SAVED_KEY) : [],
    recent: starting ? readIds(RECENT_KEY) : [],
  });
  const old = model;
  model = reply.model;
  if (String(old?.saved) !== String(model.saved)) writeIds(SAVED_KEY, reply.saved);
  if (String(old?.recent) !== String(model.recent)) writeIds(RECENT_KEY, reply.recent);

  const next = document.createElement('template');
  next.innerHTML = reply.html;
  patchChildren(root, next.content);
  syncDialog();
  syncToast();
  if (reply.scroll) scrollTo({ top: 0, behavior: reply.scroll });
  if (reply.share) share(reply.share);
  return reply.handled;
}

// ---- DOM patching: keep elements that stay, so focus, typing and animations survive ----

const keyOf = (node) => node.nodeType === 1 ? node.getAttribute('data-key') : null;
const alike = (a, b) => a.nodeName === b.nodeName && keyOf(a) === keyOf(b);

function patchChildren(from, to) {
  const kept = new Set([...to.childNodes].map(keyOf));
  for (const node of [...from.childNodes]) {
    const key = keyOf(node);
    if (key !== null && !kept.has(key)) node.remove();
  }
  let old = from.firstChild;
  for (const fresh of [...to.childNodes]) {
    if (old && alike(old, fresh)) {
      const following = old.nextSibling;
      patchNode(old, fresh);
      old = following;
    } else if (old && keyOf(old) === null && keyOf(fresh) === null) {
      const following = old.nextSibling;
      old.replaceWith(fresh);
      old = following;
    } else {
      from.insertBefore(fresh, old);
    }
  }
  while (old) {
    const following = old.nextSibling;
    old.remove();
    old = following;
  }
}

function patchNode(old, fresh) {
  if (old.isEqualNode(fresh) && old.nodeName !== 'INPUT' && old.nodeName !== 'SELECT') return;
  if (old.nodeType !== 1) { old.nodeValue = fresh.nodeValue; return; }
  for (const { name } of [...old.attributes]) if (!fresh.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of fresh.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
  patchChildren(old, fresh);
  if (old.nodeName === 'INPUT' && old.value !== fresh.value) old.value = fresh.value;
  if (old.nodeName === 'SELECT' && old.value !== old.dataset.value) old.value = old.dataset.value;
}

// ---- Dialog focus, toast timer, sharing ----

function syncDialog() {
  const dialog = root.querySelector('[aria-modal]');
  if (dialog && !dialogOpen) {
    focusBefore = document.activeElement;
    overflowBefore = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
  } else if (!dialog && dialogOpen) {
    document.body.style.overflow = overflowBefore;
    if (focusBefore?.isConnected) focusBefore.focus({ preventScroll: true });
    focusBefore = null;
  }
  dialogOpen = Boolean(dialog);
}

function syncToast() {
  const id = root.querySelector('[data-toast]')?.dataset.toast ?? null;
  if (id === toastId) return;
  toastId = id;
  clearTimeout(toastTimer);
  if (id !== null) toastTimer = setTimeout(() => send('toast_done', id), 2600);
}

async function share(text) {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'A question from Kindling', text });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      // The share sheet is blocked: copy instead.
    }
  }
  send('shared', (await copy(text)) ? 'copied' : 'failed');
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch { /* Try the older way. */ }
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = true;
  area.style.cssText = 'position:fixed;opacity:0';
  document.body.append(area);
  area.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { area.remove(); }
}

// ---- Events ----

function listen() {
  root.addEventListener('click', (event) => {
    const message = event.target.closest('[data-on]')?.dataset.on;
    if (message === undefined) return;
    const [verb, ...rest] = message.split(':');
    send(verb, rest.join(':'));
    if (message === 'query:') root.querySelector('[data-input=query]')?.focus();
  });
  for (const type of ['input', 'change']) {
    root.addEventListener(type, (event) => {
      const verb = event.target.dataset?.input;
      if (verb && (event.target.nodeName === 'SELECT') === (type === 'change')) send(verb, event.target.value);
    });
  }
  root.addEventListener('mousedown', (event) => {
    if (event.target.dataset.backdrop) send(event.target.dataset.backdrop);
  });
  addEventListener('keydown', (event) => {
    if (!dialogOpen || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (['Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key) && send('key', event.key)) event.preventDefault();
  });

  let touch = null;
  root.addEventListener('touchstart', (event) => {
    touch = event.touches.length === 1 && event.target.closest('[data-swipe]')
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  root.addEventListener('touchend', (event) => {
    if (!touch || event.changedTouches.length !== 1) return;
    const { clientX, clientY } = event.changedTouches[0];
    const arg = `${clientX - touch.x},${clientY - touch.y}`;
    touch = null;
    send('swipe', arg);
  });
}

try {
  const response = await fetch('kindling.wasm');
  if (!response.ok) throw new Error(`kindling.wasm: ${response.status}`);
  step = await load(await response.arrayBuffer());
  root.replaceChildren();
  send('init');
  listen();
} catch (error) {
  console.error(error);
  root.textContent = `Kindling could not start: ${error.message}`;
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* Offline support is optional. */ });
}
