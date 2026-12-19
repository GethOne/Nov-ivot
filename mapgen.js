/* Generátor pater pro roguelite (vytažený z repozitáře Angli-tina, bez postav, příběhu a grafiky).
   Ze seedu vytvoří patro: místnosti v mřížce 3×3 propojené chodbami (strom + jedna smyčka),
   každá místnost má typ. Stejný seed a patro dají vždy stejnou mapu.

   Použití:
     const f = MAPGEN.generate(seed, floor, { floors: 3 });
     f.tiles   pole řetězců, "=" je zeď a "d" podlaha
     f.rooms   [{ id, c, r, x0, y0, w, h, cx, cy, type }]
     f.edges   [[idA, idB], ...] propojení místností
     f.start   [x, y] střed vstupní místnosti
     f.roomAt  matice: číslo místnosti na dlaždici, jinak -1 (chodba)
*/
(function (root) {
  "use strict";

  const COLS = 3, ROWS = 3, SW = 8, SH = 7;

  // Typy místností. Význam určí hra, ne generátor.
  const TYPES = {
    start: { icon: "🚪", cs: "vstup" },
    battle: { icon: "⚔️", cs: "boj větami" },
    elite: { icon: "💀", cs: "těžký boj" },
    puzzle: { icon: "🧩", cs: "hádanka" },
    chest: { icon: "🎁", cs: "truhla" },
    camp: { icon: "🔥", cs: "odpočinek" },
    exit: { icon: "🪜", cs: "schody dolů" },
    boss: { icon: "👑", cs: "boss" }
  };

  // Povinné a volitelné místnosti podle patra. Dají se přepsat v options.
  const MUST = { 1: ["battle", "battle", "puzzle"], 2: ["battle", "elite", "camp", "puzzle"], 3: ["battle", "elite", "camp"] };
  const EXTRA = { 1: ["chest", "battle"], 2: ["battle", "chest"], 3: ["battle", "chest", "puzzle"] };

  // Náhoda se seedem (mulberry32)
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generate(seed, floor, options) {
    const opt = options || {};
    const FLOORS = opt.floors || 3;
    floor = floor || 1;
    const must = (opt.must || MUST)[floor] || [];
    const extra = (opt.extra || EXTRA)[floor] || [];

    const R = rng(seed * 31 + floor * 7919 + 17);
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    const W = COLS * SW + 1, H = ROWS * SH + 1;
    const g = Array.from({ length: H }, () => Array(W).fill("="));
    const roomAt = Array.from({ length: H }, () => Array(W).fill(-1));

    // sloty místností: náhodný strom ze sousedních slotů mřížky
    const n = floor === FLOORS ? ri(5, 6) : ri(5, 7);
    const slots = [], used = {}, edges = [];
    const s0 = [ri(0, COLS - 1), ri(0, ROWS - 1)];
    slots.push(s0); used[s0] = 0;
    for (let guard = 0; slots.length < n && guard < 600; guard++) {
      const i = Math.floor(R() * slots.length), [c, r] = slots[i];
      const nb = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]
        .filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < ROWS && used[[a, b]] == null);
      if (!nb.length) continue;
      const s = nb[Math.floor(R() * nb.length)];
      used[s] = slots.length; slots.push(s); edges.push([i, slots.length - 1]);
    }

    // jedna smyčka navíc, ať jde volit cestu
    for (let k = 0; k < 8; k++) {
      const i = Math.floor(R() * slots.length), [c, r] = slots[i];
      const j = used[[c + 1, r]] != null ? used[[c + 1, r]] : used[[c, r + 1]];
      if (j != null && !edges.some((e) => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i))) { edges.push([i, j]); break; }
    }

    // místnosti
    const rooms = slots.map(([c, r], id) => {
      const w = ri(4, 6), h = ri(3, 4);
      const x0 = c * SW + 1 + ri(0, SW - 1 - w), y0 = r * SH + 2 + ri(0, SH - 2 - h);
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { g[y][x] = "d"; roomAt[y][x] = id; }
      return { id, c, r, x0, y0, w, h, cx: x0 + Math.floor(w / 2), cy: y0 + Math.floor(h / 2), type: null };
    });

    // chodby: lomené přes hranici slotů
    const carve = (x, y) => { if (g[y][x] === "=") g[y][x] = "d"; };
    edges.forEach(([a, b]) => {
      const A = rooms[a], B = rooms[b];
      if (A.r === B.r) {
        const L = A.c < B.c ? A : B, Rr = A.c < B.c ? B : A, mx = Rr.c * SW;
        const ya = ri(L.y0, L.y0 + L.h - 1), yb = ri(Rr.y0, Rr.y0 + Rr.h - 1);
        for (let x = L.x0 + L.w; x <= mx; x++) carve(x, ya);
        for (let y = Math.min(ya, yb); y <= Math.max(ya, yb); y++) carve(mx, y);
        for (let x = mx; x < Rr.x0; x++) carve(x, yb);
      } else {
        const Tp = A.r < B.r ? A : B, Bt = A.r < B.r ? B : A, my = Bt.r * SH + 1;
        const xa = ri(Tp.x0, Tp.x0 + Tp.w - 1), xb = ri(Bt.x0, Bt.x0 + Bt.w - 1);
        for (let y = Tp.y0 + Tp.h; y <= my; y++) carve(xa, y);
        for (let x = Math.min(xa, xb); x <= Math.max(xa, xb); x++) carve(x, my);
        for (let y = my; y < Bt.y0; y++) carve(xb, y);
      }
    });

    // vzdálenosti po chodbách: nejvzdálenější místnost = schody dolů, nebo boss na posledním patře
    const adj = rooms.map(() => []);
    edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const dist = rooms.map(() => -1); dist[0] = 0;
    const q = [0];
    while (q.length) { const c = q.shift(); adj[c].forEach((nb) => { if (dist[nb] < 0) { dist[nb] = dist[c] + 1; q.push(nb); } }); }
    const far = rooms.slice(1).reduce((b, r) => (dist[r.id] > dist[b.id] ? r : b), rooms[1]);
    rooms[0].type = "start";
    far.type = floor === FLOORS ? "boss" : "exit";

    // ostatní typy
    const rest = rooms.filter((r) => !r.type);
    const pool = shuf(must.slice(0, rest.length).concat(shuf(extra)).slice(0, rest.length));
    rest.forEach((r, i) => { r.type = pool[i] || "battle"; });

    const s = rooms[0];
    return { seed, floor, floors: FLOORS, W, H, tiles: g.map((r) => r.join("")), rooms, edges, roomAt, start: [s.cx, s.cy], dist };
  }

  const API = { generate, rng, TYPES, MUST, EXTRA, COLS, ROWS, SW, SH };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.MAPGEN = API;
})(typeof window !== "undefined" ? window : globalThis);
