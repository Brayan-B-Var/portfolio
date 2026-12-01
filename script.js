/* ==========================================================
   Brayan B Varghese – portfolio
   Menu, active section, hero name hover, projects slider,
   skills orbit, copy email, year
   ========================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".slide"));
    var prevBtn = document.querySelector('.slider-buttons [data-dir="-1"]');
    var nextBtn = document.querySelector('.slider-buttons [data-dir="1"]');
    var countCur = document.querySelector(".count-cur");
    var countTotal = document.querySelector(".count-total");
    var progressEl = document.querySelector(".slider-progress span");
    var shownIndex = -1;
    var sliderTicking = false;

    if (countTotal) countTotal.textContent = String(slides.length).padStart(2, "0");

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
      if (progressEl) progressEl.style.setProperty("--prog", ((idx + 1) / n).toFixed(3));

      if (idx !== shownIndex) {
        shownIndex = idx;
        if (countCur) countCur.textContent = String(idx + 1).padStart(2, "0");
        if (prevBtn) prevBtn.setAttribute("aria-disabled", String(idx === 0));
        if (nextBtn) nextBtn.setAttribute("aria-disabled", String(idx === n - 1));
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

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
