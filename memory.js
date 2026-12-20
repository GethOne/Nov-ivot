/* Paměť slov: zapomínání. Každé slovo má krabičku (0 až 6) a čas posledního opakování.
   Síla slova klesá jako křivka zapomínání: s = 0.5 ^ (uplynulý čas / poločas krabičky).
   Správná odpověď posune slovo o krabičku výš (zapomíná se pomaleji), chyba o dvě níž.
   Stavy: strong (>= 0.6), fading (>= 0.3, slábne), forgotten (< 0.3, zapomenuté). */
(function (root) {
  "use strict";
  const KEY = "novyzivot.mem.v1";
  const H = 3600 * 1000;
  const CFG = { half: [4, 12, 36, 96, 240, 600, 1500].map((h) => h * H), strong: 0.6, fading: 0.3 };
  let data = {};
  try { data = JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (e) { data = {}; }
  const save = () => { try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* nic */ } };
  const id = (w) => String(w).toLowerCase().replace(/^to /, "").trim();

  function touch(w, now) { const k = id(w); if (!data[k]) { data[k] = { box: 0, last: now || Date.now(), seen: 1, miss: 0 }; save(); } return data[k]; }
  function review(w, ok, now) {
    const k = id(w), r = touch(k, now); now = now || Date.now();
    r.box = ok ? Math.min(6, r.box + 1) : Math.max(0, r.box - 2);
    if (!ok) r.miss++;
    r.last = now; r.seen++; save(); return r;
  }
  function strength(w, now) {
    const r = data[id(w)]; if (!r) return null;
    return Math.pow(0.5, ((now || Date.now()) - r.last) / CFG.half[r.box]);
  }
  function state(w, now) {
    const s = strength(w, now); if (s === null) return null;
    return s >= CFG.strong ? "strong" : s >= CFG.fading ? "fading" : "forgotten";
  }
  // nejslabší slova ze seznamu id (nejdřív zapomenutá), jen ta, která už hráč měl
  function weakest(ids, n, now) {
    return ids.filter((x) => data[id(x)]).map((x) => [x, strength(x, now)]).sort((a, b) => a[1] - b[1]).slice(0, n || 8).map((x) => x[0]);
  }
  function summary(ids, now) {
    const o = { strong: 0, fading: 0, forgotten: 0, total: 0 };
    (ids || Object.keys(data)).forEach((x) => { const s = state(x, now); if (s) { o[s]++; o.total++; } });
    return o;
  }
  // vyhodnocení výsledku boje: { results: { id: {ok, miss} } }
  function applyBattle(res) {
    Object.entries((res && res.results) || {}).forEach(([w, r]) => { if (r.miss) review(w, false); else if (r.ok) review(w, true); });
  }
  root.MEM = { touch, review, strength, state, weakest, summary, applyBattle, CFG, all: () => data, reset: () => { data = {}; save(); }, _set: (d) => { data = d; save(); } };
})(typeof window !== "undefined" ? window : globalThis);
