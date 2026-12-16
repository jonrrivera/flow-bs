// Motion layer for one photo slot. One WebGL2 canvas per slot, drawn over the slot's <img>.
//
// The texture is the slot's own crop (plus a margin), drawn by the browser at the slot's
// on-screen pixel size, so at rest the canvas matches the <img> pixel for pixel. Every effect
// is a small displacement or tonal change scaled by `amount`; at amount 0 nothing changes.
//
// Effects are defined per photo in posters.js, in photo space, so every crop of a photo
// (the wide and tall brick crops, the four sign tiles) shares one light:
//   cloud   a soft cloud shadow drifts across the facade; the sky (blue) is left alone
//   glass   the upper windows catch a passing reflection
//   leaves  hedge leaves breathe in a light breeze (displacement, masked to green)
//   dapple  sun through the hedge moves slowly across sign and leaves
//   grain   film grain, held for two frames at 24 fps (12 new frames a second)
// Debug views (window.__flow.debug(n)): 1 cloud shadow, 2 glass mask, 3 leaves mask, 4 dapple.

const MARGIN = 16; // frame px of crop kept around the slot, so displaced edges never sample outside

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5); gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;                 // slot uv, origin top-left
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uSlot;          // slot size, frame px
uniform vec2 uK;             // device px per frame px (x, y)
uniform float uMarginD;      // texture margin, whole device px
uniform vec2 uTexSize;       // texture size, device px
uniform vec4 uCrop;          // photo placement in the slot: left, top, width, height (fractions)
uniform float uAspect;       // photo h / w
uniform float uTime;
uniform float uAmt;          // master amount 0..1
uniform float uGrain;
uniform float uGrainFrame;
uniform vec3 uCloud;         // amount, scale (width units), speed (width units / s)
uniform vec3 uGlass;         // amount, band top, band bottom (width units)
uniform vec3 uLeaves;        // amp (frame px), scale (width units), speed
uniform vec3 uDapple;        // amount, scale (width units), speed (width units / s)
uniform int uDebug;

float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= .5; } return s; }

// photo space (width units) -> texture uv
vec2 texUV(vec2 P) {
  vec2 sp = P / vec2(1., uAspect);
  vec2 f = (sp * uCrop.zw + uCrop.xy) * uSlot;
  return (f * uK + uMarginD) / uTexSize;
}

void main() {
  vec2 s = (vUv - uCrop.xy) / uCrop.zw;        // photo uv
  vec2 S = s * vec2(1., uAspect);              // photo space in width units
  float px = 1. / (uCrop.z * uSlot.x);         // one frame px, in width units
  float t = uTime;
  vec2 P = S;
  float dbg = 0.;

  if (uLeaves.x > 0.) {
    // Mask from a blurred mip, so it reaches just past each leaf edge and the edge moves too.
    vec3 cb = textureLod(uTex, texUV(S), 3.).rgb;
    float m = smoothstep(.01, .055, cb.g - max(cb.r, cb.b));
    vec2 q = S / uLeaves.y + vec2(t, -t * .6) * uLeaves.z;
    float gust = .62 + .38 * sin(t * .37) * sin(t * .23 + 1.3);
    vec2 n = vec2(fbm(q), fbm(q + vec2(5.2, 1.3))) - .47;
    P += n * 2. * uLeaves.x * px * m * gust * uAmt;
    if (uDebug == 3) dbg = m;
  }

  vec3 col = textureLod(uTex, texUV(P), 0.).rgb;
  float l = dot(col, vec3(.2126, .7152, .0722));

  if (uCloud.x > 0.) {
    float sky = smoothstep(.1, .22, col.b - col.r);
    vec2 q = (S - vec2(t, t * .16) * uCloud.z) / uCloud.y;
    float c = fbm(q) * .72 + fbm(q * .45 + vec2(3.1, 7.7) + t * .006) * .28;
    float sh = smoothstep(.46, .64, c) * (1. - sky);
    col *= 1. - uCloud.x * sh * uAmt;
    col.b += .01 * sh * uAmt;                  // shade is a touch cooler than sun
    if (uDebug == 1) dbg = sh;
  }

  if (uGlass.x > 0.) {
    float band = smoothstep(uGlass.y, uGlass.y + .006, S.y) * (1. - smoothstep(uGlass.z - .006, uGlass.z, S.y));
    // Panes are cool grey (b − r ≈ .08–.13, luminance .3–.57); frames, arch shadows and brick
    // are warm (b − r ≤ 0), the painted wall is near neutral.
    float cool = smoothstep(.035, .08, col.b - col.r);
    float mid = smoothstep(.2, .28, l) * (1. - smoothstep(.62, .7, l));
    float g = band * cool * mid;
    float r = smoothstep(.5, .76, fbm(vec2(S.x * 2.4 + t * .028, S.y * 6. - t * .01)));
    col = mix(col, vec3(.74, .79, .86), g * r * uGlass.x * uAmt);
    if (uDebug == 2) dbg = g;
  }

  if (uDapple.x > 0.) {
    vec2 q = (S + vec2(t, t * .4) * uDapple.z) / uDapple.y;
    float w = fbm(q + .6 * vec2(fbm(q * 1.9 - t * .03), fbm(q * 1.9 + 4.1 + t * .02)));
    float lit = smoothstep(.44, .62, w);
    col *= 1. + uDapple.x * (lit * 2. - 1.) * uAmt;
    if (uDebug == 4) dbg = lit;
  }

  float g = hash12(floor(gl_FragCoord.xy) + uGrainFrame * vec2(37.17, 17.71)) - .5;
  col += g * uGrain * uAmt * (.55 + .45 * (1. - abs(l * 2. - 1.)));

  if (uDebug > 0) col = mix(col * .35, vec3(1., .2, .1), dbg);
  outColor = vec4(clamp(col, 0., 1.), 1.);
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}

export class PhotoGL {
  static supported() {
    try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
  }

  constructor(slot) {
    this.slot = slot; // { def, photo, box, img }
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'gl';
    this.canvas.setAttribute('aria-hidden', 'true');
    const gl = this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');

    const prog = this.prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    // Mipmapped for the blurred leaf mask; the picture itself is always read at level 0.
    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.u = {};
    const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(prog, i).name.replace(/\[0\]$/, '');
      this.u[name] = gl.getUniformLocation(prog, name);
    }
    this.setStatic();
    slot.box.append(this.canvas);
    this.k = 0;
  }

  setStatic() {
    const { gl, u } = this;
    const { def, photo } = this.slot;
    const m = photo.motion || {};
    gl.uniform2f(u.uSlot, def.w, def.h);
    gl.uniform4f(u.uCrop, ...def.crop);
    gl.uniform1f(u.uAspect, photo.h / photo.w);
    gl.uniform1f(u.uGrain, m.grain || 0);
    const c = m.cloud, g = m.glass, l = m.leaves, d = m.dapple;
    gl.uniform3f(u.uCloud, c ? c.amount : 0, c ? c.scale : 1, c ? c.speed : 0);
    gl.uniform3f(u.uGlass, g ? g.amount : 0, g ? g.y0 : 0, g ? g.y1 : 0);
    gl.uniform3f(u.uLeaves, l ? l.amp : 0, l ? l.scale : 1, l ? l.speed : 0);
    gl.uniform3f(u.uDapple, d ? d.amount : 0, d ? d.scale : 1, d ? d.speed : 0);
    gl.uniform1i(u.uDebug, 0);
  }

  debug(n) { this.gl.uniform1i(this.u.uDebug, n | 0); }

  // k = device px per frame px (poster scale × devicePixelRatio). Rebuilds the texture at that size.
  resize(k) {
    const { def } = this.slot;
    const img = this.slot.img;
    if (!img.complete || !img.naturalWidth) { img.addEventListener('load', () => this.resize(k), { once: true }); return; }
    if (Math.abs(k - this.k) < 1e-3) return;
    this.k = k;
    const { gl } = this;
    const cw = Math.round(def.w * k), ch = Math.round(def.h * k);
    this.canvas.width = cw;
    this.canvas.height = ch;
    gl.viewport(0, 0, cw, ch);

    // Whole-pixel margin, so at rest every fragment samples a texel centre (no resampling blur).
    const md = Math.ceil(MARGIN * k), kx = cw / def.w, ky = ch / def.h;
    const tw = cw + 2 * md, th = ch + 2 * md;
    const oc = new OffscreenCanvas(tw, th);
    const ctx = oc.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const [l, t, w, h] = def.crop;
    ctx.drawImage(img, l * def.w * kx + md, t * def.h * ky + md, w * def.w * kx, h * def.h * ky);
    gl.uniform2f(this.u.uK, kx, ky);
    gl.uniform1f(this.u.uMarginD, md);
    gl.uniform2f(this.u.uTexSize, tw, th);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, oc);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.ready = true;
  }

  render(time, amount) {
    if (!this.ready) return;
    const { gl, u } = this;
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uAmt, amount);
    gl.uniform1f(u.uGrainFrame, Math.floor(time * 12));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy() {
    this.canvas.remove();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
