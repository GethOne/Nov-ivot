// Sektor A1, místo 8: Byt paní Rose v paneláku (uvnitř). Bezpečné místo, žádní nepřátelé. Rodina, domov, oblečení, minulý čas.
window.OUT8 = {
  bg: "outside8.webp",
  place: "Byt paní Rose",
  start: [1, 6],
  cols: 9, rows: 7,
  entries: { out6: [1, 6] },
  tier: 1, respawn: 0, goal: 5,
  lookText: "Rozhlédni se: fotky, hodiny, police, kuchyň, skříň…",
  doneText: "Vím dost. Ven se jde dveřmi vlevo dole.",
  goalToast: "Vím dost. Paní Rose ráda povídá.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["A home. A real home.", "Domov. Skutečný domov."], props: [["warm", "teplý"], ["safe", "bezpečný"]] },
  objects: [
    { id: "exit", kind: "road", x: 0, y: 6, w: 1, h: 1, block: false, go: "out6", img: "ico/arrow.webp", flip: true },
    { id: "window8", kind: "c8_window", x: 0, y: -2, w: 2, h: 2, look: true, say: "Apartment.", word: "apartment", cz: "byt", also: [["floor", "patro"]], sent: ["Her apartment is on the fourth floor.", "Její byt je ve čtvrtém patře."], props: [["high", "vysoký"], ["small", "malý"]] },
    { id: "photos", kind: "c8_photos", x: 2, y: -2, w: 2, h: 2, look: true, say: "Family.", word: "family", cz: "rodina", also: [["photograph", "fotografie"], ["husband", "manžel"], ["son", "syn"]], sent: ["Her family: a husband and a son.", "Její rodina: manžel a syn."], note: "Muž s knírem za volantem autobusu. Mladý muž před tabulí.", props: [["old", "starý"], ["happy", "šťastný"]] },
    { id: "clock8", kind: "c8_clock", x: 4, y: -2, w: 1, h: 2, look: true, say: "A clock.", word: "clock", cz: "hodiny", also: [["hour", "hodina"]], sent: ["The clock says ten past ten. It is slow.", "Hodiny ukazují deset minut po desáté. Jdou pozadu."], props: [["slow", "pomalý"], ["quiet", "tichý"]] },
    { id: "books", kind: "c8_books", x: 5, y: -2, w: 2, h: 2, look: true, pick: "disk:domov", actText: "Police s knihami. Mezi nimi je disketa.", say: "Books.", word: "book", cz: "kniha", also: [["dictionary", "slovník"]], sent: ["Many books. A dictionary, a book about birds.", "Spousta knih. Slovník, kniha o ptácích."], props: [["old", "starý"], ["interesting", "zajímavý"]] },
    { id: "kitchen8", kind: "c8_kitchen", x: 7, y: -2, w: 2, h: 2, look: true, say: "Kitchen.", word: "kitchen", cz: "kuchyně", also: [["dish", "nádobí"], ["cup", "hrnek"]], sent: ["A small kitchen. Two cups, one dish.", "Malá kuchyně. Dva hrnky, jeden talíř."], props: [["clean", "čistý"], ["small", "malý"]] },
    { id: "tv", kind: "c8_tv", x: 0, y: 1, w: 2, h: 1, look: true, say: "Television.", word: "television", cz: "televize", also: [["tv", "televize"]], sent: ["An old TV. It does not work.", "Stará televize. Nefunguje."], props: [["broken", "rozbitý"], ["old", "starý"]] },
    { id: "table8", kind: "c8_table", x: 4, y: 1, w: 2, h: 2, look: true, say: "Table.", word: "table", cz: "stůl", also: [["chair", "židle"]], sent: ["Tea on the table. Two cups. She waits for someone.", "Čaj na stole. Dva hrnky. Na někoho čeká."], props: [["brown", "hnědý"], ["small", "malý"]] },
    { id: "bed8", kind: "c8_bed", x: 7, y: 1, w: 2, h: 2, look: true, say: "Bedroom.", word: "bedroom", cz: "ložnice", also: [["bed", "postel"]], sent: ["A small bedroom. A cat bed by the bed. Empty.", "Malá ložnice. U postele pelíšek pro kočku. Prázdný."], props: [["warm", "teplý"], ["empty", "prázdný"]] },
    { id: "wardrobe", kind: "c8_wardrobe", x: 8, y: 4, w: 1, h: 2, look: true, pick: "rope", actText: "Skříň s oblečením. Dole je stočený provaz na prádlo.", say: "Clothes.", word: "clothes", cz: "oblečení", also: [["coat", "kabát"], ["dress", "šaty"], ["hat", "klobouk"]], sent: ["A coat, a dress, a hat. Clothes from before.", "Kabát, šaty, klobouk. Oblečení z doby předtím."], props: [["warm", "teplý"], ["pretty", "hezký"]] },
    { id: "bath", kind: "c8_bath", x: 5, y: 6, w: 2, h: 1, look: true, say: "Bathroom.", word: "bathroom", cz: "koupelna", also: [["shower", "sprcha"], ["toilet", "záchod"]], sent: ["A bathroom. The shower does not work.", "Koupelna. Sprcha nefunguje."], props: [["cold", "studený"], ["clean", "čistý"]] },
    { id: "rose", npc: "rose", kind: "npc_rose", x: 3, y: 3, w: 1, h: 1, img: "npc/rose.png", tall: true, unless: "rose_home" }
  ],
  journal: "Day eight. Rose is old and kind. She makes tea and puts three cups on the table. The third one is for her son. He went north eighteen years ago.",
  journalCz: "Den osmý. Rose je stará a laskavá. Uvaří čaj a postaví na stůl tři hrnky. Třetí je pro syna. Odešel na sever před osmnácti lety."
};
