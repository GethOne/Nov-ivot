/* Kostkovaná místnost: pohyb klepnutím na dlaždici, předměty a lidé spouštějí věty a rozhovory.
   WALK.mount(svg, room) vykreslí místnost a vrátí ovladač { begin(api), stop() }.
   Data místnosti jsou v episodes/ep1.js (ROOM1). Rozhraní api dodává game.js. */
(function (root) {
  "use strict";
  const C = 40, COLS = 9, ROWS = 11, NS = "http://www.w3.org/2000/svg";
  const INK = "#d9cfb0";
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); if (parent) parent.appendChild(n); return n; };

  function mount(svg, room) {
    const defs = svg.querySelector("defs") || mk("defs", {}, svg);
    svg.innerHTML = ""; svg.appendChild(defs);
    if (!defs.querySelector("#ink")) {
      defs.innerHTML = `
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2b4a"/><stop offset="1" stop-color="#3c5f78"/></linearGradient>
        <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
        <radialGradient id="moonGlow"><stop offset="0" stop-color="#bff3ea" stop-opacity=".5"/><stop offset="1" stop-color="#bff3ea" stop-opacity="0"/></radialGradient>
        <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="9" stroke="${INK}" stroke-opacity=".22" stroke-width="1.2"/></pattern>
        <filter id="ink" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="w"/>
          <feColorMatrix in="w" type="saturate" values="0.45" result="s"/>
          <feComponentTransfer in="s"><feFuncR type="linear" slope=".82"/><feFuncG type="linear" slope=".86"/><feFuncB type="linear" slope=".95" intercept=".02"/></feComponentTransfer>
        </filter>`;
    }
    if (!defs.querySelector("#inkSprite")) defs.insertAdjacentHTML("beforeend", `
      <filter id="inkSprite" x="-25%" y="-25%" width="150%" height="150%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="w"/>
        <feColorMatrix in="w" type="saturate" values="0.5" result="s"/>
        <feMorphology in="s" operator="dilate" radius="1.1" result="d"/>
        <feFlood flood-color="#d9cfb0" flood-opacity=".92"/>
        <feComposite in2="d" operator="in" result="outline"/>
        <feMerge><feMergeNode in="outline"/><feMergeNode in="s"/></feMerge>
      </filter>`);
    const scene = mk("g", { id: "scene", filter: "url(#ink)" }, svg);
    // podlaha jako kostkovaný papír
    mk("rect", { class: "bg", x: 0, y: C, width: COLS * C, height: (ROWS - 2) * C, fill: "rgba(120,150,210,.05)" }, scene);
    for (let i = 0; i <= COLS; i++) mk("line", { class: "bg", x1: i * C, y1: C, x2: i * C, y2: (ROWS - 1) * C, stroke: "#8fa6d0", "stroke-opacity": ".22", "stroke-width": 1 }, scene);
    for (let j = 1; j < ROWS; j++) mk("line", { class: "bg", x1: 0, y1: j * C, x2: COLS * C, y2: j * C, stroke: "#8fa6d0", "stroke-opacity": ".22", "stroke-width": 1 }, scene);
    // stěny nahoře a dole
    [[0, 0], [0, (ROWS - 1) * C]].forEach(([x, y]) => { mk("rect", { class: "bg", x, y, width: COLS * C, height: C, fill: "url(#hatch)" }, scene); mk("line", { class: "bg", x1: 0, y1: y ? y : C, x2: COLS * C, y2: y ? y : C, stroke: INK, "stroke-opacity": ".7", "stroke-width": 2 }, scene); });
    mk("circle", { id: "glow", cx: 4.5 * C, cy: 1.6 * C, r: 90, fill: "url(#lampGlow)" }, scene);

    const objs = room.objects.map((o) => Object.assign({ seen: false }, o));
    objs.forEach((o) => { const g = mk("g", { id: "o_" + o.id, class: "ob" }, o.kind === "nurse" ? svg : scene); (DRAW[o.kind] || DRAW.box)(g, o); });
    // popisky "něco tu je"
    const marks = {};
    objs.filter((o) => o.say || o.dialogue || o.notebook).forEach((o) => {
      const cx = (o.x + o.w / 2) * C, cy = o.y * C - 2 + (o.kind === "window" || o.kind === "lamp" ? 38 : 4);
      const m = mk("circle", { class: "mark", cx, cy: Math.max(10, cy), r: 4 }, svg); marks[o.id] = m;
    });
    // hráč a cíl
    const target = mk("circle", { class: "tgt", r: 10, cx: -50, cy: -50 }, svg);
    const me = mk("g", { id: "me" }, svg);
    mk("ellipse", { cx: 0, cy: 14, rx: 12, ry: 4, fill: "rgba(0,0,0,.4)" }, me);
    sprite(mk("g", { filter: "url(#inkSprite)" }, me), BODY, PAL.me, PX, -5.5 * PX, -13 * PX + 8);
    const place = (el, x, y) => { el.style.transform = `translate(${x * C + C / 2}px, ${y * C + C / 2}px)`; };
    const bed = objs.find((o) => o.id === "bed");
    const pos = { x: room.start[0], y: room.start[1] };
    me.style.transition = "none"; place(me, bed.x + 0.5, bed.y + 0.7); me.style.opacity = ".95";
    svg.insertAdjacentHTML("beforeend", `<g id="specks" aria-hidden="true">${[[60, 300, ""], [150, 250, "s2"], [240, 320, "s3"], [310, 230, "s2"], [110, 180, ""], [200, 120, "s3"]].map((p) => `<circle class="sp ${p[2]}" cx="${p[0]}" cy="${p[1]}" r="1.5"/>`).join("")}</g>`);

    // ---------- logika ----------
    const blocked = new Set();
    const key = (x, y) => x + "," + y;
    for (let x = 0; x < COLS; x++) { blocked.add(key(x, 0)); blocked.add(key(x, ROWS - 1)); }
    objs.forEach((o) => { if (o.block !== false) for (let i = 0; i < o.w; i++) for (let j = 0; j < o.h; j++) blocked.add(key(o.x + i, o.y + j)); });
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
    const adjacent = (o) => { const t = []; for (let i = -1; i <= o.w; i++) for (let j = -1; j <= o.h; j++) { if ((i === -1 || i === o.w) === (j === -1 || j === o.h)) continue; if (free(o.x + i, o.y + j)) t.push([o.x + i, o.y + j]); } return t; };
    const objAt = (x, y) => objs.find((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);

    const S = { api: null, walking: 0, busy: false, done: new Set(), stopped: false, seenCount: 0 };
    function moveTo(path, then) {
      const id = ++S.walking; let i = 0;
      me.style.transition = "transform .14s linear";
      const step = () => {
        if (id !== S.walking || S.stopped) return;
        if (i >= path.length) { target.style.transform = "translate(-50px,-50px)"; return then && then(); }
        pos.x = path[i][0]; pos.y = path[i][1]; place(me, pos.x, pos.y); i++; setTimeout(step, 150);
      };
      step();
    }
    function onTap(e) {
      if (!S.api || S.stopped) return;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse()), tx = Math.floor(p.x / C), ty = Math.floor(p.y / C);
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return;
      closePanel();
      const o = e.target.closest && e.target.closest("#me") ? { self: true } : objAt(tx, ty);
      if (o && o.self) { S.walking++; return interact(room.self); }
      if (o && (o.say || o.dialogue || o.notebook)) {
        const near = adjacent(o);
        if (near.some((t) => t[0] === pos.x && t[1] === pos.y)) { S.walking++; return interact(o); }
        const path = bfs(pos, near); if (!path) return;
        place2(target, near, path); return moveTo(path, () => interact(o));
      }
      if (!free(tx, ty)) return;
      const path = bfs(pos, [[tx, ty]]); if (!path || !path.length) return;
      place(target, tx, ty); moveTo(path);
    }
    function place2(t, near, path) { const l = path[path.length - 1]; place(t, l[0], l[1]); }
    svg.addEventListener("click", onTap);

    // ---------- interakce ----------
    const A = () => S.api;
    function idle() { A().setPanel({ html: room.idle || "", inner: true, hint: "Klepni na místo v pokoji. Klepni na věc nebo na člověka." }); }
    function closePanel() { if (S.busy) { S.busy = false; idle(); } }
    function mark(o) { if (o.id && marks[o.id]) { marks[o.id].remove(); delete marks[o.id]; } o.seen = true; }

    function interact(o) {
      if (!A()) return;
      if (o.needs && !S.done.has(o.needs)) { S.busy = true; return A().setPanel({ html: A().esc(o.blockedText || "Ještě ne."), inner: true, hint: "Klepni jinam" }); }
      S.busy = true; mark(o);
      if (o.notebook) return A().onNotebook();
      if (o.dialogue) return dialogue(room.dialogues[o.dialogue], o);
      thing(o);
    }
    function thing(o) {
      const a = A(); (o.also || []).forEach(([e, c]) => a.addWord(e, c)); a.addWord(o.word, o.cz); a.speak(o.say);
      a.setPanel({ who: "", html: a.render(o.say), hint: `${o.word} = ${o.cz}${o.sent ? "" : ""}` });
      if (o.sent) { const p = document.createElement("div"); p.className = "sent"; p.innerHTML = `${a.render(o.sent[0])}<small>${a.esc(o.sent[1])}</small>`; a.choicesEl.appendChild(p); }
      (o.props || []).forEach(([en, cz]) => {
        const b = document.createElement("button");
        const got = () => { b.classList.add("got"); b.textContent = `${en} = ${cz}`; };
        if (a.hasWord(en)) got(); else b.textContent = en;
        b.addEventListener("click", (ev) => { ev.stopPropagation(); a.speak(en); if (!a.hasWord(en)) a.addWord(en, cz); got(); });
        a.choicesEl.appendChild(b);
      });
      if (o.note) { const q = document.createElement("div"); q.className = "sent note"; q.textContent = o.note; a.choicesEl.appendChild(q); }
      if (o.give && a.give) a.give(o.give);
      if (o.door) a.toast("Poklop je zavřený.");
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
            if (c.ok) go(c.next); else { b.classList.add("wrong"); b.disabled = true; hint.textContent = d.sorry || "Hm?"; a.speak(d.sorry || "Sorry?"); }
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
        me.style.transition = "transform .6s ease"; place(me, pos.x, pos.y);
        svg.classList.add("interactive"); idle();
      },
      stop() { S.stopped = true; S.api = null; S.walking++; svg.removeEventListener("click", onTap); svg.classList.remove("interactive"); },
      done: () => S.done,
      state: S, pos
    };
  }

  // ---------- pixelové postavy ----------
  const BODY = ["...hhhhh...", "..hhhhhhh..", "..hsssssh..", "..sksssks..", "..sssssss..", "...sssss...", ".kcccccck..", "kcccccccccK", "scccccccccs", "scccCCCcccs", ".ccccccccc.", "..cc...cc..", "..kk...kk.."];
  const PAL = {
    me: { h: "#4b3b30", s: "#e2b99b", k: "#14101e", K: "#14101e", c: "#7b88a6", C: "#5b6785" },
    nurse: { h: "#3a2a22", s: "#e8c4a8", k: "#14101e", K: "#14101e", c: "#3f9d9a", C: "#2c6f6c" }
  };
  function sprite(g, rows, pal, px, ox, oy) {
    rows.forEach((row, j) => { let i = 0; while (i < row.length) { const ch = row[i]; if (ch === ".") { i++; continue; } let n = 1; while (row[i + n] === ch) n++; mk("rect", { x: ox + i * px, y: oy + j * px, width: n * px + .4, height: px + .4, fill: pal[ch] || "#fff", "shape-rendering": "crispEdges" }, g); i += n; } });
    return g;
  }
  const PX = 2.8;

  // ---------- kresba předmětů ----------
  const px = (o) => ({ x: o.x * C, y: o.y * C, w: o.w * C, h: o.h * C });
  const R = (g, a) => mk("rect", Object.assign({ "stroke-linejoin": "round" }, a), g);
  const DRAW = {
    box(g, o) { const p = px(o); R(g, { x: p.x + 3, y: p.y + 3, width: p.w - 6, height: p.h - 6, rx: 4, fill: "#3a4666" }); },
    bed(g, o) { const p = px(o); R(g, { x: p.x + 2, y: p.y + 2, width: p.w - 4, height: p.h - 4, rx: 6, fill: "#46567c" }); R(g, { x: p.x + 8, y: p.y + 8, width: p.w - 16, height: 26, rx: 8, fill: "#d3dbe9" }); R(g, { x: p.x + 4, y: p.y + 46, width: p.w - 8, height: p.h - 52, rx: 6, fill: "#5d71a0" }); mk("line", { x1: p.x + 6, y1: p.y + 46, x2: p.x + p.w - 6, y2: p.y + 46, stroke: INK, "stroke-opacity": ".6" }, g); },
    bed2(g, o) { DRAW.bed(g, o); const p = px(o); sprite(g, ["..HHHHH..", ".HHHHHHH.", ".HsssssH.", ".sksssks.", ".sssssss.", "..sssss.."], { H: "#b9b9c4", s: "#cbb7a0", k: "#14101e" }, 3, p.x + p.w / 2 - 13.5, p.y + 10); },
    table(g, o) { const p = px(o); R(g, { x: p.x + 5, y: p.y + 5, width: p.w - 10, height: p.h - 10, rx: 3, fill: "#5b4a3a" }); mk("path", { d: `M${p.x + 14} ${p.y + 14} L${p.x + 26} ${p.y + 14} L${p.x + 24} ${p.y + 28} L${p.x + 16} ${p.y + 28}Z`, fill: "rgba(150,200,240,.6)" }, g); },
    desk(g, o) { const p = px(o); R(g, { x: p.x + 3, y: p.y + 6, width: p.w - 6, height: p.h - 12, rx: 3, fill: "#5b4a3a" }); R(g, { x: p.x + 24, y: p.y + 12, width: 22, height: 16, fill: "#8a4f3d" }); R(g, { x: p.x + 26, y: p.y + 14, width: 18, height: 3, fill: "#d7c9a8" }); },
    window(g, o) { const p = px(o); R(g, { x: p.x + 4, y: p.y + 6, width: p.w - 8, height: C - 10, fill: "#241c14", stroke: "#8a7a5a", "stroke-width": 2 }); [0, 1, 2].forEach((i) => R(g, { x: p.x + 6, y: p.y + 9 + i * 9, width: p.w - 12, height: 6, fill: "#5b4a3a", stroke: "#2a1f15" })); mk("line", { x1: p.x + 20, y1: p.y + 15, x2: p.x + 60, y2: p.y + 15, stroke: "#9fb7a8", "stroke-opacity": ".55", "stroke-width": 1.5 }, g); },
    lamp(g, o) { const p = px(o); mk("polygon", { points: `${p.x + 8},${p.y + 30} ${p.x + 32},${p.y + 30} ${p.x + 26},${p.y + 12} ${p.x + 14},${p.y + 12}`, fill: "#e8d28a" }, g); mk("circle", { cx: p.x + 20, cy: p.y + 32, r: 4, fill: "#fff3b0" }, g); },
    door(g, o) { const p = px(o); R(g, { x: p.x + 3, y: p.y + 2, width: p.w - 6, height: C - 4, rx: 3, fill: "#4a525e", stroke: "#9aa3ad", "stroke-width": 2 }); mk("circle", { cx: p.x + 20, cy: p.y + 21, r: 9, fill: "none", stroke: "#c3ccd4", "stroke-width": 2 }, g); mk("line", { x1: p.x + 11, y1: p.y + 21, x2: p.x + 29, y2: p.y + 21, stroke: "#c3ccd4", "stroke-width": 2 }, g); mk("line", { x1: p.x + 20, y1: p.y + 12, x2: p.x + 20, y2: p.y + 30, stroke: "#c3ccd4", "stroke-width": 2 }, g); },
    nurse(g, o) { const p = px(o), cx = p.x + 20, cy = p.y + 20; mk("ellipse", { cx, cy: cy + 14, rx: 12, ry: 4, fill: "rgba(0,0,0,.4)" }, g); { const b = mk("g", { filter: "url(#inkSprite)" }, g); sprite(b, BODY, PAL.nurse, PX, cx - 5.5 * PX, cy - 13 * PX + 8); mk("rect", { x: cx - 8, y: cy - 6, width: 16, height: 4, fill: "#8a8f7c", "shape-rendering": "crispEdges" }, b); } },
    calendar(g, o) { const p = px(o); R(g, { x: p.x + 8, y: p.y + 4, width: 24, height: 30, fill: "#d9cfb0" }); R(g, { x: p.x + 8, y: p.y + 4, width: 24, height: 7, fill: "#b4475a" }); [0, 1, 2].forEach((r) => [0, 1, 2].forEach((c) => mk("rect", { x: p.x + 11 + c * 7, y: p.y + 14 + r * 6, width: 4, height: 3, fill: "#333", "shape-rendering": "crispEdges" }, g))); },
    radio(g, o) { const p = px(o); R(g, { x: p.x + 6, y: p.y + 10, width: 28, height: 22, rx: 3, fill: "#6a5a45" }); mk("circle", { cx: p.x + 14, cy: p.y + 21, r: 6, fill: "#2a241b" }, g); mk("line", { x1: p.x + 22, y1: p.y + 16, x2: p.x + 30, y2: p.y + 16, stroke: INK, "stroke-opacity": ".8" }, g); mk("line", { x1: p.x + 22, y1: p.y + 22, x2: p.x + 30, y2: p.y + 22, stroke: INK, "stroke-opacity": ".8" }, g); mk("line", { x1: p.x + 28, y1: p.y + 10, x2: p.x + 36, y2: p.y + 1, stroke: INK, "stroke-width": 1.5 }, g); }
  };

  root.WALK = { mount };
})(window);
