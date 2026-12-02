/* ==========================================================
   Brayan B Varghese – portfolio
   Menu, active section, hero name hover, projects slider,
   skills orbit, copy email, year
   ========================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll("a")) : [];

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    navLinks.forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) setMenu(false);
    });
  }

  /* ---------- Active section in the navigation ---------- */
  var sections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute("href").slice(1)); })
    .filter(Boolean);

  function setCurrent(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setCurrent(entry.target.id); });
    }, { rootMargin: "-35% 0px -60% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });

    var hero = document.querySelector(".hero");
    if (hero) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) navLinks.forEach(function (l) { l.removeAttribute("aria-current"); });
      }, { rootMargin: "-35% 0px -60% 0px", threshold: 0 }).observe(hero);
    }
  }

  /* ---------- Hero name: letters respond to the cursor ---------- */
  var heroTitle = document.querySelector(".hero-title");

  if (heroTitle && !reduceMotion) {
    heroTitle.setAttribute("aria-label", heroTitle.textContent.replace(/\s+/g, " ").trim());
    var letters = [];

    Array.prototype.forEach.call(heroTitle.querySelectorAll(".line-inner"), function (line) {
      var text = line.textContent;
      line.textContent = "";
      text.split("").forEach(function (ch) {
        if (ch === " ") { line.appendChild(document.createTextNode(" ")); return; }
        var span = document.createElement("span");
        span.className = "ch";
        span.textContent = ch;
        line.appendChild(span);
        letters.push(span);
      });
    });

    var pointer = null;
    var nameTicking = false;

    var paintLetters = function () {
      nameTicking = false;
      var radius = parseFloat(getComputedStyle(heroTitle).fontSize) * 1.5;
      letters.forEach(function (el) {
        var k = 0;
        if (pointer) {
          var r = el.getBoundingClientRect();
          var dx = pointer.x - (r.left + r.width / 2);
          var dy = pointer.y - (r.top + r.height / 2);
          k = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / radius);
          k = k * k * (3 - 2 * k);
        }
        el.style.setProperty("--k", k.toFixed(3));
      });
    };
    var queuePaint = function () {
      if (!nameTicking) { nameTicking = true; window.requestAnimationFrame(paintLetters); }
    };
    var track = function (e) { pointer = { x: e.clientX, y: e.clientY }; queuePaint(); };
    var release = function () { pointer = null; queuePaint(); };

    heroTitle.addEventListener("pointermove", track);
    heroTitle.addEventListener("pointerdown", track);
    heroTitle.addEventListener("pointerleave", release);
    heroTitle.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") release(); });
    heroTitle.addEventListener("pointercancel", release);
  }

  /* ---------- Projects slider ---------- */
  var slider = document.querySelector(".slider");
  var sliderApi = null;

  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".slide"));
    var prevBtn = document.querySelector('.slider-buttons [data-dir="-1"]');
    var nextBtn = document.querySelector('.slider-buttons [data-dir="1"]');
    var countCur = document.querySelector(".count-cur");
    var countTotal = document.querySelector(".count-total");
    var progressBox = document.querySelector(".slider-progress");
    var segFills = [];
    var changeListeners = [];
    var autoplayOn = false;
    var shownIndex = -1;
    var sliderTicking = false;

    if (countTotal) countTotal.textContent = String(slides.length).padStart(2, "0");

    // One segment per project. The current one fills while autoplay counts down.
    if (progressBox) {
      slides.forEach(function () {
        var seg = document.createElement("span");
        var fill = document.createElement("i");
        seg.className = "seg";
        seg.appendChild(fill);
        progressBox.appendChild(seg);
        segFills.push(fill);
      });
    }

    var slideLeft = function (i) { return slides[i].offsetLeft - slides[0].offsetLeft; };

    var nearestIndex = function () {
      var max = slider.scrollWidth - slider.clientWidth;
      if (slider.scrollLeft >= max - 2) return slides.length - 1;
      var best = 0, bestDist = Infinity;
      slides.forEach(function (_, i) {
        var d = Math.abs(slideLeft(i) - slider.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };

    var goTo = function (i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      slider.scrollTo({ left: slideLeft(i), behavior: reduceMotion ? "auto" : "smooth" });
    };

    var paintSlider = function () {
      sliderTicking = false;
      var idx = nearestIndex();
      var n = slides.length;

      slides.forEach(function (slide, i) { slide.classList.toggle("is-active", i === idx); });
      segFills.forEach(function (fill, i) {
        if (autoplayOn && i === idx) return;          // autoplay drives the current segment
        fill.style.setProperty("--f", i <= idx ? "1" : "0");
      });

      if (idx !== shownIndex) {
        shownIndex = idx;
        if (countCur) countCur.textContent = String(idx + 1).padStart(2, "0");
        if (prevBtn) prevBtn.setAttribute("aria-disabled", String(idx === 0));
        if (nextBtn) nextBtn.setAttribute("aria-disabled", String(idx === n - 1));
        changeListeners.forEach(function (fn) { fn(idx); });
      }
    };
    var queueSlider = function () {
      if (!sliderTicking) { sliderTicking = true; window.requestAnimationFrame(paintSlider); }
    };

    slider.addEventListener("scroll", queueSlider, { passive: true });
    window.addEventListener("resize", queueSlider);

    [prevBtn, nextBtn].forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener("click", function () {
        if (btn.getAttribute("aria-disabled") === "true") return;
        goTo(nearestIndex() + Number(btn.getAttribute("data-dir")));
      });
    });

    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(nearestIndex() + 1); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); goTo(nearestIndex() - 1); }
    });

    // Mouse drag (touch uses native scrolling)
    var drag = null;
    slider.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: slider.scrollLeft, start: nearestIndex() };
      slider.classList.add("is-dragging");
      slider.setPointerCapture(e.pointerId);
    });
    slider.addEventListener("pointermove", function (e) {
      if (drag) slider.scrollLeft = drag.left - (e.clientX - drag.x);
    });
    var endDrag = function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      var target = drag.start + (dx < -60 ? 1 : dx > 60 ? -1 : 0);
      drag = null;
      slider.classList.remove("is-dragging");
      goTo(target);
    };
    slider.addEventListener("pointerup", endDrag);
    slider.addEventListener("pointercancel", endDrag);

    // Wrap from the last project back to the first with a short fade instead of a long sweep
    var goToWrapped = function (i) {
      var n = slides.length;
      if (i >= 0 && i < n) { goTo(i); return; }
      var target = ((i % n) + n) % n;
      if (window.gsap && !reduceMotion) {
        gsap.to(slider, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: function () {
          slider.scrollTo({ left: slideLeft(target), behavior: "auto" });
          gsap.to(slider, { opacity: 1, duration: 0.45, ease: "power2.out" });
        } });
      } else {
        goTo(target);
      }
    };

    sliderApi = {
      el: slider,
      count: slides.length,
      fills: segFills,
      index: function () { return Math.max(shownIndex, 0); },
      goToWrapped: goToWrapped,
      isDragging: function () { return drag !== null; },
      onChange: function (fn) { changeListeners.push(fn); },
      setAutoplay: function (on) { autoplayOn = on; queueSlider(); }
    };

    paintSlider();
  }

  /* ---------- Skills orbit: drag or swipe to spin, pause on request ---------- */
  var orbit = document.querySelector(".orbit");
  var orbitRing = document.querySelector(".orbit-ring");
  var pauseBtn = document.querySelector(".pause-btn");

  if (orbit && orbitRing) {
    var orbitTiles = Array.prototype.slice.call(orbitRing.querySelectorAll(".orbit-tile"));
    var step = 360 / orbitTiles.length;
    var AUTO_SPEED = 0.14;                 // degrees per frame at 60fps
    var rot = 0, vel = 0, lastX = 0, lastT = 0;
    var spinning = false, orbitPaused = reduceMotion, orbitVisible = false, rafId = 0;

    var setPausedUI = function () {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-pressed", String(orbitPaused));
      pauseBtn.textContent = orbitPaused ? "Resume motion" : "Pause motion";
    };
    setPausedUI();

    var paintOrbit = function () {
      orbitRing.style.setProperty("--rot", rot.toFixed(2) + "deg");
      orbitTiles.forEach(function (tile, i) {
        var a = (i * step + rot) * Math.PI / 180;
        var facing = (Math.cos(a) + 1) / 2;       // 1 at the front, 0 at the back
        tile.style.opacity = (0.22 + 0.78 * Math.pow(facing, 1.4)).toFixed(3);
      });
    };

    var orbitFrame = function (now) {
      rafId = 0;
      var dt = lastT ? Math.min((now - lastT) / 16.667, 3) : 1;
      lastT = now;
      if (!spinning) {
        var target = orbitPaused ? 0 : AUTO_SPEED;
        vel += (target - vel) * 0.04 * dt;
        rot += vel * dt;
      }
      paintOrbit();
      if (orbitVisible) rafId = window.requestAnimationFrame(orbitFrame);
    };
    var startOrbit = function () {
      if (!rafId) { lastT = 0; rafId = window.requestAnimationFrame(orbitFrame); }
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        orbitVisible = entries[0].isIntersecting;
        if (orbitVisible) startOrbit();
      }, { threshold: 0 }).observe(orbit);
    } else {
      orbitVisible = true;
      startOrbit();
    }

    orbit.addEventListener("pointerdown", function (e) {
      spinning = true;
      lastX = e.clientX;
      orbit.classList.add("is-dragging");
      orbit.setPointerCapture(e.pointerId);
    });
    orbit.addEventListener("pointermove", function (e) {
      if (!spinning) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      rot += dx * 0.35;
      vel = Math.max(-6, Math.min(6, dx * 0.35));
      paintOrbit();
    });
    var releaseOrbit = function () {
      spinning = false;
      orbit.classList.remove("is-dragging");
      startOrbit();
    };
    orbit.addEventListener("pointerup", releaseOrbit);
    orbit.addEventListener("pointercancel", releaseOrbit);

    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        orbitPaused = !orbitPaused;
        setPausedUI();
        startOrbit();
      });
    }
    paintOrbit();
  }

  /* ---------- Copy email ---------- */
  var copyBtn = document.querySelector(".copy-btn");
  var status = document.querySelector(".copy-status");
  var statusTimer;

  function announce(message) {
    if (!status) return;
    status.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { status.textContent = ""; }, 3500);
  }

  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(field);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-copy");
      var done = function () { announce("Email address copied."); };
      var fail = function () { announce("Copy failed. Select the address above instead."); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text) ? done() : fail(); });
      } else {
        fallbackCopy(text) ? done() : fail();
      }
    });
  }

  /* ==========================================================
     Motion: Lenis smooth scroll + GSAP / ScrollTrigger / SplitText
     Everything here is optional. If the libraries fail to load,
     the page above still works with native scrolling.
     ========================================================== */
  var lenis = null;

  function initMotion() {
    if (!(window.gsap && window.ScrollTrigger && window.Lenis)) return;

    var plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    gsap.registerPlugin.apply(gsap, plugins);

    // One frame loop: GSAP's ticker drives Lenis, Lenis drives ScrollTrigger
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    initNavigation();

    var mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      initEffects();
    });

    var refresh = function () { ScrollTrigger.refresh(); };
    window.addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  }

  /* ---------- Section-to-section page transition ---------- */
  function initNavigation() {
    var curtain = document.querySelector(".curtain");
    var label = document.querySelector(".curtain-label");
    var header = document.querySelector(".site-header");
    var busy = false;

    function motionAllowed() { return !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    function offset() { return -((header ? header.offsetHeight : 0) + 1); }
    function focusTarget(el) { el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }

    function go(el, name, hash) {
      if (busy) return;
      if (hash) history.replaceState(null, "", hash);

      if (!motionAllowed() || !curtain || !label) {
        lenis.scrollTo(el, { immediate: true, offset: offset() });
        focusTarget(el);
        return;
      }

      busy = true;
      lenis.stop();
      label.textContent = name;

      gsap.timeline({ onComplete: function () { busy = false; lenis.start(); focusTarget(el); } })
        .set(curtain, { display: "flex", yPercent: 100 })
        .to(curtain, { yPercent: 0, duration: 0.6, ease: "power4.inOut" })
        .fromTo(label, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, "-=0.3")
        .add(function () {
          lenis.scrollTo(el, { immediate: true, force: true, offset: offset() });
          ScrollTrigger.update();
        })
        .to(label, { yPercent: -60, opacity: 0, duration: 0.35, ease: "power3.in" }, "+=0.12")
        .to(curtain, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, "-=0.15")
        .set(curtain, { display: "none" });
    }

    Array.prototype.forEach.call(document.querySelectorAll("a[data-go]"), function (link) {
      link.addEventListener("click", function (e) {
        var hash = link.getAttribute("href");
        var el = document.querySelector(hash);
        if (!el) return;
        e.preventDefault();
        go(el, link.textContent.replace(/\s+/g, " ").trim(), hash);
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("a[data-top], .brand"), function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        history.replaceState(null, "", window.location.pathname + window.location.search);
        lenis.scrollTo(0, { duration: 1.4 });
      });
    });
  }

  /* ---------- Scroll-linked and ambient effects ---------- */
  function initEffects() {
    var root = document.documentElement;

    // Scroll progress: fills as you read, gradient keeps moving
    gsap.set(".progress span", { scaleX: 0 });
    gsap.to(".progress span", {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.2 }
    });
    gsap.to(".progress span", { backgroundPosition: "300% 0", duration: 9, ease: "none", repeat: -1 });

    // Background fields: slow drift, parallax at different speeds, colour mix changes by section
    var wraps = gsap.utils.toArray(".blob-wrap");
    var blobs = gsap.utils.toArray(".blob");
    [-280, -460, -180].forEach(function (dist, i) {
      gsap.to(wraps[i], { y: dist, ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });
    });
    blobs.forEach(function (blob, i) {
      gsap.to(blob, { x: (i % 2 ? -1 : 1) * 70, y: (i % 2 ? 1 : -1) * 55, scale: 1.12,
        duration: 14 + i * 4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });

    var mix = [
      { el: ".hero",        v: [1.0, 0.55, 0.0] },
      { el: "#about",       v: [0.75, 0.45, 0.25] },
      { el: "#projects",    v: [0.45, 0.9, 0.5] },
      { el: "#education",   v: [0.7, 0.35, 0.6] },
      { el: "#skills",      v: [1.0, 0.4, 0.3] },
      { el: "#experience",  v: [0.5, 0.85, 0.35] },
      { el: "#contact",     v: [0.9, 0.35, 0.85] }
    ];
    mix.forEach(function (m) {
      var target = document.querySelector(m.el);
      if (!target) return;
      var apply = function () {
        gsap.to(wraps, { opacity: function (i) { return m.v[i]; }, duration: 1.8, ease: "power2.out", overwrite: "auto" });
      };
      ScrollTrigger.create({ trigger: target, start: "top 60%", end: "bottom 60%", onEnter: apply, onEnterBack: apply });
    });

    // Hero: leaves with a little parallax as you scroll away
    gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
      .to(".hero-copy", { y: 70, opacity: 0.25, ease: "none" }, 0)
      .to(".hero-photo", { y: -60, ease: "none" }, 0)
      .to(".floaters", { y: -110, ease: "none" }, 0);

    // Sections arrive with a scrubbed rise and fade; headings drift slightly against the scroll
    gsap.utils.toArray(".section").forEach(function (sec) {
      gsap.fromTo(sec, { y: 70, opacity: 0 }, { y: 0, opacity: 1, ease: "none",
        scrollTrigger: { trigger: sec, start: "top 100%", end: "top 65%", scrub: 0.4 } });

      var head = sec.querySelector("[data-parallax]");
      if (head) {
        var amount = parseFloat(head.getAttribute("data-parallax")) || 20;
        gsap.fromTo(head, { y: -amount }, { y: amount, ease: "none",
          scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
      }
    });

    // Project pictures move inside their frames
    gsap.utils.toArray(".slide-media img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none",
        scrollTrigger: { trigger: ".section-projects", start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Floating objects: slow continuous drift, paused while off screen
    gsap.utils.toArray("[data-float]").forEach(function (el, i) {
      var amp = parseFloat(el.getAttribute("data-float")) || 10;
      var shape = el.classList.contains("fl");
      var dir = i % 2 ? 1 : -1;
      var tween = gsap.to(el, {
        y: -amp, x: dir * amp * 0.4,
        rotation: "+=" + (dir * (shape ? 10 : 0.5)),
        duration: 3.2 + (i % 4) * 0.7, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true
      });
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onRefresh: function (self) { tween.paused(!self.isActive); },
        onToggle: function (self) { tween.paused(!self.isActive); }
      });
    });

    // Text reveal: masked lines and words rise into place
    if (window.SplitText) {
      gsap.utils.toArray("[data-split]").forEach(function (el) {
        var words = el.getAttribute("data-split") === "words";
        SplitText.create(el, {
          type: words ? "words,lines" : "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit: function (self) {
            return gsap.from(words ? self.words : self.lines, {
              yPercent: 110, duration: 1.1, ease: "power4.out", stagger: words ? 0.08 : 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true }
            });
          }
        });
      });
    }

    // Hover: buttons lean toward the pointer
    if (finePointer) {
      Array.prototype.forEach.call(document.querySelectorAll(".btn"), function (btn) {
        var xTo = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3" });
        var yTo = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3" });
        btn.addEventListener("pointermove", function (e) {
          var r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.32);
        });
        btn.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
      });
    }

    initPointerEffects();
    initAutoplay();
    initProjectHover();
  }

  /* ---------- Cursor, cursor-reactive gradients and background mouse parallax ---------- */
  function initPointerEffects() {
    // Slow rotating colour mesh: ambient gradient motion that needs no pointer
    gsap.to(".mesh", { rotation: 360, duration: 90, ease: "none", repeat: -1 });

    if (!finePointer) return;

    var root = document.documentElement;
    var cursor = document.querySelector(".cursor");
    var shape = document.querySelector(".cursor-shape");
    var ring = document.querySelector(".cursor-ring");
    var dot = document.querySelector(".cursor-dot");
    var label = document.querySelector(".cursor-label");
    var glows = gsap.utils.toArray(".glow");
    var wraps = gsap.utils.toArray(".blob-wrap");
    if (!cursor || !ring || !dot) return;

    gsap.set(ring, { xPercent: -50, yPercent: -50 });
    gsap.set(dot, { xPercent: -50, yPercent: -50 });
    gsap.set(glows, { opacity: 0 });

    // quickTo / quickSetter reuse one tween per property, so mousemove stays cheap
    var ringX = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
    var ringY = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
    var dotX = gsap.quickSetter(dot, "x", "px");
    var dotY = gsap.quickSetter(dot, "y", "px");
    var glowX = glows.map(function (g, i) { return gsap.quickTo(g, "x", { duration: 0.9 + i * 0.9, ease: "power3" }); });
    var glowY = glows.map(function (g, i) { return gsap.quickTo(g, "y", { duration: 0.9 + i * 0.9, ease: "power3" }); });

    // Background fields lean a little toward the pointer, each at its own depth
    var lean = [-1, 1.6, -0.7];
    var leanX = wraps.map(function (w) { return gsap.quickTo(w, "--mx", { duration: 1.4, ease: "power3" }); });
    var leanY = wraps.map(function (w) { return gsap.quickTo(w, "--my", { duration: 1.4, ease: "power3" }); });
    var centred = function (v, size, range) { return gsap.utils.mapRange(0, size, -range, range, gsap.utils.clamp(0, size, v)); };

    var visible = false;
    var scale = 1, pressed = false;

    var show = function (x, y) {
      if (visible) return;
      visible = true;
      root.classList.add("has-cursor");
      gsap.set(ring, { x: x, y: y });
      gsap.set(glows, { x: x, y: y });
      gsap.to(cursor, { opacity: 1, duration: 0.3 });
      gsap.to(glows, { opacity: 1, duration: 1.2, ease: "power2.out" });
    };

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      show(e.clientX, e.clientY);
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
      glowX.forEach(function (fn) { fn(e.clientX); });
      glowY.forEach(function (fn) { fn(e.clientY); });
      leanX.forEach(function (fn, i) { fn(centred(e.clientX, window.innerWidth, 40) * lean[i]); });
      leanY.forEach(function (fn, i) { fn(centred(e.clientY, window.innerHeight, 40) * lean[i]); });
    }, { passive: true });

    root.addEventListener("mouseleave", function () { gsap.to(cursor, { opacity: 0, duration: 0.25 }); });
    root.addEventListener("mouseenter", function () { if (visible) gsap.to(cursor, { opacity: 1, duration: 0.25 }); });

    // Cursor states: link, drag (projects), spin (orbit)
    var setState = function (state) {
      var cfg = {
        idle: { s: 1,   text: "",     on: false },
        link: { s: 1.7, text: "",     on: false },
        drag: { s: 2.7, text: "Drag", on: true },
        spin: { s: 2.4, text: "Spin", on: true }
      }[state];
      scale = cfg.s;
      cursor.setAttribute("data-state", state);
      if (label) label.textContent = cfg.text;
      gsap.to(shape, { scale: scale * (pressed ? 0.88 : 1), duration: 0.45, ease: "power3.out", overwrite: "auto" });
      if (label) gsap.to(label, { opacity: cfg.on ? 1 : 0, duration: 0.25 });
      gsap.to(dot, { scale: cfg.on || state === "link" ? 0 : 1, duration: 0.25 });
    };

    var stateFor = function (t) {
      if (!t || !t.closest) return "idle";
      if (t.closest(".slider")) return "drag";
      if (t.closest(".orbit")) return "spin";
      if (t.closest("a, button, summary, [role='button']")) return "link";
      return "idle";
    };
    var current = "idle";
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse") return;
      var next = stateFor(e.target);
      if (next !== current) { current = next; setState(next); }
    });
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      pressed = true; gsap.to(shape, { scale: scale * 0.88, duration: 0.2, overwrite: "auto" });
    });
    document.addEventListener("pointerup", function () {
      pressed = false; gsap.to(shape, { scale: scale, duration: 0.3, overwrite: "auto" });
    });
  }

  /* ---------- Projects: automatic switching with pause controls ---------- */
  function initAutoplay() {
    var api = sliderApi;
    var btn = document.querySelector(".autoplay-btn");
    var section = document.querySelector(".section-projects");
    if (!api || !btn || !section) return;

    var INTERVAL = 6.5;                     // seconds each project stays up
    var wanted = true;                      // the visitor's choice (button)
    var hovering = false, focused = false, onScreen = false;
    var tween = null;

    btn.hidden = false;
    api.setAutoplay(true);

    var allowed = function () {
      return wanted && !hovering && !focused && onScreen && !document.hidden && !api.isDragging();
    };
    var sync = function () { if (tween) tween.paused(!allowed()); };

    var restart = function () {
      if (tween) tween.kill();
      var idx = api.index();
      api.fills.forEach(function (fill, i) { fill.style.setProperty("--f", i < idx ? "1" : "0"); });
      tween = gsap.fromTo(api.fills[idx], { "--f": 0 }, {
        "--f": 1, duration: INTERVAL, ease: "none",
        onComplete: function () { api.goToWrapped(gsap.utils.wrap(0, api.count, idx + 1)); }
      });
      sync();
    };

    api.onChange(restart);
    restart();

    // Pause while the visitor is looking, reading, or interacting
    api.el.addEventListener("pointerenter", function () { hovering = true; sync(); });
    api.el.addEventListener("pointerleave", function () { hovering = false; sync(); });
    section.addEventListener("focusin", function () { focused = true; sync(); });
    section.addEventListener("focusout", function () { focused = false; sync(); });
    api.el.addEventListener("pointerdown", sync);
    window.addEventListener("pointerup", sync);
    document.addEventListener("visibilitychange", sync);

    ScrollTrigger.create({
      trigger: section, start: "top 80%", end: "bottom 20%",
      onToggle: function (self) { onScreen = self.isActive; sync(); },
      onRefresh: function (self) { onScreen = self.isActive; sync(); }
    });

    btn.addEventListener("click", function () {
      wanted = !wanted;
      btn.setAttribute("aria-pressed", String(!wanted));
      btn.querySelector("span").textContent = wanted ? "Pause autoplay" : "Play autoplay";
      sync();
    });

    return function () {
      if (tween) tween.kill();
      api.setAutoplay(false);
      btn.hidden = true;
    };
  }

  /* ---------- Projects: light that follows the pointer, picture drifts the other way ---------- */
  function initProjectHover() {
    if (!finePointer) return;
    gsap.utils.toArray(".slide-media").forEach(function (media) {
      var img = media.querySelector("img");
      var px = gsap.quickTo(media, "--px", { duration: 0.35, ease: "power3" });
      var py = gsap.quickTo(media, "--py", { duration: 0.35, ease: "power3" });
      var ix = gsap.quickTo(media, "--ix", { duration: 0.8, ease: "power3" });
      var iy = gsap.quickTo(media, "--iy", { duration: 0.8, ease: "power3" });

      media.addEventListener("pointermove", function (e) {
        var r = media.getBoundingClientRect();
        var nx = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width);
        var ny = gsap.utils.clamp(0, 1, (e.clientY - r.top) / r.height);
        px(nx * 100); py(ny * 100);
        ix(gsap.utils.mapRange(0, 1, 14, -14, nx));
        iy(gsap.utils.mapRange(0, 1, 10, -10, ny));
      });
      media.addEventListener("pointerleave", function () { ix(0); iy(0); });
      if (img) img.style.willChange = "transform";
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  initMotion();
})();
