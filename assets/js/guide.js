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
    var stageEl = device.closest(".guide-device__stage");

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
      stageEl.classList.add("has-active");   // hides the hint under the part name
    };

    var hide = function () {
      lens.classList.remove("is-visible");
      label.classList.remove("is-visible");
      device.classList.remove("is-active");
      stageEl.classList.remove("has-active");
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
    device.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") hide(); });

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

    /* phones (no cursor): scrolling zooms the device into each part in turn, the view gliding from one to the next */
    var section = document.querySelector("[data-device-section]");
    var view = document.querySelector("[data-device-view]");
    var mq = window.matchMedia("(max-width: 767px), (max-width: 1024px) and (orientation: portrait)");
    var spots = Array.prototype.slice.call(device.querySelectorAll(".device__hotspot"));
    var partSteps = document.createElement("div");
    partSteps.className = "part-steps";
    partSteps.setAttribute("aria-hidden", "true");
    spots.forEach(function () { partSteps.appendChild(document.createElement("i")); });
    var hintEl = document.querySelector(".guide-device__hint");
    var labelHome = label.parentNode, labelNext = label.nextSibling;
    var ss = function (t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    // where the camera looks for each part (share of the device box); the A/B/C points sit on the buttons themselves
    var FOCUS = [null, null, [0.273, 0.87], [0.438, 0.904], [0.608, 0.87]];
    var center = function (el) {
      var j = spots.indexOf(el);
      if (FOCUS[j]) return { x: FOCUS[j][0] * device.offsetWidth, y: FOCUS[j][1] * device.offsetHeight };
      return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
    };
    var ZOOM_IN = 1.8, ZOOM_BTN = 4.2, START = 0.08;
    var lastPart = -2, mobileOn = false;
    var onScroll = function () {
      if (!mq.matches || !section || !view) {
        if (mobileOn) {                         // back to the desktop layout
          device.style.transform = "";
          labelHome.insertBefore(label, labelNext);
          if (partSteps.parentNode) partSteps.parentNode.removeChild(partSteps);
          mobileOn = false; lastPart = -2; hide();
        }
        return;
      }
      if (!mobileOn) {
        view.parentNode.insertBefore(label, view.nextSibling);
        label.parentNode.insertBefore(partSteps, label.nextSibling);
        mobileOn = true;
      }
      var r = section.getBoundingClientRect();
      var span = r.height - window.innerHeight;   // both in screen px (the page may be zoomed)
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
      var n = spots.length;
      var c = { x: device.offsetWidth / 2, y: device.offsetHeight / 2 };
      var f = c, zoom = 1, part = -1;
      if (p >= START) {
        var seg = Math.min(n - 0.0001, (p - START) / (1 - START) * n);
        var i = Math.floor(seg), t = seg - i;
        var k = ss(t / 0.45);                    // glide to the part, then stay on it
        var to = center(spots[i]);
        var from = i > 0 ? center(spots[i - 1]) : c;
        f = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
        // first part: zoom in from the whole device; later parts: pull back a little while moving
        // A·B·C buttons sit close together, so they get a closer look
        var zTo = i >= 2 ? ZOOM_BTN : ZOOM_IN;
        var zFrom = i === 0 ? 1 : (i - 1 >= 2 ? ZOOM_BTN : ZOOM_IN);
        zoom = zFrom + (zTo - zFrom) * k - (i === 0 ? 0 : 0.45 * Math.sin(Math.PI * k));
        part = k > 0.5 ? i : i - 1;
      }
      device.style.transform = "translate(" + ((c.x - f.x) * zoom).toFixed(2) + "px," + ((c.y - f.y) * zoom).toFixed(2) + "px) scale(" + zoom.toFixed(4) + ")";
      if (part !== lastPart) {
        if (part >= 0) {
          label.textContent = spots[part].getAttribute("data-label");
          label.classList.add("is-visible");
        } else {
          label.classList.remove("is-visible");
        }
        lastPart = part;
        if (hintEl) hintEl.classList.toggle("is-hidden", part >= 0);
        Array.prototype.forEach.call(partSteps.children, function (d, j) { d.classList.toggle("is-on", j === part); });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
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
    var index = 0, underTimer = 0;
    // every caption is its own element and only shown/hidden — rewriting the text made iOS Safari
    // leave the old line painted on top of the new one
    cap.innerHTML = CAPTIONS.map(function (t) { return '<span class="input-steps__cap">' + t + "</span>"; }).join("");
    var caps = cap.querySelectorAll(".input-steps__cap");
    var mqCap = window.matchMedia("(max-width: 767px), (max-width: 1024px) and (orientation: portrait)");

    var go = function (to) {
      if (to < 0 || to >= imgs.length) return;
      // the new screen fades in on top of the old one, which stays fully shown underneath
      // (no dip to the background halfway)
      var first = index === to;
      imgs.forEach(function (img, i) {
        img.classList.toggle("is-under", !first && i === index && i !== to);
        img.classList.toggle("is-active", i === to);
      });
      clearTimeout(underTimer);
      underTimer = setTimeout(function () {
        imgs.forEach(function (img) { img.classList.remove("is-under"); });
      }, 320);
      index = to;
      var apply = function () {
        caps.forEach(function (c, i) { c.classList.toggle("is-active", i === index); c.setAttribute("aria-hidden", i === index ? "false" : "true"); });
        cap.style.opacity = "1";
      };
      if (first || mqCap.matches) { apply(); } else { cap.style.opacity = "0"; setTimeout(apply, 150); }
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
      text: "잠든 다마고치가 편히 쉴 수 있도록 불을 꺼준다. 잠자는 시간을 놓치거나 불을 켜둔 채 두지 않도록 생활 리듬을 살핀다." },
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
          '<div class="tama-card__face tama-card__back"><div class="tama-card__back__content"><h3>' + c.title + "</h3><p>" + c.text + "</p></div></div>" +
          "</div>";
        group.appendChild(card);
      });
      track.appendChild(group);
    });

    /* flow + manual left/right movement */
    var marquee = track.closest(".system-marquee");
    // the flow can be drawn scaled (50% on phones): convert screen pixels to track pixels
    var factor = function () { return (track.getBoundingClientRect().width / 5692) || 1; };
    var downCard = null;
    var LOOP = 2846;                 // one full set of cards (from the Figma motion: -2846px)
    var SPEED = LOOP / 79.056;       // px per second (79.056s per loop)
    var offset = 0, hovering = false, dragging = false, moved = false;
    var startX = 0, startOffset = 0, velocity = 0, lastX = 0, lastT = 0;
    var nudge = 0;                   // remaining distance for arrow-button moves
    var prevT = performance.now();

    var wrap = function (v) { v %= LOOP; return v > 0 ? v - LOOP : v; };

    var frame = function (t) {
      var dt = Math.min(0.05, (t - prevT) / 1000);
      prevT = t;
      if (!dragging) {
        if (Math.abs(velocity) > 0.5) {         // fling after a drag
          offset += velocity * dt;
          velocity *= Math.pow(0.04, dt);
        } else if (Math.abs(nudge) > 0.5) {     // arrow buttons
          var step = nudge * Math.min(1, dt * 8);
          offset += step;
          nudge -= step;
        } else if (!hovering) {
          offset -= SPEED * dt;
        }
      }
      offset = wrap(offset);
      track.style.transform = "translateX(" + offset.toFixed(2) + "px)";
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    marquee.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hovering = true; });
    marquee.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hovering = false; });
    // keyboard focus pauses the flow; a tap's focus doesn't (phones pause only while a card is flipped)
    var phone = window.matchMedia("(max-width: 767px), (max-width: 1024px) and (orientation: portrait)");
    marquee.addEventListener("focusin", function () { if (!phone.matches) hovering = true; });
    marquee.addEventListener("focusout", function () { if (!phone.matches) hovering = false; });

    marquee.addEventListener("pointerdown", function (e) {
      dragging = true; moved = false;
      downCard = e.target.closest ? e.target.closest(".tama-card") : null;
      startX = lastX = e.clientX; startOffset = offset;
      lastT = performance.now(); velocity = 0; nudge = 0;
      marquee.setPointerCapture(e.pointerId);
    });
    marquee.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = (e.clientX - startX) / factor();
      if (Math.abs(dx) > 4) { moved = true; marquee.classList.add("is-dragging"); }
      offset = startOffset + dx;
      var now = performance.now();
      velocity = ((e.clientX - lastX) / factor()) / Math.max(0.001, (now - lastT) / 1000);
      lastX = e.clientX; lastT = now;
    });
    var endDrag = function (e) {
      if (!dragging) return;
      dragging = false;
      // a tap (no drag) on a card flips it — phones have no hover
      if (!moved && e && e.type === "pointerup" && downCard && e.pointerType !== "mouse") {
        var flip = !downCard.classList.contains("is-flipped");
        track.querySelectorAll(".tama-card.is-flipped").forEach(function (c) { c.classList.remove("is-flipped"); });
        if (flip) downCard.classList.add("is-flipped");
        hovering = !!track.querySelector(".tama-card.is-flipped");
      }
      marquee.classList.remove("is-dragging");
      if (performance.now() - lastT > 80) velocity = 0;
    };
    marquee.addEventListener("pointerup", endDrag);
    marquee.addEventListener("pointercancel", endDrag);

    // trackpad / shift+wheel sideways scrolling
    marquee.addEventListener("wheel", function (e) {
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      offset -= dx / factor();
      velocity = 0; nudge = 0;
    }, { passive: false });

    document.querySelectorAll("[data-system-dir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        velocity = 0;
        nudge += -358 * Number(btn.getAttribute("data-system-dir"));
      });
    });
  }
})();
