/* Počítač v trezoru (v archivu): kurz A1 po disketách, gramatika, Annina hlášení (příběh), přehled a Prověrka A1.
   Kreslí se do stránky místnosti (#roomPage) se třídou "pc". Hra (game.js) volá PC.init(api) a PC.open(tab).
   Data: a1.js (slova a diskety), gram.js + gram2.js (gramatika, GRAM_ORDER), story.js (LOGS, READING). */
(function (root) {
  "use strict";
  let A = null;                       // rozhraní hry (game.js)
  const LES = 8;                      // slov v jedné lekci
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
  const gOpen = (i) => { const O = root.GRAM_ORDER; return i < 3 || gDone(O[i - 1]) || gDone(O[i]); };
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

  // ---------------- kurz: diskety -> lekce -> slova ----------------
  function kurz() {
    const k = knownTotal(), t = total();
    let h = `<p class="sub">Kurz angličtiny A1 z roku 2030. Každá disketa je jedno téma. Tři jsou v počítači, další najdu v pustině.</p>
      ${gauge(pct(k, t), "A1", `${k} / ${t}`)}
      <button class="play" id="pcWeak"><img class="ico" src="art/ico/pencil.webp" alt=""> Opakovat slábnoucí slova<small>10 nejslabších slov, která znám</small></button>
      <div class="disks">`;
    disks().forEach((d, i) => {
      const op = diskOpen(d), kn = d.words.filter(known).length;
      h += `<button class="disk${op ? "" : " locked"}" data-d="${d.id}"><img src="art/ico/disk${i % 4}.webp" alt=""><b>${esc(op ? d.name : "???")}</b>
        <small>${op ? `${kn} / ${d.words.length}` : esc(d.where)}</small>${op ? `<span class="gbar"><i class="${kn === d.words.length ? "hi" : kn ? "mid" : "low"}" style="width:${pct(kn, d.words.length)}%"></i></span>` : ""}</button>`;
    });
    h += `</div>`;
    const box = frame("KURZ A1", h);
    box.querySelectorAll(".disk").forEach((b) => b.onclick = () => { const d = disks().find((x) => x.id === b.dataset.d); if (diskOpen(d)) disk(d); else { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 350); A.toast("Tuhle disketu ještě nemám. " + d.where); } });
    $("#pcWeak").onclick = () => {
      const pool = Object.keys(root.A1.words).filter(known).map((en) => ({ en, cz: A.words.get(en) || word(en)[0] }));
      if (pool.length < 4) return A.toast("Zatím znám málo slov.");
      A.openQuiz({ title: "Slábnoucí slova", pool, n: 10, onEnd: () => kurz() });
    };
  }
  function disk(d) {
    const L = lessons(d), done = W().lessons || {};
    let h = `<button class="scrap back" id="pcBack">◀ Diskety</button><h3 class="ghead">${esc(d.name)}</h3><p class="sub small">Lekce po ${LES} slovech. Lekce je hotová, když ji procvičím aspoň na 6 z 8.</p><ul class="rwords lessons">`;
    L.forEach((ws, i) => { const kn = ws.filter(known).length, ok = done[d.id + ":" + i];
      h += `<li data-l="${i}" class="${ok ? "got" : ""}"><b>Lekce ${i + 1}${ok ? ' <img class="ico" src="art/ico/check.webp" alt="">' : ""}</b><span>${esc(ws.slice(0, 3).join(", "))}… · ${kn}/${ws.length}</span></li>`; });
    h += `</ul>`;
    const box = frame("DISKETA: " + d.name.toUpperCase(), h);
    $("#pcBack").onclick = kurz;
    box.querySelectorAll(".lessons li").forEach((li) => li.onclick = () => lesson(d, +li.dataset.l));
  }
  function lesson(d, i) {
    const ws = lessons(d)[i];
    let h = `<button class="scrap back" id="pcBack">◀ ${esc(d.name)}</button><h3 class="ghead">Lekce ${i + 1}</h3><p class="sub small">Klepni na kartu: uslyšíš slovo a naučíš se ho. Reproduktor přečte větu.</p><div class="wcards">`;
    ws.forEach((en) => { const [cz, , ex, exCz] = word(en), k = known(en);
      h += `<div class="wcard${k ? " got" : ""}" data-en="${esc(en)}"><b>${esc(en)}</b><i>${k ? esc(cz) : "klepni a nauč se"}</i>
        <p>${k ? A.renderEnglish(ex) : esc(ex)}<small>${k ? esc(exCz) : ""}</small></p><button class="say" data-s="${esc(ex)}" aria-label="Přečíst"><img class="ico" src="art/ico/sound.webp" alt=""></button></div>`; });
    h += `</div>`;
    const kn = ws.filter(known).length;
    h += kn >= 4 ? `<button class="play" id="pcPractice"><img class="ico" src="art/ico/pencil.webp" alt=""> Procvičit lekci<small>${kn} slov</small></button>` : `<p class="sub small">Procvičit půjde, až budu znát aspoň 4 slova z lekce.</p>`;
    const box = frame("LEKCE " + (i + 1), h);
    $("#pcBack").onclick = () => disk(d);
    box.querySelectorAll(".wcard").forEach((c) => c.onclick = (ev) => {
      if (ev.target.closest(".say")) return;
      const en = c.dataset.en; A.speak(en);
      if (!known(en)) { A.addWord(en, word(en)[0]); lesson(d, i); }
    });
    box.querySelectorAll(".say").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); A.speak(b.dataset.s); });
    const p = $("#pcPractice");
    if (p) p.onclick = () => A.openQuiz({ title: `${d.name} · lekce ${i + 1}`, pool: ws.filter(known).map((en) => ({ en, cz: word(en)[0] })), n: LES, onEnd: (ok, n) => {
      const key = d.id + ":" + i, L = W().lessons || (W().lessons = {});
      if (n >= 6 && ok >= Math.min(6, n - 1) && !L[key]) { L[key] = 1; A.persist(); A.gainXP(10); A.toast(`Lekce ${i + 1} hotová.`); }
      lesson(d, i);
    } });
  }

  // ---------------- gramatika ----------------
  function gram() {
    const O = root.GRAM_ORDER, n = O.filter(gDone).length;
    let h = `<p class="sub">Gramatika A1 v pořadí, jak jde po sobě. Další téma se otevře, když zvládnu zkoušku z předchozího.</p>${gauge(pct(n, O.length), "Hotovo", `${n} / ${O.length}`)}<ul class="rwords gtopics">`;
    O.forEach((t, i) => { const T = root.GRAM[t], d = gDone(t), op = gOpen(i);
      h += `<li data-t="${t}" class="${d ? "got" : op ? "" : "unk"}"><b>${i + 1}. ${esc(T.name)}</b><span>${d ? '<img class="ico" src="art/ico/check.webp" alt="">' : op ? "otevřené" : '<img class="ico" src="art/ico/lock.webp" alt="">'}</span></li>`; });
    h += `</ul>`;
    const box = frame("GRAMATIKA", h);
    box.querySelectorAll(".gtopics li").forEach((li, i) => li.onclick = () => { if (!gOpen(i)) { A.toast("Nejdřív zvládni předchozí téma."); return; } topic(li.dataset.t); });
  }
  function topic(t) {
    const T = root.GRAM[t];
    const ex = T.q.slice(0, 4).map(([s, r, , cz]) => { const f = s.includes("___") ? s.replace("___", r) : r; return `<li data-s="${esc(f)}"><b>${A.renderEnglish(f.charAt(0).toUpperCase() + f.slice(1))}</b><span>${esc(cz)}</span></li>`; }).join("");
    const h = `<button class="scrap back" id="pcBack">◀ Gramatika</button><h3 class="ghead">${esc(T.name)}</h3><div class="rule">${T.rule}</div>
      <p class="sub small">Příklady (klepni a uslyšíš):</p><ul class="rwords gex">${ex}</ul>
      <button class="play" id="pcExam"><img class="ico" src="art/ico/pencil.webp" alt=""> ${gDone(t) ? "Zopakovat zkoušku" : "Zkouška"}<small>5 otázek, projdu se 4 správnými</small></button>`;
    const box = frame("GRAMATIKA", h);
    $("#pcBack").onclick = gram;
    box.querySelectorAll(".gex li").forEach((li) => li.onclick = () => A.speak(li.dataset.s));
    $("#pcExam").onclick = () => A.openGram(t, "Počítač: gramatika", () => topic(t));
  }

  // ---------------- zprávy: Annina hlášení ----------------
  function logOpen(l) {
    const c = l.need || {}, w = W();
    if (c.words && A.words.size < c.words) return false;
    if (c.visit && !(w.trips[c.visit] && w.trips[c.visit].looked && w.trips[c.visit].looked.length)) return false;
    if (c.flag && !(w.flags || {})[c.flag]) return false;
    return true;
  }
  function needText(l) {
    const c = l.need || {}, parts = [];
    if (c.words && A.words.size < c.words) parts.push(`znát ${c.words} slov (teď ${A.words.size})`);
    if (c.visit && !logOpen({ need: { visit: c.visit } })) parts.push("dojít dál do pustiny");
    if (c.flag && !(W().flags || {})[c.flag]) parts.push(c.hint || "pokračovat v příběhu");
    return "Zašifrováno. Potřebuju " + parts.join(" a ") + ".";
  }
  function logs() {
    const read = W().logsRead || [];
    let h = `<p class="sub">Hlášení uložená v počítači. Část je zašifrovaná: odemknou se, až budu umět víc slov a dojdu dál.</p><ul class="rwords logs">`;
    root.LOGS.forEach((l) => { const op = logOpen(l);
      h += `<li data-l="${l.id}" class="${op ? (read.includes(l.id) ? "got" : "new") : "unk"}"><b>${esc(l.date)}</b><span>${op ? esc(l.title) + (read.includes(l.id) ? "" : " · nové") : '<img class="ico" src="art/ico/lock.webp" alt="">'}</span></li>`; });
    h += `</ul>`;
    const box = frame("ZPRÁVY", h);
    box.querySelectorAll(".logs li").forEach((li) => li.onclick = () => { const l = root.LOGS.find((x) => x.id === li.dataset.l); if (logOpen(l)) readLog(l); else A.toast(needText(l)); });
  }
  function readLog(l) {
    const w = W(); w.logsRead = w.logsRead || [];
    if (!w.logsRead.includes(l.id)) { w.logsRead.push(l.id); A.persist(); A.gainXP(15); }
    const draw = () => {
      const h = `<button class="scrap back" id="pcBack">◀ Zprávy</button><h3 class="ghead">${esc(l.date)}: ${esc(l.title)}</h3>
        <div class="lesson log">${l.text.map((s, k) => `<p data-k="${k}">${A.renderEnglish(s)} <button class="say" data-k="${k}"><img class="ico" src="art/ico/sound.webp" alt=""></button></p>`).join("")}</div>
        <p class="sub small">Světlé slovo klepnutím přeložím a uložím. Reproduktor přečte větu.</p>${l.cz ? `<details class="czt"><summary>Překlad</summary><p>${esc(l.cz)}</p></details>` : ""}`;
      const box = frame("ZPRÁVA", h);
      $("#pcBack").onclick = logs;
      box.querySelectorAll(".log .say").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); A.speak(l.text[+b.dataset.k]); });
      A.readable(box.querySelector(".log"), draw);
    };
    draw();
  }

  // ---------------- přehled a Prověrka A1 ----------------
  function summary() {
    const k = knownTotal(), t = total(), O = root.GRAM_ORDER, g = O.filter(gDone).length, w = W();
    const nd = disks().filter(diskOpen).length;
    let h = `<p class="sub">Kolik z angličtiny A1 už umím. Sektor A1 skončí na rádiové věži: finální boss a po něm Prověrka A1 ze všeho.</p>
      ${gauge(pct(k, t), "Slova", `${k} / ${t}`)}${gauge(pct(g, O.length), "Gramatika", `${g} / ${O.length}`)}${gauge(pct(nd, disks().length), "Diskety", `${nd} / ${disks().length}`)}
      <ul class="rwords">${disks().map((d) => { const kn = d.words.filter(known).length; return `<li class="${diskOpen(d) ? "" : "unk"}"><b>${esc(diskOpen(d) ? d.name : "???")}</b><span>${diskOpen(d) ? kn + " / " + d.words.length : "disketa chybí"}</span></li>`; }).join("")}</ul>
      <h3 class="ghead">Prověrka A1</h3>
      <p class="sub small">${w.a1done ? "Hotovo! Sektor A1 mám za sebou." : "Ostrá prověrka čeká na rádiové věži. Tady si ji můžu zkusit nanečisto: 30 otázek ze slov, poslechu, gramatiky, čtení a psaní. Projde se s 80 %."}</p>
      <button class="play" id="pcExamA1"><img class="ico" src="art/ico/pencil.webp" alt=""> Prověrka nanečisto<small>z celého A1, i ze slov, která ještě neznám</small></button>`;
    frame("PŘEHLED", h);
    $("#pcExamA1").onclick = () => exam({ practice: true, onEnd: () => summary() });
  }

  /* Prověrka A1: slova (10), poslech (5), gramatika (8), čtení (3), psaní (4). Projde se s 80 %. */
  function exam(opts) {
    const q = $("#quiz"), box = $("#quizBody"); q.hidden = false; box.scrollTop = 0;
    const all = Object.keys(root.A1.words), sh = A.shuffle;
    const items = [];
    sh(all).slice(0, 10).forEach((en) => items.push({ s: "Slova", t: Math.random() < .5 ? "en2cz" : "cz2en", en }));
    const listenable = all.filter((en) => root.AUDIO && root.AUDIO[A.audioKey(word(en)[2])]);
    sh(listenable.length > 20 ? listenable : all).slice(0, 5).forEach((en) => items.push({ s: "Poslech", t: "listen", en }));
    const O = root.GRAM_ORDER; sh(O).slice(0, 8).forEach((t) => items.push({ s: "Gramatika", t: "gram", q: sh(root.GRAM[t].q)[0] }));
    sh(root.READING || []).slice(0, 3).forEach((r) => items.push({ s: "Čtení", t: "read", r }));
    sh(O).slice(0, 4).forEach((t) => items.push({ s: "Psaní", t: "type", q: sh(root.GRAM[t].type)[0] }));
    let i = 0; const score = {};
    const head = (it) => `<h2 class="ink">Prověrka A1${opts.practice ? " · nanečisto" : ""}</h2><p class="sub">${it.s} · ${i + 1} z ${items.length}</p>`;
    const done = (it, good, say) => { const s = score[it.s] || (score[it.s] = [0, 0]); s[1]++; if (good) s[0]++; A.beep(good ? 990 : 180, good ? 90 : 160); if (say) A.speak(say); setTimeout(() => { i++; ask(); }, good ? 800 : 1900); };
    function opts3(right, pool) { return sh([right, ...sh(pool.filter((x) => x !== right)).slice(0, 2)]); }
    function choice(it, prompt, right, options, say) {
      box.innerHTML = head(it) + prompt + `<div class="qopts"></div>`;
      const wrap = box.querySelector(".qopts"); let lock = false;
      options.forEach((o) => { const b = document.createElement("button"); b.className = "scrap"; b.textContent = o;
        b.onclick = () => { if (lock) return; lock = true; const g = o === right; b.classList.add(g ? "right" : "wrong"); if (!g) [...wrap.children].forEach((x) => { if (x.textContent === right) x.classList.add("right"); }); done(it, g, say); };
        wrap.appendChild(b); });
    }
    function ask() {
      if (i >= items.length) return finish();
      const it = items[i];
      if (it.t === "en2cz") { const [cz] = word(it.en); A.speak(it.en); return choice(it, `<p class="qword">${esc(it.en)}</p><p class="qhow">Co to znamená?</p>`, cz, opts3(cz, all.map((e) => word(e)[0]))); }
      if (it.t === "cz2en") { const [cz] = word(it.en); return choice(it, `<p class="qword cz">${esc(cz)}</p><p class="qhow">Jak se to řekne anglicky?</p>`, it.en, opts3(it.en, all), it.en); }
      if (it.t === "listen") {
        const ex = word(it.en)[2], exCz = word(it.en)[3];
        const prompt = A.soundOn() ? `<button class="qlisten" id="qAgain"><img class="ico" src="art/ico/headphones.webp" alt=""></button><p class="qhow">Co slyšíš? Klepni a pustí se znovu.</p>` : `<p class="gsent">${esc(ex)}</p><p class="qhow">Zvuk je vypnutý: přečti si to. Co to znamená?</p>`;
        const others = sh(all.filter((e) => e !== it.en)).slice(0, 2).map((e) => word(e)[3]);
        choice(it, prompt, exCz, sh([exCz, ...others]));
        const ag = $("#qAgain"); if (ag) ag.onclick = () => A.speak(ex);
        A.speak(ex); return;
      }
      if (it.t === "gram") { const [s, r, wr, cz] = it.q, full = s.includes("___") ? s.replace("___", r) : r;
        return choice(it, `<p class="gsent">${esc(s).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p><p class="qhow">${esc(cz)}</p>`, r, sh([r, ...wr]), full.charAt(0).toUpperCase() + full.slice(1)); }
      if (it.t === "read") { const r = it.r;
        return choice(it, `<div class="lesson rtext">${esc(r.text)}</div><p class="qhow"><b>${esc(r.q)}</b></p>`, r.a, sh([r.a, ...r.wrong])); }
      // psaní
      const [s, right] = it.q, base = s.match(/\(([^)]+)\)/), clean = s.replace(/\s*\([^)]*\)/, "");
      box.innerHTML = head(it) + `<p class="qhow">Napiš chybějící slovo${base ? ` (<b>${esc(base[1])}</b>)` : ""}:</p><p class="gsent">${esc(clean).replace("___", "<u>&nbsp;?&nbsp;</u>")}</p>
        <input id="gIn" class="gin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="anglicky…"><button class="play" id="gChk">Zkontrolovat</button>`;
      const inp = $("#gIn"); setTimeout(() => inp.focus(), 100);
      const chk = () => { if ($("#gChk").disabled) return; const v = inp.value.trim().toLowerCase().replace(/[’]/g, "'"), g = v === right.toLowerCase(), full = clean.replace("___", right);
        box.querySelector(".gsent").innerHTML = `<span class="${g ? "okt" : "badt"}">${esc(full)}</span>${g ? "" : `<br><small>napsal jsem: ${esc(v || "…")}</small>`}`; $("#gChk").disabled = true; inp.disabled = true; done(it, g, full.charAt(0).toUpperCase() + full.slice(1)); };
      $("#gChk").onclick = chk; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") chk(); });
    }
    function finish() {
      const ok = Object.values(score).reduce((a, s) => a + s[0], 0), p = pct(ok, items.length), pass = p >= 80;
      box.innerHTML = `<h2 class="ink">Prověrka A1</h2><p class="qscore">${p} %</p><p class="qhow">${pass ? (opts.practice ? "Nanečisto: prošel bych. Jsem připravený na věž." : "Prošel jsem. Umím A1.") : "Ještě ne. Tady je, kde mi to ujíždí:"}</p>
        <ul class="rwords">${Object.entries(score).map(([s, [a, b]]) => `<li><b>${esc(s)}</b><span>${a} / ${b}</span></li>`).join("")}</ul>
        <p class="sub small">${pass ? "" : "Slova: kurz na počítači (diskety). Gramatika: témata v počítači. Poslech: zapni zvuk a poslouchej věty v lekcích. Čtení: Anniny zprávy. Psaní: zkoušky z gramatiky."}</p>
        <button class="play" id="exDone">Hotovo</button>`;
      $("#exDone").onclick = () => { q.hidden = true; opts.onEnd && opts.onEnd(pass, p); };
    }
    $("#quizClose").onclick = () => { q.hidden = true; opts.onEnd && opts.onEnd(false, 0); };
    ask();
  }

  // nové diskety a hlášení: jestli je na počítači něco nového (značka v trezoru)
  function news() {
    if (!root.LOGS) return false;
    return root.LOGS.some((l) => logOpen(l) && !(W().logsRead || []).includes(l.id));
  }
  root.PC = { init(api) { A = api; }, open(t) { if (t) tab = t; show(); }, exam, news, logOpen, diskOpen };
})(window);
