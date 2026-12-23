/* Bunkr jako kreslený komiks: pozadí je obrázek (art/room.webp), postava jsou sprity (art/man_*.webp).
   Pohyb po čtvercích klepnutím, předměty spouštějí věty. WALK.mount(svg, room) vrátí ovladač { begin(api), stop() }.
   Data místnosti jsou v episodes/ep1.js (ROOM1), rozhraní api dodává game.js.
   Pohled: zadní zeď (2 řádky, nejde po ní chodit) a podlaha 9 x 8 dlaždic. Předměty na zdi mají y = -2 nebo -1. */
(function (root) {
  "use strict";
  const C = 40, NS = "http://www.w3.org/2000/svg";
  const ART = "art/";
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); if (parent) parent.appendChild(n); return n; };

  // ---------- zvětšeniny: kreslené panely ----------
  function detailSvg(room, o) {
    const kind = o.self ? "self" : (o.kind || "box");
    return `<img src="${ART}cu/${kind}.webp" alt="">`;
  }
  const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"];
  function keypadSvg(txt) {
    const keys = KEYS.map((k, i) => `<g class="kk" data-k="${k}"><rect x="${80 + (i % 3) * 140}" y="${210 + Math.floor(i / 3) * 120}" width="120" height="100" fill="transparent"/></g>`).join("");
    return `<svg viewBox="0 0 900 720" aria-hidden="true"><image href="${ART}cu/keypad.webp" width="900" height="720"/>
      <text id="kpDisp" x="300" y="152" text-anchor="middle" font-size="86" fill="#d8ad56" stroke="#121116" stroke-width="4" paint-order="stroke" letter-spacing="30" font-family="Shantell Sans, sans-serif" font-weight="800">${txt}</text>${keys}</svg>`;
  }

  function mount(svg, room) {
    const COLS = room.cols || 9, ROWS = room.rows || 8, WALL_ROWS = room.wallRows || 2, WALL = WALL_ROWS * C;
    const px = (o) => ({ x: o.x * C, y: WALL + o.y * C, w: o.w * C, h: o.h * C });
    svg.innerHTML = ""; svg.setAttribute("viewBox", `0 0 ${COLS * C} ${WALL + ROWS * C}`);
    if (svg.parentElement) {
      const ratio = COLS / (ROWS + WALL_ROWS);
      svg.parentElement.style.aspectRatio = `${COLS} / ${ROWS + WALL_ROWS}`;
      svg.parentElement.style.width = `min(100%, calc(55dvh * ${ratio.toFixed(3)}))`;
    }
    const scene = mk("g", { id: "scene" }, svg);
    mk("image", { href: ART + (room.bg || "room.webp"), x: 0, y: 0, width: COLS * C, height: WALL + ROWS * C, preserveAspectRatio: "none" }, scene);
    const taken = new Set(room.taken || []);
    // díl (o.part) po sebrání zmizí; věc ve scéně (o.pick) zůstane, jen už se z ní nedá nic vzít
    const objs = room.objects.filter((o) => !(o.part && taken.has(o.id))).map((o) => Object.assign({ seen: false, picked: taken.has(o.id) }, o));
    // předměty k sebrání (díly): samostatné obrázky, po sebrání zmizí
    const sprites = {};
    const tallImg = (o) => {
      const g = mk("g", { class: "npcwrap" }, scene);
      mk("ellipse", { cx: o.x * C + C / 2, cy: WALL + o.y * C + C - 2, rx: 14, ry: 4.5, fill: "rgba(8,8,12,.56)" }, g);
      mk("image", { href: ART + o.img, x: o.x * C + C / 2 - 24, y: WALL + o.y * C + C + 4 - 76, width: 48, height: 76, class: "npcimg" }, g);
      return g;
    };
    objs.filter((o) => o.img).forEach((o) => {
      if (o.tall) { sprites[o.id] = tallImg(o); return; }
      const im = mk("image", { href: ART + o.img, x: o.x * C - 4, y: WALL + o.y * C - 10, width: C + 8, height: C + 8, class: o.go ? "exitimg" : o.corpse ? "corpse" : "pickup" }, scene);
      if (o.flip) im.setAttribute("transform", `translate(${2 * o.x * C + C} 0) scale(-1 1)`);
      sprites[o.id] = im;
    });
    // značky: žlutá jiskra = ještě jsem na to nesáhl, tlumená fajfka = už prozkoumáno (pamatuje si to i po odchodu)
    const marks = {}, seen0 = new Set(room.seen || []);
    // co se s věcí dá ještě udělat: sebrat (ručička), prohledat (lupa)
    const canPick = (o) => (o.part || o.pick) && !o.picked && !o.gone;
    const canSearch = (o) => o.corpse && !o.searched;
    function drawMark(o, seen) {
      if (marks[o.id]) marks[o.id].remove();
      const p = px(o), x = p.x + p.w - 13, y = o.tall ? Math.max(8, p.y - 38) : o.y < 0 ? p.y + 24 : Math.max(WALL + 8, p.y - 2);
      const g = mk("g", { transform: `translate(${x} ${y})` }, svg);
      if (seen && (canPick(o) || canSearch(o))) mk("image", { href: ART + "ico/" + (canPick(o) ? "hand" : "search") + ".webp", x: -8, y: -8, width: 16, height: 16, class: "seenmark act" }, mk("g", { class: "mark" }, g));
      else if (seen) mk("image", { href: ART + "ico/check.webp", x: -7, y: -7, width: 14, height: 14, class: "seenmark" }, g);
      else mk("image", { href: ART + "ico/sparkle.webp", x: -9, y: -9, width: 18, height: 18 }, mk("g", { class: "mark" }, g));
      marks[o.id] = g;
    }
    objs.filter((o) => o.say || o.dialogue || o.notebook || o.keypad || o.go || o.corpse || o.npc).forEach((o) => { if (seen0.has(o.id)) o.seen = true; drawMark(o, o.seen); });
    // stopy cesty, prach pod kroky, hráč (kloubová S.T.A.L.K.E.R. postava z anim.js)
    const pathg = mk("g", { id: "pathg" }, svg);
    const dustg = mk("g", { id: "dustg" }, svg);
    const me = mk("g", { id: "me" }, svg);
    const rig = root.ANIM ? root.ANIM.createPlayer(me) : null;
    const tileXY = (x, y) => ({ x: x * C, y: WALL + y * C });
    let view = "front", left = false, rafId = 0, walkDist = 0;
    const pos = { x: room.start[0], y: room.start[1] };
    const vis = { x: pos.x, y: pos.y };
    const placeXY = (fx, fy) => { me.style.transform = `translate(${(fx * C + C / 2).toFixed(2)}px, ${(WALL + fy * C + C - 4).toFixed(2)}px)`; };
    const place = (x, y) => { vis.x = x; vis.y = y; me.style.transition = "none"; placeXY(x, y); };
    const face = (v, frame, l) => {
      if (!rig) return;
      if (frame) rig.startWalk(v, l); else { rig.stopWalk(); rig.setPose(v, l); }
    };
    const stopAnim = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } };
    me.style.transition = "none"; place(pos.x, pos.y);

    // ---------- logika ----------
    const blocked = new Set();
    const key = (x, y) => x + "," + y;
    objs.forEach((o) => { if (o.block !== false && !o.part) for (let i = 0; i < o.w; i++) for (let j = 0; j < o.h; j++) if (o.y + j >= 0) blocked.add(key(o.x + i, o.y + j)); });
    const free = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !blocked.has(key(x, y));
    function bfs(from, goals) {
      const gs = new Set(goals.map((g) => key(g[0], g[1]))), q = [[from.x, from.y]], prev = { [key(from.x, from.y)]: null };
      while (q.length) {
        const [x, y] = q.shift();
        if (gs.has(key(x, y))) { const p = []; let k = key(x, y); while (k) { const [a, b] = k.split(",").map(Number); p.unshift([a, b]); k = prev[k]; } return p.slice(1); }
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, nk = key(nx, ny); if (free(nx, ny) && !(nk in prev)) { prev[nk] = key(x, y); q.push([nx, ny]); } });
      }
      return null;
    }
    const adjacent = (o) => {
      const t = [];
      for (let i = -1; i <= o.w; i++) for (let j = -1; j <= o.h; j++) {
        if ((i === -1 || i === o.w) === (j === -1 || j === o.h)) continue;
        if (free(o.x + i, o.y + j)) t.push([o.x + i, o.y + j]);
      }
      if (!t.length && o.y < 0) {
        for (let r = 1; r <= 4 && !t.length; r++) {
          for (let x = o.x - r; x < o.x + o.w + r; x++) {
            for (let y = 0; y <= r; y++) if (free(x, y)) t.push([x, y]);
          }
        }
      }
      return t;
    };
    const objAt = (x, y) => objs.find((o) => !o.gone && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);

    const S = { clues: {}, api: null, walking: 0, busy: false, done: new Set(), stopped: false, seenCount: 0 };
    function showPath(path) {
      pathg.innerHTML = "";
      path.forEach(([x, y], i) => {
        const t = tileXY(x, y), last = i === path.length - 1;
        const g = mk("g", { class: "ptile" + (last ? " last" : ""), "data-k": key(x, y), transform: `translate(${t.x + C / 2} ${t.y + C / 2})` }, pathg);
        if (last) mk("image", { href: ART + "ui/target.png", x: -15, y: -15, width: 30, height: 30 }, mk("g", { class: "pin" }, g));
        else mk("image", { href: ART + "ui/step.png", x: -6, y: -6, width: 12, height: 12 }, g);
      });
    }
    function turnTo(o) {   // otočit se k předmětu
      const cx = o.x + o.w / 2 - .5, cy = o.y + o.h / 2 - .5, dx = cx - pos.x, dy = cy - pos.y;
      if (Math.abs(dy) >= Math.abs(dx)) { view = dy < 0 ? "back" : "front"; left = false; } else { view = "side"; left = dx < 0; }
      face(view, 0, left);
    }
    function moveTo(path, then) {
      stopAnim();
      const id = ++S.walking;
      if (!path || !path.length) { face(view, 0, left); return then && then(); }
      const SPEED = S.fight ? 4.6 * (root.FIGHT_SPEED === 2 ? 2 : 1) : 4.6; // dlaždic za sekundu (v boji zrychluje podle 2×)
      let i = 0, lastT = 0, lastDust = Math.floor(walkDist);
      me.style.transition = "none";
      const tick = (now) => {
        if (id !== S.walking || S.stopped) { stopAnim(); if (rig) rig.stopWalk(); return; }
        const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
        lastT = now;
        let rem = SPEED * dt;
        while (rem > 0 && i < path.length) {
          const tx = path[i][0], ty = path[i][1];
          const dx = tx - vis.x, dy = ty - vis.y, d = Math.hypot(dx, dy);
          if (Math.abs(dx) >= Math.abs(dy) && Math.abs(dx) > 0.001) { view = "side"; left = dx < 0; }
          else if (Math.abs(dy) > 0.001) { view = dy < 0 ? "back" : "front"; left = false; }
          if (d <= rem) {
            vis.x = tx; vis.y = ty; pos.x = tx; pos.y = ty;
            rem -= d; walkDist += d;
            const dot = pathg.querySelector(`[data-k="${key(tx, ty)}"]`); if (dot && !dot.classList.contains("last")) dot.remove();
            i++;
          } else {
            vis.x += (dx / d) * rem; vis.y += (dy / d) * rem;
            walkDist += rem; rem = 0;
          }
        }
        placeXY(vis.x, vis.y);
        if (Math.floor(walkDist) > lastDust) {
          lastDust = Math.floor(walkDist);
          if (root.ANIM) root.ANIM.spawnDust(dustg, vis.x * C + C / 2, WALL + vis.y * C + C - 4);
        }
        if (i >= path.length) {
          rafId = 0; place(pos.x, pos.y); face(view, 0, left);
          setTimeout(() => { if (id === S.walking) pathg.innerHTML = ""; }, 220);
          return then && then();
        }
        if (rig && rig.setWalkPhase) rig.setWalkPhase(view, left, walkDist);
        else face(view, 1, left);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }
    function currentTile() {
      const rx = Math.round(vis.x), ry = Math.round(vis.y);
      return free(rx, ry) ? { x: rx, y: ry } : { x: pos.x, y: pos.y };
    }
    function onTap(e) {
      if (!S.api || S.stopped) return;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse()), tx = Math.floor(p.x / C), ty = Math.floor((p.y - WALL) / C);
      if (tx < 0 || tx >= COLS || ty < -WALL_ROWS || ty >= ROWS) return;
      if (S.fight) return S.fight.tap(tx, ty, e);          // tahový boj si klepnutí řeší sám (fight.js)
      if (S.passiveTap && S.passiveTap(tx, ty)) return;    // božský mód: klepnutí na mírumilovného nepřítele spustí útok
      closePanel();
      const o = e.target.closest && e.target.closest("#me") ? { self: true } : objAt(tx, ty);
      if (o && o.self) { stopAnim(); S.walking++; place(pos.x, pos.y); face("front", 0, false); view = "front"; return interact(room.self); }
      if (acts) { closeActs(); return; }
      const from = currentTile();
      if (o && (o.say || o.dialogue || o.notebook || o.keypad || o.go || o.exit || o.corpse || o.npc)) {
        const near = adjacent(o);
        if (!rafId && near.some((t) => t[0] === pos.x && t[1] === pos.y)) { S.walking++; turnTo(o); return interact(o); }
        let path = bfs(from, near);
        if (!path) return;
        if (!path.length && Math.hypot(from.x - vis.x, from.y - vis.y) > 0.05) path = [[from.x, from.y]];
        showPath(path); return moveTo(path, () => { turnTo(o); interact(o); });
      }
      if (!free(tx, ty)) return;
      let path = bfs(from, [[tx, ty]]);
      if (!path) return;
      if (!path.length) {
        if (Math.hypot(from.x - vis.x, from.y - vis.y) > 0.05) path = [[from.x, from.y]];
        else return;
      }
      showPath(path); moveTo(path);
    }
    svg.addEventListener("click", onTap);

    // ---------- interakce ----------
    const A = () => S.api;
    function idle() { A().setDetail && A().setDetail(null); const t = typeof room.idle === "function" ? room.idle() : room.idle; A().setPanel({ html: t || "", inner: true, hint: room.hint || "Klepni na čtverec a půjdu tam. Klepni na věc a prozkoumám ji. Jiskra = ještě neprozkoumané." }); if (A().idleExtra) A().idleExtra(objs); }
    function closePanel() { if (S.busy) { S.busy = false; idle(); } }
    function mark(o) { if (!o.seen && o.id && A() && A().onSeen) A().onSeen(o.id); o.seen = true; if (!o.id || !marks[o.id]) return; if (o.gone) { marks[o.id].remove(); delete marks[o.id]; } else drawMark(o, true); }
    // nabídka akcí u věci: oko (prozkoumat), ručička (sebrat), lupa (prohledat)
    let acts = null;
    function closeActs() { if (acts) { acts.remove(); acts = null; } }
    function showActs(o) {
      closeActs();
      const box = svg.parentElement, list = [];
      if (o.say) list.push(["eye", "Prozkoumat", () => { thing(o); }]);
      if (canPick(o)) list.push(["hand", "Sebrat", () => doPick(o)]);
      if (canSearch(o)) list.push(["search", "Prohledat", () => doSearch(o)]);
      if (list.length === 1 && list[0][0] === "eye") return thing(o);
      const p = px(o), m = svg.getScreenCTM(), r = box.getBoundingClientRect();
      const pt = svg.createSVGPoint(); pt.x = p.x + p.w / 2; pt.y = p.y + (o.y < 1 ? p.h : 0); const c = pt.matrixTransform(m);
      acts = document.createElement("div"); acts.className = "acts" + (o.y < 1 ? " below" : "");
      acts.style.left = Math.max(80, Math.min(r.width - 80, c.x - r.left)) + "px"; acts.style.top = (c.y - r.top) + "px";
      list.forEach(([ico, label, fn]) => {
        const b = document.createElement("button"); b.innerHTML = `<img src="${ART}ico/${ico}.webp" alt=""><span>${label}</span>`;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); closeActs(); fn(); });
        acts.appendChild(b);
      });
      box.appendChild(acts);
      A().setPanel({ html: A().esc(o.actText || "Co s tím udělám?"), inner: true, hint: "Oko = prozkoumat, ručička = sebrat, lupa = prohledat." });
    }
    function doPick(o) {
      const a = A(), items = o.part ? [o.item || o.id] : [].concat(o.pick);
      o.picked = true;
      if (root.VIBE) root.VIBE([15, 25, 22]);
      if (o.part) { o.gone = true; const sp = sprites[o.id]; if (sp) { sp.classList.add("taken"); setTimeout(() => sp.remove(), 600); } }
      mark(o); a.pick && a.pick(o, items);
    }
    function doSearch(o) { o.searched = true; if (root.VIBE) root.VIBE([14, 22, 18]); mark(o); A().search && A().search(o); }
    function removeObj(id) {
      const i = objs.findIndex((o) => o.id === id); if (i < 0) return;
      const o = objs[i]; objs.splice(i, 1);
      if (sprites[id]) { sprites[id].classList.add("taken"); const sp = sprites[id]; setTimeout(() => sp.remove(), 600); delete sprites[id]; }
      if (marks[id]) { marks[id].remove(); delete marks[id]; }
      if (o.block !== false && !o.part && o.y >= 0) for (let a = 0; a < o.w; a++) for (let b = 0; b < o.h; b++) blocked.delete(key(o.x + a, o.y + b));
    }
    function addObj(o) {
      o = Object.assign({ seen: false }, o); objs.push(o);
      if (o.img) sprites[o.id] = mk("image", { href: ART + o.img, x: o.x * C - 6, y: WALL + o.y * C - 6, width: C + 12, height: C + 12, class: o.corpse ? "corpse" : "pickup" }, scene);
      drawMark(o, o.seen); return o;
    }

    function interact(o) {
      if (!A()) return;
      if (o.needs && !S.done.has(o.needs)) { S.busy = true; return A().setPanel({ html: A().esc(o.blockedText || "Ještě ne."), inner: true, hint: "Klepni jinam" }); }
      if (root.VIBE) root.VIBE(10);
      S.busy = true; mark(o);
      if (o.npc) return A().talk && A().talk(o);
      if (o.finale && A().finale) return A().finale(o);
      if (canPick(o) || canSearch(o)) return showActs(o);
      if (o.exit) return A().leave && A().leave(o);
      if (o.go) return A().go && A().go(o);
      if (o.keypad && A().doorOpen && A().doorOpen()) return A().leave(o);
      if (o.notebook) return A().onNotebook();
      if (o.dialogue) return dialogue(room.dialogues[o.dialogue], o);
      if (o.keypad) return keypad(o);
      thing(o);
    }
    const insetTop = (o) => Math.max(o.self ? pos.y : o.y + o.h - 1, pos.y) >= Math.floor(ROWS / 2);
    function thing(o) {
      const a = A(); (o.also || []).forEach(([e, c]) => a.addWord(e, c)); a.addWord(o.word, o.cz); a.speak(o.say);
      a.setPanel({ who: "", html: a.render(o.say), hint: `${o.word} = ${o.cz}` });
      if (a.setDetail) a.setDetail(detailSvg(room, o === room.self ? { self: true } : o), { top: insetTop(o === room.self ? { self: true } : o) });
      if (o.sent) { const p = document.createElement("div"); p.className = "sent"; p.innerHTML = `${a.render(o.sent[0])}<small>${a.esc(o.sent[1])}</small>`; a.choicesEl.appendChild(p); }
      (o.props || []).forEach(([en, cz]) => {
        const b = document.createElement("button");
        const got = () => { b.classList.add("got"); b.innerHTML = `<b>${a.esc(en)}</b><i>${a.esc(cz)}</i>`; };
        if (a.hasWord(en)) got(); else b.textContent = en;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); if (root.VIBE) root.VIBE(8); a.speak(en); if (!a.hasWord(en)) a.addWord(en, cz); got(); });
        a.choicesEl.appendChild(b);
      });
      if (o.note) { const q = document.createElement("div"); q.className = "sent note"; q.textContent = o.note; a.choicesEl.appendChild(q); }
      if (o.diary) { const b = document.createElement("button"); b.innerHTML = "📖 Otevřít deník"; b.addEventListener("click", (ev) => { ev.stopPropagation(); S.clues.diary = true; a.onNotebook(); }); a.choicesEl.appendChild(b); }
      if (o.clue) S.clues[o.clue] = true;
      if (o.speakSent && o.sent) setTimeout(() => a.speak(o.sent[0]), 900);
      if (o.give && a.give) a.give(o.give);
      if (o.look && a.onLook) a.onLook(o);
      if (o.beast && a.onBeast) a.onBeast(o.beast);
      if (canPick(o) || canSearch(o)) {               // po prozkoumání nabídnout i sebrání
        const b = document.createElement("button"); b.className = "actbtn";
        b.innerHTML = `<img class="ico" src="${ART}ico/${canPick(o) ? "hand" : "search"}.webp" alt=""> ${canPick(o) ? "Sebrat" : "Prohledat"}`;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); canPick(o) ? doPick(o) : doSearch(o); });
        a.choicesEl.appendChild(b);
      }
    }
    // číselný zámek: poznámky se doplní jen o číslice, jejichž anglická slova hráč už zná
    const NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
    function keypad(o) {
      const a = A(), code = room.code; let typed = "";
      const known = (word) => a.hasWord(word);
      a.addWord(o.word, o.cz); (o.also || []).forEach(([e, c]) => a.addWord(e, c));
      a.speak("Door.");
      a.setPanel({ who: "", html: a.render("Door. Code?"), hint: "Ťukej přímo na klávesnici." });
      if (a.setDetail) a.setDetail(keypadSvg("····"), { tall: true });
      const slots = ["_", "_", "_", "_"];
      const fill = (i, w) => { if (known(w)) slots[i] = String(NUM[w]); };
      if (S.clues.radio) { fill(0, "seven"); fill(1, "three"); }
      if (S.clues.diary) { fill(2, "zero"); fill(3, "five"); }
      const notes = document.createElement("div"); notes.className = "sent note";
      notes.textContent = S.clues.radio || S.clues.diary ? "Moje poznámky: " + slots.join(" ") : "Nemám zatím žádné stopy. Rádio, deník, kalendář…";
      a.choicesEl.appendChild(notes);
      const kd = () => document.querySelector("#detail #kpDisp");
      const paint = () => { const t = kd(); if (t) t.textContent = (typed + "····").slice(0, 4); };
      const det = document.getElementById("detail");
      det.onclick = (ev) => {
        const g = ev.target.closest && ev.target.closest("[data-k]"); if (!g) return;
        ev.stopPropagation(); const k = g.dataset.k;
        g.classList.add("press"); setTimeout(() => g.classList.remove("press"), 160);
        if (k === "del") { if (root.VIBE) root.VIBE(10); typed = typed.slice(0, -1); }
        else if (k === "ok") {
          if (typed === code) { if (root.VIBE) root.VIBE([20, 30, 60]); a.speak("Click."); const t = kd(); if (t) t.textContent = "OK"; det.onclick = null; return a.finish && a.finish(); }
          if (root.VIBE) root.VIBE([45, 35, 45]);
          a.speak("Wrong."); a.addWord("wrong", "špatný"); typed = ""; a.hintEl.textContent = "Špatný kód. Zkus to znovu.";
        } else if (typed.length < 4) { if (root.VIBE) root.VIBE(12); typed += k; a.speak(k === "0" ? "zero" : ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][+k]); }
        paint();
      };
      paint();
    }
    function dialogue(d, o) {
      const a = A(); let showCz = false;
      const go = (id) => {
        const n = d.nodes[id];
        (n.teach || []).forEach(([en, cz]) => a.addWord(en, cz));
        a.speak(n.say); S.busy = true;
        a.setPanel({ who: d.who, html: a.render(n.say), hint: "" });
        const hint = a.hintEl; const paint = () => { hint.textContent = showCz ? n.cz : ""; };
        const box = a.choicesEl;
        if (n.end) { S.done.add(d.id); const b = document.createElement("button"); b.textContent = "Hotovo"; b.addEventListener("click", (ev) => { ev.stopPropagation(); S.busy = false; idle(); }); box.appendChild(b); hint.textContent = n.cz; return; }
        const opts = document.createElement("div"); opts.className = "opts";
        n.choices.forEach((c) => {
          const b = document.createElement("button"); b.innerHTML = `${a.render(c.t)}<small>${showCz ? a.esc(c.cz) : ""}</small>`; b.dataset.cz = c.cz;
          b.addEventListener("click", (ev) => {
            ev.stopPropagation(); a.speak(c.t);
            if (c.ok) { if (root.VIBE) root.VIBE(12); go(c.next); } else { if (root.VIBE) root.VIBE([30, 25, 30]); b.classList.add("wrong"); b.disabled = true; hint.textContent = d.sorry || "Hm?"; a.speak(d.sorry || "Sorry?"); }
          });
          box.appendChild(b);
        });
        const tr = document.createElement("button"); tr.className = "ghost"; tr.textContent = "🇨🇿 Překlad";
        tr.addEventListener("click", (ev) => { ev.stopPropagation(); showCz = !showCz; paint(); box.querySelectorAll("button[data-cz] small").forEach((s) => { s.textContent = showCz ? s.parentNode.dataset.cz : ""; }); });
        box.appendChild(tr); paint();
      };
      go(d.start);
    }


    return {
      begin(api) {
        S.api = api; S.stopped = false; S.busy = false;
        stopAnim(); me.style.transition = "none"; place(pos.x, pos.y);
        svg.classList.add("interactive"); idle();
      },
      addObj, removeObj, closeActs: () => closeActs(), mark: (o) => mark(o),
      stop() { stopAnim(); closeActs(); S.stopped = true; S.api = null; S.walking++; if (rig) rig.stopWalk(); pathg.innerHTML = ""; svg.removeEventListener("click", onTap); svg.classList.remove("interactive"); },
      done: () => S.done,
      state: S, pos,
      idle: () => { S.busy = false; idle(); },
      // pro boj (fight.js): mřížka, hráč a pohyb
      kit: { svg, mk, C, COLS, ROWS, WALL, ART, pos, place, face, moveTo, showPath, bfs, free, blocked, key, pathg, dustg, me, rig, objs,
        setView: (v, l) => { view = v; left = l; face(v, 0, l); }, S }
    };
  }

  root.WALK = { mount };
})(window);
