/* RANTAI KATA — Word Chain. One file, one job: game state + rules + screens.
   The twist: the chain IS the board. Every accepted word becomes a tile, and
   the tiles snake across the screen, so the board is built by playing. */
(function () {
  "use strict";

  var WORDS = new Set(window.WORD_LIST || []);
  var TIME_LIMIT = 60;
  var MILESTONES = { 5: 50, 10: 50 }; // bonus when the chain reaches 5 / 10

  var shot = new URLSearchParams(location.search).get("shot") || "start";
  var app = document.getElementById("app");
  var status = document.getElementById("status");

  var state = {
    screen: "start",   // start | play | end
    chain: [],         // accepted words, in order
    used: {},          // word -> true
    score: 0,
    timeLeft: TIME_LIMIT,
    input: "",
    feedback: null,    // { ok: boolean, text: string }
    frozen: false,     // staging: timer does not tick, caret does not blink
    over: false
  };

  /* ---------- helpers ---------- */

  function needLetter() {
    if (!state.chain.length) return "K";
    var last = state.chain[state.chain.length - 1];
    return last.charAt(last.length - 1);
  }

  function wordPoints(w) { return w.length * 10; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function tile(word, first) {
    var t = el("div", "tile" + (first ? " first" : ""));
    var letters = el("div", "tile-letters");
    for (var i = 0; i < word.length; i++) letters.appendChild(el("span", null, word.charAt(i)));
    t.appendChild(letters);
    t.appendChild(el("div", "tile-points", "+" + wordPoints(word)));
    return t;
  }

  function arrow() { return el("div", "arrow", "\u2192"); }

  /* ---------- screens ---------- */

  function renderHud() {
    var h = el("header", "hud");
    var left = el("div", "hud-left");
    left.appendChild(el("div", "logo", "RANTAI KATA"));
    left.appendChild(el("div", "tagline", "WORD CHAIN"));
    h.appendChild(left);
    var mid = el("div", "hud-mid");
    mid.appendChild(el("div", "hud-label", "RANTAI"));
    mid.appendChild(el("div", "hud-big", String(state.chain.length)));
    h.appendChild(mid);
    var right = el("div", "hud-right");
    var s = el("div", "hud-score");
    s.appendChild(el("div", "hud-label", "SKOR"));
    s.appendChild(el("div", "hud-big", String(state.score)));
    right.appendChild(s);
    var t = el("div", "hud-timer" + (state.timeLeft <= 10 ? " low" : ""));
    t.appendChild(el("div", "hud-label", "WAKTU"));
    t.appendChild(el("div", "hud-big", Math.floor(state.timeLeft / 60) + ":" + ("0" + (state.timeLeft % 60)).slice(-2)));
    right.appendChild(t);
    h.appendChild(right);
    app.appendChild(h);
  }

  function renderBoard() {
    var board = el("div", "board" + (state.chain.length >= 6 ? " compact" : ""));
    var perRow = state.chain.length >= 6 ? 3 : 2;
    for (var i = 0; i < state.chain.length; i += perRow) {
      var row = el("div", "chain-row" + (((i / perRow) | 0) % 2 === 1 ? " reverse" : ""));
      state.chain.slice(i, i + perRow).forEach(function (w, wi) {
        if (wi > 0) row.appendChild(arrow());
        row.appendChild(tile(w, i === 0 && wi === 0));
      });
      board.appendChild(row);
    }
    var nextRow = el("div", "chain-row next-row");
    var slot = el("div", "tile next-slot");
    slot.appendChild(el("div", "next-letter", needLetter()));
    slot.appendChild(el("div", "next-hint", "HURUF BERIKUTNYA"));
    nextRow.appendChild(slot);
    board.appendChild(nextRow);
    app.appendChild(board);
  }

  function renderInput() {
    var panel = el("div", "input-panel");
    panel.appendChild(el("div", "letter-badge", needLetter()));
    var col = el("div", "input-col");
    col.appendChild(el("div", "input-label", "KETIK KATA DIMULAI DENGAN HURUF DI SAMPING \u2192 LALU ENTER"));
    var box = el("div", "input-box" + (state.feedback && !state.feedback.ok ? " bad" : ""));
    box.appendChild(el("span", "input-text", state.input || ""));
    box.appendChild(el("span", "caret", "\u258c"));
    col.appendChild(box);
    if (state.feedback) {
      col.appendChild(el("div", "feedback " + (state.feedback.ok ? "good" : "bad"), state.feedback.text));
    } else {
      col.appendChild(el("div", "feedback hint", "Kata harus ada di daftar \u2022 minimal 3 huruf \u2022 belum pernah dipakai"));
    }
    panel.appendChild(col);
    app.appendChild(panel);

    var strip = el("div", "used-strip");
    strip.appendChild(el("span", "used-label", "SUDAH DIPAKAI:"));
    state.chain.forEach(function (w) { strip.appendChild(el("span", "used-chip", w)); });
    app.appendChild(strip);

    var bar = el("div", "timer-bar");
    var fill = el("div", "timer-fill" + (state.timeLeft <= 10 ? " low" : ""));
    fill.style.width = Math.round(state.timeLeft / TIME_LIMIT * 100) + "%";
    bar.appendChild(fill);
    app.appendChild(bar);
  }

  function renderStart() {
    var wrap = el("div", "cover");
    wrap.appendChild(el("h1", "cover-title", "RANTAI KATA"));
    wrap.appendChild(el("div", "cover-sub", "WORD CHAIN \u2014 SAMBUNG KATA, RANGKAI RANTAINYA"));
    var rules = el("ol", "rules");
    rules.appendChild(el("li", null, "Tiap kata baru HARUS mulai dengan huruf terakhir kata sebelumnya."));
    rules.appendChild(el("li", null, "Ketik kata, tekan ENTER \u2014 kata benar jadi mata rantai baru."));
    rules.appendChild(el("li", null, "60 detik. Rantai panjang = skor besar. Kata salah tidak masuk rantai."));
    wrap.appendChild(rules);
    wrap.appendChild(el("div", "twist", "TWIST: rantainya adalah papannya \u2014 tiap kata yang kamu sambung membangun papan permainan itu sendiri."));
    var preview = el("div", "preview");
    preview.appendChild(tile("KUCING", true));
    preview.appendChild(arrow());
    preview.appendChild(tile("GAJAH"));
    preview.appendChild(arrow());
    preview.appendChild(tile("HARIMAU"));
    wrap.appendChild(preview);
    wrap.appendChild(el("div", "cta", "TEKAN SPASI ATAU KLIK UNTUK MULAI"));
    wrap.appendChild(el("div", "controls", "Keyboard: ketik huruf + ENTER \u2022 BACKSPACE hapus \u2022 60 detik per ronde"));
    app.appendChild(wrap);
  }

  function renderEnd() {
    var wrap = el("div", "cover end");
    wrap.appendChild(el("h1", "cover-title", "WAKTU HABIS!"));
    wrap.appendChild(el("div", "end-score", "SKOR " + state.score));
    wrap.appendChild(el("div", "end-chain", "Rantai terpanjang: " + state.chain.length + " kata"));
    var best = "";
    state.chain.forEach(function (w) { if (w.length > best.length) best = w; });
    if (best) wrap.appendChild(el("div", "end-best", "Kata terpanjang: " + best + " (+" + wordPoints(best) + ")"));
    var chips = el("div", "end-words");
    state.chain.forEach(function (w) { chips.appendChild(el("span", "used-chip", w)); });
    wrap.appendChild(chips);
    wrap.appendChild(el("div", "cta", "TEKAN SPASI UNTUK MAIN LAGI"));
    app.appendChild(wrap);
  }

  function render() {
    app.textContent = "";
    if (state.screen === "start") { renderStart(); return; }
    if (state.screen === "end") { renderEnd(); return; }
    renderHud();
    renderBoard();
    renderInput();
    status.textContent = "Rantai " + state.chain.length + ", skor " + state.score +
      ", waktu " + state.timeLeft + " detik. Huruf berikutnya: " + needLetter() + ".";
  }

  /* ---------- rules ---------- */

  function submitWord() {
    var w = state.input.trim().toUpperCase();
    var need = needLetter();
    if (w.length < 3) {
      state.feedback = { ok: false, text: "\u2717 Terlalu pendek \u2014 minimal 3 huruf." };
    } else if (w.charAt(0) !== need) {
      state.feedback = { ok: false, text: "\u2717 Harus mulai dengan huruf " + need + "." };
    } else if (!WORDS.has(w)) {
      state.feedback = { ok: false, text: "\u2717 Kata tidak ada di daftar." };
    } else if (state.used[w]) {
      state.feedback = { ok: false, text: "\u2717 Sudah dipakai \u2014 cari kata lain." };
    } else {
      state.chain.push(w);
      state.used[w] = true;
      var gained = wordPoints(w);
      var bonus = MILESTONES[state.chain.length] || 0;
      state.score += gained + bonus;
      state.feedback = { ok: true, text: "\u2713 " + w + " +" + gained +
        (bonus ? " (+50 BONUS RANTAI " + state.chain.length + "!)" : "") +
        " \u2014 lanjut huruf " + needLetter() + "!" };
      state.input = "";
    }
    if (!state.feedback.ok) state.input = "";
    render();
  }

  function startGame() {
    state.screen = "play";
    state.chain = ["KUCING"];
    state.used = { KUCING: true };
    state.score = wordPoints("KUCING");
    state.timeLeft = TIME_LIMIT;
    state.input = "";
    state.feedback = { ok: true, text: "Kata awal: KUCING \u2014 sambung dengan huruf G!" };
    state.over = false;
    render();
  }

  function tick() {
    if (state.screen !== "play" || state.frozen || state.over) return;
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      state.screen = "end";
    }
    render();
  }

  /* ---------- input ---------- */

  document.addEventListener("keydown", function (e) {
    if ((state.screen === "start" || state.screen === "end") && (e.key === " " || e.key === "Enter")) {
      e.preventDefault(); startGame(); return;
    }
    if (state.screen !== "play" || state.over) return;
    if (e.key === "Enter") { submitWord(); return; }
    if (e.key === "Backspace") { state.input = state.input.slice(0, -1); render(); return; }
    if (/^[a-zA-Z]$/.test(e.key) && state.input.length < 12) {
      state.input += e.key.toUpperCase();
      render();
    }
  });
  document.addEventListener("click", function () {
    if (state.screen === "start") startGame();
  });

  /* ---------- staging: fixed states for screenshots (?shot=) ---------- */
  function stage(chain, score, timeLeft, input, feedbackText) {
    state.screen = "play";
    state.chain = chain;
    state.used = {};
    chain.forEach(function (w) { state.used[w] = true; });
    state.score = score;
    state.timeLeft = timeLeft;
    state.input = input;
    state.feedback = { ok: true, text: feedbackText };
    state.frozen = true;
    app.classList.add("frozen"); // static caret: deterministic screenshots
  }

  if (shot === "play") {
    // Chain 5, milestone bonus already counted: 60+50+70+40+40+50 = 310.
    stage(["KUCING", "GAJAH", "HARIMAU", "ULAR", "RUSA"], 310, 37, "ANJING",
      "\u2713 RUSA +40 (+50 BONUS RANTAI 5!) \u2014 lanjut huruf A!");
  } else if (shot === "late") {
    // Chain 7, timer almost out: 60+50+70+40+40+50+50+30 = 390.
    stage(["KUCING", "GAJAH", "HARIMAU", "ULAR", "RUSA", "ANGSA", "API"], 390, 9, "IKAN",
      "\u2713 API +30 \u2014 rantai 7! Cepat, 9 detik lagi!");
  } else if (shot === "end") {
    // Chain 8: 390 + 40 (IKAN) = 430.
    state.screen = "end";
    state.chain = ["KUCING", "GAJAH", "HARIMAU", "ULAR", "RUSA", "ANGSA", "API", "IKAN"];
    state.score = 430;
    state.frozen = true;
  } else {
    state.screen = "start";
  }
  render();
  setInterval(tick, 1000);
})();
