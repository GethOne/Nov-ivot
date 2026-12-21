/* Tahový boj na čtvercích (na stejné mřížce, po které se chodí), inspirovaný Falloutem 1 a 2. FIGHT.start(scene, cfg).
   Tah hráče: akční body (AP, 8 + bonusy). Krok = 1 AP. Útok podle zbraně (nůž 3, pistole 4, brokovnice a puška 5 AP),
   mířený útok (hlava 2× poškození, nohy zpomalí) o 1 AP víc. Přebití 2 AP. Zbraň se přepíná zdarma.
   Zbraně: na blízko (nůž, pálka: jen sousední čtverec, pálka může omráčit), střelné (dostřel a pokles šance se vzdáleností),
   zápalná láhev (hod 4 AP, zasáhne cíl i sousední čtverce, pancíř nepomůže).
   Šance na zásah klesá se vzdáleností a za překážkou (kryt). Létající drony kryt nemají. Zbraň se může zaseknout (spolehlivost = slova).
   cfg = { foes: [{type, x, y, lv, hp, dmg, rdmg, loot}], stats: {hp, maxhp, ap, aim, armor, armorRel, weapons: [...], bombs, crit(type)}, api } */
(function (root) {
  "use strict";
  const RELOAD = 2, THROW = 4, BOMB_DMG = 3, BOMB_RANGE = 5;
  function start(scene, cfg) {
    const k = scene.kit, S = k.S, A = cfg.api, st = cfg.stats, FOES = root.FOES, AP_MAX = st.ap || 8;
    const lay = k.mk("g", { id: "fightg" }); k.svg.insertBefore(lay, k.me);
    const rng = k.mk("g", { id: "rangeg" }); k.svg.insertBefore(rng, lay);
    const fx = k.mk("g", { id: "fxg" }, k.svg);
    const W = (st.weapons && st.weapons.length) ? st.weapons : [{ id: "fists", name: "Pěsti", icon: "art/ico/hand.webp", melee: true, dmg: 1, ap: 3, apAim: 4, range: 1, aim: 0, jam: 0 }];
    let wi = Math.max(0, W.findIndex((w) => w.id === st.pref)), bombs = st.bombs || 0, throwing = false;
    const mags = {}; W.forEach((w) => { if (!w.melee) mags[w.id] = w.mag; });
    let hp = st.hp, phase = "player", ap = AP_MAX, over = false, menu = null;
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
      const chG = k.mk("g", { transform: `translate(0 ${-h - 14 - flyOff})`, display: "none" }, g);
      k.mk("rect", { x: -14, y: -8, width: 28, height: 11.5, class: "chance-bg" }, chG);
      const chance = k.mk("text", { y: 1, class: "chance" }, chG);
      if (d.boss) { g.classList.add("bossfoe"); const nm = k.mk("text", { y: -h - 24, class: "bossname" }, g); nm.textContent = d.name; }
      const lv = f.lv || 1;
      if (lv > 1) { const t2 = k.mk("text", { x: bw / 2 + 4, y: -h + 2, class: "foelv" }, g); t2.textContent = "úr. " + lv; }
      return { id: i, type: f.type, d, lv, x: f.x, y: f.y, hp: f.hp || d.hp, maxhp: f.hp || d.hp, dmg: f.dmg || d.dmg, rdmg: f.rdmg || d.rdmg, spd: d.spd, bw, loot: f.loot, npc: f.npc, g, fl, im, fill, chance, chG, alive: true, stun: 0 };
    });
    const fk = (f) => k.key(f.x, f.y);
    foes.forEach((f) => k.blocked.add(fk(f)));
    const live = () => foes.filter((f) => f.alive);
    function placeFoe(f, anim) {
      f.g.style.transition = anim ? "transform .2s linear" : "none";
      f.g.style.transform = `translate(${f.x * k.C + k.C / 2}px, ${k.WALL + f.y * k.C + k.C - 2}px)`;
      f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
      f.fill.setAttribute("width", Math.max(0, f.bw * f.hp / f.maxhp));
    }
    foes.forEach((f) => placeFoe(f));
    const center = (x, y) => [x * k.C + k.C / 2, k.WALL + y * k.C + k.C / 2];
    function floater(x, y, text, cls) {
      const [cx, cy] = center(x, y); const t = k.mk("text", { x: cx, y: cy - 30, class: "fl " + (cls || "") }, fx); t.textContent = text;
      setTimeout(() => t.remove(), 1100);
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
      if (throwing) { const d = dist(f); return d > BOMB_RANGE ? 0 : Math.max(20, Math.min(90, Math.round(88 - d * 5 + (st.aim || 0) / 2))); }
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
      if (phase !== "player" || ap < 1 || over) return;
      computeReach();
      Object.keys(reach).forEach((kk) => { if (!reach[kk]) return; const [x, y] = kk.split(",").map(Number); k.mk("rect", { x: x * k.C + 2, y: k.WALL + y * k.C + 2, width: k.C - 4, height: k.C - 4, class: "mvtile" }, rng); });
    }
    const atkCost = () => throwing ? THROW : wpn().ap;
    function paintChances() {
      live().forEach((f) => {
        const show = phase === "player" && ap >= atkCost();
        const c = chance(f);
        if (f.chG) f.chG.setAttribute("display", show ? "" : "none");
        f.chance.textContent = show ? (c ? c + " %" : "×") : "";
        f.chance.classList.toggle("far", !c);
        f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
      });
    }
    function status() {
      const full = Math.max(0, Math.min(10, Math.ceil(10 * hp / st.maxhp)));
      const hearts = `<span class="fhp">${"♥".repeat(full)}<i>${"♥".repeat(10 - full)}</i></span>`;
      const pips = `<span class="fap">${"●".repeat(Math.max(0, ap))}<i>${"●".repeat(Math.max(0, AP_MAX - ap))}</i></span>`;
      const w = wpn(), am = throwing ? `láhve ${bombs}` : w.melee ? "na blízko" : `náboje ${mags[w.id]}/${w.mag}`;
      return `${hearts} ${hp}/${st.maxhp} · ${throwing ? "Zápalná láhev" : A.esc(w.name)} · ${am}<br>AP ${pips} ${ap}/${AP_MAX}`;
    }
    function hintText() {
      if (throwing) return `Klepni na nepřítele: hod za ${THROW} AP zasáhne i čtverce kolem. Dostřel ${BOMB_RANGE}.`;
      const w = wpn();
      return w.melee ? `Krok = 1 AP. ${w.name}: úder ${w.ap} AP, jen na sousední čtverec (× = moc daleko).` : `Krok = 1 AP. Klepni na nepřítele: výstřel ${w.ap} AP, mířený ${w.apAim} AP. Dostřel ${w.range}.`;
    }
    function playerPanel(msg) {
      if (over) return;
      if (ap < 1) return endTurn();
      A.setPanel({ html: (msg ? A.esc(msg) + "<br>" : "") + status(), inner: true, hint: hintText() });
      const box = A.choicesEl;
      const bar = document.createElement("div"); bar.className = "wbar";
      W.forEach((w, i) => {
        const b = document.createElement("button"); b.className = "wsel" + (i === wi && !throwing ? " on" : "");
        b.innerHTML = `<img src="${w.icon}" alt=""><small>${A.esc(w.name)}${w.melee ? "" : ` ${mags[w.id]}/${w.mag}`}</small>`;
        b.onclick = (e) => { e.stopPropagation(); wi = i; throwing = false; closeMenu(); A.speak(w.say || "OK."); playerPanel(); };
        bar.appendChild(b);
      });
      if (bombs > 0) {
        const b = document.createElement("button"); b.className = "wsel" + (throwing ? " on" : "");
        b.innerHTML = `<img src="art/ico/firebomb.webp" alt=""><small>Láhev ×${bombs}</small>`;
        b.onclick = (e) => { e.stopPropagation(); throwing = !throwing; closeMenu(); playerPanel(); };
        bar.appendChild(b);
      }
      box.appendChild(bar);
      const w = wpn();
      if (!throwing && !w.melee && mags[w.id] < w.mag && ap >= RELOAD) { const b = btn(`Přebít (${mags[w.id]}/${w.mag}) · ${RELOAD} AP`, "reload"); b.onclick = (e) => { e.stopPropagation(); reload(); }; box.appendChild(b); }
      const e2 = btn("Konec tahu", "endt"); e2.onclick = (e) => { e.stopPropagation(); endTurn(); }; box.appendChild(e2);
      drawRange(); paintChances();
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
        if (ap < THROW) return A.toast("Nemám dost AP na hod.");
        if (!c) return A.toast("Moc daleko na hod.");
        return throwAt(f, c);
      }
      if (ap < w.ap) { A.toast("Nemám dost AP."); return; }
      if (!c) { A.toast(w.melee ? "Musím k němu blíž (sousední čtverec)." : "Moc daleko pro tuhle zbraň."); return; }
      if (!w.melee && mags[w.id] <= 0) { A.toast("Prázdný zásobník. Přebij."); return; }
      const weak = st.crit && st.crit(f.type);
      const opts = w.melee
        ? [["body", "Úder", c, w.ap, w.stun ? `omráčí v ${w.stun} %` : "běžná rána"], ["head", "Do hlavy", Math.max(5, c - 20 + (weak ? 15 : 0)), w.apAim, weak ? "2× poškození · vím, kam mířit" : "2× poškození"]]
        : [["body", "Trup", c, w.ap, "běžná rána"], ["head", "Hlava", Math.max(5, c - 25 + (weak ? 15 : 0)), w.apAim, weak ? "2× poškození · vím, kam mířit" : "2× poškození"], ["legs", "Nohy", Math.max(5, c - 10), w.apAim, "zpomalí ho"]];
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
    function hurt(f, dmg, part, crit, blocked) {
      if (part === "legs") { f.spd = Math.max(1, f.spd - 2); }
      f.hp -= dmg; f.im.classList.add("hit"); setTimeout(() => f.im.classList.remove("hit"), 300);
      floater(f.x, f.y, (crit ? "do hlavy! " : part === "legs" ? "kulhá! " : blocked ? "pancíř! " : "") + "−" + dmg, "dmg"); placeFoe(f);
      if (f.hp <= 0) {
        f.alive = false; k.blocked.delete(fk(f)); f.g.classList.add("dead"); f.chance.textContent = ""; if (f.chG) f.chG.setAttribute("display", "none");
        setTimeout(() => { f.g.remove(); A.onKill && A.onKill(f); }, 900);
        return true;
      }
      return false;
    }
    function attack(f, part, p, cost) {
      const w = wpn();
      ap -= cost; rng.innerHTML = ""; turnToward(f); paintChances();
      if (!w.melee) {
        mags[w.id]--;
        if (Math.random() < (w.jam || 0)) {
          A.speak("Click."); A.beep && A.beep(220, 120); floater(k.pos.x, k.pos.y, "CVAK!", "jam");
          A.setPanel({ html: A.esc("Cvak! Zasekla se. Slova zbraně mi slábnou, testík v dílně ji vyčistí.") + "<br>" + status(), inner: true, hint: "" });
          return setTimeout(() => playerPanel(), 1300);
        }
      }
      const hit = Math.random() * 100 < p;
      const [px, py] = center(k.pos.x, k.pos.y), [tx, ty] = center(f.x, f.y);
      if (k.rig) k.rig.playAttack(w.id, px, py + k.C / 2 - 4, tx, ty + k.C / 2 - 4, fx);
      A.beep && A.beep(w.melee ? 140 : 90, 90); floater(k.pos.x, k.pos.y, w.sound || "BANG!", "bang");
      setTimeout(() => {
        if (!hit) { floater(f.x, f.y, "vedle", "miss"); A.setPanel({ html: "Vedle.<br>" + status(), inner: true, hint: "" }); return setTimeout(() => playerPanel(), 900); }
        let dmg = w.dmg; const crit = part === "head";
        if (crit) dmg *= 2;
        const blocked = !crit && f.d.armor ? Math.min(dmg - 1, f.d.armor) : 0; dmg -= blocked;
        const dead = hurt(f, dmg, part, crit, blocked);
        let msg = crit ? "Zásah do hlavy!" : part === "legs" ? "Zásah do nohy. Bude pomalejší." : "Zásah!";
        if (!dead && w.stun && Math.random() * 100 < w.stun && !f.d.boss) { f.stun = 1; floater(f.x, f.y, "omráčený", "miss"); msg += " Je omráčený."; }
        if (!live().length) return setTimeout(win, 1100);
        A.setPanel({ html: A.esc(msg) + "<br>" + status(), inner: true, hint: "" });
        setTimeout(() => playerPanel(), 900);
      }, 350);
    }
    function throwAt(f, p) {
      ap -= THROW; bombs--; A.useBomb && A.useBomb(); rng.innerHTML = ""; turnToward(f);
      let tx = f.x, ty = f.y, missed = false;
      if (Math.random() * 100 >= p) { const dd = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)]; tx += dd[0]; ty += dd[1]; missed = true; }
      const [px, py] = center(k.pos.x, k.pos.y), [cx, cy] = center(tx, ty);
      A.beep && A.beep(400, 80); floater(k.pos.x, k.pos.y, "PFF!", "bang");
      const onBoom = () => {
        if (missed) floater(tx, ty, "vedle!", "miss");
        A.beep && A.beep(70, 260); floater(tx, ty, "BUM!", "bang");
        let n = 0;
        live().forEach((o) => { if (Math.abs(o.x - tx) + Math.abs(o.y - ty) <= 1) { n++; hurt(o, BOMB_DMG, "body", false, 0); } });
        if (bombs <= 0) throwing = false;
        if (!live().length) return setTimeout(win, 1100);
        A.setPanel({ html: A.esc(n ? `Oheň zasáhl ${n}.` : "Láhev minula.") + "<br>" + status(), inner: true, hint: "" });
        setTimeout(() => playerPanel(), 1000);
      };
      if (k.rig) k.rig.playThrow(px, py + k.C / 2 - 4, cx, cy, fx, onBoom);
      else setTimeout(() => { const boom = k.mk("circle", { cx, cy, r: 6, class: "boom" }, fx); setTimeout(() => boom.remove(), 900); onBoom(); }, 400);
    }
    function reload() { const w = wpn(); ap -= RELOAD; mags[w.id] = w.mag; A.speak("Load."); floater(k.pos.x, k.pos.y, "KLIK-KLAK", "saved"); A.setPanel({ html: "Přebito.<br>" + status(), inner: true, hint: "" }); rng.innerHTML = ""; setTimeout(() => playerPanel(), 700); }
    // nepřítel vidí hráče přes překážky? (pro střelbu nepřátel: stejná přímka)
    function foeSees(f) { return f.d.fly || !covered(f); }
    function endTurn() {
      if (over) return;
      phase = "enemy"; rng.innerHTML = ""; closeMenu(); paintChances();
      A.setPanel({ html: "Tah nepřátel…<br>" + status(), inner: true, hint: "" });
      const list = live(); let i = 0;
      const next = () => {
        if (over) return;
        if (i >= list.length) { phase = "player"; ap = AP_MAX; return playerPanel(); }
        const f = list[i++]; if (!f.alive) return next();
        if (f.stun) { f.stun = 0; floater(f.x, f.y, "zmatený", "miss"); return setTimeout(next, 400); }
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
            if (adjacentTo(f) && !f.d.range) return setTimeout(() => bite(f, next), 200);
            const md2 = Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y);
            if (f.d.range && md2 <= f.d.range && foeSees(f) && s < f.spd) return setTimeout(() => rangedHit(f, next), 200);
            return setTimeout(next, 250);
          }
          const ox = f.x, oy = f.y;
          f.x = steps[s][0]; f.y = steps[s][1]; s++; placeFoe(f, true);
          if (root.ANIM) {
            root.ANIM.stepFoe(f.im, f.type, s);
            if (!f.d.fly) { const [dx0, dy0] = center(ox, oy); root.ANIM.spawnDust(k.dustg || fx, dx0, dy0 + k.C / 2 - 4); }
          }
          // střelec se zastaví, jakmile má výhled a je v dosahu
          if (f.d.range && Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y) <= f.d.range && foeSees(f)) { k.blocked.add(fk(f)); return setTimeout(() => rangedHit(f, next), 260); }
          setTimeout(step, 210);
        };
        step();
      };
      setTimeout(next, 400);
    }
    function rangedHit(f, then) {
      f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
      const [fx0, fy0] = center(f.x, f.y), [px0, py0] = center(k.pos.x, k.pos.y);
      if (root.ANIM) root.ANIM.foeShoot(f.type, fx0, fy0 + k.C / 2 - 4, px0, py0 + k.C / 2 - 4, fx);
      floater(f.x, f.y, f.d.rsfx || "PSST!", "bang"); A.beep && A.beep(300, 60);
      setTimeout(() => {
        if (Math.random() * 100 >= f.d.racc) { floater(k.pos.x, k.pos.y, "vedle", "miss"); A.setPanel({ html: A.esc(`${f.d.name} ${f.d.rverb || "střílí"}. Vedle.`) + "<br>" + status(), inner: true, hint: "" }); return setTimeout(then, 650); }
        let dmg = f.rdmg, saved = false;
        if (st.armor && Math.random() < (st.armorRel || 0)) { dmg = Math.max(1, dmg - st.armor); saved = true; }
        hp -= dmg; k.me.classList.add("hurt"); setTimeout(() => k.me.classList.remove("hurt"), 400);
        floater(k.pos.x, k.pos.y, "−" + dmg, "ouch"); A.beep && A.beep(150, 140);
        A.setPanel({ html: A.esc(`${f.d.name} ${f.d.rverb || "střílí"} a trefil mě${saved ? ", vesta ubrala" : ""}!`) + "<br>" + status(), inner: true, hint: f.d.fly ? "Dron létá: kryt před ním nepomůže." : "Za překážkou mě nevidí." });
        if (hp <= 0) return setTimeout(lose, 900);
        setTimeout(then, 700);
      }, 300);
    }
    function bite(f, then) {
      let dmg = f.dmg, saved = false;
      if (st.armor && Math.random() < (st.armorRel || 0)) { dmg = Math.max(1, dmg - st.armor); saved = true; }
      const [fx0, fy0] = center(f.x, f.y), [px0, py0] = center(k.pos.x, k.pos.y);
      if (root.ANIM) root.ANIM.foeMelee(f.im, fx0, fy0 + k.C / 2 - 4, px0, py0 + k.C / 2 - 4, fx, !!f.d.human);
      else { f.im.classList.add("lunge"); setTimeout(() => f.im.classList.remove("lunge"), 350); }
      hp -= dmg;
      k.me.classList.add("hurt"); setTimeout(() => k.me.classList.remove("hurt"), 400);
      floater(k.pos.x, k.pos.y, "−" + dmg, "ouch");
      A.beep && A.beep(150, 140);
      const verb = f.d.human ? "Udeřil mě" : "Kousl mě";
      A.setPanel({ html: A.esc(saved ? `${verb}. Vesta ubrala.` : `${verb}!`) + "<br>" + status(), inner: true, hint: "" });
      if (hp <= 0) return setTimeout(lose, 900);
      setTimeout(then, 650);
    }
    function cleanup() { closeMenu(); over = true; S.fight = null; S.walking2 = false; foes.forEach((f) => k.blocked.delete(fk(f))); lay.remove(); rng.remove(); setTimeout(() => fx.remove(), 1200); }
    function win() { cleanup(); A.onWin && A.onWin(hp, W[wi].id); }
    function lose() { cleanup(); A.onLose && A.onLose(); }

    S.fight = { tap }; S.busy = false;
    A.onSee && foes.forEach((f) => A.onSee(f.type));
    playerPanel(cfg.intro);
    return { stop: cleanup };
  }
  root.FIGHT = { start };
})(window);
