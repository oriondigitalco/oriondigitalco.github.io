/**
 * ORION.DIGITAL — Quang Studio Inspired Motion & Interaction System
 * Preloader, Lenis Smooth Scroll, GSAP + ScrollTrigger, Magnetic Buttons,
 * Scroll-Illuminated Statements, Liquid-Glass Cursor Sheen & Desktop Cursor.
 */
(function () {
  "use strict";

  function initPreloader() {
    var preloader = document.getElementById("orion-preloader");
    if (!preloader) return;

    var prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isCrawlerOrSlow =
      /bot|crawl|spider|slurp|lighthouse|pagespeed|gtmetrix|headless/i.test(
        navigator.userAgent || ""
      ) ||
      (navigator.connection &&
        (navigator.connection.saveData ||
          /^(slow-2g|2g|3g)$/i.test(navigator.connection.effectiveType || "")));
    var alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem("orion_preloaded") === "1";
    } catch (e) {}

    if (prefersReduced || alreadySeen || isCrawlerOrSlow) {
      preloader.hidden = true;
      return;
    }

    var counterEl = document.getElementById("preloader-counter");
    var enterBtn = document.getElementById("preloader-enter");
    var start = performance.now();
    var duration = 280;
    var dismissed = false;

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      preloader.classList.add("is-done");
      try {
        window.sessionStorage.setItem("orion_preloaded", "1");
      } catch (e) {}
      setTimeout(function () {
        preloader.hidden = true;
      }, 450);
    }

    if (enterBtn) enterBtn.addEventListener("click", dismiss);
    setTimeout(dismiss, 900);

    function step(now) {
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var val = Math.round(eased * 100);
      if (counterEl) counterEl.textContent = String(val);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        if (counterEl) counterEl.textContent = "100";
        setTimeout(dismiss, 140);
      }
    }

    window.requestAnimationFrame(step);
  }

  function initCustomCursor() {
    var cursor = document.getElementById("orion-cursor");
    if (!cursor) return;

    var finePointer =
      window.matchMedia &&
      window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    var prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || prefersReduced) {
      cursor.style.display = "none";
      return;
    }

    var labelEl = cursor.querySelector(".custom-cursor__label");
    var mx = -100;
    var my = -100;
    var cx = -100;
    var cy = -100;

    window.addEventListener(
      "pointermove",
      function (e) {
        mx = e.clientX;
        my = e.clientY;
        cursor.classList.add("is-active");
      },
      { passive: true }
    );

    document.addEventListener("pointerover", function (e) {
      var inNav = e.target.closest(".site-header, .mobile-drawer");
      var target = !inNav ? e.target.closest("[data-cursor]") : null;
      if (target) {
        cursor.classList.add("is-hover");
        if (labelEl) labelEl.textContent = target.getAttribute("data-cursor") || "";
      } else {
        cursor.classList.remove("is-hover");
        if (labelEl) labelEl.textContent = "";
      }
    });

    function tick() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursor.style.transform = "translate3d(" + cx + "px, " + cy + "px, 0)";
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  function initInteractiveEffects() {
    var finePointer =
      window.matchMedia &&
      window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    var prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || prefersReduced) return;

    document.querySelectorAll(".btn-magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform =
          "translate3d(" + (x * 0.18).toFixed(1) + "px, " + (y * 0.18).toFixed(1) + "px, 0)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });

    document.addEventListener(
      "pointermove",
      function (e) {
        var media = e.target.closest(".service-card__media");
        if (!media) return;
        var rect = media.getBoundingClientRect();
        var px = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + "%";
        var py = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + "%";
        media.style.setProperty("--mx", px);
        media.style.setProperty("--my", py);
      },
      { passive: true }
    );
  }

  function initActiveNavObserver() {
    var links = document.querySelectorAll('.nav-links a[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = "#" + entry.target.id;
          links.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );

    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var sec = document.getElementById(id);
      if (sec) observer.observe(sec);
    });
  }

  function initStatementIllumination() {
    document.querySelectorAll("[data-statement]").forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.textContent = "";
      words.forEach(function (w, idx) {
        var span = document.createElement("span");
        span.className = "statement-word is-lit";
        span.textContent = w + (idx < words.length - 1 ? " " : "");
        el.appendChild(span);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPreloader();
    initCustomCursor();
    initInteractiveEffects();
    initActiveNavObserver();
    initStatementIllumination();

    var prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isSmallScreen = window.innerWidth < 768;
    var isLowPower =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    if (prefersReduced || isSmallScreen || isLowPower) return;

    if (typeof window.Lenis !== "undefined") {
      var lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      if (typeof window.ScrollTrigger !== "undefined") {
        lenis.on("scroll", window.ScrollTrigger.update);
      }
      function raf(time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      }
      window.requestAnimationFrame(raf);
    }

    if (typeof window.gsap === "undefined") return;
    var gsap = window.gsap;
    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.registerPlugin(window.ScrollTrigger);

      document.querySelectorAll("[data-statement]").forEach(function (el) {
        var words = el.querySelectorAll(".statement-word");
        words.forEach(function (w) {
          w.classList.remove("is-lit");
        });
        gsap.to(words, {
          color: "#ffffff",
          stagger: 0.08,
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            end: "bottom 50%",
            scrub: true,
          },
        });
      });

      document.querySelectorAll("[data-reveal]").forEach(function (el) {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      document.querySelectorAll("[data-clip-reveal]").forEach(function (el) {
        gsap.from(el, {
          clipPath: "inset(10% 0% 10% 0%)",
          duration: 0.75,
          ease: "power3.out",
          clearProps: "clipPath",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }
  });
})();
