// Povrch 2: benzínka u silnice. Hlídají ji dva zdivočelí psi (tahový boj, fight.js); bez pistole se sem nedá jít. (silnice z Povrchu vede na východ). Prozkoumej 5 věcí. Předměty = slova; díly (baterie, lano, šrouby) zmizí z mapy.
// Slova pro kuchyň (food, can, salt, pot, hungry, eat) a pro vylepšení dílny (battery, rope, screw, nail, oil).
// Mapa 9 x 8 čtverců + obzor (2 řádky). Obrázek art/outside2.webp, zvětšeniny art/cu/*.webp (tools/art/out2.py).
window.OUT2 = {
  bg: "outside2.webp",
  place: "Benzínka",
  start: [1, 3],
  cols: 9, rows: 7,
  entries: { out1: [1, 3], out3: [7, 3] },
  tier: 1, respawn: 0.4,  // nebezpečnost místa a šance, že se nepřátelé vrátí (za výpravu)
  goal: 5,
  // boj: dva psi u ohniště. Začne hned po příchodu, dokud nejsou poražení.
  foes: [{ type: "dog", x: 4, y: 5 }, { type: "dog", x: 6, y: 4 }],
  foesIntro: "Psi! Dva. Vrčí a jdou po mně.",
  lookText: "Rozhlédni se: obchod, stojany, police, ohniště…",
  doneText: "Vím dost. Silnice vlevo vede zpátky k poklopu.",
  goalToast: "Vím dost. Můžu se vrátit k poklopu.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["I am hungry.", "Mám hlad."], props: [["hungry", "hladový"], ["eat", "jíst"], ["tired", "unavený"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 3, w: 1, h: 1, block: false, go: "out1", img: "ico/arrow.webp", flip: true },
    { id: "east", kind: "road", x: 8, y: 3, w: 1, h: 1, block: false, go: "out3", need: "out2", img: "ico/arrow.webp", wait: "Silnice vede dál. Nejdřív se ale rozhlédnu tady." },
    { id: "shop", kind: "shop", x: 1, y: -2, w: 5, h: 3, look: true, say: "Shop.", word: "shop", cz: "obchod", also: [["window", "okno"]], sent: ["An old shop. The windows are broken.", "Starý obchod. Okna jsou rozbitá."], note: "Na dveřích pořád visí cedulka OPEN. Uvnitř tma.", props: [["closed", "zavřený"], ["dark", "tmavý"]] },
    { id: "wind", kind: "wind", x: 7, y: -2, w: 2, h: 3, look: true, say: "Wind.", word: "wind", cz: "vítr", also: [["power", "energie"]], sent: ["A wind turbine. No power.", "Větrná elektrárna. Žádná energie."], note: "Jedna lopatka leží v trávě. Kdyby se otáčela, byla by elektřina.", props: [["broken", "rozbitý"], ["tall", "vysoký"]] },
    { id: "pump", kind: "pump", x: 2, y: 1, w: 2, h: 1, look: true, say: "Pump.", word: "pump", cz: "stojan", also: [["gas", "benzín"]], sent: ["The pump is empty. No gas.", "Stojan je prázdný. Žádný benzín."], props: [["empty", "prázdný"], ["red", "červený"]] },
    { id: "shelf", kind: "shelf", x: 7, y: 1, w: 1, h: 1, look: true, pick: ["can", "salt"], actText: "Police s konzervami.", say: "Shelf.", word: "shelf", cz: "police", also: [["can", "konzerva"], ["food", "jídlo"], ["salt", "sůl"]], sent: ["Cans! Food! And salt.", "Konzervy! Jídlo! A sůl."], note: "Někdo už si půlku vzal. Zbytek nechal. Proč?", props: [["dusty", "zaprášený"], ["full", "plný"]] },
    { id: "barrel", kind: "barrel", x: 1, y: 5, w: 1, h: 1, look: true, pick: "oil", actText: "Sud s olejem. Trochu si načepuju.", say: "Barrel.", word: "barrel", cz: "sud", also: [["oil", "olej"]], sent: ["Oil. Black and thick.", "Olej. Černý a hustý."], props: [["black", "černý"], ["thick", "hustý"]] },
    { id: "fire", kind: "fire", x: 5, y: 5, w: 1, h: 1, look: true, pick: "pot", actText: "Ohniště. Vedle stojí hrnec.", say: "Fire.", word: "fire", cz: "oheň", also: [["pot", "hrnec"], ["warm", "teplý"]], sent: ["Ashes. Still warm. Someone cooked here.", "Popel. Ještě teplý. Někdo tu vařil."], note: "Stopy vedou až sem. Někdo tu byl dnes ráno.", props: [["warm", "teplý"], ["fresh", "čerstvý"]] },
    { id: "tire", kind: "tire", x: 8, y: 5, w: 1, h: 1, look: true, say: "Tire.", word: "tire", cz: "pneumatika", also: [["wheel", "kolo"]], sent: ["Old tires. No car.", "Staré pneumatiky. Žádné auto."], props: [["round", "kulatý"], ["heavy", "těžký"]] },
    { id: "battery", kind: "battery", x: 2, y: 6, w: 1, h: 1, part: true, img: "out/battery.png", say: "Battery.", word: "battery", cz: "baterie", sent: ["A battery. I take it.", "Baterie. Beru si ji."], props: [["heavy", "těžký"]] },
    { id: "rope", kind: "rope", x: 6, y: 6, w: 1, h: 1, part: true, img: "out/rope.png", say: "Rope.", word: "rope", cz: "lano", sent: ["A rope. I take it.", "Lano. Beru si ho."], props: [["long", "dlouhý"]] },
    { id: "screws", kind: "screws", x: 5, y: 1, w: 1, h: 1, part: true, img: "out/screws.png", say: "Screws.", word: "screw", cz: "šroub", also: [["nail", "hřebík"]], sent: ["Screws and nails. I take them.", "Šrouby a hřebíky. Beru si je."], props: [["small", "malý"]] }
  ],
  journal: "Day two. I walk on the road to a gas station. The shop is dark. There is food on a shelf, and a fire is still warm. Someone cooks here. Who?",
  journalCz: "Den druhý. Jdu po silnici k benzínce. Obchod je tmavý. Na polici je jídlo a oheň je ještě teplý. Někdo tady vaří. Kdo?"
};
