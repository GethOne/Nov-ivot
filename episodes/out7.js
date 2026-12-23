// Sektor A1, místo 7: Supermarket (uvnitř). Krysy mezi regály. Disketa Jídlo a pití v kanceláři.
window.OUT7 = {
  bg: "outside7.webp",
  place: "Supermarket",
  start: [4, 6],
  entries: { out6: [4, 6] },
  tier: 3, respawn: 0.5, goal: 5,
  foes: [{ type: "rat", x: 3, y: 2 }, { type: "rat", x: 6, y: 2, loot: ["salt"] }, { type: "rat", x: 3, y: 4 }, { type: "rat", x: 7, y: 4, loot: ["can"] }],
  foesIntro: "Krysy! Čtyři. Mezi regály.",
  lookText: "Rozhlédni se: regály, lednice, ovoce, pokladna, kancelář…",
  doneText: "Vím dost. Východ je dole.",
  goalToast: "Vím dost. Ven se jde dole.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["I am hungry. Very hungry.", "Mám hlad. Velký hlad."], props: [["hungry", "hladový"], ["thirsty", "žíznivý"]] },
  objects: [
    { id: "exit", kind: "road", x: 4, y: 7, w: 1, h: 1, block: false, go: "out6", img: "ico/down.webp" },
    { id: "hours", kind: "c7_hours", x: 0, y: -2, w: 3, h: 2, look: true, say: "Open from eight to eight.", word: "open", cz: "otevřený", also: [["close", "zavřít"]], sent: ["Monday to Saturday: eight to eight. Sunday: closed.", "Pondělí až sobota: od osmi do osmi. Neděle: zavřeno."], props: [["early", "brzy"], ["late", "pozdě"]] },
    { id: "sale", kind: "c7_sale", x: 3, y: -2, w: 3, h: 2, look: true, say: "Half price!", word: "half", cz: "polovina", also: [["price", "cena"]], sent: ["Sale! Everything half price!", "Výprodej! Všechno za půl ceny!"], props: [["cheap", "levný"], ["yellow", "žlutý"]] },
    { id: "office", kind: "c7_office", x: 6, y: -2, w: 2, h: 2, look: true, say: "Office.", word: "office", cz: "kancelář", also: [["manager", "vedoucí"]], sent: ["The office. The door is open.", "Kancelář. Dveře jsou otevřené."], props: [["dark", "tmavý"], ["quiet", "tichý"]] },
    { id: "shelfA", kind: "c7_shelfA", x: 1, y: 1, w: 1, h: 3, look: true, pick: "can", actText: "Regál s kávou a čajem. Vzadu je jedna konzerva.", say: "Coffee and tea.", word: "coffee", cz: "káva", also: [["tea", "čaj"], ["sugar", "cukr"]], sent: ["Coffee, tea, sugar. All old.", "Káva, čaj, cukr. Všechno staré."], props: [["brown", "hnědý"], ["old", "starý"]] },
    { id: "shelfB", kind: "c7_shelfB", x: 4, y: 1, w: 1, h: 3, look: true, say: "Chocolate.", word: "chocolate", cz: "čokoláda", also: [["cake", "dort"]], sent: ["Chocolate and cake. Nobody eats them now.", "Čokoláda a dort. Teď je nikdo nejí."], props: [["delicious", "výborný"], ["expensive", "drahý"]] },
    { id: "fridge", kind: "c7_fridge", x: 8, y: -1, w: 1, h: 2, look: true, say: "Milk.", word: "milk", cz: "mléko", also: [["cheese", "sýr"], ["juice", "džus"]], sent: ["Milk, cheese, juice. The fridge is warm.", "Mléko, sýr, džus. Lednice je teplá."], props: [["cold", "studený"], ["warm", "teplý"]] },
    { id: "fruit", kind: "c7_fruit", x: 1, y: 5, w: 2, h: 1, look: true, say: "Fruit and vegetables.", word: "fruit", cz: "ovoce", also: [["vegetable", "zelenina"], ["apple", "jablko"], ["potato", "brambora"]], sent: ["Apples, bananas, potatoes. All dead and dry.", "Jablka, banány, brambory. Všechno mrtvé a suché."], props: [["green", "zelený"], ["brown", "hnědý"]] },
    { id: "till", kind: "c7_till", x: 6, y: 5, w: 3, h: 1, look: true, pick: "$6", actText: "Pokladna. Uvnitř jsou ještě nějaké dolary.", say: "The price.", word: "price", cz: "cena", also: [["money", "peníze"], ["dollar", "dolar"]], sent: ["The price: ten dollars and fifty cents.", "Cena: deset dolarů a padesát centů."], props: [["expensive", "drahý"], ["cheap", "levný"]] },
    { id: "desk", kind: "c7_desk", x: 7, y: 2, w: 2, h: 1, look: true, pick: "disk:jidlo", actText: "Stůl v kanceláři. Leží na něm disketa.", say: "Desk.", word: "desk", cz: "psací stůl", also: [["paper", "papír"]], sent: ["A desk with papers. A list of food.", "Stůl s papíry. Seznam jídla."], props: [["full", "plný"], ["dirty", "špinavý"]] },
    { id: "cart2", kind: "cart", x: 2, y: 6, w: 1, h: 1, look: true, say: "Cart.", word: "cart", cz: "vozík", also: [["shopping", "nakupování"]], sent: ["A shopping cart. Empty.", "Nákupní vozík. Prázdný."], props: [["empty", "prázdný"], ["metal", "kov"]] },
    { id: "water1", kind: "water", x: 6, y: 3, w: 1, h: 1, part: true, item: "water", img: "out/water.png", say: "Water.", word: "water", cz: "voda", sent: ["A bottle of water! Clean water!", "Láhev vody! Čisté vody!"], props: [["clean", "čistý"], ["full", "plný"]] }
  ],
  journal: "Day seven. A supermarket. No bread, no milk, no fruit. Only long empty shelves. But at the back I find clean water. Today that is a very good day.",
  journalCz: "Den sedmý. Supermarket. Žádný chleba, mléko ani ovoce. Jen dlouhé prázdné regály. Až úplně vzadu najdu čistou vodu. Dneska je to moc dobrý den."
};
