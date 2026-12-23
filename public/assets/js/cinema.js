/**
 * VDNET Technologies — 60fps Scroll-Scrubbed 4K Cinema Engine
 * --------------------------------------------------------------------------
 * Apple-keynote style lerped scroll interpolation driving:
 *  - Global hairline scroll progress rail
 *  - Pinned 4-chapter 4K Scroll Theater (media camera-dolly + crossfade +
 *    blur-to-focus typography pulls + clickable chapter scrubber + timecode)
 *  - Real-time optical light-beam & edge-orbital Canvas synced to scroll speed
 *  - Subtle scroll parallax on showcase imagery ([data-parallax])
 *  - Smooth 3D perspective tilt on .card-tilt elements
 * Zero external dependencies. Fully respects prefers-reduced-motion.
 */
(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function clamp(v, min = 0, max = 1) {
    return Math.max(min, Math.min(max, v));
  }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  document.addEventListener("DOMContentLoaded", () => {
    /* ---------- Top Scroll Progress Bar ---------- */
    let progressBar = document.querySelector(".scroll-progress");
    if (!progressBar && !prefersReduced) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.appendChild(progressBar);
    }

    /* ---------- Subtle Cinema Film Grain ---------- */
    if (!prefersReduced && !document.querySelector(".film-grain")) {
      const grain = document.createElement("div");
      grain.className = "film-grain";
      grain.setAttribute("aria-hidden", "true");
      document.body.appendChild(grain);
    }

    if (prefersReduced) return;

    const cinemaSection = document.querySelector("[data-cinema-section]");
    const bgs = cinemaSection ? Array.from(cinemaSection.querySelectorAll("[data-cinema-bg]")) : [];
    const chapters = cinemaSection
      ? Array.from(cinemaSection.querySelectorAll("[data-cinema-chapter]"))
      : [];
    const stepBtns = cinemaSection
      ? Array.from(cinemaSection.querySelectorAll("[data-cinema-step]"))
      : [];
    const stepFills = stepBtns.map((btn) => btn.querySelector(".cinema-step__fill"));
    const timecodeEl = cinemaSection?.querySelector("[data-cinema-timecode]");
    const canvas = cinemaSection?.querySelector("#cinema-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));

    /* Clickable chapter scrubbers */
    stepBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        if (!cinemaSection) return;
        const maxScroll = Math.max(1, cinemaSection.offsetHeight - window.innerHeight);
        const chapterCenter = (i + 0.36) / stepBtns.length;
        const targetY = cinemaSection.offsetTop + maxScroll * chapterCenter;
        window.scrollTo({ top: targetY, behavior: "smooth" });
      });
    });

    /* Canvas sizing */
    let cw = 0;
    let ch = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.1,
      speed: 0.04 + Math.random() * 0.14,
      depth: 0.4 + Math.random() * 0.9,
      hue: Math.random()
    }));

    function resizeCanvas() {
      if (!canvas) return;
      cw = canvas.clientWidth;
      ch = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(cw * dpr));
      canvas.height = Math.max(1, Math.floor(ch * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    /* State with smooth inertial interpolation */
    const state = {
      docTarget: 0,
      docCurrent: 0,
      cinTarget: 0,
      cinCurrent: 0,
      prevCin: 0,
      lastTime: performance.now(),
      running: true
    };

    function readTargets() {
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      state.docTarget = clamp(window.scrollY / docMax);

      if (cinemaSection) {
        const rect = cinemaSection.getBoundingClientRect();
        const max = Math.max(1, cinemaSection.offsetHeight - window.innerHeight);
        state.cinTarget = clamp(-rect.top / max);
      }
    }

    window.addEventListener("scroll", readTargets, { passive: true });
    window.addEventListener("resize", readTargets, { passive: true });
    readTargets();

    /* Draw real-time optical light rings + volumetric particles on pinned canvas */
    function drawCinemaCanvas(p, velocity, timeSec) {
      if (!ctx || !cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);

      const cx = cw * lerp(0.68, 0.56, p);
      const cy = ch * lerp(0.46, 0.52, Math.sin(p * Math.PI));

      // Interpolate optical accent color across the 4 movie chapters
      // 0: cyan/blue, 0.35: cobalt, 0.65: violet/pink, 1: cyan/emerald
      let r = 56, g = 189, b = 248;
      if (p > 0.48 && p < 0.8) {
        const t = smoothstep(0.48, 0.66, p) * (1 - smoothstep(0.68, 0.82, p));
        r = Math.round(lerp(56, 236, t));
        g = Math.round(lerp(189, 72, t));
        b = Math.round(lerp(248, 153, t));
      }

      // Soft anamorphic horizontal lens flare driven by scroll progress
      const flareAlpha = 0.08 + Math.min(0.22, Math.abs(velocity) * 8);
      const flareGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(cw, ch) * 0.45);
      flareGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${flareAlpha})`);
      flareGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, ${flareAlpha * 0.25})`);
      flareGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = flareGrad;
      ctx.fillRect(0, 0, cw, ch);

      // Expanding precision orbital rings (scrub like camera aperture iris)
      const baseRadius = Math.min(cw, ch) * 0.22;
      for (let i = 0; i < 3; i++) {
        const phase = (p * 1.45 + i * 0.34) % 1.25;
        const rad = baseRadius * (0.55 + phase * 1.75);
        const alpha = (1 - smoothstep(0.55, 1.2, phase)) * 0.16;
        if (alpha <= 0.005) continue;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(timeSec * (i % 2 === 0 ? 0.04 : -0.03) + p * (i + 1) * 0.8);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = i === 0 ? 1.4 : 0.9;
        ctx.setLineDash(i === 1 ? [6, 10] : []);
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 1.28, rad * 0.88, 0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Floating depth-parallax dust motes with velocity streak effect
      const streak = Math.min(28, velocity * 420);
      for (const m of motes) {
        const mx = ((m.x + timeSec * 0.006 * m.depth) % 1) * cw;
        const my = ((m.y - p * 0.65 * m.depth + timeSec * 0.004) % 1 + 1) % 1 * ch;
        const alpha = (0.18 + 0.35 * m.depth) * (0.7 + 0.3 * Math.sin(timeSec + m.hue * 6.28));

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        if (Math.abs(streak) > 1.5) {
          ctx.fillRect(mx, my, m.r, Math.max(m.r, Math.abs(streak) * m.depth));
        } else {
          ctx.beginPath();
          ctx.arc(mx, my, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function updateCinemaDOM(p) {
      if (!cinemaSection || !chapters.length) return;
      const n = chapters.length;
      const seg = 1 / n;

      // Update background layers: silky Ken Burns camera dolly + crossfade
      bgs.forEach((bg, i) => {
        const start = i * seg;
        const end = (i + 1) * seg;
        const fadeIn = i === 0 ? 1 : smoothstep(start - seg * 0.35, start + seg * 0.12, p);
        const fadeOut = i === n - 1 ? 1 : 1 - smoothstep(end - seg * 0.22, end + seg * 0.25, p);
        const opacity = clamp(fadeIn * fadeOut) * 0.9;

        const local = clamp((p - (start - seg * 0.25)) / (seg * 1.5));
        const scale = lerp(1.16, 1.0, local);
        const tx = lerp(i % 2 === 0 ? -1.4 : 1.4, 0, local);
        const ty = lerp(2.2, -1.6, local);
        const blur = (1 - clamp(fadeIn * fadeOut)) * 10;

        bg.style.opacity = opacity.toFixed(3);
        bg.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(3)})`;
        bg.style.filter = `saturate(1.14) contrast(1.06) blur(${blur.toFixed(1)}px)`;
      });

      // Update story chapter typography: optical blur-focus pull + vertical glide
      chapters.forEach((chEl, i) => {
        const start = i * seg;
        const end = (i + 1) * seg;
        const enter = i === 0 ? 1 : smoothstep(start - seg * 0.12, start + seg * 0.16, p);
        const exit = i === n - 1 ? 1 : 1 - smoothstep(end - seg * 0.2, end + seg * 0.04, p);
        const vis = clamp(enter * exit);

        const local = clamp((p - start) / seg);
        const shiftY = i === 0 && p < seg * 0.2
          ? lerp(-50, -52, local)
          : lerp(-36, -64, local);
        const sc = lerp(0.955, 1.025, local);
        const blur = (1 - vis) * 12;

        chEl.style.opacity = vis.toFixed(3);
        chEl.style.transform = `translate3d(0, ${shiftY.toFixed(1)}%, 0) scale(${sc.toFixed(3)})`;
        chEl.style.filter = `blur(${blur.toFixed(1)}px)`;
        chEl.classList.toggle("is-active", vis > 0.35);
      });

      // Update bottom timeline scrubber progress bars
      stepBtns.forEach((btn, i) => {
        const start = i * seg;
        const fillProg = clamp((p - start) / seg);
        if (stepFills[i]) {
          stepFills[i].style.transform = `scaleX(${fillProg.toFixed(3)})`;
        }
        const active = p >= start - 0.02 && (i === n - 1 || p < (i + 1) * seg);
        btn.classList.toggle("is-active", active);
      });

      // Update cinematic timecode (00:00 -> 01:00)
      if (timecodeEl) {
        const totalSec = Math.round(p * 60);
        const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
        const ss = String(totalSec % 60).padStart(2, "0");
        timecodeEl.textContent = `${mm}:${ss} / 01:00`;
      }
    }

    /* Update subtle vertical parallax on non-pinned showcase media */
    function updateParallax() {
      const vh = window.innerHeight;
      for (const el of parallaxEls) {
        const rect = el.parentElement?.getBoundingClientRect();
        if (!rect || rect.bottom < -120 || rect.top > vh + 120) continue;
        const norm = clamp((vh - rect.top) / (vh + rect.height));
        const speed = Number(el.dataset.parallax || "32");
        const y = lerp(-speed, speed, norm);
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.09)`;
      }
    }

    /* Main silky 60fps render loop */
    function tick(now) {
      if (!state.running) return;
      const dt = Math.min(0.05, (now - state.lastTime) / 1000);
      state.lastTime = now;
      const ease = 1 - Math.pow(0.001, dt); // framerate-independent smooth glide
      const lerpAmt = Math.min(0.14, ease * 0.14 + 0.045);

      state.docCurrent = lerp(state.docCurrent, state.docTarget, lerpAmt);
      state.prevCin = state.cinCurrent;
      state.cinCurrent = lerp(state.cinCurrent, state.cinTarget, 0.085);

      if (progressBar) {
        progressBar.style.transform = `scaleX(${state.docCurrent.toFixed(4)})`;
      }

      if (cinemaSection) {
        const velocity = state.cinCurrent - state.prevCin;
        updateCinemaDOM(state.cinCurrent);
        drawCinemaCanvas(state.cinCurrent, velocity, now / 1000);
      }

      if (parallaxEls.length) {
        updateParallax();
      }

      requestAnimationFrame(tick);
    }

    /* Initialize first frame synchronously to avoid blank flicker */
    if (cinemaSection) {
      updateCinemaDOM(0);
      drawCinemaCanvas(0, 0, 0);
    }
    requestAnimationFrame(tick);

    document.addEventListener("visibilitychange", () => {
      state.running = !document.hidden;
      if (state.running) {
        state.lastTime = performance.now();
        requestAnimationFrame(tick);
      }
    });

    /* Subtle 3D tilt hover on .card-tilt cards */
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
