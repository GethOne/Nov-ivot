/* Počítač v trezoru (v archivu): kurz A1 po disketách (prokládaný), gramatika (3 paralelní témata + smíšená zkouška),
   Annina hlášení (se Zlodějským pytlem), přehled (Azimut + Parťák/dublér) a 5-stanicová Prověrka A1. */
(function (root) {
  "use strict";
  let A = null;
  const LES = 8;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const W = () => A.world;
  const disks = () => root.A1.disks;
  const word = (en) => root.A1.words[en];
  const known = (en) => A.words.has(en);
  const diskOpen = (d) => d.src === "start" || (W().disks || []).includes(d.id);
  const lessons = (d) => { const out = []; for (let i = 0; i < d.words.length; i += LES) out.push(d.words.slice(i, i + LES)); return out; };
  const total = () => Object.keys(root.A1.words).length;
  const knownTotal = () => Object.keys(root.A1.words).filter(known).length;
  const gDone = (t) => !!(W().gramDone || {})[t];
  // Jak na ADHD: vždy 3 paralelní témata otevřená dopředu, aby jedno téma nezablokovalo zbytek
  const gOpen = (i) => {
    const O = root.GRAM_ORDER;
    return i < 3 || gDone(O[i]) || gDone(O[i - 1]) || (i >= 2 && gDone(O[i - 2])) || (i >= 3 && gDone(O[i - 3]));
  };
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const gauge = (p, label, right) => `<div class="cond"><span>${label}</span><div class="gauge"><i class="${p < 34 ? "low" : p < 75 ? "mid" : "hi"}" style="width:${p}%"></i></div><b>${right}</b></div>`;

  let tab = "kurz";
  function frame(title, body) {
    const pg = $("#roomPage"), box = $("#roomBody");
    pg.classList.add("pc");
    const T = [["kurz", "Kurz"], ["gram", "Gramatika"], ["log", "Zprávy"], ["sum", "Přehled"]];
    const unread = root.LOGS ? root.LOGS.filter((l) => logOpen(l) && !(W().logsRead || []).includes(l.id)).length : 0;
    box.innerHTML = `<div class="crt"><img src="art/cu/terminal.webp" alt=""><div class="scr"><b>VAULT 7</b><span>${esc(title)}</span></div></div>
      <div class="tabs pctabs">${T.map(([id, n]) => `<button data-t="${id}" class="${tab === id ? "on" : ""}">${n}${id === "log" && unread ? ` <i class="dot">${unread}</i>` : ""}</button>`).join("")}</div>${body}`;
    box.querySelectorAll(".pctabs button").forEach((b) => b.onclick = () => { tab = b.dataset.t; A.speak("Click."); show(); });
    pg.hidden = false; box.parentElement.scrollTop = 0;
    $("#roomClose").onclick = close;
    return box;
  }
  function close() { const pg = $("#roomPage"); pg.classList.remove("pc"); pg.hidden = true; A.onPcClose && A.onPcClose(); }
  function show() { ({ kurz: kurz, gram: gram, log: logs, sum: summary })[tab](); }

  // ---------------- kurz: diskety -> lekce -> prokládané procvičování ----------------
  function kurz() {
    const k = knownTotal(), t = total();
    let h = `<p class="sub">Kurz angličtiny A1. Každá disketa je jedno téma (~2 min na lekci). Tři jsou v počítači, další najdeš v pustině.</p>
      ${gauge(pct(k, t), "A1", `${k} / ${t}`)}
      <div class="pc-quick">
        <button class="play" id="pcWeak"><img class="ico" src="art/ico/pencil.webp" alt=""> Chvilka: 5 slábnoucích slov<small>~1 min · prokládané opakování</small></button>
      </div>
      <div class="disks">`;
    disks().forEach((d, i) => {
      const op = diskOpen(d), kn = d.words.filter(known).length;
      h += `<button class="disk${op ? "" : " locked"}" data-d="${d.id}"><img src="art/ico/disk${i % 4}.webp" alt=""><b>${esc(op ? d.name : "???")}</b>
        <small>${op ? `${kn} / ${d.words.length}` : esc(d.where)}</small>${op ? `<span class="gbar"><i class="${kn === d.words.length ? "hi" : kn ? "mid" : "low"}" style="width:${pct(kn, d.words.length)}%"></i></span>` : ""}</button>`;
    });
    h += `</div>`;
    const box = frame("KURZ A1", h);
    box.querySelectorAll(".disk").forEach((b) => b.onclick = () => {
      const d = disks().find((x) => x.id === b.dataset.d);
      if (diskOpen(d)) disk(d);
      else { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 350); A.toast("Tuhle disketu ještě nemám. " + d.where); }
    });
    $("#pcWeak").onclick = () => {
      const pool = Object.keys(root.A1.words).filter(known).map((en) => ({ en, cz: A.words.get(en) || word(en)[0] }));
      if (pool.length < 3) return A.toast("Zatím znám málo slov — projdi první lekci.");
      A.openQuiz({ title: "Slábnoucí slova", pool, n: 5, onEnd: () => kurz() });
    };
  }
  function disk(d) {
    const L = lessons(d), done = W().lessons || {};
    let h = `<button class="scrap back" id="pcBack">◀ Diskety</button><h3 class="ghead">${esc(d.name)}</h3>
      <p class="sub small">Krátké lekce po ${LES} slovech (~2 min). Procvičení automaticky přimíchá i 2–3 starší slova, ať drží v paměti.</p><ul class="rwords lessons">`;
    L.forEach((ws, i) => {
      const kn = ws.filter(known).length, ok = done[d.id + ":" + i];
      h += `<li data-l="${i}" class="${ok ? "got" : ""}"><b>Lekce ${i + 1}${ok ? ' <img class="ico" src="art/ico/check.webp" alt="">' : ""}</b><span>${esc(ws.slice(0, 3).join(", "))}… · ${kn}/${ws.length}</span></li>`;
    });
    h += `</ul>`;
    const box = frame("DISKETA: " + d.name.toUpperCase(), h);
    $("#pcBack").onclick = kurz;
    box.querySelectorAll(".lessons li").forEach((li) => li.onclick = () => lesson(d, +li.dataset.l));
  }
  function lesson(d, i) {
    const ws = lessons(d)[i];
    let h = `<button class="scrap back" id="pcBack">◀ ${esc(d.name)}</button><h3 class="ghead">Lekce ${i + 1} · ${esc(d.name)}</h3>
      <p class="sub small">Klepni na kartu: uslyšíš slovo a naučíš se ho. Procvičit jde už od 3 slov (vhodné pro pracovní paměť).</p><div class="wcards">`;
    ws.forEach((en) => {
      const [cz, , ex, exCz] = word(en), k = known(en);
      h += `<div class="wcard${k ? " got" : ""}" data-en="${esc(en)}"><b>${esc(en)}</b><i>${k ? esc(cz) : "klepni a nauč se"}</i>
        <p>${k ? A.renderEnglish(ex) : esc(ex)}<small>${k ? esc(exCz) : ""}</small></p><button class="say" data-s="${esc(ex)}" aria-label="Přečíst"><img class="ico" src="art/ico/sound.webp" alt=""></button></div>`;
    });
    h += `</div>`;
    const kn = ws.filter(known).length;
    h += kn >= 3
      ? `<button class="play" id="pcPractice"><img class="ico" src="art/ico/pencil.webp" alt=""> Procvičit lekci (prokládaně)<small>${kn} nových slov + 2–3 starší slábnoucí (~2 min)</small></button>`
      : `<p class="sub small">Procvičit půjde, až si odemkneš aspoň 3 slova z lekce.</p>`;
    const box = frame("LEKCE " + (i + 1), h);
    $("#pcBack").onclick = () => disk(d);
    box.querySelectorAll(".wcard").forEach((c) => c.onclick = (ev) => {
      if (ev.target.closest(".say")) return;
      const en = c.dataset.en; A.speak(en);
      if (!known(en)) { A.addWord(en, word(en)[0]); lesson(d, i); }
    });
    box.querySelectorAll(".say").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); A.speak(b.dataset.s); });
    const p = $("#pcPractice");
    if (p) p.onclick = () => {
      // Prokládané učení (Make It Stick): 65 % z aktuální lekce + 35 % slábnoucích starších slov
      const curPool = ws.filter(known).map((en) => ({ en, cz: word(en)[0] }));
      const curSet = new Set(ws);
      const olderIds = Object.keys(root.A1.words).filter((en) => known(en) && !curSet.has(en));
      const weakOld = root.MEM ? root.MEM.weakest(olderIds, 3) : A.shuffle(olderIds).slice(0, 3);
      const mixPool = curPool.concat(weakOld.map((en) => ({ en, cz: word(en)[0] })));
      if (weakOld.length) A.toast(`Přimíchal jsem ${weakOld.length} starší slova, ať se ti lépe upevní.`);
      A.openQuiz({
        title: `${d.name} · lekce ${i + 1}`,
        pool: mixPool,
        n: Math.min(8, mixPool.length),
        onEnd: (ok, n) => {
          const key = d.id + ":" + i, L = W().lessons || (W().lessons = {});
          if (n >= 3 && ok >= Math.max(3, Math.ceil(n * 0.7)) && !L[key]) {
            L[key] = 1; A.persist(); A.gainXP(10); A.toast(`Lekce ${i + 1} hotová.`);
          }
          lesson(d, i);
        }
      });
    };
  }

  // ---------------- gramatika: 3 paralelní témata + Smíšená zkouška + křivka paměti ----------------
  function gram() {
    const O = root.GRAM_ORDER, n = O.filter(gDone).length;
    const doneTopics = O.filter(gDone);
    let h = `<p class="sub">Gramatika A1. Vždy máš otevřená 3 témata dopředu — když tě jedno nebaví, klidně skoč na vedlejší.</p>
      ${gauge(pct(n, O.length), "Hotovo", `${n} / ${O.length}`)}`;
    const mixList = doneTopics.length >= 2 ? doneTopics : O.slice(0, 3);
    h += `<button class="play" id="pcGramMix"><img class="ico" src="art/ico/shuffle.webp" alt=""> Smíšená zkouška (prokládání)<small>5 otázek napříč ${mixList.length} ${doneTopics.length >= 2 ? "hotovými" : "otevřenými"} tématy — trénuje rozlišování pravidel (~2 min)</small></button>`;
    h += `<ul class="rwords gtopics">`;
    O.forEach((t, i) => {
      const T = root.GRAM[t], d = gDone(t), op = gOpen(i);
      const st = d && root.MEM ? root.MEM.state("gram:" + t) : null;
      const badge = d
        ? (st === "fading" || st === "forgotten" ? '<span class="gfade">slábne</span>' : '<img class="ico" src="art/ico/check.webp" alt="">')
        : op ? "otevřené" : '<img class="ico" src="art/ico/lock.webp" alt="">';
      h += `<li data-t="${t}" class="${d ? "got" : op ? "" : "unk"}"><b>${i + 1}. ${esc(T.name)}</b><span>${badge}</span></li>`;
    });
    h += `</ul>`;
    const box = frame("GRAMATIKA", h);
    const gm = $("#pcGramMix"); if (gm) gm.onclick = () => mixedGram(mixList);
    box.querySelectorAll(".gtopics li").forEach((li, i) => li.onclick = () => {
      if (!gOpen(i)) { A.toast("Zvládni nejdřív některé z předchozích témat."); return; }
      topic(li.dataset.t);
    });
  }
  function mixedGram(topics) {
    const q = $("#quiz"), box = $("#quizBody"); q.hidden = false; box.scrollTop = 0;
    const qs = A.shuffle(topics.slice()).slice(0, 5).map((t) => {
      const T = root.GRAM[t];
      return { topic: t, T, q: A.shuffle(T.q.slice())[0] };
    });
    let i = 0, ok = 0;
    const ask = () => {
      if (i >= qs.length) {
        box.innerHTML = `<h2 class="ink">Smíšená zkouška</h2><p class="qscore">${ok} / ${qs.length}</p>
          <p class="qhow">${ok >= 4 ? "Výborně! Umíš sám poznat, které pravidlo zrovna použít." : "Prokládání je těžší, ale přesně takhle se pravidla přestanou plést."}</p>
          <button class="play" id="gmDone">Hotovo ▶</button>`;
        $("#gmDone").onclick = () => { q.hidden = true; gram(); };
        return;
      }
      const it = qs[i], [sent, right, wrong, cz] = it.q, full = (sent.includes("___") ? sent.replace("___", right) : right);
      box.innerHTML = `<h2 class="ink">Smíšená zkouška</h2><p class="sub">Rozliš pravidlo · ${i + 1} z ${qs.length}</p>
        <p class="gsent">${esc(sent).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cz)}</p><div class="qopts"></div>`;
      let lock = false;
      A.shuffle([right, ...wrong]).forEach((o) => {
        const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => {
          if (lock) return; lock = true;
          const good = o === right;
          b.classList.add(good ? "right" : "wrong");
          if (!good) [...box.querySelectorAll(".qopts button")].forEach((x) => { if (x.textContent === right) x.classList.add("right"); });
          if (root.MEM) root.MEM.review("gram:" + it.topic, good, Date.now(), { day: W().day });
          if (good) { ok++; A.beep(990, 90); A.gainXP(4); } else { A.softTick ? A.softTick() : A.beep(330, 65); }
          A.speak(full.charAt(0).toUpperCase() + full.slice(1));
          const note = document.createElement("div"); note.className = "rule small";
          note.innerHTML = `<b>${esc(it.T.name)}:</b> ${it.T.rule}`;
          box.appendChild(note);
          setTimeout(() => { i++; ask(); }, good ? 1050 : 2300);
        };
        box.querySelector(".qopts").appendChild(b);
      });
    };
    $("#quizClose").onclick = () => { q.hidden = true; };
    ask();
  }
  function topic(t) {
    const T = root.GRAM[t];
    const ex = T.q.slice(0, 4).map(([s, r, , cz]) => { const f = s.includes("___") ? s.replace("___", r) : r; return `<li data-s="${esc(f)}"><b>${A.renderEnglish(f.charAt(0).toUpperCase() + f.slice(1))}</b><span>${esc(cz)}</span></li>`; }).join("");
    const h = `<button class="scrap back" id="pcBack">◀ Gramatika</button><h3 class="ghead">${esc(T.name)}</h3><div class="rule">${T.rule}</div>
      <p class="sub small">Příklady (klepni a uslyšíš):</p><ul class="rwords gex">${ex}</ul>
      <button class="play" id="pcExam"><img class="ico" src="art/ico/pencil.webp" alt=""> ${gDone(t) ? "Zopakovat zkoušku" : "Zkouška"}<small>5 otázek (~2 min) · tahák (? Pravidlo) k dispozici</small></button>`;
    const box = frame("GRAMATIKA", h);
    $("#pcBack").onclick = gram;
    box.querySelectorAll(".gex li").forEach((li) => li.onclick = () => A.speak(li.dataset.s));
    $("#pcExam").onclick = () => A.openGram(t, "Počítač: gramatika", () => topic(t));
  }

  // ---------------- zprávy: Annina hlášení (+ Zlodějský pytel frází) ----------------
  function logOpen(l) {
    const c = l.need || {}, w = W();
    if (c.words && A.words.size < c.words) return false;
    if (c.visit && !(w.trips[c.visit] && w.trips[c.visit].looked && w.trips[c.visit].looked.length)) return false;
    if (c.flag && !(w.flags || {})[c.flag]) return false;
    if (c.dream && !(w.dreams || []).includes(c.dream)) return false;
    return true;
  }
  function needText(l) {
    const c = l.need || {}, parts = [];
    if (c.words && A.words.size < c.words) parts.push(`znát ${c.words} slov (teď ${A.words.size})`);
    if (c.visit && !logOpen({ need: { visit: c.visit } })) parts.push("dojít dál do pustiny");
    if (c.flag && !(W().flags || {})[c.flag]) parts.push(c.hint || "pokračovat v příběhu");
    if (c.dream && !(W().dreams || []).includes(c.dream)) parts.push(c.hint || "vidět další sen");
    return "Zašifrováno. Potřebuju " + parts.join(" a ") + ".";
  }
  function logs() {
    const read = W().logsRead || [];
    let h = `<p class="sub">Hlášení uložená v počítači. Část je zašifrovaná: odemknou se, až budu umět víc slov a dojdu dál.</p><ul class="rwords logs">`;
    root.LOGS.forEach((l) => {
      const op = logOpen(l);
      h += `<li data-l="${l.id}" class="${op ? (read.includes(l.id) ? "got" : "new") : "unk"}"><b>${esc(l.date)}</b><span>${op ? esc(l.title) + (read.includes(l.id) ? "" : " · nové") : '<img class="ico" src="art/ico/lock.webp" alt="">'}</span></li>`;
    });
    h += `</ul>`;
    const box = frame("ZPRÁVY", h);
    box.querySelectorAll(".logs li").forEach((li) => li.onclick = () => { const l = root.LOGS.find((x) => x.id === li.dataset.l); if (logOpen(l)) readLog(l); else A.toast(needText(l)); });
  }
  function readLog(l) {
    const w = W(); w.logsRead = w.logsRead || [];
    if (!w.logsRead.includes(l.id)) { w.logsRead.push(l.id); A.persist(); A.gainXP(15); }
    const draw = () => {
      const h = `<button class="scrap back" id="pcBack">◀ Zprávy</button><h3 class="ghead">${esc(l.date)}: ${esc(l.title)}</h3>
        <div class="lesson log">${l.text.map((s, k) => `<p data-k="${k}">${A.renderEnglish(s)} <button class="say" data-k="${k}" aria-label="Přečíst"><img class="ico" src="art/ico/sound.webp" alt=""></button><button class="pin-s" data-pin="${k}" title="Uložit větu do Zlodějského pytle">📌 +Pytel</button></p>`).join("")}</div>
        <p class="sub small">Světlé slovo klepnutím procvičíš. Ikona 📌 uloží oblíbenou větu do Zlodějského pytle.</p>${l.cz ? `<details class="czt"><summary>Překlad</summary><p>${esc(l.cz)}</p></details>` : ""}`;
      const box = frame("ZPRÁVA", h);
      $("#pcBack").onclick = logs;
      box.querySelectorAll(".log .say").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); A.speak(l.text[+b.dataset.k]); });
      box.querySelectorAll(".pin-s").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); A.stealPhrase && A.stealPhrase(l.text[+b.dataset.pin], "", `Anna (${l.date})`); });
      A.readable(box.querySelector(".log"), draw);
    };
    draw();
  }

  // ---------------- přehled: Azimut, Parťák (dublér) a 5-stanicová Prověrka A1 ----------------
  const EXAM_STATIONS = [
    { id: "words", name: "1. Slova", n: 10, min: "~2 min" },
    { id: "listen", name: "2. Poslech", n: 5, min: "~2 min" },
    { id: "gram", name: "3. Gramatika", n: 8, min: "~3 min" },
    { id: "read", name: "4. Čtení", n: 3, min: "~2 min" },
    { id: "type", name: "5. Psaní", n: 4, min: "~2 min" }
  ];
  function summary() {
    const k = knownTotal(), t = total(), O = root.GRAM_ORDER, g = O.filter(gDone).length, w = W();
    const nd = disks().filter(diskOpen).length;
    const ms = root.MEM ? root.MEM.summary(Object.keys(root.A1.words).filter(known)) : { active: 0, passive: k, tricky: 0 };
    const ep = w.examParts || {};
    const buddies = [
      ["rose", "Paní Rose", "laskavý Trenér B"],
      ["lena", "Doktorka Lena", "klid a dech"],
      ["robot", "Profesor B7", "svižné tempo"],
      ["", "Bez parťáka", "tichý režim"]
    ];
    let h = `<p class="sub">Přehled tvého A1 (Azimut). Rozlišujeme pasivní povědomost od slov, která aktivně napíšeš a použiješ.</p>
      ${gauge(pct(k, t), "Slova", `${k} / ${t}`)}${gauge(pct(g, O.length), "Gramatika", `${g} / ${O.length}`)}${gauge(pct(nd, disks().length), "Diskety", `${nd} / ${disks().length}`)}
      <div class="azimut-grid">
        <div><b>${ms.active}</b><span>Aktivní (používám)</span></div>
        <div><b>${ms.passive}</b><span>Pasivní (poznám)</span></div>
        <div><b>${ms.tricky}</b><span>Zrádná slova</span></div>
      </div>
      ${ms.tricky > 0 ? `<button class="ghost" id="pcTricky" style="width:100%;margin:8px 0 12px">🎯 Procvičit zrádná slova (${ms.tricky})</button>` : ""}
      <h3 class="ghead">Parťák k učení (aktivní dublér)</h3>
      <div class="buddy-pick">${buddies.map(([id, nm, desc]) => `<button type="button" class="bpick${(w.buddy || "") === id ? " on" : ""}" data-bud="${id}"><b>${esc(nm)}</b><small>${esc(desc)}</small></button>`).join("")}</div>
      <h3 class="ghead">Prověrka A1 po 5 stanicích</h3>
      <p class="sub small">${w.a1done ? "Hotovo! Sektor A1 mám za sebou." : "Nemusíš dělat všech 30 otázek najednou — projdi si 5 krátkých stanic postupně (každá se uloží), nebo zkus celou prověrku naráz."}</p>
      <div class="stations">${EXAM_STATIONS.map((s) => {
        const st = ep[s.id];
        const tag = st ? `${st.ok}/${st.n} ${st.ok / st.n >= 0.8 ? "✓" : ""}` : s.min;
        return `<button type="button" class="st-btn${st && st.ok / st.n >= 0.8 ? " ok" : ""}" data-st="${s.id}"><b>${esc(s.name)}</b><small>${esc(tag)}</small></button>`;
      }).join("")}</div>
      <button class="play" id="pcExamA1"><img class="ico" src="art/ico/pencil.webp" alt=""> Celá Prověrka nanečisto<small>všech 30 otázek najednou</small></button>`;
    const box = frame("PŘEHLED", h);
    const pt = $("#pcTricky");
    if (pt) pt.onclick = () => {
      const tr = root.MEM.tricky(Object.keys(root.A1.words).filter(known), 8).map((en) => ({ en, cz: A.words.get(en) || word(en)[0] }));
      A.openQuiz({ title: "Zrádná slova (Azimut)", pool: tr, n: tr.length, onEnd: () => summary() });
    };
    box.querySelectorAll("[data-bud]").forEach((b) => b.onclick = () => {
      w.buddy = b.dataset.bud; A.persist();
      A.toast(w.buddy ? `Parťák vybrán: ${b.querySelector("b").textContent}` : "Tichý režim bez parťáka.");
      summary();
    });
    box.querySelectorAll("[data-st]").forEach((b) => b.onclick = () => exam({ practice: true, station: b.dataset.st, onEnd: () => summary() }));
    $("#pcExamA1").onclick = () => exam({ practice: true, onEnd: () => summary() });
  }

  /* Prověrka A1: celá (30 otázek) nebo jedna z 5 ukládaných stanic. Projde se s 80 %. */
  function exam(opts) {
    opts = opts || {};
    const q = $("#quiz"), box = $("#quizBody"); q.hidden = false; box.scrollTop = 0;
    const all = Object.keys(root.A1.words), sh = A.shuffle;
    const stFilter = opts.station || null;
    const items = [];
    if (!stFilter || stFilter === "words") sh(all).slice(0, 10).forEach((en) => items.push({ s: "Slova", st: "words", t: Math.random() < .5 ? "en2cz" : "cz2en", en }));
    if (!stFilter || stFilter === "listen") {
      const listenable = all.filter((en) => root.AUDIO && root.AUDIO[A.audioKey(word(en)[2])]);
      sh(listenable.length > 20 ? listenable : all).slice(0, 5).forEach((en) => items.push({ s: "Poslech", st: "listen", t: "listen", en }));
    }
    if (!stFilter || stFilter === "gram") sh(root.GRAM_ORDER).slice(0, 8).forEach((t) => items.push({ s: "Gramatika", st: "gram", t: "gram", q: sh(root.GRAM[t].q)[0] }));
    if (!stFilter || stFilter === "read") sh(root.READING || []).slice(0, 3).forEach((r) => items.push({ s: "Čtení", st: "read", t: "read", r }));
    if (!stFilter || stFilter === "type") sh(root.GRAM_ORDER).slice(0, 4).forEach((t) => items.push({ s: "Psaní", st: "type", t: "type", q: sh(root.GRAM[t].type)[0] }));
    let i = 0; const score = {};
    const head = (it) => `<h2 class="ink">Prověrka A1${stFilter ? " · " + it.s : opts.practice ? " · nanečisto" : ""}</h2><p class="sub">${it.s} · ${i + 1} z ${items.length}</p>`;
    const done = (it, good, say) => {
      const s = score[it.s] || (score[it.s] = [0, 0]); s[1]++; if (good) s[0]++;
      if (good) { A.beep(990, 90); A.gainXP(2); } else { A.softTick ? A.softTick() : A.beep(330, 65); }
      if (say) A.speak(say);
      setTimeout(() => { i++; ask(); }, good ? 800 : 1850);
    };
    function opts3(right, pool) { return sh([right, ...sh(pool.filter((x) => x !== right)).slice(0, 2)]); }
    function choice(it, prompt, right, options, say) {
      box.innerHTML = head(it) + prompt + `<div class="qopts"></div>`;
      const wrap = box.querySelector(".qopts"); let lock = false;
      options.forEach((o) => {
        const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => {
          if (lock) return; lock = true;
          const g = o === right; b.classList.add(g ? "right" : "wrong");
          if (!g) [...wrap.children].forEach((x) => { if (x.textContent === right) x.classList.add("right"); });
          done(it, g, say);
        };
        wrap.appendChild(b);
      });
    }
    function ask() {
      if (i >= items.length) return finish();
      const it = items[i];
      if (it.t === "en2cz") { const [cz] = word(it.en); A.speak(it.en); return choice(it, `<p class="qword">${esc(it.en)}</p><p class="qhow">Co to znamená?</p>`, cz, opts3(cz, all.map((e) => word(e)[0]))); }
      if (it.t === "cz2en") { const [cz] = word(it.en); return choice(it, `<p class="qword cz">${esc(cz)}</p><p class="qhow">Jak se to řekne anglicky?</p>`, it.en, opts3(it.en, all), it.en); }
      if (it.t === "listen") {
        const ex = word(it.en)[2], exCz = word(it.en)[3];
        const prompt = A.soundOn()
          ? `<div class="qlisten-row"><button class="qlisten" id="qAgain"><img class="ico" src="art/ico/headphones.webp" alt=""></button><button class="ghost qslow" id="qSlow">🐢 Pomalu</button></div><p class="qhow">Co slyšíš? Klepni a pustí se znovu.</p>`
          : `<p class="gsent">${esc(ex)}</p><p class="qhow">Zvuk je vypnutý: přečti si to. Co to znamená?</p>`;
        const others = sh(all.filter((e) => e !== it.en)).slice(0, 2).map((e) => word(e)[3]);
        choice(it, prompt, exCz, sh([exCz, ...others]));
        const ag = $("#qAgain"); if (ag) ag.onclick = () => A.speak(ex);
        const sl = $("#qSlow"); if (sl) sl.onclick = () => A.speak(ex, 0.75);
        A.speak(ex); return;
      }
      if (it.t === "gram") {
        const [s, r, wr, cz] = it.q, full = s.includes("___") ? s.replace("___", r) : r;
        return choice(it, `<p class="gsent">${esc(s).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cz)}</p>`, r, sh([r, ...wr]), full.charAt(0).toUpperCase() + full.slice(1));
      }
      if (it.t === "read") {
        const r = it.r;
        return choice(it, `<div class="lesson rtext">${esc(r.text)}</div><p class="qhow"><b>${esc(r.q)}</b></p>`, r.a, sh([r.a, ...r.wrong]));
      }
      const [s, right] = it.q, base = s.match(/\(([^)]+)\)/), clean = s.replace(/\s*\([^)]*\)/, "");
      box.innerHTML = head(it) + `<p class="qhow">Napiš chybějící slovo${base ? ` (<b>${esc(base[1])}</b>)` : ""}:</p><p class="gsent">${esc(clean).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p>
        <input id="gIn" class="gin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="anglicky…"><button class="play" id="gChk">Zkontrolovat</button>`;
      const inp = $("#gIn"); setTimeout(() => inp.focus(), 100);
      const chk = () => {
        if ($("#gChk").disabled) return;
        const v = inp.value.trim().toLowerCase().replace(/[’]/g, "'"), g = v === right.toLowerCase(), full = clean.replace("___", right);
        box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>${g ? "" : `<br><small>tvůj návrh: ${esc(v || "…")}</small>`}`;
        $("#gChk").disabled = true; inp.disabled = true; done(it, g, full.charAt(0).toUpperCase() + full.slice(1));
      };
      $("#gChk").onclick = chk; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") chk(); });
    }
    function finish() {
      const ok = Object.values(score).reduce((a, s) => a + s[0], 0), p = pct(ok, items.length), pass = p >= 80;
      const ep = W().examParts || (W().examParts = {});
      if (stFilter) {
        ep[stFilter] = { ok, n: items.length };
        A.persist();
      } else {
        Object.entries(score).forEach(([label, [a, b]]) => {
          const stObj = EXAM_STATIONS.find((x) => x.name.endsWith(label));
          if (stObj) ep[stObj.id] = { ok: a, n: b };
        });
        A.persist();
      }
      const allStationsPass = EXAM_STATIONS.every((s) => ep[s.id] && ep[s.id].ok / ep[s.id].n >= 0.8);
      box.innerHTML = `<h2 class="ink">Prověrka A1${stFilter ? " · stanice" : ""}</h2><p class="qscore">${p} %</p>
        <p class="qhow">${pass ? (stFilter ? "Stanice splněna a uložena!" : opts.practice ? "Nanečisto: prošel bych. Jsem připravený na věž." : "Prošel jsem. Umím A1.") : "Skvělý trénink — tady přesně vidíš, co doprocvičit:"}</p>
        <ul class="rwords">${Object.entries(score).map(([s, [a, b]]) => `<li><b>${esc(s)}</b><span>${a} / ${b}</span></li>`).join("")}</ul>
        ${stFilter && allStationsPass ? `<p class="sub">🎉 Všech 5 stanic máš splněných nad 80 % — můžeš na Rádiovou věž!</p>` : ""}
        <button class="play" id="exDone">Hotovo ▶</button>`;
      $("#exDone").onclick = () => { q.hidden = true; opts.onEnd && opts.onEnd(stFilter ? allStationsPass : pass, p); };
    }
    $("#quizClose").onclick = () => { q.hidden = true; opts.onEnd && opts.onEnd(false, 0); };
    ask();
  }

  function news() {
    if (!root.LOGS) return false;
    return root.LOGS.some((l) => logOpen(l) && !(W().logsRead || []).includes(l.id));
  }
  root.PC = { init(api) { A = api; }, open(t) { if (t) tab = t; show(); }, exam, news, logOpen, diskOpen };
})(window);
