/* Boj slovy. Mechanika z Angli-tina (srdce, série a kritický zásah, 8 druhů otázek),
   upravená po vzoru WonderLangu: útok si volíš sám a čím těžší úkol, tím větší zásah.
     Lehký útok   (1 zásah): výběr z možností, poslech
     Střední útok (2 zásahy): napsat slovo, diktát, doplnit, poskládat písmena
     Těžký útok   (3 zásahy): poskládat větu z kousků, najít a opravit chybu
   Chybná slova se v tomtéž boji vracejí. Čas je ve výchozím stavu vypnutý.

   BATTLE.start(rootEl, {
     words,            // slovník: [{ id, en, cs, ex, exCs }]
     foes,             // [{ name, icon, hp, dmg }]  (nepovinné)
     hearts,           // životy hráče, výchozí 5
     timer,            // 0 = vypnuto (výchozí), jinak násobek času (1 = normálně, 1.6 = klidně)
     onEnd(result)     // { outcome: "win" | "dead" | "flee", hearts, best, results: { id: { ok, miss } } }
   });
*/
(function (root) {
  "use strict";
  const L = root.LANG, esc = L.esc;

  const fillRe = (w) => new RegExp("\\b" + L.coreEn(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\w*", "i");
  const alpha = (w, a, b) => { const c = L.coreEn(w); return /^[a-z]+$/i.test(c) && c.length >= a && c.length <= b; };

  const MODES = {
    choose: { tier: 1, secs: 14, ok: (w) => !!w.cs },
    listen: { tier: 1, secs: 16, ok: (w) => !!w.cs },
    type: { tier: 2, secs: 20, ok: (w) => L.nWords(L.coreEn(w)) <= 2 },
    dict: { tier: 2, secs: 22, ok: (w) => L.nWords(w.en) <= 6 },
    fill: { tier: 2, secs: 20, ok: (w) => !!w.ex && fillRe(w).test(w.ex) && L.nWords(L.coreEn(w)) <= 2 },
    anagram: { tier: 2, secs: 24, ok: (w) => alpha(w, 3, 10) },
    build: { tier: 3, secs: 24, ok: (w) => !!w.ex && L.nWords(w.ex) >= 3 },
    fix: { tier: 3, secs: 28, ok: (w) => !!w.ex && !!L.makeError(w.ex) }
  };
  const TIERS = {
    1: { icon: "🗡️", name: "Lehký útok", how: "vybrat z možností", dmg: 1 },
    2: { icon: "⚔️", name: "Střední útok", how: "napsat slovo", dmg: 2 },
    3: { icon: "💥", name: "Těžký útok", how: "složit větu", dmg: 3 }
  };
  const AUDIO = { listen: 1, dict: 1 };
  const modesFor = (w, tier) => Object.keys(MODES).filter((m) => MODES[m].tier === tier && MODES[m].ok(w) && (L.isSound() || !AUDIO[m]));

  const DEFAULT_FOES = [{ name: "Zmatek", icon: "🌀", hp: 4, dmg: 1 }];

  function start(el, cfg) {
    const words = (cfg.words || []).filter((w) => w && w.en && w.cs);
    if (words.length < 4) { el.innerHTML = '<p class="soft">Na boj je zatím málo slov.</p>'; return null; }
    const foes = (cfg.foes || DEFAULT_FOES).map((f) => Object.assign({ dmg: 1 }, f, { max: f.hp, state: "alive" }));
    const B = {
      foes, cur: 0, hearts: cfg.hearts || 5, max: cfg.hearts || 5, streak: 0, best: 0,
      turn: 0, queue: [], retry: [], last: null, results: {}, lock: false,
      k: cfg.timer || 0, deadline: 0, tlen: 0, tick: 0, paused: null, done: false
    };
    const $ = (s) => el.querySelector(s);

    // ---------- výběr slova: nejdřív vrácená chybná, pak náhodná ----------
    function nextWord() {
      const due = B.retry.findIndex((r) => r.at <= B.turn);
      if (due >= 0) return B.retry.splice(due, 1)[0].w;
      if (!B.queue.length) B.queue = L.shuffle(words);
      let w = B.queue.pop();
      if (B.last && w.id === B.last.id && B.queue.length) { const x = B.queue.pop(); B.queue.unshift(w); w = x; }
      return w;
    }
    const res = (w) => (B.results[w.id] = B.results[w.id] || { ok: 0, miss: 0 });

    // ---------- otázka podle režimu ----------
    function makeQuestion(w, mode) {
      const q = { mode, w, secs: MODES[mode].secs, say: w.en };
      if (mode === "choose" || mode === "listen") {
        const wrong = L.shuffle(words.filter((x) => x.id !== w.id && L.coreEn(x) !== L.coreEn(w))).slice(0, 3);
        q.opts = L.shuffle([w].concat(wrong)); q.correct = q.opts.indexOf(w); q.answers = [L.coreEn(w)];
        if (mode === "listen") {
          q.labels = q.opts.map((o) => o.cs.split(",")[0]);
          q.prompt = `<div class="word listen">🎧 <button class="ghost" data-say="${esc(w.en)}">▶</button></div><div class="hint">Poslechni si a vyber, co to znamená</div>`;
        } else {
          q.labels = q.opts.map((o) => L.coreEn(o));
          q.prompt = `<div class="word">${esc(w.cs)}</div><div class="hint">Vyber anglické slovo</div>`;
        }
      } else if (mode === "type") {
        q.answers = [L.coreEn(w), w.en].concat(w.alts || []);
        q.prompt = `<div class="word">${esc(w.cs)}</div><div class="hint">Napiš anglicky</div>`;
      } else if (mode === "dict") {
        q.answers = [w.en, L.coreEn(w)].concat(w.alts || []);
        q.prompt = `<div class="word listen">🎧 <button class="ghost" data-say="${esc(w.en)}">▶</button></div><div class="hint">Diktát: napiš, co slyšíš</div>`;
      } else if (mode === "fill") {
        const ans = w.ex.match(fillRe(w))[0];
        q.answers = [ans]; q.say = w.ex;
        q.prompt = `<div class="sentence">${esc(w.ex.replace(fillRe(w), "_____"))}</div><div class="ex-cs">${esc(w.exCs || "")}</div><div class="hint">Doplň chybějící slovo</div>`;
      } else if (mode === "anagram") {
        const word = L.coreEn(w).toLowerCase();
        q.seq = word.split("");
        let tiles, n = 0; do { tiles = L.shuffle(q.seq); n++; } while (tiles.join("") === word && n < 20);
        q.tiles = tiles; q.joiner = ""; q.answers = [word];
        q.prompt = `<div class="word">${esc(w.cs)}</div><div class="hint">Písmena jsou zpřeházená. Slož slovo.</div>`;
      } else if (mode === "build") {
        q.seq = L.chunksOf(w.ex);
        let tiles = q.seq.slice(), n = 0;
        do { tiles = L.shuffle(tiles); n++; } while (tiles.join(" ") === q.seq.join(" ") && n < 20);
        q.tiles = tiles; q.joiner = " "; q.answers = [w.ex]; q.secs += q.seq.length * 2; q.say = w.ex;
        q.prompt = `<div class="ex-cs big-cs">${esc(w.exCs || "")}</div><div class="hint">Slož větu ve správném pořadí</div>`;
      } else if (mode === "fix") {
        const e = L.makeError(w.ex);
        Object.assign(q, { tokens: e.tokens, badI: e.i, rest: e.rest, answers: [e.good], step: 1, say: w.ex });
        q.prompt = `<div class="ex-cs">${esc(w.exCs || "")}</div><div class="hint">Ve větě je jedna chyba. Klepni na chybné slovo.</div>`;
      }
      return q;
    }

    // ---------- vykreslení ----------
    const alive = () => B.foes.filter((f) => f.state === "alive");
    function header() {
      const f = B.foes[B.cur];
      $("#bHead").innerHTML = `<div class="b-foe ${f.hit ? "hit" : ""}" id="bFoe"><span class="b-icon">${esc(f.icon || "👾")}</span>
          <span><b>${esc(f.name)}</b><br><span class="b-hp">${"♥".repeat(Math.max(0, f.hp))}${"♡".repeat(Math.max(0, f.max - f.hp))}</span></span>
          ${B.foes.length > 1 ? `<small class="soft">${B.cur + 1}/${B.foes.length}</small>` : ""}</div>
        <div class="b-me"><span>${"❤️".repeat(Math.max(0, B.hearts))}${"🖤".repeat(Math.max(0, B.max - B.hearts))}</span>
          <span class="b-combo">${B.streak >= 2 ? "×" + B.streak : ""}</span>
          <button class="ghost small" id="bSnd" aria-label="Zvuk zapnout nebo vypnout">${L.isSound() ? "🔊" : "🔇"}</button></div>`;
      f.hit = false;
      $("#bSnd").addEventListener("click", () => setSound(!L.isSound()));
    }

    // Zvuk vypnu kdykoli. Rozběhnutá poslechová otázka se vymění za textovou, na stejné slovo i stejnou sílu útoku.
    function setSound(on) {
      L.setSound(on);
      const s = $("#bSnd"); if (s) s.textContent = on ? "🔊" : "🔇";
      const q = B.q;
      if (!on && q && AUDIO[q.mode] && !B.lock && B.tier) {
        const ms = modesFor(q.w, B.tier);
        if (ms.length) { B.q = makeQuestion(q.w, L.pick(ms)); question(true); }
      }
    }

    function chooseAttack() {
      B.lock = false; B.deadline = 0; B.turn++;
      if (B.hearts <= 0) return finish("dead");
      if (!alive().length) return finish("win");
      if (B.foes[B.cur].state !== "alive") B.cur = B.foes.indexOf(alive()[0]);
      header();
      const w = (B.word = nextWord()); B.last = w;
      $("#bBody").innerHTML = `<div class="qcard"><div class="hint">${esc(B.foes[B.cur].name)} se chystá k útoku. Zvol, jak zaútočíš.</div></div>
        <div class="b-attacks">${[1, 2, 3].map((t) => {
          const can = modesFor(w, t).length > 0;
          return `<button class="b-atk tier${t}" data-t="${t}" ${can ? "" : "disabled"}><span class="b-ai">${TIERS[t].icon}</span>
            <b>${TIERS[t].name}</b><small>${can ? TIERS[t].how + " · " + TIERS[t].dmg + (TIERS[t].dmg === 1 ? " zásah" : TIERS[t].dmg < 5 ? " zásahy" : " zásahů") : "u tohoto slova nejde"}</small></button>`;
        }).join("")}</div>
        <div class="sk-bar"><button class="ghost small" id="bFlee">Utéct</button></div>`;
      el.querySelectorAll(".b-atk").forEach((b) => b.addEventListener("click", () => {
        const t = +b.dataset.t, ms = modesFor(w, t);
        B.tier = t; B.q = makeQuestion(w, L.pick(ms)); question();
      }));
      $("#bFlee").addEventListener("click", () => finish("flee"));
    }

    function question(keepTime) {
      const q = B.q, typed = ["type", "dict", "fill"].includes(q.mode) || (q.mode === "fix" && q.step === 2);
      const tiles = q.mode === "anagram" || q.mode === "build";
      q.placed = q.placed || [];
      $("#bBody").innerHTML = `<div class="b-tier">${TIERS[B.tier].icon} ${TIERS[B.tier].name}</div>
        <div class="b-timer"><div id="tfill"></div></div>
        <div class="qcard">${q.prompt}
          ${q.mode === "fix" ? `<div class="fixline">${q.tokens.map((t, i) => `<button class="tok ${q.step === 2 && i === q.badI ? "marked" : ""}" data-i="${i}" ${q.step === 2 ? "disabled" : ""}>${esc(t)}</button>`).join(" ")}</div>` : ""}
        </div>
        <div id="ansArea">
          ${typed ? `<form id="ansF" class="ans"><input id="ans" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${q.mode === "fix" ? "Napiš správné slovo" : "Napiš anglicky…"}" aria-label="Odpověď"><button class="primary" type="submit">➤</button></form>` : ""}
          ${tiles ? `<div class="slots" id="slots"></div><div class="tiles" id="tiles">${q.tiles.map((t, i) => `<button class="tile" data-t="${i}">${esc(t)}</button>`).join("")}</div>` : ""}
          ${q.opts ? `<div class="opts">${q.labels.map((t, i) => `<button class="opt" data-o="${i}">${esc(t)}</button>`).join("")}</div>` : ""}
          <div class="sk-bar">${tiles ? '<button class="ghost small" id="undo">⌫</button>' : ""}<button class="ghost small" id="hintBtn">💡 Nápověda</button>${AUDIO[q.mode] ? '<button class="ghost small" id="noSnd">🔇 Nemohu poslouchat</button>' : ""}</div>
          <div id="skHint" class="ex-cs small"></div>
        </div><div id="after" hidden></div>`;
      bindSay();
      B.lock = false;
      if (q.mode === "dict" || q.mode === "listen") L.speak(q.say);
      if (!keepTime) startTimer(q.mode === "dict" || q.mode === "listen" ? 1.5 : 1);

      el.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => { if (B.lock) return; const i = +b.dataset.o; resolve(i === q.correct ? "ok" : "no", q.labels[i]); }));
      const input = $("#ans");
      if (input) { input.focus(); $("#ansF").addEventListener("submit", (e) => { e.preventDefault(); if (!input.value.trim()) return; resolve(L.checkTyped(input.value, q.answers), input.value); }); }
      if (tiles) bindTiles(q);
      el.querySelectorAll(".tok").forEach((b) => b.addEventListener("click", () => {
        if (B.lock) return;
        const i = +b.dataset.i;
        if (i === q.badI) { q.step = 2; L.buzz("ok"); if (B.deadline) { B.deadline += 6000; B.tlen += 6000; } question(true); }
        else resolve("no", q.tokens[i]);
      }));
      if ($("#noSnd")) $("#noSnd").addEventListener("click", () => setSound(false));
      $("#hintBtn").addEventListener("click", () => {
        const a = (q.mode === "build" ? q.seq[0] : q.answers[0]);
        $("#skHint").textContent = q.mode === "fix" && q.step === 1 ? "Chyba bývá ve slovese (am/is/are, do/does) nebo ve členu (a/an)." : "Začíná na: " + String(a)[0].toUpperCase() + "…  (" + (q.w.cs || "") + ")";
        B.hinted = true;
      });
    }

    function bindSay() { el.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => L.speak(b.dataset.say))); }

    function bindTiles(q) {
      const slots = $("#slots");
      const render = () => {
        slots.innerHTML = q.placed.map((ti, j) => `<button class="tile placed" data-j="${j}">${esc(q.tiles[ti])}</button>`).join("") || '<span class="soft small">Klepej na kousky ve správném pořadí</span>';
        el.querySelectorAll("#tiles .tile").forEach((b) => { b.disabled = q.placed.includes(+b.dataset.t); });
        slots.querySelectorAll(".placed").forEach((b) => b.addEventListener("click", () => { if (B.lock) return; q.placed.splice(+b.dataset.j); render(); }));
        if (q.placed.length === q.seq.length) {
          const got = q.placed.map((ti) => q.tiles[ti]).join(q.joiner);
          resolve(got === q.seq.join(q.joiner) ? "ok" : "no", got);
        }
      };
      el.querySelectorAll("#tiles .tile").forEach((b) => b.addEventListener("click", () => { if (B.lock || q.placed.includes(+b.dataset.t)) return; q.placed.push(+b.dataset.t); render(); }));
      $("#undo").addEventListener("click", () => { if (B.lock) return; q.placed.pop(); render(); });
      render();
    }

    // ---------- čas ----------
    function startTimer(mult) {
      clearInterval(B.tick);
      const bar = $("#tfill");
      if (!B.k || !B.q.secs) { B.deadline = 0; if (bar) bar.parentNode.style.visibility = "hidden"; return; }
      B.tlen = B.q.secs * B.k * (mult || 1) * 1000; B.deadline = performance.now() + B.tlen;
      B.tick = setInterval(() => {
        if (B.lock || !B.deadline || B.paused != null) return;
        const left = B.deadline - performance.now(), f = $("#tfill");
        if (f) f.style.width = Math.max(0, Math.min(100, left / B.tlen * 100)) + "%";
        if (left <= 0) resolve("timeout");
      }, 100);
    }
    document.addEventListener("visibilitychange", () => {
      if (!B.deadline || B.lock) return;
      if (document.hidden) B.paused = B.deadline - performance.now();
      else if (B.paused != null) { B.deadline = performance.now() + B.paused; B.paused = null; }
    });

    // ---------- vyhodnocení ----------
    function resolve(r, given) {
      if (B.lock || B.done) return;
      const q = B.q, w = q.w, f = B.foes[B.cur], ok = r === "ok" || r === "close";
      B.lock = true; B.deadline = 0; clearInterval(B.tick);
      let msg;
      if (ok) {
        B.streak++; B.best = Math.max(B.best, B.streak);
        const crit = B.streak >= 3 && r === "ok";
        const dmg = TIERS[B.tier].dmg + (crit ? 1 : 0);
        f.hp = Math.max(0, f.hp - dmg); f.hit = true;
        res(w).ok++;
        msg = (crit ? "Kritický zásah! " : "Zásah! ") + `−${dmg}`;
        if (r === "close") msg += ". Skoro přesně, správně se píše:";
        L.buzz(crit ? "win" : "ok");
        if (f.hp <= 0) { f.state = "dead"; msg += ` ${f.name} je poražen.`; }
      } else {
        B.streak = 0; B.hearts -= f.dmg;
        res(w).miss++;
        B.retry.push({ w, at: B.turn + 2 });
        msg = r === "timeout" ? `Čas vypršel. ${f.name} útočí.` : `${f.name} tě zasáhl.`;
        if (given && !["build", "anagram"].includes(q.mode)) msg += ` Napsal jsi: „${given}“.`;
        L.buzz("bad");
      }
      L.speak(q.say || w.en);
      header();
      const answer = q.mode === "fix" ? q.tokens.map((t, i) => (i === q.badI ? `<b>${esc(q.answers[0] + q.rest)}</b>` : esc(t))).join(" ") : q.mode === "build" ? esc(q.answers[0]) : `<b>${esc(q.answers[0])}</b>`;
      const dead = B.hearts <= 0, over = dead || !alive().length;
      $("#ansArea").hidden = true;
      el.querySelectorAll(".tok").forEach((b) => { b.disabled = true; });
      const after = $("#after"); after.hidden = false;
      after.innerHTML = `<div class="feedback ${ok ? "ok" : "no"}">${esc(msg)}<div class="fb-word">${answer} <button class="ghost small" data-say="${esc(q.say || w.en)}">🔊</button></div>
        <div class="soft small">${esc(w.en)} = ${esc(w.cs)}</div></div><button class="primary big" id="cont">${over ? "Dál" : "Další tah"}</button>`;
      bindSay();
      $("#cont").addEventListener("click", () => (over ? finish(dead ? "dead" : "win") : chooseAttack()));
    }

    // ---------- konec ----------
    function finish(outcome) {
      if (B.done) return; B.done = true; clearInterval(B.tick);
      const miss = Object.keys(B.results).filter((id) => B.results[id].miss);
      $("#bBody").innerHTML = `<div class="feedback ${outcome === "win" ? "ok" : "no"}"><h2 style="margin:0 0 6px">${outcome === "win" ? "Vítězství!" : outcome === "dead" ? "Padl jsi" : "Utekl jsi"}</h2>
        Nejdelší série: ${B.best}. Srdce: ${Math.max(0, B.hearts)}/${B.max}.</div>
        ${miss.length ? `<p class="soft small">Slova k procvičení: ${miss.map((id) => esc((words.find((x) => x.id === id) || {}).en || id)).join(", ")}</p>` : ""}`;
      $("#bHead").innerHTML = "";
      if (cfg.onEnd) cfg.onEnd({ outcome, hearts: B.hearts, best: B.best, results: B.results });
    }

    el.innerHTML = '<div class="battle"><div id="bHead" class="b-top"></div><div id="bBody"></div></div>';
    chooseAttack();
    return { state: B, stop: () => { B.done = true; clearInterval(B.tick); } };
  }

  root.BATTLE = { start, MODES, TIERS };
})(typeof window !== "undefined" ? window : globalThis);
