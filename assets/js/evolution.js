/* 다마고치의 진화
   스크롤하면 카메라가 선을 따라 1 → 10 순서로 이동하고, 각 다마고치에 다가가면 클로즈업된 뒤
   그 기기가 그대로 상세페이지 이미지로 이어진다. 계속 스크롤하면 다시 지도로 빠져나와 다음 연도로 간다. */
(function () {
  "use strict";

  // always start from the top.
  // Safari brings the old position back after loading, and scroll snapping "re-snaps" to the device
  // it was last stopped on — so snapping stays off and any scroll that isn't the visitor's own is
  // sent back to the top until they touch, scroll or press a key.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var html = document.documentElement;
  var userMoved = false;
  var toTop = function () {
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = "";
  };
  var hold = function () {
    userMoved = false;
    html.style.scrollSnapType = "none";
    toTop();
  };
  var release = function () {
    if (userMoved) return;
    userMoved = true;
    html.style.scrollSnapType = "";
  };
  ["touchstart", "wheel", "keydown", "pointerdown"].forEach(function (ev) {
    window.addEventListener(ev, release, { passive: true });
  });
  window.addEventListener("scroll", function () {
    if (!userMoved && window.scrollY !== 0) toTop();
  }, { passive: true });
  hold();
  window.addEventListener("load", function () { if (!userMoved) hold(); });
  window.addEventListener("pageshow", hold);
  window.addEventListener("pagehide", function () { html.style.scrollSnapType = "none"; window.scrollTo(0, 0); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { html.style.scrollSnapType = "none"; window.scrollTo(0, 0); }
  });

  var ITEMS = [
    { year: "1996", name: "Original Tamagotchi", x: 847.076, y: 255.217, w: 194.412, h: 221.63, iw: 377.5, ih: 430, go: 125, gi: 89,
      desc: ["달걀형 본체, 흑백 LCD, 세 개의 버튼으로 구성됨.", "먹이 주기, 청소, 건강 관리 등 일상적인 돌봄 행동을 \n중심으로 설계됨.", "휴대용 기기 안에 가상 생명체를 키우는 경험을 구현함."] },
    { year: "1997", name: "Osu/Mesu Tamagotchi", x: 310, y: 521, w: 197.349, h: 224.978,
      desc: ["수컷과 암컷을 구분한 기기 시리즈.", "기기 간 연결을 통해 짝짓기와 세대 계승을 구현.", "혼자 돌보는 플레이에 다른 기기와의 상호작용을 추가."] },
    { year: "2004", name: "Tamagotchi Connection", x: 991.293, y: 704.566, w: 197.349, h: 224.978,
      desc: ["적외선 통신 기능을 도입함.", "다른 기기의 다마고치와 교류하는 플레이를 제공.", "기존의 달걀형 외형 유지."] },
    { year: "2008", name: "Tamagotchi Plus Color", x: 528.281, y: 955.854, w: 197.349, h: 224.978,
      desc: ["컬러 LCD 탑재.", "캐릭터, 계절, 시간대 등을 컬러로 표현 가능.", "화면의 시각적 정보량과 표현 범위가 확대됨."] },
    { year: "2009", name: "Tamagotchi iD", x: 256.546, y: 1269.289, w: 197.349, h: 224.978,
      desc: ["컬러 화면 기반으로 캐릭터 육성 경험을 발전시킴.", "추가 콘텐츠를 활용하는 방식 도입.", "기기 자체의 기능뿐 아니라 콘텐츠를 통한 \n플레이 확장에 초점을 맞춤."] },
    { year: "2016", name: "Tamagotchi m!x", x: 806.088, y: 1293.578, w: 197.349, h: 224.978,
      desc: ["부모 캐릭터의 특징을 다음 세대에 전달하는 \n유전 시스템을 도입함.", "부모 조합에 따라 자녀 캐릭터의 외형이 달라질 수 있음.", "성장 결과에 새로운 조합과 예측 불가능성을 추가함."] },
    { year: "2021", name: "Tamagotchi Pix", x: 921.461, y: 1619.963, w: 197.349, h: 224.978,
      desc: ["카메라를 활용한 상호작용.", "터치 방식의 입력을 활용.", "주변 환경과 사용자의 행동을 플레이에 연결."] },
    { year: "2021", name: "Tamagotchi Smart", x: 482.738, y: 1647.288, w: 197.349, h: 224.978,
      desc: ["손목에 착용할 수 있는 시계형 디자인.", "터치스크린 기반 조작.", "별도 장식품같던 기기에서 몸에 착용하는 기기로 \n사용 방식이 변화함."] },
    { year: "2023", name: "Tamagotchi Uni", x: 338.521, y: 1976.71, w: 197.349, h: 224.978,
      desc: ["Wi-Fi 기능을 탑재.", "Tamaverse를 통해 네트워크 기반 콘텐츠와 \n상호작용을 제공.", "전 세계에 동일 기종을 동시 출시한 첫 시리즈."] },
    { year: "2025", name: "Tamagotchi Paradise", chip: "물리 조작과 가상 세계의 결합", x: 718.04, y: 2060.204, w: 223.005, h: 224.978, iw: 441, ih: 445, go: 92, gi: 58,
      desc: ["줌 다이얼을 새롭게 도입.", "세포 수준부터 우주 규모까지 네 단계로 돌봄 관점을 \n전환할 수 있음.", "필드와 캐릭터의 다양성을 강조함."] }
  ];

  var N = ITEMS.length;
  var MAP_W = 1512, MAP_H = 2705;
  var PATH_LEFT = 219.24, PATH_TOP = 335.675;
  var ZOOM = 1.85;          // close-up scale when arriving at a device
  var INTRO = 0.2;          // screens of scroll before the first device
  var SEG = 1.7;            // screens of scroll per device
  var OUTRO = 0.5;
  // phases inside one device segment (0 → 1)
  var A_END = 0.42, M_END = 0.58, H_END = 0.84;
  var HOLD = 0.71;          // snap point (middle of the detail hold)

  var evo = document.querySelector("[data-evo]");
  var stage = document.querySelector("[data-stage]");
  var camera = document.querySelector("[data-camera]");
  var trail = document.querySelector("[data-trail]");
  var list = document.querySelector("[data-devices]");
  var detail = document.querySelector("[data-detail]");
  var morph = document.querySelector("[data-morph]");
  var hint = document.querySelector("[data-hint]");
  var mhead = document.querySelector("[data-mhead]");
  var snaps = document.querySelector("[data-snaps]");
  var tlList = document.querySelector("[data-timeline-list]");
  var tlFill = document.querySelector("[data-timeline-fill]");
  var topBtn = document.querySelector("[data-top]");
  if (!evo || !camera || !detail) return;

  function z() { return window.__designScale || 1; }
  function VW() { return stage.offsetWidth || MAP_W; }             // stage width in layout px (1512 on desktop)
  function BASE() { return VW() / MAP_W; }                         // map fills the width (1 at 1512)
  function ZOOM_AT() { return VW() >= 1000 ? ZOOM : Math.max(BASE() * ZOOM, (VW() * 0.55) / 200); }
  // height of the fixed stage (full screen on desktop, screen minus the header on mobile)
  function VH() { return (stage && stage.offsetHeight) || window.innerHeight / z(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ---------- devices ---------- */
  var nodes = ITEMS.map(function (it, i) {
    var li = document.createElement("li");
    li.className = "evo-device";
    li.style.left = it.x + "px";
    li.style.top = it.y + "px";
    li.style.setProperty("--w", it.w + "px");
    li.style.setProperty("--h", it.h + "px");
    li.innerHTML =
      '<button type="button" class="evo-device__btn" aria-label="' + it.year + " " + it.name + ' 보기">' +
      '<img src="assets/img/evo-' + (i + 1) + '.png" alt="" /></button>';
    li.querySelector("button").addEventListener("click", function () { jumpTo(i); });
    list.appendChild(li);
    return li;
  });
  var centers = ITEMS.map(function (it) { return { x: it.x + it.w / 2, y: it.y + it.h / 2 }; });

  /* ---------- path: where along the line each device sits ---------- */
  var total = trail.getTotalLength();
  var SAMPLES = 1200;
  var pts = [];
  for (var s = 0; s <= SAMPLES; s++) {
    var p = trail.getPointAtLength((total * s) / SAMPLES);
    pts.push({ x: p.x + PATH_LEFT, y: p.y + PATH_TOP });
  }
  var stops = centers.map(function (c) {
    var best = 0, bestD = Infinity;
    pts.forEach(function (pt, k) {
      var d = (pt.x - c.x) * (pt.x - c.x) + (pt.y - c.y) * (pt.y - c.y);
      if (d < bestD) { bestD = d; best = k; }
    });
    return best;
  });
  stops[0] = 0;

  function onPath(i, a) {
    // camera focus while travelling from device i-1 to device i, following the line
    var to = centers[i];
    if (i === 0) {
      var start = { x: MAP_W / 2, y: VH() / (2 * BASE()) };
      var e = easeInOut(a);
      return { x: lerp(start.x, to.x, e), y: lerp(start.y, to.y, e) };
    }
    var from = centers[i - 1];
    var k = Math.round(lerp(stops[i - 1], stops[i], easeInOut(a)));
    var pt = pts[clamp(k, 0, SAMPLES)];
    if (a < 0.2) { var b = smooth(a / 0.2); return { x: lerp(from.x, pt.x, b), y: lerp(from.y, pt.y, b) }; }
    if (a > 0.8) { var c = smooth((a - 0.8) / 0.2); return { x: lerp(pt.x, to.x, c), y: lerp(pt.y, to.y, c) }; }
    return pt;
  }

  /* ---------- layout: scroll length + snap points ---------- */
  function layout() {
    var vh = VH();
    var range = vh * (INTRO + N * SEG + OUTRO);
    evo.style.height = range + vh + "px";
    snaps.innerHTML = "";
    var marks = [0];
    for (var i = 0; i < N; i++) marks.push((INTRO + (i + HOLD) * SEG) * vh);
    marks.push(range);
    marks.forEach(function (y) {
      var m = document.createElement("span");
      m.style.top = y + "px";
      snaps.appendChild(m);
    });
  }
  layout();
  window.addEventListener("resize", layout);

  // smooth scroll with snap points switched off, otherwise iOS Safari stops at the nearest snap point
  var snapTimer = 0;
  function smoothTo(y) {
    var html = document.documentElement;
    html.style.scrollSnapType = "none";
    clearTimeout(snapTimer);
    var restore = function () { html.style.scrollSnapType = ""; window.removeEventListener("scrollend", restore); };
    window.addEventListener("scrollend", restore);
    snapTimer = setTimeout(restore, 2500);
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  function jumpTo(i) {
    smoothTo((INTRO + (i + HOLD) * SEG) * VH() * z());
  }

  /* ---------- timeline ---------- */
  var tlItems = ITEMS.map(function (it, i) {
    var li = document.createElement("li");
    li.className = "evo-timeline__item";
    li.style.left = (i / (N - 1)) * 100 + "%";
    li.innerHTML = '<button type="button" aria-label="' + it.year + " " + it.name + '">' + it.year + "</button>";
    li.querySelector("button").addEventListener("click", function () { jumpTo(i); });
    tlList.appendChild(li);
    return li;
  });

  /* ---------- detail content + year roll ---------- */
  var nameEl = detail.querySelector("[data-detail-name]");
  var descEl = detail.querySelector("[data-detail-desc]");
  var prefixEl = detail.querySelector("[data-year-prefix]");
  var rollEl = detail.querySelector("[data-year-roll]");
  var slot = detail.querySelector("[data-img-slot]");
  var shown = -1;

  function showDetail(i) {
    var it = ITEMS[i];
    var prev = shown;
    shown = i;
    nameEl.textContent = it.name;
    descEl.innerHTML = "<ul>" + it.desc.map(function (l) { return "<li>" + l.replace(/\n/g, "<br />") + "</li>"; }).join("") + "</ul>";
    detail.style.setProperty("--gap-outer", (it.go || 118) + "px");
    detail.style.setProperty("--gap-inner", (it.gi || 83) + "px");
    slot.style.setProperty("--iw", (it.iw || 390) + "px");
    slot.style.setProperty("--ih", (it.ih || 445) + "px");
    morph.src = "assets/img/evo-" + (i + 1) + ".png";
    morph.alt = it.name;
    prefixEl.textContent = it.year.slice(0, 2);   // 19 / 20 stays put

    var now = it.year.slice(2);
    var before = prev >= 0 ? ITEMS[prev].year.slice(2) : null;
    rollEl.innerHTML = "";
    var strip = document.createElement("span");
    strip.className = "evo-year__strip";
    rollEl.appendChild(strip);
    if (before === null || before === now) {
      strip.innerHTML = "<span>" + now + "</span>";
      if (before === null) {
        strip.animate([{ transform: "translateY(" + (rollEl.offsetHeight || 255) + "px)" }, { transform: "translateY(0)" }],
          { duration: 650, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      }
      return;
    }
    // only the previous two digits scroll away and the new ones follow (forward = upward)
    var forward = i > prev;
    var rh = rollEl.offsetHeight || 255;
    strip.innerHTML = forward
      ? "<span>" + before + "</span><span>" + now + "</span>"
      : "<span>" + now + "</span><span>" + before + "</span>";
    strip.animate(
      forward
        ? [{ transform: "translateY(0)" }, { transform: "translateY(" + -rh + "px)" }]
        : [{ transform: "translateY(" + -rh + "px)" }, { transform: "translateY(0)" }],
      { duration: 650, delay: 120, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "both" }
    );
  }

  /* ---------- per-frame render from scroll position ---------- */
  var lastKey = "";

  function render() {
    var vh = VH(), vw = VW(), base = BASE(), zoomAt = ZOOM_AT();
    var u = (window.scrollY / z()) / vh;   // screens scrolled
    var i, t, seg = -1, focus, scale = base, show = 0, morphK = 0, current = -1, fill = 0;

    if (u < INTRO) {
      i = -1;
      focus = { x: MAP_W / 2, y: vh / (2 * base) };
    } else {
      seg = (u - INTRO) / SEG;
      i = Math.min(N - 1, Math.floor(seg));
      t = seg - i;
      if (seg >= N) t = 1 + (seg - N); // outro
      var a = clamp(t / A_END, 0, 1);
      var m = smooth((t - A_END) / (M_END - A_END));
      var e = smooth((t - H_END) / (1 - H_END));
      focus = t < A_END ? onPath(i, a) : centers[i];
      // the first device is already on screen, so its close-up starts right away
      var zoomIn = i === 0 ? smooth(a) : smooth((a - 0.5) / 0.5);
      scale = t < A_END ? lerp(base, zoomAt, zoomIn) : lerp(zoomAt, base, e);
      show = m * (1 - e);
      morphK = show;
      current = a > 0.5 ? i : i - 1;
      fill = clamp((i - 1 + easeInOut(a)) / (N - 1), 0, 1);
      if (i === 0) fill = 0;
      if (seg >= N) { show = 0; morphK = 0; }
    }

    // camera, kept inside the map
    var halfW = vw / (2 * scale), halfH = vh / (2 * scale);
    var fx = halfW * 2 >= MAP_W ? MAP_W / 2 : clamp(focus.x, halfW, MAP_W - halfW);
    var fy = clamp(focus.y, halfH, MAP_H - halfH);
    var tx = vw / 2 - fx * scale, ty = vh / 2 - fy * scale;
    // phones: the page heading sits above the map and fades out as the first close-up starts
    if (mhead && mhead.offsetParent) {
      var headK = 1 - clamp((u - INTRO) / (0.35 * SEG), 0, 1);
      ty += (mhead.offsetTop + mhead.offsetHeight + 8) * smooth(headK);
      mhead.style.opacity = headK.toFixed(3);
    }
    camera.style.transform = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px) scale(" + scale.toFixed(4) + ")";

    // detail page
    if (show > 0.001 && i !== shown) showDetail(i);
    detail.style.opacity = show.toFixed(3);
    detail.classList.toggle("is-visible", show > 0.001);
    detail.style.pointerEvents = show > 0.9 ? "auto" : "none";

    // morph image: device on the map → image in the detail page
    if (morphK > 0.001 && i >= 0) {
      var it = ITEMS[i];
      var sr = stage.getBoundingClientRect();
      var r = slot.getBoundingClientRect();
      var k = z();
      var tgt = { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k };
      var src = { x: tx + it.x * scale, y: ty + it.y * scale, w: it.w * scale, h: it.h * scale };
      var q = easeInOut(morphK);
      var cx = lerp(src.x, tgt.x, q), cy = lerp(src.y, tgt.y, q), cw = lerp(src.w, tgt.w, q);
      morph.style.width = tgt.w + "px";
      morph.style.height = tgt.h + "px";
      morph.style.transform = "translate(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px) scale(" + (cw / tgt.w).toFixed(4) + ")";
      morph.style.visibility = "visible";
    } else {
      morph.style.visibility = "hidden";
    }

    // classes (only touched when something changed)
    var key = [i, current, morphK > 0.001, show > 0.5].join("|");
    if (key !== lastKey) {
      lastKey = key;
      nodes.forEach(function (n, j) {
        n.classList.toggle("is-morphing", morphK > 0.001 && j === i);
      });
      var seenUpTo = i < 0 ? -1 : (t >= M_END ? i : i - 1);
      var focusIdx = show > 0.5 ? i : current;
      tlItems.forEach(function (li, j) {
        li.classList.toggle("is-seen", j <= seenUpTo && j !== focusIdx);
        li.classList.toggle("is-current", j === focusIdx);
        li.classList.toggle("is-next", j === focusIdx + 1 || (focusIdx < 0 && j === 0));
        var b = li.querySelector("button");
        if (j === focusIdx) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    }
    tlFill.style.setProperty("--p", fill.toFixed(4));
    topBtn.classList.toggle("is-shown", seg >= N - 1 + H_END + 0.05);

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  topBtn.addEventListener("click", function () {
    if (!window.matchMedia("(max-width: 767px), (max-width: 1024px) and (orientation: portrait)").matches) { smoothTo(0); return; }
    // phones: jump straight to the top (no smooth scroll, no snap, momentum stopped)
    var html = document.documentElement;
    html.style.scrollSnapType = "none";
    html.style.scrollBehavior = "auto";
    html.style.overflow = "hidden";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    window.scrollTo(0, 0);
    render();
    requestAnimationFrame(function () {
      window.scrollTo(0, 0);
      html.style.overflow = "";
      html.style.scrollBehavior = "";
      html.style.scrollSnapType = "";
      render();
    });
  });

  // keyboard: arrows move between devices
  document.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var u = (window.scrollY / z()) / VH();
    var seg = (u - INTRO) / SEG - HOLD;
    var target = e.key === "ArrowDown" ? Math.floor(seg + 1.001) : Math.ceil(seg - 1.001);
    target = clamp(target, 0, N - 1);
    e.preventDefault();
    jumpTo(target);
  });
})();
