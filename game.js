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
  let vibOn = saved.vib !== false;
  let fastCombat = !!saved.fast;
  let godOn = !!saved.god;
  window.GOD = godOn;
  window.FIGHT_SPEED = fastCombat ? 2 : 1;
  function vibe(pattern) {
    if (!vibOn) return;
    try { if (navigator && typeof navigator.vibrate === "function") navigator.vibrate(pattern); } catch (e) { /* nic */ }
  }
  window.VIBE = vibe;
  const done = new Set(saved.done || []);   // dokončené kapitoly
  // svět po probuzení: otevřený poklop, díly, opravené místnosti, výpravy, bestiář, kde hráč je
  const world = Object.assign({ hatch: false, parts: 0, fixed: [], lvl: {}, gear: {}, trips: {}, beasts: [], comic: false, loc: "room", seen: {}, bag: {}, store: {}, xp: 0, plv: 1, perks: { hp: 0, aim: 0, ap: 0, melee: 0 }, tripNo: 0,
    disks: [], lessons: {}, gramDone: {}, logsRead: [], flags: {}, npc: {}, money: 0, found: {}, residents: [], a1done: false, hp: null, day: 1, fed: 0, dreams: [],
    buddy: "rose", lastAct: "", doneToday: [], doneDate: "", calDays: [], shipLog: [], swipe: [], identity: {}, playerName: "", examParts: {}, praise: [], tips: [], fightSnap: null }, saved.world || {});
  ["disks", "logsRead", "residents", "dreams", "doneToday", "calDays", "shipLog", "swipe", "praise", "tips"].forEach((k) => { if (!Array.isArray(world[k])) world[k] = []; });
  ["lessons", "gramDone", "flags", "npc", "found", "identity", "examParts"].forEach((k) => { if (!world[k] || typeof world[k] !== "object") world[k] = {}; });
  if (typeof world.day !== "number" || world.day < 1) world.day = 1;
  if (typeof world.fed !== "number" || world.fed < 0) world.fed = 0;
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  if (world.doneDate !== todayISO()) { world.doneDate = todayISO(); world.doneToday = []; }
  if (world.loc === "out" && !(world.fightSnap && world.fightSnap.screen)) world.loc = "vault";   // venku bez uloženého boje se začíná v trezoru
  if (done.has("ep1")) world.hatch = true;
  if (world.parts > 0) { world.store.scrap = (world.store.scrap || 0) + world.parts; world.parts = 0; if (!words.has("scrap")) words.set("scrap", "šrot"); }   // starší uložení: díly -> šrot ve skladu

  function persist() { store.save({ words: Object.fromEntries(words), sound: soundOn, vib: vibOn, fast: fastCombat, god: godOn, done: [...done], world }); }
  function markWin(label) {
    const td = todayISO();
    if (world.doneDate !== td) { world.doneDate = td; world.doneToday = []; }
    if (!world.calDays.includes(td)) world.calDays.push(td);
    if (label) {
      world.lastAct = label;
      if (!world.doneToday.includes(label)) world.doneToday.push(label);
      if (world.doneToday.length > 14) world.doneToday.shift();
    }
    persist();
  }
  function addPraise(from, text, en) {
    if (!text || world.praise.some((p) => p.text === text)) return;
    world.praise.unshift({ from, text, en: en || "", day: world.day });
    persist();
  }
  function stealPhrase(en, cz, from) {
    const clean = String(en || "").trim();
    if (!clean) return false;
    if (world.swipe.some((s) => s.en.toLowerCase() === clean.toLowerCase())) { toast("Tuhle větu už máš ve Zlodějském pytli."); return false; }
    world.swipe.push({ en: clean, cz: cz || "", src: from || "Pustina", day: world.day });
    markWin("Uložená věta: " + clean.slice(0, 26));
    beep(880, 75); toast("📌 Uloženo do Zlodějského pytle v Deníku!");
    return true;
  }

  // ---------- jednorázové kontextové mini-karty (Just-in-Time) + Průvodce hrou ----------
  const TIPS = {
    room1: {
      badge: "TIP · OVLÁDÁNÍ", title: "Pohyb a anglická slova",
      items: [
        "<b>Klepnutím na podlahu</b> chodíš po čtvercích; klepnutím na věc ji prozkoumáš.",
        "<b>Tmavá slova</b> už znáš, <b>světlá</b> jsou nová nebo slábnou — klepnutím si je vyzkoušíš.",
        "První cíl: najdi v pokoji <b>4 čísla kódu</b> (rádio + zápisník) a otevři poklop."
      ]
    },
    vault: {
      badge: "TIP · TREZOR", title: "Tvoje základna & Počítač",
      items: [
        "<b>Počítačovna (vpravo dole)</b> už běží na záložní baterii — najdeš tam <b>Kurz A1, Gramatiku, Zprávy i Parťáka</b>.",
        "<b>Šachta vpravo</b> vede nahoru na povrch pro díly, jídlo a nová slova.",
        "Opravou <b>Dílny</b> odemkneš zbraně a další místnosti (Kuchyně, Ošetřovna, Společenská)."
      ]
    },
    pc: {
      badge: "TIP · POČÍTAČ A1", title: "Jak se tu učí angličtina",
      items: [
        "<b>Kurz</b> má krátké 2minutové lekce po disketách — procvičit můžeš už po <b>3 slovech</b>.",
        "<b>Gramatika</b> otevírá vždy <b>3 témata najednou</b>; v testech máš tahák <b>? Pravidlo</b> i <b>Smíšenou zkoušku</b>.",
        "V <b>Přehledu</b> vidíš <b>Azimut</b> paměti, vybereš si <b>Parťáka</b> a můžeš skládat <b>Prověrku A1</b> po částech."
      ]
    },
    inv: {
      badge: "TIP · BATOH A SKLAD", title: "Překládání nalezených věcí",
      items: [
        "Věci s <b>červeným okrajem (???)</b> zatím neznáš anglicky — klepni u nich na <b>Přeložit</b>.",
        "Teprve <b>přeložené díly</b> jdou použít na opravy a <b>přeložené jídlo</b> můžeš sníst.",
        "Při návratu z povrchu se batoh automaticky přenese do <b>Skladu</b> v trezoru."
      ]
    },
    dilna: {
      badge: "TIP · DÍLNA", title: "Zbraně a jejich spolehlivost",
      items: [
        "Zbraně opravuješ a vylepšuješ díly + slovíčky konkrétní výbavy.",
        "<b>Spolehlivost zbraně</b> = jak dobře si pamatuješ její slova. Čím vyšší, tím míň se zasekává.",
        "Když spolehlivost klesne, zvedne ji krátký testík <b>Vyčistit</b> přímo na kartě zbraně."
      ]
    },
    fight: {
      badge: "TIP · TAHOVÝ BOJ", title: "Jak přežít boj",
      items: [
        "<b>Žluté články (AP)</b> jsou akční body na kolo — pohyb, výstřel, <b>🛡 Kryt</b> (2 AP) i <b>🍲 Jídlo</b>.",
        "Ikony nad nepřítelem ukazují <b>🛡 pancíř, 🔥 hoření, 💫 omráčení, 🦵 zpomalení a 🎯 slabé místo</b>.",
        "Vpravo na liště AP máš <b>⚡ 1×/2× zrychlení</b>. Boj se <b>automaticky ukládá po každém tahu</b>.",
        "Pes, prase a dron napřed <b>anglicky ohlásí</b>, co udělají. Porozuměj, uhni a máš <b>+1 AP</b>."
      ]
    },
    camp: {
      badge: "TIP · TÁBOR A SPÁNEK", title: "Zdraví, sny a paměť",
      items: [
        "Zdraví (<b>❤️ HP</b> nahoře) doplníš <b>jídlem</b> (z Kuchyně nebo v terénu) a <b>spánkem</b>.",
        "Ve spánku probíhá <b>Noční konsolidace</b> dnešních slov a odemykají se <b>vzpomínky</b> v Deníku.",
        "Zkus i <b>✍️ Lodní deník</b> — za 20 sekund si poskládáš vlastní anglickou větu dne."
      ]
    }
  };
  let activeTip = null;
  function dismissTip() { if (activeTip) { activeTip.remove(); activeTip = null; } }
  function showTip(id, delay) {
    const t = TIPS[id];
    if (!t || world.tips.includes(id)) return;
    const openNow = () => {
      if (activeTip || world.tips.includes(id)) return;
      world.tips.push(id); persist();
      const ov = document.createElement("div"); ov.className = "tip-ov";
      ov.innerHTML = `<div class="tip-card">
        <span class="tip-badge">${esc(t.badge)}</span>
        <h3>${esc(t.title)}</h3>
        <ul class="tip-list">${t.items.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="tip-foot"><small>Najdeš kdykoli v Nastavení → Průvodce</small><button type="button" class="play tip-ok" id="tipOk">Rozumím ▶</button></div>
      </div>`;
      const openedAt = Date.now();
      const close = () => { if (activeTip === ov) activeTip = null; ov.remove(); };
      ov.onclick = (e) => { if (e.target === ov && Date.now() - openedAt > 350) close(); };
      ov.querySelector("#tipOk").onclick = close;
      document.body.appendChild(ov); activeTip = ov;
    };
    if (delay) setTimeout(openNow, delay); else openNow();
  }
  function openGuide() {
    const ov = $("#inv"), box = $("#invBody");
    box.innerHTML = `<h2 class="ink">Průvodce hrou</h2>
      <p class="sub">Rychlý přehled ovládání, ikon, místností a učení angličtiny. Kdykoli se sem můžeš vrátit z Nastavení.</p>
      <div class="guide-sec"><h3>Horní lišta — co znamená která ikona</h3>
        <ul class="guide-icons">
          <li><b>❤️ Zdraví (HP)</b> <span>Otevře jídlo, táboření a spánek (v pustině i v trezoru).</span></li>
          <li><b>⭐ Postava</b> <span>Tvoje úroveň, XP, bonusy a počet odemčených vzpomínek.</span></li>
          <li><b>🗺️ Mapa kraje</b> <span>Rychlé cestování mezi objevenými místy Sektoru A1.</span></li>
          <li><b>🎒 Batoh / Sklad</b> <span>Nalezené předměty — červené (???) nejdřív přelož.</span></li>
          <li><b>⚙️ Materiál</b> <span>Počet přeložených dílů připravených na opravy.</span></li>
          <li><b>📖 Deník</b> <span>Kapitoly (vzpomínky), Slova, <b>Můj sešit</b> a Bestiář.</span></li>
        </ul>
      </div>
      <div class="guide-sec"><h3>Jak se učíš angličtinu A1</h3>
        <ul>
          <li><b>Tmavá vs. světlá slova:</b> tmavá už umíš, světlá slábnou nebo jsou nová — klepnutím si je krátce vybavíš a posílíš paměť.</li>
          <li><b>Chytré testíky:</b> obtížnost roste sama (výběr → věta → <b>skládací dlaždice písmen ↔ psaní</b>). U chyby pomůže Parťák a můžeš si připsat <b>📌 Kotvu</b>.</li>
          <li><b>Počítačovna (běží hned od začátku):</b> Kurz A1 po 2min lekcích, 3 paralelní témata Gramatiky + Smíšená zkouška, Anniny zprávy a <b>5-stanicová Prověrka A1</b>.</li>
          <li><b>Spánek:</b> před každým flashbackem proběhne krátká <b>Noční konsolidace</b> slov z dnešního dne.</li>
        </ul>
      </div>
      <div class="guide-sec"><h3>Místnosti trezoru</h3>
        <ul>
          <li><b>Počítačovna:</b> otevřená hned po Pokoji 1 — hlavní učební terminál a zprávy.</li>
          <li><b>Dílna:</b> zbraně, zbroj, baterka a výroba (spolehlivost držíš testíkem „Vyčistit“).</li>
          <li><b>Kuchyně:</b> vaření teplého jídla na cesty (+6 HP až plné HP a +1 AP v boji).</li>
          <li><b>Společenská:</b> večerní <b>Kruh židlí</b> s lidmi z pustiny a <b>Nástěnka pochval</b>.</li>
          <li><b>Ošetřovna:</b> s doktorkou Lenou přidá <b>+2 max HP</b> do každého boje.</li>
        </ul>
      </div>
      <div class="guide-sec"><h3>Tahový boj & přežití</h3>
        <ul>
          <li><b>Žluté články (AP):</b> pohyb, výstřel, nabití, <b>🍲 jídlo</b> i <b>🛡 Kryt (2 AP, −1 dmg + úhyb)</b>.</li>
          <li><b>Ohlášené tahy:</b> pes, prase a dron napřed anglicky řeknou, co udělají. Uhnutí dá +1 AP (nejvýš +2). Prase, které narazí, se motá a rány ho bolí dvakrát.</li>
          <li><b>Efekty & ikony nad nepřítelem:</b> 🛡 pancíř, 🔥 hoření (láhev pálí 2 kola), 💫 omráčení (pálka), 🦵 zpomalení (nohy), 🎯 slabina (slova z Bestiáře).</li>
          <li><b>⚡ 2× rychlost & Autosave:</b> zrychlení přepneš přímo v boji nebo v Nastavení; stav souboje se ukládá po každém tahu.</li>
        </ul>
      </div>
      <div class="guide-sec"><h3>Můj sešit (v Deníku)</h3>
        <ul>
          <li><b>✍️ Lodní deník:</b> za 20 s poskládáš 1 vlastní anglickou větu dne a můžeš si zapsat své jméno.</li>
          <li><b>📌 Zlodějský pytel:</b> oblíbené věty uložené z logů, snů a rozhovorů (využiješ je i ve finále na Rádiové věži).</li>
          <li><b>📅 Seinfeldův kalendář & 💛 Pochvaly:</b> křížky za aktivní dny bez trestání za pauzu + vzkazy od lidí.</li>
        </ul>
      </div>
      <div class="qact-row">
        <button type="button" class="ghost" id="guideResetTips">🔄 Znovu zapnout tipy ve hře</button>
        <button type="button" class="play" id="guideOk">Zpět do hry ▶</button>
      </div>`;
    $("#guideResetTips").onclick = () => { world.tips = []; persist(); toast("Úvodní mini-karty se zase zobrazí při dalším vstupu."); };
    $("#guideOk").onclick = () => { ov.hidden = true; };
    $("#invClose").onclick = () => { ov.hidden = true; };
    ov.hidden = false; box.parentElement.scrollTop = 0;
  }

  // Kapitoly deníku. Kapitola 1 je probuzení v bunkru, kapitoly 2–8 jsou vzpomínky a flashbacky ze spánku.
  const CHAPTERS = [
    { id: "ep1", ic: "🛏️", t: "Probuzení", d: "Lekce 1: pozdrav, jméno, tělo a věci v pokoji, ano a ne", intro: "Beton. Jedna žárovka. Z rádia mluví žena a já jí nerozumím. Nevím, kdo jsem ani který je rok." },
    { id: "c2", ic: "🏠", intro: "Na sporáku píská konvice a na lednici visí fotka. Někdo mě volá jménem.", t: "Domov", d: "Lekce 2: rodina, dům, každodenní věci", after: "ep1" },
    { id: "c3", ic: "🎂", intro: "Třicet svíček a všichni zpívají. Jenom máma ne.", t: "Narozeniny", d: "Lekce 3: oslavy, dárky, věk a přání", after: "c2" },
    { id: "c4", ic: "👕", intro: "Kabát, který nepoznávám. Boty o dvě čísla větší. V levé kapse něco tvrdého.", t: "Oblečení", d: "Lekce 4: oblečení, velikosti, barvy, zkoušení a nakupování", after: "c3" },
    { id: "c5", ic: "🎄", intro: "Světýlka a stůl plný lidí. Jedno místo je prázdné a nikdo o něm nemluví.", t: "Vánoce", d: "Lekce 5: svátky, tradice, rodina", after: "c4" },
    { id: "c6", ic: "💼", intro: "Stůl, který je můj. Hromada papírů. A v ruce pero, ze kterého ještě teče inkoust.", t: "Práce", d: "Lekce 6: kolegové, úkoly, únava", after: "c5" },
    { id: "c7", ic: "🎞️", intro: "Stránka je slepená. Něco se vrací dřív, než chci.", t: "Vzpomínka", d: "Flashback: něco se vrací", after: "c6" },
    { id: "c8", ic: "🌑", intro: "Tma, která nemá dno. A úplné ticho.", t: "Noční můra", d: "Strach, který nemá jméno", after: "c7" }
  ];
  const isOpen = (c) => godOn || c.id === "ep1" || (world.dreams || []).includes(c.id) || (c.after && done.has(c.after) && !!window["EPISODE_" + c.id]);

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
  // Trenér B: jemný neutrální tón při chybě místo stresujícího bzučáku
  function softTick() { beep(330, 65); }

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
  function tts(text, rate) {
    if (!("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      bestVoice = bestVoice || pickVoice(); if (bestVoice) u.voice = bestVoice;
      u.lang = (bestVoice && bestVoice.lang) || "en-US"; u.rate = rate ? Math.max(0.55, 0.85 * rate) : 0.85;
      speechSynthesis.speak(u);
    } catch (e) { /* bez zvuku */ }
  }
  function speak(text, rate) {
    if (!soundOn || !text) return;
    const e = window.AUDIO && window.AUDIO[audioKey(text)];
    if (!e) return tts(text, rate);
    if (packs[e[0]]) return playClip(text, e, rate);               // balíček už je načtený: hrát hned (iPhone chce přehrát v rámci klepnutí)
    loadPack(e[0]).then(() => playClip(text, e, rate)).catch(() => tts(text, rate));
  }
  // balíčky s nahrávkami: načtou se na pozadí hned po startu
  const packs = [], packP = [], clipUrl = {};
  function loadPack(i) {
    if (!packP[i]) packP[i] = fetch(window.AUDIO_PACKS[i]).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => { packs[i] = b; return b; });
    return packP[i];
  }
  function playClip(text, e, rate) {
    try {
      const k = e.join(":");
      if (!clipUrl[k]) clipUrl[k] = URL.createObjectURL(new Blob([packs[e[0]].slice(e[1], e[1] + e[2])], { type: "audio/mpeg" }));
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (!player) player = new Audio();
      player.pause(); player.src = clipUrl[k];
      player.playbackRate = rate || 1;
      const p = player.play(); if (p && p.catch) p.catch(() => tts(text, rate));
    } catch (er) { tts(text, rate); }
  }
  // balíčky se stahují postupně jeden po druhém (aby mobil nestahoval všechno naráz); co chybí, hraje hlas prohlížeče
  try { if (window.AUDIO_PACKS) { const nextPack = (i) => { if (i >= window.AUDIO_PACKS.length) return; loadPack(i).catch(() => {}).then(() => setTimeout(() => nextPack(i + 1), 400)); }; setTimeout(() => nextPack(0), 800); } } catch (er) { /* bez nahrávek */ }


  // ---------- pomocné ----------
  const el = {
    room: $("#room"), dark: $("#dark"), gesture: $("#gesture"), toast: $("#toast"),
    who: $("#who"), line: $("#line"), choices: $("#choices"), hint: $("#hint"), panel: $("#panel"),
    count: $("#count"), diary: $("#diary"), wordList: $("#wordList"),
    nbPage: $("#notebookPage"), nbText: $("#notebookText")
  };

  function esc(s) { return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }

  // Známá slova jsou tmavá/výrazná, neznámá a slábnoucí jsou světlejší.
  function renderEnglish(text) {
    return text.replace(/([A-Za-z']+)|([^A-Za-z']+)/g, (m, w, other) => {
      if (!w) return esc(other);
      const lw0 = w.toLowerCase(), lw = words.has(lw0) || ALWAYS_KNOWN.has(lw0) ? lw0 : (typeof baseForm === "function" && baseForm(lw0) && words.has(baseForm(lw0)) ? baseForm(lw0) : lw0), k = words.has(lw) || ALWAYS_KNOWN.has(lw);
      const st = k && window.MEM && !ALWAYS_KNOWN.has(lw) ? MEM.state(lw) : null;
      return `<span class="${!k || st === "forgotten" ? "unk" : st === "fading" ? "known fade" : "known"}">${esc(w)}</span>`;
    });
  }

  let toastTimer;
  function toast(msg) {
    el.toast.textContent = msg; el.toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("on"), 2400);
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
    if (window.MEM) MEM.touch(en, Date.now(), world.day);
    markWin(`Nové slovo: ${en}`);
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
        idleExtra(objs) {
          testButton(objs, window.ROOM1.self, "Můj pokoj");
          if (world.hatch || godOn) {
            const sb = document.createElement("button"); sb.className = "camp-btn";
            sb.innerHTML = `🌙 Vyspat se v posteli (Den ${world.day})`;
            sb.onclick = (ev) => { ev.stopPropagation(); openCamp(); };
            el.choices.appendChild(sb);
            const cb = document.createElement("button"); cb.className = "camp-btn";
            cb.innerHTML = `📅 Kalendář (${(world.calDays || []).length}×)`;
            cb.onclick = (ev) => { ev.stopPropagation(); openShipLog("cal"); };
            el.choices.appendChild(cb);
          }
        },
        doorOpen: () => world.hatch,
        leave: () => goVault(),
        give(o) { Object.entries(o).forEach(([k, v]) => { needs[k] = Math.min(100, needs[k] + v); if (needs[k] > 40) warned[k] = 0; }); paintNeeds(); },
        onNotebook() {
          const nbRaw = world.playerName ? EP.notebookText.replace("______", world.playerName) : EP.notebookText;
          el.nbText.innerHTML = renderEnglish(nbRaw);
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
      showTip("room1", 250);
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
    const mb = $("#mapBtn"); if (mb) mb.hidden = !godOn;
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
    p.hidden = !world.hatch; p.querySelector("b").textContent = matCount(); paintLevel(); paintHp();
    const ib = $("#invBtn"); if (ib) ib.hidden = !world.hatch;
  }
  // ---------- zdraví, kuchyně, jídlo v terénu, táboření a sny ----------
  function maxHp() { return godOn ? 99 : charStats().maxhp; }
  function curHp() {
    const m = maxHp();
    if (godOn) return 99;
    if (typeof world.hp !== "number" || isNaN(world.hp)) world.hp = m;
    world.hp = Math.max(1, Math.min(m, Math.round(world.hp)));
    return world.hp;
  }
  function setHp(v) {
    if (godOn) { paintHp(); return 99; }
    const m = maxHp();
    world.hp = Math.max(1, Math.min(m, Math.round(v)));
    persist(); paintHp();
    return world.hp;
  }
  function paintHp() {
    const b = $("#hpBtn"); if (!b) return;
    b.hidden = !world.hatch && !godOn;
    const h = curHp(), m = maxHp();
    b.querySelector("b").textContent = godOn ? "99" : `${h}/${m}`;
    b.classList.toggle("low", !godOn && h <= Math.ceil(m * 0.4));
    b.classList.toggle("fed", world.fed > 0);
  }
  function kitchenLv() { const r = V.rooms.find((x) => x.id === "kuchyne"); return r ? lvl(r) : 0; }
  function foodHeal(id, byFire) {
    const it = IT[id]; if (!it || !it.heal) return 0;
    if (it.heal >= 90) return maxHp();
    const kl = kitchenLv();
    const kBonus = kl >= 3 ? 2 : kl >= 2 ? 1 : 0;
    return it.heal + kBonus + (byFire ? 2 : 0);
  }
  const totalItem = (id) => (world.bag[id] || 0) + (world.store[id] || 0);
  function consumeOne(id) {
    if (godOn) return true;
    if ((world.bag[id] || 0) > 0) { world.bag[id]--; if (!world.bag[id]) delete world.bag[id]; return true; }
    if ((world.store[id] || 0) > 0) { world.store[id]--; if (!world.store[id]) delete world.store[id]; return true; }
    return false;
  }
  const FOOD_ORDER = ["ration", "soup", "roast", "stew", "can", "water", "meat"];
  function getEdibles(byFire) {
    return FOOD_ORDER.filter((id) => IT[id] && IT[id].heal && itemKnown(id) && totalItem(id) > 0).map((id) => {
      const it = IT[id];
      return { id, name: it.cz, en: it.en, icon: it.icon, qty: totalItem(id), heal: foodHeal(id, byFire), cooked: !!it.cooked, drink: !!it.drink, fed: !!it.fed,
        say: it.drink ? "Water. Much better." : it.cooked ? "Warm food. I feel stronger." : "Food. That helps." };
    });
  }
  function eatFoodItem(id, byFire, silent) {
    const it = IT[id]; if (!it || !it.heal || !itemKnown(id) || totalItem(id) <= 0) return 0;
    const h0 = curHp(), m = maxHp();
    if (!godOn && h0 >= m && !it.fed) { if (!silent) toast("Zdraví už máš plné."); return 0; }
    const gain = foodHeal(id, byFire);
    if (!consumeOne(id)) return 0;
    const h1 = setHp(Math.min(m, h0 + gain));
    if (it.fed) world.fed = 1;
    persist(); updateParts();
    if (!silent) {
      vibe([16, 18, 22]); beep(740, 90);
      speak(it.drink ? "Water. Much better." : it.cooked ? "Warm food. I feel stronger." : "Food. That helps.");
      const diff = h1 - h0;
      toast(it.fed ? `Sníš ${it.cz}: zdraví doplněno + bonus +1 AP do příštího boje!` : `${it.drink ? "Napiješ se" : "Sníš"} ${it.cz} (+${diff} HP).`);
    }
    return Math.max(1, h1 - h0);
  }
  function cookCards() {
    if (!fixed("kuchyne")) return "";
    const kl = kitchenLv();
    const kBonus = kl >= 3 ? "+2 HP" : kl >= 2 ? "+1 HP" : "základ";
    let h = `<h3 class="ghead">Vaření na cesty</h3><p class="sub small">Uvařené jídlo si bereš s sebou do terénu i do boje. Bonus kuchyně (${ROMAN[kl]}): <b>${kBonus}</b> ke každému jídlu.</p><div class="crafts">`;
    h += (window.COOK || []).map((c) => {
      const it = IT[c.id];
      const okLv = kl >= c.kuchyne, okMat = hasItems(c.from), ok = okLv && (godOn || okMat);
      const healTxt = c.heal >= 90 ? "plné HP + 1 AP" : `+${foodHeal(c.id, false)} HP`;
      const reqTxt = Object.entries(c.from).map(([i, n]) => `${n}× ${esc(itemKnown(i) ? IT[i].cz : IT[i].en.toUpperCase())} (${have(i)})`).join(" + ");
      const lvTag = okLv ? "" : ` · vyžaduje Kuchyni ${ROMAN[c.kuchyne]}`;
      return `<div class="craft"><img src="${it.icon}" alt=""><div><b>${esc(it.cz)} <span class="healtag">${healTxt}</span></b><small>${reqTxt}${lvTag} · mám ${totalItem(c.id)}</small></div><button class="fix" data-cook="${c.id}"${ok ? "" : " disabled"}>Uvařit</button></div>`;
    }).join("") + `</div>`;
    return h;
  }
  function doCook(cid) {
    const c = (window.COOK || []).find((x) => x.id === cid); if (!c) return;
    if (kitchenLv() < c.kuchyne || (!godOn && !hasItems(c.from))) return;
    if (!godOn) useItems(c.from);
    world.store[cid] = (world.store[cid] || 0) + 1;
    (c.learn || []).forEach(([en, cz]) => { if (!words.has(en)) addWord(en, cz); });
    gainXP(10); persist(); updateParts();
    vibe([18, 22, 18]); beep(820, 90); speak("Warm food.");
    toast(`Uvařeno: ${IT[cid].cz} (připraveno do terénu i do boje).`);
    openRoomPage(V.rooms.find((r) => r.id === "kuchyne"));
  }
  function nextDream() {
    const list = window.DREAMS || [];
    const unseen = list.find((d) => !(world.dreams || []).includes(d.id));
    return unseen || null;
  }
  function openCamp() {
    if (fightCtl) return toast("Během boje nemůžeš tábořit — použij tlačítko Jíst v boji.");
    const ov = $("#camp"), box = $("#campBody"), out = mode === "out";
    const draw = () => {
      const h = curHp(), m = maxHp(), pct = Math.round(100 * h / Math.max(1, m));
      const woodN = totalItem("wood"), foods = getEdibles(out && woodN > 0);
      const kl = kitchenLv(), nd = nextDream(), allDreams = window.DREAMS || [];
      let html = `<h2 class="ink">${out ? "Táboření v pustině" : "Odpočinek a spánek"}</h2>`;
      html += `<p class="sub">Den <b>${world.day}</b>${world.fed ? " · <b class='fed-tag'>Nasycený (+1 AP do boje)</b>" : ""}</p>`;
      html += `<div class="camp-hp"><span>Zdraví</span><div class="gauge"><i class="${pct <= 40 ? "low" : pct <= 75 ? "mid" : "hi"}" style="width:${pct}%"></i></div><b>${h} / ${m} HP</b></div>`;
      html += `<h3 class="ghead">Najíst se ${out ? "(v terénu)" : "(ze zásob)"}</h3>`;
      if (foods.length) {
        html += `<p class="sub small">${kl > 0 ? `Kuchyně ${ROMAN[kl]} je aktivní.` : "Oprav Kuchyni v trezoru, ať můžeš vařit teplá jídla (+6 až plné HP)."}${out && woodN > 0 ? " U táboráku jídlo ohřeješ (+2 HP navíc)." : ""}</p>`;
        html += `<div class="crafts">` + foods.map((f) => {
          const healLbl = f.heal >= m ? "plné HP" : `+${f.heal} HP`;
          const dis = !godOn && h >= m && !f.fed ? " disabled" : "";
          return `<div class="craft"><img src="${f.icon}" alt=""><div><b>${esc(f.name)} ×${f.qty} <span class="healtag">${healLbl}${f.fed ? " +1 AP" : ""}</span></b><small>${esc(f.en.toUpperCase())}</small></div><button class="fix" data-eat="${f.id}"${dis}>${f.drink ? "Napít se" : "Sníst"}</button></div>`;
        }).join("") + `</div>`;
      } else {
        html += `<p class="sub small">Nemáš žádné přeložené jídlo ani vodu. Najdi konzervu, vodu nebo maso venku (a přelož je v Batohu), případně uvař teplé jídlo v Kuchyni.</p>`;
      }
      html += `<h3 class="ghead">${out ? "Přenocovat venku" : "Spánek v bezpečí"}</h3>`;
      if (out) {
        const fireHeal = Math.max(4, Math.ceil(m * 0.75)), coldHeal = Math.max(3, Math.ceil(m * 0.45));
        const hasFire = godOn || (itemKnown("wood") && woodN > 0);
        html += `<div class="camp-actions">`;
        html += `<button class="play camp-go" id="campFire"${hasFire ? "" : " disabled"}>🔥 Rozdělat táborák a spát<small>${godOn ? "Božský mód: zdarma" : `Spotřebuje 1× dřevo (máš ${woodN})`} · doplní +${fireHeal} HP · ${nd ? `sen: ${esc(nd.title)}` : "noční konsolidace paměti"}</small></button>`;
        html += `<button class="ghost camp-alt" id="campCold">🌙 Přespat bez ohně<small>Zdarma · doplní +${coldHeal} HP · ${nd ? `sen: ${esc(nd.title)}` : "noc v pustině"}</small></button>`;
        html += `</div>`;
      } else {
        html += `<div class="camp-actions"><button class="play camp-go" id="campVault">🌙 Vyspat se do rána<small>Bezpečný spánek · 100 % HP · ${nd ? `nový flashback: ${esc(nd.title)}` : "noční konsolidace dnešních slov"}</small></button></div>`;
      }
      html += `<button type="button" class="ghost camp-alt" id="campShip">✍️ Lodní deník (1 věta z dneška)<small>Poskládej krátkou anglickou vzpomínku dne (Celoživotní domácí úkol)</small></button>`;
      if ((world.doneToday || []).length) {
        html += `<div class="done-list"><h3 class="ghead">Co už máš dnes za sebou (${world.doneToday.length})</h3><ul>${world.doneToday.slice(-6).reverse().map((x) => `<li>✓ ${esc(x)}</li>`).join("")}</ul></div>`;
      }
      const seenCount = (world.dreams || []).length;
      html += `<div class="camp-dreams"><h3 class="ghead">Vzpomínky ze spánku (${seenCount}/${allDreams.length})</h3><p class="sub small">${nd ? `Při příštím spánku se ti bude zdát vzpomínka <b>${esc(nd.title)}</b> a odemkne se v Deníku.` : "Všechny vzpomínky z deníku už máš odemčené. Můžeš si je kdykoli přehrát v Deníku nebo níže:"}</p>`;
      if (seenCount > 0 || godOn) {
        html += `<div class="dream-chips">` + allDreams.filter((d) => godOn || (world.dreams || []).includes(d.id)).map((d) => `<button class="wchip got" data-dr="${d.id}"><b>${esc(d.title)}</b><i>přehrát sen</i></button>`).join("") + `</div>`;
      }
      html += `</div>`;
      box.innerHTML = html;
      box.querySelectorAll("[data-eat]").forEach((b) => b.onclick = () => { eatFoodItem(b.dataset.eat, out && woodN > 0); draw(); });
      const cf = $("#campFire"); if (cf) cf.onclick = () => { ov.hidden = true; doSleep({ where: "fire", useWood: true }); };
      const cc = $("#campCold"); if (cc) cc.onclick = () => { ov.hidden = true; doSleep({ where: "cold", useWood: false }); };
      const cv = $("#campVault"); if (cv) cv.onclick = () => { ov.hidden = true; doSleep({ where: "vault", useWood: false }); };
      const cs = $("#campShip"); if (cs) cs.onclick = () => { ov.hidden = true; openShipLog(); };
      box.querySelectorAll("[data-dr]").forEach((b) => b.onclick = () => {
        const dr = allDreams.find((x) => x.id === b.dataset.dr);
        if (dr) { ov.hidden = true; playDream(dr, { replay: true }); }
      });
    };
    draw(); ov.hidden = false; box.parentElement.scrollTop = 0;
    $("#campClose").onclick = () => { ov.hidden = true; };
    showTip("camp", 220);
  }
  // Noční konsolidace paměti (Paměť kap. 9): 3 klidné snové záblesky slov z dnešního dne
  function runNightConsolidation(dayWordsList, onDone) {
    const ov = $("#dream"), box = $("#dreamBody");
    if (!ov || !box || !dayWordsList || !dayWordsList.length) return onDone && onDone(0);
    let idx0 = 0, hits = 0;
    const allCz = [...words.values()];
    const step = () => {
      if (idx0 >= dayWordsList.length) { ov.hidden = true; return onDone && onDone(hits); }
      const en = dayWordsList[idx0], cz = words.get(en) || GL[en] || en;
      const opts = shuffle([cz, ...shuffle([...new Set(allCz.filter((x) => x && x !== cz))]).slice(0, 2)]);
      box.innerHTML = `<div class="dream-head"><span class="dream-badge">NOČNÍ KONSOLIDACE · ${idx0 + 1} / ${dayWordsList.length}</span><h2>Ozvy dnešního dne</h2></div>
        <div class="dream-text"><p class="dream-en" style="text-align:center;font-size:28px;text-transform:uppercase">${esc(en)}</p>
        <p class="dream-cz" style="text-align:center">Mozek ve spánku přelévá dnešní slovo do dlouhodobé paměti. Co znamená?</p></div>
        <div class="dream-acts">${opts.map((o) => `<button type="button" class="dream-opt" data-nc="${esc(o)}"><b>${esc(o)}</b></button>`).join("")}</div>`;
      speak(en, 0.88);
      let lock = false;
      box.querySelectorAll("[data-nc]").forEach((b) => b.onclick = () => {
        if (lock) return; lock = true;
        const good = b.dataset.nc === cz;
        if (good) { hits++; beep(920, 80); if (window.MEM) MEM.consolidate(en); b.classList.add("ok"); }
        else { softTick(); b.classList.add("miss"); toast(`${en} = ${cz}`); }
        setTimeout(() => { idx0++; step(); }, good ? 650 : 1200);
      });
    };
    ov.hidden = false; box.parentElement.scrollTop = 0;
    $("#dreamClose").onclick = () => { ov.hidden = true; onDone && onDone(hits); };
    step();
  }
  function doSleep(opts) {
    opts = opts || {};
    const prevDay = world.day || 1, m = maxHp();
    if (opts.useWood && !godOn) consumeOne("wood");
    const gain = opts.where === "vault" ? m : opts.where === "fire" ? Math.max(4, Math.ceil(m * 0.75)) : Math.max(3, Math.ceil(m * 0.45));
    const h0 = curHp(), h1 = setHp(Math.min(m, h0 + gain));
    const todayRecalls = window.MEM ? MEM.dayWords(prevDay, [...words.keys()], 3) : [];
    world.day = prevDay + 1;
    markWin(`Spánek (Den ${world.day})`);
    updateParts();
    vibe([25, 40, 25]);
    const dr = nextDream();
    const afterNight = (consHits) => {
      const consTxt = consHits ? ` · upevněno ${consHits} slov` : "";
      const wakeMsgTxt = opts.where === "vault"
        ? `Den ${world.day}. Vyspal ses v trezoru (${h1}/${m} HP${consTxt}).`
        : opts.where === "fire"
          ? `Den ${world.day}. Ráno u dohořívajícího ohně (+${h1 - h0} HP${consTxt}).`
          : `Den ${world.day}. Studená noc v pustině (+${h1 - h0} HP${consTxt}).`;
      if (dr) {
        playDream(dr, { onEnd: () => { toast(wakeMsgTxt); if (mode === "vault") vaultIdle(); } });
      } else {
        el.dark.style.transition = "opacity .55s ease"; el.dark.style.opacity = 1;
        speak("Good morning.");
        setTimeout(() => {
          el.dark.style.opacity = 0;
          toast(wakeMsgTxt);
          if (mode === "vault") vaultIdle();
        }, 650);
      }
    };
    if (todayRecalls.length >= 2 && opts.where !== "cold") {
      runNightConsolidation(todayRecalls, afterNight);
    } else {
      afterNight(0);
    }
  }
  function playDream(dr, opts) {
    opts = opts || {};
    const ov = $("#dream"), box = $("#dreamBody");
    if (!ov || !box || !dr) return;
    let si = 0, extra = null;
    const finishDream = () => {
      ov.hidden = true;
      const first = !(world.dreams || []).includes(dr.id);
      if (first) {
        world.dreams = world.dreams || [];
        world.dreams.push(dr.id);
        done.add(dr.id);
        (dr.words || []).forEach(([en, cz]) => { if (!words.has(en)) addWord(en, cz); });
        gainXP(25);
        markWin(`Vzpomínka: ${dr.title}`);
        updateCount();
        toast(`Vzpomínka „${dr.title}“ se zapsala do Deníku (+25 XP).`);
      }
      if (opts.onEnd) opts.onEnd();
    };
    const render = () => {
      const step = dr.steps[si];
      if (!step) return finishDream();
      const enText = extra ? extra.en : step.en;
      const czText = extra ? extra.cz : step.cz;
      let html = `<div class="dream-head"><span class="dream-badge">FLASHBACK · ${esc(dr.subtitle)}</span><h2>${esc(dr.title)}</h2></div>`;
      html += `<div class="dream-art mood-${dr.mood || "warm"}"><img src="${dr.img}" alt=""></div>`;
      html += `<div class="dream-text"><p class="dream-en">${renderEnglish(enText)}</p><p class="dream-cz">${esc(czText)}</p><button type="button" class="pin-s dream-pin" id="dreamPin" title="Uložit větu do Zlodějského pytle">📌 Uložit větu</button></div>`;
      html += `<div class="dream-acts"></div>`;
      html += `<p class="sub small dream-tip">Klepni na tlumené anglické slovo, pokud si ho chceš procvičit a uložit do Deníku.</p>`;
      box.innerHTML = html;
      const dp = $("#dreamPin"); if (dp) dp.onclick = () => stealPhrase(enText, czText, `Sen: ${dr.title}`);
      const enEl = box.querySelector(".dream-en");
      const refreshRead = () => { enEl.innerHTML = renderEnglish(enText); readable(enEl, refreshRead); };
      readable(enEl, refreshRead);
      if (extra) speak(extra.en); else if (step.voice) speak(step.voice);
      const acts = box.querySelector(".dream-acts");
      if (!extra && step.choices && step.choices.length) {
        step.choices.forEach((ch) => {
          const b = document.createElement("button"); b.className = "dream-opt";
          b.innerHTML = `<b>${esc(ch.en)}</b><small>${esc(ch.cz)}</small>`;
          b.onclick = () => {
            if (ch.tag) { world.identity = world.identity || {}; world.identity[dr.id] = ch.tag; persist(); }
            speak(ch.en); extra = { en: ch.replyEn, cz: ch.replyCz }; render();
          };
          acts.appendChild(b);
        });
      } else {
        const b = document.createElement("button"); b.className = "play";
        b.textContent = si + 1 >= dr.steps.length ? (opts.replay ? "Zavřít vzpomínku ▶" : "Probudit se ▶") : "Dál ve snu ▶";
        b.onclick = () => { extra = null; si++; render(); };
        acts.appendChild(b);
      }
    };
    ov.hidden = false; box.parentElement.scrollTop = 0;
    $("#dreamClose").onclick = finishDream;
    render();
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
      const lists = out ? [["Batoh", world.bag, "Co najdu, nesu domů. Když padnu, batoh je pryč."]] : [["Sklad", world.store, "Z přeložených předmětů můžu v dílně opravovat a v kuchyni vařit."], ["Batoh", world.bag, ""]];
      if (out) {
        const prov = Object.fromEntries(Object.entries(world.store).filter(([id, n]) => n > 0 && IT[id] && IT[id].heal && itemKnown(id)));
        if (Object.keys(prov).length) lists.push(["Zásoby jídla na cestu", prov, "Uvařené jídlo z kuchyně a pití — můžeš sníst rovnou v terénu."]);
        if (Object.keys(world.store).some((id) => world.store[id] > 0 && IT[id] && !itemKnown(id) && IT[id].kind === "spec")) lists.push(["Doma ve skladu (zvláštní věci)", Object.fromEntries(Object.entries(world.store).filter(([id, n]) => n > 0 && IT[id] && IT[id].kind === "spec")), "Klíče a zvláštní věci můžu přeložit i tady."]);
      }
      const hCur = curHp(), hMax = maxHp();
      let h = `<h2 class="ink">${out ? "Batoh" : "Sklad"}</h2>`;
      h += `<p class="sub">Zdraví: <b>${hCur}/${hMax} HP</b> · Den <b>${world.day}</b> · Peníze: <b>${world.money || 0} $</b>${(world.store.firebomb || 0) + (world.bag.firebomb || 0) ? ` · zápalné láhve: <b>${(world.store.firebomb || 0) + (world.bag.firebomb || 0)}</b>` : ""}</p>`;
      h += `<button class="fix inv-camp" id="invCampBtn">${out ? "🔥 Tábořit a přespat v pustině" : "🌙 Spát a snít v trezoru"}</button>`;
      if (!out) h += `<p class="sub">Materiál na opravy místností: <b>${matCount()}</b> (jen přeložené).</p>`;
      lists.forEach(([title, bag, note], li) => {
        const ids = Object.keys(bag).filter((id) => bag[id] > 0 && IT[id]);
        if (li > 0 && !ids.length) return;
        if (lists.length > 1) h += `<h3 class="ghead">${title}</h3>`;
        if (note) h += `<p class="sub small">${note}</p>`;
        h += ids.length ? `<div class="items">` + ids.map((id) => {
          const known = itemKnown(id), it = IT[id];
          const hl = known && it.heal ? foodHeal(id, false) : 0;
          const eatBtn = known && hl ? `<button class="tr eat" data-eat="${id}">${it.drink ? "Napít se" : "Sníst"} (+${hl >= hMax ? "plné" : hl} HP)</button>` : "";
          return `<div class="item${known ? "" : " unknown"}" data-i="${id}"><img src="${it.icon}" alt=""><b>${bag[id] > 1 ? "×" + bag[id] : ""}</b><span>${esc(itemLabel(id))}</span>${known ? (it.note ? `<small>${esc(it.note)}</small>` : "") + eatBtn : `<button class="tr" data-t="${id}">Přeložit</button>`}</div>`;
        }).join("") + `</div>` : `<p class="sub">Prázdno.</p>`;
      });
      box.innerHTML = h;
      const icb = $("#invCampBtn"); if (icb) icb.onclick = () => { ov.hidden = true; openCamp(); };
      box.querySelectorAll(".item").forEach((d) => d.addEventListener("click", () => speak(IT[d.dataset.i].en)));
      box.querySelectorAll(".tr[data-t]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); translate(b.dataset.t); }));
      box.querySelectorAll("[data-eat]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); eatFoodItem(b.dataset.eat, false); draw(); }));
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
    showTip("inv", 220);
  }

  // ---------- aktivní dublér (parťák k učení: Rose / Lena / Profesor B7) ----------
  const BUDDIES = {
    rose: { name: "Paní Rose", img: "art/cu/npc_rose.webp", ok: ["Výborně, drahý!", "Přesně tak, máš to v sobě.", "Jde ti to skvěle."], miss: ["To nevadí — přesně tahle chyba se pamatuje nejlíp.", "Zkusíme si tu větu říct ještě jednou v klidu.", "Klid, příště už to naskočí samo."] },
    lena: { name: "Doktorka Lena", img: "art/cu/npc_lena.webp", ok: ["Klidný dech, pevná paměť.", "Dobrá práce. Mozek si to ukládá.", "Přesné."], miss: ["Žádný stres. Chyba je jen signál, kam zaměřit pozornost.", "Zhluboka se nadechni, zopakujeme si to za chvíli.", "V pořádku — krátká chyba upevní stopu."] },
    robot: { name: "Profesor B7", img: "art/cu/npc_robot.webp", ok: ["PERFEKTNÍ! +100 % efektivity!", "VÝBORNĚ, ŽÁKU! Další!", "SYNAPSE ZPEVNĚNY!"], miss: ["KALIBRACE! Chyba zaznamenána — přepisujeme obvod.", "ZAJÍMAVÉ! Zkusíme to znovu za tři kroky.", "NEVZDÁVEJ TO! Tuhle mezeru hned zacelíme."] }
  };
  function buddyHtml(kind, extra) {
    const bid = world.buddy; if (!bid || !BUDDIES[bid]) return "";
    const b = BUDDIES[bid], pool = b[kind] || b.ok;
    const line = extra || pool[Math.floor(Math.random() * pool.length)];
    return `<div class="buddy-bar"><img src="${b.img}" alt=""><div><b>${esc(b.name)}</b><span>${esc(line)}</span></div></div>`;
  }
  function segBar(cur, total, results) {
    let h = `<div class="qsegs">`;
    for (let k = 0; k < total; k++) {
      const r = results[k];
      h += `<i class="${r === 1 ? "ok" : r === 0 ? "miss" : k === cur ? "cur" : ""}"></i>`;
    }
    return h + `</div>`;
  }

  // ---------- zkouška z gramatiky (generování před pravidlem + lešení + Trenér B + oprava chyb) ----------
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function openGram(topic, title, onPass) {
    const T = window.GRAM[topic], q = $("#quiz"), box = $("#quizBody"); q.hidden = false;
    const qs = shuffle(T.q.slice()).slice(0, 3).map((x) => ({ t: "q", d: x }));
    qs.splice(2, 0, { t: "build", d: shuffle(T.build.slice())[0] });
    qs.push({ t: "type", d: shuffle(T.type.slice())[0] });
    let i = 0, ok = 0, retryMode = false;
    const res = [], missed = [];
    $("#quizClose").onclick = () => { q.hidden = true; };

    function showIntro() {
      box.innerHTML = `<h2 class="ink">Zkouška</h2><p class="sub">${esc(title)} · ~2 min</p><h3 class="ghead">${esc(T.name)}</h3><div class="rule">${T.rule}</div>
        ${buddyHtml("ok", "Během zkoušky si kdykoli můžeš otevřít tahák (? Pravidlo). Chybné otázky si na konci můžeš hned opravit.")}
        <p class="sub small">5 otázek. Projdeš se 4 správnými odpověďmi. Když to nevyjde, předměty zůstanou.</p><button class="play" id="gGo">Začít zkoušku ▶</button>`;
      $("#gGo").onclick = ask;
    }
    // Generování před pravidlem: u nového tématu 1 bleskový odhad intuitivně (otevře informační mezeru bez penalizace)
    if (!world.gramDone[topic] && T.q && T.q.length) {
      const [sent, right, wrong, cz] = T.q[0], full = cap(sent.includes("___") ? sent.replace("___", right) : right);
      box.innerHTML = `<h2 class="ink">Zkus odhadnout</h2><p class="sub">${esc(T.name)} · rozcvička před pravidlem (bez bodů)</p>
        <p class="gsent">${esc(sent).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cz || "")}</p><div class="qopts"></div>
        <button class="ghost" id="gSkipPre" style="margin-top:10px">Rovnou k pravidlu ▶</button>`;
      $("#gSkipPre").onclick = showIntro;
      shuffle([right, ...wrong]).forEach((o) => {
        const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => {
          const g = o === right; b.classList.add(g ? "right" : "wrong");
          if (!g) [...box.querySelectorAll(".qopts button")].forEach((x) => { if (x.textContent === right) x.classList.add("right"); });
          if (g) beep(920, 80); else softTick();
          speak(full);
          box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>`;
          setTimeout(showIntro, g ? 900 : 1500);
        };
        box.querySelector(".qopts").appendChild(b);
      });
    } else {
      showIntro();
    }

    const head = () => `<div class="qtop"><h2 class="ink">${retryMode ? "Opravná šance" : "Zkouška"}</h2><button type="button" class="qscaf" id="gRuleBtn">? Pravidlo</button></div>
      <p class="sub">${esc(T.name)} · ${i + 1} z ${qs.length}</p>${segBar(i, qs.length, res)}
      <div class="rule qrule" id="gRuleBox" hidden>${T.rule}</div>`;
    const wireRule = () => {
      const rb = $("#gRuleBtn"), rbox = $("#gRuleBox");
      if (rb && rbox) rb.onclick = () => { rbox.hidden = !rbox.hidden; rb.classList.toggle("on", !rbox.hidden); };
    };
    const next = (good, full, it) => {
      res[i] = good ? 1 : 0;
      if (good) { ok++; beep(990, 90); gainXP(4); }
      else { softTick(); if (!retryMode) missed.push(it); }
      if (full) speak(full);
      if (!good) {
        const tip = document.createElement("div"); tip.className = "coach-tip";
        tip.innerHTML = buddyHtml("miss") + `<div class="rule small">${T.rule}</div>`;
        box.appendChild(tip);
      }
      setTimeout(() => { i++; ask(); }, good ? 850 : 2100);
    };
    function ask() {
      if (i >= qs.length) return finish();
      const it = qs[i];
      if (it.t === "q") {
        const [sent, right, wrong, cz] = it.d, full = cap(sent.includes("___") ? sent.replace("___", right) : right);
        box.innerHTML = head() + `<p class="gsent">${esc(sent).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cz || "")}</p><div class="qopts"></div>`;
        wireRule();
        shuffle([right, ...wrong]).forEach((o) => { const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
          b.onclick = () => { if (box.dataset.lock === "1") return; box.dataset.lock = "1"; const g = o === right; b.classList.add(g ? "right" : "wrong");
            if (!g) [...box.querySelectorAll(".qopts button")].forEach((x) => { if (x.textContent === right) x.classList.add("right"); });
            box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>`; setTimeout(() => { box.dataset.lock = "0"; }, 50); next(g, full, it); };
          box.querySelector(".qopts").appendChild(b); });
      } else if (it.t === "build") {
        const [cz, en, extra] = it.d, target = en.split(" "), tiles = shuffle(target.concat(extra));
        const pick = [];
        box.innerHTML = head() + `<p class="qhow">Slož anglicky:</p><p class="gsent cz">${esc(cz)}</p><div class="gline" id="gLine"></div><div class="gtiles" id="gTiles"></div><button class="play" id="gChk">Zkontrolovat</button>`;
        wireRule();
        const paint = () => {
          $("#gLine").innerHTML = pick.map((k, j) => `<button class="tile on" data-j="${j}">${esc(tiles[k])}</button>`).join("") || `<span class="ph">klepni na slova dole</span>`;
          $("#gTiles").innerHTML = tiles.map((w, k) => `<button class="tile${pick.includes(k) ? " used" : ""}" data-k="${k}"${pick.includes(k) ? " disabled" : ""}>${esc(w)}</button>`).join("");
          $("#gLine").querySelectorAll("[data-j]").forEach((b) => b.onclick = () => { pick.splice(+b.dataset.j, 1); paint(); });
          $("#gTiles").querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { pick.push(+b.dataset.k); speak(tiles[+b.dataset.k]); paint(); });
        };
        paint();
        $("#gChk").onclick = () => { const said = pick.map((k) => tiles[k]).join(" "); const g = said.toLowerCase() === en.toLowerCase();
          $("#gLine").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(g ? en : en)}</span>${g ? "" : `<small class="gwas">tvůj návrh: ${esc(said || "…")}</small>`}`; $("#gChk").disabled = true; next(g, en + ".", it); };
      } else {
        const [sent, right] = it.d, base = sent.match(/\(([^)]+)\)/), clean = sent.replace(/\s*\([^)]*\)/, "");
        box.innerHTML = head() + `<p class="qhow">Napiš chybějící slovo${base ? ` (základ: <b>${esc(base[1])}</b>)` : ""}:</p><p class="gsent">${esc(clean).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p>
          <input id="gIn" class="gin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="anglicky…"><button class="play" id="gChk">Zkontrolovat</button>`;
        wireRule();
        const inp = $("#gIn"); setTimeout(() => inp.focus(), 100);
        const chk = () => { const v = inp.value.trim().toLowerCase().replace(/[’]/g, "'"), g = v === right.toLowerCase(), full = cap(clean.replace("___", right));
          box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>${g ? "" : `<br><small>tvůj návrh: ${esc(v || "…")}</small>`}`; $("#gChk").disabled = true; inp.disabled = true; next(g, full, it); };
        $("#gChk").onclick = chk; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") chk(); });
      }
    }
    function finish() {
      const pass = retryMode ? ok === qs.length : ok >= 4;
      if (window.MEM) MEM.review("gram:" + topic, pass, Date.now(), { day: world.day });
      const canRetry = !pass && !retryMode && missed.length > 0 && missed.length <= 3;
      box.innerHTML = `<h2 class="ink">Zkouška</h2><p class="sub">${esc(T.name)}</p><p class="qscore">${ok} / ${qs.length}</p>
        ${buddyHtml(pass ? "ok" : "miss", pass ? "Skvěle! Pravidlo už máš pod kůží." : "Skoro! Oprav si jen tyhle chyby a zkouška je tvoje.")}
        ${pass ? "" : `<div class="rule">${T.rule}</div>`}
        ${canRetry ? `<button class="play" id="gRetry">Opravit jen ${missed.length} chyby ▶</button>` : ""}
        <button class="${canRetry ? "ghost" : "play"}" id="gDone">${pass ? "Hotovo" : "Zkusit celou znovu"}</button>`;
      const rb = $("#gRetry");
      if (rb) rb.onclick = () => { retryMode = true; qs.length = 0; missed.forEach((m) => qs.push(m)); missed.length = 0; res.length = 0; i = 0; ok = 0; ask(); };
      $("#gDone").onclick = () => {
        if (pass) {
          q.hidden = true; const first = !world.gramDone[topic]; world.gramDone[topic] = true;
          markWin(`Gramatika: ${T.name}`);
          gainXP(first ? 15 : 5); onPass && onPass();
        } else openGram(topic, title, onPass);
      };
    }
  }

  // ---------- zkušenosti a úrovně postavy ----------
  // XP: nové slovo 2, testík 2 za správnou odpověď, zkouška z gramatiky 25, prozkoumaná obrazovka 20,
  // oprava místnosti 30, vylepšení 40, výbava 25, zabitý nepřítel podle druhu a úrovně (FOES.xp).
  // Úroveň: celkem potřeba 30 * L * (L + 1) XP (60, 180, 360, 600…). Každá úroveň +1 život a jeden bonus na výběr.
  const xpTotal = (L) => 30 * L * (L + 1);
  let pendingUp = 0, holdUp = false;
  function flushLevelUp() { if (pendingUp) { const n = pendingUp; pendingUp = 0; setTimeout(() => levelUp(n), 1400); } }
  const PERKS = [
    ["hp", "Tvrdá kůže", "+3 životy", "heart"], ["aim", "Pevná ruka", "+5 % k přesnosti", "aim"], ["ap", "Rychlé nohy", "+1 akční bod v boji", "turtle"], ["melee", "Těžká ruka", "+1 poškození zbraní na blízko", "swords"]
  ];
  function gainXP(n) {
    if (!n) return;
    world.xp += n; let up = 0;
    while (world.xp >= xpTotal(world.plv)) { world.plv++; up++; }
    persist(); paintLevel();
    if (up) { if (fightCtl || holdUp) pendingUp += up; else setTimeout(() => levelUp(up), 900); }   // během boje se volba bonusu odloží
  }
  function paintLevel() { const b = $("#lvBtn"); if (!b) return; b.hidden = !world.hatch; b.querySelector("b").textContent = world.plv; }
  function levelUp(n) {
    const ov = $("#inv"), box = $("#invBody");
    beep(660, 90); setTimeout(() => beep(880, 90), 120); setTimeout(() => beep(1320, 200), 240);
    box.innerHTML = `<h2 class="ink">Nová úroveň!</h2><p class="lvbig">${world.plv}</p><p class="sub">Angličtina mě posouvá. Životy +1. Vyber si jeden bonus:</p><div class="perks"></div>`;
    PERKS.forEach(([id, name, what, ico]) => {
      if (id === "ap" && world.perks.ap >= 3) return;
      if (id === "melee" && (world.perks.melee || 0) >= 2) return;
      const b = document.createElement("button"); b.className = "perk";
      b.innerHTML = `<img src="art/ico/${ico}.webp" alt=""><b>${esc(name)}</b><small>${esc(what)}</small>`;
      b.onclick = () => { world.perks[id] = (world.perks[id] || 0) + 1; setHp(curHp() + (id === "hp" ? 4 : 2)); persist(); toast(`${name}: ${what}`); if (n > 1) levelUp(n - 1); else ov.hidden = true; };
      box.querySelector(".perks").appendChild(b);
    });
    $("#invClose").onclick = () => { ov.hidden = true; };
    ov.hidden = false;
  }
  function charStats() {
    const lena = (world.residents || []).includes("lena") ? 2 : 0;
    return { maxhp: 12 + (world.plv - 1) + world.perks.hp * 3 + lena, ap: 8 + world.perks.ap, aim: world.perks.aim * 5 };
  }
  // lidé, kteří bydlí v trezoru (pozvaní z pustiny): večerní Kruh židlí ve společenské místnosti
  const RES_LINES = {
    rose: [
      { en: "Yesterday Mia sat by the dark pipe and waited two hours. Then a tiny mouse ran out. Mia didn't catch it — she just sat there, proud of the chase.", cz: "Včera Mia seděla u tmavé trubky a dvě hodiny čekala. Pak vyběhla malinká myš. Mia ji nechytila — jen tam seděla, pyšná na to, že hlídala." },
      { en: "My husband drove a blue bus every morning at six. One winter day the engine died, so he made hot tea for twelve strangers on the road.", cz: "Můj manžel každé ráno v šest řídil modrý autobus. Jednou v zimě motor zhasl, tak uvařil horký čaj dvanácti cizím lidem u silnice." },
      { en: "When I came down the ladder, my knees shook. But then I smelled warm soup. It is good to have neighbors again.", cz: "Když jsem lezla dolů po žebříku, třásla se mi kolena. Ale pak jsem ucítila teplou polévku. Je dobré mít zase sousedy." }
    ],
    lena: [
      { en: "Anna always kept a blue pencil behind her ear. When a patient cried, she drew a tiny bird on their wrist so they could breathe.", cz: "Anna vždycky nosila za uchem modrou tužku. Když pacient plakal, nakreslila mu na zápěstí malého ptáčka, aby se dokázal nadechnout." },
      { en: "For ten years I locked my hospital door every night. Last night, here in the vault, I forgot to lock it — and I slept until morning.", cz: "Deset let jsem v nemocnici každou noc zamykala dveře. Včera tady v trezoru jsem zapomněla zamknout — a spala jsem až do rána." },
      { en: "Sit down. Breathe. Eat, sleep, walk — and say one honest thing a day. That is my real medicine.", cz: "Sedni si. Dýchej. Jez, spi, choď — a řekni denně jednu upřímnou větu. To je můj skutečný lék." }
    ]
  };
  const CIRCLE_REPLIES = [
    { en: "I was afraid today, but I came back.", cz: "Dneska jsem měl strach, ale vrátil jsem se.", honest: true,
      rose: ["Fear means you are awake, dear. Thank you for telling me the truth.", "Strach znamená, že jsi živý, drahý. Děkuju, žes mi řekl pravdu."],
      lena: ["Good. Only liars say they are never afraid. Your heart is strong.", "Dobře. Jen lháři tvrdí, že nemají strach. Srdce máš silné."],
      praise: (nm) => ({ from: nm, text: "Díky, žes u stolu řekl pravdu, i když to nebylo lehké.", en: "I was afraid today, but I came back." }) },
    { en: "I learned a few new words. Slowly, one by one.", cz: "Naučil jsem se pár nových slov. Pomalu, jedno po druhém.", honest: true,
      rose: ["One brick a day builds a whole house. I am proud of you.", "Jedna cihla denně postaví celý dům. Jsem na tebe pyšná."],
      lena: ["That is how memory grows. Quietly, while you keep going.", "Přesně tak roste paměť. Potichu, zatímco jdeš dál."],
      praise: (nm) => ({ from: nm, text: "Každý den kousek. Trezor díky tobě zase ožívá.", en: "Slowly, one by one." }) },
    { en: "Everything is fine. No problems.", cz: "Všechno je v pohodě. Žádné problémy.", honest: false,
      rose: ["Alright, dear. The kettle is always hot when you want to talk.", "Dobře, drahý. Konvice je vždycky horká, až si budeš chtít popovídat."],
      lena: ["Fine is a shield. Put it down when you are ready.", "‚V pohodě‘ je štít. Až budeš chtít, můžeš ho odložit."] }
  ];
  function residentTalk(n, room) {
    const N = NPCS[n], L = RES_LINES[n] || [{ en: "Hello.", cz: "Ahoj." }];
    let i = Math.floor(Math.random() * L.length), phase = "story", replyRes = null;
    const box = $("#roomBody");
    // volby ze snů → povaha, které si obyvatelé všimnou
    const TRAIT = { tea: "careful", photo: "curious", wish: "careful", paper: "curious", ticket: "curious", collar: "brave", sit: "brave", ask: "curious", read: "curious", close: "careful", why: "curious", promise: "brave", truth: "brave", people: "brave" };
    const tally = {}; Object.values(world.identity || {}).forEach((t) => { if (TRAIT[t]) tally[TRAIT[t]] = (tally[TRAIT[t]] || 0) + 1; });
    const idTag = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
    const idNote = idTag === "brave" ? "Všimla jsem si, že neutíkáš, když jde do tuhého." : idTag === "careful" ? "Líbí se mi, jak si věci napřed v klidu prohlédneš." : idTag === "curious" ? "Pořád se ptáš a hledáš odpovědi — to je vzácné." : "";
    const draw = () => {
      const item = L[i % L.length];
      let h = `<button class="scrap back" id="resBack">◀ Zpět</button><h2 class="ink">Kruh židlí · ${esc(N.name)}</h2><div class="qimg gimg"><img src="${N.portrait}" alt=""></div>`;
      if (phase === "story") {
        h += `<div class="lesson" id="resLine">${renderEnglish(item.en)}</div>
          <div class="qact-row"><button type="button" class="pin-s" id="resPin">📌 Uložit větu</button><button type="button" class="qslow" id="resSlow">🐢 Pomalu</button></div>
          <details class="czt"><summary>Překlad</summary><p>${esc(item.cz)}</p></details>
          ${idNote ? `<p class="sub small"><i>„${esc(idNote)}“</i></p>` : ""}
          <p class="sub small">${n === "lena" ? "Lena v ošetřovně: o 2 životy víc v každém boji." : "Večerní vyprávění u stolu. Klepni na světlé slovo, pokud si ho chceš procvičit."}</p>
          <div class="qact-row"><button class="ghost" id="resNext">Jiný příběh</button><button class="play" id="resCircle">Odpovědět o svém dni ▶</button></div>`;
        box.innerHTML = h;
        speak(item.en);
        const ln = $("#resLine"); const rr = () => { ln.innerHTML = renderEnglish(item.en); readable(ln, rr); }; readable(ln, rr);
        $("#resPin").onclick = () => stealPhrase(item.en, item.cz, N.name);
        $("#resSlow").onclick = () => speak(item.en, 0.72);
        $("#resNext").onclick = () => { i++; draw(); };
        $("#resCircle").onclick = () => { phase = "ask"; draw(); };
      } else if (phase === "ask") {
        const qEn = n === "rose" ? "And you, dear? How was your day?" : "And you? Tell me honestly — how was your day?";
        const qCz = n === "rose" ? "A ty, drahý? Jaký jsi měl den?" : "A ty? Řekni mi upřímně — jaký jsi měl den?";
        h += `<div class="lesson">${renderEnglish(qEn)}</div><p class="sub small">${esc(qCz)}</p><div class="qopts">` +
          CIRCLE_REPLIES.map((r, idx) => `<button type="button" class="scrap" data-cr="${idx}"><b>${esc(r.en)}</b><br><small>${esc(r.cz)}</small></button>`).join("") + `</div>`;
        box.innerHTML = h;
        speak(qEn);
        box.querySelectorAll("[data-cr]").forEach((b) => b.onclick = () => {
          const r = CIRCLE_REPLIES[+b.dataset.cr];
          speak(r.en);
          const pair = r[n] || r.rose;
          replyRes = { en: pair[0], cz: pair[1], honest: r.honest };
          if (r.honest) {
            gainXP(10); markWin(`Kruh židlí: ${N.name}`);
            if (r.praise) { const pr = r.praise(N.name); addPraise(pr.from, pr.text, pr.en); }
          }
          phase = "after"; draw();
        });
      } else {
        h += `<div class="lesson" id="resLine">${renderEnglish(replyRes.en)}</div>
          <details class="czt" open><summary>Překlad</summary><p>${esc(replyRes.cz)}</p></details>
          <p class="sub small">${replyRes.honest ? "💛 Upřímné sdílení prohloubilo důvěru (+10 XP, vzkaz přibyl na Nástěnku pochval)." : "Kdykoli budeš chtít, židle u stolu je volná."}</p>
          <button class="play" id="resDone">Zpět do místnosti</button>`;
        box.innerHTML = h;
        setTimeout(() => speak(replyRes.en), 450);
        const ln = $("#resLine"); const rr = () => { ln.innerHTML = renderEnglish(replyRes.en); readable(ln, rr); }; readable(ln, rr);
        $("#resDone").onclick = () => openRoomPage(room);
      }
      $("#resBack").onclick = () => openRoomPage(room);
    };
    draw();
  }
  function openChar() {
    const ov = $("#inv"), box = $("#invBody"), c = charStats(), cur = xpTotal(world.plv - 1 || 0) * (world.plv > 1 ? 1 : 0), nxt = xpTotal(world.plv);
    const pct = Math.round(100 * (world.xp - cur) / (nxt - cur));
    box.innerHTML = `<h2 class="ink">Postava</h2><p class="lvbig">${world.plv}</p><p class="sub">Úroveň ${world.plv} · Den ${world.day}. Zkušenosti ${world.xp} / ${nxt}.</p>
      <div class="cond"><span>XP</span><div class="gauge"><i class="hi" style="width:${pct}%"></i></div><b>${pct} %</b></div>
      <ul class="rwords"><li><b>Zdraví</b> <span>${curHp()} / ${maxHp()} HP</span></li><li><b>Akční body</b> <span>${c.ap}${world.fed ? " (+1 nasycený)" : ""}</span></li><li><b>Přesnost navíc</b> <span>+${c.aim} %</span></li>
      <li><b>Slova</b> <span>${words.size}</span></li><li><b>Vzpomínky ze snů</b> <span>${(world.dreams || []).length} / ${(window.DREAMS || []).length}</span></li>${PERKS.filter(([id]) => world.perks[id]).map(([id, name, what]) => `<li><b>${esc(name)} ×${world.perks[id]}</b> <span>${esc(what)}</span></li>`).join("")}</ul>
      <p class="sub small">Zdraví doplníš jídlem (v batohu, v boji i v táboře) nebo spánkem. Ve spánku se odemykají vzpomínky a flashbacky v Deníku.</p>`;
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
  const lvl = (r) => (r.open || fixed(r.id)) ? (world.lvl[r.id] || 1) : 0;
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
  if (window.A1) Object.entries(A1.words).forEach(([en, d]) => { if (!GL[en]) GL[en] = d[0]; });
  // tvary slov v textu (dogs, walked, going, I'm…): ukáže základní slovo
  function baseForm(w) {
    if (GL[w]) return w;
    const IRR = { went: "go", saw: "see", had: "have", came: "come", got: "get", ate: "eat", took: "take", gave: "give", made: "make", found: "find", said: "say", knew: "know", slept: "sleep", was: "be", were: "be", is: "be", are: "be", am: "be", has: "have", did: "do", does: "do", men: "man", women: "woman", children: "child", people: "person", feet: "foot", teeth: "tooth", mice: "mouse", better: "good", best: "good", "don't": "do", "doesn't": "do", "can't": "can", "won't": "will", "i'm": "i", "it's": "it", "i'll": "will", "let's": "let", "isn't": "be", "aren't": "be", "wasn't": "be", "didn't": "do", "i'd": "would", wore: "wear", bought: "buy", built: "build", began: "begin", brought: "bring", told: "tell", thought: "think", left: "leave", lost: "lose", met: "meet", paid: "pay", sold: "sell", sent: "send", spent: "spend", stood: "stand", sat: "sit", ran: "run", swam: "swim", wrote: "write", read: "read", heard: "hear", felt: "feel", kept: "keep", meant: "mean", taught: "teach", understood: "understand", woke: "wake", won: "win", drove: "drive", rode: "ride", flew: "fly", fell: "fall", grew: "grow", drew: "draw", broke: "break", chose: "choose", forgot: "forget", became: "become" };
    if (IRR[w] && GL[IRR[w]]) return IRR[w];
    const tries = [w.replace(/ies$/, "y"), w.replace(/es$/, ""), w.replace(/s$/, ""), w.replace(/ied$/, "y"), w.replace(/ed$/, ""), w.replace(/d$/, ""), w.replace(/([a-z])\1ed$/, "$1"), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/([a-z])\1ing$/, "$1"), w.replace(/'s$/, ""), w.replace(/er$/, ""), w.replace(/est$/, ""), w.replace(/ly$/, "")];
    for (const t of tries) if (t !== w && GL[t]) return t;
    return null;
  }
  let wordPop = null;
  function closeWordPop() { if (wordPop) { wordPop.remove(); wordPop = null; } }
  function showWordPop(en, cz, isKnown, rerender) {
    closeWordPop();
    const allCz = Object.values(GL).filter((c) => c && c !== cz);
    const distractors = shuffle([...new Set(allCz)]).slice(0, 2);
    const opts = shuffle([cz, ...distractors]);
    const pop = document.createElement("div"); pop.className = "wpop";
    pop.innerHTML = `<div class="wpop-card"><div class="wpop-h"><b>${esc(en)}</b><span>${isKnown ? "Vzpomeneš si? (posílí paměť)" : "Odhadni význam:"}</span></div>
      <div class="wpop-opts">${opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div class="wpop-foot"><button type="button" class="wpop-peek" id="wpPeek">${isKnown ? "Jen nahlédnout (bez posunu)" : "Uložit rovnou"}</button><button type="button" class="wpop-x" id="wpX">✕</button></div></div>`;
    document.body.appendChild(pop); wordPop = pop;
    pop.onclick = (e) => { if (e.target === pop) closeWordPop(); };
    $("#wpX").onclick = closeWordPop;
    $("#wpPeek").onclick = () => {
      closeWordPop();
      if (!isKnown) { addWord(en, cz); rerender(); }
      else { toast(`${en} = ${cz} (nahlédnutí — procvič v testíku)`); }
    };
    pop.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => {
      const good = b.dataset.o === cz;
      if (good) {
        beep(960, 80);
        if (isKnown) { if (window.MEM) MEM.review(en, true, Date.now(), { day: world.day }); gainXP(2); toast(`✓ ${en} = ${cz} (paměť posílena!)`); }
        else { addWord(en, cz); }
      } else {
        softTick();
        if (isKnown) { if (window.MEM) MEM.review(en, false, Date.now(), { day: world.day }); toast(`${en} = ${cz} — mozek si to teď líp uloží.`); }
        else { addWord(en, cz); }
      }
      closeWordPop(); rerender();
    });
  }
  function readable(node, rerender) {
    node.querySelectorAll(".unk, .fade").forEach((sp) => {
      sp.style.cursor = "pointer";
      sp.addEventListener("click", (ev) => {
        ev.stopPropagation(); const w = sp.textContent.toLowerCase(); speak(w);
        const key = words.has(w) ? w : (GL[w] ? w : baseForm(w));
        if (!key || !GL[key]) return toast("Tohle slovo zatím nepřečtu.");
        showWordPop(key, words.get(key) || GL[key], words.has(key), rerender);
      });
    });
  }

  // ---------- testík: Žebřík žádoucích nesnází + Trenér B + Azimut + druhá šance ----------
  // pool: [{en, cz, img}] ; mixuje obtížnost podle MEM.box (výběr -> cloze věta -> dlaždice písmen -> psaní)
  function clozeFor(en) {
    const entry = window.A1 && A1.words && A1.words[en.toLowerCase()];
    if (!entry || !entry[2]) return null;
    const re = new RegExp(`\\b${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (!re.test(entry[2])) return null;
    return { sent: entry[2].replace(re, "___"), full: entry[2], cz: entry[3] || "" };
  }
  function openQuiz({ title, pool, n, onEnd, forceMode }) {
    const seen = new Set(); pool = pool.filter((p) => p && p.en && !seen.has(p.en) && seen.add(p.en));
    if (!pool.length) { if (onEnd) onEnd(0, 0); return; }
    const str = (en) => { const v = window.MEM && MEM.strength(en); return v === null || v === undefined ? 1 : v; };
    const picked = pool.slice().sort((a, b) => str(a.en) - str(b.en)).slice(0, Math.min(n || 8, pool.length));
    // Začni zmrzlinou: 1. otázka je nejsilnější slovo z výběru pro okamžitý rozjezd dopaminu
    let items = shuffle(picked);
    if (items.length >= 3) {
      let bestI = 0;
      items.forEach((x, idx) => { if (str(x.en) > str(items[bestI].en)) bestI = idx; });
      const [warm] = items.splice(bestI, 1);
      items.unshift(warm);
    }
    const q = $("#quiz"), box = $("#quizBody"); q.hidden = false; box.scrollTop = 0;
    let i = 0, ok = 0, baseTotal = items.length, illusions = 0;
    const miss = [], retried = new Set(), res = [];
    const fallbackPool = window.A1 && A1.words ? Object.entries(A1.words).map(([en, d]) => ({ en, cz: d[0] })) : pool;
    const others = (key, x) => {
      const local = [...new Set(pool.map((p) => p[key]).filter((a) => a && a !== x))];
      if (local.length >= 2) return shuffle(local).slice(0, 2);
      const extra = [...new Set(fallbackPool.map((p) => p[key]).filter((a) => a && a !== x && !local.includes(a)))];
      return shuffle(local.concat(shuffle(extra).slice(0, 2 - local.length))).slice(0, 2);
    };
    const has = (en) => !!(window.AUDIO && window.AUDIO[audioKey(en)]);
    const isSimpleWord = (en) => /^[a-z]{3,11}$/i.test(en);

    function pickType(it, idx) {
      if (forceMode) return forceMode;
      const bx = window.MEM ? MEM.box(it.en) : 0;
      if (idx === 0) return it.img ? "img" : "en2cz"; // warm-up 1. otázka
      if (bx >= 5 && isSimpleWord(it.en)) return "type";
      if (bx >= 3 && isSimpleWord(it.en)) return "tiles";
      if (bx === 2 && clozeFor(it.en)) return "cloze";
      const types = ["en2cz", "cz2en"];
      if (soundOn && has(it.en)) types.push("listen");
      if (it.img) types.push("img");
      if (clozeFor(it.en)) types.push("cloze");
      if (bx >= 1 && isSimpleWord(it.en)) types.push("tiles");
      return types[Math.floor(Math.random() * types.length)];
    }

    function coachBlock(en, cz, wasIllusion) {
      const entry = window.A1 && A1.words && A1.words[en.toLowerCase()];
      const note = window.MEM ? MEM.getNote(en) : "";
      const ex = entry && entry[2] ? `<div class="coach-ex"><b>${esc(entry[2])}</b><small>${esc(entry[3] || "")}</small></div>` : "";
      const mn = `<div class="coach-note"><span>${note ? "📌 Kotva: " + esc(note) : "Přidej si vlastní vzpomínku nebo obrázek:"}</span><button type="button" class="pin-s" id="qAnc">📌 Kotva</button></div>`;
      const msg = wasIllusion ? "Iluze vědění! Myslel sis, že to víš — teď si to mozek přepíše napevno." : null;
      return `<div class="coach-tip">${buddyHtml("miss", msg)}${ex}${mn}</div>`;
    }

    function ask() {
      if (i >= items.length) return finish();
      const it = items[i], isRetry = !!it._retry;
      let ty = isRetry ? (clozeFor(it.en) ? "cloze" : "cz2en") : pickType(it, i);
      let sure = false;
      const headerHtml = () => `<div class="qtop"><h2 class="ink">${isRetry ? "Opravná šance" : "Testík"}</h2>
        <button type="button" class="qconf${sure ? " on" : ""}" id="qConf" title="Azimut: označ, když si jsi jistý">${sure ? "🎯 Jistý" : "🤔 Tipuju"}</button></div>
        <p class="sub">${esc(title)} · ${i + 1} z ${items.length}</p>${segBar(i, items.length, res)}`;

      const recordAnswer = (good, sayText) => {
        res[i] = good ? 1 : 0;
        const ill = !good && sure;
        if (ill) illusions++;
        if (window.MEM) MEM.review(it.en, good, Date.now(), { day: world.day, illusion: ill });
        if (good) {
          ok++; beep(990, 90); gainXP(2);
          if (sayText) speak(sayText);
          setTimeout(() => { i++; ask(); }, 750);
        } else {
          if (!miss.some((m) => m.en === it.en)) miss.push(it);
          softTick();
          speak(sayText || it.en);
          // aktivní druhá šance: vrátí slovo za 3 otázky (max 1× za test)
          if (!retried.has(it.en)) {
            retried.add(it.en);
            const at = Math.min(items.length, i + 3);
            items.splice(at, 0, Object.assign({}, it, { _retry: true }));
          }
          box.insertAdjacentHTML("beforeend", coachBlock(it.en, it.cz, ill));
          const tm = setTimeout(() => { i++; ask(); }, 2200);
          const ab = $("#qAnc");
          if (ab) ab.onclick = () => {
            clearTimeout(tm);
            const cur = window.MEM ? MEM.getNote(it.en) : "";
            const val = window.prompt(`Tvoje paměťová kotva pro „${it.en}“ (${it.cz}):`, cur);
            if (val !== null && window.MEM) { MEM.setNote(it.en, val); toast("Kotva uložena."); }
            i++; ask();
          };
        }
      };

      const wireConf = () => {
        const cb = $("#qConf");
        if (cb) cb.onclick = () => { sure = !sure; cb.classList.toggle("on", sure); cb.textContent = sure ? "🎯 Jistý" : "🤔 Tipuju"; };
      };

      function renderTiles() {
        const letters = shuffle(it.en.toLowerCase().split(""));
        const pick = [];
        const paintTiles = () => {
          box.innerHTML = headerHtml() + `<p class="qhow">Poskládej anglicky:</p><p class="qword cz">${esc(it.cz)}</p>
            <div class="gline" id="ltLine"></div><div class="gtiles" id="ltPool"></div>
            <div class="qact-row"><button class="play" id="ltChk">Zkontrolovat</button><button class="ghost" id="ltMode">⌨️ Psát</button></div>`;
          wireConf();
          $("#ltLine").innerHTML = pick.map((k, j) => `<button class="tile on" data-j="${j}">${esc(letters[k])}</button>`).join("") || `<span class="ph">klepni na písmena dole</span>`;
          $("#ltPool").innerHTML = letters.map((ch, k) => `<button class="tile${pick.includes(k) ? " used" : ""}" data-k="${k}"${pick.includes(k) ? " disabled" : ""}>${esc(ch)}</button>`).join("");
          $("#ltLine").querySelectorAll("[data-j]").forEach((b) => b.onclick = () => { pick.splice(+b.dataset.j, 1); paintTiles(); });
          $("#ltPool").querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { pick.push(+b.dataset.k); paintTiles(); });
          $("#ltMode").onclick = () => renderType();
          $("#ltChk").onclick = () => {
            if ($("#ltChk").disabled) return;
            const said = pick.map((k) => letters[k]).join(""), good = said.toLowerCase() === it.en.toLowerCase();
            $("#ltLine").innerHTML = `<span class="${good ? "okt" : "badt"}">${esc(it.en)}</span>`;
            $("#ltChk").disabled = true;
            recordAnswer(good, it.en);
          };
        };
        paintTiles();
      }

      function renderType() {
        const cl = clozeFor(it.en);
        const hintWord = it.en[0] + " " + "_ ".repeat(Math.max(1, it.en.length - 1)).trim();
        box.innerHTML = headerHtml() + `<p class="qhow">Napiš anglicky${cl ? " do věty" : ""}:</p>
          ${cl ? `<p class="gsent">${esc(cl.sent).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(it.cz)} · ${esc(cl.cz)}</p>` : `<p class="qword cz">${esc(it.cz)}</p>`}
          <input id="qIn" class="gin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="napiš anglicky…">
          <div class="qact-row"><button class="play" id="qChk">Zkontrolovat</button><button class="ghost" id="qHint">💡 První písmeno</button>${isSimpleWord(it.en) ? `<button class="ghost" id="qToTiles">🔤 Dlaždice</button>` : ""}</div>`;
        wireConf();
        const inp = $("#qIn"); setTimeout(() => inp.focus(), 80);
        $("#qHint").onclick = () => { inp.placeholder = hintWord; speak(it.en, 0.8); toast(`Začíná na „${it.en[0].toUpperCase()}“ (${it.en.length} písmen)`); };
        const tt = $("#qToTiles"); if (tt) tt.onclick = () => renderTiles();
        const chk = () => {
          if ($("#qChk").disabled) return;
          const v = inp.value.trim().toLowerCase().replace(/[’]/g, "'"), good = v === it.en.toLowerCase();
          $("#qChk").disabled = true; inp.disabled = true;
          const target = cl ? cl.full : it.en;
          const line = document.createElement("p"); line.className = "gsent";
          line.innerHTML = `<span class="${good ? "okt" : "badt"}">${esc(target)}</span>`;
          box.insertBefore(line, inp);
          recordAnswer(good, target);
        };
        $("#qChk").onclick = chk; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") chk(); });
      }
      if (ty === "tiles") return renderTiles();
      if (ty === "type") return renderType();

      let prompt, key, right, sayAfter = it.en;
      if (ty === "cloze") {
        const cl = clozeFor(it.en);
        prompt = `<p class="qhow">Doplň slovo do věty:</p><p class="gsent">${esc(cl.sent).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cl.cz)}</p>`;
        key = "en"; right = it.en; sayAfter = cl.full;
      } else if (ty === "en2cz") {
        prompt = `<p class="qword">${esc(it.en)}</p><p class="qhow">Co to znamená?</p>`;
        key = "cz"; right = it.cz;
      } else if (ty === "cz2en") {
        prompt = `<p class="qword cz">${esc(it.cz)}</p><p class="qhow">Jak se to řekne anglicky?</p>`;
        key = "en"; right = it.en;
      } else if (ty === "listen") {
        prompt = `<div class="qlisten-row"><button class="qlisten" id="qAgain"><img class="ico" src="art/ico/headphones.webp" alt=""></button><button class="ghost qslow" id="qSlow">🐢 Pomalu</button></div><p class="qhow">Co slyšíš? Klepni pro zopakování.</p>`;
        key = "en"; right = it.en;
      } else {
        prompt = `<div class="qimg"><img src="${it.img}" alt=""></div><p class="qhow">Co to je, anglicky?</p>`;
        key = "en"; right = it.en;
      }
      const opts = shuffle([right, ...others(key, right)]);
      box.innerHTML = headerHtml() + prompt + `<div class="qopts"></div>`;
      wireConf();
      if (ty === "en2cz" || ty === "listen") speak(it.en);
      const ag = $("#qAgain"); if (ag) ag.onclick = () => speak(it.en);
      const sl = $("#qSlow"); if (sl) sl.onclick = () => speak(it.en, 0.75);
      const wrap = box.querySelector(".qopts"); let locked = false;
      opts.forEach((o) => {
        const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => {
          if (locked) return; locked = true;
          const good = o === right;
          b.classList.add(good ? "right" : "wrong");
          if (!good) [...wrap.children].forEach((x) => { if (x.textContent === right) x.classList.add("right"); });
          recordAnswer(good, ty === "en2cz" ? null : sayAfter);
        };
        wrap.appendChild(b);
      });
    }

    function finish() {
      const pct = items.length ? Math.round(100 * ok / items.length) : 0;
      markWin(`Testík: ${title} (${ok}/${items.length})`);
      const growthMsg = pct >= 90
        ? "Skvělá práce — paměťové stopy jsou pevné."
        : pct >= 60
          ? "Dobrý trénink! Právě tyhle drobné zádrhely se v mozku zapisují nejhlouběji."
          : "Těžší kolo = nejlepší cvičení pro mozek. Příště už ta slova poznáš dřív.";
      box.innerHTML = `<h2 class="ink">Testík</h2><p class="sub">${esc(title)}</p>
        <p class="qscore">${ok} / ${items.length}</p>
        ${buddyHtml(pct >= 60 ? "ok" : "miss", growthMsg)}
        ${illusions ? `<p class="sub small">🎯 Azimut zachytil ${illusions}× iluzi vědění — tato slova vrátím přednostně.</p>` : ""}
        ${miss.length ? `<h3 class="ghead">Slova k ukotvení</h3><ul class="rwords">${miss.map((m, k) => `<li data-mk="${k}"><b>${esc(m.en)}</b> <span>${esc(m.cz)}</span><button type="button" class="mini-anc" data-anc="${esc(m.en)}">📌 Kotva</button></li>`).join("")}</ul>` : ""}
        <button class="play" id="qDone">Hotovo ▶</button>`;
      box.querySelectorAll("[data-mk]").forEach((li) => li.onclick = (e) => { if (!e.target.closest(".mini-anc")) speak(miss[+li.dataset.mk].en); });
      box.querySelectorAll("[data-anc]").forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        const w = b.dataset.anc, cur = window.MEM ? MEM.getNote(w) : "";
        const nv = prompt(`Vlastní paměťová kotva / asociace pro „${w}“:`, cur);
        if (nv !== null && window.MEM) { MEM.setNote(w, nv); toast(`📌 Kotva pro „${w}“ uložena.`); }
      });
      $("#qDone").onclick = () => { q.hidden = true; if (onEnd) onEnd(ok, baseTotal); };
    }
    $("#quizClose").onclick = () => { q.hidden = true; if (onEnd) onEnd(ok, Math.min(i, baseTotal)); };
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
    if (svg.parentElement) { svg.parentElement.style.aspectRatio = "9 / 10"; svg.parentElement.style.width = ""; }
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
      const st = roomState(r), L = lvl(r);
      if (L >= 2) h += `<text class="vlabel ${st}" x="${r.x + r.w - 8}" y="${r.y + 15}" text-anchor="end">${ROMAN[L]}</text>`;
      if (st === "open" && r.words) { const c = cond(r); h += `<g class="vcond" transform="translate(${r.x + 6} ${r.y + 20})"><rect width="46" height="4.5" class="bg"/><rect width="${(46 * c / 100).toFixed(1)}" height="4.5" class="${c < 50 ? "low" : c < 75 ? "mid" : "hi"}"/></g>`; }
      if (st === "locked") h += `<image href="art/ico/lock.webp" x="${r.x + r.w / 2 - 11}" y="${r.y + r.h / 2 - 11}" width="22" height="22" opacity=".85"/>`;
      if (st === "ready" || (st === "open" && canUp(r))) h += `<g transform="translate(${r.x + r.w - 16} ${r.y + 16})"><g class="mark"><image href="art/ico/${st === "ready" ? "sparkle" : "star"}.webp" x="-11" y="-11" width="22" height="22"/></g></g>`;
      if (st === "open" && r.words && cond(r) < 50) h += `<image href="art/ico/bulb.webp" x="${r.x + r.w - 26}" y="${r.y + 4}" width="20" height="20" class="blink"/>`;
      if (r.id === "archiv" && st === "open") h += `<g transform="translate(${r.x + r.w / 2 + 30} ${r.y + 52})"><g class="${window.PC && PC.news() ? "mark" : ""}"><image href="art/ico/computer.webp" x="-13" y="-13" width="26" height="26"/></g></g>`;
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
    const arch = V.rooms.find((r) => r.id === "archiv"), pcReady = !!(arch && roomState(arch) === "open");
    const t1 = world.trips.out1, ready = V.rooms.find((r) => roomState(r) === "ready"), up = V.rooms.find((r) => roomState(r) === "open" && canUp(r));
    const tired = V.rooms.find((r) => roomState(r) === "open" && r.words && cond(r) < 50);
    let t;
    if (first) t = "Za poklopem je obrovský podzemní trezor. Všude tma a ticho — jen vpravo dole tiše bzučí starý počítač na záložní baterii. Šachta vpravo vede nahoru na povrch.";
    else if (!t1 || !t1.done) t = "Trezor. Vpravo dole běží Počítačovna (kurz A1 a zprávy). Šachta vpravo vede nahoru na povrch pro díly na Dílnu.";
    else if (ready) t = `${ready.name}: mám dost dílů i slov. Můžu ji opravit.`;
    else if (up) t = `${up.name} se dá vylepšit. Mám díly, slova i kondici.`;
    else if (tired) t = `${tired.name}: světlo bliká. Slova odtud slábnou. Pomůže testík v místnosti.`;
    else if (pcReady && window.PC && PC.news()) t = "V počítačovně bliká počítač: je tam nová zpráva.";
    else if (fixed("dilna")) t = "Trezor žije. Na další opravy a vylepšení potřebuju díly a slova z povrchu.";
    else t = "Trezor. Počítač vpravo dole běží; na další opravy potřebuju díly a slova z povrchu.";
    const crumb = world.lastAct ? `Naposledy: ${world.lastAct}. ` : "";
    setPanel({ html: esc(t), inner: true, hint: crumb + "Klepni na místnost, na šachtu vpravo, nebo si vyber dnešní krok podle energie:" });
    // 3 dveře podle energie (Jak na ADHD: Začni zmrzlinou + Klidný režim + Spánek)
    if (words.size >= 4) {
      const qb = document.createElement("button"); qb.className = "camp-btn snack";
      qb.innerHTML = `🍦 Chvilka (1 min · 5 slov)`;
      qb.onclick = (ev) => {
        ev.stopPropagation();
        const pool = [...words.entries()].map(([en, cz]) => ({ en, cz }));
        openQuiz({ title: "Rychlá chvilka (5 slov)", pool, n: 5, onEnd: () => vaultIdle() });
      };
      el.choices.appendChild(qb);
    }
    const calm = document.createElement("button"); calm.className = "camp-btn";
    calm.innerHTML = pcReady ? `📖 Počítač (Kurz A1 / Zprávy)` : `✍️ Lodní deník dne`;
    calm.onclick = (ev) => {
      ev.stopPropagation();
      if (pcReady && window.PC) { world.flags.pc_on = true; persist(); PC.open(PC.news() ? "log" : "kurz"); showTip("pc", 260); }
      else openShipLog();
    };
    el.choices.appendChild(calm);
    const sb = document.createElement("button"); sb.className = "camp-btn";
    const nd = nextDream();
    sb.innerHTML = `🌙 Spát (Den ${world.day})${nd ? ` · ${esc(nd.title)}` : ""}`;
    sb.onclick = (ev) => { ev.stopPropagation(); openCamp(); };
    el.choices.appendChild(sb);
  }
  function goVault(first) {
    dismissTip();
    const un = unloadBag(); if (un) setTimeout(() => toast("Do skladu: " + un), 900);
    wakeMsg = null; mode = "vault"; world.loc = "vault"; world.fightSnap = null; persist();
    stopNeeds(); if (scene) { scene.stop(); scene = null; }
    el.diary.hidden = true; inRoom = true;
    const mb = $("#mapBtn"); if (mb) mb.hidden = !godOn;
    fadeSwap(() => { setPlace("Trezor"); vaultIdle(first); if (first) speak("Hello?"); showTip("vault", 260); });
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
    h += `<p class="sub">Světlé slovo v textu klepnutím přeložíš a ztmavne. Dole jsou slova z místnosti.</p><ul class="rwords"></ul>`;
    if (nx) {
      const kk = knownIn(r, L + 1).length;
      h += `<div class="upg"><h3>Vylepšení: ${esc(nx.name)}</h3><p class="sub">${esc(nx.gives)}</p><div id="upReq"></div><div class="chips" id="upChips"></div>
        <button class="fix" id="rpUp"${canUp(r) ? "" : " disabled"}>${canUp(r) ? "Vylepšit ▶" : "Zatím nejde vylepšit"}</button>
        <p class="sub small">Nová slova najdu venku jako předměty. Kondici zvednu testíkem.</p></div>`;
    }
    if (r.id === "dilna") h = h.replace('<p class="sub">Světlé slovo', gearCards() + '<p class="sub">Světlé slovo');
    if (r.id === "kuchyne") h = h.replace('<p class="sub">Světlé slovo', cookCards() + '<p class="sub">Světlé slovo');
    if (r.id === "archiv") h = h.replace('<div class="cond">', `<button class="play pcbtn" id="rpPc"><img class="ico" src="art/ico/computer.webp" alt=""> Zapnout počítač<small>Kurz A1, gramatika, zprávy${window.PC && PC.news() ? " · nová zpráva!" : ""}</small></button><div class="cond">`);
    if (r.id === "spolecenska") {
      let spH = "";
      if ((world.residents || []).length) {
        spH += `<h3 class="ghead">Kruh židlí · Kdo tu bydlí</h3><div class="gcards">${world.residents.map((n) => `<button class="gcard" data-res="${n}"><img src="${NPCS[n].img}" alt=""><b>${esc(NPCS[n].name)}</b><small>${esc(NPCS[n].role)}</small></button>`).join("")}</div>`;
      }
      const prList = world.praise || [];
      spH += `<h3 class="ghead">💛 Nástěnka pochval (${prList.length})</h3>`;
      spH += prList.length
        ? `<div class="praise-list">` + prList.slice(0, 4).map((p) => `<div class="praise-card"><b>${esc(p.from)}</b><p>${esc(p.text)}</p>${p.en ? `<small data-say="${esc(p.en)}">🔊 „${esc(p.en)}“</small>` : ""}</div>`).join("") + `</div>`
        : `<p class="sub small">Když pomůžeš lidem venku nebo si s nimi sedneš ke stolu, připnou ti sem vzkaz.</p>`;
      h = h.replace('<p class="sub">Světlé slovo', spH + '<p class="sub">Světlé slovo');
    }
    box.innerHTML = h; pg.hidden = false; pg.scrollTop = 0; box.parentElement.scrollTop = 0;
    box.querySelectorAll(".gcard[data-g]").forEach((c) => c.onclick = () => openGear(c.dataset.g));
    box.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => doCraft(b.dataset.c));
    box.querySelectorAll("[data-cook]").forEach((b) => b.onclick = () => doCook(b.dataset.cook));
    const pcb = $("#rpPc"); if (pcb) pcb.onclick = () => { world.flags.pc_on = true; persist(); PC.open("kurz"); showTip("pc", 260); };
    if (r.id === "dilna") showTip("dilna", 250);
    box.querySelectorAll("[data-res]").forEach((b) => b.onclick = () => residentTalk(b.dataset.res, r));
    box.querySelectorAll("[data-say]").forEach((s) => s.onclick = () => speak(s.dataset.say));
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
    const known0 = MAPNODES.filter((n) => n.id !== "out1" && world.trips[n.id] && world.trips[n.id].looked);
    setPanel({ html: esc("Šachta. Žebřík vede nahoru na povrch. Kam půjdu?"), inner: true, hint: known0.length ? "Mapa kraje: na místa, kde už jsem byl, můžu jít rovnou. Cestou mě může někdo přepadnout." : "" });
    const b = document.createElement("button"); b.className = "trip";
    b.innerHTML = `Povrch u poklopu${world.trips.out1 && world.trips.out1.done ? ' <img class="ico" src="art/ico/check.webp" alt="">' : ""}<small>Pustina u poklopu. Silnice vede na východ.</small>`;
    b.addEventListener("click", (ev) => { ev.stopPropagation(); startTrip("out1"); });
    el.choices.appendChild(b);
    const known = MAPNODES.filter((n) => n.id !== "out1" && world.trips[n.id] && world.trips[n.id].looked);
    if (known.length) {
      const m = document.createElement("button"); m.className = "trip";
      m.innerHTML = `<img class="ico" src="art/ico/map.webp" alt=""> Mapa kraje: Sektor A1<small>${known.length} míst, kam můžu jít rovnou</small>`;
      m.addEventListener("click", (ev) => { ev.stopPropagation(); openMap(true); });
      el.choices.appendChild(m);
    }
  }
  function startTrip(id, viaMap) {
    world.tripNo = (world.tripNo || 0) + 1; tripWords0 = words.size; tripParts0 = 0; tripSnap = JSON.stringify({ trips: world.trips });
    Object.keys(world.flags).forEach((f) => { if (/_today$/.test(f)) delete world.flags[f]; });
    if (!world.comic) playComic(() => { world.comic = true; persist(); goScreen("out1"); });
    else if (viaMap) travel(id, "out1");
    else fadeSwap(() => goScreen("out1"));
  }

  // ---------- povrch: obrazovky propojené cestami (Sektor A1) ----------
  let tripWords0 = 0, tripParts0 = 0, tripSnap = null, fightCtl = null, curScreen = null;
  const SCREENS = () => { const o = {}; for (let i = 0; i <= 13; i++) if (window["OUT" + i]) o["out" + i] = window["OUT" + i]; return o; };
  const goalMet = (id) => { const t = world.trips[id], R = SCREENS()[id]; return !!(t && R && t.looked.length >= R.goal); };
  const flag = (f) => !!world.flags[f];
  function syncFlags() {   // stálé příznaky z trezoru (pro rozhovory)
    V.rooms.forEach((r) => { if (r.open || fixed(r.id)) world.flags["room_" + r.id] = true; });
    if (have("key") || (world.bag.key || 0) > 0) world.flags.has_key = true;
  }
  const npcGone = (id) => { const n = (world.npc || {})[id]; return !!(n && (n.gone || n.dead)); };
  function visibleObjs(R) {
    return R.objects.filter((o) => (!o.when || flag(o.when)) && (!o.unless || !flag(o.unless)) && !(o.npc && npcGone(o.npc)));
  }
  function itemName(id) { return id.startsWith("disk:") ? "disketa" : id.startsWith("$") ? id.slice(1) + " $" : IT[id] ? (itemKnown(id) ? IT[id].cz : IT[id].en.toUpperCase()) : id; }
  // zvláštní kořist: "$5" = dolary, "disk:jidlo" = disketa do počítače, "weapon:rifle" = zbraň do dílny
  function takeSpecial(ids) {
    const rest = [], said = [];
    ids.forEach((id) => {
      if (id.startsWith("$")) { const n = +id.slice(1); world.money = (world.money || 0) + n; said.push(n + " $"); }
      else if (id.startsWith("disk:")) { gotDisk(id.slice(5)); said.push("disketa"); }
      else if (id.startsWith("weapon:")) { gotWeapon(id.slice(7)); said.push(GEAR[id.slice(7)].name.toLowerCase()); }
      else rest.push(id);
    });
    return { rest, said };
  }
  function gotDisk(id) {
    world.disks = world.disks || [];
    if (world.disks.includes(id)) return;
    world.disks.push(id); persist(); gainXP(15);
    const d = (window.A1 && A1.disks.find((x) => x.id === id)) || { name: id };
    setTimeout(() => toast(`Disketa: ${d.name}. Doma ji najdu v počítači.`), 700);
  }
  function gotWeapon(id) {
    world.found = world.found || {};
    if (world.found[id]) return;
    world.found[id] = true; persist();
    setTimeout(() => toast(`${GEAR[id].name}: najdu ji doma v dílně. Opravím ji angličtinou.`), 900);
  }
  function hasWeapon() { return Object.keys(GEAR).some((id) => GEAR[id].wpn && gearLv(id) > 0); }
  function goScreen(id, from, resumeSnap) {
    const R = SCREENS()[id]; if (!R) return;
    curScreen = id; syncFlags();
    if (!resumeSnap && world.fightSnap) world.fightSnap = null;
    mode = "out"; world.loc = "out"; persist(); setPlace(R.place);
    const mb = $("#mapBtn"); if (mb) mb.hidden = !godOn && (!R || R.road);
    const t = world.trips[id] || (world.trips[id] = { looked: [], taken: [], done: false });
    if (!R.start0) R.start0 = R.start;
    R.start = (resumeSnap && resumeSnap.playerPos) || (from && R.entries && R.entries[from]) || R.start0;
    R.taken = t.taken.slice(); R.seen = (world.seen[id] || []).slice();
    R.idle = () => R.road ? "Cesta pustinou." : `${R.place}. Prozkoumáno ${Math.min(t.looked.length, R.goal)} z ${R.goal}, v batohu ${Object.values(world.bag).reduce((a, b) => a + b, 0)} věcí. ` + (t.looked.length >= R.goal ? R.doneText : R.lookText);
    if (scene) scene.stop();
    el.room.classList.remove("blurry"); el.dark.style.opacity = 0;
    const corpses = (t.corpses || []).map(corpseObj);
    const fresh = !godOn && !t.cleared && R.foes;        // první příchod s nepřáteli: v božském módu jsou vidět i schovaná NPC hned
    const objs = visibleObjs(R).filter((o) => !(o.afterFight && fresh));
    scene = WALK.mount(el.room, Object.assign({}, R, { objects: objs.concat(corpses) }));
    scene.begin(Object.assign(baseApi(), {
      onSeen(oid) { const a = world.seen[id] || (world.seen[id] = []); if (!a.includes(oid)) { a.push(oid); persist(); } },
      onLook(o) { if (!t.looked.includes(o.id)) { t.looked.push(o.id); persist(); if (t.looked.length === R.goal) { setTimeout(() => toast(R.goalToast || "Vím dost."), 1600); gainXP(20); } } },
      pick(o, ids) {
        t.taken.push(o.id);
        const { rest, said } = takeSpecial(ids); bagAdd(rest);
        const names = rest.map((i) => itemName(i)).concat(said);
        const unk = rest.some((i) => !itemKnown(i));
        setPanel({ html: esc((rest.length ? "Do batohu: " : "Mám: ") + names.join(", ") + "."), inner: true, hint: unk ? "Anglický název neznám. Přeložím ho v batohu (vlevo nahoře)." : rest.length ? "Doma to vyložím do skladu." : "" });
        toast("+ " + names.join(", ")); if (rest[0] && IT[rest[0]]) speak(IT[rest[0]].en); persist(); updateParts();
      },
      search(o) {
        const c = (t.corpses || []).find((x) => x.id === o.id); if (c) c.searched = true;
        const { rest, said } = takeSpecial(o.loot || []); bagAdd(rest);
        const names = rest.map((i) => itemName(i)).concat(said);
        setPanel({ html: esc(names.length ? "Prohledal jsem ho. Mám: " + names.join(", ") + "." : "Nic tu není."), inner: true, hint: rest.some((i) => !itemKnown(i)) ? "Neznámý název přeložím v batohu." : "" });
        persist(); updateParts();
      },
      onBeast(bid) { if (!world.beasts.includes(bid)) { world.beasts.push(bid); persist(); const b = BESTIARY.find((x) => x.id === bid); setTimeout(() => toast(`Nová stránka v bestiáři: ${b ? b.name : bid}`), 2400); } },
      idleExtra(objs) { if (!R.road) testButton(objs, R.self, R.place); },
      talk(o) { talkTo(o.npc, R, t, o); },
      finale(o) { finale(R, t, o); },
      go(o) {
        if (!godOn && o.need && !goalMet(o.need)) { setPanel({ html: esc(o.wait || "Nejdřív se rozhlédnu tady."), inner: true, hint: "Klepni jinam" }); return; }
        if (!godOn && o.gate && !flag("gate_open") && !npcGone(o.gate)) { setPanel({ html: esc(o.wait || "Tudy zatím neprojdu."), inner: true, hint: "Promluv s hlídačem (klepni na něj)." }); return; }
        if (!godOn && o.key && !have(o.key)) {
          const owned = (world.store[o.key] || 0) + (world.bag[o.key] || 0) > 0;
          setPanel({ html: esc(owned ? "Brána k věži je zamčená. Klíč s cedulkou TOWER mám, ale nevím, co je to za věc: neznám jeho anglické jméno." : (o.locked || "Zamčeno.")), inner: true, hint: owned ? "Přeložím ho v batohu nebo doma ve skladu (ikona batohu nahoře)." : "Klíč s cedulkou TOWER měl Šrotař na sběrném dvoře." }); return;
        }
        const T2 = SCREENS()[o.go], t2 = world.trips[o.go];
        if (!godOn && T2 && T2.foes && !(t2 && t2.cleared) && !hasWeapon()) { setPanel({ html: esc(o.noGun || "Odtamtud jde nebezpečí. Bez zbraně tam nepůjdu."), inner: true, hint: "Zbraň najdu v dílně v trezoru." }); return; }
        if (!T2) { setPanel({ html: esc(o.wait || "Tudy se dá jít dál. Tam půjdu příště."), inner: true, hint: "Klepni jinam" }); return; }
        fadeSwap(() => goScreen(o.go, id));
      },
      leave() {
        if (!godOn && !(world.trips.out1 && world.trips.out1.done) && t.looked.length < R.goal) { setPanel({ html: esc(`Ještě ne. Zatím jsem viděl jen ${t.looked.length} věcí z ${R.goal}. Chci vědět, jak vypadá svět.`), inner: true, hint: "Klepni jinam" }); return; }
        tripEnd();
      }
    }));
    if (resumeSnap && Array.isArray(resumeSnap.foes) && resumeSnap.foes.some((f) => f.alive)) {
      const aliveFoes = resumeSnap.foes.filter((f) => f.alive);
      startFight(R, t, aliveFoes, { resume: resumeSnap, passive: !!resumeSnap.passive, intro: "🔄 Boj obnoven z posledního tahu." });
      toast("🔄 Boj obnoven z posledního tahu.");
      return;
    }
    if (R.road) return;
    const wave = pickWave(R, t);
    if (wave) {
      if (godOn) mountPassiveFoes(R, t, wave);
      else setTimeout(() => R.boss && !t.cleared ? bossTalk(R, t, wave) : startFight(R, t, wave), 500);
    }
  }
  // Božský mód: vykreslí nepřátele klidně na mapě; neútočí, dokud na některého neklikneš a nevystřelíš
  function mountPassiveFoes(R, t, wave) {
    if (!scene || !wave || !wave.length) return;
    const k = scene.kit, lay = k.mk("g", { id: "passiveFoes" });
    k.svg.insertBefore(lay, k.me);
    const list = wave.map((f) => {
      const d = FOES[f.type], w = d.w || 60, h = d.h || 48, flyOff = d.fly ? 14 : 0;
      const g = k.mk("g", { class: "foe passive" + (d.fly ? " flying" : "") }, lay);
      g.style.transform = `translate(${f.x * k.C + k.C / 2}px, ${k.WALL + f.y * k.C + k.C - 2}px)`;
      k.mk("ellipse", { cx: 0, cy: 1, rx: d.fly ? 13 : 16, ry: 4.5, fill: "rgba(8,8,12,.55)" }, g);
      const fl = k.mk("g", { class: "foe-body" }, g);
      k.mk("image", { href: d.img, x: -w / 2, y: 4 - h - flyOff, width: w, height: h }, fl);
      if (d.boss) { g.classList.add("bossfoe"); const nm = k.mk("text", { y: -h - 10, class: "bossname" }, g); nm.textContent = d.name; }
      k.blocked.add(k.key(f.x, f.y));
      return f;
    });
    const clearPassive = () => {
      list.forEach((f) => k.blocked.delete(k.key(f.x, f.y)));
      lay.remove();
      k.S.passiveTap = null;
    };
    k.S.passiveTap = (tx, ty) => {
      const hit = list.find((f) => f.x === tx && f.y === ty);
      if (!hit) return false;
      clearPassive();
      startFight(R, t, wave, {
        passive: true,
        openTarget: [hit.x, hit.y],
        intro: "⚡ Božský mód: vyber cíl a vystřel, nepřátelé zareagují až po výstřelu.",
        onPeacefulExit: () => { fightCtl = null; world.fightSnap = null; persist(); if (scene) { mountPassiveFoes(R, t, wave); scene.idle(); } }
      });
      return true;
    };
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
    boss: ["The junk king.", "king", "král", "The king is dead.", "Král je mrtvý.", "Šrotař. Má plné kapsy."],
    boar: ["A pig.", "pig", "prase", "The pig is dead.", "Prase je mrtvé.", "Mrtvé divoké prase. Bude z něj maso."],
    raider: ["A raider.", "man", "muž", "The man is dead.", "Ten muž je mrtvý.", "Mrtvý nájezdník. Co má v kapsách?"],
    thug: ["A man.", "man", "muž", "The man is dead.", "Ten muž je mrtvý.", "Mrtvý rváč. Co má u sebe?"],
    drone: ["A drone.", "machine", "stroj", "The machine is dead.", "Stroj je mrtvý.", "Rozbitý dron. Uvnitř jsou díly."],
    captain: ["The captain.", "captain", "kapitán", "The captain is dead.", "Kapitán je mrtvý.", "Kapitán Rex. Jeho puška leží vedle."],
    guard: ["The guard.", "robot", "robot", "The robot is dead.", "Robot je mrtvý.", "Strážce. Uvnitř je velká baterie."] };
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
    const pre = k.mk("g", { id: "pretalk" }); k.svg.insertBefore(pre, k.me);
    (wave || R.foes).forEach((f) => { const d = FOES[f.type], w = d.w || 60, h = d.h || 48;
      k.mk("image", { href: d.img, x: f.x * k.C + k.C / 2 - w / 2, y: k.WALL + f.y * k.C + k.C + 2 - h, width: w, height: h }, pre); });
    const line = () => {
      const [en, cz] = B.lines[i];
      setPanel({ who: B.name, html: renderEnglish(en), hint: "Klepni na světlé slovo a přeložíš ho. " + cz });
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
  function startFight(R, t, wave, opts) {
    if (!scene || !window.FIGHT) return;
    opts = opts || {};
    dismissTip();
    setDetail(null);
    showTip("fight", 650);
    const again = !!t.cleared;
    const fedStart = world.fed > 0; let ateRation = !!(opts.resume && opts.resume.ateRation);   // porce snědená v boji platí až pro příští boj
    fightCtl = FIGHT.start(scene, {
      foes: wave || R.foes, stats: fightStats(), passive: !!opts.passive, openTarget: opts.openTarget, resume: opts.resume || null,
      intro: opts.intro || (again ? (R.waveIntro || "Zase tu jsou! A vypadají silnější.") : R.foesIntro),
      api: Object.assign(baseApi(), {
        beep,
        intentSeen: (en) => (world.intents || {})[en] || 0,
        markIntent(en) { const o = world.intents || (world.intents = {}); o[en] = (o[en] || 0) + 1; persist(); },
        toggleSpeed() { toggleSpeed(); },
        onSaveState(snap) {
          if (!godOn && typeof snap.hp === "number") world.hp = snap.hp;
          if (!opts.npcFight && curScreen) {
            world.fightSnap = Object.assign({ screen: curScreen, tripSnap, ateRation }, snap);
          }
          persist(); paintHp();
        },
        useBomb() { if (godOn) return; if ((world.bag.firebomb || 0) > 0) { world.bag.firebomb--; if (!world.bag.firebomb) delete world.bag.firebomb; } else if ((world.store.firebomb || 0) > 0) { world.store.firebomb--; if (!world.store.firebomb) delete world.store.firebomb; } persist(); },
        getFood: () => getEdibles(false),
        eatFood: (id) => {
          const it = IT[id]; if (!it || !it.heal || !consumeOne(id)) return 0;
          if (it.fed) { world.fed = 1; ateRation = true; }
          persist(); updateParts();
          return foodHeal(id, false);
        },
        onSee(type) { const f = FOES[type]; if (f && f.beast && !world.beasts.includes(f.beast)) { world.beasts.push(f.beast); persist(); toast(`Nová stránka v bestiáři: ${f.name}`); } },
        onKill(f) {
          const L = (window.LOOT || {})[f.type] || [[]], c = { id: "c" + world.tripNo + "_" + f.id + "_" + Date.now() % 10000, type: f.type, x: f.x, y: f.y, loot: f.loot || L[f.id % L.length], searched: false };
          (t.corpses = t.corpses || []).push(c);
          if (f.npc) { world.npc[f.npc] = Object.assign(world.npc[f.npc] || {}, { dead: true }); }
          if (f.type === "captain") world.flags.captain_dead = true;
          if (f.type === "guard") world.flags.guard_dead = true;
          persist();
          if (scene) scene.addObj(corpseObj(c));
          gainXP((FOES[f.type].xp || 5) * (f.lv || 1));
        },
        onPeacefulExit: opts.onPeacefulExit,
        onWin(hp, wid) {
          fightCtl = null; world.fightSnap = null; flushLevelUp(); if (wid) { world.pref = wid; }
          if (typeof hp === "number" && !godOn) setHp(hp);
          if (fedStart && !ateRation) world.fed = 0;
          if (!opts.npcFight) { t.cleared = true; t.wave = false; }
          persist(); paintHp();
          if (opts.onWin) return opts.onWin();
          toast(R.boss ? (R.bossWin || `${R.boss.name} padl.`) : "Je po boji. Prohledej těla."); speak("Quiet.");
          setTimeout(() => { if (!scene) return; R.objects.filter((o) => o.afterFight && (!o.when || flag(o.when)) && (!o.unless || !flag(o.unless)) && !(o.npc && npcGone(o.npc))).forEach((o) => { if (!scene.kit.objs.some((x) => x.id === o.id)) scene.addObj(Object.assign({}, o)); }); scene.idle(); }, 900);
        },
        onLose() { fightCtl = null; world.fightSnap = null; loseTrip(); flushLevelUp(); }
      })
    });
  }
  function loseTrip() {
    world.fightSnap = null;
    if (tripSnap) { const sn = JSON.parse(tripSnap); world.trips = sn.trips; }
    world.bag = {};
    world.fed = 0;
    if (!godOn) world.hp = Math.max(4, Math.ceil(charStats().maxhp * 0.55));
    persist(); updateParts();
    if (scene) { scene.stop(); scene = null; }
    const mb = $("#mapBtn"); if (mb) mb.hidden = !godOn;
    el.dark.style.transition = "opacity .8s ease"; el.dark.style.opacity = 1;
    setPanel({ html: esc("Tma."), inner: true, hint: "" });
    setTimeout(() => {
      wakeMsg = "Tma. Pak beton a jedna žárovka. Zase jsem se probudil tady — pomlácený, ale živý. Co jsem venku našel, je pryč. Najím se nebo se vyspím.";
      enterRoom();
    }, 1600);
  }
  // statistiky do boje: životy, AP, zbroj, všechny opravené zbraně a zápalné láhve
  function fightStats() {
    const vl = gearLv("vest"), fl = gearLv("flashlight"), c = charStats();
    const light = Math.round((GEAR.flashlight.stats.aim[fl] || 0) * gearRel("flashlight") / 100);
    const weapons = Object.keys(GEAR).filter((id) => GEAR[id].wpn && gearLv(id) > 0).map((id) => {
      const g = GEAR[id], L = gearLv(id), s = g.stats, w = g.wpn;
      return { id, name: g.name, icon: g.icon, melee: !!w.melee, ap: w.ap, apAim: w.apAim, range: w.range, fall: w.fall, sound: w.sound,
        dmg: s.dmg[L] + (w.melee ? (world.perks.melee || 0) : 0), mag: s.mag ? s.mag[L] : 0, aim: (s.aim ? s.aim[L] : 0) + (w.melee ? 0 : light), stun: s.stun ? s.stun[L] : 0,
        jam: w.melee || godOn ? 0 : (1 - gearRel(id) / 100) * 0.4 };
    });
    const fedAp = world.fed > 0 ? 1 : 0;
    return {
      hp: godOn ? 99 : curHp(), maxhp: godOn ? 99 : c.maxhp, ap: (godOn ? Math.max(c.ap, 12) : c.ap) + fedAp, aim: godOn ? c.aim + 15 : c.aim, weapons, pref: world.pref,
      bombs: godOn ? Math.max(6, (world.store.firebomb || 0) + (world.bag.firebomb || 0)) : (world.store.firebomb || 0) + (world.bag.firebomb || 0),
      armor: GEAR.vest.stats.armor[vl] || 0, armorRel: gearRel("vest") / 100,
      crit: (type) => { if (godOn) return true; const f = FOES[type]; return !!(f && f.weak && f.weak.every((w) => words.has(w))); }
    };
  }

  // ---------- rozhovory s lidmi (npc.js) ----------
  function talkTo(id, R, t, o) {
    if (!window.NPC || !window.NPCS[id]) return;
    syncFlags();
    NPC.talk(id, Object.assign(baseApi(), {
      world, persist, gainXP, bagAdd: (ids) => bagAdd(ids), itemName, gotDisk, gotWeapon, addPraise, stealPhrase,
      lineEl: () => el.line, readable,
      setPanel: (p) => { setPanel(p); if (p.whoHtml) el.who.innerHTML = p.who; },
      invite(nid) { world.residents = world.residents || []; if (!world.residents.includes(nid)) world.residents.push(nid); persist(); setTimeout(() => toast(`${NPCS[nid].name} půjde do trezoru. Najdu ji ve společenské místnosti.`), 800); },
      fight(nid, types) {
        setDetail(null);
        const n = scene && scene.kit.objs.find((x) => x.npc === nid);
        const base = n ? [n.x, n.y] : [6, 3];
        if (n) scene.removeObj(n.id);
        // volná místa kolem postavy (nejbližší první), ne na hráči
        const k = scene.kit, spots = [], seen = new Set([k.key(base[0], base[1])]), q = [base];
        while (q.length && spots.length < 6) { const [x, y] = q.shift(); if ((x !== k.pos.x || y !== k.pos.y) && (k.free(x, y) || (x === base[0] && y === base[1]))) spots.push([x, y]);
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, kk = k.key(nx, ny); if (nx >= 0 && ny >= 0 && nx < 9 && ny < 8 && !seen.has(kk)) { seen.add(kk); q.push([nx, ny]); } }); }
        if (spots.length > 1) spots.splice(1, 0, spots.splice(Math.min(3, spots.length - 1), 1)[0]);
        const lv = (R.tier || 1) + Math.floor((world.plv - 1) / 3);
        const foes = (types || ["raider"]).map((ty, i) => { const [x, y] = spots[i] || spots[0]; return scaleFoe({ type: ty, x: Math.max(0, Math.min(8, x)), y: Math.max(0, Math.min(7, y)), npc: i === 0 ? nid : null, loot: i === 0 ? ["$8", "bottle"] : null }, Math.max(1, lv - 2)); });
        startFight(R, t, foes, { npcFight: true, intro: `${NPCS[nid].name} sahá po zbrani!`, onWin: () => { toast("Je po boji."); setTimeout(() => scene && scene.idle(), 900); } });
      },
      trade(nid, back) { openTrade(nid, back); },
      done(nid) {
        setDetail(null);
        const st = world.npc[nid];
        if (st && st.gone && scene) scene.removeObj(o.id);
        if (scene) scene.idle();
      }
    }));
  }

  // ---------- obchod (Mira): ceny se říkají anglicky, zaplatit musím správnou částku ----------
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  function openTrade(nid, back) {
    const N = NPCS[nid], ov = $("#inv"), box = $("#invBody");
    const price = (id, p) => id === "disk_obleceni" && flag("mira_discount") ? 12 : p;
    const draw = (mode) => {
      let h = `<h2 class="ink">${esc(N.name)}: obchod</h2><p class="sub">Mám <b>${world.money || 0} $</b>. Mira řekne cenu anglicky a já musím zaplatit správně.</p>
        <div class="tabs"><button data-m="buy" class="${mode === "buy" ? "on" : ""}">Koupit</button><button data-m="sell" class="${mode === "sell" ? "on" : ""}">Prodat</button></div>`;
      if (mode === "buy") {
        h += `<div class="items">` + N.shop.filter(([id]) => !(id.startsWith("disk_") && (world.disks || []).includes(id.slice(5)))).map(([id, p]) => {
          const isDisk = id.startsWith("disk_"), it = isDisk ? { icon: "art/ico/disk1.webp", cz: "disketa: oblečení a barvy", en: "disk" } : IT[id];
          return `<div class="item" data-b="${id}" data-p="${price(id, p)}"><img src="${it.icon}" alt=""><span>${esc(isDisk ? "DISK · disketa" : itemLabel(id))}</span><small>? $</small></div>`; }).join("") + `</div>`;
      } else {
        const ids = Object.keys(world.bag).filter((id) => world.bag[id] > 0 && N.buys[id]);
        h += ids.length ? `<p class="sub small">Prodávám jen z batohu. Mira platí málo.</p><div class="items">` + ids.map((id) => `<div class="item" data-s="${id}"><img src="${IT[id].icon}" alt=""><b>×${world.bag[id]}</b><span>${esc(itemLabel(id))}</span><small>${N.buys[id]} $</small></div>`).join("") + `</div>` : `<p class="sub">V batohu nemám nic, co by Mira koupila. Kov, dráty, sklo, maso…</p>`;
      }
      h += `<button class="play" id="trBack">Zpátky k rozhovoru</button>`;
      box.innerHTML = h;
      box.querySelectorAll(".tabs button").forEach((b) => b.onclick = () => draw(b.dataset.m));
      box.querySelectorAll("[data-b]").forEach((d) => d.onclick = () => buy(d.dataset.b, +d.dataset.p));
      box.querySelectorAll("[data-s]").forEach((d) => d.onclick = () => { const id = d.dataset.s; world.bag[id]--; if (!world.bag[id]) delete world.bag[id]; world.money = (world.money || 0) + N.buys[id]; persist(); speak("Thank you."); beep(990, 80); draw("sell"); });
      $("#trBack").onclick = () => { ov.hidden = true; back && back(); };
    };
    const buy = (id, p) => {
      const say = p <= 20 ? `That is ${NUMW[p]} dollars.` : `That is ${p} dollars.`;
      speak(say);
      const opts = shuffle([p, p + (p > 5 ? 10 : 3), Math.max(1, p - (p > 4 ? 3 : 1))].filter((v, i, a) => a.indexOf(v) === i));
      box.innerHTML = `<h2 class="ink">Kolik?</h2><p class="gsent">${renderEnglish(say)}</p><button class="qlisten" id="trAgain"><img class="ico" src="art/ico/headphones.webp" alt=""></button>
        <p class="qhow">Mám ${world.money || 0} $. Kolik zaplatím?</p><div class="qopts"></div>`;
      const rr = () => { box.querySelector(".gsent").innerHTML = renderEnglish(say); readable(box.querySelector(".gsent"), rr); }; readable(box.querySelector(".gsent"), rr);
      $("#trAgain").onclick = () => speak(say);
      opts.forEach((v) => { const b = document.createElement("button"); b.className = "scrap"; b.textContent = v + " $";
        b.onclick = () => {
          if (v !== p) { b.classList.add("wrong"); b.disabled = true; beep(180, 120); speak("No. Listen again."); return; }
          if ((world.money || 0) < p) { b.classList.add("wrong"); speak("You don't have the money."); toast("Nemám dost peněz."); setTimeout(() => draw("buy"), 1200); return; }
          world.money -= p; b.classList.add("right"); beep(990, 90); speak("Thank you.");
          if (id.startsWith("disk_")) gotDisk(id.slice(5)); else { bagAdd([id]); }
          persist(); updateParts(); setTimeout(() => draw("buy"), 800);
        };
        box.querySelector(".qopts").appendChild(b); });
    };
    draw("buy"); ov.hidden = false;
    $("#invClose").onclick = () => { ov.hidden = true; back && back(); };
  }

  // ---------- mapa kraje: Sektor A1 (cestování s přepadením) ----------
  const MAPNODES = [
    { id: "out1", name: "Poklop", x: 110, y: 922, l: "b" }, { id: "out2", name: "Benzínka", x: 300, y: 845, l: "t" }, { id: "out3", name: "Zastávka", x: 392, y: 832, l: "r" },
    { id: "out4", name: "Sběrný dvůr", x: 465, y: 725, l: "l" }, { id: "out5", name: "Brána", x: 535, y: 625, l: "l" }, { id: "out6", name: "Náměstí", x: 650, y: 550, l: "l" },
    { id: "out7", name: "Supermarket", x: 735, y: 485, l: "r" }, { id: "out8", name: "Panelák", x: 575, y: 495, l: "l" }, { id: "out10", name: "Nemocnice", x: 690, y: 635, l: "b" },
    { id: "out9", name: "Škola", x: 785, y: 365, l: "r" }, { id: "out11", name: "Farma", x: 935, y: 275, l: "l" }, { id: "out12", name: "Nádraží", x: 795, y: 225, l: "r" }, { id: "out13", name: "Rádiová věž", x: 662, y: 130, l: "l" }
  ];
  function openMap(fromVault) {
    const ov = $("#map"), box = $("#mapBody");
    const here = fromVault ? null : curScreen;
    let h = `<h2 class="ink">Mapa kraje</h2><p class="sub">Sektor A1. ${fromVault ? "Kam vyrazím?" : "Kam půjdu?"} Na místa, kde už jsem byl, se dá jít rovnou. Cestou se může někdo objevit.</p>
      <div class="wmap"><img src="art/worldmap.webp" alt="">`;
    MAPNODES.forEach((n) => {
      const t = world.trips[n.id], seen = godOn || n.id === "out1" || (t && t.looked), cur = n.id === here;
      if (!seen) return;
      h += `<button class="mpin l${n.l}${cur ? " here" : ""}" data-n="${n.id}" style="left:${(n.x / 10.8).toFixed(1)}%;top:${(n.y / 12).toFixed(1)}%"><i></i><span>${esc(n.name)}</span></button>`;
    });
    h += `</div><p class="sub small">${world.a1done ? "Sektor A1 je hotový. Cesta na sever do sektoru A2 se otevře v další kapitole." : "Za řekou na severu začíná Sektor A2. Zatím tam nevede cesta."}</p>`;
    if (!fromVault && here !== "out1") h += `<button class="play" id="mapHome"><img class="ico" src="art/ico/ladder.webp" alt=""> Domů k poklopu<small>a pak dolů do trezoru</small></button>`;
    box.innerHTML = h; ov.hidden = false;
    box.querySelectorAll(".mpin").forEach((b) => b.onclick = () => {
      const id = b.dataset.n; if (id === here) return;
      ov.hidden = true;
      if (fromVault) startTrip(id, true); else travel(id, here);
    });
    const hb = $("#mapHome"); if (hb) hb.onclick = () => { ov.hidden = true; travel("out1", here); };
    $("#mapClose").onclick = () => { ov.hidden = true; };
  }
  // cesta: podle nebezpečnosti cíle hrozí přepadení na cestě (boj na obrazovce Cesta pustinou), pak dorazím
  const AMBUSH = { 2: [["dog", "dog"], ["rat", "rat", "rat"]], 3: [["dog", "dog", "dog"], ["raider", "dog"]], 4: [["boar", "boar"], ["thug", "raider"], ["drone", "drone"]], 5: [["raider", "raider", "thug"], ["drone", "raider", "boar"]] };
  function travel(to, from) {
    const R = SCREENS()[to]; if (!R) return;
    const tier = Math.max(1, Math.min(5, R.tier || 1)), risk = tier >= 3 ? 0.3 : tier === 2 ? 0.15 : 0;
    if (godOn || !hasWeapon() || Math.random() >= risk) return fadeSwap(() => goScreen(to, null));
    const pack = AMBUSH[Math.max(2, tier)][Math.floor(Math.random() * AMBUSH[Math.max(2, tier)].length)];
    const spots = [[6, 2], [7, 5], [5, 6], [6, 4]];
    const lv = Math.max(1, tier - 1 + Math.floor((world.plv - 1) / 2));
    fadeSwap(() => {
      goScreen("out0");
      const R0 = window.OUT0, t0 = world.trips.out0;
      t0.corpses = []; t0.cleared = false;
      const foes = pack.map((ty, i) => scaleFoe({ type: ty, x: spots[i][0], y: spots[i][1] }, lv));
      setTimeout(() => startFight(R0, t0, foes, { npcFight: true, intro: "Přepadení na cestě!", onWin: () => {
        toast("Cesta je volná.");
        setTimeout(() => { if (!scene) return; scene.idle(); const b = document.createElement("button"); b.className = "fix"; b.innerHTML = `Pokračovat: ${esc(R.place)} ▶`;
          b.onclick = (ev) => { ev.stopPropagation(); fadeSwap(() => goScreen(to, null)); }; el.choices.appendChild(b); }, 900);
      } }), 500);
    });
  }

  // ---------- konec sektoru A1: rádio na věži, Prověrka A1, zpráva na Sever ----------
  function finale(R, t, o) {
    const myName = (world.playerName || "Seven").trim() || "Seven";
    if (!godOn && !flag("guard_dead")) { setPanel({ html: esc("Rádio. Strážce mě k němu nepustí."), inner: true, hint: "" }); return; }
    if (world.a1done) { setPanel({ html: renderEnglish(`NORTH: We hear you, ${myName}. See you in Sector A2.`), inner: true, hint: "Sektor A1 je hotový." }); speak(`We hear you, ${myName}.`); return; }
    setDetail(`<img src="art/cu/c13_radio.webp" alt="">`, { top: true });
    setPanel({ who: "Rádio", html: renderEnglish("WHO IS THERE? SAY IT IN ENGLISH."), hint: "Rádio se zapne jen tomu, kdo umí A1. Prověrka: slova, poslech, gramatika, čtení a psaní. Projdu s 80 %." });
    speak("Who is there? Say it in English.");
    const b = document.createElement("button"); b.className = "fix"; b.innerHTML = "Prověrka A1 ▶";
    b.onclick = (ev) => { ev.stopPropagation(); PC.exam({ practice: false, onEnd: (pass) => { if (pass) sendNorth(); else { setPanel({ html: esc("Rádio mlčí. Ještě ne. Doma v počítači si můžu prověrku zkusit nanečisto a doučit, co chybí."), inner: true, hint: "Prověrku můžu zkoušet znovu, kolikrát chci." }); } } }); };
    el.choices.appendChild(b);
  }
  function sendNorth() {
    const myName = (world.playerName || "Seven").trim().replace(/\.+$/, "") || "Seven";
    const target = ["Hello", "North.", "My", "name", "is", myName + ".", "I", "am", "from", "Vault", "7."];
    const tiles = shuffle(target.slice()); const pick = [];
    let extraQuote = "";
    setDetail(`<img src="art/cu/c13_radio.webp" alt="">`, { top: true });
    const paint = () => {
      setPanel({ who: "Rádio", html: `<span class="gline">${pick.map((k) => esc(tiles[k])).join(" ") || "…"}${extraQuote ? " " + esc(extraQuote) : ""}</span>`, hint: `Slož zprávu pro Sever: pozdrav, jméno (${myName}) a odkud jsem (Vault 7).` });
      tiles.forEach((w, k) => { if (pick.includes(k)) return; const b = document.createElement("button"); b.className = "tile"; b.textContent = w; b.onclick = (ev) => { ev.stopPropagation(); pick.push(k); speak(w.replace(/\.$/, "")); paint(); }; el.choices.appendChild(b); });
      if (pick.length) { const u = document.createElement("button"); u.className = "ghost"; u.textContent = "Zpět"; u.onclick = (ev) => { ev.stopPropagation(); pick.pop(); paint(); }; el.choices.appendChild(u); }
      const sw = (world.swipe || []).slice(0, 3);
      if (sw.length && pick.length < target.length) {
        sw.forEach((s) => {
          const qb = document.createElement("button"); qb.className = "ghost" + (extraQuote === s.en ? " on" : "");
          qb.textContent = `📌 + „${s.en.slice(0, 34)}${s.en.length > 34 ? "…" : ""}“`;
          qb.onclick = (ev) => { ev.stopPropagation(); extraQuote = extraQuote === s.en ? "" : s.en; paint(); };
          el.choices.appendChild(qb);
        });
      }
      if (pick.length === target.length) {
        const said = pick.map((k) => tiles[k]).join(" ");
        if (said === target.join(" ")) { setTimeout(() => northAnswers(myName, extraQuote), 500); }
        else { el.hint.textContent = "Tak to nezní dobře. Začni pozdravem: Hello North. Pak: My name is… a I am from…"; const r = document.createElement("button"); r.className = "fix"; r.textContent = "Zkusit znovu"; r.onclick = (ev) => { ev.stopPropagation(); pick.length = 0; paint(); }; el.choices.appendChild(r); }
      }
    };
    paint();
  }
  function northAnswers(myName, extraQuote) {
    myName = myName || (world.playerName || "Seven").trim() || "Seven";
    holdUp = true; world.a1done = true; world.flags.a1done = true; persist(); gainXP(300);
    markWin("Spojení se Severem (Sektor A1)");
    speak(`Hello North. My name is ${myName}. I am from Vault 7.` + (extraQuote ? " " + extraQuote : ""));
    const L = (window.LOGS || []).find((l) => l.id === "north");
    let i = 0;
    const next = () => {
      if (i >= L.text.length) { reply(); return; }
      // jméno opakuje Sever jen v pozdravu; žena z druhé strany řeky se ptá na Sedmičku
      const k = i++, s = k === 0 ? L.text[k].replace(/\bSeven\b/g, myName) : L.text[k];
      // překlad vždy jen k právě slyšené větě, ať nic neprozradí dopředu
      const cz = k === 0 ? L.czl[k].replace("Sedmičko", myName) : L.czl[k];
      setTimeout(() => {
        setPanel({ who: "Sever", html: renderEnglish(s), hint: cz });
        const rr = () => { el.line.innerHTML = renderEnglish(s); readable(el.line, rr); }; readable(el.line, rr);
        speak(s);
        const b = document.createElement("button"); b.innerHTML = "Dál ▶"; b.onclick = (ev) => { ev.stopPropagation(); next(); }; el.choices.appendChild(b);
      }, 400);
    };
    // poslední tah příběhu: kdo chtěl mít klid, posílá vzkaz
    const reply = () => {
      const q = "NORTH: Do you have a message for her?";
      setPanel({ who: "Sever", html: renderEnglish(q), hint: "Co jí mám vzkázat?" });
      const rr = () => { el.line.innerHTML = renderEnglish(q); readable(el.line, rr); }; readable(el.line, rr);
      speak("Do you have a message for her?");
      [["I am awake.", "Jsem vzhůru."], ["I am coming.", "Už jdu."]].forEach(([en, cz]) => {
        const b = document.createElement("button"); b.className = "tile"; b.textContent = en;
        b.onclick = (ev) => { ev.stopPropagation(); world.flags.message = en; persist(); speak(en); done(en, cz); };
        el.choices.appendChild(b);
      });
    };
    const done = (en, cz) => {
      const c2 = (world.identity || {}).c2;
      const mem = c2 === "tea" ? "Dva hrnky. Tentokrát ten druhý nevystydne." : c2 === "photo" ? "Na fotce stálo: V neděli zavolat mámě. Dneska jsem se někomu dovolal." : "";
      setDetail(null);
      setPanel({ html: `<div class="title"><h1>Sektor A1</h1><p>${esc(en)} <i>(${esc(cz)})</i></p><p>Hotovo, ${esc(myName)}. Umím angličtinu na úrovni A1.</p></div>`, hint: `${mem ? mem + " " : ""}Za řekou někdo čeká na odpověď. Sektor A2 se otevře v další kapitole. Pustina A1 zůstává: můžu se vracet, opakovat a dosbírat, co chybí.` });
      const b = document.createElement("button"); b.className = "fix"; b.innerHTML = "Pokračovat ▶"; b.onclick = (ev) => { ev.stopPropagation(); holdUp = false; flushLevelUp(); if (scene) scene.idle(); }; el.choices.appendChild(b);
    };
    setTimeout(next, 2600);
  }

  // ---------- výbava: angličtina ji boostuje ----------
  const gearLv = (id) => world.gear[id] || 0;
  const gearWords = (id, L) => GEAR[id].words.slice(0, GEAR[id].n[Math.max(0, Math.min(3, L) - 1)]);
  function gearRel(id) {
    if (godOn) return 100;
    const L = gearLv(id); if (!L) return 0;
    const ws = gearWords(id, L);
    return Math.round(100 * ws.reduce((a, [en]) => { if (!words.has(en)) return a; const v = window.MEM ? MEM.strength(en) : 1; return a + Math.min(1, v === null || v === undefined ? 1 : v); }, 0) / ws.length);
  }
  const isFound = (id) => GEAR[id].get === "dilna" || GEAR[id].wpn === undefined || !!world.found[id] || gearLv(id) > 0;
  function gearEffect(id) {
    const g = GEAR[id], L = gearLv(id), rel = gearRel(id), s = g.stats, w = g.wpn;
    if (w) {
      if (!L) return id === "pistol" ? "Rozbitá. Bez zbraně nemůžu na nebezpečná místa." : "Zatím nepoužitelná.";
      const parts = [`Poškození ${s.dmg[L]}`, `útok ${w.ap} AP`];
      if (w.melee) parts.push("jen na sousední čtverec"); else parts.push(`zásobník ${s.mag[L]}`, `dostřel ${w.range}`);
      if (s.aim && s.aim[L]) parts.push(`přesnost +${s.aim[L]} %`);
      if (s.stun && s.stun[L]) parts.push(`omráčí v ${s.stun[L]} %`);
      return parts.join(", ") + "." + (w.melee ? "" : ` Zasekne se asi v ${Math.round((100 - rel) * 0.4)} % výstřelů.`);
    }
    if (id === "vest") return L ? `Ubere ${GEAR.vest.stats.armor[L]} z každé rány (aspoň 1 vždy projde). Vydrží v ${rel} % případů.` : "Bez plátů nechrání.";
    return L ? `Oslní nepřítele: +${Math.round(GEAR.flashlight.stats.aim[L] * rel / 100)} % k přesnosti střelby.` : "Bez baterie a vypínače nesvítí.";
  }
  function gearCards() {
    if (!fixed("dilna")) return "";
    const card = (id) => { const g = GEAR[id], L = gearLv(id), rel = gearRel(id), f = isFound(id);
      if (!f) return `<button class="gcard broken missing" data-g="${id}"><img src="${g.icon}" alt=""><b>???</b><small>nenalezeno</small></button>`;
      return `<button class="gcard${L ? "" : " broken"}" data-g="${id}"><img src="${g.icon}" alt=""><b>${esc(g.name)}</b><small>${L ? "Úroveň " + ROMAN[L] : "rozbitá"}</small>${L ? `<span class="gbar"><i class="${rel < 50 ? "low" : rel < 75 ? "mid" : "hi"}" style="width:${rel}%"></i></span>` : ""}</button>`; };
    const wp = Object.keys(GEAR).filter((id) => GEAR[id].wpn), ot = Object.keys(GEAR).filter((id) => !GEAR[id].wpn);
    let h = `<h3 class="ghead">Zbraně</h3><p class="sub small">Angličtina je opravuje i drží v kondici: čím líp znám jejich slova, tím jsou spolehlivější. V boji se přepínají zdarma.</p><div class="gcards">` + wp.map(card).join("") + `</div>
      <h3 class="ghead">Výbava</h3><div class="gcards">` + ot.map(card).join("") + `</div>`;
    h += `<h3 class="ghead">Výroba</h3><div class="crafts">` + (window.CRAFT || []).map((c) => { const ok = hasItems(c.from) && lvl(V.rooms.find((r) => r.id === "dilna")) >= c.dilna;
      return `<div class="craft"><img src="${IT[c.id].icon}" alt=""><div><b>${esc(IT[c.id].cz)}</b><small>${Object.entries(c.from).map(([i, n]) => `${n}× ${esc(itemKnown(i) ? IT[i].cz : IT[i].en.toUpperCase())} (${have(i)})`).join(" + ")} · mám ${(world.store[c.id] || 0)}</small></div><button class="fix" data-c="${c.id}"${ok ? "" : " disabled"}>Vyrobit</button></div>`; }).join("") + `</div>`;
    return h;
  }
  function doCraft(cid) {
    const c = (window.CRAFT || []).find((x) => x.id === cid); if (!c || !hasItems(c.from)) return;
    useItems(c.from); world.store[cid] = (world.store[cid] || 0) + 1; (c.learn || []).forEach(([en, cz]) => { if (!words.has(en)) addWord(en, cz); });
    persist(); updateParts(); beep(660, 90); toast(`Vyrobeno: ${IT[cid].cz}`);
    openRoomPage(V.rooms.find((r) => r.id === "dilna"));
  }
  function openGear(id) {
    const g = GEAR[id], L = gearLv(id), rel = gearRel(id), nx = g.levels[L] || null, pg = $("#roomPage"), box = $("#roomBody");
    if (!isFound(id)) {
      box.innerHTML = `<h2 class="ink">???</h2><p class="lvtag">${esc(g.slot)}</p><div class="qimg gimg"><img src="${g.icon}" alt="" style="filter:grayscale(1) opacity(.5)"></div><p class="sub">Tuhle zbraň zatím nemám.</p><div class="caption">${esc(g.get)}</div>`;
      pg.hidden = false; $("#roomClose").onclick = () => openRoomPage(V.rooms.find((r) => r.id === "dilna")); return;
    }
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
    world.fightSnap = null;
    const first = !(world.trips.out1 && world.trips.out1.done);
    world.trips.out1 = world.trips.out1 || { looked: [], taken: [] }; world.trips.out1.done = true;
    const mb = $("#mapBtn"); if (mb) mb.hidden = !godOn;
    const pend = Object.keys(SCREENS()).filter((id) => goalMet(id) && !world.trips[id].journal);
    pend.forEach((id) => { world.trips[id].journal = true; }); persist();
    if (scene) scene.stop();
    const n = words.size - tripWords0, bagN = Object.values(world.bag).reduce((a, b) => a + b, 0), p = bagN;
    const page = (k) => {
      if (k < pend.length) {
        const R = SCREENS()[pend[k]];
        setPanel({ who: "Deník", html: renderEnglish(R.journal), hint: "Klepni na světlé slovo a přeložíš ho. " + R.journalCz });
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
      li.addEventListener("click", () => { if (st === "locked") { li.classList.add("shake"); setTimeout(() => li.classList.remove("shake"), 350); toast("Tuhle vzpomínku odemkneš ve spánku (tábor v pustině nebo spánek v trezoru)."); } else showIntro(c, i); });
      ol.appendChild(li);
    });
    const next = CHAPTERS.find((c) => isOpen(c) && !done.has(c.id)) || CHAPTERS[0];
    $("#playBtn").innerHTML = inRoom ? `▶ Zpět do hry<small>${esc($("#place").textContent)}</small>`
      : done.has(next.id) ? `▶ Hrát znovu<small>Kapitola 1: ${esc(next.t)}</small>` : `▶ Hrát<small>Kapitola ${CHAPTERS.indexOf(next) + 1}: ${esc(next.t)}</small>`;
  }
  function showIntro(c, i) {
    picked = c; $("#chapterList").hidden = true; $("#playBtn").hidden = true;
    const box = $("#intro"); box.hidden = false;
    const dr = (window.DREAMS || []).find((d) => d.id === c.id);
    box.innerHTML = `<div class="instax big"><div class="photo"><img src="art/ch/${c.id}.webp" alt=""></div><div class="cap"><span class="no">${i + 1}.</span> ${esc(c.t)}</div></div>
      <p class="introtxt">${esc(c.intro || "")}</p><p class="sub">${esc(c.d)}</p>
      <button class="play" id="introGo">${dr ? "🌙 Prožít vzpomínku" : "📖 Číst zápis"}</button><button class="ghost back" id="introBack">◀ Zpět na stránky</button>`;
    $("#introGo").addEventListener("click", () => {
      if (dr) { el.diary.hidden = true; playDream(dr, { replay: true }); return; }
      if (c.id === "ep1" || window["EPISODE_" + c.id]) return startChapter();
      el.diary.hidden = true;
      openMap(mode !== "out");
    });
    $("#introBack").addEventListener("click", renderChapters);
  }
  // ---------- Můj sešit: Lodní deník + Zlodějský pytel + Seinfeldův kalendář + Nástěnka pochval ----------
  const SHIP_PLACES = [
    ["the vault", "trezoru"], ["my room", "svého pokoje"], ["the road", "na silnici"], ["the gas station", "k benzínce"],
    ["the town", "do města"], ["the school", "do školy"], ["the hospital", "do nemocnice"], ["the farm", "na farmu"], ["the tower", "k věži"]
  ];
  const SHIP_TWISTS = [
    ["I was tired", "byl jsem unavený"], ["it was dark", "byla tma"], ["I forgot a word", "zapomněl jsem slovo"],
    ["it was quiet", "bylo ticho"], ["a dog ran out", "vyběhl pes"], ["I was afraid", "měl jsem strach"], ["I was hungry", "měl jsem hlad"]
  ];
  const SHIP_ACTIONS = [
    ["tried again", "zkusil jsem to znovu"], ["drank hot tea", "dal jsem si horký čaj"], ["kept walking", "šel jsem dál"],
    ["wrote it down", "zapsal jsem si to"], ["made a fire", "rozdělal jsem oheň"], ["helped a friend", "pomohl jsem příteli"], ["went home", "vrátil jsem se domů"]
  ];
  let shipSub = "log", shipPick = [0, 0, 0];
  function renderShipLog(sub) {
    if (sub) shipSub = sub;
    const pane = $("#paneLog"); if (!pane) return;
    const sw = world.swipe || [], cal = new Set(world.calDays || []), pr = world.praise || [], logs = world.shipLog || [];
    let h = `<div class="subtabs">
      <button type="button" data-sub="log" class="${shipSub === "log" ? "on" : ""}">✍️ Deník</button>
      <button type="button" data-sub="swipe" class="${shipSub === "swipe" ? "on" : ""}">📌 Pytel (${sw.length})</button>
      <button type="button" data-sub="cal" class="${shipSub === "cal" ? "on" : ""}">📅 Kalendář (${cal.size})</button>
      <button type="button" data-sub="praise" class="${shipSub === "praise" ? "on" : ""}">💛 Pochvaly (${pr.length})</button>
    </div>`;
    if (shipSub === "log") {
      const p = SHIP_PLACES[shipPick[0] % SHIP_PLACES.length];
      const tw = SHIP_TWISTS[shipPick[1] % SHIP_TWISTS.length];
      const ac = SHIP_ACTIONS[shipPick[2] % SHIP_ACTIONS.length];
      const sent = `Today I went to ${p[0]}, but ${tw[0]}, so I ${ac[0]}.`;
      const myName = world.playerName || "";
      h += `<div class="shiplog-name">
          <label for="slName">Moje jméno v zápisníku (<b>My name is…</b>):</label>
          <div class="sl-name-row"><input id="slName" class="gin" maxlength="18" value="${esc(myName)}" placeholder="Seven"><button type="button" class="ghost" id="slSaveName">Uložit</button></div>
        </div>
        <h3 class="ghead">Jedna věta z dneška (20 sekund)</h3>
        <p class="sub small">Poskládej svoji anglickou větu dne: <b>kam → ale → tak jsem…</b></p>
        <div class="shiplog-preview" id="slPrev">${esc(sent)}</div>
        <div class="shiplog-group"><small>Today I went to…</small><div class="sl-chips">${SHIP_PLACES.map(([en, cz], idx) => `<button type="button" class="sl-chip${shipPick[0] === idx ? " on" : ""}" data-sp="0:${idx}"><b>${esc(en)}</b><i>${esc(cz)}</i></button>`).join("")}</div></div>
        <div class="shiplog-group"><small>…but…</small><div class="sl-chips">${SHIP_TWISTS.map(([en, cz], idx) => `<button type="button" class="sl-chip${shipPick[1] === idx ? " on" : ""}" data-sp="1:${idx}"><b>${esc(en)}</b><i>${esc(cz)}</i></button>`).join("")}</div></div>
        <div class="shiplog-group"><small>…so I…</small><div class="sl-chips">${SHIP_ACTIONS.map(([en, cz], idx) => `<button type="button" class="sl-chip${shipPick[2] === idx ? " on" : ""}" data-sp="2:${idx}"><b>${esc(en)}</b><i>${esc(cz)}</i></button>`).join("")}</div></div>
        <div class="qact-row"><button type="button" class="ghost" id="slHear">🔊 Poslechnout</button><button type="button" class="play" id="slSave">💾 Zapsat Den ${world.day} (+10 XP)</button></div>`;
      if (logs.length) {
        h += `<h3 class="ghead">Zapsané dny (${logs.length})</h3><div class="shiplog-list">` +
          logs.slice(0, 12).map((e, idx) => `<div class="sl-entry" data-le="${idx}"><b>Den ${e.day}</b><span>${esc(e.text)}</span><small>🔊</small></div>`).join("") + `</div>`;
      }
    } else if (shipSub === "swipe") {
      h += `<h3 class="ghead">📌 Zlodějský pytel vět</h3><p class="sub small">Tvoje oblíbené anglické věty z Anniných logů, snů a rozhovorů. Můžeš je poslouchat i použít při vysílání na Sever.</p>`;
      if (sw.length) {
        h += `<div class="swipe-list">` + sw.map((s, idx) => `<div class="swipe-card">
          <div class="swipe-txt" data-swp="${idx}"><b>${esc(s.en)}</b>${s.cz ? `<span>${esc(s.cz)}</span>` : ""}<small>${esc(s.src || "Zápis")} · klepnutím poslechneš</small></div>
          <div class="swipe-btns"><button type="button" class="qslow" data-sws="${idx}" title="Pomalu">🐢</button><button type="button" class="wpop-x" data-swd="${idx}" title="Odebrat">✕</button></div>
        </div>`).join("") + `</div>`;
      } else {
        h += `<p class="sub">Pytel je zatím prázdný. Klepni na <b>📌 Uložit větu</b> u Annina logu, ve snu nebo v rozhovoru s lidmi.</p>`;
      }
    } else if (shipSub === "cal") {
      const today = new Date();
      const cells = [];
      for (let k = 27; k >= 0; k--) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - k);
        const iso = d.toISOString().slice(0, 10);
        cells.push({ iso, day: d.getDate(), on: cal.has(iso), today: k === 0 });
      }
      h += `<h3 class="ghead">📅 Seinfeldův kalendář (${cal.size} křížků)</h3>
        <p class="sub small">Každý den, kdy se naučíš jediné slovo, dáš testík nebo zapíšeš větu, přibude tužkou křížek. Když den vynecháš, nic nepadá na nulu — zítra prostě nakreslíš další.</p>
        <div class="seinfeld-grid">${cells.map((c) => `<div class="sf-day${c.on ? " on" : ""}${c.today ? " today" : ""}"><span>${c.day}</span>${c.on ? `<b>✕</b>` : ""}</div>`).join("")}</div>`;
    } else {
      h += `<h3 class="ghead">💛 Nástěnka pochval</h3><p class="sub small">Vzkazy od lidí z pustiny a trezoru, kterým jsi pomohl nebo si s nimi večer sedl ke stolu.</p>`;
      if (pr.length) {
        h += `<div class="praise-list">` + pr.map((p) => `<div class="praise-card"><b>${esc(p.from)}</b><p>${esc(p.text)}</p>${p.en ? `<small data-psay="${esc(p.en)}">🔊 „${esc(p.en)}“</small>` : ""}</div>`).join("") + `</div>`;
      } else {
        h += `<p class="sub">Zatím prázdná. Pomoz lidem v pustině (Vik, Mira, Rose, Karel, Lena) nebo si sedni ke stolu ve Společenské místnosti.</p>`;
      }
    }
    pane.innerHTML = h;
    pane.querySelectorAll("[data-sub]").forEach((b) => b.onclick = () => renderShipLog(b.dataset.sub));
    pane.querySelectorAll("[data-sp]").forEach((b) => b.onclick = () => {
      const [g, idx] = b.dataset.sp.split(":").map(Number);
      shipPick[g] = idx;
      const p = SHIP_PLACES[shipPick[0] % SHIP_PLACES.length], tw = SHIP_TWISTS[shipPick[1] % SHIP_TWISTS.length], ac = SHIP_ACTIONS[shipPick[2] % SHIP_ACTIONS.length];
      speak([p[0], tw[0], ac[0]][g]);
      renderShipLog("log");
    });
    const sn = $("#slSaveName");
    if (sn) sn.onclick = () => {
      const v = ($("#slName").value || "").trim().replace(/[^a-zA-Z0-9áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ _-]/g, "").slice(0, 18);
      world.playerName = v; persist();
      toast(v ? `Tvoje jméno v zápisníku i pro Sever: ${v}` : "Jméno vráceno na Seven.");
    };
    const sh = $("#slHear");
    if (sh) sh.onclick = () => speak($("#slPrev").textContent);
    const ss = $("#slSave");
    if (ss) ss.onclick = () => {
      const text = $("#slPrev").textContent.trim();
      world.shipLog = world.shipLog || [];
      world.shipLog.unshift({ day: world.day || 1, date: new Date().toISOString().slice(0, 10), text });
      if (world.shipLog.length > 40) world.shipLog.length = 40;
      if (window.MEM) {
        text.toLowerCase().replace(/[^a-z']/g, " ").split(/\s+/).forEach((w) => {
          const k = words.has(w) ? w : baseForm(w);
          if (k && words.has(k)) MEM.review(k, true, Date.now(), { day: world.day });
        });
      }
      speak(text); beep(960, 90);
      gainXP(10); markWin("Lodní deník");
      toast("Zapsáno do Lodního deníku (+10 XP)!");
      renderShipLog("log");
    };
    pane.querySelectorAll("[data-le]").forEach((d) => d.onclick = () => { const e = logs[+d.dataset.le]; if (e) speak(e.text); });
    pane.querySelectorAll("[data-swp]").forEach((d) => d.onclick = () => { const s = sw[+d.dataset.swp]; if (s) speak(s.en); });
    pane.querySelectorAll("[data-sws]").forEach((b) => b.onclick = () => { const s = sw[+b.dataset.sws]; if (s) speak(s.en, 0.72); });
    pane.querySelectorAll("[data-swd]").forEach((b) => b.onclick = () => { world.swipe.splice(+b.dataset.swd, 1); persist(); renderShipLog("swipe"); });
    pane.querySelectorAll("[data-psay]").forEach((s) => s.onclick = () => speak(s.dataset.psay));
  }
  function openShipLog(sub) {
    shipSub = sub || "log";
    openDiary("log");
  }

  function tab(which) {
    $("#paneCh").hidden = which !== "ch"; $("#paneWd").hidden = which !== "wd"; $("#paneBe").hidden = which !== "be";
    const pl = $("#paneLog"); if (pl) pl.hidden = which !== "log";
    if (which === "ch") renderChapters(); if (which === "be") renderBeasts(); if (which === "log") renderShipLog();
    $("#tabCh").classList.toggle("on", which === "ch"); $("#tabWd").classList.toggle("on", which === "wd"); $("#tabBe").classList.toggle("on", which === "be");
    const tl = $("#tabLog"); if (tl) tl.classList.toggle("on", which === "log");
  }
  $("#tabCh").addEventListener("click", () => tab("ch"));
  $("#tabWd").addEventListener("click", () => tab("wd"));
  const tabLogBtn = $("#tabLog"); if (tabLogBtn) tabLogBtn.addEventListener("click", () => tab("log"));
  $("#tabBe").addEventListener("click", () => tab("be"));
  const hpBtn = $("#hpBtn"); if (hpBtn) hpBtn.addEventListener("click", (e) => { e.stopPropagation(); openCamp(); });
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

  const soundBtn = $("#soundBtn"), settingsBtn = $("#settingsBtn");
  const setSound = $("#setSound"), setVib = $("#setVib"), setVibSub = $("#setVibSub"), setSpeed = $("#setSpeed"), setGod = $("#setGod"), godNav = $("#godNav"), setOv = $("#settings"), setReset = $("#setReset");
  function unlockAllGod() {
    if (!Array.isArray(world.fixed)) world.fixed = [];
    if (!Array.isArray(world.disks)) world.disks = [];
    if (!Array.isArray(world.beasts)) world.beasts = [];
    if (!Array.isArray(world.dreams)) world.dreams = [];
    ["lvl", "gear", "found", "store", "bag", "flags", "trips"].forEach((k) => { if (!world[k] || typeof world[k] !== "object") world[k] = {}; });
    world.hatch = true; world.comic = true; done.add("ep1");
    (V && V.rooms ? V.rooms : []).forEach((r) => {
      if (r.id === "bunkr") return;
      if (!world.fixed.includes(r.id)) world.fixed.push(r.id);
      world.lvl[r.id] = 3;
    });
    Object.keys(window.GEAR || {}).forEach((id) => {
      world.found[id] = true;
      world.gear[id] = 3;
      (GEAR[id].words || []).forEach(([en, cz]) => { if (!words.has(en)) words.set(en, cz); });
    });
    Object.entries(IT || {}).forEach(([id, it]) => {
      const minQ = it.kind === "spec" && id !== "firebomb" && id !== "bottle" ? 1 : 10;
      world.store[id] = Math.max(world.store[id] || 0, minQ);
      if (it.en && !words.has(it.en)) words.set(it.en, it.cz);
    });
    world.bag.firebomb = Math.max(world.bag.firebomb || 0, 6);
    world.money = Math.max(world.money || 0, 500);
    world.flags.gate_open = true;
    if (window.A1 && A1.disks) A1.disks.forEach((d) => { if (!world.disks.includes(d.id)) world.disks.push(d.id); });
    (BESTIARY || []).forEach((b) => { if (b.img && !world.beasts.includes(b.id)) world.beasts.push(b.id); });
    MAPNODES.forEach((n) => {
      if (!world.trips[n.id]) world.trips[n.id] = { looked: [], taken: [], done: false };
    });
    persist();
    updateCount(); updateParts();
    const mb = $("#mapBtn"); if (mb) mb.hidden = false;
  }
  function paintSettings() {
    if (setSound) { setSound.textContent = soundOn ? "ZAP" : "VYP"; setSound.classList.toggle("on", soundOn); setSound.setAttribute("aria-pressed", String(soundOn)); }
    if (setVib) { setVib.textContent = vibOn ? "ZAP" : "VYP"; setVib.classList.toggle("on", vibOn); setVib.setAttribute("aria-pressed", String(vibOn)); }
    if (setSpeed) { setSpeed.textContent = fastCombat ? "2×" : "1×"; setSpeed.classList.toggle("on", fastCombat); setSpeed.setAttribute("aria-pressed", String(fastCombat)); }
    if (setGod) { setGod.textContent = godOn ? "ZAP" : "VYP"; setGod.classList.toggle("on", godOn); setGod.setAttribute("aria-pressed", String(godOn)); }
    if (godNav) godNav.hidden = !godOn;
    if (settingsBtn) settingsBtn.classList.toggle("god", godOn);
    if (setVibSub && !(navigator && typeof navigator.vibrate === "function")) {
      setVibSub.textContent = "Hmatová odezva při střelbě a akcích (toto zařízení vibrace nepodporuje)";
    }
  }
  function toggleSpeed(ev) {
    if (ev) ev.stopPropagation();
    fastCombat = !fastCombat; window.FIGHT_SPEED = fastCombat ? 2 : 1;
    persist(); paintSettings();
    const sb = document.getElementById("fightSpdBtn");
    if (sb) { const sp = sb.querySelector("span"); if (sp) sp.textContent = `${window.FIGHT_SPEED}×`; sb.classList.toggle("on", fastCombat); }
    vibe(14);
  }
  function paintSound() { soundBtn.innerHTML = `<img class="ico" src="art/ico/${soundOn ? "sound" : "mute"}.webp" alt="">`; paintSettings(); }
  function toggleSound() { soundOn = !soundOn; persist(); paintSound(); if (!soundOn) { try { if (player) player.pause(); speechSynthesis.cancel(); } catch (e) {} } }
  soundBtn.addEventListener("click", toggleSound);
  if (setSound) setSound.addEventListener("click", () => { toggleSound(); vibe(12); });
  if (setVib) setVib.addEventListener("click", () => { vibOn = !vibOn; persist(); paintSettings(); if (vibOn) vibe([20, 25, 25]); });
  if (setSpeed) {
    setSpeed.addEventListener("click", toggleSpeed);
    const spdRow = setSpeed.closest(".set-row.speed");
    if (spdRow) spdRow.addEventListener("click", (ev) => { if (ev.target !== setSpeed) toggleSpeed(ev); });
  }
  function toggleGod(ev) {
    if (ev) ev.stopPropagation();
    godOn = !godOn; window.GOD = godOn;
    if (godOn) {
      unlockAllGod();
      vibe([20, 25, 40]);
      toast("⚡ Božský mód zapnut — vše odemčeno, nepřátelé neútočí, dokud nevystřelíš.");
      if (fightCtl) { fightCtl.stop(); fightCtl = null; world.fightSnap = null; persist(); if (curScreen) goScreen(curScreen, null); }
      else if (mode === "vault") renderVault();
    } else {
      persist();
      const mb = $("#mapBtn"); if (mb) mb.hidden = mode !== "out" || !curScreen || (SCREENS()[curScreen] && SCREENS()[curScreen].road);
      toast("Božský mód vypnut.");
    }
    paintSettings();
    paintHp();
  }
  if (setGod) {
    setGod.addEventListener("click", toggleGod);
    const godRow = setGod.closest(".set-row.god");
    if (godRow) godRow.addEventListener("click", (ev) => { if (ev.target !== setGod) toggleGod(ev); });
  }
  const godMap = $("#godMap"), godVault = $("#godVault"), godComic = $("#godComic");
  if (godMap) godMap.addEventListener("click", () => { if (setOv) setOv.hidden = true; if (fightCtl) { fightCtl.stop(); fightCtl = null; world.fightSnap = null; persist(); } openMap(mode !== "out"); });
  if (godVault) godVault.addEventListener("click", () => { if (setOv) setOv.hidden = true; if (fightCtl) { fightCtl.stop(); fightCtl = null; world.fightSnap = null; persist(); } goVault(); });
  if (godComic) godComic.addEventListener("click", () => { if (setOv) setOv.hidden = true; if (fightCtl) { fightCtl.stop(); fightCtl = null; world.fightSnap = null; persist(); } playComic(() => { if (mode === "out" && curScreen) goScreen(curScreen, null); else goVault(); }); });
  if (settingsBtn && setOv) {
    let resetArmed = false;
    const setGuide = $("#setGuide");
    const launchGuide = (ev) => { if (ev) ev.stopPropagation(); setOv.hidden = true; openGuide(); };
    if (setGuide) {
      setGuide.addEventListener("click", launchGuide);
      const guideRow = setGuide.closest(".set-row.guide");
      if (guideRow) guideRow.addEventListener("click", (ev) => { if (ev.target !== setGuide) launchGuide(ev); });
    }
    settingsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      resetArmed = false;
      if (setReset) { setReset.textContent = "Reset"; setReset.classList.remove("armed"); }
      paintSettings();
      setOv.hidden = false;
    });
    $("#settingsClose").addEventListener("click", () => { setOv.hidden = true; });
    if (setReset) setReset.addEventListener("click", () => {
      if (!resetArmed) {
        resetArmed = true;
        setReset.textContent = "Opravdu?";
        setReset.classList.add("armed");
        vibe(25);
        return;
      }
      store.clear();
      location.href = location.pathname;
    });
  }

  // ---------- počítač, mapa ----------
  if (window.PC) PC.init({ world, words, addWord, speak, esc, toast, renderEnglish, readable, openQuiz, openGram, gainXP, persist, beep, softTick, stealPhrase, shuffle, audioKey, soundOn: () => soundOn, onPcClose: () => { if (mode === "vault") { renderVault(); } } });
  const mapBtn = $("#mapBtn"); if (mapBtn) mapBtn.addEventListener("click", (e) => { e.stopPropagation(); if (fightCtl) return toast("Během boje ne."); openMap(mode !== "out"); });

  // ---------- start ----------
  if (godOn) unlockAllGod();
  updateCount(); paintSound(); updateParts();
  // hra obnoví rozehraný souboj z posledního tahu, jinak začne v trezoru nebo bunkru
  if (world.fightSnap && world.fightSnap.screen && SCREENS()[world.fightSnap.screen] && Array.isArray(world.fightSnap.foes) && world.fightSnap.foes.some((f) => f.alive)) {
    tripSnap = world.fightSnap.tripSnap || null;
    goScreen(world.fightSnap.screen, null, world.fightSnap);
  } else {
    if (world.fightSnap) { world.fightSnap = null; persist(); }
    if (world.hatch && world.loc !== "room") goVault(); else enterRoom();
  }
})();
