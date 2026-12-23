// Sektor A1, místo 5: Brána do města Greenfield. Silnici hlídají nájezdníci; hlídač Vik chce mýtné (rozhovor, npcs.js).
// Mapa 9 x 8 čtverců + obzor. Obrázek art/outside5.webp, zvětšeniny art/cu/*.webp (tools/art/city.py).
window.OUT5 = {
  bg: "outside5.webp",
  place: "Brána",
  start: [1, 3],
  cols: 9, rows: 7,
  entries: { out4: [1, 3], out6: [7, 4] },
  tier: 3, respawn: 0, goal: 4,
  lookText: "Rozhlédni se: cedule, zátaras, policejní auto, taxík…",
  doneText: "Vím dost. Cesta do města vede bránou vpravo.",
  goalToast: "Vím dost. Brána vede do města.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["I am ready. I think.", "Jsem připravený. Myslím."], props: [["ready", "připravený"], ["quiet", "tichý"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 3, w: 1, h: 1, block: false, go: "out4", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 3, w: 1, h: 1, block: false, go: "out6", gate: "vik", img: "ico/arrow.webp", wait: "Brána. Bez hlídačova svolení neprojdu. Nebo projdu přes něj." },
    { id: "welcome", kind: "c5_welcome", x: 0, y: -2, w: 3, h: 2, look: true, say: "Welcome to Greenfield.", word: "welcome", cz: "vítej", also: [["town", "město"]], sent: ["Welcome to Greenfield. A green town.", "Vítejte v Greenfieldu. Zelené město."], note: "Zelené? Tráva tu nebyla aspoň dvacet let.", props: [["green", "zelený"], ["big", "velký"]] },
    { id: "graffiti", kind: "c5_graffiti", x: 6, y: -2, w: 3, h: 2, look: true, say: "Pay or go back.", word: "pay", cz: "platit", also: [["back", "zpátky"]], sent: ["Captain's town. Pay or go back.", "Kapitánovo město. Zaplať, nebo se vrať."], note: "Čerstvá červená barva. Kapitán. Kdo to je?", props: [["red", "červený"], ["dangerous", "nebezpečný"]] },
    { id: "truck", kind: "c5_truck", x: 4, y: 0, w: 3, h: 2, look: true, say: "A truck.", word: "truck", cz: "náklaďák", also: [["traffic", "doprava"]], sent: ["A big truck. No traffic for twenty years.", "Velký náklaďák. Dvacet let žádný provoz."], props: [["heavy", "těžký"], ["long", "dlouhý"]] },
    { id: "police", kind: "c5_police", x: 1, y: 5, w: 2, h: 2, look: true, pick: "disk:popis", actText: "Policejní auto. V přihrádce něco je.", say: "Police.", word: "police", cz: "policie", also: [["policeman", "policista"]], sent: ["An old police car. Nobody is in it.", "Staré policejní auto. Nikdo v něm není."], props: [["white", "bílý"], ["blue", "modrý"]] },
    { id: "taxi", kind: "c5_taxi", x: 5, y: 5, w: 2, h: 1, look: true, pick: "screws", actText: "Žluté taxi. Z dveří by šly vyšroubovat šrouby.", say: "Taxi.", word: "taxi", cz: "taxi", also: [["driver", "řidič"]], sent: ["A yellow taxi. The driver is gone.", "Žluté taxi. Řidič je pryč."], props: [["yellow", "žlutý"], ["empty", "prázdný"]] },
    { id: "bike", kind: "c5_bike", x: 3, y: 6, w: 1, h: 1, look: true, say: "Bicycle.", word: "bicycle", cz: "jízdní kolo", also: [["bike", "kolo"]], sent: ["An old bike. No wheels.", "Staré kolo. Bez kol."], props: [["old", "starý"], ["small", "malý"]] },
    { id: "bottle1", kind: "bottle", x: 2, y: 1, w: 1, h: 1, part: true, item: "bottle", img: "out/bottle.png", say: "Bottle.", word: "bottle", cz: "láhev", sent: ["An empty bottle. I take it.", "Prázdná láhev. Beru si ji."], props: [["empty", "prázdný"], ["glass", "sklo"]] },
    { id: "vik", npc: "vik", kind: "npc_vik", x: 7, y: 2, w: 1, h: 1, img: "npc/vik.png", tall: true }
  ],
  journal: "Day five. A gate, and a man with a gun. Pay or go back, he says. Behind him I hear people. I am afraid of them, and I want to see them.",
  journalCz: "Den pátý. Brána a muž se zbraní. Zaplať, nebo se vrať, říká. Za ním slyším lidi. Bojím se jich, a přitom je chci vidět."
};
