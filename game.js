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
  // svět po probuzení: otevřený poklop, díly, opravené místnosti, výpravy, bestiář, kde hráč je
  const world = Object.assign({ hatch: false, parts: 0, fixed: [], lvl: {}, gear: {}, trips: {}, beasts: [], comic: false, loc: "room", seen: {}, bag: {}, store: {}, xp: 0, plv: 1, perks: { hp: 0, aim: 0, ap: 0 }, tripNo: 0 }, saved.world || {});
  if (done.has("ep1")) world.hatch = true;
  if (world.parts > 0) { world.store.scrap = (world.store.scrap || 0) + world.parts; world.parts = 0; if (!words.has("scrap")) words.set("scrap", "šrot"); }   // starší uložení: díly -> šrot ve skladu

  function persist() { store.save({ words: Object.fromEntries(words), sound: soundOn, done: [...done], world }); }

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

  // Výslovnost: nahrávky přirozeným hlasem (audiopack/, viz tools/tts). Když nahrávka chybí, použije se nejlepší hlas prohlížeče.
  const audioKey = (t) => String(t).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9?' ]+/g, " ").replace(/\s+/g, " ").trim();
  let player = null, bestVoice = null;
  function pickVoice() {
    try {
      const vs = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
      const pref = [/natural|neural/i, /premium|enhanced/i, /google us english/i, /samantha|ava|allison|aria|jenny|zoe/i, /en[-_]us/i];
      for (const re of pref) { const v = vs.find((x) => re.test(x.name) || re.test(x.lang)); if (v) return v; }
      return vs[0] || null;
    } catch (e) { return null; }
  }
  try { if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { bestVoice = pickVoice(); }; } catch (e) { /* nic */ }
  function tts(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      bestVoice = bestVoice || pickVoice(); if (bestVoice) u.voice = bestVoice;
      u.lang = (bestVoice && bestVoice.lang) || "en-US"; u.rate = 0.85;
      speechSynthesis.speak(u);
    } catch (e) { /* bez zvuku */ }
  }
  function speak(text) {
    if (!soundOn || !text) return;
    const e = window.AUDIO && window.AUDIO[audioKey(text)];
    if (!e) return tts(text);
    if (packs[e[0]]) return playClip(text, e);                     // balíček už je načtený: hrát hned (iPhone chce přehrát v rámci klepnutí)
    loadPack(e[0]).then(() => playClip(text, e)).catch(() => tts(text));
  }
  // balíčky s nahrávkami: načtou se na pozadí hned po startu
  const packs = [], packP = [], clipUrl = {};
  function loadPack(i) {
    if (!packP[i]) packP[i] = fetch(window.AUDIO_PACKS[i]).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => { packs[i] = b; return b; });
    return packP[i];
  }
  function playClip(text, e) {
    try {
      const k = e.join(":");
      if (!clipUrl[k]) clipUrl[k] = URL.createObjectURL(new Blob([packs[e[0]].slice(e[1], e[1] + e[2])], { type: "audio/mpeg" }));
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (!player) player = new Audio();
      player.pause(); player.src = clipUrl[k];
      const p = player.play(); if (p && p.catch) p.catch(() => tts(text));
    } catch (er) { tts(text); }
  }
  try { if (window.AUDIO_PACKS) setTimeout(() => window.AUDIO_PACKS.forEach((_, i) => loadPack(i).catch(() => {})), 300); } catch (er) { /* bez nahrávek */ }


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
    if (world.hatch) gainXP(2);
    return true;
  }
  function updateCount() { el.count.textContent = words.size; const c2 = document.getElementById("count2"); if (c2) c2.textContent = words.size; }

  function setPanel({ who = "", html = "", inner = false, hint = "" }) {
    el.who.textContent = who;
    el.line.className = inner ? "inner" : "";
    el.line.innerHTML = html;
    el.choices.innerHTML = "";
    el.hint.textContent = hint;
    const dt = document.getElementById("detail"); if (dt) { dt.hidden = true; dt.innerHTML = ""; dt.onclick = null; }
  }
  function setDetail(svg, opts) {
    const dt = document.getElementById("detail"); if (!dt) return;
    opts = opts || {};
    dt.onclick = (e) => { e.stopPropagation(); dt.hidden = true; };   // klepnutí na zvětšeninu ji zavře (klávesnice si nastaví vlastní)
    dt.innerHTML = svg || ""; dt.hidden = !svg;
    dt.className = (opts.top ? "top" : "") + (opts.tall ? " tall" : "");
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
      window.ROOM1.idle = wakeMsg || (world.hatch ? "Můj pokoj. Tady jsem se probudil. Poklop teď vede ven do trezoru." : IDLE0);
      // přežití: voda a teplo pomalu klesají, nic smrtelného. Nízká hodnota prozradí nové slovo.
      const hud = document.getElementById("needs"), bars = { water: hud.querySelector(".water i"), warm: hud.querySelector(".warm i") };
      const warned = {}; needs.water = 75; needs.warm = 70; hud.hidden = !!world.hatch;
      const paintNeeds = () => { bars.water.style.width = needs.water + "%"; bars.warm.style.width = needs.warm + "%"; hud.querySelector(".water").classList.toggle("low", needs.water < 25); hud.querySelector(".warm").classList.toggle("low", needs.warm < 25); };
      paintNeeds();
      clearInterval(needsTimer);
      if (!world.hatch) needsTimer = setInterval(() => {
        needs.water = Math.max(0, needs.water - 1.5); needs.warm = Math.max(0, needs.warm - 1); paintNeeds();
        if (needs.water < 25 && !warned.water) { warned.water = 1; addWord("thirsty", "žíznivý"); toast("Jsem žíznivý. Potřebuju vodu."); speak("I am thirsty."); }
        if (needs.warm < 25 && !warned.warm) { warned.warm = 1; addWord("cold", "studený"); toast("Je mi zima. Potřebuju přikrývku."); speak("I am cold."); }
      }, 3000);
      scene.begin(Object.assign(baseApi(), {
        onSeen(oid) { const a = world.seen.room || (world.seen.room = []); if (!a.includes(oid)) { a.push(oid); persist(); } },
        idleExtra(objs) { testButton(objs, window.ROOM1.self, "Můj pokoj"); },
        doorOpen: () => world.hatch,
        leave: () => goVault(),
        give(o) { Object.entries(o).forEach(([k, v]) => { needs[k] = Math.min(100, needs[k] + v); if (needs[k] > 40) warned[k] = 0; }); paintNeeds(); },
        onNotebook() {
          el.nbText.innerHTML = renderEnglish(EP.notebookText);
          el.nbPage.hidden = false;
          $("#notebookClose").onclick = () => { el.nbPage.hidden = true; };
        },
        finish() {
          stopNeeds();
          setTimeout(() => {
            scene.stop();
            setPanel({ html: "Zámek cvakl. Poklop se pomalu otevírá. Za ním je tma a studený vzduch.", inner: true, hint: "▶" });
            waitTap(() => {
              advance = null;
              world.hatch = true; done.add("ep1"); persist(); updateParts();
              goVault(true);
            });
          }, 900);
        }
      }));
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
      done.add("ep1"); persist(); inRoom = false;
      waitTap(() => { resetScene(); openDiary("ch"); });
    }
  };

  let scene = null, wakeMsg = null;
  const IDLE0 = window.ROOM1.idle;
  let mode = "room";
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
  let chapterOn = true;          // deník jde vždy zavřít, hra běží pod ním
  let inRoom = false;
  // Hra začíná rovnou v místnosti: probuzení = tma se pomalu rozplyne, pak se dá chodit.
  function enterRoom() {
    mode = "room"; world.loc = "room"; persist(); setPlace(world.hatch ? "Můj pokoj" : "Probuzení");
    window.ROOM1.seen = (world.seen.room || []).slice();
    el.diary.hidden = true; resetScene();
    idx = Math.max(0, EP.steps.findIndex((s) => s.t === "walk"));
    inRoom = true;
    el.dark.style.transition = "opacity 1.8s ease"; el.room.style.transition = "filter 1.8s ease";
    requestAnimationFrame(() => requestAnimationFrame(() => { el.dark.style.opacity = 0; el.room.classList.remove("blurry"); }));
    run();
  }
  function startChapter() { enterRoom(); }

  function run() {
    const s = EP.steps[idx];
    if (!s) return;
    handlers[s.t](s);
  }


  // ======================================================================
  //  Trezor, výpravy na povrch, komiks a bestiář
  // ======================================================================
  const V = window.VAULT;
  function setPlace(t) { $("#place").textContent = t; }
  function updateParts() {
    const p = $("#parts"); if (!p) return;
    p.hidden = !world.hatch; p.querySelector("b").textContent = matCount(); paintLevel();
    const ib = $("#invBtn"); if (ib) ib.hidden = !world.hatch;
  }
  // ---------- předměty: batoh (výprava) a sklad (doma). Použít jde jen přeložený předmět ----------
  const IT = window.ITEMS || {};
  const itemKnown = (id) => !!IT[id] && words.has(IT[id].en);
  const have = (id) => itemKnown(id) ? (world.store[id] || 0) : 0;
  function matCount() { return Object.entries(world.store).reduce((a, [id, n]) => a + (IT[id] && IT[id].kind === "mat" && itemKnown(id) ? n : 0), 0); }
  function useMats(n) {      // opravy místností: vezme n materiálů, nejdřív těch, kterých mám nejvíc
    while (n > 0) {
      const c = Object.entries(world.store).filter(([id, k]) => k > 0 && IT[id] && IT[id].kind === "mat" && itemKnown(id)).sort((a, b) => b[1] - a[1])[0];
      if (!c) break; world.store[c[0]]--; if (!world.store[c[0]]) delete world.store[c[0]]; n--;
    }
  }
  function useItems(req) { Object.entries(req || {}).forEach(([id, n]) => { world.store[id] -= n; if (world.store[id] <= 0) delete world.store[id]; }); }
  const hasItems = (req) => Object.entries(req || {}).every(([id, n]) => have(id) >= n);
  function bagAdd(ids) { ids.forEach((id) => { world.bag[id] = (world.bag[id] || 0) + 1; }); persist(); }
  function unloadBag() {
    const list = Object.entries(world.bag); if (!list.length) return "";
    list.forEach(([id, n]) => { world.store[id] = (world.store[id] || 0) + n; }); world.bag = {}; persist(); updateParts();
    return list.map(([id, n]) => (itemKnown(id) ? IT[id].cz : IT[id].en.toUpperCase() + " (?)") + (n > 1 ? " ×" + n : "")).join(", ");
  }
  function itemLabel(id) { const it = IT[id]; return itemKnown(id) ? `${it.en.toUpperCase()} · ${it.cz}` : `${it.en.toUpperCase()} · ???`; }
  function openInv() {
    const ov = $("#inv"), box = $("#invBody"), out = mode === "out";
    const draw = () => {
      const lists = out ? [["Batoh", world.bag, "Co najdu, nesu domů. Když padnu, batoh je pryč."]] : [["Sklad", world.store, "Z přeložených předmětů můžu v dílně opravovat a vyrábět."], ["Batoh", world.bag, ""]];
      let h = `<h2 class="ink">${out ? "Batoh" : "Sklad"}</h2>`;
      if (!out) h += `<p class="sub">Materiál na opravy místností: <b>${matCount()}</b> (jen přeložené).</p>`;
      lists.forEach(([title, bag, note], li) => {
        const ids = Object.keys(bag).filter((id) => bag[id] > 0 && IT[id]);
        if (li > 0 && !ids.length) return;
        if (lists.length > 1) h += `<h3 class="ghead">${title}</h3>`;
        if (note) h += `<p class="sub small">${note}</p>`;
        h += ids.length ? `<div class="items">` + ids.map((id) => `<div class="item${itemKnown(id) ? "" : " unknown"}" data-i="${id}"><img src="${IT[id].icon}" alt=""><b>${bag[id] > 1 ? "×" + bag[id] : ""}</b><span>${esc(itemLabel(id))}</span>${itemKnown(id) ? (IT[id].note ? `<small>${esc(IT[id].note)}</small>` : "") : `<button class="tr" data-t="${id}">Přeložit</button>`}</div>`).join("") + `</div>` : `<p class="sub">Prázdno.</p>`;
      });
      box.innerHTML = h;
      box.querySelectorAll(".item").forEach((d) => d.addEventListener("click", () => speak(IT[d.dataset.i].en)));
      box.querySelectorAll(".tr").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); translate(b.dataset.t); }));
    };
    const translate = (id) => {
      const it = IT[id], opts = shuffle([it.cz, ...shuffle(Object.values(IT).map((x) => x.cz).filter((c) => c !== it.cz)).slice(0, 2)]);
      box.innerHTML = `<h2 class="ink">Přeložit</h2><div class="qimg tri"><img src="${it.icon}" alt=""></div><p class="qword">${esc(it.en)}</p><p class="qhow">Co to je česky?</p><div class="qopts"></div>`;
      speak(it.en);
      opts.forEach((o) => { const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => { if (o === it.cz) { b.classList.add("right"); addWord(it.en, it.cz); beep(990, 90); updateParts(); setTimeout(draw, 650); } else { b.classList.add("wrong"); b.disabled = true; beep(180, 120); } };
        box.querySelector(".qopts").appendChild(b); });
    };
    draw(); ov.hidden = false;
    $("#invClose").onclick = () => { ov.hidden = true; };
  }

  // ---------- zkouška z gramatiky ----------
  function openGram(topic, title, onPass) {
    const T = window.GRAM[topic], q = $("#quiz"), box = $("#quizBody"); q.hidden = false;
    const qs = shuffle(T.q.slice()).slice(0, 3).map((x) => ({ t: "q", d: x }));
    qs.splice(2, 0, { t: "build", d: shuffle(T.build.slice())[0] });
    qs.push({ t: "type", d: shuffle(T.type.slice())[0] });
    let i = 0, ok = 0;
    box.innerHTML = `<h2 class="ink">Zkouška</h2><p class="sub">${esc(title)}</p><h3 class="ghead">${esc(T.name)}</h3><div class="rule">${T.rule}</div>
      <p class="sub small">5 otázek. Projdeš se 4 správnými odpověďmi. Když to nevyjde, předměty zůstanou a můžeš to zkusit znovu.</p><button class="play" id="gGo">Začít zkoušku</button>`;
    $("#gGo").onclick = ask;
    $("#quizClose").onclick = () => { q.hidden = true; };
    const head = () => `<h2 class="ink">Zkouška</h2><p class="sub">${esc(T.name)} · ${i + 1} z ${qs.length}</p>`;
    const next = (good, full) => { if (good) { ok++; beep(990, 90); } else beep(180, 160); if (full) speak(full); setTimeout(() => { i++; ask(); }, good ? 900 : 2200); };
    function ask() {
      if (i >= qs.length) return finish();
      const it = qs[i];
      if (it.t === "q") {
        const [sent, right, wrong, cz] = it.d, full = sent.replace("___", right);
        box.innerHTML = head() + `<p class="gsent">${esc(sent).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cz || "")}</p><div class="qopts"></div>`;
        shuffle([right, ...wrong]).forEach((o) => { const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
          b.onclick = () => { if (box.dataset.lock === "1") return; box.dataset.lock = "1"; const g = o === right; b.classList.add(g ? "right" : "wrong");
            if (!g) [...box.querySelectorAll(".qopts button")].forEach((x) => { if (x.textContent === right) x.classList.add("right"); });
            box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>`; setTimeout(() => { box.dataset.lock = "0"; }, 50); next(g, full); };
          box.querySelector(".qopts").appendChild(b); });
      } else if (it.t === "build") {
        const [cz, en, extra] = it.d, target = en.split(" "), tiles = shuffle(target.concat(extra));
        const pick = [];
        box.innerHTML = head() + `<p class="qhow">Slož anglicky:</p><p class="gsent cz">${esc(cz)}</p><div class="gline" id="gLine"></div><div class="gtiles" id="gTiles"></div><button class="play" id="gChk">Zkontrolovat</button>`;
        const paint = () => {
          $("#gLine").innerHTML = pick.map((k, j) => `<button class="tile on" data-j="${j}">${esc(tiles[k])}</button>`).join("") || `<span class="ph">klepni na slova dole</span>`;
          $("#gTiles").innerHTML = tiles.map((w, k) => `<button class="tile${pick.includes(k) ? " used" : ""}" data-k="${k}"${pick.includes(k) ? " disabled" : ""}>${esc(w)}</button>`).join("");
          $("#gLine").querySelectorAll("[data-j]").forEach((b) => b.onclick = () => { pick.splice(+b.dataset.j, 1); paint(); });
          $("#gTiles").querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { pick.push(+b.dataset.k); speak(tiles[+b.dataset.k]); paint(); });
        };
        paint();
        $("#gChk").onclick = () => { const said = pick.map((k) => tiles[k]).join(" "); const g = said.toLowerCase() === en.toLowerCase();
          $("#gLine").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(g ? en : en + "  (ne: " + (said || "…") + ")")}</span>`; $("#gChk").disabled = true; next(g, en + "."); };
      } else {
        const [sent, right] = it.d, base = sent.match(/\(([^)]+)\)/), clean = sent.replace(/\s*\([^)]*\)/, "");
        box.innerHTML = head() + `<p class="qhow">Napiš chybějící slovo${base ? ` (základ: <b>${esc(base[1])}</b>)` : ""}:</p><p class="gsent">${esc(clean).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p>
          <input id="gIn" class="gin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="anglicky…"><button class="play" id="gChk">Zkontrolovat</button>`;
        const inp = $("#gIn"); setTimeout(() => inp.focus(), 100);
        const chk = () => { const v = inp.value.trim().toLowerCase().replace(/[’]/g, "'"), g = v === right.toLowerCase(), full = clean.replace("___", right);
          box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>${g ? "" : `<br><small>napsal jsem: ${esc(v || "…")}</small>`}`; $("#gChk").disabled = true; inp.disabled = true; next(g, full); };
        $("#gChk").onclick = chk; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") chk(); });
      }
    }
    function finish() {
      const pass = ok >= 4;
      box.innerHTML = `<h2 class="ink">Zkouška</h2><p class="sub">${esc(T.name)}</p><p class="qscore">${ok} / ${qs.length}</p>
        <p class="qhow">${pass ? "Prošel jsem. Funguje to." : "Ještě ne. Zopakuju si pravidlo a zkusím to znovu."}</p>${pass ? "" : `<div class="rule">${T.rule}</div>`}
        <button class="play" id="gDone">${pass ? "Hotovo" : "Zkusit znovu"}</button>`;
      $("#gDone").onclick = () => { if (pass) { q.hidden = true; gainXP(25); onPass && onPass(); } else openGram(topic, title, onPass); };
    }
  }

  // ---------- zkušenosti a úrovně postavy ----------
  // XP: nové slovo 2, testík 2 za správnou odpověď, zkouška z gramatiky 25, prozkoumaná obrazovka 20,
  // oprava místnosti 30, vylepšení 40, výbava 25, zabitý nepřítel podle druhu a úrovně (FOES.xp).
  // Úroveň: celkem potřeba 30 * L * (L + 1) XP (60, 180, 360, 600…). Každá úroveň +1 život a jeden bonus na výběr.
  const xpTotal = (L) => 30 * L * (L + 1);
  let pendingUp = 0;
  function flushLevelUp() { if (pendingUp) { const n = pendingUp; pendingUp = 0; setTimeout(() => levelUp(n), 1400); } }
  const PERKS = [
    ["hp", "Tvrdá kůže", "+3 životy", "heart"], ["aim", "Pevná ruka", "+5 % k přesnosti", "aim"], ["ap", "Rychlé nohy", "+1 akční bod v boji", "turtle"]
  ];
  function gainXP(n) {
    if (!n) return;
    world.xp += n; let up = 0;
    while (world.xp >= xpTotal(world.plv)) { world.plv++; up++; }
    persist(); paintLevel();
    if (up) { if (fightCtl) pendingUp += up; else setTimeout(() => levelUp(up), 900); }   // během boje se volba bonusu odloží
  }
  function paintLevel() { const b = $("#lvBtn"); if (!b) return; b.hidden = !world.hatch; b.querySelector("b").textContent = world.plv; }
  function levelUp(n) {
    const ov = $("#inv"), box = $("#invBody");
    beep(660, 90); setTimeout(() => beep(880, 90), 120); setTimeout(() => beep(1320, 200), 240);
    box.innerHTML = `<h2 class="ink">Nová úroveň!</h2><p class="lvbig">${world.plv}</p><p class="sub">Angličtina mě posouvá. Životy +1. Vyber si jeden bonus:</p><div class="perks"></div>`;
    PERKS.forEach(([id, name, what, ico]) => {
      if (id === "ap" && world.perks.ap >= 3) return;
      const b = document.createElement("button"); b.className = "perk";
      b.innerHTML = `<img src="art/ico/${ico}.webp" alt=""><b>${esc(name)}</b><small>${esc(what)}</small>`;
      b.onclick = () => { world.perks[id] = (world.perks[id] || 0) + 1; persist(); toast(`${name}: ${what}`); if (n > 1) levelUp(n - 1); else ov.hidden = true; };
      box.querySelector(".perks").appendChild(b);
    });
    $("#invClose").onclick = () => { ov.hidden = true; };
    ov.hidden = false;
  }
  function charStats() {
    return { maxhp: 12 + (world.plv - 1) + world.perks.hp * 3, ap: 8 + world.perks.ap, aim: world.perks.aim * 5 };
  }
  function openChar() {
    const ov = $("#inv"), box = $("#invBody"), c = charStats(), cur = xpTotal(world.plv - 1 || 0) * (world.plv > 1 ? 1 : 0), nxt = xpTotal(world.plv);
    const pct = Math.round(100 * (world.xp - cur) / (nxt - cur));
    box.innerHTML = `<h2 class="ink">Postava</h2><p class="lvbig">${world.plv}</p><p class="sub">Úroveň ${world.plv}. Zkušenosti ${world.xp} / ${nxt}.</p>
      <div class="cond"><span>XP</span><div class="gauge"><i class="hi" style="width:${pct}%"></i></div><b>${pct} %</b></div>
      <ul class="rwords"><li><b>Životy</b> <span>${c.maxhp}</span></li><li><b>Akční body</b> <span>${c.ap}</span></li><li><b>Přesnost navíc</b> <span>+${c.aim} %</span></li>
      <li><b>Slova</b> <span>${words.size}</span></li>${PERKS.filter(([id]) => world.perks[id]).map(([id, name, what]) => `<li><b>${esc(name)} ×${world.perks[id]}</b> <span>${esc(what)}</span></li>`).join("")}</ul>
      <p class="sub small">Zkušenosti dostávám za nová slova, testíky, zkoušky z gramatiky, průzkum, opravy a boj. Nepřátelé, kteří se vracejí, jsou silnější podle mé úrovně a podle toho, jak daleko od trezoru jsem.</p>`;
    $("#invClose").onclick = () => { ov.hidden = true; };
    ov.hidden = false;
  }

  function baseApi() {
    return { addWord, hasWord: (e) => words.has(e), speak, render: renderEnglish, esc, toast, setPanel, setDetail, choicesEl: el.choices, hintEl: el.hint };
  }
  function fadeSwap(fn) {
    el.dark.style.transition = "opacity .45s ease"; el.dark.style.opacity = 1;
    setTimeout(() => { fn(); el.room.classList.remove("blurry"); requestAnimationFrame(() => requestAnimationFrame(() => { el.dark.style.opacity = 0; })); }, 460);
  }
  const fixed = (id) => world.fixed.includes(id);
  const alive = (en) => words.has(en) && (!window.MEM || MEM.state(en) !== "forgotten");
  const ROMAN = ["", "I", "II", "III", "IV"];
  const lvl = (r) => r.open ? 1 : fixed(r.id) ? (world.lvl[r.id] || 1) : 0;
  // slova místnosti pro úrovně 1..L
  const wordsUpTo = (r, L) => (r.words || []).concat(...(r.levels || []).slice(0, Math.max(0, L - 1)).map((l) => l.words));
  const knownIn = (r, L) => wordsUpTo(r, L || 1).filter(([en]) => alive(en));
  const nextLv = (r) => (r.levels || [])[lvl(r) - 1] || null;
  // kondice místnosti: jak silně si pamatuju její slova (0-100 %)
  function cond(r) {
    const ws = wordsUpTo(r, Math.max(1, lvl(r))).filter(([en]) => words.has(en));
    if (!ws.length || !window.MEM) return 100;
    return Math.round(100 * ws.reduce((a, [en]) => { const st = MEM.strength(en); return a + Math.min(1, st === null ? 1 : st); }, 0) / ws.length);
  }
  function canUp(r) { const L = nextLv(r); return !!L && lvl(r) > 0 && matCount() >= L.parts && knownIn(r, lvl(r) + 1).length >= L.need && cond(r) >= L.cond; }
  function roomState(r) {
    if (r.open || fixed(r.id)) return "open";
    if (r.requires && !fixed(r.requires)) return "locked";
    return knownIn(r, 1).length >= r.need && matCount() >= r.parts ? "ready" : "dark";
  }
  const lvInfo = (r) => { const L = lvl(r); return L <= 1 ? { name: "", gives: r.gives, lesson: r.lesson } : r.levels[L - 2]; };

  // čtení: rozmazaná slova jdou klepnutím odhalit (slovníček GLOSS + slova místností)
  const GL = Object.assign({}, window.GLOSS || {});
  V.rooms.forEach((r) => wordsUpTo(r, 9).forEach(([en, cz]) => { if (!GL[en]) GL[en] = cz; }));
  Object.values(window.GEAR || {}).forEach((g) => g.words.forEach(([en, cz]) => { if (!GL[en]) GL[en] = cz; }));
  function readable(node, rerender) {
    node.querySelectorAll(".unk, .fade").forEach((sp) => {
      sp.style.cursor = "pointer";
      sp.addEventListener("click", (ev) => {
        ev.stopPropagation(); const w = sp.textContent.toLowerCase(); speak(w);
        if (words.has(w)) { if (window.MEM) MEM.review(w, true); toast(`${w} = ${words.get(w)}`); rerender(); return; }
        if (GL[w]) { addWord(w, GL[w]); rerender(); } else toast("Tohle slovo zatím nepřečtu.");
      });
    });
  }

  // ---------- testík: obrazovka nebo místnost ----------
  // pool: [{en, cz, img}] ; vybere nejslabší slova, typy otázek: anglicky -> česky, česky -> anglicky, poslech, obrázek
  function openQuiz({ title, pool, n, onEnd }) {
    const seen = new Set(); pool = pool.filter((p) => !seen.has(p.en) && seen.add(p.en));
    const str = (en) => { const v = window.MEM && MEM.strength(en); return v === null || v === undefined ? 1 : v; };
    const items = shuffle(pool.slice().sort((a, b) => str(a.en) - str(b.en)).slice(0, Math.min(n || 10, pool.length)));
    const q = $("#quiz"), box = $("#quizBody"); q.hidden = false; box.scrollTop = 0;
    let i = 0, ok = 0; const miss = [];
    const others = (key, x) => shuffle([...new Set(pool.map((p) => p[key]).filter((a) => a !== x))]).slice(0, 2);
    const has = (en) => !!(window.AUDIO && window.AUDIO[audioKey(en)]);
    function ask() {
      if (i >= items.length) return finish();
      const it = items[i], types = ["en2cz", "cz2en"];
      if (soundOn && has(it.en)) types.push("listen");
      if (it.img) types.push("img", "img");
      const ty = types[Math.floor(Math.random() * types.length)];
      let prompt, key;
      if (ty === "en2cz") { prompt = `<p class="qword">${esc(it.en)}</p><p class="qhow">Co to znamená?</p>`; key = "cz"; }
      else if (ty === "cz2en") { prompt = `<p class="qword cz">${esc(it.cz)}</p><p class="qhow">Jak se to řekne anglicky?</p>`; key = "en"; }
      else if (ty === "listen") { prompt = `<button class="qlisten" id="qAgain"><img class="ico" src="art/ico/headphones.webp" alt=""></button><p class="qhow">Co slyšíš? Klepni a pustí se znovu.</p>`; key = "en"; }
      else { prompt = `<div class="qimg"><img src="${it.img}" alt=""></div><p class="qhow">Co to je, anglicky?</p>`; key = "en"; }
      const right = it[key], opts = shuffle([right, ...others(key, right)]);
      box.innerHTML = `<h2 class="ink">Testík</h2><p class="sub">${esc(title)} · ${i + 1} z ${items.length}</p>${prompt}<div class="qopts"></div>`;
      if (ty === "en2cz" || ty === "listen") speak(it.en);
      const ag = $("#qAgain"); if (ag) ag.onclick = () => speak(it.en);
      const wrap = box.querySelector(".qopts"); let done = false;
      opts.forEach((o) => {
        const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => {
          if (done) return; done = true;
          const good = o === right;
          if (window.MEM) MEM.review(it.en, good);
          if (good) { ok++; b.classList.add("right"); beep(990, 90); if (ty === "cz2en" || ty === "img") speak(it.en); }
          else { miss.push(it); b.classList.add("wrong"); [...wrap.children].forEach((x) => { if (x.textContent === right) x.classList.add("right"); }); beep(180, 160); speak(it.en); }
          setTimeout(() => { i++; ask(); }, good ? 750 : 1600);
        };
        wrap.appendChild(b);
      });
    }
    function finish() {
      const pct = items.length ? Math.round(100 * ok / items.length) : 0;
      box.innerHTML = `<h2 class="ink">Testík</h2><p class="sub">${esc(title)}</p>
        <p class="qscore">${ok} / ${items.length}</p><p class="qhow">${pct >= 90 ? "Výborně. Tohle sedí." : pct >= 60 ? "Dobrý. Pár slov ještě zopakuju." : "Slova se mi ještě pletou. Zkusím to znovu."}</p>
        ${miss.length ? `<ul class="rwords">${miss.map((m) => `<li><b>${esc(m.en)}</b> <span>${esc(m.cz)}</span></li>`).join("")}</ul>` : ""}
        <button class="play" id="qDone">Hotovo</button>`;
      box.querySelectorAll(".rwords li").forEach((li, k) => li.onclick = () => speak(miss[k].en));
      $("#qDone").onclick = () => { q.hidden = true; gainXP(ok * 2); if (onEnd) onEnd(ok, items.length); };
    }
    $("#quizClose").onclick = () => { q.hidden = true; if (onEnd) onEnd(ok, i); };
    ask();
  }
  // slova z obrazovky (místnost nebo povrch), která už znám
  function screenPool(objs, self) {
    const out = [], push = (en, cz, img) => { if (en && words.has(en)) out.push({ en, cz: words.get(en) || cz, img }); };
    objs.concat(self ? [self] : []).forEach((o) => {
      push(o.word, o.cz, o.kind ? `art/cu/${o.kind}.webp` : o.self || o === self ? "art/cu/self.webp" : null);
      (o.also || []).forEach(([e, c]) => push(e, c)); (o.props || []).forEach(([e, c]) => push(e, c));
    });
    return out;
  }
  function testButton(objs, self, title) {
    const pool = screenPool(objs, self); if (pool.length < 4) return;
    const b = document.createElement("button"); b.className = "trip test";
    b.innerHTML = `<img class="ico" src="art/ico/pencil.webp" alt=""> Testík z této obrazovky<small>${pool.length} slov, která už znám</small>`;
    b.addEventListener("click", (ev) => { ev.stopPropagation(); openQuiz({ title, pool, n: 10 }); });
    el.choices.appendChild(b);
  }

  // ---------- řez trezorem ----------
  let vsel = null, vlit = null;
  function renderVault() {
    const svg = el.room; svg.setAttribute("viewBox", "0 0 360 400");
    const sh = V.shaft, firstTrip = !(world.trips.out1 && world.trips.out1.done);
    let h = `<image href="art/vault_dark.webp" width="360" height="400" preserveAspectRatio="none"/><defs>`;
    V.rooms.forEach((r) => { h += `<clipPath id="cp-${r.id}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/></clipPath>`; });
    h += `</defs>`;
    V.rooms.forEach((r) => {
      if (roomState(r) !== "open") return;
      const L = lvl(r), weak = cond(r) < 50;
      h += `<image class="lit lv${L}${weak ? " flicker" : ""}${vlit === r.id ? " justlit" : ""}" href="art/vault_lit.webp" width="360" height="400" preserveAspectRatio="none" clip-path="url(#cp-${r.id})"/>`;
      if (L >= 2) h += `<rect class="glowlv lv${L}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" clip-path="url(#cp-${r.id})"/>`;
    });
    V.rooms.forEach((r) => {
      const st = roomState(r), L = lvl(r), lx = r.x + 6, ly = r.y + 13;
      h += `<text class="vlabel ${st}" x="${lx}" y="${ly}">${esc(r.name)}${L >= 2 ? " " + ROMAN[L] : ""}</text>`;
      if (st === "open" && r.words) { const c = cond(r); h += `<g class="vcond" transform="translate(${r.x + 6} ${r.y + 18})"><rect width="44" height="4" class="bg"/><rect width="${(44 * c / 100).toFixed(1)}" height="4" class="${c < 50 ? "low" : c < 75 ? "mid" : "hi"}"/></g>`; }
      if (st === "locked") h += `<image href="art/ico/lock.webp" x="${r.x + r.w / 2 - 11}" y="${r.y + r.h / 2 - 11}" width="22" height="22" opacity=".85"/>`;
      if (st === "ready" || (st === "open" && canUp(r))) h += `<g transform="translate(${r.x + r.w - 16} ${r.y + 16})"><g class="mark"><image href="art/ico/${st === "ready" ? "sparkle" : "star"}.webp" x="-11" y="-11" width="22" height="22"/></g></g>`;
      if (st === "open" && r.words && cond(r) < 50) h += `<image href="art/ico/bulb.webp" x="${r.x + r.w - 26}" y="${r.y + 4}" width="20" height="20" class="blink"/>`;
      h += `<rect class="vhit" data-v="${r.id}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`;
    });
    h += `<text class="vlabel open" x="${sh.x + 2}" y="${sh.y + 38}" transform="rotate(90 ${sh.x + 2} ${sh.y + 38})">Šachta nahoru</text>`;
    if (firstTrip) h += `<g transform="translate(${sh.x + sh.w / 2} ${sh.y + 14})"><g class="mark"><image href="art/ico/sparkle.webp" x="-12" y="-12" width="24" height="24"/></g></g>`;
    h += `<rect class="vhit" data-v="shaft" x="${sh.x - 6}" y="${sh.y - 34}" width="${sh.w + 14}" height="${sh.h + 34}"/>`;
    if (vsel) { const r = vsel === "shaft" ? { x: sh.x - 4, y: sh.y - 30, w: sh.w + 10, h: sh.h + 28 } : V.rooms.find((q) => q.id === vsel); if (r) h += `<rect class="vsel" x="${r.x + 2}" y="${r.y + 2}" width="${r.w - 4}" height="${r.h - 4}"/>`; }
    svg.innerHTML = h; vlit = null;
  }
  function vaultIdle(first) {
    vsel = null; renderVault();
    const t1 = world.trips.out1, ready = V.rooms.find((r) => roomState(r) === "ready"), up = V.rooms.find((r) => roomState(r) === "open" && canUp(r));
    const tired = V.rooms.find((r) => roomState(r) === "open" && r.words && cond(r) < 50);
    let t;
    if (first) t = "Za poklopem není venek. Je to trezor, postavený pro stovky lidí. Všude tma, sutiny a ticho. Jen šachta vpravo vede nahoru.";
    else if (!t1 || !t1.done) t = "Trezor. Tma, sutiny a ticho. Šachta vpravo vede nahoru na povrch.";
    else if (ready) t = `${ready.name}: mám dost dílů i slov. Můžu ji opravit.`;
    else if (up) t = `${up.name} se dá vylepšit. Mám díly, slova i kondici.`;
    else if (tired) t = `${tired.name}: světlo bliká. Slova odtud slábnou. Pomůže testík v místnosti.`;
    else if (fixed("dilna")) t = "Trezor žije. Na další opravy a vylepšení potřebuju díly a slova z povrchu.";
    else t = "Trezor. Na opravy potřebuju díly a slova z povrchu.";
    setPanel({ html: esc(t), inner: true, hint: "Klepni na místnost. Šachta vpravo vede na povrch. Proužek pod jménem místnosti je její kondice." });
  }
  function goVault(first) {
    const un = unloadBag(); if (un) setTimeout(() => toast("Do skladu: " + un), 900);
    wakeMsg = null; mode = "vault"; world.loc = "vault"; persist();
    stopNeeds(); if (scene) { scene.stop(); scene = null; }
    el.diary.hidden = true; inRoom = true;
    fadeSwap(() => { setPlace("Trezor"); vaultIdle(first); if (first) speak("Hello?"); });
  }
  el.room.addEventListener("click", (e) => {
    if (mode !== "vault") return;
    const hit = e.target.closest && e.target.closest("[data-v]"); if (!hit) return;
    const id = hit.dataset.v; vsel = id; renderVault();
    if (id === "shaft") return showTrips();
    const r = V.rooms.find((q) => q.id === id);
    if (r.id === "bunkr") return fadeSwap(() => enterRoom());
    if (roomState(r) === "open") return openRoomPage(r);
    showRepair(r);
  });

  function chip(en, cz, known) {
    const b = document.createElement("button"); b.className = "wchip" + (known ? " got" : " unk");
    b.innerHTML = known ? `<b>${esc(en)}</b><i>${esc(cz)}</i>` : "???";
    b.addEventListener("click", (ev) => { ev.stopPropagation(); if (known) speak(en); else toast("Tohle slovo ještě neznám. Najdu ho venku."); });
    return b;
  }
  function note(text, cls) { const d = document.createElement("div"); d.className = "sent note" + (cls ? " " + cls : ""); d.innerHTML = text; el.choices.appendChild(d); return d; }
  function reqLine(items) {
    const d = document.createElement("div"); d.className = "req";
    d.innerHTML = items.map(([ok, ico, t]) => `<span class="${ok ? "ok" : ""}"><img class="ico" src="art/ico/${ico}.webp" alt=""> ${t}</span>`).join("");
    return d;
  }
  function showRepair(r) {
    const st = roomState(r), k = knownIn(r, 1).length;
    setPanel({ html: esc(`${r.name}. Tma a sutiny.`), inner: true, hint: st === "locked" ? "" : esc(r.where) });
    if (st === "locked") { note("Bez dílny nemám čím opravovat. Nejdřív musím opravit dílnu."); return; }
    note(`Oprava dá: ${esc(r.gives)}`);
    el.choices.appendChild(reqLine([[matCount() >= r.parts, "gear", `díly ${Math.min(matCount(), r.parts)}/${r.parts}`], [k >= r.need, "book", `slova: ${esc(r.cat.toLowerCase())} ${Math.min(k, r.need)}/${r.need}`]]));
    const box = document.createElement("div"); box.className = "chips";
    r.words.forEach(([en, cz]) => box.appendChild(chip(en, cz, alive(en))));
    el.choices.appendChild(box);
    const b = document.createElement("button"); b.className = "fix"; b.innerHTML = st === "ready" ? "Opravit ▶" : "Zatím nejde opravit";
    b.disabled = st !== "ready";
    b.addEventListener("click", (ev) => { ev.stopPropagation(); doRepair(r); });
    el.choices.appendChild(b);
  }
  function doRepair(r) {
    useMats(r.parts); world.fixed.push(r.id); gainXP(30); world.lvl[r.id] = 1; persist(); updateParts();
    beep(520, 90); setTimeout(() => beep(780, 140), 160);
    vlit = r.id; vsel = null; renderVault();
    setPanel({ html: esc(`Bzučení, cvaknutí, světlo. ${r.name} žije.`), inner: true, hint: "" });
    speak("Light."); toast(r.id === "dilna" ? "Dílna: opraveno. Ve skříňce je stará výbava." : `${r.name}: opraveno`);
    setTimeout(() => openRoomPage(r), 1500);
  }
  function doUpgrade(r) {
    const L = nextLv(r); if (!L || !canUp(r)) return;
    useMats(L.parts); world.lvl[r.id] = lvl(r) + 1; gainXP(40); persist(); updateParts();
    beep(660, 90); setTimeout(() => beep(880, 90), 140); setTimeout(() => beep(1100, 160), 280);
    $("#roomPage").hidden = true; vlit = r.id; vsel = null; renderVault();
    setPanel({ html: esc(`${r.name}: ${L.name}. Úroveň ${ROMAN[lvl(r)]}.`), inner: true, hint: esc(L.gives) });
    toast(`${r.name} vylepšena: ${L.name}`);
    setTimeout(() => openRoomPage(r), 1500);
  }

  // ---------- stránka opravené místnosti: kondice, testík, lekce, slova, vylepšení ----------
  function openRoomPage(r) {
    const pg = $("#roomPage"), box = $("#roomBody"), L = lvl(r), info = lvInfo(r), c = cond(r), nx = nextLv(r);
    const bgs = `background-image:url(art/vault_lit.webp);background-size:${(360 / r.w * 100).toFixed(2)}% auto;background-position:${(r.x / (360 - r.w) * 100).toFixed(2)}% ${(r.y / (400 - r.h) * 100).toFixed(2)}%;aspect-ratio:${r.w}/${r.h}`;
    const mine = wordsUpTo(r, L), known = mine.filter(([en]) => words.has(en));
    let h = `<h2 class="ink">${esc(r.name)}</h2><p class="lvtag">Úroveň ${ROMAN[L]}${info.name ? " · " + esc(info.name) : ""}</p>
      <div class="rpimg lv${L}${c < 50 ? " flicker" : ""}" style="${bgs}"></div><p class="sub">${esc(info.gives)}</p>
      <div class="cond"><span>Kondice</span><div class="gauge"><i class="${c < 50 ? "low" : c < 75 ? "mid" : "hi"}" style="width:${c}%"></i></div><b>${c} %</b></div>
      <p class="sub small">${c < 50 ? "Světlo bliká. Slova odtud slábnou." : c < 75 ? "Drží se, ale něco už slábne." : "Místnost je v dobré kondici."} Testík ze slov místnosti ji zlepší.</p>`;
    if (known.length >= 3) h += `<button class="play" id="rpTest"><img class="ico" src="art/ico/pencil.webp" alt=""> Testík z místnosti<small>${known.length} slov</small></button>`;
    for (let k = 1; k <= L; k++) { const t = k === 1 ? r.lesson : r.levels[k - 2].lesson; h += `<div class="lesson" data-k="${k}">${L > 1 ? `<span class="lvl">${ROMAN[k]}</span>` : ""}${renderEnglish(t)}</div>`; }
    h += `<p class="sub">Rozmazané slovo v textu klepnutím přečteš. Dole jsou slova z místnosti.</p><ul class="rwords"></ul>`;
    if (nx) {
      const kk = knownIn(r, L + 1).length;
      h += `<div class="upg"><h3>Vylepšení: ${esc(nx.name)}</h3><p class="sub">${esc(nx.gives)}</p><div id="upReq"></div><div class="chips" id="upChips"></div>
        <button class="fix" id="rpUp"${canUp(r) ? "" : " disabled"}>${canUp(r) ? "Vylepšit ▶" : "Zatím nejde vylepšit"}</button>
        <p class="sub small">Nová slova najdu venku jako předměty. Kondici zvednu testíkem.</p></div>`;
    }
    if (r.id === "dilna") h = h.replace('<p class="sub">Rozmazané slovo', gearCards() + '<p class="sub">Rozmazané slovo');
    box.innerHTML = h; pg.hidden = false; pg.scrollTop = 0; box.parentElement.scrollTop = 0;
    box.querySelectorAll(".gcard").forEach((c) => c.onclick = () => openGear(c.dataset.g));
    box.querySelectorAll(".lesson").forEach((ls) => readable(ls, () => openRoomPage(r)));
    $("#roomClose").onclick = () => { pg.hidden = true; vaultIdle(); };
    const ul = box.querySelector(".rwords");
    mine.forEach(([en, cz]) => {
      const li = document.createElement("li"); const k = words.has(en);
      li.className = k ? "got" : "unk"; li.innerHTML = k ? `<b>${esc(en)}</b> <span>${esc(cz)}</span>` : `<b>${esc(en)}</b> <span>?</span>`;
      li.addEventListener("click", () => { speak(en); if (!words.has(en)) { addWord(en, cz); openRoomPage(r); } });
      ul.appendChild(li);
    });
    const tb = $("#rpTest");
    if (tb) tb.onclick = () => openQuiz({ title: r.name, pool: known.map(([en, cz]) => ({ en, cz })), n: 10, onEnd: () => { openRoomPage(r); renderVault(); } });
    if (nx) {
      const kk = knownIn(r, L + 1).length;
      $("#upReq").appendChild(reqLine([[matCount() >= nx.parts, "gear", `díly ${Math.min(matCount(), nx.parts)}/${nx.parts}`], [kk >= nx.need, "book", `slova ${Math.min(kk, nx.need)}/${nx.need}`], [c >= nx.cond, "heart", `kondice ${c}/${nx.cond} %`]]));
      nx.words.forEach(([en, cz]) => $("#upChips").appendChild(chip(en, cz, alive(en))));
      $("#rpUp").onclick = () => doUpgrade(r);
    }
  }

  // ---------- šachta: výběr výpravy ----------
  function showTrips() {
    setPanel({ html: esc("Šachta. Žebřík vede nahoru na povrch. Kam půjdu?"), inner: true, hint: "" });
    V.trips.forEach((t) => {
      const b = document.createElement("button"); b.className = "trip";
      const d = world.trips[t.id] && world.trips[t.id].done;
      b.innerHTML = `${esc(t.name)}${d ? ' <img class="ico" src="art/ico/check.webp" alt="">' : ""}<small>${esc(t.d)}</small>`;
      b.disabled = !!t.locked;
      b.addEventListener("click", (ev) => { ev.stopPropagation(); startTrip(t.id); });
      el.choices.appendChild(b);
    });
  }
  function startTrip(id) {
    if (id !== "out1") return;
    world.tripNo = (world.tripNo || 0) + 1; tripWords0 = words.size; tripParts0 = 0; tripSnap = JSON.stringify({ trips: world.trips });
    if (!world.comic) playComic(() => { world.comic = true; persist(); goScreen("out1"); });
    else fadeSwap(() => goScreen("out1"));
  }

  // ---------- povrch: obrazovky propojené cestami ----------
  let tripWords0 = 0, tripParts0 = 0, tripSnap = null, fightCtl = null;
  const SCREENS = () => ({ out1: window.OUT1, out2: window.OUT2, out3: window.OUT3, out4: window.OUT4 });
  const goalMet = (id) => { const t = world.trips[id], R = SCREENS()[id]; return !!(t && R && t.looked.length >= R.goal); };
  function goScreen(id, from) {
    const R = SCREENS()[id]; if (!R) return;
    mode = "out"; world.loc = "out"; persist(); setPlace(R.place);
    const t = world.trips[id] || (world.trips[id] = { looked: [], taken: [], done: false });
    if (!R.start0) R.start0 = R.start;
    R.start = (from && R.entries && R.entries[from]) || R.start0;
    R.taken = t.taken.slice(); R.seen = (world.seen[id] || []).slice();
    const nParts = R.objects.filter((o) => o.part).length;
    R.idle = () => `${R.place}. Prozkoumáno ${t.looked.length} z ${R.goal}, v batohu ${Object.values(world.bag).reduce((a, b) => a + b, 0)} věcí. ` + (t.looked.length >= R.goal ? R.doneText : R.lookText);
    if (scene) scene.stop();
    el.room.classList.remove("blurry"); el.dark.style.opacity = 0;
    const corpses = (t.corpses || []).map(corpseObj);
    scene = WALK.mount(el.room, Object.assign({}, R, { objects: R.objects.concat(corpses) }));
    scene.begin(Object.assign(baseApi(), {
      onSeen(oid) { const a = world.seen[id] || (world.seen[id] = []); if (!a.includes(oid)) { a.push(oid); persist(); } },
      onLook(o) { if (!t.looked.includes(o.id)) { t.looked.push(o.id); persist(); if (t.looked.length === R.goal) { setTimeout(() => toast(R.goalToast || "Vím dost."), 1600); gainXP(20); } } },
      pick(o, ids) {
        t.taken.push(o.id); bagAdd(ids);
        const names = ids.map((id) => itemKnown(id) ? IT[id].cz : IT[id].en.toUpperCase());
        const unk = ids.some((id) => !itemKnown(id));
        setPanel({ html: esc("Do batohu: " + names.join(", ") + "."), inner: true, hint: unk ? "Anglický název neznám. Přeložím ho v batohu (vlevo nahoře)." : "Doma to vyložím do skladu." });
        toast("+ " + names.join(", ")); speak(IT[ids[0]].en);
      },
      search(o) {
        const c = (t.corpses || []).find((x) => x.id === o.id); if (c) c.searched = true;
        const ids = o.loot || []; bagAdd(ids);
        setPanel({ html: esc(ids.length ? "Prohledal jsem ho. Do batohu: " + ids.map((id) => itemKnown(id) ? IT[id].cz : IT[id].en.toUpperCase()).join(", ") + "." : "Nic tu není."), inner: true, hint: ids.some((id) => !itemKnown(id)) ? "Neznámý název přeložím v batohu." : "" });
        persist();
      },
      onBeast(bid) { if (!world.beasts.includes(bid)) { world.beasts.push(bid); persist(); const b = BESTIARY.find((x) => x.id === bid); setTimeout(() => toast(`Nová stránka v bestiáři: ${b ? b.name : bid}`), 2400); } },
      idleExtra(objs) { testButton(objs, R.self, R.place); },
      go(o) {
        if (o.need && !goalMet(o.need)) { setPanel({ html: esc(o.wait || "Nejdřív se rozhlédnu tady."), inner: true, hint: "Klepni jinam" }); return; }
        const T2 = SCREENS()[o.go], t2 = world.trips[o.go];
        if (T2 && T2.foes && !(t2 && t2.cleared) && !gearLv("pistol")) { setPanel({ html: esc(o.noGun || "Odtamtud je slyšet vrčení. Bez zbraně tam nepůjdu."), inner: true, hint: "Zbraň najdu v dílně." }); return; }
        if (!SCREENS()[o.go]) { setPanel({ html: esc(o.wait || "Tudy se dá jít dál. Tam půjdu příště."), inner: true, hint: "Klepni jinam" }); return; }
        fadeSwap(() => goScreen(o.go, id));
      },
      leave() {
        if (!(world.trips.out1 && world.trips.out1.done) && t.looked.length < R.goal) { setPanel({ html: esc(`Ještě ne. Zatím jsem viděl jen ${t.looked.length} věcí z ${R.goal}. Chci vědět, jak vypadá svět.`), inner: true, hint: "Klepni jinam" }); return; }
        tripEnd();
      }
    }));
    const wave = pickWave(R, t);
    if (wave) setTimeout(() => R.boss && !t.cleared ? bossTalk(R, t, wave) : startFight(R, t, wave), 500);
  }
  // ---------- kdy se nepřátelé objeví ----------
  // Poprvé vždy (navržená sestava, úroveň 1). Pak se na vyčištěnou obrazovku můžou vrátit: jednou za výpravu se hodí kostkou
  // (R.respawn = šance, výchozí 40 %). Boss se nevrací, u trezoru (Povrch) je bezpečno. Nikdy podle času, jen podle výprav.
  // Síla vracejících se nepřátel: úroveň = nebezpečnost místa (R.tier, čím dál od trezoru, tím víc) + polovina mé úrovně.
  function scaleFoe(f, lv) {
    const d = FOES[f.type];
    return Object.assign({}, f, { lv, hp: d.hp + (lv - 1) * Math.ceil(d.hp * 0.35), dmg: d.dmg + Math.floor((lv - 1) / 2), rdmg: d.rdmg ? d.rdmg + Math.floor((lv - 1) / 2) : undefined });
  }
  function pickWave(R, t) {
    if (!R.foes) return null;
    if (!t.cleared) return R.foes.map((f) => scaleFoe(f, 1));
    if (R.boss || R.respawn === 0) return null;
    if (t.rollTrip !== world.tripNo) { t.rollTrip = world.tripNo; t.wave = Math.random() < (R.respawn === undefined ? 0.4 : R.respawn); if (t.wave) t.corpses = []; persist(); }
    if (!t.wave) return null;
    const lv = (R.tier || 1) + Math.floor((world.plv - 1) / 2);
    return R.foes.filter((f) => !FOES[f.type].boss).map((f) => scaleFoe({ type: f.type, x: f.x, y: f.y, loot: ((window.LOOT || {})[f.type] || [[]])[0] }, lv));
  }
  // tělo poraženého nepřítele: dá se prozkoumat a prohledat (lupa)
  const CORPSE = { dog: ["Dog.", "dog", "pes", "The dog is dead.", "Pes je mrtvý.", "Mrtvý pes. Má něco u sebe?"],
    rat: ["Rat.", "rat", "krysa", "The rat is dead.", "Krysa je mrtvá.", "Mrtvá krysa. Něco se jí leskne v zubech?"],
    boss: ["The junk king.", "king", "král", "The king is dead.", "Král je mrtvý.", "Šrotař. Má plné kapsy."] };
  function corpseObj(c) {
    const f = FOES[c.type], t = CORPSE[c.type] || CORPSE.dog;
    return { id: c.id, kind: c.type, x: c.x, y: c.y, w: 1, h: 1, block: false, corpse: true, searched: !!c.searched, img: f.img.replace(/^art\//, ""), loot: c.loot,
      say: t[0], word: t[1], cz: t[2], sent: [t[3], t[4]], props: [["dead", "mrtvý"]], actText: t[5] };
  }
  // ---------- boss mluví před bojem (anglicky, rozmazaná slova jdou přečíst) ----------
  function bossTalk(R, t, wave) {
    if (!scene) return;
    scene.kit.S.fight = { tap() {} };                // během řeči se nechodí
    const B = R.boss, k = scene.kit; let i = 0;
    // nepřátelé stojí na mapě už během řeči (boj je pak nahradí živými)
    const pre = k.mk("g", { id: "pretalk" }); k.svg.insertBefore(pre, k.me);
    (wave || R.foes).forEach((f) => { const d = FOES[f.type], w = d.w || 60, h = d.h || 48;
      k.mk("image", { href: d.img, x: f.x * k.C + k.C / 2 - w / 2, y: k.WALL + f.y * k.C + k.C + 2 - h, width: w, height: h }, pre); });
    const line = () => {
      const [en, cz] = B.lines[i];
      setPanel({ who: B.name, html: renderEnglish(en), hint: "Klepni na rozmazané slovo a přečteš ho. " + cz });
      setDetail(`<img src="${B.img}" alt="">`, { top: true });
      const rr = () => { el.line.innerHTML = renderEnglish(en); readable(el.line, rr); }; readable(el.line, rr);
      speak(en);
      const b = document.createElement("button"); const last = i === B.lines.length - 1;
      b.innerHTML = last ? "Bojovat ▶" : "Dál ▶"; b.className = last ? "fix" : "";
      b.addEventListener("click", (ev) => { ev.stopPropagation(); if (last) { setDetail(null); pre.remove(); startFight(R, t, wave); } else { i++; line(); } });
      el.choices.appendChild(b);
    };
    line();
  }
  // ---------- boj ----------
  function startFight(R, t, wave) {
    if (!scene || !window.FIGHT) return;
    setDetail(null);
    const again = !!t.cleared;
    fightCtl = FIGHT.start(scene, {
      foes: wave || R.foes, stats: fightStats(), intro: again ? (R.waveIntro || "Zase tu jsou! A vypadají silnější.") : R.foesIntro,
      api: Object.assign(baseApi(), {
        beep,
        onSee(type) { const f = FOES[type]; if (f && f.beast && !world.beasts.includes(f.beast)) { world.beasts.push(f.beast); persist(); toast(`Nová stránka v bestiáři: ${f.name}`); } },
        onKill(f) {
          const L = (window.LOOT || {})[f.type] || [[]], c = { id: "c" + world.tripNo + "_" + f.id, type: f.type, x: f.x, y: f.y, loot: f.loot || L[f.id % L.length], searched: false };
          (t.corpses = t.corpses || []).push(c); persist();
          if (scene) scene.addObj(corpseObj(c));
          gainXP((FOES[f.type].xp || 5) * (f.lv || 1));
        },
        onWin(hp) { fightCtl = null; flushLevelUp(); t.cleared = true; t.wave = false; persist(); toast(R.boss ? `${R.boss.name} padl. Dvůr je můj.` : "Je po boji. Prohledej těla."); speak("Quiet."); setTimeout(() => { if (scene) scene.idle(); }, 900); },
        onLose() { fightCtl = null; loseTrip(); flushLevelUp(); }
      })
    });
  }
  function loseTrip() {
    if (tripSnap) { const sn = JSON.parse(tripSnap); world.trips = sn.trips; }
    world.bag = {};
    persist(); updateParts();
    if (scene) { scene.stop(); scene = null; }
    el.dark.style.transition = "opacity .8s ease"; el.dark.style.opacity = 1;
    setPanel({ html: esc("Tma."), inner: true, hint: "" });
    setTimeout(() => {
      wakeMsg = "Tma. Pak beton a jedna žárovka. Zase jsem se probudil tady. Co jsem venku našel, je pryč. Slova si ale pamatuju.";
      enterRoom();
    }, 1600);
  }
  function fightStats() {
    const pl = gearLv("pistol"), vl = gearLv("vest"), fl = gearLv("flashlight");
    return {
      hp: charStats().maxhp, maxhp: charStats().maxhp, ap: charStats().ap, dmg: GEAR.pistol.stats.dmg[pl] || 1, mag: GEAR.pistol.stats.mag[pl] || 4,
      jam: pl ? (1 - gearRel("pistol") / 100) * 0.5 : 0.5,
      aim: Math.round((GEAR.flashlight.stats.aim[fl] || 0) * gearRel("flashlight") / 100) + (GEAR.pistol.stats.aim[pl] || 0) + charStats().aim,
      armor: GEAR.vest.stats.armor[vl] || 0, armorRel: gearRel("vest") / 100,
      crit: (type) => { const f = FOES[type]; return !!(f && f.weak && f.weak.every((w) => words.has(w))); }
    };
  }

  // ---------- výbava: angličtina ji boostuje ----------
  const gearLv = (id) => world.gear[id] || 0;
  const gearWords = (id, L) => GEAR[id].words.slice(0, GEAR[id].n[Math.max(0, Math.min(3, L) - 1)]);
  function gearRel(id) {
    const L = gearLv(id); if (!L) return 0;
    const ws = gearWords(id, L);
    return Math.round(100 * ws.reduce((a, [en]) => { if (!words.has(en)) return a; const v = window.MEM ? MEM.strength(en) : 1; return a + Math.min(1, v === null || v === undefined ? 1 : v); }, 0) / ws.length);
  }
  function gearEffect(id) {
    const L = gearLv(id), rel = gearRel(id);
    if (id === "pistol") return L ? `Poškození ${GEAR.pistol.stats.dmg[L]}, zásobník ${GEAR.pistol.stats.mag[L]}${GEAR.pistol.stats.aim[L] ? ", přesnost +" + GEAR.pistol.stats.aim[L] + " %" : ""}. Zasekne se asi v ${Math.round((100 - rel) / 2)} % výstřelů.` : "Rozbitá. Bez ní nemůžu na nebezpečná místa.";
    if (id === "vest") return L ? `Ubere ${GEAR.vest.stats.armor[L]} z každé rány (aspoň 1 vždy projde). Vydrží v ${rel} % případů.` : "Bez plátů nechrání.";
    return L ? `Oslní nepřítele: +${Math.round(GEAR.flashlight.stats.aim[L] * rel / 100)} % k přesnosti.` : "Bez baterie a vypínače nesvítí.";
  }
  function gearCards() {
    if (!fixed("dilna")) return "";
    return `<h3 class="ghead">Výbava</h3><p class="sub small">Angličtina ji opravuje i drží v kondici: čím líp znám její slova, tím je spolehlivější.</p><div class="gcards">` +
      Object.keys(GEAR).map((id) => { const g = GEAR[id], L = gearLv(id), rel = gearRel(id);
        return `<button class="gcard${L ? "" : " broken"}" data-g="${id}"><img src="${g.icon}" alt=""><b>${esc(g.name)}</b><small>${L ? "Úroveň " + ROMAN[L] : "rozbitá"}</small>${L ? `<span class="gbar"><i class="${rel < 50 ? "low" : rel < 75 ? "mid" : "hi"}" style="width:${rel}%"></i></span>` : ""}</button>`; }).join("") + `</div>`;
  }
  function openGear(id) {
    const g = GEAR[id], L = gearLv(id), rel = gearRel(id), nx = g.levels[L] || null, pg = $("#roomPage"), box = $("#roomBody");
    const dl = lvl(V.rooms.find((r) => r.id === "dilna"));
    let h = `<h2 class="ink">${esc(g.name)}</h2><p class="lvtag">${esc(g.slot)} · ${L ? "Úroveň " + ROMAN[L] + " · " + esc(g.levels[L - 1].name) : "rozbitá"}</p>
      <div class="qimg gimg"><img src="${g.img}" alt=""></div><p class="sub">${esc(L ? gearEffect(id) : g.found)}</p>`;
    if (L) {
      h += `<div class="cond"><span>Spolehlivost</span><div class="gauge"><i class="${rel < 50 ? "low" : rel < 75 ? "mid" : "hi"}" style="width:${rel}%"></i></div><b>${rel} %</b></div>
        <p class="sub small">Spolehlivost = jak dobře si pamatuju slova této výbavy. Čištění (testík) ji vrátí nahoru.</p>`;
      if (rel < 50) h += `<div class="caption">Spolehlivost je nízká. Nauč se slova výbavy dole (klepni na ně) a pak ji vyčisti testíkem.</div>`;
      const kn = gearWords(id, L).filter(([en]) => words.has(en));
      if (kn.length >= 3) h += `<button class="play" id="gClean"><img class="ico" src="art/ico/pencil.webp" alt=""> Vyčistit: testík<small>${kn.length} slov této výbavy</small></button>`;
    }
    // slova výbavy (do spolehlivosti): klepnutím se naučíš ta pro současnou a další úroveň
    const ws = gearWords(id, Math.min(3, L + 1));
    h += `<h3 class="ghead">Slova výbavy</h3><ul class="rwords">` + ws.map(([en, cz]) => `<li class="${words.has(en) ? "got" : "unk"}" data-en="${esc(en)}" data-cz="${esc(cz)}"><b>${esc(en)}</b> <span>${words.has(en) ? esc(cz) : "?"}</span></li>`).join("") + `</ul>`;
    if (nx) {
      const T = window.GRAM[nx.gram], okI = hasItems(nx.items), okD = dl >= nx.dilna, ready = okI && okD;
      h += `<div class="upg"><h3>${L ? "Vylepšení" : "Oprava"}: ${esc(nx.name)}</h3><p class="sub">${esc(nx.gives)}</p>
        <div class="needs">` + Object.entries(nx.items).map(([iid, n]) => { const hv = have(iid), unk = (world.store[iid] || 0) > 0 && !itemKnown(iid);
          return `<div class="item${hv >= n ? " ok" : ""}${unk ? " unknown" : ""}"><img src="${IT[iid].icon}" alt=""><b>${Math.min(hv, n)}/${n}</b><span>${esc(itemKnown(iid) ? IT[iid].cz : IT[iid].en.toUpperCase())}</span>${unk ? "<small>nejdřív přeložit</small>" : ""}</div>`; }).join("") + `</div>
        <div class="req"><span class="${okD ? "ok" : ""}"><img class="ico" src="art/ico/bricks.webp" alt=""> dílna ${ROMAN[Math.max(1, dl)]}/${ROMAN[nx.dilna]}</span>
        <span><img class="ico" src="art/ico/pencil.webp" alt=""> zkouška: ${esc(T.name)}</span></div>
        <button class="fix" id="gExam"${ready ? "" : " disabled"}>${ready ? "Zkouška z angličtiny ▶" : !okI ? "Chybí předměty" : "Potřebuju lepší dílnu"}</button>
        <p class="sub small">Předměty nosím z povrchu (ručička) a doma je mám ve skladu. Použít jde jen ten, jehož anglický název znám.</p></div>`;
    } else h += `<p class="sub">Tohle je nejlepší verze, jakou umím postavit.</p>`;
    box.innerHTML = h; pg.hidden = false; box.parentElement.scrollTop = 0;
    $("#roomClose").onclick = () => { openRoomPage(V.rooms.find((r) => r.id === "dilna")); };
    box.querySelectorAll(".rwords li").forEach((li) => li.onclick = () => { speak(li.dataset.en); if (!words.has(li.dataset.en)) { addWord(li.dataset.en, li.dataset.cz); openGear(id); } });
    const cl = $("#gClean");
    if (cl) cl.onclick = () => openQuiz({ title: g.name, pool: gearWords(id, L).filter(([en]) => words.has(en)).map(([en, cz]) => ({ en, cz })), n: 8, onEnd: () => openGear(id) });
    const ex = $("#gExam");
    if (ex && nx) ex.onclick = () => openGram(nx.gram, `${g.name}: ${nx.name}`, () => finishGear(id, nx));
  }
  function finishGear(id, nx) {
    useItems(nx.items); world.gear[id] = gearLv(id) + 1; gainXP(25); persist(); updateParts();
    beep(660, 90); setTimeout(() => beep(990, 160), 150); speak("It works!");
    toast(`${GEAR[id].name}: ${nx.name}`);
    openGear(id);
  }
  function tripEnd() {
    const first = !(world.trips.out1 && world.trips.out1.done);
    world.trips.out1.done = true;
    const pend = Object.keys(SCREENS()).filter((id) => goalMet(id) && !world.trips[id].journal);
    pend.forEach((id) => { world.trips[id].journal = true; }); persist();
    if (scene) scene.stop();
    const n = words.size - tripWords0, bagN = Object.values(world.bag).reduce((a, b) => a + b, 0), p = bagN;
    const page = (k) => {
      if (k < pend.length) {
        const R = SCREENS()[pend[k]];
        setPanel({ who: "Deník", html: renderEnglish(R.journal), hint: "Klepni na rozmazané slovo a přečteš ho. " + R.journalCz });
        const rr = () => { el.line.innerHTML = renderEnglish(R.journal); readable(el.line, rr); }; readable(el.line, rr);
      } else setPanel({ html: esc("Slezu zpátky dolů. Poklop za sebou zavřu."), inner: true, hint: "" });
      setDetail(`<img src="art/cu/hatch.webp" alt="">`, {});
      if (k + 1 < pend.length) {
        const nb = document.createElement("button"); nb.innerHTML = "Další zápis ▶";
        nb.addEventListener("click", (ev) => { ev.stopPropagation(); page(k + 1); }); el.choices.appendChild(nb); return;
      }
      note(first ? `Z první výpravy: ${n} nových slov, v batohu ${p} věci. Venku je víc, než jsem čekal.` : `Výprava: ${n} nových slov, v batohu ${p} věcí. Doma je vyložím do skladu.`);
      const b = document.createElement("button"); b.innerHTML = "Slézt dolů do trezoru ▶";
      b.addEventListener("click", (ev) => { ev.stopPropagation(); goVault(); });
      el.choices.appendChild(b);
    };
    page(0);
  }

  // ---------- komiks: cesta z trezoru ven ----------
  function playComic(then) {
    const c = $("#comic"), panels = [...c.querySelectorAll(".cp")], go = $("#comicGo");
    c.querySelectorAll(".bub").forEach((b) => { b.innerHTML = renderEnglish(b.dataset.en); });
    panels.forEach((p) => p.classList.remove("on")); go.hidden = true; c.hidden = false; c.scrollTop = 0;
    let i = 0;
    const show = () => {
      const p = panels[i]; p.classList.add("on"); p.scrollIntoView({ block: "nearest", behavior: "smooth" });
      const sfx = p.dataset.say; if (sfx) speak(sfx);
      const w = p.dataset.word; if (w) { const [en, cz] = w.split("="); addWord(en, cz); p.querySelectorAll(".bub").forEach((b) => { b.innerHTML = renderEnglish(b.dataset.en); }); }
      i++; if (i >= panels.length) { go.hidden = false; c.onclick = null; }
    };
    c.onclick = (e) => { if (e.target.closest("#comicGo")) return; if (i < panels.length) show(); };
    go.onclick = (e) => { e.stopPropagation(); c.hidden = true; fadeSwap(then); };
    show();
  }

  // ---------- bestiář ----------
  function renderBeasts() {
    const box = $("#beastList"); box.innerHTML = "";
    $("#beastPage").hidden = true; box.hidden = false;
    BESTIARY.forEach((b, i) => {
      const seen = world.beasts.includes(b.id);
      const li = document.createElement("li"); li.className = "instax " + (seen ? "open" : "locked") + (i % 2 ? " r" : " l");
      li.innerHTML = seen ? `<div class="photo"><img src="${b.img}" alt=""></div><div class="cap">${esc(b.name)} <small>${esc(b.en)}</small></div>`
        : `<div class="photo unseen"><b>?</b></div><div class="cap hint">${esc(b.hint)}</div>`;
      li.addEventListener("click", () => {
        if (!seen) { li.classList.add("shake"); setTimeout(() => li.classList.remove("shake"), 350); return; }
        box.hidden = true; const pgb = $("#beastPage"); pgb.hidden = false;
        pgb.innerHTML = `<div class="instax big"><div class="photo"><img src="${b.img}" alt=""></div><div class="cap">${esc(b.name)}</div></div>
          <p class="introtxt">${esc(b.text)}</p>${b.desc ? `<div class="lesson bdesc">${renderEnglish(b.desc)}</div>` : ""}<p class="sub">Anglicky: <b>${esc(b.en)}</b>. Slova: ${esc(b.words)}.<br>Výskyt: ${esc(b.where)}. Povaha: ${esc(b.kind)}.</p>
          <button class="scrap back" id="beastBack">◀ Zpět na bestiář</button>`;
        speak(b.en); $("#beastBack").onclick = renderBeasts;
        const bd = pgb.querySelector(".bdesc"); if (bd) { const rr = () => { bd.innerHTML = renderEnglish(b.desc); readable(bd, rr); }; readable(bd, rr); }
      });
      box.appendChild(li);
    });
  }

  // ---------- deník ----------
  let picked = null;
  function renderChapters() {
    const ol = $("#chapterList"); ol.innerHTML = ""; $("#intro").hidden = true; ol.hidden = false; $("#playBtn").hidden = false;
    CHAPTERS.forEach((c, i) => {
      const li = document.createElement("li");
      const st = done.has(c.id) ? "done" : isOpen(c) ? "open" : "locked";
      li.className = "instax " + st + (i % 2 ? " r" : " l");
      li.innerHTML = `<div class="photo"><img src="art/ch/${c.id}.webp" alt="">${st === "locked" ? '<b class="lk"><img class="ico" src="art/ico/lock.webp" alt=""></b>' : ""}${st === "done" ? '<b class="ok"><img class="ico" src="art/ico/check.webp" alt=""></b>' : ""}</div>
        <div class="cap"><span class="no">${i + 1}.</span> ${esc(st === "locked" && i > 3 ? "???" : c.t)}</div>`;
      li.addEventListener("click", () => { if (st === "locked") { li.classList.add("shake"); setTimeout(() => li.classList.remove("shake"), 350); toast("Tuhle stránku zatím nejde přečíst."); } else showIntro(c, i); });
      ol.appendChild(li);
    });
    const next = CHAPTERS.find((c) => isOpen(c) && !done.has(c.id)) || CHAPTERS[0];
    $("#playBtn").innerHTML = inRoom ? `▶ Zpět do hry<small>${esc($("#place").textContent)}</small>`
      : done.has(next.id) ? `▶ Hrát znovu<small>Kapitola 1: ${esc(next.t)}</small>` : `▶ Hrát<small>Kapitola ${CHAPTERS.indexOf(next) + 1}: ${esc(next.t)}</small>`;
  }
  function showIntro(c, i) {
    picked = c; $("#chapterList").hidden = true; $("#playBtn").hidden = true;
    const box = $("#intro"); box.hidden = false;
    box.innerHTML = `<div class="instax big"><div class="photo"><img src="art/ch/${c.id}.webp" alt=""></div><div class="cap"><span class="no">${i + 1}.</span> ${esc(c.t)}</div></div>
      <p class="introtxt">${esc(c.intro || "")}</p><p class="sub">${esc(c.d)}</p>
      <button class="play" id="introGo">📖 Číst zápis</button><button class="ghost back" id="introBack">◀ Zpět na stránky</button>`;
    $("#introGo").addEventListener("click", startChapter); $("#introBack").addEventListener("click", renderChapters);
  }
  function tab(which) {
    $("#paneCh").hidden = which !== "ch"; $("#paneWd").hidden = which !== "wd"; $("#paneBe").hidden = which !== "be";
    if (which === "ch") renderChapters(); if (which === "be") renderBeasts();
    $("#tabCh").classList.toggle("on", which === "ch"); $("#tabWd").classList.toggle("on", which === "wd"); $("#tabBe").classList.toggle("on", which === "be");
  }
  $("#tabCh").addEventListener("click", () => tab("ch"));
  $("#tabWd").addEventListener("click", () => tab("wd"));
  $("#tabBe").addEventListener("click", () => tab("be"));
  $("#invBtn").addEventListener("click", (e) => { e.stopPropagation(); openInv(); });
  $("#lvBtn").addEventListener("click", (e) => { e.stopPropagation(); openChar(); });
  $("#playBtn").addEventListener("click", () => { if (inRoom) el.diary.hidden = true; else enterRoom(); });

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
  $("#diaryBtn").addEventListener("click", () => openDiary("ch"));
  $("#diaryClose").addEventListener("click", () => { if (inRoom) el.diary.hidden = true; else enterRoom(); });

  const soundBtn = $("#soundBtn");
  function paintSound() { soundBtn.innerHTML = `<img class="ico" src="art/ico/${soundOn ? "sound" : "mute"}.webp" alt="">`; }
  soundBtn.addEventListener("click", () => { soundOn = !soundOn; persist(); paintSound(); if (!soundOn) { try { if (player) player.pause(); speechSynthesis.cancel(); } catch (e) {} } });

  // ---------- start ----------
  updateCount(); paintSound(); updateParts();
  // hra začíná rovnou v bunkru (nebo v trezoru, pokud tam hráč naposledy byl); epizody se volí v deníku
  if (world.hatch && world.loc !== "room") goVault(); else enterRoom();
})();
