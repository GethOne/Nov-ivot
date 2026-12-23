// Posbírá všechny anglické texty, které hra může vyslovit -> tools/tts/texts.json ({klíč: text}).
// Klíč = malá písmena bez interpunkce (otazník zůstává kvůli intonaci). Stejně ho počítá speak() ve hře.
const fs = require("fs"), vm = require("vm"), path = require("path");
const R = path.join(__dirname, "..", "..");
const key = (t) => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9?' ]+/g, " ").replace(/\s+/g, " ").trim();
const out = {};
const add = (t) => { if (typeof t !== "string") return; t = t.trim(); if (!/[a-z]/i.test(t) || /[^\x20-\x7e’]/.test(t)) return; const k = key(t); if (!k || k.length > 220) return; if (!out[k] || /[.?!]$/.test(t)) out[k] = t; };
const addSent = (t) => { add(t); if (typeof t === "string") t.split(/[^A-Za-z']+/).filter(Boolean).forEach((w) => add(w.toLowerCase())); };
// data přes vm
const win = {}; win.window = win; win.self = win;
const ctx = vm.createContext(win);
const OUTS = []; for (let i = 0; i <= 13; i++) OUTS.push("episodes/out" + i + ".js");
for (const f of ["lexicon.js", "episodes/ep1.js", ...OUTS, "vault.js", "items.js", "gram.js", "gram2.js", "gear.js", "a1.js", "story.js", "npcs.js", "dreams.js", "intents.js"]) {
  const p = path.join(R, f); if (fs.existsSync(p)) { try { vm.runInContext(fs.readFileSync(p, "utf8"), ctx); } catch (e) { console.error(f, e.message); } }
}
function walk(o, k) {
  if (Array.isArray(o)) {
    if (["sent"].includes(k) && typeof o[0] === "string") return addSent(o[0]);
    if (k === "steps") return o.forEach(addSent);
    if (k === "lines") return o.forEach((l) => addSent(l[0]));
    if (["props", "also", "words"].includes(k)) return o.forEach((x) => Array.isArray(x) ? add(x[0]) : walk(x));
    return o.forEach((x) => walk(x, k));
  }
  if (o && typeof o === "object") { for (const [kk, v] of Object.entries(o)) walk(v, kk); return; }
  if (typeof o === "string" && ["say", "word", "en", "t", "sorry", "lesson", "journal", "notebookText", "ex", "desc"].includes(k)) addSent(o);
}
["ROOM1", "EPISODE1", "VAULT", "BESTIARY", "GEAR", "FOES"].concat(OUTS.map((f) => "OUT" + f.match(/\d+/)[0])).forEach((n) => walk(win[n]));
// kurz A1: slova a ukázkové věty
if (win.A1) Object.entries(win.A1.words).forEach(([en, d]) => { add(en); addSent(d[2]); });
// příběh: zprávy a texty na čtení
(win.LOGS || []).forEach((l) => l.text.forEach(addSent));
(win.READING || []).forEach((r) => { addSent(r.text); });
// sny a ohlášené tahy nepřátel
(win.DREAMS || []).forEach((d) => { (d.words || []).forEach((w) => add(w[0])); d.steps.forEach((s) => { addSent(s.voice); (s.choices || []).forEach((c) => { addSent(c.en); addSent(c.replyEn); }); }); });
Object.values(win.INTENTS || {}).forEach((I) => { I.say.forEach((s) => addSent(s[0])); add(I.w[0]); });
// rozhovory s lidmi
Object.values(win.NPCS || {}).forEach((N) => Object.values(N.nodes).forEach((n) => { addSent(n.say); (n.opts || []).forEach((o) => { addSent(o.t); if (o.bad) addSent(o.bad); }); }));
// obchod: ceny
const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
for (let i = 1; i <= 20; i++) addSent(`That is ${NUMW[i]} dollars.`);
["No. Listen again.", "You don't have the money.", "Thank you.", "OK.", "Who is there? Say it in English.", "Do you have a message for her?", "I am awake.", "I am coming.", "Hello North. My name is Seven. I am from Vault 7.", "We hear you, Seven.", "Vault", "North."].forEach(addSent);
Object.keys(win.GLOSS || {}).forEach(add);
Object.values(win.ITEMS || {}).forEach((it) => add(it.en));
Object.values(win.GRAM || {}).forEach((T) => {
  T.q.forEach(([s, r]) => addSent(s.replace("___", r)));
  T.build.forEach(([cz, en, extra]) => { addSent(en + "."); en.split(" ").concat(extra).forEach((w) => add(w)); });
  T.type.forEach(([s, r]) => addSent(s.replace(/\s*\([^)]*\)/, "").replace("___", r)));
});
// slovník hádanek
const LEX = win.LEXICON || win.NZ_LEXICON || null;
const lexSrc = fs.readFileSync(path.join(R, "lexicon.js"), "utf8");
for (const m of lexSrc.matchAll(/\[\s*"([^"]+)",\s*"[^"]*",\s*"([^"]+)"/g)) { add(m[1]); add(m[1].replace(/^to /, "")); addSent(m[2]); }
// věty a slova napsaná přímo v kódu
for (const f of ["puzzles.js", "battle.js", "scrabble.js", "game.js", "walk.js", "index.html", "play.html", "common.js"]) {
  const s = fs.readFileSync(path.join(R, f), "utf8");
  for (const m of s.matchAll(/["'`]([A-Z][A-Za-z ,.'?!-]{1,120}[.?!])["'`]/g)) addSent(m[1]);
  for (const m of s.matchAll(/data-(?:en|say)="([^"]+)"/g)) addSent(m[1]);
}
["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"].forEach(add);
["Door.", "Click.", "Wrong.", "Hello?", "Light.", "I am thirsty.", "I am cold.", "Up. Up. Up.", "Creak.", "Sorry?", "Quiet.", "It works!", "Load.", "Dog.", "The dog is dead.", "Rat.", "The rat is dead.", "The junk king.", "The king is dead.", "thirsty", "cold", "wrong"].forEach(addSent);
fs.writeFileSync(path.join(__dirname, "texts.json"), JSON.stringify(out, null, 0));
console.log(Object.keys(out).length, "textů");
