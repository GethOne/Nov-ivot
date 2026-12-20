/* Rychlý Scrabble boj: z osmi písmen skládáš anglická slova, než vyprší čas.
   Čím delší slovo, tím větší zásah. Slova z deníku (known) se počítají dvojnásobně.
   SCRABBLE.start(el, { words, known, secs, hearts, foeHp, onEnd }) -> { state, stop }
   Konec: { outcome: "win"|"dead"|"flee", hearts, found:[{en,cs,dmg}] } */
(function (root) {
  "use strict";
  const L = root.LANG, esc = L.esc;
  const COMMON = ("a an am is are be do go no so to up we he me it in on at by or if as my us the and you for not but can her his she was had has " +
    "are one our out day get him how now old see two way who boy did its let put say too use yes yet ask bad big car cry dad eat end eye far few " +
    "fun got hot kid law lay leg lie low man map may mom new off own pay run sad sit six sun ten try war why win add age air all any arm art bed " +
    "bit box buy cat cut dog dry ear egg fit fly for gun hit job key lip log mix net oil pen pet pot red rub sea set shy sky son tea tie top toy " +
    "tree talk walk calm kind safe fear hope love life help need want feel mind home time good well name tell nice rest hand hear face fine").split(/\s+/);
  const SIZE = 8;
  const VOW = "aeiou", CON = "bcdfghjklmnprstvwy";

  function start(el, cfg) {
    const known = new Set((cfg.known || []).map((x) => String(x).toLowerCase()));
    const lex = new Map();
    (cfg.words || []).forEach((w) => { const c = L.coreEn(w).toLowerCase(); if (/^[a-z]{2,8}$/.test(c) && w.cs && !lex.has(c)) lex.set(c, w); });
    const com = new Set(COMMON);
    const targets = [...lex.keys()].filter((k) => k.length >= 4 && k.length <= 7);
    if (targets.length < 3) { el.innerHTML = '<p class="soft">Na tuto hru je zatím málo slov.</p>'; return null; }
    const S = { hearts: cfg.hearts || 4, max: cfg.hearts || 4, hp: cfg.foeHp || 12, maxHp: cfg.foeHp || 12, rack: [], cur: [], found: [], round: 0, left: 0, secs: cfg.secs || 30, done: false, dealt: 0, tick: 0 };
    const $ = (s) => el.querySelector(s);
    const dmgOf = (n) => (n <= 2 ? 1 : n === 3 ? 1 : n === 4 ? 2 : n === 5 ? 3 : 4);
    const canForm = (word, rack) => { const c = {}; rack.forEach((t) => (c[t] = (c[t] || 0) + 1)); return [...word].every((ch) => c[ch]-- > 0); };

    function deal() {
      const pool = targets.filter((t) => known.has(t)).concat(targets);
      const t = L.pick(pool);
      const r = [...t];
      while (r.length < SIZE) r.push(L.pick([...(r.filter((x) => VOW.includes(x)).length < 3 ? VOW + VOW : ""), ...CON]));
      S.rack = L.shuffle(r); S.cur = []; S.round++; S.dealt = 0; S.left = S.secs; S.roundFound = 0;
    }
    function paint() {
      const word = S.cur.map((i) => S.rack[i]).join("");
      el.querySelector(".sc-foe").innerHTML = `<span class="b-icon">🌀</span><span><b>Zmatek</b><br><span class="b-hp">${"♥".repeat(Math.max(0, S.hp))}${"♡".repeat(Math.max(0, S.maxHp - S.hp))}</span></span>`;
      el.querySelector(".sc-me").innerHTML = `<span>${"❤️".repeat(Math.max(0, S.hearts))}${"🖤".repeat(Math.max(0, S.max - S.hearts))}</span>`;
      $("#scWord").textContent = word.toUpperCase() || "…";
      $("#scTiles").innerHTML = S.rack.map((ch, i) => `<button class="sc-tile ${S.cur.includes(i) ? "used" : ""}" data-i="${i}" ${S.cur.includes(i) ? "disabled" : ""}>${ch.toUpperCase()}</button>`).join("");
      $("#scTiles").querySelectorAll(".sc-tile").forEach((b) => (b.onclick = () => { S.cur.push(+b.dataset.i); paint(); }));
      $("#scFound").innerHTML = S.found.filter((f) => f.round === S.round).map((f) => `<span class="sc-f">${esc(f.en)} <small>${esc(f.cs || "")}</small> · −${f.dmg}</span>`).join("");
      $("#scBar").style.width = (S.left / S.secs) * 100 + "%";
    }
    function msg(t, ok) { const m = $("#scMsg"); m.textContent = t; m.className = "sc-msg " + (ok ? "ok" : "no"); }
    function submit() {
      if (S.done) return;
      const w = S.cur.map((i) => S.rack[i]).join("");
      if (w.length < 2) return;
      if (S.found.some((f) => f.en === w && f.round === S.round)) { S.cur = []; paint(); return msg("Tohle už jsi měl.", false); }
      const lw = lex.get(w), ok = lw || com.has(w);
      if (!ok) { L.buzz("bad"); S.cur = []; paint(); return msg("Takové slovo neznám. Zkus jiné.", false); }
      let dmg = dmgOf(w.length);
      if (lw && known.has(w)) dmg *= 2;
      S.hp -= dmg; S.dealt += dmg; S.roundFound++;
      S.found.push({ en: w, cs: lw ? lw.cs : "", dmg, round: S.round });
      L.buzz("ok"); L.speak(w); S.cur = [];
      msg(`${w.toUpperCase()}${lw ? " = " + lw.cs : ""} · zásah −${dmg}${lw && known.has(w) ? " (slovo z deníku ×2)" : ""}`, true);
      if (S.hp <= 0) return finish("win");
      paint();
    }
    function endRound() {
      if (S.roundFound === 0) { S.hearts--; L.buzz("bad"); msg("Nic jsi nenašel. Zmatek útočí.", false); }
      if (S.hearts <= 0) return finish("dead");
      deal(); paint(); if (!$("#scMsg").textContent) msg("Nová písmena.", true);
    }
    function finish(outcome) {
      S.done = true; clearInterval(S.tick);
      const res = { outcome, hearts: S.hearts, found: S.found.map(({ en, cs, dmg }) => ({ en, cs, dmg })) };
      root.__scrabbleResult = res;
      const text = outcome === "win" ? "Zmatek se rozplynul." : outcome === "dead" ? "Došly ti síly. Zkus to znovu." : "Utekl jsi.";
      el.innerHTML = `<div class="qcard"><div class="word">${outcome === "win" ? "🎉" : "💭"} ${text}</div>
        <p class="soft">Nalezená slova (${res.found.length}): ${res.found.map((f) => esc(f.en)).join(", ") || "žádná"}</p>
        <button class="primary" id="scDone">Pokračovat</button></div>`;
      $("#scDone").onclick = () => cfg.onEnd && cfg.onEnd(res);
    }

    el.innerHTML = `<div class="battle sc"><div class="b-top"><div class="b-foe sc-foe"></div><div class="b-me sc-me"></div></div>
      <div class="b-timer"><div id="scBar"></div></div>
      <div class="qcard"><div class="hint">Skládej anglická slova z písmen. Delší slovo = větší zásah.</div><div id="scWord" class="sc-word">…</div></div>
      <div id="scTiles" class="sc-tiles"></div>
      <div class="sk-bar"><button class="ghost small" id="scUndo">⌫</button><button class="ghost small" id="scMix">🔀 Zamíchat</button><button class="primary" id="scGo">⚔️ Zaútočit</button><button class="ghost small" id="scFlee">Utéct</button></div>
      <div id="scMsg" class="sc-msg"></div><div id="scFound" class="sc-found"></div></div>`;
    $("#scUndo").onclick = () => { S.cur.pop(); paint(); };
    $("#scMix").onclick = () => { const ch = S.cur.map((i) => S.rack[i]); S.rack = L.shuffle(S.rack); S.cur = []; paint(); };
    $("#scGo").onclick = submit;
    $("#scFlee").onclick = () => finish("flee");
    deal(); paint();
    S.tick = setInterval(() => { if (S.done) return; S.left -= 0.25; $("#scBar").style.width = Math.max(0, S.left / S.secs) * 100 + "%"; if (S.left <= 0) endRound(); }, 250);
    return { state: S, stop: () => { S.done = true; clearInterval(S.tick); } };
  }
  root.SCRABBLE = { start };
})(typeof window !== "undefined" ? window : globalThis);
