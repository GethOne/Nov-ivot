/* Tahový boj na čtvercích (na stejné mřížce, po které se chodí), inspirovaný Falloutem 1 a 2. FIGHT.start(scene, cfg).
   Tah hráče: 8 akčních bodů (AP). Krok = 1 AP, výstřel = 4 AP, mířený výstřel (hlava, nohy) = 5 AP, přebití = 2 AP.
   Klepnutí na nepřítele ukáže nabídku: trup / hlava (menší šance, dvojité poškození) / nohy (zpomalí ho).
   Šance na zásah klesá se vzdáleností a za překážkou (kryt). Zbraň se může zaseknout (spolehlivost = jak dobře znám její slova).
   Tah nepřátel: přiběhnou a koušou. Vesta ubere poškození (když „povolí“ podle spolehlivosti).
   cfg = { foes: [{type, x, y}], stats: {hp, maxhp, dmg, mag, jam, aim, armor, armorRel, crit(type)}, api: {...} } */
(function (root) {
  "use strict";
  const COST = { shot: 4, aimed: 5, reload: 2 };
  function start(scene, cfg) {
    const k = scene.kit, S = k.S, A = cfg.api, st = cfg.stats, FOES = root.FOES, AP_MAX = st.ap || 8;
    const lay = k.mk("g", { id: "fightg" }); k.svg.insertBefore(lay, k.me);
    const rng = k.mk("g", { id: "rangeg" }); k.svg.insertBefore(rng, lay);
    const fx = k.mk("g", { id: "fxg" }, k.svg);
    let hp = st.hp, ammo = st.mag, phase = "player", ap = AP_MAX, over = false, menu = null;
    const foes = cfg.foes.map((f, i) => {
      const d = FOES[f.type], g = k.mk("g", { class: "foe" }, lay);
      const w = d.w || 60, h = d.h || 48, bw = d.boss ? 44 : 24;
      const fl = k.mk("g", {}, g); const im = k.mk("image", { href: d.img, x: -w / 2, y: 4 - h, width: w, height: h }, fl);
      const bar = k.mk("g", { transform: `translate(${-bw / 2} ${-h - 2})` }, g); k.mk("rect", { width: bw, height: d.boss ? 5 : 4, class: "hpbg" }, bar);
      const fill = k.mk("rect", { width: bw, height: d.boss ? 5 : 4, class: "hpfill" }, bar);
      const chance = k.mk("text", { y: -h - 6, class: "chance" }, g);
      if (d.boss) { g.classList.add("bossfoe"); const nm = k.mk("text", { y: -h - 16, class: "bossname" }, g); nm.textContent = d.name; }
      const lv = f.lv || 1;
      if (lv > 1) { const t2 = k.mk("text", { x: bw / 2 + 4, y: -h + 2, class: "foelv" }, g); t2.textContent = "úr. " + lv; }
      return { id: i, type: f.type, d, lv, x: f.x, y: f.y, hp: f.hp || d.hp, maxhp: f.hp || d.hp, dmg: f.dmg || d.dmg, rdmg: f.rdmg || d.rdmg, spd: d.spd, bw, loot: f.loot, g, fl, im, fill, chance, alive: true };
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
      let x0 = k.pos.x, y0 = k.pos.y; const x1 = f.x, y1 = f.y, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      while (!(x0 === x1 && y0 === y1)) {
        const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
        if (x0 === x1 && y0 === y1) break;
        if (k.blocked.has(k.key(x0, y0)) && !foes.some((o) => o.alive && o.x === x0 && o.y === y0)) return true;
      }
      return false;
    }
    function chance(f) {
      const d = Math.hypot(f.x - k.pos.x, f.y - k.pos.y);
      return Math.max(10, Math.min(95, Math.round(92 - (d - 1) * 7 + (st.aim || 0) - (covered(f) ? 25 : 0))));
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
    function paintChances() { live().forEach((f) => { f.chance.textContent = phase === "player" && ap >= COST.shot ? chance(f) + " %" : ""; f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : ""); }); }
    function status() {
      const hearts = `<span class="fhp">${"♥".repeat(Math.max(0, Math.ceil(hp / 2)))}<i>${"♥".repeat(Math.max(0, Math.ceil(st.maxhp / 2) - Math.ceil(hp / 2)))}</i></span>`;
      const pips = `<span class="fap">${"●".repeat(Math.max(0, ap))}<i>${"●".repeat(Math.max(0, AP_MAX - ap))}</i></span>`;
      return `${hearts} ${hp}/${st.maxhp} · náboje ${ammo}/${st.mag}<br>AP ${pips} ${ap}/${AP_MAX}`;
    }
    function playerPanel(msg) {
      if (over) return;
      if (ap < 1) return endTurn();
      A.setPanel({ html: (msg ? A.esc(msg) + "<br>" : "") + status(), inner: true, hint: "Krok = 1 AP (světlé čtverce). Klepni na psa: výstřel 4 AP, mířený na hlavu nebo nohy 5 AP." });
      const box = A.choicesEl;
      if (ammo < st.mag && ap >= COST.reload) { const b = btn(`Přebít (${ammo}/${st.mag}) · 2 AP`, "reload"); b.onclick = (e) => { e.stopPropagation(); reload(); }; box.appendChild(b); }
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
    // nabídka výstřelu jako ve Falloutu: kam mířit, šance a cena v AP
    function aimMenu(f) {
      if (ap < COST.shot) { A.toast("Nemám dost AP na výstřel."); return; }
      if (ammo <= 0) { A.toast("Prázdný zásobník. Přebij."); return; }
      const c = chance(f), weak = st.crit && st.crit(f.type);
      const opts = [["body", "Trup", c, COST.shot, "běžná rána"], ["head", "Hlava", Math.max(5, c - 25 + (weak ? 15 : 0)), COST.aimed, weak ? "2× poškození · vím, kam mířit" : "2× poškození"], ["legs", "Nohy", Math.max(5, c - 10), COST.aimed, "zpomalí ho"]];
      const box = k.svg.parentElement, m = k.svg.getScreenCTM(), r = box.getBoundingClientRect(), pt = k.svg.createSVGPoint();
      pt.x = f.x * k.C + k.C / 2; pt.y = k.WALL + f.y * k.C; const cc = pt.matrixTransform(m);
      menu = document.createElement("div"); menu.className = "acts aim" + (f.y < 3 ? " below" : "");
      menu.style.left = Math.max(90, Math.min(r.width - 90, cc.x - r.left)) + "px"; menu.style.top = (cc.y - r.top + (f.y < 3 ? k.C * 1.1 : 0)) + "px";
      opts.forEach(([id, label, p, cost, note]) => {
        const b = document.createElement("button"); b.disabled = ap < cost;
        b.innerHTML = `<img src="${k.ART}ico/aim.webp" alt=""><span>${label} <b>${p} %</b></span><small>${cost} AP · ${note}</small>`;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); closeMenu(); shoot(f, id, p, cost); });
        menu.appendChild(b);
      });
      box.appendChild(menu);
    }
    function shoot(f, part, p, cost) {
      ap -= cost; rng.innerHTML = ""; turnToward(f); paintChances();
      ammo--;
      if (Math.random() < (st.jam || 0)) {
        A.speak("Click."); A.beep && A.beep(220, 120); floater(k.pos.x, k.pos.y, "CVAK!", "jam");
        A.setPanel({ html: A.esc("Cvak! Zasekla se. Slova zbraně mi slábnou, testík v dílně ji vyčistí.") + "<br>" + status(), inner: true, hint: "" });
        return setTimeout(() => playerPanel(), 1300);
      }
      const hit = Math.random() * 100 < p;
      A.beep && A.beep(90, 90); floater(k.pos.x, k.pos.y, "BANG!", "bang");
      setTimeout(() => {
        if (!hit) { floater(f.x, f.y, "vedle", "miss"); A.setPanel({ html: "Vedle.<br>" + status(), inner: true, hint: "" }); return setTimeout(() => playerPanel(), 900); }
        let dmg = st.dmg; const crit = part === "head";
        if (crit) dmg *= 2;
        const blocked = !crit && f.d.armor ? Math.min(dmg - 1, f.d.armor) : 0; dmg -= blocked;
        if (part === "legs") { f.spd = Math.max(1, f.spd - 2); }
        f.hp -= dmg; f.im.classList.add("hit"); setTimeout(() => f.im.classList.remove("hit"), 300);
        floater(f.x, f.y, (crit ? "do hlavy! " : part === "legs" ? "kulhá! " : blocked ? "pancíř! " : "") + "−" + dmg, "dmg"); placeFoe(f);
        if (f.hp <= 0) {
          f.alive = false; k.blocked.delete(fk(f)); f.g.classList.add("dead"); f.chance.textContent = "";
          setTimeout(() => { f.g.remove(); A.onKill && A.onKill(f); }, 900);
          if (!live().length) return setTimeout(win, 1100);
        }
        A.setPanel({ html: A.esc(crit ? "Zásah do hlavy!" : part === "legs" ? "Zásah do nohy. Bude pomalejší." : "Zásah!") + "<br>" + status(), inner: true, hint: "" });
        setTimeout(() => playerPanel(), 900);
      }, 350);
    }
    function reload() { ap -= COST.reload; ammo = st.mag; A.speak("Load."); A.setPanel({ html: "Přebito.<br>" + status(), inner: true, hint: "" }); rng.innerHTML = ""; setTimeout(() => playerPanel(), 700); }
    function adjacentTo(f) { return Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y) === 1; }
    function endTurn() {
      if (over) return;
      phase = "enemy"; rng.innerHTML = ""; closeMenu(); paintChances();
      A.setPanel({ html: "Tah nepřátel…<br>" + status(), inner: true, hint: "" });
      const list = live(); let i = 0;
      const next = () => {
        if (over) return;
        if (i >= list.length) { phase = "player"; ap = AP_MAX; return playerPanel(); }
        const f = list[i++]; if (!f.alive) return next();
        if (adjacentTo(f)) return bite(f, next);
        // útok na dálku (boss): když vidí a je v dosahu, střílí místo běhu
        const dist = Math.abs(f.x - k.pos.x) + Math.abs(f.y - k.pos.y);
        if (f.d.range && dist <= f.d.range && !covered(f)) return rangedHit(f, next);
        k.blocked.delete(fk(f));
        const goals = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [k.pos.x + dx, k.pos.y + dy]).filter(([x, y]) => k.free(x, y));
        const path = k.bfs({ x: f.x, y: f.y }, goals) || [];
        const steps = path.slice(0, f.spd);
        let s = 0;
        const step = () => {
          if (s >= steps.length) { k.blocked.add(fk(f)); return adjacentTo(f) ? setTimeout(() => bite(f, next), 200) : setTimeout(next, 250); }
          f.x = steps[s][0]; f.y = steps[s][1]; s++; placeFoe(f, true); setTimeout(step, 210);
        };
        step();
      };
      setTimeout(next, 400);
    }
    function rangedHit(f, then) {
      f.fl.setAttribute("transform", k.pos.x > f.x ? "scale(-1 1)" : "");
      floater(f.x, f.y, "PSST!", "bang"); A.beep && A.beep(300, 60);
      setTimeout(() => {
        if (Math.random() * 100 >= f.d.racc) { floater(k.pos.x, k.pos.y, "vedle", "miss"); A.setPanel({ html: A.esc(`${f.d.name} střílí hřebíky. Vedle.`) + "<br>" + status(), inner: true, hint: "" }); return setTimeout(then, 650); }
        let dmg = f.rdmg, saved = false;
        if (st.armor && Math.random() < (st.armorRel || 0)) { dmg = Math.max(1, dmg - st.armor); saved = true; }
        hp -= dmg; k.me.classList.add("hurt"); setTimeout(() => k.me.classList.remove("hurt"), 400);
        floater(k.pos.x, k.pos.y, dmg ? "−" + dmg : "vesta!", dmg ? "ouch" : "saved"); A.beep && A.beep(150, 140);
        A.setPanel({ html: A.esc(`${f.d.name} mě trefil hřebíkem${saved ? ", vesta ubrala" : ""}!`) + "<br>" + status(), inner: true, hint: "Za překážkou (auto, kontejner) mě nevidí." });
        if (hp <= 0) return setTimeout(lose, 900);
        setTimeout(then, 700);
      }, 300);
    }
    function bite(f, then) {
      let dmg = f.dmg, saved = false;
      if (st.armor && Math.random() < (st.armorRel || 0)) { dmg = Math.max(1, dmg - st.armor); saved = true; }
      hp -= dmg; f.im.classList.add("lunge"); setTimeout(() => f.im.classList.remove("lunge"), 350);
      k.me.classList.add("hurt"); setTimeout(() => k.me.classList.remove("hurt"), 400);
      floater(k.pos.x, k.pos.y, dmg ? "−" + dmg : "vesta!", dmg ? "ouch" : "saved");
      A.beep && A.beep(150, 140);
      A.setPanel({ html: A.esc(saved ? (dmg ? "Kousl mě. Vesta ubrala." : "Kousl mě, ale vesta vydržela.") : "Kousl mě!") + "<br>" + status(), inner: true, hint: "" });
      if (hp <= 0) return setTimeout(lose, 900);
      setTimeout(then, 650);
    }
    function cleanup() { closeMenu(); over = true; S.fight = null; S.walking2 = false; foes.forEach((f) => k.blocked.delete(fk(f))); lay.remove(); rng.remove(); setTimeout(() => fx.remove(), 1200); }
    function win() { cleanup(); A.onWin && A.onWin(hp); }
    function lose() { cleanup(); A.onLose && A.onLose(); }

    S.fight = { tap }; S.busy = false;
    A.onSee && foes.forEach((f) => A.onSee(f.type));
    playerPanel(cfg.intro);
    return { stop: cleanup };
  }
  root.FIGHT = { start };
})(window);
