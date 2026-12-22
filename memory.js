/* Paměť slov a gramatiky: křivka zapomínání, konsolidace ve spánku, kalibrace (Azimut) a vlastní kotvy.
   Každá položka má krabičku (0 až 6) a čas posledního opakování: s = 0.5 ^ (uplynulý čas / poločas krabičky).
   Správná odpověď posune položku o krabičku výš; chyba ji sníží jen o 1 (bez zbytečného studu – Trenér B).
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

  function touch(w, now, day) {
    const k = id(w);
    if (!data[k]) {
      data[k] = { box: 0, last: now || Date.now(), seen: 1, miss: 0, day: day || 0 };
      save();
    } else if (day && !data[k].day) {
      data[k].day = day;
      save();
    }
    return data[k];
  }
  function review(w, ok, now, opts) {
    opts = opts || {};
    const k = id(w), r = touch(k, now, opts.day); now = now || Date.now();
    // Trenér B: chyba snižuje jen o 1 krabičku (ne o 2), aby nerozbila motivaci
    r.box = ok ? Math.min(6, r.box + 1) : Math.max(0, r.box - 1);
    if (!ok) r.miss = (r.miss || 0) + 1;
    if (opts.illusion) r.ill = (r.ill || 0) + 1;
    if (opts.day) r.lastDay = opts.day;
    if (!ok && opts.day) r.missDay = opts.day;
    r.last = now; r.seen = (r.seen || 0) + 1;
    save();
    return r;
  }
  // Noční konsolidace ve spánku: úspěšná reaktivace posune krabičku a označí konsolidaci
  function consolidate(w, now) {
    const k = id(w), r = touch(k, now); now = now || Date.now();
    r.box = Math.min(6, (r.box || 0) + 1);
    r.cons = (r.cons || 0) + 1;
    r.last = now;
    save();
    return r;
  }
  function box(w) { const r = data[id(w)]; return r ? (r.box || 0) : 0; }
  function rec(w) { return data[id(w)] || null; }
  function setNote(w, note, room) {
    const k = id(w), r = touch(k);
    if (note !== undefined) r.note = String(note || "").trim().slice(0, 120);
    if (room !== undefined) r.room = room || "";
    save();
    return r;
  }
  function getNote(w) { const r = data[id(w)]; return r ? (r.note || "") : ""; }
  function getRoom(w) { const r = data[id(w)]; return r ? (r.room || "") : ""; }
  function strength(w, now) {
    const r = data[id(w)]; if (!r) return null;
    const mult = r.cons ? 1.25 : 1;
    return Math.pow(0.5, ((now || Date.now()) - r.last) / (CFG.half[r.box || 0] * mult));
  }
  function state(w, now) {
    const s = strength(w, now); if (s === null) return null;
    return s >= CFG.strong ? "strong" : s >= CFG.fading ? "fading" : "forgotten";
  }
  // nejslabší slova ze seznamu id (nejdřív zapomenutá a s iluzí vědění), jen ta, která už hráč měl
  function weakest(ids, n, now) {
    return ids.filter((x) => data[id(x)]).map((x) => {
      const r = data[id(x)], illPen = (r.ill || 0) > 0 ? 0.12 : 0;
      return [x, Math.max(0, strength(x, now) - illPen)];
    }).sort((a, b) => a[1] - b[1]).slice(0, n || 8).map((x) => x[0]);
  }
  // slova z dnešního dne (nová nebo popletená) pro noční konsolidaci ve spánku
  function dayWords(day, ids, n) {
    const allowed = ids ? new Set(ids.map(id)) : null;
    const cand = Object.entries(data).filter(([k, r]) => {
      if (k.startsWith("gram:")) return false;
      if (allowed && !allowed.has(k)) return false;
      return r.day === day || r.lastDay === day || r.missDay === day;
    });
    cand.sort((a, b) => ((b[1].missDay === day ? 3 : 0) + (b[1].ill || 0)) - ((a[1].missDay === day ? 3 : 0) + (a[1].ill || 0)) || (a[1].box || 0) - (b[1].box || 0));
    return cand.slice(0, n || 4).map(([k]) => k);
  }
  function tricky(ids, n) {
    const allowed = ids ? new Set(ids.map(id)) : null;
    return Object.entries(data)
      .filter(([k, r]) => !k.startsWith("gram:") && (!allowed || allowed.has(k)) && ((r.miss || 0) >= 2 || (r.ill || 0) >= 1))
      .sort((a, b) => ((b[1].ill || 0) * 2 + (b[1].miss || 0)) - ((a[1].ill || 0) * 2 + (a[1].miss || 0)))
      .slice(0, n || 12).map(([k]) => k);
  }
  function summary(ids, now) {
    const o = { strong: 0, fading: 0, forgotten: 0, active: 0, passive: 0, tricky: 0, total: 0 };
    (ids || Object.keys(data)).forEach((x) => {
      if (String(x).startsWith("gram:")) return;
      const r = data[id(x)]; if (!r) return;
      const s = state(x, now); if (!s) return;
      o[s]++; o.total++;
      if ((r.box || 0) >= 3) o.active++; else o.passive++;
      if ((r.miss || 0) >= 2 || (r.ill || 0) >= 1) o.tricky++;
    });
    return o;
  }
  // vyhodnocení výsledku boje: { results: { id: {ok, miss} } }
  function applyBattle(res) {
    Object.entries((res && res.results) || {}).forEach(([w, r]) => { if (r.miss) review(w, false); else if (r.ok) review(w, true); });
  }
  root.MEM = {
    touch, review, consolidate, box, rec, setNote, getNote, getRoom,
    strength, state, weakest, dayWords, tricky, summary, applyBattle,
    CFG, all: () => data, reset: () => { data = {}; save(); }, _set: (d) => { data = d; save(); }
  };
})(typeof window !== "undefined" ? window : globalThis);
