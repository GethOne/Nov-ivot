/* Společné pomůcky pro hádanky a boj (přenesené z Angli-tina): normalizace textu,
   kontrola psaného s tolerancí překlepu, generátor gramatické chyby, zvuk a kontext hádanek. */
(function (root) {
  "use strict";

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nWords = (s) => String(s).trim().split(/\s+/).length;

  const coreEn = (w) => w.en.replace(/^to /, "").replace(/[.?!]$/, "");
  const norm = (s) => String(s).toLowerCase().replace(/[’`´]/g, "'").replace(/^\s*to\s+/, "").replace(/[.,!?;:"]/g, "").replace(/\s+/g, " ").trim();

  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // "ok" přesně, "close" drobný překlep (delší slova), jinak "no"
  function checkTyped(input, answers) {
    const x = norm(input), xs = x.replace(/'/g, "");
    if (!x) return "no";
    if (answers.some((a) => norm(a) === x || norm(a).replace(/'/g, "") === xs)) return "ok";
    if (answers.some((a) => { const y = norm(a); const tol = y.length >= 10 ? 2 : y.length >= 5 ? 1 : 0; return tol && lev(xs, y.replace(/'/g, "")) <= tol; })) return "close";
    return "no";
  }

  // Chyba do věty: gramatika z prvních lekcí (am/is/are, a/an, do/does, have/has)
  const SUBJ = ["i", "you", "we", "they"], SUBJ3 = ["he", "she", "it"];
  function makeError(s) {
    const t = s.split(" "), cands = [];
    t.forEach((tok, i) => {
      const m = tok.match(/^([A-Za-z']+)(.*)$/); if (!m) return;
      const low = m[1].toLowerCase(), next = (t[i + 1] || "").toLowerCase(), prev = (t[i - 1] || "").toLowerCase().replace(/[^a-z']/g, "");
      let bad = null;
      if (low === "am") bad = "is";
      else if (low === "is") bad = "are";
      else if (low === "are") bad = "is";
      else if (low === "was") bad = "were";
      else if (low === "were") bad = "was";
      else if (low === "does") bad = "do";
      else if (low === "doesn't") bad = "don't";
      else if (low === "don't" && SUBJ.includes(prev)) bad = "doesn't";
      else if (low === "has" && SUBJ3.includes(prev)) bad = "have";
      else if (low === "have" && SUBJ.includes(prev)) bad = "has";
      else if (low === "a" && /^[bcdfgjklmnpqrstvwxyz]/.test(next)) bad = "an";
      else if (low === "an") bad = "a";
      else if (low === "my") bad = "me";
      else if (m[1] === "I" && i === 0) bad = "Me";
      if (!bad) return;
      if (/^[A-Z]/.test(m[1])) bad = bad[0].toUpperCase() + bad.slice(1);
      cands.push({ i, good: m[1], bad, rest: m[2] });
    });
    if (!cands.length) return null;
    const c = pick(cands);
    const tokens = t.slice(); tokens[c.i] = c.bad + c.rest;
    return { tokens, i: c.i, good: c.good, bad: c.bad, rest: c.rest };
  }

  // Větu rozdělí na nejvýš 6 kousků (kratší věty po slovech)
  function chunksOf(sentence) {
    const t = sentence.trim().split(/\s+/);
    while (t.length > 6) { const i = Math.floor(Math.random() * (t.length - 1)); t.splice(i, 2, t[i] + " " + t[i + 1]); }
    return t;
  }

  // ---------- zvuk a vibrace ----------
  let soundOn = true;
  try { if (root.localStorage.getItem("novyzivot.sound") === "0") soundOn = false; } catch (e) { /* výchozí */ }
  function setSound(v) { soundOn = !!v; try { root.localStorage.setItem("novyzivot.sound", soundOn ? "1" : "0"); } catch (e) { /* nic */ } if (!soundOn) { try { root.speechSynthesis.cancel(); } catch (e) { /* nic */ } } }
  function speak(text) {
    if (!soundOn || !("speechSynthesis" in root)) return;
    try {
      root.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.8;
      root.speechSynthesis.speak(u);
    } catch (e) { /* bez zvuku */ }
  }
  function buzz(kind) {
    try { if (navigator.vibrate) navigator.vibrate(kind === "bad" ? [60, 40, 60] : kind === "win" ? [40, 30, 80] : 25); } catch (e) { /* nic */ }
  }
  let toastEl = null, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "lang-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), 2400);
  }

  // ---------- kontext hádanek ----------
  // opts: { root, out, words, known, ep, onWin(msg), onNone() }
  //   words = celý slovník, known = slova, která hráč už zná (přednostně se používají v hádankách)
  function makeCtx(opts) {
    const all = opts.words || [];
    const known = opts.known && opts.known.length ? opts.known : all;
    const ctx = {
      root: opts.root, out: opts.out || opts.root, ep: opts.ep || 2, all,
      esc, shuffle, speak, buzz, norm, coreEn, makeError, toast,
      // k slov z těch, která hráč zná, doplněná ostatními, pokud nestačí
      pool(k, f) {
        const ok = (w) => !f || f(w);
        const a = shuffle(known.filter(ok));
        const b = shuffle(all.filter((w) => ok(w) && !a.includes(w)));
        return a.concat(b).slice(0, k);
      },
      none() { toast("Zatím je slov málo."); if (opts.onNone) opts.onNone(); },
      win(msg) {
        ctx.out.insertAdjacentHTML("beforeend", `<div class="feedback ok">${esc(msg)}</div>`);
        buzz("win");
        if (opts.onWin) opts.onWin(msg);
      }
    };
    return ctx;
  }

  root.LANG = { esc, pick, shuffle, nWords, coreEn, norm, lev, checkTyped, makeError, chunksOf, speak, buzz, toast, makeCtx, setSound, isSound: () => soundOn };
})(typeof window !== "undefined" ? window : globalThis);
