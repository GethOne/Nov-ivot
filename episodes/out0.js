// Cesta pustinou: obrazovka pro přepadení při cestování po mapě kraje (tools/art/city.py, outside0.webp).
window.OUT0 = {
  bg: "outside0.webp",
  place: "Cesta pustinou",
  start: [1, 4],
  cols: 7, rows: 7,
  entries: {},
  tier: 3, respawn: 0, goal: 99, road: true,
  lookText: "Cesta pustinou.",
  doneText: "Cesta pustinou.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["Keep walking.", "Jdi dál."], props: [["tired", "unavený"], ["careful", "opatrný"]] },
  objects: [
    { id: "wreck", kind: "c0_wreck", x: 2, y: 1, w: 2, h: 1, look: true, say: "A car.", word: "car", cz: "auto", sent: ["A burned car.", "Spálené auto."], props: [["black", "černý"], ["dead", "mrtvý"]] },
    { id: "rocks", kind: "c0_rocks", x: 5, y: 3, w: 1, h: 1, look: true, say: "Stones.", word: "stone", cz: "kámen", sent: ["Big stones on the road.", "Velké kameny na silnici."], props: [["big", "velký"], ["hard", "tvrdý"]] },
    { id: "sign0", kind: "c0_sign", x: 6, y: 6, w: 1, h: 1, look: true, say: "A sign.", word: "sign", cz: "cedule", sent: ["A road sign. Greenfield, five miles.", "Silniční cedule. Greenfield, pět mil."], props: [["old", "starý"], ["useful", "užitečný"]] },
    { id: "barrels0", kind: "c0_barrels", x: 3, y: 5, w: 1, h: 1, look: true, say: "Barrels.", word: "oil", cz: "olej", sent: ["Old oil barrels. Empty.", "Staré sudy od oleje. Prázdné."], props: [["empty", "prázdný"], ["rusty", "rezavý"]] }
  ]
};
