/**
 * VDNET Technologies — Multi-Theater 60fps Scroll-Scrubbed 4K Cinema Engine
 * --------------------------------------------------------------------------
 * Drives ANY number of independent [data-cinema-section] theaters per page:
 *  - Smooth lerped scroll progress per theater (zero jitter, forward & reverse)
 *  - Cross-fading Ken Burns camera dolly + optical blur-focus pull typography
 *  - Real-time anamorphic lens flare, orbital rings & velocity-streak particles
 *    with custom color palettes (data-cinema-palette="cyan|violet|gold|emerald")
 *  - Clickable chapter scrubber timeline & live timecode (00:00 / 01:00)
 *  - Global top scroll progress bar, subtle film grain, [data-parallax] depth,
 *    and 3D perspective tilt hover (.card-tilt)
 */
(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PALETTES = {
    cyan: { c1: [56, 189, 248], c2: [236, 72, 153] },
    violet: { c1: [167, 139, 250], c2: [236, 72, 153] },
    gold: { c1: [56, 189, 248], c2: [245, 158, 11] },
    emerald: { c1: [16, 185, 129], c2: [56, 189, 248] }
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function clamp(v, min = 0, max = 1) {
    return Math.max(min, Math.min(max, v));
  }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  document.addEventListener("DOMContentLoaded", () => {
    /* Top Scroll Progress Rail */
    if (!prefersReduced && !document.querySelector(".scroll-progress")) {
      const bar = document.createElement("div");
      bar.className = "scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }

    /* Subtle Cinema Film Grain */
    if (!prefersReduced && !document.querySelector(".film-grain")) {
      const grain = document.createElement("div");
      grain.className = "film-grain";
      grain.setAttribute("aria-hidden", "true");
      document.body.appendChild(grain);
    }

    if (prefersReduced) return;

    const progressBar = document.querySelector(".scroll-progress");
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    /* Build independent controller state for each [data-cinema-section] */
    const theaters = Array.from(document.querySelectorAll("[data-cinema-section]")).map((el) => {
      const bgs = Array.from(el.querySelectorAll("[data-cinema-bg]"));
      const chapters = Array.from(el.querySelectorAll("[data-cinema-chapter]"));
      const stepBtns = Array.from(el.querySelectorAll("[data-cinema-step]"));
      const stepFills = stepBtns.map((b) => b.querySelector(".cinema-step__fill"));
      const timecodeEl = el.querySelector("[data-cinema-timecode]");
      const canvas = el.querySelector(".cinema-canvas");
      const ctx = canvas ? canvas.getContext("2d") : null;
      const pal = PALETTES[el.dataset.cinemaPalette] || PALETTES.cyan;

      const motes = Array.from({ length: 38 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.9 + Math.random() * 2.1,
        depth: 0.4 + Math.random() * 0.9,
        phase: Math.random() * 6.28
      }));

      stepBtns.forEach((btn, i) => {
        btn.addEventListener("click", () => {
          const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
          const center = (i + 0.36) / Math.max(1, stepBtns.length);
          const top = el.getBoundingClientRect().top + window.scrollY + maxScroll * center;
          window.scrollTo({ top, behavior: "smooth" });
        });
      });

      const obj = {
        el, bgs, chapters, stepBtns, stepFills, timecodeEl,
        canvas, ctx, pal, motes,
        cw: 0, ch: 0,
        target: 0, current: 0, prev: 0,
        inView: true
      };

      return obj;
    });

    function resizeAll() {
      for (const t of theaters) {
        if (!t.canvas || !t.ctx) continue;
        t.cw = t.canvas.clientWidth;
        t.ch = t.canvas.clientHeight;
        t.canvas.width = Math.max(1, Math.floor(t.cw * dpr));
        t.canvas.height = Math.max(1, Math.floor(t.ch * dpr));
        t.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    resizeAll();
    window.addEventListener("resize", resizeAll, { passive: true });

    let docTarget = 0;
    let docCurrent = 0;

    function readScroll() {
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      docTarget = clamp(window.scrollY / docMax);
      const vh = window.innerHeight;

      for (const t of theaters) {
        const rect = t.el.getBoundingClientRect();
        const max = Math.max(1, t.el.offsetHeight - vh);
        t.target = clamp(-rect.top / max);
        t.inView = rect.bottom > -240 && rect.top < vh + 240;
      }
    }

    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll, { passive: true });
    readScroll();

    function drawTheaterCanvas(t, p, velocity, timeSec) {
      if (!t.ctx || !t.cw || !t.ch) return;
      const ctx = t.ctx;
      const cw = t.cw;
      const ch = t.ch;
      ctx.clearRect(0, 0, cw, ch);

      const cx = cw * lerp(0.68, 0.56, p);
      const cy = ch * lerp(0.46, 0.52, Math.sin(p * Math.PI));

      const blend = smoothstep(0.38, 0.62, p) * (1 - smoothstep(0.72, 0.9, p));
      const r = Math.round(lerp(t.pal.c1[0], t.pal.c2[0], blend));
      const g = Math.round(lerp(t.pal.c1[1], t.pal.c2[1], blend));
      const b = Math.round(lerp(t.pal.c1[2], t.pal.c2[2], blend));

      // Anamorphic optical flare responding to scroll velocity
      const alpha = 0.08 + Math.min(0.22, Math.abs(velocity) * 8.5);
      const flare = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(cw, ch) * 0.45);
      flare.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
      flare.addColorStop(0.42, `rgba(${r},${g},${b},${alpha * 0.25})`);
      flare.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, cw, ch);

      // Expanding orbital iris rings
      const baseR = Math.min(cw, ch) * 0.22;
      for (let i = 0; i < 3; i++) {
        const phase = (p * 1.45 + i * 0.34) % 1.25;
        const rad = baseR * (0.55 + phase * 1.75);
        const ra = (1 - smoothstep(0.55, 1.2, phase)) * 0.16;
        if (ra <= 0.005) continue;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(timeSec * (i % 2 === 0 ? 0.04 : -0.03) + p * (i + 1) * 0.85);
        ctx.strokeStyle = `rgba(${r},${g},${b},${ra})`;
        ctx.lineWidth = i === 0 ? 1.4 : 0.9;
        ctx.setLineDash(i === 1 ? [6, 10] : []);
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 1.28, rad * 0.88, 0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Depth-parallax luminous dust motes with velocity streaks
      const streak = Math.min(28, velocity * 420);
      for (const m of t.motes) {
        const mx = ((m.x + timeSec * 0.006 * m.depth) % 1) * cw;
        const my = (((m.y - p * 0.65 * m.depth + timeSec * 0.004) % 1) + 1) % 1 * ch;
        const ma = (0.16 + 0.34 * m.depth) * (0.7 + 0.3 * Math.sin(timeSec + m.phase));
        ctx.fillStyle = `rgba(${r},${g},${b},${ma})`;
        if (Math.abs(streak) > 1.5) {
          ctx.fillRect(mx, my, m.r, Math.max(m.r, Math.abs(streak) * m.depth));
        } else {
          ctx.beginPath();
          ctx.arc(mx, my, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function updateTheaterDOM(t, p) {
      const n = t.chapters.length;
      if (!n) return;
      const seg = 1 / n;

      t.bgs.forEach((bg, i) => {
        const start = i * seg;
        const end = (i + 1) * seg;
        const fadeIn = i === 0 ? 1 : smoothstep(start - seg * 0.36, start + seg * 0.14, p);
        const fadeOut = i === n - 1 ? 1 : 1 - smoothstep(end - seg * 0.22, end + seg * 0.24, p);
        const op = clamp(fadeIn * fadeOut) * 0.9;

        const local = clamp((p - (start - seg * 0.25)) / (seg * 1.5));
        const sc = lerp(1.16, 1.0, local);
        const tx = lerp(i % 2 === 0 ? -1.4 : 1.4, 0, local);
        const ty = lerp(2.2, -1.6, local);
        const blur = (1 - clamp(fadeIn * fadeOut)) * 10;

        bg.style.opacity = op.toFixed(3);
        bg.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${sc.toFixed(3)})`;
        bg.style.filter = `saturate(1.14) contrast(1.06) blur(${blur.toFixed(1)}px)`;
      });

      t.chapters.forEach((chEl, i) => {
        const start = i * seg;
        const end = (i + 1) * seg;
        const enter = i === 0 ? 1 : smoothstep(start - seg * 0.12, start + seg * 0.16, p);
        const exit = i === n - 1 ? 1 : 1 - smoothstep(end - seg * 0.2, end + seg * 0.04, p);
        const vis = clamp(enter * exit);

        const local = clamp((p - start) / seg);
        const shiftY = i === 0 && p < seg * 0.2 ? lerp(-50, -52, local) : lerp(-36, -64, local);
        const sc = lerp(0.955, 1.025, local);
        const blur = (1 - vis) * 12;

        chEl.style.opacity = vis.toFixed(3);
        chEl.style.transform = `translate3d(0, ${shiftY.toFixed(1)}%, 0) scale(${sc.toFixed(3)})`;
        chEl.style.filter = `blur(${blur.toFixed(1)}px)`;
        chEl.classList.toggle("is-active", vis > 0.35);
      });

      t.stepBtns.forEach((btn, i) => {
        const start = i * seg;
        const fill = clamp((p - start) / seg);
        if (t.stepFills[i]) t.stepFills[i].style.transform = `scaleX(${fill.toFixed(3)})`;
        btn.classList.toggle("is-active", p >= start - 0.02 && (i === n - 1 || p < (i + 1) * seg));
      });

      if (t.timecodeEl) {
        const totalSec = Math.round(p * 60);
        const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
        const ss = String(totalSec % 60).padStart(2, "0");
        t.timecodeEl.textContent = `${mm}:${ss} / 01:00`;
      }
    }

    function updateParallax() {
      const vh = window.innerHeight;
      for (const el of parallaxEls) {
        const rect = el.parentElement?.getBoundingClientRect();
        if (!rect || rect.bottom < -120 || rect.top > vh + 120) continue;
        const norm = clamp((vh - rect.top) / (vh + rect.height));
        const speed = Number(el.dataset.parallax || "28");
        const y = lerp(-speed, speed, norm);
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.09)`;
      }
    }

    /* Render initial state synchronously for instant crisp first frame */
    for (const t of theaters) {
      updateTheaterDOM(t, t.target);
      t.current = t.target;
      drawTheaterCanvas(t, t.current, 0, 0);
    }

    let running = true;
    let lastTime = performance.now();

    function tick(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const ease = Math.min(0.14, (1 - Math.pow(0.001, dt)) * 0.14 + 0.045);

      docCurrent = lerp(docCurrent, docTarget, ease);
      if (progressBar) progressBar.style.transform = `scaleX(${docCurrent.toFixed(4)})`;

      const timeSec = now / 1000;
      for (const t of theaters) {
        if (!t.inView) continue;
        t.prev = t.current;
        t.current = lerp(t.current, t.target, 0.09);
        updateTheaterDOM(t, t.current);
        drawTheaterCanvas(t, t.current, t.current - t.prev, timeSec);
      }

      if (parallaxEls.length) updateParallax();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) {
        lastTime = performance.now();
        requestAnimationFrame(tick);
      }
    });

    /* Subtle 3D tilt hover */
    document.querySelectorAll(".card-tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (window.innerWidth < 900) return;
        const rect = card.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  });
})();
