/* 플레이 가이드: magnifier (from the Figma code layer), input-step carousel, system card flow */
(function () {
  "use strict";

  function scale() { return window.__designScale || 1; }

  /* ---------- 1. 돋보기 인터랙션 ---------- */
  var ZOOM = 1.85;
  var device = document.querySelector("[data-magnifier]");
  if (device) {
    var lens = device.querySelector(".magnifier");
    var label = device.querySelector(".part-label");

    var update = function (clientX, clientY) {
      var b = device.getBoundingClientRect();
      var z = scale();
      var w = b.width / z, h = b.height / z;
      var x = Math.min(Math.max((clientX - b.left) / z, 0), w);
      var y = Math.min(Math.max((clientY - b.top) / z, 0), h);
      lens.style.setProperty("--lens-x", x + "px");
      lens.style.setProperty("--lens-y", y + "px");
      lens.style.setProperty("--zoomed-w", w * ZOOM + "px");
      lens.style.setProperty("--zoomed-h", h * ZOOM + "px");
      lens.style.setProperty("--zoomed-x", "calc(var(--lens-size) / 2 - " + x * ZOOM + "px)");
      lens.style.setProperty("--zoomed-y", "calc(var(--lens-size) / 2 - " + y * ZOOM + "px)");
      lens.classList.add("is-visible");
      device.classList.add("is-active");
    };

    var hide = function () {
      lens.classList.remove("is-visible");
      label.classList.remove("is-visible");
      device.classList.remove("is-active");
    };

    var showHotspot = function (el) {
      var r = el.getBoundingClientRect();
      label.textContent = el.getAttribute("data-label");
      label.classList.add("is-visible");
      update(r.left + r.width / 2, r.top + r.height / 2);
    };

    device.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      update(e.clientX, e.clientY);
    });
    device.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch") return;
      update(e.clientX, e.clientY);
    });
    device.addEventListener("pointerleave", hide);

    device.querySelectorAll(".device__hotspot").forEach(function (spot) {
      spot.addEventListener("pointerenter", function (e) {
        label.textContent = spot.getAttribute("data-label");
        label.classList.add("is-visible");
        if (e.pointerType !== "touch") update(e.clientX, e.clientY);
      });
      spot.addEventListener("pointerleave", function () { label.classList.remove("is-visible"); });
      spot.addEventListener("focus", function () { showHotspot(spot); });
      spot.addEventListener("blur", hide);
      spot.addEventListener("click", function () { showHotspot(spot); });
    });
  }

  /* ---------- 2. 글자 입력 방법 (4단계) ---------- */
  var CAPTIONS = [
    "커서를 움직여서 글자를 입력할 곳을 선택<br />(선택한 곳은 커서가 깜빡입니다)",
    "입력할 글자가 포함된 행을 선택<br />(히라가나 → 가타카나 → 알파벳 → 숫자 → 기호 → 이모티콘 → 종료 순서대로 표시됩니다)",
    "입력할 글자를 선택하고 결정",
    "글자 입력을 마치려면 입력 결정 화면에서 ‘네'를 선택해 결정"
  ];
  var steps = document.querySelector("[data-steps]");
  if (steps) {
    var imgs = steps.querySelectorAll(".input-steps__screen img");
    var cap = steps.querySelector(".input-steps__caption");
    var num = steps.querySelector(".input-steps__num");
    var prev = steps.querySelector('[data-dir="-1"]');
    var next = steps.querySelector('[data-dir="1"]');
    var index = 0;

    var go = function (to) {
      if (to < 0 || to >= imgs.length) return;
      var dir = to > index ? 1 : -1;
      imgs.forEach(function (img, i) {
        if (i === to) {
          img.style.setProperty("--from", 40 * dir + "px");
          img.style.transition = "none";
          img.classList.remove("is-active");
          void img.offsetWidth;
          img.style.transition = "";
          img.classList.add("is-active");
        } else {
          img.style.setProperty("--from", -40 * dir + "px");
          img.classList.remove("is-active");
        }
      });
      index = to;
      cap.innerHTML = CAPTIONS[index];
      num.textContent = String(index + 1);
      prev.disabled = index === 0;
      next.disabled = index === imgs.length - 1;
    };

    prev.addEventListener("click", function () { go(index - 1); });
    next.addEventListener("click", function () { go(index + 1); });
    steps.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    });
    go(0);
  }

  /* ---------- 3. 다마고치 시스템 카드 흐름 ---------- */
  var CARDS = [
    { title: "수면", x: 0, y: 108, img: "78e84d431d90b57a.png", w: 214, h: 232.679,
      text: "잠든 다마고치가 편히 쉴 수 있도록 불을 꺼준다. 잠자는 시간을 놓치거나 불을 켠 채 두지 않도록 생활 리듬을 살핀다." },
    { title: "치료하기", x: 358, y: 49, img: "e150020f9f683e7f.png", w: 128.672, h: 240,
      text: "다마고치가 아프다는 표시를 보이면 치료 메뉴를 이용한다. 상태창에서 건강 상태를 확인하고, 아픈 신호를 오래 방치하지 않도록 살핀다." },
    { title: "상태창", x: 716, y: 175, img: "1e0a667117059517.png", w: 238, h: 238 * 389 / 550,
      text: "상태창에서 배고픔과 기분, 건강 등 다마고치의 현재 상태를 확인한다. 필요한 돌봄을 짐작하기 어려울 때 상태를 먼저 살펴보면 다음 행동을 고르기 쉽다." },
    { title: "놀아주기", x: 1069, y: 78, img: "5f379ad50055d066.png", w: 202, h: 210.417,
      text: "다마고치와 놀며 지루함을 풀어주고 기분을 돌본다. 기기에 따라 간단한 놀이를 하거나 미니게임으로 함께 시간을 보낼 수 있다." },
    { title: "호출", x: 1427, y: 0, img: "8680dfb17f9e0090.png", w: 238, h: 238 * 481 / 550,
      text: "다마고치는 삐삐 소리나 화면 표시로 주의를 준다. 호출을 받으면 상태창을 확인해 배고픔, 기분, 건강 등 어떤 돌봄이 필요한지 살펴본다." },
    { title: "말하기 & 혼내기", x: 1770, y: 175, img: "5cbe4b27ebfb79b0.png", w: 216, h: 216,
      text: "다마고치의 행동을 살피고 필요할 때 훈육한다. 무조건 혼내기보다 배고픔이나 기분처럼 다른 돌봄이 필요한 상황은 아닌지 먼저 확인한다." },
    { title: "먹이주기", x: 2113, y: 49, img: "9e7148e7409c7b42.png", w: 188, h: 208.99,
      text: "배고픔을 확인하고 식사나 간식을 챙겨준다. 무엇을 얼마나 주는지는 기기마다 다를 수 있으므로, 상태를 살피며 알맞게 먹이는 것이 중요하다." },
    { title: "목욕 & 청소", x: 2471, y: 108, img: "51ef7dd8caf2bd22.png", w: 240, h: 199.855,
      text: "화면에 남은 배설물을 치우고 주변을 깨끗하게 관리한다. 일부 기기에서는 목욕이나 세척 기능으로 다마고치의 청결을 돌볼 수 있다." }
  ];

  var track = document.querySelector("[data-system-track]");
  if (track) {
    [75, 2921].forEach(function (left, g) {
      var group = document.createElement("div");
      group.className = "system-group";
      group.style.left = left + "px";
      if (g === 1) group.setAttribute("aria-hidden", "true");
      CARDS.forEach(function (c) {
        var card = document.createElement("article");
        card.className = "tama-card";
        card.style.left = c.x + "px";
        card.style.top = c.y + "px";
        card.tabIndex = g === 1 ? -1 : 0;
        if (g === 0) card.setAttribute("aria-label", c.title + ": " + c.text);
        card.innerHTML =
          '<div class="tama-card__inner">' +
          '<div class="tama-card__face tama-card__front" aria-hidden="true">' +
          '<img src="assets/img/' + c.img + '" alt="" style="width:' + c.w + "px;height:" + c.h + 'px" /></div>' +
          '<div class="tama-card__face tama-card__back"><h3>' + c.title + "</h3><p>" + c.text + "</p></div>" +
          "</div>";
        group.appendChild(card);
      });
      track.appendChild(group);
    });
  }
})();
