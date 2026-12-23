// Povrch 4: sběrný dvůr. Pán dvora Šrotař (boss) a jeho poslední pes. Před bojem Šrotař mluví (anglicky, rozmazaná slova jdou přečíst).
// Mapa 9 x 8 čtverců + obzor. Obrázek art/outside4.webp (tools/art/out3.py).
window.OUT4 = {
  bg: "outside4.webp",
  place: "Sběrný dvůr",
  start: [1, 3],
  cols: 9, rows: 6,
  entries: { out3: [1, 3], out5: [7, 3] },
  tier: 3, respawn: 0,  // nebezpečnost místa a šance, že se nepřátelé vrátí (za výpravu)
  goal: 4,
  foes: [{ type: "boss", x: 6, y: 2, loot: ["key", "metal", "metal", "screws", "battery"] }, { type: "dog", x: 4, y: 4, loot: ["meat"] }],
  foesIntro: "Šrotař a jeho poslední pes! Šrotař střílí hřebíky i na dálku.",
  boss: {
    name: "Šrotař", img: "art/cu/boss.webp",
    lines: [["This is my yard.", "Tohle je můj dvůr."], ["You killed my dogs.", "Zabil jsi moje psy."], ["Max was my best dog.", "Max byl můj nejlepší pes."], ["Now you pay.", "Teď zaplatíš."]]
  },
  lookText: "Rozhlédni se: jeřáb, trůn, hromada aut, lednice…",
  doneText: "Vím dost. Cesta zpátky k poklopu je dlouhá.",
  goalToast: "Vím dost. Můžu se vrátit domů.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["My hand is shaking.", "Třese se mi ruka."], props: [["afraid", "vystrašený"], ["strong", "silný"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 3, w: 1, h: 1, block: false, go: "out3", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 3, w: 1, h: 1, block: false, go: "out5", need: "out4", img: "ico/arrow.webp", wait: "Za dvorem vede silnice k městu. Nejdřív se rozhlédnu tady." },
    { id: "crane", kind: "crane", x: 0, y: -2, w: 4, h: 2, look: true, say: "Crane.", word: "crane", cz: "jeřáb", also: [["magnet", "magnet"]], sent: ["A crane with a magnet. It holds a car.", "Jeřáb s magnetem. Drží auto."], props: [["high", "vysoký"], ["yellow", "žlutý"]] },
    { id: "junk", kind: "junk", x: 4, y: -2, w: 5, h: 2, look: true, say: "Junk.", word: "junk", cz: "harampádí", also: [["mountain", "hora"]], sent: ["Mountains of junk.", "Hory harampádí."], props: [["big", "velký"], ["dirty", "špinavý"]] },
    { id: "throne", kind: "throne", x: 6, y: 0, w: 2, h: 2, look: true, say: "Throne.", word: "throne", cz: "trůn", also: [["king", "král"]], sent: ["A throne of junk. The king of the yard sits here.", "Trůn z harampádí. Sedí tu král dvora."], props: [["ugly", "ošklivý"], ["proud", "pyšný"]] },
    { id: "pile", kind: "pile", x: 1, y: 0, w: 2, h: 2, look: true, say: "A pile of cars.", word: "pile", cz: "hromada", also: [["car", "auto"]], sent: ["Four cars on a pile.", "Čtyři auta na hromadě."], props: [["heavy", "těžký"], ["old", "starý"]] },
    { id: "fridge", kind: "fridge", x: 4, y: 1, w: 1, h: 1, look: true, pick: "can", actText: "Lednice. Uvnitř jsou konzervy.", say: "Fridge.", word: "fridge", cz: "lednice", also: [["cold", "studený"]], sent: ["A fridge. No power, but there are cans.", "Lednice. Bez proudu, ale jsou v ní konzervy."], props: [["white", "bílý"], ["cold", "studený"]] },
    { id: "container", kind: "container", x: 1, y: 4, w: 2, h: 2, look: true, pick: "wire", actText: "Kontejner plný kabelů.", say: "Container.", word: "container", cz: "kontejner", also: [["cable", "kabel"]], sent: ["A container full of cables.", "Kontejner plný kabelů."], props: [["green", "zelený"], ["full", "plný"]] },
    { id: "machine", kind: "machine", x: 7, y: 5, w: 1, h: 1, look: true, pick: "metal", actText: "Pračka. Plech by se hodil.", say: "Washing machine.", word: "machine", cz: "stroj, pračka", also: [["wash", "prát"]], sent: ["An old washing machine.", "Stará pračka."], props: [["white", "bílý"], ["broken", "rozbitý"]] }
  ],
  journal: "Day four. The junk yard. A big man wants to kill me, so I shoot. Then it is very quiet. His dog was Max. In his pocket there is a key: TOWER. The key is very clean.",
  journalCz: "Den čtvrtý. Sběrný dvůr. Velký chlap mě chce zabít, tak střílím. Pak je velké ticho. Jeho pes se jmenoval Max. V kapse měl klíč s nápisem TOWER. Klíč je úplně čistý."
};
