/* ==========================================================
   LA COPERTINA
   Un personaggio alla volta. MARTINA AGUECI è un lettering
   disegnato a codice: le lettere si stringono e si allargano
   per fare spazio alla sagoma che hanno accanto.
   ========================================================== */
(() => {
  "use strict";
  const T = window.T, { clamp, lerp, spring } = T;

  // chi entra in scena, su che colore, quanto è alto (rispetto alla copertina)
  // sul telefono: x = posizione orizzontale, big = quanto è più grande, per non finire con la faccia dietro la barra del browser
  const SHOW = [
    { id: "tina", bg: "#C5ABF2", h: 0.74 },
    { id: "mago", bg: "#FFE75E", h: 0.8 },
    { id: "papillon", bg: "#FF9D57", h: 0.6 },
    { id: "strega", bg: "#8FD0AC", h: 0.8 },
    { id: "giraffa", bg: "#C5ABF2", h: 0.84 },
    { id: "goblin", bg: "#FFE75E", h: 0.56 },
    { id: "gattone", bg: "#83BFF2", h: 0.54, x: 0.56 },
    { id: "corna", bg: "#FF9D57", h: 0.6, sink: 0.045, big: 1.2, x: 0.63 },
  ];

  /* ---------- le lettere, in un quadrato 0–1 ----------
     ru/rv = raggio degli angoli. Ogni lettera è un elenco di tratti. */
  const arc = (cx, cy, ru, rv, a, b, n = 9) => { const o = []; for (let i = 0; i <= n; i++) { const t = a + ((b - a) * i) / n; o.push([cx + Math.cos(t) * ru, cy + Math.sin(t) * rv]); } return o; };
  const PI = Math.PI;
  const v = (x, a, b, n = 44) => Array.from({ length: n + 1 }, (_, i) => [x, a + ((b - a) * i) / n]);
  const hz = (y, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, y]);
  const G = {
    M: [1.86, (r, q) => [[...v(0, 1, 0), ...hz(0, 0, 1 - r / 2).slice(1), ...arc(1 - r / 2, q, r / 2, q, -PI / 2, 0).slice(1), ...v(1, q, 1).slice(1)], v(0.5, 0, 1)]],
    A: [1.04, (r, q) => [[...v(0, 1, q), ...arc(r, q, r, q, PI, PI * 1.5).slice(1), ...hz(0, r, 1 - r).slice(1), ...arc(1 - r, q, r, q, -PI / 2, 0).slice(1), ...v(1, q, 1).slice(1)], hz(0.62, 0, 1)]],
    R: [1, (r, q) => [[...v(0, 1, 0), ...hz(0, 0, 1 - r).slice(1), ...arc(1 - r, q, r, q, -PI / 2, 0).slice(1), ...v(1, q, 0.5 - q, 8).slice(1), ...arc(1 - r, 0.5 - q, r, q, 0, PI / 2).slice(1), ...hz(0.5, 1 - r, 0).slice(1)], [...arc(1 - r, 0.5 + q, r, q, -PI / 2, 0), ...v(1, 0.5 + q, 1, 12).slice(1)]]],
    T: [1.12, () => [hz(0, 0, 1), v(0.5, 0, 1)]],
    I: [0, () => [v(0.5, 0, 1)]],
    N: [0.98, (r, q) => [[...v(0, 1, 0), ...hz(0, 0, 1 - r).slice(1), ...arc(1 - r, q, r, q, -PI / 2, 0).slice(1), ...v(1, q, 1).slice(1)]]],
    G: [1.02, (r, q) => [[...v(1, 0.3, q, 6), ...arc(1 - r, q, r, q, 0, -PI / 2).slice(1), ...hz(0, 1 - r, r).slice(1), ...arc(r, q, r, q, -PI / 2, -PI).slice(1), ...v(0, q, 1 - q).slice(1), ...arc(r, 1 - q, r, q, PI, PI / 2).slice(1), ...hz(1, r, 1 - r).slice(1), ...arc(1 - r, 1 - q, r, q, PI / 2, 0).slice(1), ...v(1, 1 - q, 0.56, 10).slice(1), ...hz(0.56, 1, 0.45, 4).slice(1)]]],
    U: [1, (r, q) => [[...v(0, 0, 1 - q), ...arc(r, 1 - q, r, q, PI, PI / 2).slice(1), ...hz(1, r, 1 - r).slice(1), ...arc(1 - r, 1 - q, r, q, PI / 2, 0).slice(1), ...v(1, 1 - q, 0).slice(1)]]],
    E: [0.86, () => [[...hz(0, 1, 0), ...v(0, 0, 1).slice(1), ...hz(1, 0, 1).slice(1)], hz(0.5, 0, 0.86)]],
    C: [0.96, (r, q) => [[...v(1, 0.3, q, 6), ...arc(1 - r, q, r, q, 0, -PI / 2).slice(1), ...hz(0, 1 - r, r).slice(1), ...arc(r, q, r, q, -PI / 2, -PI).slice(1), ...v(0, q, 1 - q).slice(1), ...arc(r, 1 - q, r, q, PI, PI / 2).slice(1), ...hz(1, r, 1 - r).slice(1), ...arc(1 - r, 1 - q, r, q, PI / 2, 0).slice(1), ...v(1, 1 - q, 0.7, 6).slice(1)]]],
  };
  // posizioni delle lettere in una parola, in "aste": 1 = distanza fra due aste
  function setWord(word) {
    let u = 0.24; const L = [];
    [...word].forEach((c, i) => { if (i) u += 1.16; L.push({ c, u0: u, w: G[c][0], f: G[c][1] }); u += G[c][0]; });
    const total = u + 0.24;
    return { L: L.map((l) => ({ ...l, u0: l.u0 / total, w: l.w / total })), n: total };
  }
  const WORDS = [setWord("MARTINA"), setWord("AGUECI")];

  /* nastro a spessore variabile lungo una spezzata: pts = [x, y, spessore] */
  function ribbon(ctx, Q, th) {
    const P = [Q[0]]; for (const p of Q) { const l = P[P.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.6) P.push(p); }
    const n = P.length; if (n < 2) return;
    const nx = [], ny = [], hw = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy) || 1e-6;
      nx.push(-dy / l); ny.push(dx / l);
      const tv = (P[i][2] + P[i + 1][2]) / 2, k = (dx / l) * (dx / l);
      hw.push((tv * (1 - k) + th * k) / 2);
    }
    const O = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 2, i), det = nx[a] * ny[b] - ny[a] * nx[b];
      if (Math.abs(det) > 0.5) O.push([(hw[a] * ny[b] - hw[b] * ny[a]) / det, (nx[a] * hw[b] - nx[b] * hw[a]) / det]);
      else { let mx = nx[a] + nx[b], my = ny[a] + ny[b]; const l = Math.hypot(mx, my) || 1, w = (hw[a] + hw[b]) / 2; O.push([(mx / l) * w, (my / l) * w]); }
    }
    ctx.moveTo(P[0][0] + O[0][0], P[0][1] + O[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(P[i][0] + O[i][0], P[i][1] + O[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(P[i][0] - O[i][0], P[i][1] - O[i][1]);
    ctx.closePath();
  }

  const N = 72; // campioni del bordo elastico
  const blur = (a, r) => { const o = a.slice(); for (let pass = 0; pass < 2; pass++) { const s = o.slice(); for (let i = 0; i < a.length; i++) { let q = 0, w = 0; for (let j = -r; j <= r; j++) { const k = s[clamp(i + j, 0, a.length - 1)], z = r + 1 - Math.abs(j); q += k * z; w += z; } o[i] = q / w; } } return o; };
  const at = (a, t) => { const x = clamp(t, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, x | 0); return lerp(a[i][0], a[i + 1][0], x - i); };

  const at1 = (a, t) => { const x = clamp(t, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, x | 0); return lerp(a[i], a[i + 1], x - i); };

  const STANDS = ["tina", "gattone", "papillon", "mago"];
  T.Hero = class Hero {
    constructor(el, signal) {
      this.el = el; this.cv = el.querySelector("canvas"); this.ctx = this.cv.getContext("2d");
      this.btn = el.querySelector("[data-swap]"); this.note = el.querySelector(".hero__note"); this.go = el.querySelector(".hero__go"); this.who = el.querySelector(".hero__who");
      this.i = 0; this.actor = new T.Actor(SHOW[0].id); this.leaving = null;
      this.bg = SHOW[0].bg; this.wave = null; this.touched = false; this.idle = 0; this.open = T.calm ? 1 : 0;
      this.L = Array.from({ length: N }, () => [0, 0]); this.R = Array.from({ length: N }, () => [0, 0]); this.D = Array.from({ length: N }, () => [0, 0]);
      this.tick = this.tick.bind(this); this.lastScroll = scrollY;
      this.size();
      const ro = new ResizeObserver(() => { this.size(); if (T.calm) this.still(); }); ro.observe(el);
      const io = new IntersectionObserver(([e]) => { this.on = e.isIntersecting; this.on && !T.calm ? T.run(this.tick) : T.stop(this.tick); }, { threshold: 0.02 });
      io.observe(el);
      signal.addEventListener("abort", () => { ro.disconnect(); io.disconnect(); T.stop(this.tick); });
      T.load(SHOW[0].id).then(() => {
        if (T.calm) return this.still();
        this.actor.enter(); this.ready = true; setTimeout(() => this.actor.wave(2.4), 900);
        const next = () => SHOW.slice(1).reduce((p, s) => p.then(() => T.load(s.id).catch(() => {})), Promise.resolve());
        (window.requestIdleCallback || setTimeout)(next, { timeout: 2500 });
      });
      this.pointer(signal);
    }
    size() {
      const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
      this.w = w; this.h = h;
      this.dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(5.2e6 / (w * h)));
      this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr);
      this.side = !matchMedia("(max-aspect-ratio: 108/100)").matches; // orizzontale: lettere ai lati. verticale: lettere sopra
      this.pad = clamp(w * 0.022, 14, 40);
      // in verticale il nome comincia sotto le frasi; hid = quanto resta coperto dalla barra del browser
      this.hid = this.side ? 0 : parseFloat(getComputedStyle(this.go).bottom) || 0;
      this.top = this.side ? clamp(h * 0.115, 52, 120) : Math.max(76, this.note.offsetTop + this.note.offsetHeight + clamp(h * 0.026, 14, 30));
      this.floor = this.side ? Math.min(h - clamp(h * 0.13, 58, 130), this.who.offsetTop - 8) : h - 8;
      this.fit(this.actor, SHOW[this.i]); this.first = true;
    }
    fit(a, s) {
      const d = a.d, stands = STANDS.includes(a.id), see = this.h - this.hid, low = stands ? 0 : this.hid, big = low ? s.big || 1 : 1;
      let H = this.side ? this.h * s.h : (see * s.h * 0.74 + low * 0.7) * big;
      H = Math.min(H, (this.w * (this.side ? 0.4 : low ? 0.9 * big : 0.76)) / (d.w / d.h));
      if (!this.side) H = Math.min(H, see + low - this.top - Math.max(110, see * 0.17)); // spazio per il nome
      a.h = H; a.x = this.w * (this.side ? 0.5 : s.x || 0.54); // in verticale un filo a destra: a sinistra c'è l'etichetta
      // chi ha i piedi sta in piedi, chi è disegnato a mezzo busto sbuca dal bordo
      a.ground = stands ? see - (this.side ? this.h * 0.035 : 10) : this.h + 2 + H * (s.sink || 0);
    }
    paint(c) { if (c === this.now) return; this.now = c; this.el.style.setProperty("--bg", c); document.body.style.setProperty("--c", c); T.tint?.(); }
    /* cambio di scena: il vecchio si tuffa, sale un'onda del nuovo colore */
    swap(auto) {
      if (!auto) this.touched = true;
      this.idle = 0;
      const n = (this.i + 1) % SHOW.length, s = SHOW[n];
      if (this.busy) return; this.busy = true;
      T.load(s.id).then(() => {
        this.i = n;
        const next = new T.Actor(s.id); this.fit(next, s);
        next.sheet = null; T.load(s.id).then((sh) => (next.sheet = sh));
        if (T.calm) { this.actor = next; this.bg = s.bg; this.paint(s.bg); this.busy = false; setTimeout(() => this.still()); return; }
        this.leaving = this.actor; this.leaving.held = false; this.leaving.leave();
        this.wave = { color: s.bg, t: 0 };
        setTimeout(() => { this.actor = next; next.enter(); }, 300);
        setTimeout(() => { this.leaving = null; }, 620);
        setTimeout(() => { this.busy = false; if (s.id === "tina") this.actor.wave(2); }, 760);
      }).catch(() => (this.busy = false));
    }
    pointer(signal) {
      const cv = this.cv; let sx = 0, sy = 0, moved = false;
      const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener("pointerdown", (e) => {
        const a = this.actor, [x, y] = pos(e); if (!a.hit(x, y)) return;
        a.grab = a.local(x, y); a.hx = a.hy = 0; a.held = true; moved = false; sx = e.clientX; sy = e.clientY;
        this.touched = true; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing";
      }, { signal });
      cv.addEventListener("pointermove", (e) => {
        const a = this.actor, [x, y] = pos(e);
        if (a.held) {
          const dx = (e.clientX - sx) / a.h, dy = (sy - e.clientY) / a.h, k = 1 + Math.hypot(dx, dy) * 0.6;
          a.hx = dx / k; a.hy = dy / k; if (Math.hypot(dx, dy) > 0.02) moved = true;
        } else {
          const on = a.hit(x, y); cv.style.cursor = on ? "grab" : "";
          if (on && !this.over) a.poke(clamp(T.ptr.vx / 1500, -1.3, 1.3)); // una carezza veloce lo fa ondeggiare
          this.over = on;
        }
      }, { signal });
      const up = (ok) => { const a = this.actor; if (!a.held) return; a.held = false; cv.style.cursor = "grab"; if (ok && !moved) this.swap(); };
      cv.addEventListener("pointerup", () => up(true), { signal }); cv.addEventListener("pointercancel", () => up(false), { signal });
      this.btn.addEventListener("click", () => this.swap(), { signal });
    }
    still() { this.first = true; const a = this.actor; a.y = [0, 0]; T.load(a.id).then(() => setTimeout(() => { this.edges(1); this.draw(0); })); }

    /* il bordo elastico: dove finisce il personaggio, comincia il testo */
    edges(dt) {
      const { w, h, top, floor } = this, mid = w / 2, gap = this.side ? clamp(w * 0.016, 12, 26) : 14;
      const act = [this.actor, this.leaving].filter((a) => a && a.sheet);
      if (this.side) {
        const L = new Array(N).fill(mid), R = new Array(N).fill(mid), dy = (floor - top) / (N - 1);
        act.forEach((a) => {
          let pj = -9, pl = 0, pr = 0;
          a.sheet.rows.forEach(([l, r, Y]) => {
            const [xl, yl] = a.warp(l, Y), [xr, yr] = a.warp(r, Y);
            const j = Math.round(((yl + yr) / 2 - top) / dy);
            for (let q = Math.max(0, Math.min(j, pj < -5 ? j : pj)); q <= Math.min(N - 1, Math.max(j, pj)); q++) { L[q] = Math.min(L[q], xl - gap); R[q] = Math.max(R[q], xr + gap); }
            pj = j;
          });
        });
        // sopra e sotto il personaggio il testo rientra solo a metà: resta leggibile
        const eL = mid - Math.max(gap * 0.4, (mid - Math.min(...L)) * 0.52), eR = mid + Math.max(gap * 0.4, (Math.max(...R) - mid) * 0.52);
        for (let i = 0; i < N; i++) { L[i] = Math.min(L[i], eL); R[i] = Math.max(R[i], eR); }
        const grow = (a, f) => a.map((_, i) => { let m = a[i]; for (let j = -3; j <= 3; j++) m = f(m, a[clamp(i + j, 0, N - 1)]); return m; });
        const Lt = blur(grow(L, Math.min), 7), Rt = blur(grow(R, Math.max), 7);
        const lo = this.pad + w * 0.1, hi = w - lo;
        for (let i = 0; i < N; i++) {
          const l = clamp(Lt[i], lo, w), r = clamp(Rt[i], 0, hi);
          if (this.first) { this.L[i] = [l, 0]; this.R[i] = [r, 0]; }
          else { spring(this.L[i], l, 210, 17, dt); spring(this.R[i], r, 210, 17, dt); }
        }
      } else {
        const D = new Array(N).fill(floor), dx = (w - this.pad * 2) / (N - 1), low = Math.min(h * 0.6, floor);
        act.forEach((a) => a.sheet.rows.forEach(([l, r, Y]) => {
          const [xl, yl] = a.warp(l, Y), [xr] = a.warp(r, Y);
          for (let q = Math.max(0, Math.floor((xl - this.pad) / dx) - 1); q <= Math.min(N - 1, Math.ceil((xr - this.pad) / dx) + 1); q++) D[q] = Math.min(D[q], yl - gap);
        }));
        const grow = D.map((_, i) => { let m = Math.min(D[i], low); for (let j = -1; j <= 1; j++) m = Math.min(m, D[clamp(i + j, 0, N - 1)]); return m; });
        const Dt = blur(grow, 7);
        for (let i = 0; i < N; i++) { const d = Math.max(Dt[i], top + h * 0.13); if (this.first) this.D[i] = [d, 0]; else spring(this.D[i], d, 210, 17, dt); }
        const mean = this.D.reduce((q, d) => q + d[0], 0) / N;
        this.M = blur(this.D.map((d) => top + (lerp(mean, d[0], 0.35) - top) * 0.5), 9);
      }
      this.first = false;
    }
    letters(t) {
      const { ctx, w, top, floor, pad } = this, o = this.open, jig = T.calm ? 0 : 1;
      const f8 = Math.floor(t * 8);
      const shake = (i) => { const s = Math.sin((i + f8 * 17.3) * 12.9898) * 43758.5453; return (s - Math.floor(s) - 0.5) * 1.1 * jig; };
      ctx.beginPath();
      const small = Math.min(1, w / 1100);
      WORDS.forEach((W, k) => {
        W.L.forEach((g, gi) => {
          const born = clamp(o * 1.9 - (k ? gi : W.L.length - 1 - gi) * 0.09, 0, 1), e = 1 - Math.pow(1 - born, 4);
          if (e <= 0) return;
          let map, r, q, th;
          if (this.side) {
            const H = floor - top;
            map = (u, y) => {
              const V = 1 - (1 - y) * e, x0 = k ? at(this.R, V) : pad, x1 = k ? w - pad : at(this.L, V);
              return [x0 + (g.u0 + u * g.w) * (x1 - x0), top + V * H, clamp(((x1 - x0) / W.n) * 0.5, 2.2, 46)];
            };
            const mw = ((k ? w - pad - at(this.R, 0.05) : at(this.L, 0.05) - pad) || 1) * g.w;
            const rad = Math.min(mw * 0.5, H * 0.09); r = clamp(rad / (mw || 1), 0, 0.5); q = Math.max(0.001, rad / H);
            th = clamp((w / 2 / W.n) * 0.42, 6, 26);
          } else {
            const X = w - pad * 2, gapY = 14;
            map = (u, y) => {
              const U = g.u0 + u * g.w, m = at1(this.M, U), y0 = k ? m + gapY : top, hh = Math.max(24, k ? at(this.D, U) - y0 : m - top);
              return [pad + U * X, y0 + (1 - (1 - y) * e) * hh, clamp((X / W.n) * 0.42, 5, 34)];
            };
            const mw = X * g.w, hh = Math.max(24, k ? at(this.D, g.u0 + g.w / 2) - at1(this.M, g.u0 + g.w / 2) - gapY : at1(this.M, g.u0 + g.w / 2) - top), rad = Math.min(mw * 0.5, hh * 0.3);
            r = clamp(rad / (mw || 1), 0, 0.5); q = clamp(rad / Math.max(hh, 1), 0.01, 0.24); th = clamp((X / W.n) * 0.42, 5, 26);
          }
          g.f(r, q).forEach((st, si) => ribbon(ctx, st.map(([u, y]) => { const p = map(u, y); const z = Math.sin(y * 7 + shake(gi * 31 + si * 7 + k * 101) * 6) * 0.7 * jig; return [p[0] + z, p[1], p[2]]; }), th));
        });
      });
      ctx.fillStyle = "#0b0a0d"; ctx.fill("nonzero");
    }
    draw(t) {
      const { ctx, w, h, dpr } = this; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = this.bg; ctx.fillRect(0, 0, w, h);
      if (this.wave) {
        const p = this.wave.t, e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, A = Math.sin(p * PI) * h * 0.11;
        ctx.fillStyle = this.wave.color; ctx.beginPath(); ctx.moveTo(0, h);
        for (let i = 0; i <= 24; i++) { const x = (i / 24) * w; ctx.lineTo(x, h * (1 - e * 1.12) + Math.sin((i / 24) * PI * 2.2 + p * 7) * A + Math.sin((i / 24) * PI * 5 - p * 9) * A * 0.22 + h * 0.04 * (1 - e)); }
        ctx.lineTo(w, h); ctx.fill();
      }
      this.letters(t);
      const act = [this.leaving, this.actor].filter((a) => a && a.sheet);
      if (act.length) { const rw = Math.min(w, h * 1.5); T.paint(ctx, act, [(w - rw) / 2, 0, rw, h], dpr); }
    }
    tick(dt, t) {
      if (!this.w) return;
      const a = this.actor, r = this.cv.getBoundingClientRect(), dy = scrollY - this.lastScroll; this.lastScroll = scrollY;
      if (dy) a.s[1] += clamp(dy * 0.006, -0.3, 0.3);
      if (this.ready) this.open = Math.min(1, this.open + dt / 0.95);
      a.update(dt, T.lookFrom(r.left + a.x, r.top + a.ground - a.h * 0.7));
      if (this.leaving && this.leaving !== a) this.leaving.update(dt, null);
      if (this.wave) { this.wave.t += dt / 0.85; if (this.wave.t >= 1) { this.bg = this.wave.color; this.wave = null; } if (this.wave && this.wave.t > 0.55) this.paint(this.wave.color); }
      if (!this.touched && !document.hidden) { this.idle += dt; if (this.idle > 7) this.swap(true); }
      this.edges(dt); this.draw(t);
    }
  };
  T.Hero.SHOW = SHOW;
})();
