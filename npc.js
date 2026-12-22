/* Rozhovory s lidmi v pustině. NPC.talk(id, ctx). Data postav jsou v npcs.js (NPCS).
   Uzel: { say, cz, opts: [...], do: [...akce při vstupu] }. Volba: { t, cz, go, att, need, do, bad }.
   bad = špatná angličtina nebo nesmysl: postava nerozumí (bad je její odpověď), volba zmizí.
   need: "flag", "!flag", { item }, { money }, { att } (nálada aspoň). Akce: ["flag", f], ["att", n], ["xp", n], ["give", item],
   ["take", item], ["money", n], ["disk", id], ["weapon", id], ["fight"], ["trade"], ["invite"], ["end"].
   Nálada (att) -3 až +3: nepřátelská, opatrná, přátelská. Pamatuje se ve world.npc[id]. */
(function (root) {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MOOD = (a) => a <= -2 ? ["nepřátelská", "bad"] : a >= 2 ? ["přátelská", "good"] : ["opatrná", "mid"];

  function talk(id, C) {
    const N = root.NPCS[id], w = C.world;
    w.npc = w.npc || {}; w.flags = w.flags || {};
    const st = w.npc[id] || (w.npc[id] = { att: N.att || 0, met: false });
    const q = {
      flag: (f) => !!w.flags[f], att: () => st.att, met: () => st.met, has: (it) => (w.bag[it] || 0) > 0 || (w.store[it] || 0) > 0,
      money: () => w.money || 0, st
    };
    let showCz = false;
    const gone = new Set();
    const ok = (need) => {
      if (!need) return true;
      if (typeof need === "string") return need[0] === "!" ? !q.flag(need.slice(1)) : q.flag(need);
      if (Array.isArray(need)) return need.every(ok);
      if (need.item) return q.has(need.item);
      if (need.money) return q.money() >= need.money;
      if (need.att !== undefined) return st.att >= need.att;
      return true;
    };
    const take = (it) => { if ((w.bag[it] || 0) > 0) { w.bag[it]--; if (!w.bag[it]) delete w.bag[it]; } else if ((w.store[it] || 0) > 0) { w.store[it]--; if (!w.store[it]) delete w.store[it]; } };
    let ended = false;
    function act(list) {
      let stop = null;
      (list || []).forEach(([a, v]) => {
        if (a === "flag") w.flags[v] = true;
        else if (a === "unflag") delete w.flags[v];
        else if (a === "att") st.att = Math.max(-3, Math.min(3, st.att + v));
        else if (a === "xp") C.gainXP(v);
        else if (a === "give") { C.bagAdd([v]); C.toast("+ " + C.itemName(v)); }
        else if (a === "take") take(v);
        else if (a === "money") { w.money = Math.max(0, (w.money || 0) + v); C.toast((v > 0 ? "+" : "") + v + " $"); }
        else if (a === "disk") C.gotDisk(v);
        else if (a === "weapon") C.gotWeapon(v);
        else if (a === "invite") C.invite(id);
        else if (a === "praise") C.addPraise && C.addPraise(v.from || N.name, v.text, v.en);
        else if (a === "fight" || a === "trade" || a === "end" || a === "gone") stop = [a, v];
      });
      C.persist();
      return stop;
    }
    function finish(how, v) {
      if (ended) return; ended = true; C.setDetail(null);
      if (how === "fight") return C.fight(id, v);
      if (how === "trade") return C.trade(id, () => go(N.afterTrade || "end"));
      if (how === "gone") { st.gone = true; C.persist(); }
      C.done(id);
    }
    function go(nid) {
      if (nid === "end") return finish("end");
      ended = false;
      const n = N.nodes[nid]; if (!n) return finish("end");
      const stop = act(n.do);
      if (stop) return finish(stop[0], stop[1]);
      st.met = true; C.persist();
      const [mood, mc] = MOOD(st.att);
      C.setDetail(`<img src="${N.portrait}" alt="">`, { top: true });
      const paint = () => {
        C.setPanel({ who: `${N.name} · <i class="mood ${mc}">${mood}</i>`, whoHtml: true, html: C.render(n.say), hint: showCz ? n.cz : "" });
        const line = C.lineEl(); C.readable(line, () => { line.innerHTML = C.render(n.say); paintOpts(); });
        paintOpts();
      };
      const paintOpts = () => {
        const box = C.choicesEl; box.innerHTML = "";
        const opts = (n.opts || []).filter((o, k) => ok(o.need) && !gone.has(nid + ":" + k));
        if (!opts.length) {
          const b = document.createElement("button"); b.className = "fix"; b.textContent = n.endLabel || "Odejít";
          b.onclick = (ev) => { ev.stopPropagation(); finish("end"); }; box.appendChild(b); return;
        }
        opts.forEach((o) => {
          const k = n.opts.indexOf(o);
          const b = document.createElement("button"); b.className = "say2";
          b.innerHTML = `${esc(o.t)}<small>${showCz ? esc(o.cz || "") : ""}</small>`;
          b.onclick = (ev) => {
            ev.stopPropagation(); C.speak(o.t);
            if (o.bad) {
              gone.add(nid + ":" + k); b.classList.add("wrong"); b.disabled = true;
              C.setPanel({ who: N.name, html: C.render(o.bad), hint: o.badCz || "Nerozuměla mi. Zkus to říct jinak." });
              C.speak(o.bad); setTimeout(paintOpts, 50); return;
            }
            if (o.att) st.att = Math.max(-3, Math.min(3, st.att + o.att));
            const s2 = act(o.do);
            if (s2) return finish(s2[0], s2[1]);
            go(o.go || "end");
          };
          box.appendChild(b);
        });
        const tr = document.createElement("button"); tr.className = "ghost tr2"; tr.innerHTML = showCz ? "Skrýt překlad" : "Překlad";
        tr.onclick = (ev) => { ev.stopPropagation(); showCz = !showCz; paint(); }; box.appendChild(tr);
        if (C.stealPhrase && n.say) {
          const pin = document.createElement("button"); pin.className = "ghost tr2"; pin.innerHTML = "📌 Uložit větu";
          pin.onclick = (ev) => { ev.stopPropagation(); C.stealPhrase(n.say, n.cz || "", N.name); }; box.appendChild(pin);
        }
      };
      C.speak(n.say);
      paint();
    }
    const start = typeof N.start === "function" ? N.start(q) : N.start;
    go(start);
  }
  root.NPC = { talk, mood: MOOD };
})(window);
