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
  const done = new Set(saved.done || []);   // dokončené kapitoly

  function persist() { store.save({ words: Object.fromEntries(words), sound: soundOn, done: [...done] }); }

  // Kapitoly deníku. Každá kapitola je lekce angličtiny. Zatím je hotová jen první.
  const CHAPTERS = [
    { id: "ep1", ic: "🛏️", t: "Probuzení", d: "Lekce 1: pozdrav, jméno, tělo a věci v pokoji, ano a ne", intro: "Ticho. Beton. Jedna žárovka. Někdo mluví a já mu nerozumím. Nevím, kdo jsem ani který je rok." },
    { id: "c2", ic: "🏠", intro: "Dům, který znám a neznám zároveň. Na lednici visí fotka. Poznávám v ní někoho?", t: "Domov", d: "Lekce 2: rodina, dům, každodenní věci", after: "ep1" },
    { id: "c3", ic: "🎂", intro: "Svíčky na dortu. Všichni zpívají. Já se snažím vybavit, kolik mi je.", t: "Narozeniny", d: "Lekce 3: oslavy, dárky, věk a přání", after: "c2" },
    { id: "c4", ic: "👕", intro: "Kabát, který nepoznávám. Boty o dvě čísla větší. Co jsem nosil dřív? A co teď přežije zimu?", t: "Oblečení", d: "Lekce 4: oblečení, velikosti, barvy, zkoušení a nakupování", after: "c3" },
    { id: "c5", ic: "🎄", intro: "Světýlka a stůl plný lidí. Jedno místo je prázdné a nikdo o něm nemluví.", t: "Vánoce", d: "Lekce 5: svátky, tradice, rodina", after: "c4" },
    { id: "c6", ic: "💼", intro: "Stůl, který je můj. Hromada papírů. A pocit, že jsem unavený už hodně dlouho.", t: "Práce", d: "Lekce 6: kolegové, úkoly, únava", after: "c5" },
    { id: "c7", ic: "🎞️", intro: "Stránka je slepená. Něco se vrací dřív, než chci.", t: "Vzpomínka", d: "Flashback: něco se vrací", after: "c6" },
    { id: "c8", ic: "🌑", intro: "Tma, která nemá dno. A hlas, který zná moje jméno.", t: "Noční můra", d: "Strach, který nemá jméno", after: "c7" }
  ];
  const isOpen = (c) => c.id === "ep1" || (c.after && done.has(c.after) && !!window["EPISODE_" + c.id]);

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
      const lw = w.toLowerCase(), k = words.has(lw) || ALWAYS_KNOWN.has(lw);
      const st = k && window.MEM && !ALWAYS_KNOWN.has(lw) ? MEM.state(lw) : null; // zapomínání: slábnoucí a zapomenutá slova se opět rozmazávají
      return `<span class="${!k || st === "forgotten" ? "unk" : st === "fading" ? "known fade" : "known"}">${esc(w)}</span>`;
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
    if (window.MEM) MEM.touch(en);
    toast(`📖 Nové slovo: ${en} = ${cz}`);
    return true;
  }
  function updateCount() { el.count.textContent = words.size; const c2 = document.getElementById("count2"); if (c2) c2.textContent = words.size; }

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

    // Kostkovaná místnost: pohyb klepnutím, věci a lidé spouštějí věty a rozhovory
    walk() {
      advance = null; hotHandler = null;
      // přežití: voda a teplo pomalu klesají, nic smrtelného. Nízká hodnota prozradí nové slovo.
      const hud = document.getElementById("needs"), bars = { water: hud.querySelector(".water i"), warm: hud.querySelector(".warm i") };
      const warned = {}; needs.water = 75; needs.warm = 70; hud.hidden = false;
      const paintNeeds = () => { bars.water.style.width = needs.water + "%"; bars.warm.style.width = needs.warm + "%"; hud.querySelector(".water").classList.toggle("low", needs.water < 25); hud.querySelector(".warm").classList.toggle("low", needs.warm < 25); };
      paintNeeds();
      clearInterval(needsTimer);
      needsTimer = setInterval(() => {
        needs.water = Math.max(0, needs.water - 1.5); needs.warm = Math.max(0, needs.warm - 1); paintNeeds();
        if (needs.water < 25 && !warned.water) { warned.water = 1; addWord("thirsty", "žíznivý"); toast("Jsem žíznivý. Potřebuju vodu."); speak("I am thirsty."); }
        if (needs.warm < 25 && !warned.warm) { warned.warm = 1; addWord("cold", "studený"); toast("Je mi zima. Potřebuju přikrývku."); speak("I am cold."); }
      }, 3000);
      scene.begin({
        addWord, hasWord: (e) => words.has(e), speak, render: renderEnglish, esc, toast, setPanel,
        choicesEl: el.choices, hintEl: el.hint,
        give(o) { Object.entries(o).forEach(([k, v]) => { needs[k] = Math.min(100, needs[k] + v); if (needs[k] > 40) warned[k] = 0; }); paintNeeds(); },
        onNotebook() {
          stopNeeds();
          pulse(null);
          el.nbText.innerHTML = renderEnglish(EP.notebookText);
          el.nbPage.hidden = false;
          $("#notebookClose").onclick = () => {
            el.nbPage.hidden = true; scene.stop();
            setPanel({ html: "Moje písmo. Poznávám ho. Ale nerozumím ani jednomu slovu, které jsem sám napsal. Musím se to naučit.", inner: true, hint: "▶" });
            waitTap();
          };
        }
      });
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
      done.add("ep1"); persist();
      waitTap(() => { resetScene(); openDiary("ch"); });
    }
  };

  let scene = null;
  const needs = { water: 75, warm: 70 };
  let needsTimer = null;
  function stopNeeds() { clearInterval(needsTimer); const h = document.getElementById("needs"); if (h) h.hidden = true; }
  function resetScene() {
    stopNeeds();
    idx = 0; advance = null; hotHandler = null; showGesture(null); pulse(null);
    el.dark.style.opacity = 1; el.room.classList.add("blurry"); el.room.classList.remove("interactive");
    if (scene) scene.stop();
    scene = WALK.mount(el.room, window.ROOM1);
    setPanel({ html: "", hint: "" });
  }
  let chapterOn = false;
  function startChapter() { chapterOn = true; el.diary.hidden = true; resetScene(); run(); }

  function run() {
    const s = EP.steps[idx];
    if (!s) return;
    handlers[s.t](s);
  }

  // ---------- deník ----------
  let picked = null;
  function renderChapters() {
    const ol = $("#chapterList"); ol.innerHTML = ""; $("#intro").hidden = true; ol.hidden = false; $("#playBtn").hidden = false;
    CHAPTERS.forEach((c, i) => {
      const li = document.createElement("li");
      const st = done.has(c.id) ? "done" : isOpen(c) ? "open" : "locked";
      li.className = "instax " + st + (i % 2 ? " r" : " l");
      li.innerHTML = `<div class="photo"><span>${c.ic || "📄"}</span>${st === "locked" ? '<b class="lk">🔒</b>' : ""}${st === "done" ? '<b class="ok">✓</b>' : ""}</div>
        <div class="cap"><span class="no">${i + 1}.</span> ${esc(st === "locked" && i > 3 ? "???" : c.t)}</div>`;
      li.addEventListener("click", () => { if (st === "locked") { li.classList.add("shake"); setTimeout(() => li.classList.remove("shake"), 350); toast("Tuhle stránku zatím nejde přečíst."); } else showIntro(c, i); });
      ol.appendChild(li);
    });
    const next = CHAPTERS.find((c) => isOpen(c) && !done.has(c.id)) || CHAPTERS[0];
    $("#playBtn").innerHTML = done.has(next.id) ? `▶ Hrát znovu<small>Kapitola 1: ${esc(next.t)}</small>` : `▶ ${words.size ? "Pokračovat" : "Hrát"}<small>Kapitola ${CHAPTERS.indexOf(next) + 1}: ${esc(next.t)}</small>`;
  }
  function showIntro(c, i) {
    picked = c; $("#chapterList").hidden = true; $("#playBtn").hidden = true;
    const box = $("#intro"); box.hidden = false;
    box.innerHTML = `<div class="instax big"><div class="photo"><span>${c.ic || "📄"}</span></div><div class="cap"><span class="no">${i + 1}.</span> ${esc(c.t)}</div></div>
      <p class="introtxt">${esc(c.intro || "")}</p><p class="sub">${esc(c.d)}</p>
      <button class="play" id="introGo">📖 Číst zápis</button><button class="ghost back" id="introBack">◀ Zpět na stránky</button>`;
    $("#introGo").addEventListener("click", startChapter); $("#introBack").addEventListener("click", renderChapters);
  }
  function tab(which) {
    $("#paneCh").hidden = which !== "ch"; $("#paneWd").hidden = which !== "wd"; if (which === "ch") renderChapters();
    $("#tabCh").classList.toggle("on", which === "ch"); $("#tabWd").classList.toggle("on", which === "wd");
  }
  $("#tabCh").addEventListener("click", () => tab("ch"));
  $("#tabWd").addEventListener("click", () => tab("wd"));
  $("#playBtn").addEventListener("click", startChapter);

  function openDiary(which) {
    tab(typeof which === "string" ? which : "wd"); $("#diaryClose").hidden = !chapterOn;
    el.wordList.innerHTML = "";
    if (!words.size) {
      el.wordList.innerHTML = '<li><span class="empty">Zatím prázdný. První slovo přijde brzy.</span></li>';
    }
    words.forEach((cz, en) => {
      const li = document.createElement("li");
      const st = window.MEM ? MEM.state(en) : null, sv = window.MEM ? MEM.strength(en) : null;
      li.innerHTML = `<span class="en">${esc(en)}</span><span>${esc(cz)}</span>` + (sv === null ? "" : `<span class="mem ${st}" title="${st === "strong" ? "pamatuješ" : st === "fading" ? "slábne" : "zapomenuto"}"><i style="width:${Math.round(sv * 100)}%"></i></span>`);
      li.addEventListener("click", () => speak(en));
      el.wordList.appendChild(li);
    });
    el.diary.hidden = false;
  }
  $("#diaryBtn").addEventListener("click", () => openDiary("wd"));
  $("#diaryClose").addEventListener("click", () => { el.diary.hidden = true; });

  const soundBtn = $("#soundBtn");
  function paintSound() { soundBtn.textContent = soundOn ? "🔊" : "🔇"; }
  soundBtn.addEventListener("click", () => { soundOn = !soundOn; persist(); paintSound(); if (!soundOn) { try { speechSynthesis.cancel(); } catch (e) {} } });

  // ---------- start ----------
  el.room.classList.add("blurry");
  scene = WALK.mount(el.room, window.ROOM1);
  updateCount(); paintSound();
  openDiary("ch");   // hra začíná v deníku: jedno klepnutí na Hrát
})();
