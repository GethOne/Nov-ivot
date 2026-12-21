/* Žádná emoji: každý znak, který by se ukázal jako emoji, se v textu stránky nahradí ručně kreslenou ikonou (art/ico/*.webp).
   Neznámá emoji se odstraní. Funguje i pro text, který skripty vloží později (MutationObserver). */
(function () {
  "use strict";
  const BASE = "art/ico/";
  const MAP = {
    "▶": "play", "◀": "back", "→": "arrow", "➤": "arrow", "↓": "down", "✓": "check", "✔": "check", "✗": "cross", "✕": "cross",
    "🔊": "sound", "🔇": "mute", "📖": "book", "📔": "book", "📄": "page", "📜": "scroll", "💡": "bulb", "🔒": "lock", "🔓": "unlock",
    "🗡": "dagger", "⚔": "swords", "💥": "burst", "⌫": "backspace", "🌀": "swirl", "🌫": "fog", "👻": "ghost", "👾": "ghost",
    "❤": "heart", "♥": "heart", "🖤": "heart_e", "♡": "heart_e", "🧩": "puzzle", "🚂": "train", "⛓": "chain", "🧱": "bricks",
    "✏": "pencil", "⏱": "watch", "💬": "speech", "💭": "thought", "🏹": "bow", "⚖": "scales", "☯": "yinyang", "🛋": "couch",
    "🃏": "cards", "🔤": "letters", "🔀": "shuffle", "🧠": "brain", "🎧": "headphones", "👉": "hand", "✨": "sparkle", "🎉": "party",
    "🎁": "gift", "🐢": "turtle", "▫": "square", "🇨🇿": "cz", "💧": "drop", "🧥": "coat", "⭐": "star", "★": "star", "🗺": "map",
    "🛏": "book", "🏠": "book", "🎂": "gift", "👕": "coat", "🎄": "star", "💼": "page", "🎞": "page", "🌑": "ghost", "🔥": "burst", "✅": "check", "❌": "cross"
  };
  const keys = Object.keys(MAP).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const RE = new RegExp("(" + keys.join("|") + ")[\\uFE0E\\uFE0F]?|\\p{Extended_Pictographic}[\\uFE0F\\u200D\\p{Extended_Pictographic}]*|[\\u{1F1E6}-\\u{1F1FF}]{2}", "gu");
  const TEST = new RegExp(RE.source, "u");
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "TITLE", "OPTION", "text", "tspan"]);

  function icon(name) {
    const i = document.createElement("img");
    i.className = "ico ico-" + name; i.alt = ""; i.draggable = false; i.src = BASE + name + ".webp";
    return i;
  }
  function fixText(node) {
    const t = node.nodeValue;
    if (!t || !TEST.test(t)) return;
    const p = node.parentNode; if (!p || SKIP.has(p.nodeName)) return;
    const frag = document.createDocumentFragment(); let last = 0;
    t.replace(RE, (m, known, off) => {
      if (off > last) frag.appendChild(document.createTextNode(t.slice(last, off)));
      const k = known || null;
      if (k && MAP[k]) frag.appendChild(icon(MAP[k]));
      last = off + m.length; return m;
    });
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag, node);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) return fixText(root);
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(fixText);
  }
  window.INK = { icon: (n) => icon(n).outerHTML, scan };
  function start() {
    scan(document.body);
    new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === "characterData") fixText(m.target);
      else m.addedNodes.forEach(scan);
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
