// Nový život – engine první epizody. Bez závislostí, jen prohlížeč.
(() => {
  "use strict";

  const EP = window.EPISODE1;
  const $ = (s) => document.querySelector(s);
  const ALWAYS_KNOWN = new Set(["anna"]); // jména nejsou slovíčka

  // ---------- uložení ----------
  const KEY = "novyzivot.v1";
  const store = {
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bez uložení */ } },
    clear() { try { localStorage.removeItem(KEY); } catch (e) { /* nic */ } }
  };
  if (new URLSearchParams(location.search).has("reset")) store.clear();

  const saved = store.load();
  const words = new Map(Object.entries(saved.words || {})); // en -> cz
  let soundOn = saved.sound !== false;

  function persist() { store.save({ words: Object.fromEntries(words), sound: soundOn }); }

  // ---------- zvuk ----------
  let audioCtx = null;
  function beep(freq = 880, ms = 140) {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.type = "sine"; g.gain.value = 0.05;
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + ms / 1000);
    } catch (e) { /* bez zvuku */ }
  }
  function speak(text) {
    if (!soundOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.75;
      window.speechSynthesis.speak(u);
    } catch (e) { /* bez zvuku */ }
  }

  // ---------- pomocné ----------
  const el = {
    room: $("#room"), dark: $("#dark"), gesture: $("#gesture"), toast: $("#toast"),
    who: $("#who"), line: $("#line"), choices: $("#choices"), hint: $("#hint"), panel: $("#panel"),
    count: $("#count"), diary: $("#diary"), wordList: $("#wordList"),
    nbPage: $("#notebookPage"), nbText: $("#notebookText")
  };

  function esc(s) { return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }

  // Známá slova svítí, neznámá jsou rozmazaná.
  function renderEnglish(text) {
    return text.replace(/([A-Za-z']+)|([^A-Za-z']+)/g, (m, w, other) => {
      if (!w) return esc(other);
      const k = words.has(w.toLowerCase()) || ALWAYS_KNOWN.has(w.toLowerCase());
      return `<span class="${k ? "known" : "unk"}">${esc(w)}</span>`;
    });
  }

  let toastTimer;
  function toast(msg) {
    el.toast.textContent = msg; el.toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("on"), 2200);
  }

  function showGesture(g) {
    el.gesture.textContent = g || "";
    el.gesture.classList.toggle("on", !!g);
  }

  function pulse(id, on) {
    document.querySelectorAll(".pulse").forEach((n) => n.classList.remove("pulse"));
    if (on && id) { const n = document.querySelector(`#room [data-id="${id}"], #room #${id}`); if (n) n.classList.add("pulse"); }
  }

  function addWord(en, cz) {
    if (words.has(en)) return false;
    words.set(en, cz); persist(); updateCount();
    toast(`📖 Nové slovo: ${en} = ${cz}`);
    return true;
  }
  function updateCount() { el.count.textContent = words.size; }

  function setPanel({ who = "", html = "", inner = false, hint = "" }) {
    el.who.textContent = who;
    el.line.className = inner ? "inner" : "";
    el.line.innerHTML = html;
    el.choices.innerHTML = "";
    el.hint.textContent = hint;
  }

  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  }

  // ---------- běh epizody ----------
  let idx = 0;
  let advance = null;          // co se stane po klepnutí na panel
  let hotHandler = null;       // co se stane po klepnutí na předmět
  let lastSay = null;          // poslední anglická replika
  let lastGesture = null;      // gesto k ní
  let started = false;

  function next() { advance = null; hotHandler = null; el.room.classList.remove("interactive"); showGesture(null); idx++; run(); }
  function waitTap(fn) { advance = fn || next; }

  el.panel.addEventListener("click", () => { if (advance) advance(); });
  el.room.addEventListener("click", (e) => {
    const h = e.target.closest(".hot");
    if (h && hotHandler) hotHandler(h.dataset.id);
  });

  const handlers = {
    title() {
      setPanel({ html: `<div class="title"><h1>Nový život</h1><p>Epizoda 1: ${esc(EP.title)}</p></div>`, hint: "Klepni pro začátek" });
      waitTap(() => { started = true; beep(660, 80); next(); });
    },

    inner(s) {
      if (s.beep) { beep(880, 120); setTimeout(() => beep(880, 120), 900); }
      setPanel({ html: esc(s.text), inner: true, hint: "▶" });
      waitTap();
    },

    wake() {
      el.dark.style.opacity = 0;
      el.room.classList.remove("blurry");
      setPanel({ html: "…", inner: true });
      setTimeout(next, 3200);
    },

    enter() {
      document.querySelector("#anna").classList.remove("hidden");
      setPanel({ html: "Někdo vešel do pokoje.", inner: true, hint: "▶" });
      waitTap();
    },

    leave() {
      document.querySelector("#anna").classList.add("hidden");
      pulse(null);
      setPanel({ html: "Odešla. Ticho a tma. Jen pípání přístroje.", inner: true, hint: "▶" });
      waitTap();
    },

    say(s) {
      lastSay = s.text;
      lastGesture = s.gesture;
      showGesture(s.gesture);
      setPanel({ who: s.who, html: renderEnglish(s.text), hint: "▶" });
      speak(s.text);
      waitTap();
    },

    learn(s) {
      const correct = s.options[0];
      showGesture(lastGesture);
      el.line.innerHTML = renderEnglish(lastSay || "");
      el.who.textContent = "";
      el.hint.textContent = s.prompt;
      el.choices.innerHTML = "";
      shuffle(s.options).forEach((opt) => {
        const b = document.createElement("button");
        b.textContent = opt;
        b.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (opt === correct) {
            addWord(s.word, s.cz);
            el.line.innerHTML = renderEnglish(lastSay || "");
            el.choices.innerHTML = "";
            el.hint.textContent = `✨ ${s.word} = ${s.cz}   ▶`;
            speak(s.word);
            waitTap();
          } else {
            b.classList.add("wrong"); b.disabled = true;
            el.hint.textContent = "Zkus to znovu. Nic se neděje.";
          }
        });
        el.choices.appendChild(b);
      });
      advance = null;
    },

    point(s) {
      let i = 0;
      const showItem = () => {
        const it = s.items[i];
        pulse(it.target, true);
        showGesture(it.gesture || "👉");
        lastSay = it.say;
        const isNew = addWord(it.word, it.cz);
        setPanel({ who: "Anna", html: renderEnglish(it.say), hint: `✨ ${it.word} = ${it.cz}   ▶` });
        speak(it.say);
        if (it.effect === "dim") el.dark.style.opacity = 0.62;
        waitTap(() => { i++; if (i < s.items.length) showItem(); else { pulse(null); next(); } });
      };
      showItem();
    },

    find(s) {
      let r = 0;
      el.room.classList.add("interactive");
      const ask = () => {
        const round = s.rounds[r];
        lastSay = round.say;
        setPanel({ who: "Anna", html: renderEnglish(round.say), hint: "Klepni na správnou věc. Klepnutím sem uslyšíš slovo znovu." });
        speak(round.say);
        advance = () => speak(round.say);
        hotHandler = (id) => {
          if (id === round.target) {
            beep(990, 120);
            toast("✔ Správně");
            r++;
            if (r < s.rounds.length) ask();
            else { hotHandler = null; advance = null; setTimeout(next, 600); }
          } else {
            const g = document.querySelector(`#room [data-id="${id}"]`);
            if (g) { g.classList.add("shake"); setTimeout(() => g.classList.remove("shake"), 400); }
            el.hint.textContent = "To ne. Poslouchej znovu.";
            speak(round.say);
          }
        };
      };
      ask();
    },

    // Prozkoumat: klepneš na předmět a objeví se jeho vlastnosti (přídavná jména). Klepnutím je sbíráš do deníku.
    explore(s) {
      el.room.classList.add("interactive");
      const seen = new Set();
      const done = () => { hotHandler = null; advance = null; pulse(null); next(); };
      const showObj = (id) => {
        const o = s.objects.find((x) => x.id === id);
        if (!o) return;
        seen.add(id); pulse(id, true); showGesture(o.gesture || "👉");
        addWord(o.word, o.cz); speak(o.word);
        setPanel({ who: "", html: renderEnglish(o.word + "."), inner: false, hint: `${o.word} = ${o.cz}. Jaké to je? Klepni na vlastnosti.` });
        const box = el.choices;
        o.props.forEach(([en, cz]) => {
          const b = document.createElement("button");
          const mark = () => { b.classList.add("got"); b.textContent = `${en} = ${cz}`; };
          if (words.has(en)) mark(); else b.textContent = en;
          b.addEventListener("click", (ev) => {
            ev.stopPropagation(); speak(en);
            if (!words.has(en)) { addWord(en, cz); mark(); } else mark();
          });
          box.appendChild(b);
        });
        addMore();
      };
      const addMore = () => {
        const left = s.objects.length - seen.size;
        const b = document.createElement("button");
        b.className = "more";
        b.textContent = left > 0 && seen.size < (s.min || s.objects.length) ? `Klepni na další věc (${left})` : "Pokračovat ▶";
        b.disabled = left > 0 && seen.size < (s.min || s.objects.length);
        if (!b.disabled) b.addEventListener("click", (ev) => { ev.stopPropagation(); done(); });
        el.choices.appendChild(b);
      };
      setPanel({ who: "", html: "Kolem mě je spousta věcí. Každá má nějakou vlastnost.", inner: true, hint: "Klepni na předměty v pokoji." });
      advance = null;
      hotHandler = (id) => showObj(id);
    },

    yesno(s) {
      showGesture(s.gesture);
      setPanel({ who: s.who, html: renderEnglish(s.text) });
      speak(s.text);
      const answer = (yes) => {
        showGesture(null);
        setPanel({ html: esc(yes ? s.yes : s.no), inner: true, hint: "▶" });
        waitTap();
      };
      [["yes", "Yes"], ["no", "No"]].forEach(([k, label]) => {
        const b = document.createElement("button");
        b.textContent = label;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); speak(label); answer(k === "yes"); });
        el.choices.appendChild(b);
      });
      advance = null;
    },

    notebook() {
      pulse("notebook", true);
      el.room.classList.add("interactive");
      setPanel({ html: "Na stolku zůstal zápisník. Nikdo mi ho nedal, ale něco mi říká, že je můj.", inner: true, hint: "Klepni na zápisník" });
      hotHandler = (id) => {
        if (id !== "notebook") return;
        pulse(null);
        el.nbText.innerHTML = renderEnglish(EP.notebookText);
        el.nbPage.hidden = false;
        hotHandler = null;
        $("#notebookClose").onclick = () => {
          el.nbPage.hidden = true;
          setPanel({ html: "Moje písmo. Poznávám ho. Ale nerozumím ani jednomu slovu, které jsem sám napsal. Musím se to naučit.", inner: true, hint: "▶" });
          waitTap();
        };
      };
    },

    end() {
      const n = words.size;
      setPanel({
        html: `<div class="title"><h1>Konec epizody 1</h1><p>V deníku máš ${n} slov. Další epizoda: stránka 2.</p></div>`,
        hint: "Klepni pro nové hraní (deník zůstane)"
      });
      waitTap(() => { idx = 0; el.dark.style.opacity = 1; el.room.classList.add("blurry"); document.querySelector("#anna").classList.add("hidden"); run(); });
    }
  };

  function run() {
    const s = EP.steps[idx];
    if (!s) return;
    handlers[s.t](s);
  }

  // ---------- deník ----------
  function openDiary() {
    el.wordList.innerHTML = "";
    if (!words.size) {
      el.wordList.innerHTML = '<li><span class="empty">Zatím prázdný. První slovo přijde brzy.</span></li>';
    }
    words.forEach((cz, en) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="en">${esc(en)}</span><span>${esc(cz)}</span>`;
      li.addEventListener("click", () => speak(en));
      el.wordList.appendChild(li);
    });
    el.diary.hidden = false;
  }
  $("#diaryBtn").addEventListener("click", openDiary);
  $("#diaryClose").addEventListener("click", () => { el.diary.hidden = true; });

  const soundBtn = $("#soundBtn");
  function paintSound() { soundBtn.textContent = soundOn ? "🔊" : "🔇"; }
  soundBtn.addEventListener("click", () => { soundOn = !soundOn; persist(); paintSound(); if (!soundOn) { try { speechSynthesis.cancel(); } catch (e) {} } });

  // ---------- start ----------
  el.room.classList.add("blurry");
  updateCount(); paintSound();
  run();
})();
