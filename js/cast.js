/* ==========================================================
   I PERSONAGGI
   I disegni di Martina, a pezzi (base, pupille, palpebre, braccia,
   coda), su una griglia elastica: si piegano, si strizzano, si
   possono trascinare. La linea trema a 8 fotogrammi al secondo.
   ========================================================== */
(() => {
  "use strict";
  const T = (window.T = window.T || {});
  T.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  T.fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Su Chrome per iPhone svh e lvh cambiano quando la barra del browser sparisce, e la pagina "salta" mentre si scorre.
     Col dito si misura all'apertura e si rimisura solo girando il telefono (o se lo spazio diventa più piccolo). */
  T.vh = () => innerHeight;
  if (!T.fine) {
    const root = document.documentElement, probe = document.createElement("i"); let w = 0, sv = 0, moved = false;
    probe.style.cssText = "position:absolute;top:0;width:0;visibility:hidden;pointer-events:none"; document.body.append(probe);
    const read = (u) => { probe.style.height = "100" + u; const h = probe.getBoundingClientRect().height / 100; probe.style.height = "0"; return h; };
    const fix = () => {
      const cw = root.clientWidth, turned = cw !== w, s = read("svh"); if (!s || (!turned && moved && s >= sv - 0.01)) return;
      if (turned) { w = cw; moved = false; }
      if (!moved) root.style.setProperty("--lv", read("lvh") + "px");
      root.style.setProperty("--sv", (sv = s) + "px");
    };
    fix(); addEventListener("resize", fix); addEventListener("touchstart", () => { moved = true; }, { passive: true });
    T.vh = () => sv * 100 || innerHeight;
  }
  T.root = document.currentScript.src.replace(/js\/cast\.js.*$/, "");
  const clamp = (T.clamp = (v, a, b) => Math.max(a, Math.min(b, v)));
  const lerp = (T.lerp = (a, b, t) => a + (b - a) * t);
  const rand = (T.rand = (a, b) => a + Math.random() * (b - a));
  // passo di molla: [posizione, velocità]
  const spring = (T.spring = (s, target, k, d, dt) => {
    s[1] += ((target - s[0]) * k - s[1] * d) * dt;
    s[0] += s[1] * dt;
  });

  /* ---------- un solo ciclo di animazione per tutto il sito ---------- */
  const tasks = new Set();
  let last = 0, raf = 0;
  function frame(t) {
    raf = tasks.size ? requestAnimationFrame(frame) : 0;
    const dt = clamp((t - last) / 1000, 0.001, 0.033);
    last = t;
    tasks.forEach((f) => f(dt, t / 1000));
  }
  T.run = (f) => { tasks.add(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  T.stop = (f) => tasks.delete(f);
  T.step = (sec) => { for (let i = 0; i < sec * 60; i++) { const t = performance.now() / 1000 + i / 60; [...tasks].forEach((f) => f(1 / 60, t)); } }; // utile per le prove

  /* ---------- puntatore ---------- */
  const ptr = (T.ptr = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vy: 0, t: -1e9, touch: false });
  function track(e) {
    const now = performance.now(), dt = Math.max(8, now - ptr.t);
    if (dt < 120) { ptr.vx = lerp(ptr.vx, ((e.clientX - ptr.x) / dt) * 1000, 0.5); ptr.vy = lerp(ptr.vy, ((e.clientY - ptr.y) / dt) * 1000, 0.5); }
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; ptr.touch = e.pointerType !== "mouse";
  }
  addEventListener("pointermove", track, { passive: true });
  addEventListener("pointerdown", track, { passive: true });
  // guarda dove? il puntatore se si è mosso da poco, altrimenti in giro
  T.watching = () => performance.now() - ptr.t < (ptr.touch ? 1600 : 6000);

  /* ---------- WebGL condiviso ---------- */
  const VS = `#version 300 es
  in vec2 q;
  uniform vec4 rect, uv; uniform vec2 size, pivot, off, scl, atlas, view, grab, pull;
  uniform vec3 rot, place; uniform float B, C, S, R;
  out vec2 vUV; out vec2 vN;
  void main() {
    vec2 p = rect.xy + q * rect.zw;
    vec2 d = (p - pivot) * scl;
    float a = rot.x + rot.y * length(d) / rot.z, ca = cos(a), sa = sin(a);
    p = pivot + vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca) + off;
    vec2 n = vec2(p.x - size.x * .5, size.y - p.y) / size.y;
    vN = n;
    float Y = max(n.y, 0.), th = B * Y + C * sin(3.14159 * Y);
    float sx = 1. - S * .55, sy = 1. + S;
    vec2 m = vec2(B * Y * Y * .5 + C * (1. - cos(3.14159 * Y)) / 3.14159 + n.x * sx * cos(th), n.y * sy - n.x * sx * sin(th));
    vec2 g = n - grab;
    m += pull * exp(-dot(g, g) / R) * smoothstep(0., .3, n.y);
    vec2 s = vec2(place.x + m.x * place.z, place.y - m.y * place.z);
    gl_Position = vec4(s.x / view.x * 2. - 1., 1. - s.y / view.y * 2., 0., 1.);
    vUV = (uv.xy + q * uv.zw) / atlas;
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec2 vUV; in vec2 vN; uniform sampler2D tex; uniform float alpha, seed; uniform vec2 boil; out vec4 o;
  float h(vec2 p) { p = fract(p * vec2(.1031, .1030) + seed * .137); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    vec2 w = vec2(n(vN * 13. + 40.), n(vN * 13. + 90.)) - .5;
    o = texture(tex, vUV + w * boil, -.7) * alpha;
  }`;
  const NX = 14, NY = 30;
  let gl = null, glc = null, U = {}, count = 0;
  function initGL() {
    if (gl !== null) return gl;
    glc = document.createElement("canvas"); glc.width = glc.height = 16;
    gl = glc.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: true, powerPreference: "high-performance" }) || false;
    if (!gl) return gl;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); gl.useProgram(pr);
    const nU = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < nU; i++) { const a = gl.getActiveUniform(pr, i); U[a.name] = gl.getUniformLocation(pr, a.name); }
    const v = [], ix = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    count = ix.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const q = gl.getAttribLocation(pr, "q"); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    glc.addEventListener("webglcontextlost", (e) => { e.preventDefault(); gl = false; });
    return gl;
  }

  /* ---------- immagini + sagoma ---------- */
  const sheets = {};
  T.load = function load(id) {
    if (sheets[id]) return sheets[id];
    const d = window.CAST[id];
    return (sheets[id] = new Promise((ok, no) => {
      const img = new Image();
      img.onload = async () => {
        try { await img.decode(); } catch (e) {}
        const s = { img, d };
        // profilo sinistro/destro riga per riga: serve alle lettere della copertina
        const h = 96, w = Math.max(8, Math.round((d.w / d.h) * h));
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(img, 0, 0, d.w, d.h, 0, 0, w, h);
        const px = x.getImageData(0, 0, w, h).data;
        const solid = (i, j) => i >= 0 && i < w && px[(j * w + i) * 4 + 3] > 110;
        s.rows = [];
        for (let j = 0; j < h; j++) {
          let a = -1, b = -1;
          for (let i = 0; i < w - 3 && a < 0; i++) if (solid(i, j) && solid(i + 1, j) && solid(i + 2, j) && solid(i + 3, j)) a = i;
          for (let i = w - 1; i > 2 && b < 0; i--) if (solid(i, j) && solid(i - 1, j) && solid(i - 2, j) && solid(i - 3, j)) b = i;
          if (a >= 0) s.rows.push([(a - w / 2) / h, (b + 1 - w / 2) / h, 1 - (j + 0.5) / h]);
        }
        s.solid = (X, Y) => solid(Math.round(X * h + w / 2), Math.round((1 - Y) * h));
        ok(s);
      };
      img.onerror = no;
      img.src = T.root + "assets/cast/" + d.src;
    }));
  };
  function texture(s) {
    if (s.tex) return s.tex;
    s.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, s.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return s.tex;
  }

  /* ---------- un personaggio ---------- */
  const ORDER = { tail: -1, base: 0, pupil: 1, eye: 1, blink: 2, lid: 3, arm: 4, spark: 5 };
  class Actor {
    constructor(id) {
      this.id = id; this.d = window.CAST[id];
      this.sheet = null; T.load(id).then((s) => (this.sheet = s)).catch(() => {});
      this.parts = [...this.d.parts].map((p) => ({ ...p, kind: p.n === "base" ? "base" : p.kind })).sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
      this.b = [0, 0]; this.c = [0, 0]; this.s = [0, 0];
      this.px = [0, 0]; this.py = [0, 0]; this.grab = [0, 0.6];
      this.y = [0, 0]; this.yT = 0; // spostamento verticale (in altezze)
      this.gx = 0; this.gy = 0; this.tx = 0; this.ty = 0; this.nextLook = 0;
      this.blinkAt = rand(1, 3); this.blinking = 0;
      this.aL = [0, 0]; this.aR = [0, 0]; this.pose = null; this.poseEnd = 0;
      this.held = false; this.phase = rand(0, 9); this.time = 0;
      this.x = 0; this.ground = 0; this.h = 100; // posizione sullo schermo (px)
    }
    /* pose e reazioni */
    wave(sec = 2) { this.pose = "wave"; this.poseEnd = this.time + sec; }
    cheer(sec = 2.4) { this.pose = "cheer"; this.poseEnd = this.time + sec; }
    hop(v = 2.2) { this.y[1] += v; this.s[1] -= 2.4; }
    poke(v) { this.b[1] += v; this.c[1] -= v * 0.5; }
    enter() { this.y = [-1.25, 0]; this.yT = 0; this.s = [0.12, 0]; }
    leave() { this.yT = -1.6; this.s[1] -= 3; }
    warp(X, Y) {
      const B = this.b[0], C = this.c[0], S = this.s[0], y = Math.max(Y, 0), th = B * y + C * Math.sin(Math.PI * y);
      const sx = 1 - S * 0.55, sy = 1 + S, gx = X - this.grab[0], gy = Y - this.grab[1];
      const k = clamp(Y / 0.3, 0, 1), w = Math.exp(-(gx * gx + gy * gy) / 0.09) * k * k * (3 - 2 * k);
      return [
        this.x + (B * y * y * 0.5 + (C * (1 - Math.cos(Math.PI * y))) / Math.PI + X * sx * Math.cos(th) + this.px[0] * w) * this.h,
        this.ground - this.y[0] * this.h - (Y * sy - X * sx * Math.sin(th) + this.py[0] * w) * this.h,
      ];
    }
    // punto dello schermo → coordinate del disegno (approssimate)
    local(sx, sy) { const Y = (this.ground - this.y[0] * this.h - sy) / this.h; return [(sx - this.x) / this.h - (this.b[0] * Y * Y) / 2, Y / (1 + this.s[0])]; }
    hit(sx, sy) {
      if (!this.sheet) return false;
      const [X, Y] = this.local(sx, sy);
      for (const o of [0, 0.03, -0.03]) if (this.sheet.solid(X + o, Y)) return true;
      return false;
    }
    update(dt, look) {
      const t = (this.time += dt), ph = this.phase;
      if (T.calm) { this.y[0] = this.yT; return; }
      // piega: respiro lento + rimbalzi
      const sway = Math.sin(t * 0.9 + ph) * 0.035 + (look ? look.lean || 0 : 0);
      spring(this.b, sway, 46, 4.2, dt);
      spring(this.c, -this.b[1] * 0.02, 120, 6, dt);
      spring(this.y, this.yT, this.yT < -1 ? 60 : 120, this.yT < -1 ? 14 : 12, dt);
      spring(this.s, clamp(this.y[1] * 0.05, -0.2, 0.22) + Math.sin(t * 2.1 + ph) * 0.008, 260, 11, dt);
      if (this.held) {
        this.px[0] = lerp(this.px[0], this.hx, 0.35); this.py[0] = lerp(this.py[0], this.hy, 0.35); this.px[1] = this.py[1] = 0;
      } else { spring(this.px, 0, 170, 6.5, dt); spring(this.py, 0, 170, 6.5, dt); }
      // sguardo
      if (look && look.x !== undefined) { this.tx = look.x; this.ty = look.y; this.nextLook = t + 1.2; }
      else if (t > this.nextLook) { this.tx = rand(-0.9, 0.9); this.ty = rand(-0.5, 0.6); this.nextLook = t + rand(0.9, 2.6); }
      const e = 1 - Math.pow(0.0005, dt);
      this.gx = lerp(this.gx, this.tx, e); this.gy = lerp(this.gy, this.ty, e);
      if (t > this.blinkAt) { this.blinking = t + 0.12; this.blinkAt = t + (Math.random() < 0.22 ? 0.26 : rand(2, 5)); }
      // braccia
      if (this.pose && t > this.poseEnd) this.pose = null;
      let L = -0.02 - this.b[1] * 0.12, R = 0.02 - this.b[1] * 0.12;
      if (this.pose === "wave") R = -2.05 + Math.sin(t * 11) * 0.3;
      if (this.pose === "cheer") { L = 2.15 + Math.sin(t * 12) * 0.22; R = -2.15 - Math.sin(t * 12 + 1) * 0.22; }
      spring(this.aL, L, 110, 9, dt); spring(this.aR, R, 110, 9, dt);
    }
    /* disegna dentro una regione WebGL grande W×H px, con scala dpr */
    drawGL(W, H, ox, oy, dpr, alpha = 1) {
      const s = this.sheet, d = this.d, t = this.time;
      if (!s) return;
      const k = 1; // le coordinate dei pezzi sono già in px dell'atlante
      gl.bindTexture(gl.TEXTURE_2D, texture(s));
      gl.uniform2f(U.view, W, H); gl.uniform2f(U.size, d.w, d.h); gl.uniform2f(U.atlas, d.size[0], d.size[1]);
      gl.uniform3f(U.place, (this.x - ox) * dpr, (this.ground - this.y[0] * this.h - oy) * dpr, this.h * dpr);
      gl.uniform1f(U.B, this.b[0]); gl.uniform1f(U.C, this.c[0]); gl.uniform1f(U.S, this.s[0]); gl.uniform1f(U.R, 0.09);
      gl.uniform2f(U.grab, this.grab[0], this.grab[1]); gl.uniform2f(U.pull, this.px[0], this.py[0]);
      const px = d.h / (this.h || 1);
      gl.uniform1f(U.seed, T.calm ? 1 : Math.floor(t * 8 + this.phase) % 5);
      gl.uniform2f(U.boil, (3.2 * px) / d.size[0], (3.2 * px) / d.size[1]);
      for (const p of this.parts) {
        let ox = 0, oy = 0, sx = 1, sy = 1, r = 0, curl = 0, a = alpha;
        const blink = t < this.blinking;
        if (p.kind === "pupil" || p.kind === "eye") {
          ox = p.center[0] + this.gx * p.range[0]; oy = p.center[1] + this.gy * p.range[1] + (p.skew ? this.gx * p.skew[0] : 0);
          if (p.kind === "eye" && blink) sy = 0.12;
        } else if (p.kind === "blink") { if (!blink) continue; }
        else if (p.kind === "tail") { r = Math.sin(t * 1.6 + this.phase) * 0.14 + this.b[1] * 0.1; curl = Math.sin(t * 1.6 + this.phase - 1.1) * 0.42; }
        else if (p.kind === "arm") { const A = p.n === "armL" ? this.aL : this.aR; r = A[0]; curl = -A[1] * 0.035; }
        else if (p.kind === "spark") { const f = Math.floor(t * 8); a *= f % 9 < 6 ? 1 : 0; sx = sy = 0.86 + ((f * 7) % 5) * 0.07; r = (((f * 3) % 5) - 2) * 0.05; }
        const [u, v, w, h] = p.uv, piv = p.pivot || [p.at[0] + w / 2, p.at[1] + h / 2];
        gl.uniform4f(U.rect, p.at[0], p.at[1], w, h); gl.uniform4f(U.uv, u, v, w, h);
        gl.uniform2f(U.pivot, piv[0], piv[1]); gl.uniform2f(U.off, ox * k, oy * k); gl.uniform2f(U.scl, sx, sy);
        gl.uniform3f(U.rot, r, curl, Math.max(w, h)); gl.uniform1f(U.alpha, a);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
    }
    draw2D(ctx) { // senza WebGL: il disegno fermo
      const s = this.sheet, d = this.d; if (!s) return;
      const k = this.h / d.h, x0 = this.x - (d.w / 2) * k, y0 = this.ground - this.y[0] * this.h - this.h;
      for (const p of this.parts) if (p.kind !== "blink") ctx.drawImage(s.img, ...p.uv, x0 + (p.at[0] + (p.center ? p.center[0] : 0)) * k, y0 + (p.at[1] + (p.center ? p.center[1] : 0)) * k, p.uv[2] * k, p.uv[3] * k);
    }
  }
  T.Actor = Actor;

  /* copia i personaggi su una tela 2D. region = [x, y, w, h] in px css della tela */
  T.paint = function paint(ctx, actors, region, dpr) {
    if (!initGL()) { actors.forEach((a) => a.draw2D(ctx)); return; }
    const [x, y, w, h] = region, W = Math.ceil(w * dpr), H = Math.ceil(h * dpr);
    if (W < 1 || H < 1) return;
    if (glc.width < W || glc.height < H) { glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, H); }
    gl.viewport(0, glc.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    actors.forEach((a) => a.drawGL(W, H, x, y, dpr));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(glc, 0, 0, W, H, Math.round(x * dpr), Math.round(y * dpr), W, H);
    ctx.restore();
  };

  // direzione dello sguardo verso il puntatore, da un punto dello schermo
  T.lookFrom = (cx, cy, k = 1) => {
    if (!T.watching()) return { lean: 0 };
    const dx = ptr.x - cx, dy = ptr.y - cy;
    return { x: clamp(dx / 320, -1, 1), y: clamp(dy / 320, -1, 1), lean: clamp(dx / 900, -1, 1) * 0.12 * k };
  };

  /* ---------- un personaggio dentro la pagina ----------
     <div class="stage" data-actor="gattone"></div>
     Alto quanto il suo contenitore, coi piedi sul bordo basso. */
  T.Stage = class Stage {
    constructor(el, signal) {
      this.el = el; this.actor = new Actor(el.dataset.actor);
      this.cv = document.createElement("canvas"); this.cv.setAttribute("aria-hidden", "true"); el.appendChild(this.cv);
      this.ctx = this.cv.getContext("2d");
      this.tick = this.tick.bind(this); this.lastScroll = scrollY; this.seen = false;
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          if (!this.seen) { this.seen = true; if (!T.calm && el.dataset.enter !== "no") this.actor.enter(); T.load(this.actor.id).then(() => el.dispatchEvent(new CustomEvent("actor:in"))).catch(() => {}); }
          T.run(this.tick);
        } else T.stop(this.tick);
      }, { rootMargin: "60px" });
      io.observe(el);
      const ro = new ResizeObserver(() => this.size()); ro.observe(el);
      signal.addEventListener("abort", () => { io.disconnect(); ro.disconnect(); T.stop(this.tick); });
      if (el.dataset.still === undefined) this.touch(signal);
    }
    size() {
      const w = this.el.clientWidth, h = this.el.clientHeight;
      this.dpr = Math.min(2, devicePixelRatio || 1); this.m = Math.round(h * 0.34);
      this.W = w + this.m * 2; this.H = h + this.m;
      this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
      this.cv.style.cssText = `position:absolute;left:${-this.m}px;top:${-this.m}px;width:${this.W}px;height:${this.H}px;pointer-events:none`;
      this.actor.x = this.m + w / 2; this.actor.ground = this.H; this.actor.h = h;
    }
    touch(signal) {
      const el = this.el, a = this.actor; let sx = 0, sy = 0, moved = false;
      const pos = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left + this.m, e.clientY - r.top + this.m]; };
      el.addEventListener("pointerdown", (e) => { const [x, y] = pos(e); a.grab = a.local(x, y); a.hx = a.hy = 0; a.held = true; moved = false; sx = e.clientX; sy = e.clientY; el.setPointerCapture(e.pointerId); }, { signal });
      el.addEventListener("pointermove", (e) => {
        if (a.held) { const dx = (e.clientX - sx) / a.h, dy = (sy - e.clientY) / a.h, k = 1 + Math.hypot(dx, dy) * 0.7; a.hx = dx / k; a.hy = dy / k; if (Math.hypot(dx, dy) > 0.03) moved = true; }
        else a.poke(clamp(T.ptr.vx / 9000, -0.25, 0.25));
      }, { signal });
      const up = () => { if (!a.held) return; a.held = false; if (!moved) { a.hop(); el.dispatchEvent(new CustomEvent("actor:tap")); } };
      el.addEventListener("pointerup", up, { signal }); el.addEventListener("pointercancel", () => (a.held = false), { signal });
    }
    tick(dt) {
      const a = this.actor; if (!a.sheet || !this.W) return;
      const r = this.el.getBoundingClientRect(), dy = scrollY - this.lastScroll; this.lastScroll = scrollY;
      if (dy) a.s[1] += clamp(dy * 0.012, -0.5, 0.5);
      a.update(dt, T.lookFrom(r.left + r.width / 2, r.top + r.height * 0.35));
      this.ctx.clearRect(0, 0, this.cv.width, this.cv.height);
      T.paint(this.ctx, [a], [0, 0, this.W, this.H], this.dpr);
    }
  };
})();
