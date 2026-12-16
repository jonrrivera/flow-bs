// Basic.Space LA — poster viewer: switching, fit-to-screen, and the motion loop.
//
// URL flags:
//   #wordmark #building … #manifesto-steel   which poster
//   ?still                                   open with motion off
//   ?t=12.5                                  freeze motion at t seconds (motion fully on), for stills
//   ?ref                                     show the Figma difference overlay control (R key)
//
// Everything cuts: posters switch and motion turns on or off instantly, with no transitions.
// Motion (ambient only):
//   photos    cloud shadow and window glints on the brick; leaves and dappled sun on the signs
//   mark      a slow light sheen crosses the Melrose Hill script every few seconds
import { POSTERS, FRAME } from './posters.js';
import { buildPoster } from './poster.js';
import { PhotoGL } from './motion/photo-gl.js';

const q = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const frozen = q.has('t') ? parseFloat(q.get('t')) || 0 : null;
const glOK = PhotoGL.supported();

const state = {
  i: Math.max(0, POSTERS.findIndex((p) => p.id === location.hash.slice(1))),
  motion: !q.has('still') && (!reduce || frozen !== null),
  ref: false,
};

const $ = (id) => document.getElementById(id);
const stage = $('stage'), fit = $('fit'), nav = $('nav');
const btnMotion = $('motion'), btnRef = $('ref');

let current = null;      // { def, poster, layers, shownAt }
let scale = 1;
let raf = 0;
const t0 = performance.now();

// ---------- nav ----------
const navBtns = POSTERS.map((p, i) => {
  const b = document.createElement('button');
  b.className = 'btn';
  b.type = 'button';
  b.innerHTML = `<span class="n">${p.n}</span>${p.name}`;
  b.addEventListener('click', () => show(i));
  nav.append(b);
  return b;
});

// ---------- poster ----------
function show(i) {
  state.i = (i + POSTERS.length) % POSTERS.length;
  const def = POSTERS[state.i];
  if (current) {
    current.layers.forEach((l) => l.destroy());
    current.poster.root.remove();
  }
  const poster = buildPoster(def);
  const layers = [];
  if (glOK) {
    for (const s of poster.slots) {
      try { layers.push(new PhotoGL(s)); } catch (e) { console.warn('motion layer off:', e); }
    }
  }
  if (q.has('ref')) {
    const ref = document.createElement('img');
    ref.className = 'ref';
    ref.src = `ref/${def.id}.png`;
    ref.alt = '';
    ref.hidden = !state.ref;
    poster.root.append(ref);
    poster.ref = ref;
  }
  fit.append(poster.root);
  current = { def, poster, layers, shownAt: performance.now() };

  navBtns.forEach((b, j) => b.setAttribute('aria-current', String(j === state.i)));
  document.title = `${def.n} ${def.name} — Basic.Space LA`;
  history.replaceState(null, '', `${location.search}#${def.id}`);
  layout(true);
  kick();
}

// ---------- fit ----------
function layout(force = false) {
  const r = stage.getBoundingClientRect();
  const cs = getComputedStyle(stage);
  const w = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const h = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const s = Math.max(0.1, Math.min(w / FRAME.w, h / FRAME.h));
  if (!force && Math.abs(s - scale) < 1e-4) return;
  scale = s;
  fit.style.width = `${FRAME.w * s}px`;
  fit.style.height = `${FRAME.h * s}px`;
  if (current) {
    current.poster.root.style.setProperty('--s', s);
    const k = s * (window.devicePixelRatio || 1);
    current.layers.forEach((l) => l.resize(k));
  }
}
let resizeQueued = false;
addEventListener('resize', () => {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => { resizeQueued = false; layout(); kick(); });
});

// ---------- mark sheen ----------
// One sweep every CYCLE seconds, SWEEP seconds long; the first begins shortly after the poster
// appears. The glint is half the mark's width and travels from fully left to fully right.
const SHEEN = { cycle: 8.5, sweep: 2.6, delay: 1.4 };
function sheen(m, t, a) {
  const c = SHEEN.cycle;
  const p = ((((t - SHEEN.delay - m.phase) % c) + c) % c) / SHEEN.sweep;
  if (a <= 0 || p >= 1) { m.glint.style.opacity = '0'; return; }
  const e = p * p * (3 - 2 * p);
  m.glint.style.transform = `translate3d(${((-0.5 + 1.6 * e) * m.def.w).toFixed(2)}px,0,0)`;
  m.glint.style.opacity = (a * Math.sin(Math.PI * p)).toFixed(3);
}

// ---------- motion loop ----------
function kick() { if (!raf) raf = requestAnimationFrame(frame); }

function frame(now) {
  raf = 0;
  if (!current) return;
  const on = state.motion;
  const t = frozen !== null ? frozen : (now - t0) / 1000;
  const tp = frozen !== null ? frozen : (now - current.shownAt) / 1000;
  let pending = false;
  for (const l of current.layers) {
    l.canvas.hidden = !on || !l.ready;
    if (on) l.render(t, 1);
    if (!l.ready) pending = true;
  }
  for (const m of current.poster.marks) sheen(m, tp, on ? 1 : 0);
  if ((on && frozen === null) || pending) raf = requestAnimationFrame(frame);
}

// ---------- controls ----------
function setMotion(v) {
  state.motion = v;
  btnMotion.setAttribute('aria-pressed', String(state.motion));
  btnMotion.textContent = state.motion ? 'Motion on' : 'Motion off';
  kick();
}
function setRef(v) {
  state.ref = v;
  btnRef.setAttribute('aria-pressed', String(v));
  if (current?.poster.ref) current.poster.ref.hidden = !v;
}

btnMotion.addEventListener('click', () => setMotion(!state.motion));
if (q.has('ref')) { btnRef.hidden = false; btnRef.addEventListener('click', () => setRef(!state.ref)); }

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); show(state.i + 1); }
  else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); show(state.i - 1); }
  else if (k >= '1' && k <= String(POSTERS.length)) show(+k - 1);
  else if (k === 'm' || k === 'M') setMotion(!state.motion);
  else if ((k === 'r' || k === 'R') && q.has('ref')) setRef(!state.ref);
});
addEventListener('hashchange', () => {
  const i = POSTERS.findIndex((p) => p.id === location.hash.slice(1));
  if (i >= 0 && i !== state.i) show(i);
});

setMotion(state.motion);
document.fonts.ready.then(() => show(state.i));

// Console handle for checking frames: __flow.current.layers[0].render(t, amount);
// __flow.debug(n) shows a motion mask on every photo (0 off; see motion/photo-gl.js).
window.__flow = {
  state, show,
  get current() { return current; },
  debug(n) { current?.layers.forEach((l) => l.debug(n)); kick(); },
};
