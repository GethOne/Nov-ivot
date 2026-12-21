// Povrch 3: rozbitá autobusová zastávka mezi benzínkou a sběrným dvorem. Z kanálu vylézají krysy (boj).
// Mapa 9 x 8 čtverců + obzor. Obrázek art/outside3.webp, zvětšeniny art/cu/*.webp (tools/art/out3.py).
window.OUT3 = {
  bg: "outside3.webp",
  place: "Zastávka",
  start: [1, 3],
  cols: 9, rows: 7,
  entries: { out2: [1, 3], out4: [7, 3] },
  tier: 2, respawn: 0.5,  // nebezpečnost místa a šance, že se nepřátelé vrátí (za výpravu)
  goal: 4,
  foes: [{ type: "rat", x: 5, y: 5, loot: ["scrap"] }, { type: "rat", x: 7, y: 5, loot: [] }, { type: "rat", x: 6, y: 6, loot: ["scrap"] }],
  foesIntro: "Z kanálu lezou krysy! Velké jako kočky.",
  lookText: "Rozhlédni se: autobus, zastávka, vozík, kanál…",
  doneText: "Vím dost. Silnice vpravo vede ke sběrnému dvoru.",
  goalToast: "Vím dost. Cesta vpravo vede dál.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["I am tired. But I go on.", "Jsem unavený. Ale jdu dál."], props: [["tired", "unavený"], ["far", "daleko"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 3, w: 1, h: 1, block: false, go: "out2", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 3, w: 1, h: 1, block: false, go: "out4", need: "out3", img: "ico/arrow.webp", wait: "Silnice vede ke sběrnému dvoru. Nejdřív se ale rozhlédnu tady." },
    { id: "billboard", kind: "billboard", x: 0, y: -2, w: 3, h: 2, look: true, say: "Junk yard.", word: "junk", cz: "harampádí", also: [["yard", "dvůr"]], sent: ["Junk yard. One kilometre.", "Sběrný dvůr. Jeden kilometr."], note: "Někdo šipku přemaloval čerstvou barvou. Dvůr někomu patří.", props: [["far", "daleko"], ["big", "velký"]] },
    { id: "tower", kind: "tower", x: 6, y: -2, w: 3, h: 2, look: true, say: "Tower.", word: "tower", cz: "věž", also: [["light", "světlo"]], sent: ["A tower. A red light blinks.", "Věž. Bliká červené světlo."], note: "Rádiová věž. Někde tam pořád teče proud.", props: [["red", "červený"], ["high", "vysoký"]] },
    { id: "stop", kind: "stop", x: 1, y: 0, w: 2, h: 1, look: true, say: "Bus stop.", word: "stop", cz: "zastávka", also: [["time", "čas"]], sent: ["The last bus is at 23:15.", "Poslední autobus jede ve 23:15."], note: "Poslední autobus. Kdy asi jel naposledy?", props: [["last", "poslední"], ["late", "pozdě"]] },
    { id: "bus", kind: "bus", x: 4, y: 0, w: 3, h: 2, look: true, pick: "spring", actText: "Autobus. Ze sedadla by šla vyndat pružina.", say: "Bus.", word: "bus", cz: "autobus", also: [["seat", "sedadlo"]], sent: ["An old yellow bus. No driver.", "Starý žlutý autobus. Žádný řidič."], props: [["yellow", "žlutý"], ["empty", "prázdný"]] },
    { id: "cart", kind: "cart", x: 2, y: 5, w: 1, h: 1, look: true, pick: "wheel", actText: "Nákupní vozík. Kolečko by šlo utrhnout.", say: "Cart.", word: "cart", cz: "vozík", also: [["wheel", "kolo"]], sent: ["A shopping cart. One wheel is loose.", "Nákupní vozík. Jedno kolečko je volné."], props: [["loose", "volný"], ["metal", "kov"]] },
    { id: "sewer", kind: "sewer", x: 6, y: 5, w: 1, h: 1, block: false, look: true, say: "Sewer.", word: "sewer", cz: "kanál", also: [["rat", "krysa"]], sent: ["Rats live down there.", "Tam dole žijí krysy."], props: [["dark", "tmavý"], ["wet", "mokrý"]] },
    { id: "chain", kind: "chain", x: 0, y: 6, w: 1, h: 1, part: true, img: "out/chain.png", say: "Chain.", word: "chain", cz: "řetěz", sent: ["A chain. I take it.", "Řetěz. Beru si ho."], props: [["heavy", "těžký"], ["long", "dlouhý"]] }
  ],
  journal: "Day three. A bus stop. The last bus came many years ago. Rats live in the sewer. A big sign says: junk yard. On a tower, a red light blinks.",
  journalCz: "Den třetí. Autobusová zastávka. Poslední autobus jel před mnoha lety. V kanálu žijí krysy. Velká cedule říká: sběrný dvůr. Na věži bliká červené světlo."
};
