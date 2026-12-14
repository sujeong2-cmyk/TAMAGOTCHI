/* Shared behaviour: design scaling, header, scroll reveal */
(function () {
  "use strict";

  var DESIGN_WIDTH = 1512;
  var DESIGN_MIN_HEIGHT = 780;
  var MOBILE_WIDTH = 393, MOBILE_HEIGHT = 852; // shorter windows scale by height instead, so nothing is cut off
  // phones and portrait tablets use the mobile layout (mobile.css) at 1:1 — keep in step with mobile.css
  var MOBILE_MQ = window.matchMedia("(max-width: 767px), (max-width: 1024px) and (orientation: portrait)");
  var root = document.documentElement;

  function updateScale() {
    var w = root.clientWidth || window.innerWidth;
    var h = window.innerHeight || root.clientHeight;
    var mobile = MOBILE_MQ.matches;
    // mobile is drawn at iPhone 15 Pro size (393 × 852): other phones scale from its width,
    // tablets also fit its height. Desktop scales from 1512 wide (or 780 high on short windows).
    var z = !mobile ? Math.min(w / DESIGN_WIDTH, h / DESIGN_MIN_HEIGHT)
      : w <= 767 ? w / MOBILE_WIDTH
      : Math.min(w / MOBILE_WIDTH, h / MOBILE_HEIGHT);
    // when scaled by height the 1512 layout is narrower than the window: centre it, backgrounds run to the edges
    var side = mobile ? 0 : Math.max(0, (w / z - DESIGN_WIDTH) / 2);
    root.style.setProperty("--z", String(z));
    root.style.setProperty("--side", side.toFixed(2) + "px");
    window.__designScale = z;
  }
  updateScale();
  window.addEventListener("resize", updateScale);

  /* ---- Header (shared on every sub page) ---- */
  var NAV = [
    { id: "about", href: "about.html", label: "다마고치 알아보기" },
    { id: "guide", href: "guide.html", label: "플레이 가이드" },
    { id: "test", href: "test.html", label: "나와 맞는 다마고치" },
    { id: "evolution", href: "evolution.html", label: "다마고치의 진화" }
  ];

  function renderHeader() {
    var slot = document.querySelector("[data-site-header]");
    if (!slot) return;
    var current = document.body.getAttribute("data-page");
    var links = NAV.map(function (item) {
      var cur = item.id === current ? ' aria-current="page"' : "";
      return '<a href="' + item.href + '"' + cur + ">" + item.label + "</a>";
    }).join("");
    slot.outerHTML =
      '<header class="site-header">' +
      '<div class="site-header__bar">' +
      '<img src="assets/img/header-bg.png" alt="" />' +
      '<div class="site-header__inner">' +
      '<a class="site-logo" href="index.html" aria-label="Tamagotchi 홈으로"><span></span></a>' +
      '<nav class="site-nav" id="site-nav" aria-label="주요 메뉴">' + links + "</nav>" +
      "</div></div>" +
      '<img class="site-header__union" src="assets/img/header-union.svg" alt="" />' +
      "</header>" +
      /* 모바일용Header (729:459511) / 모바일용Header2 + 모바일메뉴화면 (729:459301) */
      '<header class="m-header">' +
      '<img class="m-header__bg" src="assets/img/m-header-bg.png" alt="" />' +
      '<div class="m-header__row">' +
      '<a class="m-logo" href="index.html" aria-label="Tamagotchi 홈으로"><span></span></a>' +
      '<button type="button" class="m-menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="m-menu">' +
      '<img class="m-menu-btn__open" src="assets/img/m-menu.svg" alt="" />' +
      '<img class="m-menu-btn__close" src="assets/img/m-close.svg" alt="" /></button>' +
      "</div>" +
      '<img class="m-header__union" src="assets/img/m-union.svg" alt="" />' +
      "</header>" +
      '<nav class="m-menu" id="m-menu" aria-label="주요 메뉴">' + links + "</nav>";
  }
  renderHeader();

  var menuBtn = document.querySelector(".m-menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
  }

  /* ---- Scroll reveal ---- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReveal);
  } else {
    initReveal();
  }
})();
