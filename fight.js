/* Tahový boj na čtvercích (na stejné mřížce, po které se chodí), inspirovaný Falloutem 1 a 2. FIGHT.start(scene, cfg).
   Tah hráče: akční body (AP, 8 + bonusy). Krok = 1 AP. Útok podle zbraně (nůž 3, pistole 4, brokovnice a puška 5 AP),
   mířený útok (hlava 2× poškození, nohy zpomalí) o 1 AP víc. Přebití 2 AP. Zbraň se přepíná zdarma.
   Zbraně: na blízko (nůž, pálka: jen sousední čtverec, pálka může omráčit), střelné (dostřel a pokles šance se vzdáleností),
   zápalná láhev (hod 4 AP, zasáhne cíl i sousední čtverce, pancíř nepomůže).
   Šance na zásah klesá se vzdáleností a za překážkou (kryt). Létající drony kryt nemají. Zbraň se může zaseknout (spolehlivost = slova).
   Pes, prase a dron navíc na začátku mého tahu anglicky ohlásí, co udělají (intents.js). Uhnutí = +1 AP do dalšího tahu (nejvýš +2).
   cfg = { foes: [{type, x, y, lv, hp, dmg, rdmg, loot}], stats: {hp, maxhp, ap, aim, armor, armorRel, weapons: [...], bombs, crit(type)}, api } */
(function (root) {
  "use strict";
  // Herní konstanty boje na jednom místě (snadné vyvažování)
  const CFG = {
    RELOAD: 2, THROW: 4, BOMB_DMG: 3, BOMB_RANGE: 5,
    BURN_DMG: 1, BURN_TURNS: 2,
    GUARD_AP: 2, GUARD_CD: 2, GUARD_DEF: 1, GUARD_DODGE: 15
  };
  function start(scene, cfg) {
    const k = scene.kit, S = k.S, A = cfg.api, st = cfg.stats, FOES = root.FOES, AP_MAX = st.ap || 8;
    const spd = () => (root.FIGHT_SPEED === 2 ? 2 : 1);
    const ms = (n) => Math.max(35, Math.round(n / spd()));
    const lay = k.mk("g", { id: "fightg" }); k.svg.insertBefore(lay, k.me);
    const rng = k.mk("g", { id: "rangeg" }); k.svg.insertBefore(rng, lay);
    const fx = k.mk("g", { id: "fxg" }, k.svg);
    const bub = k.mk("g", { id: "bubg" }, k.svg);
    let dodges = 0, turnNo = 0, introMsg = cfg.intro;
    const W = (st.weapons && st.weapons.length) ? st.weapons : [{ id: "fists", name: "Pěsti", icon: "art/ico/hand.webp", melee: true, dmg: 1, ap: 3, apAim: 4, range: 1, aim: 0, jam: 0 }];
    const res = cfg.resume || null;
    let wi = res && typeof res.wi === "number" ? Math.min(W.length - 1, Math.max(0, res.wi)) : Math.max(0, W.findIndex((w) => w.id === st.pref));
    let bombs = res && typeof res.bombs === "number" ? res.bombs : (st.bombs || 0);
    let throwing = !!(res && res.throwing && bombs > 0);
    const mags = {}; W.forEach((w) => { if (!w.melee) mags[w.id] = res && res.mags && typeof res.mags[w.id] === "number" ? Math.min(w.mag, Math.max(0, res.mags[w.id])) : w.mag; });
    let hp = res && typeof res.hp === "number" ? Math.max(1, Math.min(st.maxhp, res.hp)) : st.hp;
    let phase = "player", ap = res && typeof res.ap === "number" ? Math.max(1, Math.min(AP_MAX + 2, res.ap)) : AP_MAX;
    let guard = !!(res && res.guard), guardCd = res && typeof res.guardCd === "number" ? res.guardCd : 0;
    let over = false, menu = null, provoked = res ? !!res.provoked : !cfg.passive;
    const wpn = () => W[wi];
    const foes = cfg.foes.map((f, i) => {
      const d = FOES[f.type], g = k.mk("g", { class: "foe" + (d.fly ? " flying" : "") }, lay);
      const w = d.w || 60, h = d.h || 48, bw = d.boss ? 44 : 26;
      const flyOff = d.fly ? 14 : 0;
      k.mk("ellipse", { cx: 0, cy: 1, rx: d.fly ? 13 : 16, ry: 4.5, fill: "rgba(8,8,12,.55)" }, g);
      const fl = k.mk("g", { class: "foe-body" }, g); const im = k.mk("image", { href: d.img, x: -w / 2, y: 4 - h - flyOff, width: w, height: h }, fl);
      const bar = k.mk("g", { transform: `translate(${-bw / 2} ${-h - 4 - flyOff})` }, g);
      k.mk("rect", { width: bw, height: d.boss ? 5.5 : 4.5, class: "hpbg" }, bar);
      const fill = k.mk("rect", { width: bw, height: d.boss ? 5.5 : 4.5, class: "hpfill" }, bar);
      const statT = k.mk("text", { x: 0, y: -h - 8 - flyOff, class: "foe-stat" }, g);
      const chG = k.mk("g", { transform: `translate(0 ${-h - 21 - flyOff})`, display: "none" }, g);
      k.mk("rect", { x: -15, y: -8, width: 30, height: 11.5, class: "chance-bg" }, chG);
      const chance = k.mk("text", { y: 1, class: "chance" }, chG);
      if (d.boss) { g.classList.add("bossfoe"); const nm = k.mk("text", { y: -h - 33, class: "bossname" }, g); nm.textContent = d.name; }
      const lv = f.lv || 1;
      if (lv > 1) { const t2 = k.mk("text", { x: bw / 2 + 4, y: -h + 2, class: "foelv" }, g); t2.textContent = "úr. " + lv; }
      const baseSpd = f.baseSpd || d.spd;
      return { id: i, type: f.type, d, lv, x: f.x, y: f.y, hp: f.hp || d.hp, maxhp: f.maxhp || f.hp || d.hp, dmg: f.dmg || d.dmg, rdmg: f.rdmg || d.rdmg, spd: f.spd || d.spd, baseSpd, bw, loot: f.loot, npc: f.npc, g, fl, im, fill, statT, chance, chG, alive: f.alive !== false, stun: f.stun || 0, burn: f.burn || 0, dizzy: !!f.dizzy, intent: f.intent && f.intent.en ? f.intent : null, threat: !!f.threat };
    });
    const fk = (f) => k.key(f.x, f.y);
    foes.forEach((f) => { if (f.alive) k.blocked.add(fk(f)); });
    const live = () => foes.filter((f) => f.alive);
    function paintStatuses(f) {
      if (!f.statT) return;
      f.statT.textContent = "";
      if (!f.alive) return;
      const tags = [];
      if (f.d.armor) tags.push(["P" + f.d.armor, "#79a3a6"]);
      if (f.stun > 0) tags.push(["OMR", "#f2c14e"]);
      if (f.burn > 0) tags.push(["HOŘÍ " + f.burn, "#ff8642"]);
      if (f.spd < f.baseSpd) tags.push(["KULHÁ", "#9ec5e6"]);
      if (st.crit && st.crit(f.type)) tags.push(["★", "#f2c14e"]);
      tags.forEach(([txt, col], idx) => {
        const sp = k.mk("tspan", { fill: col }, f.statT);
        sp.textContent = (idx ? " · " : "") + txt;
      });
    }
    function placeFoe(f, anim) {
      f.g.style.transition = anim ? `transform ${(0.18 / spd()).toFixed(2)}s linear` : "none";
      f.g.style.transform = `translate(${f.x * k.C + k.C / 2}px, ${k.WALL + f.y * k.C + k.C - 2}px)`;
      f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
      f.fill.setAttribute("width", Math.max(0, f.bw * f.hp / f.maxhp));
      paintStatuses(f);
    }
    foes.forEach((f) => placeFoe(f));
    const center = (x, y) => [x * k.C + k.C / 2, k.WALL + y * k.C + k.C / 2];
    function floater(x, y, text, cls) {
      const [cx, cy] = center(x, y); const t = k.mk("text", { x: cx, y: cy - 30, class: "fl " + (cls || "") }, fx); t.textContent = text;
      setTimeout(() => t.remove(), ms(960));
    }
    // Odezva (game feel): jemné/silné zatřesení scény + červený záblesk při zranění hráče
    let shakeTimer = 0;
    function shake(big, hurtFlash) {
      const box = k.svg && k.svg.parentElement; if (!box) return;
      box.classList.remove("shake-sm", "shake-lg", "dmg-vignette");
      void box.offsetWidth;
      box.classList.add(big ? "shake-lg" : "shake-sm");
      if (hurtFlash) box.classList.add("dmg-vignette");
      clearTimeout(shakeTimer);
      shakeTimer = setTimeout(() => box.classList.remove("shake-sm", "shake-lg", "dmg-vignette"), big ? 340 : 230);
    }
    // Autosave stavu boje po každé akci a na začátku každého tahu (proti přerušení na mobilu)
    function saveTurn() {
      if (over || !A.onSaveState) return;
      A.onSaveState({
        hp, ap, wi, throwing, bombs, mags: Object.assign({}, mags),
        guard, guardCd, provoked, passive: !!cfg.passive,
        playerPos: [k.pos.x, k.pos.y],
        foes: foes.map((f) => ({
          type: f.type, lv: f.lv, x: f.x, y: f.y, hp: f.hp, maxhp: f.maxhp,
          dmg: f.dmg, rdmg: f.rdmg, spd: f.spd, baseSpd: f.baseSpd,
          stun: f.stun, burn: f.burn, loot: f.loot, npc: f.npc, alive: f.alive,
          dizzy: !!f.dizzy, intent: f.intent || null, threat: !!f.threat
        }))
      });
    }
    // přímka mezi hráčem a cílem: když vede přes překážku (ne přes nepřítele), je cíl v krytu
    function covered(f) {
      if (f.d && f.d.fly) return false;
      let x0 = k.pos.x, y0 = k.pos.y; const x1 = f.x, y1 = f.y, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      while (!(x0 === x1 && y0 === y1)) {
        const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
        if (x0 === x1 && y0 === y1) break;
        if (k.blocked.has(k.key(x0, y0)) && !foes.some((o) => o.alive && o.x === x0 && o.y === y0)) return true;
      }
      return false;
    }
    const dist = (f) => Math.hypot(f.x - k.pos.x, f.y - k.pos.y);
    const adjacentTo = (f) => Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y) === 1;
    function chance(f) {
      const w = wpn();
      if (throwing) { const d = dist(f); return d > CFG.BOMB_RANGE ? 0 : Math.max(20, Math.min(90, Math.round(88 - d * 5 + (st.aim || 0) / 2))); }
      if (w.melee) return adjacentTo(f) ? Math.min(95, 88 + (w.aim || 0) + Math.round((st.aim || 0) / 2)) : 0;
      const d = dist(f); if (d > w.range + 0.5) return 0;
      return Math.max(10, Math.min(95, Math.round(92 - (d - 1) * (w.fall || 7) + (st.aim || 0) + (w.aim || 0) - (covered(f) ? 25 : 0))));
    }
    // dosah kroku
    let reach = {};
    function computeReach() {
      reach = {}; const q = [[k.pos.x, k.pos.y, 0]]; reach[k.key(k.pos.x, k.pos.y)] = 0;
      while (q.length) {
        const [x, y, n] = q.shift(); if (n >= ap) continue;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, kk = k.key(nx, ny); if (k.free(nx, ny) && !(kk in reach)) { reach[kk] = n + 1; q.push([nx, ny, n + 1]); } });
      }
    }
    function drawRange() {
      rng.innerHTML = "";
      if (phase !== "player" || over) return;
      drawDanger();
      if (ap < 1) return;
      computeReach();
      Object.keys(reach).forEach((kk) => { if (!reach[kk]) return; const [x, y] = kk.split(",").map(Number); k.mk("rect", { x: x * k.C + 2, y: k.WALL + y * k.C + 2, width: k.C - 4, height: k.C - 4, class: "mvtile" }, rng); });
    }
    const atkCost = () => throwing ? CFG.THROW : wpn().ap;
    function paintChances() {
      live().forEach((f) => {
        const show = phase === "player" && ap >= atkCost();
        const c = chance(f);
        if (f.chG) f.chG.setAttribute("display", show ? "" : "none");
        f.chance.textContent = show ? (c ? c + " %" : "×") : "";
        f.chance.classList.toggle("far", !c);
        f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
        paintStatuses(f);
      });
    }
    // ---------- Záměry: nepřítel anglicky ohlásí svůj tah ----------
    const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    const steps4 = (f, x = k.pos.x, y = k.pos.y) => Math.abs(f.x - x) + Math.abs(f.y - y);
    const slow = (f) => Math.max(0, f.baseSpd - f.spd);          // zásah do nohy zkrátí všechny pohyby
    const chargeLen = (f) => slow(f) ? 3 : 99;
    const biteRange = (f, id) => Math.max(1, (id === "run" ? 5 : 2) - slow(f));
    // čtverce, přes které prase poběží (můj čtverec dráhu neblokuje)
    function lane(f, dir) {
      const [dx, dy] = DIRS[dir], out = []; let x = f.x + dx, y = f.y + dy;
      while (out.length < chargeLen(f) && k.free(x, y)) { out.push([x, y]); x += dx; y += dy; }
      return out;
    }
    // kam všude nepřítel dojde za n kroků (vlastní čtverec se nepočítá jako překážka)
    function walkMap(f, n) {
      const m = { [fk(f)]: 0 }, q = [[f.x, f.y]];
      while (q.length) { const [x, y] = q.shift(), c = m[k.key(x, y)]; if (c >= n) continue; Object.values(DIRS).forEach(([dx, dy]) => { const kk = k.key(x + dx, y + dy); if (!(kk in m) && k.free(x + dx, y + dy)) { m[kk] = c + 1; q.push([x + dx, y + dy]); } }); }
      return m;
    }
    // zasáhne ohlášený útok čtverec x, y? (vrací funkci, aby se mapa počítala jen jednou)
    function dangerOf(f) {
      const id = f.intent && f.intent.id;
      if (DIRS[id]) { const L = new Set(lane(f, id).map(([x, y]) => k.key(x, y))); return (x, y) => L.has(k.key(x, y)); }
      if (id === "near") return (x, y) => steps4(f, x, y) <= 3;
      if (id === "far") return (x, y) => steps4(f, x, y) >= 4;
      if (id === "stay") return (x, y) => steps4(f, x, y) === 1;
      if (id === "walk" || id === "run") { const m = walkMap(f, biteRange(f, id)); return (x, y) => Object.values(DIRS).some(([dx, dy]) => k.key(x + dx, y + dy) in m); }
      return () => false;
    }
    function pickIntent(f) {
      const r = Math.random(), last = f.intent && f.intent.id;
      if (f.dizzy) return "dizzy";
      if (f.type === "dog") { const p = r < 0.45 ? "run" : r < 0.75 ? "walk" : "stay"; return p === "stay" && last === "stay" ? "run" : p; }
      if (f.type === "boar") {
        const dir = Object.keys(DIRS).find((d) => lane(f, d).some(([x, y]) => x === k.pos.x && y === k.pos.y));
        return dir && r < 0.9 ? dir : "walk";
      }
      if (f.type === "drone") { if (last && last !== "rest" && r < 0.2) return "rest"; return Math.random() < 0.6 === steps4(f) <= 3 ? "near" : "far"; }
      return null;
    }
    const seen = (en) => A.intentSeen ? A.intentSeen(en) : 0;
    function announce() {
      turnNo++;
      live().forEach((f) => {
        const id = root.INTENTS && !f.stun ? pickIntent(f) : null; if (!id) { f.intent = null; return; }
        const T = root.INTENTS[id], [en, cz] = T.say[Math.floor(Math.random() * T.say.length)];
        // první dvě setkání s větou jsou s překladem zdarma, pak už čtu sám
        f.intent = { id, en, cz, tip: T.tip, w: T.w, first: id === "dizzy" || seen(en) < 1, open: id === "dizzy" || seen(en) < 2 };
        f.threat = dangerOf(f)(k.pos.x, k.pos.y);
        A.markIntent && A.markIntent(en);
      });
      const first = live().find((f) => f.intent && f.threat) || live().find((f) => f.intent);
      if (first) A.speak(first.intent.en);
    }
    function drawDanger() {
      live().filter((f) => f.intent && f.intent.open).forEach((f) => {
        const hit = dangerOf(f);
        for (let y = 0; y < k.ROWS; y++) for (let x = 0; x < k.COLS; x++) if (hit(x, y) && (k.free(x, y) || (x === k.pos.x && y === k.pos.y))) k.mk("rect", { x: x * k.C + 4, y: k.WALL + y * k.C + 4, width: k.C - 8, height: k.C - 8, class: "dgtile" }, rng);
      });
    }
    function drawBubbles() {
      bub.innerHTML = ""; if (over || phase !== "player") return;
      const placed = [];
      live().filter((f) => f.intent).sort((a, b) => b.y - a.y).forEach((f) => {
        const g = k.mk("g", {}, bub), r = k.mk("rect", { class: "bub-bg", rx: 5, height: 16 }, g), t = k.mk("text", { class: "bub-t", y: 11.5 }, g);
        t.textContent = f.intent.en;
        const w = (t.getComputedTextLength ? t.getComputedTextLength() : f.intent.en.length * 6) + 12, W0 = k.COLS * k.C;
        const x = Math.max(2, Math.min(W0 - w - 2, f.x * k.C + k.C / 2 - w / 2));
        let y = k.WALL + (f.y + 1) * k.C - (f.d.h || 48) - (f.d.fly ? 14 : 0) - 49;
        for (let n = 0; n < 6; n++) { const o = placed.find((p) => x < p.x + p.w && p.x < x + w && Math.abs(y - p.y) < 18); if (!o) break; y = o.y - 18; }
        y = Math.max(2, y); placed.push({ x, y, w });
        r.setAttribute("width", w); t.setAttribute("x", w / 2); g.setAttribute("transform", `translate(${x} ${y})`);
      });
    }
    function intentRows(box) {
      const list = live().filter((f) => f.intent); if (!list.length) return;
      const wrap = document.createElement("div"); wrap.className = "irows";
      list.forEach((f) => {
        const I = f.intent, row = document.createElement("div"); row.className = "irow";
        row.innerHTML = `<button class="isay"><img src="${f.d.img}" alt=""><span><b>${A.esc(I.en)}</b>${I.open ? `<small>${A.esc(I.cz)}${I.first ? " " + A.esc(I.tip[0].toUpperCase() + I.tip.slice(1)) + "." : ""}</small>` : ""}</span></button>${I.open ? "" : `<button class="itr"${ap < 1 ? " disabled" : ""}>Přeložit<small>1 AP</small></button>`}`;
        row.querySelector(".isay").onclick = (e) => { e.stopPropagation(); A.speak(I.en); };
        const tr = row.querySelector(".itr");
        if (tr) tr.onclick = (e) => { e.stopPropagation(); if (ap < 1) return; ap--; I.open = I.first = true; A.speak(I.en); if (A.hasWord && !A.hasWord(I.w[0])) A.addWord(I.w[0], I.w[1]); playerPanel(); };
        wrap.appendChild(row);
      });
      box.appendChild(wrap);
    }
    // ohlášený tah nepřítele
    function act(f, next) {
      const I = f.intent, id = I.id, threat = f.threat; f.threat = false; f.intent = { id };   // id si pamatuju kvůli střídání
      const said = `„${I.en}“ = ${I.cz}`;
      const end = (hit, msg, wait) => {
        if (!f.alive || over) return;
        if (!hit && threat) { dodges++; floater(k.pos.x, k.pos.y, "uhnul jsem!", "saved"); if (A.hasWord && !A.hasWord(I.w[0])) A.addWord(I.w[0], I.w[1]); }
        if (!hit) setHud((msg || "") + (threat ? " Uhnul jsem: +1 AP." : ""), "ok");
        setTimeout(next, ms(wait || (hit ? 1100 : 700)));
      };
      const strike = (dmg) => bite(f, () => end(true), dmg, said);
      const go = (path, done) => {
        let s = 0; k.blocked.delete(fk(f));
        const step = () => {
          if (over) return;
          if (s >= path.length) { k.blocked.add(fk(f)); return done(); }
          const ox = f.x, oy = f.y; [f.x, f.y] = path[s++]; placeFoe(f, true);
          if (root.ANIM) { root.ANIM.stepFoe(f.im, f.type, s); if (!f.d.fly) { const [a, b] = center(ox, oy); root.ANIM.spawnDust(k.dustg || fx, a, b + k.C / 2 - 4); } }
          setTimeout(step, ms(DIRS[id] ? 100 : 170));
        };
        step();
      };
      if (id === "dizzy") { f.dizzy = false; return end(false, "Ještě se motá."); }
      if (id === "rest") return end(false, "Dron se nabíjí.");
      if (id === "stay") return adjacentTo(f) ? strike(f.dmg + 2) : end(false, "Pes zůstal na místě.");
      if (id === "near" || id === "far") {
        if (dangerOf({ x: f.x, y: f.y, intent: I })(k.pos.x, k.pos.y)) return rangedHit(f, () => end(true), true, said);
        const [a, b] = center(f.x, f.y); floater(f.x, f.y, f.d.rsfx || "ZZT!", "bang"); A.beep && A.beep(300, 60);
        const away = Object.values(DIRS).map(([dx, dy]) => [f.x + dx * (id === "near" ? 2 : 5), f.y + dy * (id === "near" ? 2 : 5)]).sort((p, q) => Math.hypot(q[0] - k.pos.x, q[1] - k.pos.y) - Math.hypot(p[0] - k.pos.x, p[1] - k.pos.y))[0];
        const [c, e] = center(away[0], away[1]); if (root.ANIM) root.ANIM.foeShoot(f.type, a, b + k.C / 2 - 4, c, e + k.C / 2 - 4, fx);
        return end(false, "Laser šel mimo.");
      }
      if (DIRS[id]) {
        const L = lane(f, id), hitAt = L.findIndex(([x, y]) => x === k.pos.x && y === k.pos.y), cut = hitAt >= 0 ? L.slice(0, hitAt) : L;
        const full = hitAt < 0 && L.length < chargeLen(f);
        return go(cut, () => {
          if (hitAt >= 0) return strike(f.dmg + 2);
          if (!full) return end(false, "Prase doběhlo.");
          f.dizzy = true; floater(f.x, f.y, "BUCH!", "bang"); A.beep && A.beep(80, 200); if (root.VIBE) root.VIBE(40);
          end(false, "Prase narazilo a motá se. Teď ho rány bolí dvakrát!", 1300);
        });
      }
      // walk / run: dojít vedle mě a kousnout
      if (adjacentTo(f)) return strike(f.dmg + (id === "walk" ? 1 : 0));
      k.blocked.delete(fk(f));
      const goals = Object.values(DIRS).map(([dx, dy]) => [k.pos.x + dx, k.pos.y + dy]).filter(([x, y]) => k.free(x, y));
      const path = goals.length ? k.bfs({ x: f.x, y: f.y }, goals) || [] : [];
      k.blocked.add(fk(f));
      go(path.slice(0, biteRange(f, id)), () => adjacentTo(f) ? strike(f.dmg + (id === "walk" ? 1 : 0)) : end(false, "Nedosáhl na mě."));
    }
    // ---------- Vizuální S.T.A.L.K.E.R. bojový HUD (Životy, AP, Náboje, 2× rychlost) ----------
    const SVG_HP = `<svg class="fh-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2h4v4h4v4h-4v4H6v-4H2V6h4z" fill="#b9483e" stroke="#0c0c0f" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    const SVG_ARM = `<svg class="fh-ico sm" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5L13.5 3.8v4.3c0 3.3-2.3 5.5-5.5 6.5-3.2-1-5.5-3.2-5.5-6.5V3.8z" fill="#79a3a6" stroke="#0c0c0f" stroke-width="1.3"/></svg>`;
    const SVG_AP = `<svg class="fh-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 1L3.5 9h4.2L6.5 15l6-8H8.3z" fill="#d8ad56" stroke="#0c0c0f" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
    const SVG_SPD = `<svg class="fh-ico sm" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3l5.5 5L2 13V3zm6.5 0L14 8l-5.5 5V3z" fill="currentColor"/></svg>`;
    const SVG_MELEE = `<svg class="fh-ico" viewBox="0 0 18 16" aria-hidden="true"><path d="M2 13.5l2 1.5 9.5-9.5L15 2l-3.5 1.5z" fill="#cfd6dc" stroke="#0c0c0f" stroke-width="1.3" stroke-linejoin="round"/><path d="M3 10.5l3.5 3.5" stroke="#c86d3b" stroke-width="2"/></svg>`;

    function ammoVisual(w) {
      if (throwing) {
        let out = "";
        for (let i = 0; i < Math.min(bombs, 6); i++) {
          out += `<svg class="fh-round mol" viewBox="0 0 12 20" aria-hidden="true"><path d="M4.5 6h3v2.5L9.5 11v7.5h-7V11l2-2.5z" fill="#687358" stroke="#0c0c0f" stroke-width="1.2"/><path d="M6 5.5Q8.5 2.5 6 .5Q3.5 2.5 6 5.5z" fill="#f2c14e" stroke="#c86d3b" stroke-width=".9"/></svg>`;
        }
        return `<div class="fh-rounds">${out || '<span class="fh-empty">PRÁZDNÉ</span>'}</div><b class="fh-val">×${bombs}</b>`;
      }
      if (w.melee) {
        return `<div class="fh-melee">${SVG_MELEE}<span>NA BLÍZKO</span></div><b class="fh-val inf">∞</b>`;
      }
      const cur = mags[w.id] || 0, max = w.mag || 1;
      const isShell = w.id === "shotgun", isRifle = w.id === "rifle";
      let out = "";
      for (let i = 0; i < max; i++) {
        const on = i < cur;
        if (isShell) {
          out += `<svg class="fh-round shell${on ? " on" : ""}" viewBox="0 0 12 20" aria-hidden="true"><rect x="2" y="2" width="8" height="12" rx="1.2" class="tip"/><rect x="1.5" y="13.5" width="9" height="5" rx=".8" class="case"/></svg>`;
        } else if (isRifle) {
          out += `<svg class="fh-round rifle${on ? " on" : ""}" viewBox="0 0 10 22" aria-hidden="true"><path d="M5 1L7.6 6.5H2.4z" class="tip"/><path d="M2.4 6.5h5.2L8.2 10v10.5H1.8V10z" class="case"/></svg>`;
        } else {
          out += `<svg class="fh-round bullet${on ? " on" : ""}" viewBox="0 0 10 20" aria-hidden="true"><path d="M2.2 7.5C2.2 3.2 3.5 1.5 5 1.5s2.8 1.7 2.8 6z" class="tip"/><rect x="1.8" y="7.5" width="6.4" height="11" rx=".8" class="case"/></svg>`;
        }
      }
      const val = cur === 0 ? `<b class="fh-val empty">PŘEBIJ!</b>` : `<b class="fh-val">${cur}/${max}</b>`;
      return `<div class="fh-rounds">${out}</div>${val}`;
    }

    function hudHtml(msg, tone) {
      const hpPct = Math.max(0, Math.min(100, Math.round(100 * hp / Math.max(1, st.maxhp))));
      const hpLow = hpPct <= 30 ? " low" : "";
      const armorBadge = st.armor ? `<span class="fh-arm" title="Zbroj">${SVG_ARM}+${st.armor}</span>` : "";
      const guardBadge = guard ? `<span class="fh-guard" title="V krytu (−1 dmg, +15 % úhyb)">${SVG_ARM}KRYT</span>` : "";
      const needAp = atkCost();
      let cells = "";
      for (let i = 0; i < Math.max(AP_MAX, ap); i++) {
        const on = i < ap;
        const cls = on ? (phase === "player" && ap < needAp ? "on low" : "on") : "";
        cells += `<i class="${cls}"></i>`;
      }
      const spdBtn = `<button type="button" class="fh-spd${spd() === 2 ? " on" : ""}" id="fightSpdBtn" title="Přepnout rychlost boje (1× / 2×)">${SVG_SPD}<span>${spd()}×</span></button>`;
      const apRight = phase === "enemy"
        ? `<span class="fh-turn">NEPŘÍTEL</span>${spdBtn}`
        : `<b class="fh-val">${ap}/${AP_MAX}</b>${spdBtn}`;
      const w = wpn();
      const wName = throwing ? "Zápalná láhev" : w.name;
      const wIcon = throwing ? "art/ico/firebomb.webp" : w.icon;
      const wCost = throwing ? CFG.THROW : w.ap;
      const msgBox = msg ? `<div class="fmsg${tone ? " " + tone : ""}">${A.esc(msg)}</div>` : "";
      return `${msgBox}<div class="fhud${phase === "enemy" ? " enemy" : ""}">
        <div class="fh-row hp${hpLow}">
          <span class="fh-lbl">${SVG_HP}<span>ŽIVOT</span></span>
          <div class="fh-bar"><i style="width:${hpPct}%"></i></div>
          <b class="fh-val">${hp}/${st.maxhp}</b>${armorBadge}${guardBadge}
        </div>
        <div class="fh-row ap">
          <span class="fh-lbl">${SVG_AP}<span>AP</span></span>
          <div class="fh-cells">${cells}</div>
          ${apRight}
        </div>
        <div class="fh-row ammo${!throwing && !w.melee && (mags[w.id] || 0) === 0 ? " dry" : ""}">
          <span class="fh-wpn"><img src="${wIcon}" alt=""><span>${A.esc(wName)}</span><em>${wCost} AP</em></span>
          ${ammoVisual(w)}
        </div>
      </div>`;
    }

    function wireHudSpeed() {
      const sb = document.getElementById("fightSpdBtn");
      if (!sb) return;
      sb.onclick = (e) => {
        e.stopPropagation();
        if (A.toggleSpeed) A.toggleSpeed();
        else root.FIGHT_SPEED = spd() === 2 ? 1 : 2;
        if (root.VIBE) root.VIBE(12);
        sb.innerHTML = `${SVG_SPD}<span>${spd()}×</span>`;
        sb.classList.toggle("on", spd() === 2);
      };
    }

    function setHud(msg, tone, hint) {
      A.setPanel({ html: hudHtml(msg, tone), inner: true, hint: hint || "" });
      wireHudSpeed();
    }

    function hintText() {
      if (throwing) return `Hod ${CFG.THROW} AP · Dosah ${CFG.BOMB_RANGE} · plošný oheň + hoření (${CFG.BURN_TURNS} kola)`;
      const w = wpn();
      return w.melee
        ? `Krok 1 AP · Úder ${w.ap}/${w.apAim} AP · sousední čtverec`
        : `Krok 1 AP · Výstřel ${w.ap}/${w.apAim} AP · Dosah ${w.range} · kryt za překážkou`;
    }
    function playerPanel(msg, tone) {
      if (over) return;
      if (ap < 1) return endTurn();
      setHud(msg, tone, hintText());
      saveTurn();
      const box = A.choicesEl;
      intentRows(box);
      const bar = document.createElement("div"); bar.className = "wbar";
      W.forEach((w, i) => {
        const b = document.createElement("button"); b.className = "wsel" + (i === wi && !throwing ? " on" : "");
        const tag = w.melee ? `∞ · ${w.ap} AP` : `${mags[w.id]}/${w.mag} · ${w.ap} AP`;
        b.innerHTML = `<img src="${w.icon}" alt=""><b>${A.esc(w.name)}</b><small>${tag}</small>`;
        b.onclick = (e) => { e.stopPropagation(); wi = i; throwing = false; closeMenu(); A.speak(w.say || "OK."); playerPanel(); };
        bar.appendChild(b);
      });
      if (bombs > 0) {
        const b = document.createElement("button"); b.className = "wsel" + (throwing ? " on" : "");
        b.innerHTML = `<img src="art/ico/firebomb.webp" alt=""><b>Láhev</b><small>×${bombs} · ${CFG.THROW} AP</small>`;
        b.onclick = (e) => { e.stopPropagation(); throwing = !throwing; closeMenu(); playerPanel(); };
        bar.appendChild(b);
      }
      box.appendChild(bar);
      const w = wpn();
      if (!throwing && !w.melee && mags[w.id] < w.mag && ap >= CFG.RELOAD) {
        const urgent = mags[w.id] === 0 ? " urgent" : "";
        const b = btn(`Přebít (${mags[w.id]}/${w.mag}) · ${CFG.RELOAD} AP`, "reload" + urgent);
        b.onclick = (e) => { e.stopPropagation(); reload(); };
        box.appendChild(b);
      }
      if (A.getFood && hp < st.maxhp) {
        const foods = A.getFood();
        if (foods && foods.length) {
          const f = foods[0];
          const fb = btn(`${f.name} (+${f.heal >= st.maxhp ? "plné" : f.heal}) · 2 AP`, "heal");
          fb.disabled = ap < 2;
          fb.onclick = (e) => {
            e.stopPropagation();
            if (ap < 2) return;
            ap -= 2;
            const gained = A.eatFood ? A.eatFood(f.id, hp, st.maxhp) : f.heal;
            const before = hp;
            hp = Math.min(st.maxhp, hp + (gained || f.heal));
            if (root.VIBE) root.VIBE([18, 20, 22]);
            A.beep && A.beep(760, 90);
            A.speak && A.speak(f.say || "Warm food. I feel better.");
            floater(k.pos.x, k.pos.y, "+" + (hp - before) + " HP", "heal");
            playerPanel(`+${hp - before} HP (${f.name}).`, "ok");
          };
          box.appendChild(fb);
        }
      }
      // Taktický kryt (2 AP, cooldown 2 kola): využije zbytkové AP pro obranu před tahem nepřátel
      const gLabel = guard ? "V krytu" : guardCd > 0 ? `Kryt (${guardCd}k)` : `Kryt · ${CFG.GUARD_AP} AP`;
      const gb = document.createElement("button"); gb.className = "fbtn guard" + (guard ? " active" : "");
      gb.innerHTML = `${SVG_ARM}<span>${gLabel}</span>`;
      gb.disabled = guard || guardCd > 0 || ap < CFG.GUARD_AP;
      gb.onclick = (e) => {
        e.stopPropagation();
        if (guard || guardCd > 0 || ap < CFG.GUARD_AP) return;
        ap -= CFG.GUARD_AP; guard = true;
        if (root.VIBE) root.VIBE(18);
        A.beep && A.beep(520, 80);
        floater(k.pos.x, k.pos.y, "KRYT!", "shield");
        playerPanel("Přikrčíš se v krytu (−1 dmg, +15 % úhyb).", "ok");
      };
      box.appendChild(gb);

      const e2 = btn("Konec tahu ▶", "endt"); e2.onclick = (e) => { e.stopPropagation(); endTurn(); }; box.appendChild(e2);
      if (cfg.passive && !provoked) {
        const cal = btn("Zpět k průzkumu", "reload");
        cal.onclick = (e) => { e.stopPropagation(); cleanup(); A.onPeacefulExit && A.onPeacefulExit(); };
        box.appendChild(cal);
      }
      drawRange(); paintChances(); drawBubbles();
    }
    function btn(t, c) { const b = document.createElement("button"); b.className = "fbtn " + c; b.textContent = t; return b; }
    function turnToward(f) { const dx = f.x - k.pos.x, dy = f.y - k.pos.y; if (Math.abs(dy) > Math.abs(dx)) k.setView(dy < 0 ? "back" : "front", false); else k.setView("side", dx < 0); }

    function closeMenu() { if (menu) { menu.remove(); menu = null; } }
    function tap(tx, ty) {
      if (over || phase !== "player" || S.walking2) return;
      if (menu) { closeMenu(); return; }
      const f = live().find((o) => o.x === tx && o.y === ty);
      if (f) return aimMenu(f);
      const kk = k.key(tx, ty);
      if (reach[kk]) {
        const path = k.bfs(k.pos, [[tx, ty]]); if (!path || path.length > ap) return;
        ap -= path.length; rng.innerHTML = ""; S.walking2 = true;
        k.showPath(path); k.moveTo(path, () => { S.walking2 = false; playerPanel(); });
      }
    }
    // nabídka útoku jako ve Falloutu: kam mířit, šance a cena v AP
    function aimMenu(f) {
      const w = wpn(), c = chance(f);
      if (throwing) {
        if (ap < CFG.THROW) return A.toast("Nemám dost AP na hod.");
        if (!c) return A.toast("Moc daleko na hod.");
        return throwAt(f, c);
      }
      if (ap < w.ap) { A.toast("Nemám dost AP."); return; }
      if (!c) { A.toast(w.melee ? "Musím blíž (sousední čtverec)." : "Moc daleko pro tuhle zbraň."); return; }
      if (!w.melee && mags[w.id] <= 0) { A.toast("Prázdný zásobník. Přebij."); return; }
      const weak = st.crit && st.crit(f.type);
      const opts = w.melee
        ? [["body", "Úder", c, w.ap, w.stun ? `omráčí ${w.stun} %` : "běžná"], ["head", "Hlava", Math.max(5, c - 20 + (weak ? 15 : 0)), w.apAim, weak ? "2× dmg · ★ slabina" : "2× dmg"]]
        : [["body", "Trup", c, w.ap, "běžná"], ["head", "Hlava", Math.max(5, c - 25 + (weak ? 15 : 0)), w.apAim, weak ? "2× dmg · ★ slabina" : "2× dmg"], ["legs", "Nohy", Math.max(5, c - 10), w.apAim, "zpomalí"]];
      const box = k.svg.parentElement, m = k.svg.getScreenCTM(), r = box.getBoundingClientRect(), pt = k.svg.createSVGPoint();
      pt.x = f.x * k.C + k.C / 2; pt.y = k.WALL + f.y * k.C; const cc = pt.matrixTransform(m);
      menu = document.createElement("div"); menu.className = "acts aim" + (f.y < 3 ? " below" : "");
      menu.style.left = Math.max(90, Math.min(r.width - 90, cc.x - r.left)) + "px"; menu.style.top = (cc.y - r.top + (f.y < 3 ? k.C * 1.1 : 0)) + "px";
      opts.forEach(([id, label, p, cost, note]) => {
        const b = document.createElement("button"); b.disabled = ap < cost;
        b.innerHTML = `<img src="${k.ART}ico/aim.webp" alt=""><span>${label} <b>${p} %</b></span><small>${cost} AP · ${note}</small>`;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); closeMenu(); attack(f, id, p, cost); });
        menu.appendChild(b);
      });
      box.appendChild(menu);
    }
    function hurt(f, dmg, part, crit, blocked, burnHit) {
      if (part === "legs") { f.spd = Math.max(1, f.spd - 2); }
      if (f.dizzy && !burnHit) dmg *= 2;
      f.hp -= dmg;
      f.im.classList.add("hit"); setTimeout(() => f.im.classList.remove("hit"), ms(200));
      const tag = (f.dizzy && !burnHit ? "2× " : "") + (burnHit ? "HOŘÍ " : crit ? "HLAVA! " : part === "legs" ? "KULHÁ! " : blocked ? "PANCÍŘ " : "");
      floater(f.x, f.y, tag + "−" + dmg, burnHit ? "burn" : crit ? "crit" : "dmg");
      placeFoe(f);
      if (f.hp <= 0) {
        f.alive = false; k.blocked.delete(fk(f)); f.g.classList.add("dead"); f.chance.textContent = ""; if (f.chG) f.chG.setAttribute("display", "none"); paintStatuses(f);
        setTimeout(() => { f.g.remove(); A.onKill && A.onKill(f); }, ms(680));
        return true;
      }
      return false;
    }
    function attack(f, part, p, cost) {
      provoked = true;
      const w = wpn();
      ap -= cost; rng.innerHTML = ""; bub.innerHTML = ""; turnToward(f); paintChances();
      if (!w.melee) {
        mags[w.id]--;
        if (Math.random() < (w.jam || 0)) {
          if (root.VIBE) root.VIBE([18, 25, 18]);
          A.speak("Click."); A.beep && A.beep(220, 120); floater(k.pos.x, k.pos.y, "CVAK!", "jam");
          setHud("Cvak! Zasekla se — vyčisti ji testíkem v dílně.", "bad");
          saveTurn();
          return setTimeout(() => playerPanel(), ms(980));
        }
      }
      const hit = Math.random() * 100 < p;
      const [px, py] = center(k.pos.x, k.pos.y), [tx, ty] = center(f.x, f.y);
      if (k.rig) k.rig.playAttack(w.id, px, py + k.C / 2 - 4, tx, ty + k.C / 2 - 4, fx);
      if (root.VIBE) root.VIBE(w.id === "shotgun" ? 48 : w.id === "rifle" ? 36 : w.melee ? 26 : 22);
      A.beep && A.beep(w.melee ? 140 : 90, 90); floater(k.pos.x, k.pos.y, w.sound || "BANG!", "bang");
      setTimeout(() => {
        if (!hit) { floater(f.x, f.y, "vedle", "miss"); setHud("Vedle."); saveTurn(); return setTimeout(() => playerPanel(), ms(600)); }
        let dmg = w.dmg; const crit = part === "head";
        if (crit) dmg *= 2;
        if (root.VIBE) root.VIBE(crit ? [24, 22, 48] : 24);
        shake(crit || w.id === "shotgun", false);
        const blocked = !crit && f.d.armor ? Math.min(dmg - 1, f.d.armor) : 0; dmg -= blocked;
        const dead = hurt(f, dmg, part, crit, blocked);
        let msg = crit ? `Hlava! −${dmg}` : part === "legs" ? `Zpomalen! −${dmg}` : `Zásah! −${dmg}`;
        if (!dead && w.stun && Math.random() * 100 < w.stun && !f.d.boss) { f.stun = 1; paintStatuses(f); floater(f.x, f.y, "OMRÁČEN!", "miss"); msg += " · Omráčený!"; }
        if (!live().length) return setTimeout(win, ms(820));
        setHud(msg, "ok");
        saveTurn();
        setTimeout(() => playerPanel(), ms(640));
      }, ms(260));
    }
    function throwAt(f, p) {
      provoked = true;
      ap -= CFG.THROW; bombs--; A.useBomb && A.useBomb(); rng.innerHTML = ""; turnToward(f);
      let tx = f.x, ty = f.y, missed = false;
      if (Math.random() * 100 >= p) { const dd = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)]; tx += dd[0]; ty += dd[1]; missed = true; }
      const [px, py] = center(k.pos.x, k.pos.y), [cx, cy] = center(tx, ty);
      if (root.VIBE) root.VIBE(15);
      A.beep && A.beep(400, 80); floater(k.pos.x, k.pos.y, "PFF!", "bang");
      const onBoom = () => {
        if (missed) floater(tx, ty, "vedle!", "miss");
        if (root.VIBE) root.VIBE([42, 26, 72]);
        shake(true, false);
        A.beep && A.beep(70, 260); floater(tx, ty, "BUM!", "bang");
        let n = 0;
        live().forEach((o) => {
          if (Math.abs(o.x - tx) + Math.abs(o.y - ty) <= 1) {
            n++;
            const dead = hurt(o, CFG.BOMB_DMG, "body", false, 0, true);
            if (!dead) { o.burn = CFG.BURN_TURNS; paintStatuses(o); }
          }
        });
        if (bombs <= 0) throwing = false;
        if (!live().length) return setTimeout(win, ms(820));
        setHud(n ? `Oheň zasáhl ${n} (+hoření).` : "Láhev minula.", n ? "ok" : "");
        saveTurn();
        setTimeout(() => playerPanel(), ms(740));
      };
      if (k.rig) k.rig.playThrow(px, py + k.C / 2 - 4, cx, cy, fx, onBoom);
      else setTimeout(() => { const boom = k.mk("circle", { cx, cy, r: 6, class: "boom" }, fx); setTimeout(() => boom.remove(), ms(750)); onBoom(); }, ms(320));
    }
    function reload() {
      const w = wpn(); ap -= CFG.RELOAD; mags[w.id] = w.mag;
      if (root.VIBE) root.VIBE([12, 22, 14]);
      A.speak("Load."); floater(k.pos.x, k.pos.y, "KLIK-KLAK", "saved");
      setHud("Přebito.", "ok"); rng.innerHTML = "";
      saveTurn();
      setTimeout(() => playerPanel(), ms(480));
    }
    // nepřítel vidí hráče přes překážky? (pro střelbu nepřátel: stejná přímka)
    function foeSees(f) { return f.d.fly || !covered(f); }
    function endTurn() {
      if (over) return;
      if (!provoked) {
        closeMenu(); ap = AP_MAX;
        return playerPanel("Božský mód: nepřátelé vyčkávají, dokud nevystřelíš.");
      }
      phase = "enemy"; dodges = 0; rng.innerHTML = ""; bub.innerHTML = ""; closeMenu(); paintChances();
      setHud("Tah nepřátel…", "bad");
      const list = live(); let i = 0;
      const startPlayerTurn = () => {
        if (over) return;
        const bonus = Math.min(2, dodges); phase = "player"; ap = AP_MAX + bonus;
        if (guard) { guard = false; guardCd = CFG.GUARD_CD; }
        else if (guardCd > 0) { guardCd--; }
        announce();
        playerPanel(bonus ? `Rozuměl jsem a uhnul: +${bonus} AP.` : "", "ok");
      };
      const next = () => {
        if (over) return;
        if (i >= list.length) return startPlayerTurn();
        const f = list[i++]; if (!f.alive) return next();
        // Hoření ze zápalné láhve (1 dmg/kolo, obchází pancíř)
        if (f.burn > 0) {
          f.burn--;
          const dead = hurt(f, CFG.BURN_DMG, "body", false, 0, true);
          if (dead) {
            if (!live().length) return setTimeout(win, ms(760));
            return setTimeout(next, ms(360));
          }
        }
        if (f.stun) { f.stun = 0; f.intent = null; f.dizzy = false; paintStatuses(f); floater(f.x, f.y, "OMRÁČEN", "miss"); return setTimeout(next, ms(320)); }
        if (f.intent) return act(f, next);
        if (adjacentTo(f) && !(f.d.range && f.d.fly)) return bite(f, next);
        // útok na dálku: když vidí a je v dosahu, střílí místo běhu
        const md = Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y);
        if (f.d.range && md <= f.d.range && foeSees(f)) return rangedHit(f, next);
        k.blocked.delete(fk(f));
        const goals = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [k.pos.x + dx, k.pos.y + dy]).filter(([x, y]) => k.free(x, y));
        const path = k.bfs({ x: f.x, y: f.y }, goals) || [];
        const steps = path.slice(0, f.spd);
        let s = 0;
        const step = () => {
          if (s >= steps.length) {
            k.blocked.add(fk(f));
            if (adjacentTo(f) && !f.d.range) return setTimeout(() => bite(f, next), ms(150));
            const md2 = Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y);
            if (f.d.range && md2 <= f.d.range && foeSees(f) && s < f.spd) return setTimeout(() => rangedHit(f, next), ms(150));
            return setTimeout(next, ms(180));
          }
          const ox = f.x, oy = f.y;
          f.x = steps[s][0]; f.y = steps[s][1]; s++; placeFoe(f, true);
          if (root.ANIM) {
            root.ANIM.stepFoe(f.im, f.type, s);
            if (!f.d.fly) { const [dx0, dy0] = center(ox, oy); root.ANIM.spawnDust(k.dustg || fx, dx0, dy0 + k.C / 2 - 4); }
          }
          // střelec se zastaví, jakmile má výhled a je v dosahu
          if (f.d.range && Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y) <= f.d.range && foeSees(f)) { k.blocked.add(fk(f)); return setTimeout(() => rangedHit(f, next), ms(190)); }
          setTimeout(step, ms(170));
        };
        step();
      };
      setTimeout(next, ms(260));
    }
    function applyPlayerHit(rawDmg, label, hintMsg, said) {
      const tail = said ? " " + said : "";
      let dmg = rawDmg, saved = false, guarded = false;
      if (st.armor && Math.random() < (st.armorRel || 0)) { dmg = Math.max(1, dmg - st.armor); saved = true; }
      if (guard) { dmg = Math.max(0, dmg - CFG.GUARD_DEF); guarded = true; }
      hp -= dmg; if (root.GOD && hp < 1) hp = 1;
      if (dmg === 0) {
        if (root.VIBE) root.VIBE(22);
        floater(k.pos.x, k.pos.y, "BLOK!", "shield"); A.beep && A.beep(480, 90);
        setHud(`Kryt zastavil ránu (${label})!${tail}`, "ok", hintMsg);
        return false;
      }
      k.me.classList.add("hurt"); setTimeout(() => k.me.classList.remove("hurt"), ms(320));
      shake(true, true);
      if (root.VIBE) root.VIBE([55, 30, 55]);
      floater(k.pos.x, k.pos.y, "−" + dmg, "ouch"); A.beep && A.beep(150, 140);
      const mit = guarded && saved ? " (vesta+kryt)" : guarded ? " (kryt)" : saved ? " (vesta)" : "";
      setHud(`${label}: −${dmg} HP${mit}!${tail}`, "bad", hintMsg);
      return hp <= 0;
    }
    function rangedHit(f, then, sure, said) {
      f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
      const [fx0, fy0] = center(f.x, f.y), [px0, py0] = center(k.pos.x, k.pos.y);
      if (root.ANIM) root.ANIM.foeShoot(f.type, fx0, fy0 + k.C / 2 - 4, px0, py0 + k.C / 2 - 4, fx);
      floater(f.x, f.y, f.d.rsfx || "PSST!", "bang"); A.beep && A.beep(300, 60);
      setTimeout(() => {
        const effAcc = Math.max(10, (f.d.racc || 50) - (guard ? CFG.GUARD_DODGE : 0));
        if (sure ? guard && Math.random() * 100 < CFG.GUARD_DODGE : Math.random() * 100 >= effAcc) {
          floater(k.pos.x, k.pos.y, guard ? "KRYT!" : "vedle", guard ? "shield" : "miss");
          setHud(`${f.d.name} minul${guard ? " (kryt)" : ""}.${said ? " " + said : ""}`);
          return setTimeout(then, ms(480));
        }
        const dead = applyPlayerHit(f.rdmg, `${f.d.name} ${f.d.rverb || "střílí"}`, f.d.fly ? "Dron létá — kryt před ním nepomůže." : "Za překážkou mě nevidí.", said);
        if (dead) return setTimeout(lose, ms(760));
        setTimeout(then, ms(520));
      }, ms(240));
    }
    function bite(f, then, power, said) {
      const [fx0, fy0] = center(f.x, f.y), [px0, py0] = center(k.pos.x, k.pos.y);
      if (root.ANIM) root.ANIM.foeMelee(f.im, fx0, fy0 + k.C / 2 - 4, px0, py0 + k.C / 2 - 4, fx, !!f.d.human);
      else { f.im.classList.add("lunge"); setTimeout(() => f.im.classList.remove("lunge"), ms(280)); }
      const verb = f.d.human ? `${f.d.name} udeřil` : `${f.d.name} kousl`;
      const dead = applyPlayerHit(power || f.dmg, verb, "", said);
      if (dead) return setTimeout(lose, ms(760));
      setTimeout(then, ms(480));
    }
    function cleanup() { closeMenu(); over = true; S.fight = null; S.walking2 = false; foes.forEach((f) => k.blocked.delete(fk(f))); lay.remove(); rng.remove(); bub.remove(); setTimeout(() => fx.remove(), ms(900)); }
    function win() { if (root.VIBE) root.VIBE([20, 30, 20, 30, 55]); cleanup(); A.onWin && A.onWin(hp, W[wi].id); }
    function lose() { if (root.VIBE) root.VIBE([90, 40, 120]); cleanup(); A.onLose && A.onLose(); }

    S.fight = { tap }; S.busy = false;
    A.onSee && foes.forEach((f) => A.onSee(f.type));
    // po obnovení uloženého boje platí to, co nepřátelé ohlásili před přerušením
    if (!(res && live().some((f) => f.intent))) announce();
    playerPanel(introMsg);
    if (cfg.openTarget) {
      const tf = live().find((o) => o.x === cfg.openTarget[0] && o.y === cfg.openTarget[1]);
      if (tf) setTimeout(() => aimMenu(tf), 40);
    }
    return { stop: cleanup, isProvoked: () => provoked };
  }
  root.FIGHT = { start };
})(window);
