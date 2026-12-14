/* 다마고치 알아보기: scroll interactions + draggable card overflow */
(function () {
  "use strict";

  /* たまご+っち: front word → "+" → back word, one after another */
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var text = el.textContent;
    var plus = text.indexOf("+");
    var parts = plus > 0 ? [text.slice(0, plus), "+", text.slice(plus + 1)] : [text];
    el.setAttribute("aria-label", text);
    el.textContent = "";
    parts.forEach(function (part, n) {
      var s = document.createElement("span");
      s.className = part === "+" ? "ch ch--plus" : "ch";
      s.style.setProperty("--n", n);
      s.setAttribute("aria-hidden", "true");
      s.textContent = part;
      el.appendChild(s);
    });
  });

  /* reveal triggers for elements that animate their children */
  // The photo is hidden with clip-path, which IntersectionObserver counts as
  // invisible, so its parent is observed and the class is applied to the photo.
  var pairs = [
    [".name-card", ".name-card"],
    [".about-dev__body", ".about-dev__photo"],
    [".design-cards__track", ".design-cards"]
  ].map(function (p) {
    return { watch: document.querySelector(p[0]), apply: document.querySelector(p[1]) };
  }).filter(function (p) { return p.watch && p.apply; });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          pairs.forEach(function (p) {
            if (p.watch === e.target) p.apply.classList.add("is-in");
          });
          io.unobserve(e.target);
        });
      },
      { threshold: 0.3 }
    );
    pairs.forEach(function (p) { io.observe(p.watch); });
  } else {
    pairs.forEach(function (p) { p.apply.classList.add("is-in"); });
  }

  /* gentle parallax on the developer photo */
  var photo = document.querySelector("[data-parallax]");
  var photoImg = photo && photo.querySelector("img");
  function parallax() {
    if (!photoImg) return;
    var r = photo.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 around centre
    photoImg.style.setProperty("--py", (p * -40).toFixed(1) + "px");
  }
  window.addEventListener("scroll", parallax, { passive: true });
  parallax();

  /* horizontal overflow: drag (mouse/pen) + native touch/trackpad scroll */
  var scroller = document.querySelector("[data-drag-scroll]");
  var bar = document.querySelector(".design-cards__progress span");
  if (!scroller) return;

  var prevBtn = document.querySelector('[data-cards-dir="-1"]');
  var nextBtn = document.querySelector('[data-cards-dir="1"]');
  function updateProgress() {
    var max = scroller.scrollWidth - scroller.clientWidth;
    var size = scroller.clientWidth / scroller.scrollWidth;
    var pos = max > 0 ? scroller.scrollLeft / max : 0;
    if (bar) {
      bar.style.setProperty("--size", size.toFixed(3));
      bar.style.setProperty("--pos", pos.toFixed(3));
    }
    if (prevBtn) prevBtn.disabled = scroller.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = scroller.scrollLeft >= max - 2;
  }
  [prevBtn, nextBtn].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      scroller.scrollBy({ left: 704 * Number(btn.getAttribute("data-cards-dir")), behavior: "smooth" });
    });
  });
  scroller.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  var down = false, moved = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, vel = 0, raf = 0;

  function scale() { return window.__designScale || 1; }

  scroller.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch") return; // touch uses native scrolling
    down = true; moved = false;
    startX = lastX = e.clientX;
    startLeft = scroller.scrollLeft;
    lastT = performance.now();
    vel = 0;
    cancelAnimationFrame(raf);
    scroller.setPointerCapture(e.pointerId);
  });

  scroller.addEventListener("pointermove", function (e) {
    if (!down) return;
    var dx = (e.clientX - startX) / scale();
    if (Math.abs(dx) > 4) {
      moved = true;
      scroller.classList.add("is-dragging");
    }
    scroller.scrollLeft = startLeft - dx;
    var now = performance.now();
    vel = ((e.clientX - lastX) / scale()) / Math.max(1, now - lastT);
    lastX = e.clientX;
    lastT = now;
  });

  function release() {
    if (!down) return;
    down = false;
    scroller.classList.remove("is-dragging");
    // momentum
    var v = vel * 16;
    (function glide() {
      if (Math.abs(v) < 0.4) return;
      scroller.scrollLeft -= v;
      v *= 0.94;
      raf = requestAnimationFrame(glide);
    })();
  }
  scroller.addEventListener("pointerup", release);
  scroller.addEventListener("pointercancel", release);

  scroller.addEventListener("click", function (e) {
    if (moved) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* keyboard support */
  scroller.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { scroller.scrollBy({ left: 704, behavior: "smooth" }); e.preventDefault(); }
    if (e.key === "ArrowLeft") { scroller.scrollBy({ left: -704, behavior: "smooth" }); e.preventDefault(); }
  });
})();
