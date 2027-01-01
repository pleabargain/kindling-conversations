// The browser side of Kindling. All state changes, search, shuffling and HTML come from Blood
// (kindling.wasm); this file forwards events, patches the DOM, and does what WebAssembly cannot:
// storage, sharing, focus and timers.
import { load } from './engine.js';

const SAVED_KEY = 'kindling.saved.v1';
const RECENT_KEY = 'kindling.recent.v1';
const FONT_KEY = 'kindling.font.v1';
const root = document.getElementById('root');

let step, model = null;
let toastId = null, toastTimer = 0;
let dialogs = [], overflowBefore = '';

function readIds(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch { return []; }
}
const writeIds = (key, ids) => store(key, JSON.stringify(ids));
function stored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key, text) {
  try { localStorage.setItem(key, text); } catch { /* Full or blocked: keep going. */ }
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
    font: starting ? stored(FONT_KEY) : null,
  });
  const old = model;
  model = reply.model;
  if (String(old?.saved) !== String(model.saved)) writeIds(SAVED_KEY, reply.saved);
  if (String(old?.recent) !== String(model.recent)) writeIds(RECENT_KEY, reply.recent);
  if (old && (old.size !== model.size || old.face !== model.face)) store(FONT_KEY, reply.font);

  const next = document.createElement('template');
  next.innerHTML = reply.html;
  patchChildren(root, next.content);
  syncDialog();
  syncToast();
  if (reply.scroll) scrollTo({ top: 0, behavior: reply.scroll });
  if (reply.copy) copy(reply.copy).then((done) => send('shared', done ? 'copied' : 'failed'));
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

// Dialogs can stack: a sheet over an open card. Only the top one can be used, and closing it
// returns focus to where it was.
function syncDialog() {
  const open = [...root.querySelectorAll('[aria-modal]')];
  const keys = open.map((dialog) => dialog.closest('[data-key]').dataset.key);
  let focus = null;
  if (!dialogs.length && open.length) {
    overflowBefore = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  } else if (dialogs.length && !open.length) {
    document.body.style.overflow = overflowBefore;
  }
  const focused = document.activeElement;
  while (dialogs.length && !keys.includes(dialogs.at(-1).key)) focus = dialogs.pop().before;
  const top = open.at(-1);
  for (const key of keys) {
    if (dialogs.some((dialog) => dialog.key === key)) continue;
    dialogs.push({ key, before: focused });
    focus = top.querySelector('[data-autofocus]');
  }
  for (const part of root.querySelector('.app').children) {
    part.inert = Boolean(top) && !part.contains(top) && !part.dataset.toast;
  }
  if (focus?.isConnected) focus.focus({ preventScroll: true });
}

function syncToast() {
  const id = root.querySelector('[data-toast]')?.dataset.toast ?? null;
  if (id === toastId) return;
  toastId = id;
  clearTimeout(toastTimer);
  if (id !== null) toastTimer = setTimeout(() => send('toast_done', id), 2600);
}

async function share({ title, text, url }) {
  try {
    await navigator.share({ title, text, url });
  } catch (error) {
    if (error.name === 'AbortError') return; // Closed without sharing.
    send('share_copy');
  }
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
  // Inside the open dialog: everything else is inert and cannot be selected.
  (root.querySelector('.sheet-top [aria-modal]') ?? document.body).append(area);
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
    if (!dialogs.length || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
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

// Opens the page or card in the address, then clears it so that a reload does not open it again.
function openLink() {
  const hash = location.hash.slice(1);
  if (hash && send('open_link', hash)) history.replaceState(null, '', location.pathname + location.search);
}

try {
  const response = await fetch('kindling.wasm');
  if (!response.ok) throw new Error(`kindling.wasm: ${response.status}`);
  step = await load(await response.arrayBuffer());
  root.replaceChildren();
  document.documentElement.classList.toggle('can-share', typeof navigator.share === 'function');
  send('init');
  listen();
  openLink();
  addEventListener('hashchange', openLink);
} catch (error) {
  console.error(error);
  root.textContent = `Kindling could not start: ${error.message}`;
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* Offline support is optional. */ });
}
