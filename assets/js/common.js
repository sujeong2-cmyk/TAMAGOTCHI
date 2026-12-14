/* Shared behaviour: design scaling, header, scroll reveal */
(function () {
  "use strict";

  var DESIGN_WIDTH = 1512;
  var MOBILE_MAX = 767; // below this the mobile layout (mobile.css) is used at 1:1
  var root = document.documentElement;

  function updateScale() {
    var w = root.clientWidth || window.innerWidth;
    var z = w <= MOBILE_MAX ? 1 : w / DESIGN_WIDTH;
    root.style.setProperty("--z", String(z));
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
      '<button type="button" class="site-menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span></button>' +
      '<nav class="site-nav" id="site-nav" aria-label="주요 메뉴">' + links + "</nav>" +
      "</div></div>" +
      '<img class="site-header__union" src="assets/img/header-union.svg" alt="" />' +
      "</header>";
  }
  renderHeader();

  var menuBtn = document.querySelector(".site-menu-btn");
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
