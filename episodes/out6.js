// Sektor A1, místo 6: Náměstí v Greenfieldu. Rozcestí: supermarket, panelák, škola (východ), nemocnice (jih). Obchodnice Mira.
// Mapa 9 x 8 čtverců + obzor. Obrázek art/outside6.webp (tools/art/city.py).
window.OUT6 = {
  bg: "outside6.webp",
  place: "Náměstí",
  start: [1, 3],
  entries: { out5: [1, 3], out7: [7, 0], out8: [3, 0], out9: [7, 3], out10: [4, 6] },
  tier: 3, respawn: 0.4, goal: 5,
  foes: [{ type: "dog", x: 6, y: 5, loot: ["meat"] }, { type: "dog", x: 7, y: 6 }, { type: "drone", x: 5, y: 2, loot: ["battery"] }],
  foesIntro: "Psi! A nad nimi bzučí malé světlo. Dron!",
  lookText: "Rozhlédni se: kavárna, banka, stánek, tabule, semafor…",
  doneText: "Vím dost. Odtud se dá jít do supermarketu, do paneláku, do školy i do nemocnice.",
  goalToast: "Vím dost. Náměstí je rozcestí.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["A town. People lived here.", "Město. Žili tu lidé."], props: [["alone", "sám"], ["far", "daleko"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 3, w: 1, h: 1, block: false, go: "out5", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 3, w: 1, h: 1, block: false, go: "out9", need: "out6", img: "ico/arrow.webp", wait: "Ulice na východ vede ke škole. Nejdřív se rozhlédnu tady." },
    { id: "south", kind: "road", x: 4, y: 7, w: 1, h: 1, block: false, go: "out10", need: "out6", img: "ico/down.webp", wait: "Na jih je nemocnice. Nejdřív se rozhlédnu tady." },
    { id: "cafe", kind: "c6_cafe", x: 0, y: -2, w: 3, h: 2, look: true, say: "Cafe.", word: "cafe", cz: "kavárna", also: [["coffee", "káva"]], sent: ["A small cafe. Coffee: two dollars.", "Malá kavárna. Káva: dva dolary."], note: "Na tabuli je pořád napsaná cena. Dva dolary za kávu.", props: [["small", "malý"], ["closed", "zavřený"]] },
    { id: "door8", kind: "c6_door8", x: 3, y: -1, w: 1, h: 1, go: "out8", img: "ico/door.webp", say: "Apartments.", word: "apartment", cz: "byt", wait: "Panelák. Nahoře se svítí." },
    { id: "bank", kind: "c6_bank", x: 4, y: -2, w: 3, h: 2, look: true, say: "Bank.", word: "bank", cz: "banka", also: [["money", "peníze"]], sent: ["The bank is open, but there is no money.", "Banka je otevřená, ale peníze v ní nejsou."], props: [["empty", "prázdný"], ["rich", "bohatý"]] },
    { id: "door7", kind: "c6_door7", x: 7, y: -1, w: 2, h: 1, go: "out7", img: "ico/door.webp", say: "Supermarket.", word: "supermarket", cz: "supermarket", wait: "Supermarket. Uvnitř tma." },
    { id: "stall", kind: "c6_stall", x: 1, y: 1, w: 2, h: 2, look: true, say: "Market.", word: "market", cz: "trh", also: [["sell", "prodávat"]], sent: ["A market stall. Somebody sells food here.", "Stánek. Někdo tu prodává jídlo."], props: [["busy", "rušný"], ["cheap", "levný"]] },
    { id: "board", kind: "c6_board", x: 6, y: 2, w: 2, h: 1, look: true, pick: "disk:mesto", actText: "Informační tabule. Za sklem je zastrčená disketa.", say: "Information.", word: "information", cz: "informace", also: [["map", "mapa"]], sent: ["Town information. School: east. Hospital: south.", "Informace o městě. Škola: na východ. Nemocnice: na jih."], props: [["useful", "užitečný"], ["old", "starý"]] },
    { id: "lights", kind: "c6_lights", x: 4, y: 2, w: 1, h: 1, look: true, say: "Traffic lights.", word: "light", cz: "světlo", also: [["traffic", "doprava"]], sent: ["Red light. Stop! Green light. Go!", "Červená. Stůj! Zelená. Jdi!"], props: [["red", "červený"], ["green", "zelený"]] },
    { id: "phone", kind: "c6_phone", x: 7, y: 5, w: 1, h: 1, look: true, pick: "wire", actText: "Telefonní budka. Šňůru by šlo vytrhnout.", say: "Telephone.", word: "telephone", cz: "telefon", also: [["call", "volat"]], sent: ["A red telephone. Nobody calls now.", "Červený telefon. Teď už nikdo nevolá."], props: [["red", "červený"], ["quiet", "tichý"]] },
    { id: "park", kind: "c6_park", x: 0, y: 5, w: 3, h: 3, look: true, say: "Park.", word: "park", cz: "park", also: [["tree", "strom"]], sent: ["A small park. One tree is green!", "Malý park. Jeden strom je zelený!"], note: "Zelený strom. První zelená věc, kterou tu vidím.", props: [["green", "zelený"], ["beautiful", "krásný"]] },
    { id: "bicycle", kind: "c6_bicycle", x: 5, y: 6, w: 1, h: 1, part: true, item: "wheel", img: "out/wheel.png", say: "Wheel.", word: "wheel", cz: "kolo", sent: ["A bicycle wheel. I take it.", "Kolo z bicyklu. Beru si ho."], props: [["round", "kulatý"], ["small", "malý"]] },
    { id: "mira", npc: "mira", kind: "npc_mira", x: 3, y: 1, w: 1, h: 1, img: "npc/mira.png", tall: true }
  ],
  journal: "Day six. The town. Mira sells food and she talks and talks. After five days it is very loud. I do not go away. One tree in the park is green.",
  journalCz: "Den šestý. Město. Mira prodává jídlo a pořád mluví. Po pěti dnech je to hrozný hluk. Neodcházím. Jeden strom v parku je zelený."
};
