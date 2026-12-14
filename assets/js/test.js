/* 나와 맞는 다마고치: 시작 → 문항 1~4 → 결과 계산 → 알 깨기(1~5) → 결과 */
(function () {
  "use strict";

  /* 점수 규칙: 각 선택지에 연결된 캐릭터에게 1점.
     네 문항 합산 후 최고점 캐릭터가 결과. 동점이면 동점인 캐릭터 중 무작위로 하나. */
  var PRIORITY = ["뇨로치", "타라코치", "마메치", "긴지로치", "마스쿠치", "구치파치"];

  var QUESTIONS = [
    {
      title: "기분이 좋을 때 나는?",
      options: [
        { text: "몸짓과 표정으로 크게 표현한다", char: "뇨로치" },
        { text: "주변 사람과 함께 기뻐한다", char: "긴지로치" },
        { text: "차분히 기분을 즐긴다", char: "마메치" },
        { text: "혼자 조용히 즐긴다", char: "마스쿠치" }
      ]
    },
    {
      title: "가장 끌리는 활동은?",
      options: [
        { text: "맛있는 것을 먹고 쉬기", char: "구치파치" },
        { text: "공부나 운동을 꾸준히 하기", char: "마메치" },
        { text: "발명하거나 새로운 것을 시도하기", char: "타라코치" },
        { text: "주변을 관찰하며 궁금한 점 알아보기", char: "마스쿠치" }
      ]
    },
    {
      title: "친구가 속상해 보이면?",
      options: [
        { text: "먼저 다가가 따뜻하게 챙긴다", char: "구치파치" },
        { text: "이야기를 들어 주고 함께 공감한다", char: "긴지로치" },
        { text: "기분이 나아지도록 재미있는 일을 제안한다", char: "타라코치" },
        { text: "지켜보다가 필요할 때 조용히 돕는다", char: "마스쿠치" }
      ]
    },
    {
      title: "나를 가장 잘 설명하는 말은?",
      options: [
        { text: "좋아하는 것 앞에서 솔직하고 열정적이다", char: "뇨로치" },
        { text: "성실하고 목표를 위해 노력한다", char: "마메치" },
        { text: "정이 많고 감수성이 풍부하다", char: "긴지로치" },
        { text: "호기심이 많고 나만의 개성이 있다", char: "마스쿠치" }
      ]
    }
  ];

  var CHARACTERS = [
    { name: "뇨로치", img: "res-nyorochi.svg", w: 304.434, h: 282.374, levels: [5, 4, 2, 3] },
    { name: "타라코치", img: "res-tarakotchi.svg", w: 283.409, h: 262.872, levels: [3, 5, 5, 2] },
    { name: "마메치", img: "res-mametchi.svg", w: 243.155, h: 283.048, levels: [3, 4, 5, 3] },
    { name: "긴지로치", img: "res-ginjirotchi.svg", w: 243.155, h: 283.048, levels: [3, 4, 3, 5] },
    { name: "마스쿠치", img: "res-masukutchi.svg", w: 304.434, h: 282.374, levels: [2, 2, 3, 1] },
    { name: "구치파치", img: "res-kuchipatchi.svg", w: 304.434, h: 282.374, levels: [3, 1, 1, 5] }
  ];

  /* graph widths per level (from 척도표현그래프세트) */
  var LEVEL_WIDTH = { 1: "20%", 2: "40%", 3: "60%", 4: "80%", 5: "98.82%" };

  /* crack pixels per egg stage (계란 깨지는 인터렉션) */
  var BASE = [[228, 290, 20, 11], [208, 279, 20, 11], [196, 268, 12, 11]];
  var CRACKS = {
    1: [],
    2: BASE.concat([[208, 257, 12, 11], [202, 246, 12, 11]]),
    3: BASE.concat([[156, 268, 12, 11], [168, 257, 28, 11], [140, 246, 28, 11], [208, 257, 12, 11], [202, 246, 12, 11],
      [190, 235, 12, 11], [202, 224, 12, 11], [214, 213, 12, 11], [202, 202, 12, 11]]),
    4: BASE.concat([[156, 268, 12, 11], [168, 257, 28, 11], [140, 246, 28, 11], [208, 257, 12, 11], [202, 246, 12, 11],
      [190, 235, 12, 11], [190, 191, 12, 11], [168, 180, 22, 11], [146, 169, 22, 11], [202, 180, 26, 11],
      [213, 169, 26, 11], [202, 224, 12, 11], [214, 213, 12, 11], [202, 202, 12, 11]])
  };

  var PIXEL_CHAR =
    '<svg viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M3 0h1v1H3zM2 1h3v1H2zM1 2h5v1H1zM0 3h1v1H0zM2 3h3v1H2zM6 3h1v1H6zM0 4h7v1H0zM0 5h2v1H0zM5 5h2v1H5zM1 6h5v1H1z"/></svg>';

  var screens = {};
  document.querySelectorAll("[data-screen]").forEach(function (s) {
    screens[s.getAttribute("data-screen")] = s;
  });
  var current = screens.start;

  function show(name) {
    var next = screens[name];
    if (next === current) return;
    current.classList.remove("is-active");
    current.classList.add("is-leaving");
    var prev = current;
    setTimeout(function () { prev.classList.remove("is-leaving"); }, 600);
    next.classList.add("is-active");
    current = next;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- questions ---------- */
  var qIndex = 0;
  var answers = [];
  var qNum = screens.question.querySelector("[data-q-num]");
  var qTitle = screens.question.querySelector("[data-q-title]");
  var choicesEl = screens.question.querySelector("[data-choices]");
  var nextBtn = screens.question.querySelector("[data-action=next]");
  var nextLabel = screens.question.querySelector("[data-next-label]");
  var progress = screens.question.querySelector("[data-progress]");
  var progressLabel = screens.question.querySelector("[data-progress-label]");
  var progressSteps = progress.querySelectorAll("li");

  function renderQuestion(i) {
    var q = QUESTIONS[i];
    qNum.textContent = String(i + 1);
    progress.setAttribute("aria-valuenow", String(i + 1));
    progressLabel.textContent = i + 1 + " / " + QUESTIONS.length;
    progressSteps.forEach(function (li, n) {
      li.classList.toggle("is-done", n < i);
      li.classList.toggle("is-current", n === i);
    });
    qTitle.textContent = q.title;
    choicesEl.setAttribute("aria-label", q.title);
    choicesEl.innerHTML = "";
    q.options.forEach(function (opt, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", answers[i] === k ? "true" : "false");
      b.textContent = opt.text;
      b.addEventListener("click", function () { select(k); });
      choicesEl.appendChild(b);
    });
    nextLabel.textContent = i === QUESTIONS.length - 1 ? "결과 보러가기" : "다음 문제로";
    nextBtn.hidden = answers[i] === undefined;
  }

  function select(k) {
    answers[qIndex] = k;
    choicesEl.querySelectorAll(".choice").forEach(function (b, n) {
      b.setAttribute("aria-checked", n === k ? "true" : "false");
    });
    nextBtn.hidden = false;
  }

  function goQuestion(i) {
    var screen = screens.question;
    if (current === screen) {
      // slide the same screen out/in for the next question
      screen.classList.remove("is-active");
      screen.classList.add("is-leaving");
      setTimeout(function () {
        screen.classList.remove("is-leaving");
        screen.style.transition = "none";
        screen.style.transform = "translateX(80px)";
        renderQuestion(i);
        void screen.offsetWidth;
        screen.style.transition = "";
        screen.style.transform = "";
        screen.classList.add("is-active");
      }, 380);
    } else {
      renderQuestion(i);
      show("question");
    }
    qIndex = i;
  }

  /* ---------- result calculation ---------- */
  function computeResult() {
    var score = {};
    PRIORITY.forEach(function (name) { score[name] = 0; });
    answers.forEach(function (k, i) {
      score[QUESTIONS[i].options[k].char] += 1;
    });
    var best = Math.max.apply(null, PRIORITY.map(function (n) { return score[n]; }));
    var tied = PRIORITY.filter(function (n) { return score[n] === best; });
    // 동점이면 동점인 캐릭터 중 하나를 무작위로 (항상 뇨로치로 몰리지 않도록)
    var winner = tied[Math.floor(Math.random() * tied.length)];
    return CHARACTERS.filter(function (c) { return c.name === winner; })[0];
  }

  /* ---------- egg cracking ---------- */
  var egg = screens.loading.querySelector("[data-egg]");
  var cracksEl = egg.querySelector(".crack-egg__cracks");
  var dots = screens.loading.querySelectorAll(".crack-dots li");
  var stage = 1;
  var result = null;

  function setStage(n) {
    stage = n;
    egg.setAttribute("data-stage", String(n));
    egg.setAttribute("aria-label", "알 두드리기 (" + n + "/5)");
    cracksEl.innerHTML = (CRACKS[n] || []).map(function (r) {
      return '<i style="left:' + r[0] + "px;top:" + r[1] + "px;width:" + r[2] + "px;height:" + r[3] + 'px"></i>';
    }).join("") + (n < 5 ? '<i style="left:104px;top:342px;width:89px;height:10px"></i>' : "");
    dots.forEach(function (d, i) { d.classList.toggle("is-on", i < n); });
  }

  egg.addEventListener("click", function () {
    if (stage >= 5) return;
    egg.classList.remove("is-hit");
    void egg.offsetWidth;
    egg.classList.add("is-hit");
    setStage(stage + 1);
    if (stage === 5) {
      setTimeout(showResult, 1100);
    }
  });

  /* ---------- result screen ---------- */
  var resultTitle = screens.result.querySelector(".result-title");
  var resultImg = screens.result.querySelector("[data-result-img]");
  var barsEl = screens.result.querySelector(".scale__bars");

  function showResult() {
    var c = result;
    resultTitle.textContent = "‘" + c.name + "'가 태어났어요!";
    resultImg.src = "assets/img/" + c.img;
    resultImg.alt = c.name;
    resultImg.style.width = c.w + "px";
    resultImg.style.height = c.h + "px";
    barsEl.innerHTML = c.levels.map(function (lv, i) {
      return '<div class="bar" style="--i:' + i + ";--w:" + LEVEL_WIDTH[lv] + '" role="img" aria-label="' + lv + '/5">' +
        '<span class="bar__track"></span><span class="bar__fill"></span>' +
        '<span class="bar__char">' + PIXEL_CHAR + "</span></div>";
    }).join("");
    screens.result.classList.remove("is-shown");
    show("result");
    // start the fill once the screen is in place
    setTimeout(function () { screens.result.classList.add("is-shown"); }, 150);
  }

  /* ---------- buttons ---------- */
  document.querySelector("[data-action=start]").addEventListener("click", function () {
    answers = [];
    goQuestion(0);
  });

  nextBtn.addEventListener("click", function () {
    if (answers[qIndex] === undefined) return;
    if (qIndex < QUESTIONS.length - 1) {
      goQuestion(qIndex + 1);
    } else {
      result = computeResult();
      setStage(1);
      show("loading");
    }
  });

  document.querySelector("[data-action=retry]").addEventListener("click", function () {
    answers = [];
    screens.result.classList.remove("is-shown");
    show("start");
  });

  setStage(1);
})();
