// Dev only (ref/ is not deployed). Compares the live poster with Figma's render, item by item.
//   const { measure } = await import('/ref/measure.js'); await measure()
// Text is re-drawn on a canvas at the DOM's own baselines (same font, same shaping), outlines
// and photos are drawn at their DOM boxes, then each item's ink is compared with ref/<id>.png:
//   dx, dy  centroid offset of the ink, frame px (ours − Figma)
//   mass    ink ratio (1 = same weight and size)
//   ours / fig  ink bounding boxes at 50 % coverage
//   photos: mean and max absolute RGB difference (0–255)
export async function measure() {
  const c = window.__flow.current, def = c.def, root = c.poster.root;
  root.style.transform = '';
  const W = 1080, H = 1350;
  const cs = getComputedStyle(root);
  const bg = cs.getPropertyValue('--bg').trim(), ink = cs.getPropertyValue('--ink').trim();
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const cv = new OffscreenCanvas(W, H), ctx = cv.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const rr = root.getBoundingClientRect(), s = rr.width / W;
  const regions = [];
  for (const n of [...root.children]) {
    if (n.classList.contains('t')) {
      ctx.font = `${parseFloat(n.style.fontSize)}px JJannon`;
      ctx.letterSpacing = n.style.letterSpacing; ctx.fontKerning = 'normal'; ctx.textRendering = 'geometricPrecision';
      ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic';
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const ln of n.querySelectorAll('.ln')) {
        const pr = document.createElement('span');
        pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        ln.append(pr); const b = pr.getBoundingClientRect(); pr.remove();
        const by = (b.bottom - rr.top) / s, lx = (ln.getBoundingClientRect().left - rr.left) / s;
        ctx.fillText(ln.textContent, lx, by);
        const m = ctx.measureText(ln.textContent);
        x0 = Math.min(x0, lx - m.actualBoundingBoxLeft); x1 = Math.max(x1, lx + m.actualBoundingBoxRight);
        y0 = Math.min(y0, by - m.actualBoundingBoxAscent); y1 = Math.max(y1, by + m.actualBoundingBoxDescent);
      }
      regions.push({ name: n.textContent.slice(0, 20), kind: 'text', x0, y0, x1, y1 });
    } else if (n.classList.contains('vi') || n.classList.contains('mark')) {
      const img = n.tagName === 'IMG' ? n : n.querySelector('img');
      const r = img.getBoundingClientRect();
      const x = (r.left - rr.left) / s, y = (r.top - rr.top) / s, w = r.width / s, h = r.height / s;
      ctx.drawImage(await load(img.src), x, y, w, h);
      regions.push({ name: (img.alt || 'img').slice(0, 20), kind: 'ink', x0: x, y0: y, x1: x + w, y1: y + h });
    } else if (n.classList.contains('slot')) {
      const r = n.getBoundingClientRect(), img = n.querySelector('img'), ir = img.getBoundingClientRect();
      const x = (r.left - rr.left) / s, y = (r.top - rr.top) / s, w = r.width / s, h = r.height / s;
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (ir.left - rr.left) / s, (ir.top - rr.top) / s, ir.width / s, ir.height / s);
      ctx.restore();
      regions.push({ name: 'photo ' + n.dataset.photo, kind: 'photo', x0: x, y0: y, x1: x + w, y1: y + h });
    }
  }
  const ref = await load(`ref/${def.id}.png`);
  const rc = new OffscreenCanvas(W, H).getContext('2d'); rc.drawImage(ref, 0, 0, W, H);
  const A = ctx.getImageData(0, 0, W, H).data, B = rc.getImageData(0, 0, W, H).data;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const bgL = lum(hex(bg)), inL = lum(hex(ink));
  const L = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  const out = [];
  for (const g of regions) {
    const pad = g.kind === 'text' ? 6 : 2;
    const X0 = Math.max(0, Math.floor(g.x0 - pad)), X1 = Math.min(W, Math.ceil(g.x1 + pad));
    const Y0 = Math.max(0, Math.floor(g.y0 - pad)), Y1 = Math.min(H, Math.ceil(g.y1 + pad));
    if (g.kind === 'photo') {
      let e = 0, n = 0, mx = 0;
      for (let y = Y0 + 3; y < Y1 - 3; y++) for (let x = X0 + 3; x < X1 - 3; x++) {
        const i = (y * W + x) * 4;
        for (let k = 0; k < 3; k++) { const d = Math.abs(A[i + k] - B[i + k]); e += d; mx = Math.max(mx, d); }
        n += 3;
      }
      out.push({ item: g.name, meanAbs: +(e / n).toFixed(2), max: mx });
      continue;
    }
    const st = (D) => {
      let m = 0, sx = 0, sy = 0, bx0 = 1e9, bx1 = -1, by0 = 1e9, by1 = -1;
      for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
        const i = (y * W + x) * 4, v = Math.max(0, Math.min(1, (bgL - L(D, i)) / (bgL - inL)));
        m += v; sx += v * x; sy += v * y;
        if (v > 0.5) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
      }
      return { m, cx: sx / m, cy: sy / m, bb: [bx0, by0, bx1, by1] };
    };
    const a = st(A), b = st(B);
    out.push({ item: g.name, dx: +(a.cx - b.cx).toFixed(2), dy: +(a.cy - b.cy).toFixed(2), mass: +(a.m / b.m).toFixed(3), ours: a.bb.join(','), fig: b.bb.join(',') });
  }
  return out;
}

// Every poster in turn: worst |dx|, |dy| and mass error per poster, plus photo differences.
export async function measureAll() {
  const f = window.__flow, all = {};
  for (let i = 0; i < 8; i++) {
    f.show(i);
    await new Promise((r) => setTimeout(r, 350));
    await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
    all[f.current.def.id] = await measure();
  }
  return all;
}
