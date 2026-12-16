// Builds one poster as DOM at Figma scale (1080 × 1350), item by item in Figma's layer order.
//   text   live type, one span per line (line height 100%, so the spans stack like Figma's lines)
//   photo  a clipped slot with the photo placed exactly as Figma crops it; the motion layer
//          (motion/photo-gl.js) draws over the <img> when motion is on
//   svg    an exported Figma outline (the info grid on posters 5–8) at its exact box
//   mark   the Melrose Hill script, plus a light sheen masked to its shape
import { FRAME, THEME, TRACK, PHOTOS } from './posters.js';

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const box = (n, { x, y, w, h }) => {
  n.style.left = `${x}px`;
  n.style.top = `${y}px`;
  if (w != null) n.style.width = `${w}px`;
  if (h != null) n.style.height = `${h}px`;
};

export function buildPoster(def) {
  const theme = THEME[def.theme];
  const root = el('article', 'poster', { 'data-id': def.id, 'aria-label': `${def.name}, Basic.Space Los Angeles poster` });
  root.style.setProperty('--bg', theme.bg);
  root.style.setProperty('--ink', theme.ink);
  root.style.width = `${FRAME.w}px`;
  root.style.height = `${FRAME.h}px`;

  const slots = [], marks = [];

  for (const it of def.items) {
    if (it.kind === 'text') {
      const p = el('p', `t t-${it.role}`);
      box(p, it);
      p.style.fontSize = `${it.size}px`;
      p.style.letterSpacing = `${+(it.size * TRACK).toFixed(4)}px`;
      for (const line of it.lines) {
        const s = el('span', 'ln');
        s.textContent = line;
        p.append(s);
      }
      root.append(p);
    } else if (it.kind === 'svg') {
      const img = el('img', 'vi', { src: it.src, alt: it.alt, decoding: 'async', draggable: 'false' });
      box(img, it);
      root.append(img);
    } else if (it.kind === 'photo') {
      const ph = PHOTOS[it.photo];
      const slot = el('div', 'slot', { 'data-photo': it.photo });
      box(slot, it);
      const [l, t, w, h] = it.crop;
      const img = el('img', '', { src: ph.src, alt: ph.alt, decoding: 'async', draggable: 'false' });
      box(img, { x: l * it.w, y: t * it.h, w: w * it.w, h: h * it.h });
      slot.append(img);
      root.append(slot);
      slots.push({ def: it, photo: ph, box: slot, img });
    } else if (it.kind === 'mark') {
      const wrap = el('div', 'mark');
      box(wrap, it);
      const img = el('img', '', { src: it.src, alt: it.alt, decoding: 'async', draggable: 'false' });
      img.style.width = `${it.w}px`;
      img.style.height = `${it.h}px`;
      const sheen = el('div', 'sheen', { 'aria-hidden': 'true' });
      sheen.style.setProperty('--mask', `url("${new URL(it.src, document.baseURI)}")`);
      const glint = el('div', 'glint');
      sheen.append(glint);
      wrap.append(img, sheen);
      root.append(wrap);
      marks.push({ def: it, glint, phase: marks.length * 3.1 });
    }
  }

  return { root, slots, marks };
}
