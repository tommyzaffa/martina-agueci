/* ==========================================================
   I LAVORI
   Barre colore (quelle della TV): una aperta, le altre chiuse.
   Al computer si aprono muovendo il mouse e la pagina scorre libera;
   sul telefono si aprono scorrendo o toccandole. Sempre da tastiera.
   ========================================================== */
(() => {
  "use strict";
  const T = window.T, { clamp, spring } = T;

  T.Bars = class Bars {
    constructor(el, signal, stages) {
      this.el = el; this.box = el.querySelector(".bars"); this.pin = el.querySelector(".shelf__pin"); this.bars = [...el.querySelectorAll(".bar")];
      this.w = this.bars.map(() => [0, 0]); this.on = this.bars.map(() => true);
      this.i = 0; this.pick = 0; this.playing = null; this.lx = this.ly = -1;
      this.catEl = el.querySelector("[data-cat]"); this.cat = stages.find((s) => s.el === this.catEl); this.cx = [0, 0]; this.first = true;
      this.tick = this.tick.bind(this);
      const opt = { signal };

      const io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (e.isIntersecting) this.wake(); else { this.play(-1); T.stop(this.tick); this.awake = false; } }, { rootMargin: "20%" });
      io.observe(el);
      const ro = new ResizeObserver(() => { this.size(); this.wake(); }); ro.observe(this.box);
      signal.addEventListener("abort", () => { io.disconnect(); ro.disconnect(); T.stop(this.tick); });
      this.size();

      // l'ultimo gesto vince: mouse, scorrimento (solo touch) o tastiera
      this.box.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || (e.clientX === this.lx && e.clientY === this.ly)) return;
        this.lx = e.clientX; this.ly = e.clientY;
        const r = this.box.getBoundingClientRect(), v = this.visible();
        const u = this.side ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
        this.open(v[clamp(Math.floor(u * v.length), 0, v.length - 1)]);
      }, opt);
      if (!T.fine) addEventListener("scroll", () => {
        if (!this.seen) return;
        const r = el.getBoundingClientRect(), range = r.height - this.pin.offsetHeight, p = clamp(-r.top / range, 0, 0.9999), v = this.visible(), k = Math.floor(p * v.length);
        if (k !== this.pick) { this.pick = k; this.open(v[k]); }
      }, { signal, passive: true });
      this.bars.forEach((b, i) => {
        b.addEventListener("focus", () => { if (b.matches(":focus-visible")) this.open(i); }, opt);
        // col dito: il primo tocco apre la barra, il secondo entra
        b.addEventListener("click", (e) => { if (i !== this.i && T.ptr.touch && e.detail) { e.preventDefault(); e.stopPropagation(); this.open(i); } }, opt);
      });
      el.querySelectorAll("[data-filter]").forEach((f) => f.addEventListener("click", () => {
        el.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === f)));
        const c = f.dataset.filter;
        this.on = this.bars.map((b) => c === "all" || b.dataset.cats.split(" ").includes(c));
        this.bars.forEach((b, i) => { b.toggleAttribute("inert", !this.on[i]); });
        if (!this.on[this.i]) this.open(this.on.indexOf(true)); else this.wake();
        if (this.cat) this.cat.actor.hop(1.6);
      }, opt));
    }
    visible() { return this.on.reduce((a, o, i) => (o && a.push(i), a), []); }
    size() {
      this.W = this.box.clientWidth; this.H = this.box.clientHeight; this.side = innerWidth >= 760;
      const L = this.side ? this.W : this.H;
      this.shut = this.side ? clamp(L * 0.05, 40, 84) : clamp(L * 0.066, 34, 50);
      this.box.classList.toggle("is-side", this.side);
      this.L = L; this.full = [0, 0]; // lunghezza della barra aperta: cresce quando un filtro ne nasconde altre
      this.first = true;
    }
    open(i) { if (i === this.i || i == null || i < 0) return; this.i = i; this.wake(); }
    wake() { if (T.calm) { this.first = true; this.tick(0.016); return; } if (!this.awake) { this.awake = true; T.run(this.tick); } }
    play(i) {
      if (this.playing === i) return;
      const old = this.bars[this.playing]?.querySelector("video"); if (old) { old.pause(); old.parentNode.classList.remove("is-playing"); }
      this.playing = i;
      const v = this.bars[i]?.querySelector("video"); if (!v || T.calm) return;
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => v.parentNode.classList.add("is-playing")).catch(() => {});
    }
    tick(dt) {
      const L = this.L, n = this.visible().length, room = L - this.shut * (n - 1); let sum = 0, still = true;
      if (this.first) this.full = [room, 0]; else spring(this.full, room, 130, 17, dt);
      if (Math.abs(this.full[0] - room) < 0.3 && Math.abs(this.full[1]) < 2) this.full = [room, 0]; else still = false;
      const full = this.full[0]; if (full !== this.was) this.box.style.setProperty("--open", (this.was = full).toFixed(1) + "px"); // foto e video la riempiono sempre
      const tg = this.bars.map((_, i) => (!this.on[i] ? 0 : i === this.i ? room : this.shut));
      this.w.forEach((s, i) => {
        if (this.first) { s[0] = tg[i]; s[1] = 0; } else spring(s, tg[i], 130, 17, dt);
        if (s[0] < 0) { s[0] = 0; s[1] = 0; }
        if (Math.abs(s[0] - tg[i]) > 0.3 || Math.abs(s[1]) > 2) still = false;
        sum += s[0];
      });
      const k = L / (sum || 1); let p = 0, mid = 0;
      this.bars.forEach((b, i) => {
        const len = this.w[i][0] * k, o = clamp((len - this.shut * 1.25) / (full - this.shut * 1.25), 0, 1);
        const st = b.style;
        if (this.side) { st.left = p.toFixed(2) + "px"; st.width = (len + 0.6).toFixed(2) + "px"; st.top = ""; st.height = ""; }
        else { st.top = p.toFixed(2) + "px"; st.height = (len + 0.6).toFixed(2) + "px"; st.left = ""; st.width = ""; }
        st.setProperty("--o", o.toFixed(3)); b.classList.toggle("is-open", i === this.i);
        if (i === this.i) mid = p + len / 2;
        p += len;
      });
      if (this.cat && this.side) {
        const x = clamp(mid, 120, this.W - 120);
        if (this.first) this.cx = [x, 0]; else spring(this.cx, x, 60, 11, dt);
        this.catEl.style.transform = `translateX(${this.cx[0].toFixed(1)}px) translateX(-50%)`;
        this.cat.actor.b[1] -= clamp(this.cx[1] * 0.00035, -0.5, 0.5) * dt * 60 * 0.12;
        if (Math.abs(this.cx[1]) > 2) still = false;
      } else if (this.catEl) this.catEl.style.transform = "";
      this.first = false;
      if (this.seen) this.play(this.i);
      if (still && !T.calm) { T.stop(this.tick); this.awake = false; }
    }
  };
})();
