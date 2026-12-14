/* 다마고치의 진화: 스크롤에 따라 선이 그려지고, 다마고치가 나타나면 상세페이지(1~10)를 순서대로 보여준 뒤 다시 지도로 돌아온다. */
(function () {
  "use strict";

  var ITEMS = [
    { year: "1996", name: "Original Tamagotchi", x: 847.076, y: 255.217, w: 194.412, h: 221.63, iw: 377.5, ih: 430,
      desc: ["달걀형 본체, 흑백 LCD, 세 개의 버튼으로 구성됨.", "먹이 주기, 청소, 건강 관리 등 일상적인 돌봄 행동을 중심으로 설계됨.", "휴대용 기기 안에 가상 생명체를 키우는 경험을 구현함."] },
    { year: "1997", name: "Osu/Mesu Tamagotchi", x: 310, y: 521, w: 197.349, h: 224.978,
      desc: ["수컷과 암컷을 구분한 기기 시리즈.", "기기 간 연결을 통해 짝짓기와 세대 계승을 구현.", "혼자 돌보는 플레이에 다른 기기와의 상호작용을 추가."] },
    { year: "2004", name: "Tamagotchi Connection", x: 991.293, y: 704.566, w: 197.349, h: 224.978,
      desc: ["적외선 통신 기능을 도입함.", "다른 기기의 다마고치와 교류하는 플레이를 제공.", "기존의 달걀형 외형 유지."] },
    { year: "2008", name: "Tamagotchi Plus Color", x: 528.281, y: 955.854, w: 197.349, h: 224.978,
      desc: ["컬러 LCD 탑재.", "캐릭터, 계절, 시간대 등을 컬러로 표현 가능.", "화면의 시각적 정보량과 표현 범위가 확대됨."] },
    { year: "2009", name: "Tamagotchi iD", x: 256.546, y: 1269.289, w: 197.349, h: 224.978,
      desc: ["컬러 화면 기반으로 캐릭터 육성 경험을 발전시킴.", "추가 콘텐츠를 활용하는 방식 도입.", "기기 자체의 기능뿐 아니라 콘텐츠를 통한 플레이 확장에 초점을 맞춤."] },
    { year: "2016", name: "Tamagotchi m!x", x: 806.088, y: 1293.578, w: 197.349, h: 224.978,
      desc: ["부모 캐릭터의 특징을 다음 세대에 전달하는 유전 시스템을 도입함.", "부모 조합에 따라 자녀 캐릭터의 외형이 달라질 수 있음.", "성장 결과에 새로운 조합과 예측 불가능성을 추가함."] },
    { year: "2021", name: "Tamagotchi Pix", x: 921.461, y: 1619.963, w: 197.349, h: 224.978,
      desc: ["카메라를 활용한 상호작용.", "터치 방식의 입력을 활용.", "주변 환경과 사용자의 행동을 플레이에 연결."] },
    { year: "2021", name: "Tamagotchi Smart", x: 482.738, y: 1647.288, w: 197.349, h: 224.978,
      desc: ["손목에 착용할 수 있는 시계형 디자인.", "터치스크린 기반 조작.", "별도 장식품같던 기기에서 몸에 착용하는 기기로 사용 방식이 변화함."] },
    { year: "2023", name: "Tamagotchi Uni", x: 338.521, y: 1976.71, w: 197.349, h: 224.978,
      desc: ["Wi-Fi 기능을 탑재.", "Tamaverse를 통해 네트워크 기반 콘텐츠와 상호작용을 제공.", "전 세계에 동일 기종을 동시 출시한 첫 시리즈."] },
    { year: "2025", name: "Tamagotchi Paradise", chip: "물리 조작과 가상 세계의 결합", x: 718.04, y: 2060.204, w: 223.005, h: 224.978, iw: 441, ih: 445,
      desc: ["줌 다이얼을 새롭게 도입.", "세포 수준부터 우주 규모까지 네 단계로 돌봄 관점을 전환할 수 있음.", "필드와 캐릭터의 다양성을 강조함."] }
  ];

  var PATH_LEFT = 219.24, PATH_TOP = 335.675; // where the trail SVG sits on the 1512px map

  var map = document.querySelector("[data-evo-map]");
  var trail = document.querySelector("[data-trail]");
  var list = document.querySelector("[data-devices]");
  var hint = document.querySelector("[data-hint]");
  var detail = document.querySelector("[data-detail]");
  if (!map || !trail || !list || !detail) return;

  function scale() { return window.__designScale || 1; }

  /* ---------- devices on the map ---------- */
  var nodes = ITEMS.map(function (it, i) {
    var li = document.createElement("li");
    li.className = "evo-device";
    li.style.left = it.x + "px";
    li.style.top = it.y + "px";
    li.style.setProperty("--w", it.w + "px");
    li.style.setProperty("--h", it.h + "px");
    li.innerHTML =
      '<div class="evo-label" aria-hidden="true">' +
      '<span class="evo-label__chip">' + (it.chip || it.name) + "</span>" +
      '<span class="evo-label__year">' + it.year + "</span></div>" +
      '<button type="button" class="evo-device__btn" tabindex="-1" aria-label="' + it.year + " " + it.name + ' 자세히 보기">' +
      '<img src="assets/img/evo-' + (i + 1) + '.png" alt="" /></button>';
    li.querySelector("button").addEventListener("click", function () { openDetail(i, false); });
    list.appendChild(li);
    return li;
  });

  /* ---------- trail sampling ---------- */
  var total = trail.getTotalLength();
  var SAMPLES = 1600;
  var ys = new Float32Array(SAMPLES + 1);
  var pts = [];
  for (var s = 0; s <= SAMPLES; s++) {
    var p = trail.getPointAtLength((total * s) / SAMPLES);
    ys[s] = p.y + PATH_TOP;
    pts.push({ x: p.x + PATH_LEFT, y: p.y + PATH_TOP });
  }

  // length along the trail where each device sits (closest sample to its centre)
  var stops = ITEMS.map(function (it) {
    var cx = it.x + it.w / 2, cy = it.y + it.h / 2, best = 0, bestD = Infinity;
    pts.forEach(function (pt, k) {
      var d = (pt.x - cx) * (pt.x - cx) + (pt.y - cy) * (pt.y - cy);
      if (d < bestD) { bestD = d; best = k; }
    });
    return (total * best) / SAMPLES;
  });
  stops[0] = 0; // the trail starts from the first device

  trail.style.strokeDasharray = total + " " + total;
  trail.style.strokeDashoffset = String(total);

  /* ---------- scroll → trail progress ---------- */
  var drawn = 0;          // currently drawn length
  var visited = 0;        // number of details already shown (in order)
  var scrolled = false;
  var locked = false;

  function lengthForScroll() {
    var z = scale();
    var mapTop = map.getBoundingClientRect().top / z;          // map top relative to viewport (design px)
    var target = -mapTop + (window.innerHeight / z) * 0.62;     // design y that the tip should reach
    var k = 0;
    while (k < SAMPLES && ys[k + 1] <= target) k++;
    return (total * k) / SAMPLES;
  }

  function tick() {
    var want = lengthForScroll();
    // never run past the next device whose detail hasn't been shown yet
    if (visited < ITEMS.length) want = Math.min(want, stops[visited]);
    if (locked || want < drawn) want = drawn; // the trail only grows, never retracts
    drawn += (want - drawn) * 0.12;
    if (Math.abs(want - drawn) < 0.5) drawn = want;
    trail.style.strokeDashoffset = String(Math.max(0, total - drawn));

    var latest = 0;
    nodes.forEach(function (n, i) {
      if (i < visited || (drawn >= stops[i] - 1 && (i > 0 || scrolled))) n.classList.add("is-shown");
      if (n.classList.contains("is-shown")) latest = i;
    });
    nodes.forEach(function (n, i) { n.classList.toggle("is-latest", i === latest); });

    // reached the next device → show its detail page
    if (!locked && visited < ITEMS.length && drawn >= stops[visited] - 1 && (visited > 0 || scrolled)) {
      var idx = visited;
      locked = true;
      nodes[idx].classList.add("is-shown", "is-current");
      setTimeout(function () { openDetail(idx, true); }, 750);
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", function () {
    if (window.scrollY > 20) {
      scrolled = true;
      hint.classList.add("is-hidden");
    }
  }, { passive: true });

  // the first device is visible from the start
  nodes[0].classList.add("is-shown");

  /* ---------- detail overlay ---------- */
  var nameEl = detail.querySelector("[data-detail-name]");
  var descEl = detail.querySelector("[data-detail-desc]");
  var imgEl = detail.querySelector("[data-detail-img]");
  var prefixEl = detail.querySelector("[data-year-prefix]");
  var rollEl = detail.querySelector("[data-year-roll]");
  var yearEl = detail.querySelector(".evo-year");
  var countEl = detail.querySelector("[data-detail-count]");
  var closeBtn = detail.querySelector("[data-detail-close]");
  var closeLabel = detail.querySelector("[data-close-label]");
  var openIndex = -1, fromFlow = false, openedAt = 0;

  function buildRoll(two, prevTwo) {
    // odometer: each digit spins through a strip of numbers and lands on the target
    rollEl.innerHTML = "";
    Array.from(two).forEach(function (d, i) {
      var target = Number(d);
      var start = prevTwo ? Number(prevTwo[i]) : 0;
      var cycles = 2 + i; // the ones digit spins a little longer
      var seq = [];
      for (var n = start; n <= start + cycles * 10 + ((target - start + 10) % 10); n++) seq.push(n % 10);
      var col = document.createElement("span");
      col.className = "evo-digit";
      var strip = document.createElement("span");
      strip.className = "evo-digit__strip";
      strip.innerHTML = seq.map(function (v) { return "<span>" + v + "</span>"; }).join("");
      col.appendChild(strip);
      rollEl.appendChild(col);
      var dist = (seq.length - 1) * 255;
      strip.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(" + -dist + "px)" }],
        { duration: 1500 + i * 350, delay: 250 + i * 120, easing: "cubic-bezier(0.15, 0.6, 0.15, 1)", fill: "both" }
      );
    });
  }

  function openDetail(i, flow) {
    var it = ITEMS[i];
    openIndex = i;
    fromFlow = flow;
    openedAt = performance.now();
    prefixEl.textContent = it.year.slice(0, 2);
    buildRoll(it.year.slice(2), i > 0 ? ITEMS[i - 1].year.slice(2) : null);
    yearEl.setAttribute("aria-label", it.year + "년");
    imgEl.src = "assets/img/evo-" + (i + 1) + ".png";
    imgEl.alt = it.name;
    imgEl.style.width = (it.iw || 390) + "px";
    imgEl.style.height = (it.ih || 445) + "px";
    nameEl.textContent = it.name;
    descEl.innerHTML = it.desc.map(function (l) { return "<p>" + l + "</p>"; }).join("");
    countEl.textContent = i + 1 + " / " + ITEMS.length;
    closeLabel.textContent = flow && i < ITEMS.length - 1 ? "다음 진화 보러가기" : "지도로 돌아가기";

    detail.hidden = false;
    detail.classList.remove("is-open");
    void detail.offsetWidth;
    detail.classList.add("is-open");
    document.body.classList.add("is-locked");
    closeBtn.focus({ preventScroll: true });
  }

  function closeDetail() {
    if (openIndex < 0) return;
    var i = openIndex;
    openIndex = -1;
    detail.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    nodes[i].classList.remove("is-current");
    if (fromFlow) {
      visited = Math.max(visited, i + 1);
      locked = false;
    }
    setTimeout(function () { if (openIndex < 0) detail.hidden = true; }, 450);
    if (closedByKey) nodes[i].querySelector("button").focus({ preventScroll: true });
    closedByKey = false;
  }

  var closedByKey = false;
  closeBtn.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") closedByKey = true;
  });

  closeBtn.addEventListener("click", closeDetail);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closedByKey = true; closeDetail(); }
  });
  // scrolling down inside the detail page also returns to the map
  detail.addEventListener("wheel", function (e) {
    if (e.deltaY > 0 && performance.now() - openedAt > 1600) closeDetail();
  }, { passive: true });
  var touchY = 0;
  detail.addEventListener("touchstart", function (e) { touchY = e.touches[0].clientY; }, { passive: true });
  detail.addEventListener("touchend", function (e) {
    if (touchY - e.changedTouches[0].clientY > 50 && performance.now() - openedAt > 1600) closeDetail();
  });

  // once every detail has been seen, devices become keyboard focusable
  setInterval(function () {
    nodes.forEach(function (n) {
      n.querySelector("button").tabIndex = n.classList.contains("is-shown") ? 0 : -1;
    });
  }, 1000);

  requestAnimationFrame(tick);
})();
