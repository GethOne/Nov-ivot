// Sektor A1, místo 11: Farma. Divoká prasata žerou brambory. Farmář Karel nemá rád cizí. Strýc kluka Toma.
window.OUT11 = {
  bg: "outside11.webp",
  place: "Farma",
  start: [1, 4],
  cols: 9, rows: 7,
  entries: { out9: [1, 4], out12: [7, 4] },
  tier: 4, respawn: 0.5, goal: 5,
  foes: [{ type: "boar", x: 5, y: 6, loot: ["meat"] }, { type: "boar", x: 7, y: 5, loot: ["meat"] }],
  foesIntro: "Divoká prasata! Velká a vzteklá. Jdou po mně.",
  waveIntro: "Prasata jsou zpátky v bramborách!",
  lookText: "Rozhlédni se: stodola, větrník, krávy, kůň, ovce, slepice…",
  doneText: "Vím dost. Cesta vpravo vede k nádraží.",
  goalToast: "Vím dost. Vpravo je nádraží.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["Animals. Alive animals!", "Zvířata. Živá zvířata!"], props: [["happy", "šťastný"], ["hungry", "hladový"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 4, w: 1, h: 1, block: false, go: "out9", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 4, w: 1, h: 1, block: false, go: "out12", need: "out11", img: "ico/arrow.webp", wait: "Koleje vedou k nádraží. Nejdřív se rozhlédnu tady." },
    { id: "barn", kind: "c11_barn", x: 0, y: -2, w: 3, h: 2, look: true, say: "A farm.", word: "farm", cz: "farma", also: [["farmer", "farmář"]], sent: ["A red farm. Somebody lives here.", "Červená farma. Někdo tu bydlí."], props: [["red", "červený"], ["big", "velký"]] },
    { id: "windmill", kind: "c11_wind", x: 3, y: -2, w: 2, h: 2, look: true, say: "Weather.", word: "weather", cz: "počasí", also: [["rain", "déšť"], ["snow", "sníh"]], sent: ["No rain for one month. The weather is dry.", "Měsíc nepršelo. Počasí je suché."], props: [["dry", "suchý"], ["hot", "horký"]] },
    { id: "house11", kind: "c11_house", x: 5, y: -2, w: 4, h: 2, look: true, say: "A house.", word: "house", cz: "dům", also: [["garden", "zahrada"]], sent: ["A small house with a garden. Flowers!", "Malý dům se zahrádkou. Květiny!"], props: [["small", "malý"], ["beautiful", "krásný"]] },
    { id: "cows", kind: "c11_cows", x: 1, y: 1, w: 2, h: 1, look: true, say: "Cows.", word: "cow", cz: "kráva", also: [["milk", "mléko"]], sent: ["Two cows. They give milk.", "Dvě krávy. Dávají mléko."], props: [["black", "černý"], ["white", "bílý"]] },
    { id: "horse", kind: "c11_horse", x: 4, y: 1, w: 1, h: 1, look: true, say: "A horse.", word: "horse", cz: "kůň", also: [["ride", "jezdit"]], sent: ["A brown horse. Can I ride it?", "Hnědý kůň. Můžu se na něm svézt?"], props: [["brown", "hnědý"], ["tall", "vysoký"]] },
    { id: "sheep", kind: "c11_sheep", x: 7, y: 1, w: 2, h: 1, look: true, say: "Sheep.", word: "sheep", cz: "ovce", also: [["animal", "zvíře"]], sent: ["Three sheep. One sheep, two sheep, three sheep.", "Tři ovce. Jedna ovce, dvě ovce, tři ovce."], props: [["white", "bílý"], ["quiet", "tichý"]] },
    { id: "pigs", kind: "c11_pigs", x: 1, y: 5, w: 2, h: 2, look: true, say: "Pigs.", word: "pig", cz: "prase", also: [["fat", "tlustý"]], sent: ["Farm pigs. Fat and dirty. Not wild.", "Domácí prasata. Tlustá a špinavá. Ne divoká."], props: [["fat", "tlustý"], ["dirty", "špinavý"]] },
    { id: "chickens", kind: "c11_chickens", x: 4, y: 6, w: 1, h: 1, look: true, pick: "can", actText: "Slepice. V seně je schovaná konzerva.", say: "Chickens.", word: "chicken", cz: "slepice", also: [["egg", "vejce"]], sent: ["Chickens. Eggs for breakfast!", "Slepice. Vejce k snídani!"], props: [["small", "malý"], ["brown", "hnědý"]] },
    { id: "field", kind: "c11_field", x: 6, y: 6, w: 3, h: 1, look: true, say: "Potatoes.", word: "potato", cz: "brambora", also: [["grow", "růst"], ["plant", "rostlina"]], sent: ["Potatoes grow here. The wild pigs eat them.", "Rostou tu brambory. Divoká prasata je žerou."], props: [["green", "zelený"], ["natural", "přírodní"]] },
    { id: "tractor", kind: "c11_tractor", x: 3, y: 3, w: 2, h: 1, look: true, pick: "oil", actText: "Traktor. V nádrži je ještě olej.", say: "A tractor.", word: "drive", cz: "řídit", also: [["machine", "stroj"]], sent: ["An old tractor. Can you drive it?", "Starý traktor. Umíš ho řídit?"], props: [["green", "zelený"], ["heavy", "těžký"]] },
    { id: "farmer", npc: "farmer", kind: "npc_farmer", x: 6, y: 2, w: 1, h: 1, img: "npc/farmer.png", tall: true, afterFight: true },
    { id: "tom2", npc: "tom", kind: "npc_tom", x: 7, y: 3, w: 1, h: 1, img: "npc/tom.png", tall: true, when: "tom_safe" }
  ],
  journal: "Day eleven. A farm: cows, a horse, sheep, chickens. Karel has a gun and he does not like me. But through the window I see two plates on the table. One is small.",
  journalCz: "Den jedenáctý. Farma: krávy, kůň, ovce, slepice. Karel má zbraň a nemá mě rád. Jenže oknem vidím na stole dva talíře. Jeden je malý."
};
