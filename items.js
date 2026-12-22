/* Předměty: sbírají se venku do batohu (ručička), po návratu se vyloží do skladu. Používat (opravy, výroba) jde jen předmět,
   jehož anglický název znám: neznámý předmět je v batohu jako „???“ a musím ho přeložit.
   kind: mat = materiál (počítá se jako díl na opravy místností), food = jídlo, spec = zvláštní. */
window.ITEMS = {
  metal: { en: "metal", cz: "kov", kind: "mat", icon: "art/out/metal.png" },
  wire: { en: "wire", cz: "drát", kind: "mat", icon: "art/out/wire.png" },
  pipe: { en: "pipe", cz: "trubka", kind: "mat", icon: "art/out/pipe.png" },
  glass: { en: "glass", cz: "sklo", kind: "mat", icon: "art/out/glass.png" },
  wood: { en: "wood", cz: "dřevo", kind: "mat", icon: "art/out/wood.png" },
  battery: { en: "battery", cz: "baterie", kind: "mat", icon: "art/out/battery.png" },
  rope: { en: "rope", cz: "lano", kind: "mat", icon: "art/out/rope.png" },
  screws: { en: "screw", cz: "šroub", kind: "mat", icon: "art/out/screws.png" },
  oil: { en: "oil", cz: "olej", kind: "mat", icon: "art/out/oil.png" },
  scrap: { en: "scrap", cz: "šrot", kind: "mat", icon: "art/out/scrap.png" },
  chain: { en: "chain", cz: "řetěz", kind: "mat", icon: "art/out/chain.png" },
  spring: { en: "spring", cz: "pružina", kind: "mat", icon: "art/out/spring.png" },
  wheel: { en: "wheel", cz: "kolo", kind: "mat", icon: "art/out/wheel.png" },
  can: { en: "can", cz: "konzerva", kind: "food", heal: 3, icon: "art/out/can.png", note: "Studená konzerva (+3 HP). V kuchyni z ní s vodou uvaříš teplé jídlo." },
  salt: { en: "salt", cz: "sůl", kind: "food", icon: "art/out/salt.png", note: "Sůl do kuchyně — hodí se na pečené maso a horkou polévku." },
  meat: { en: "meat", cz: "maso", kind: "food", heal: 2, icon: "art/out/meat.png", note: "Syrové maso (+2 HP). V kuchyni z něj uvaříš pečené maso nebo polévku." },
  pot: { en: "pot", cz: "hrnec", kind: "spec", icon: "art/out/pot.png" },
  key: { en: "key", cz: "klíč", kind: "spec", icon: "art/out/key.png", note: "Na cedulce je napsáno TOWER. Klíč od věže s červeným světlem?" },
  collar: { en: "collar", cz: "obojek", kind: "spec", icon: "art/out/collar.png", note: "Na známce je napsáno MAX. Ten pes někomu patřil." },
  water: { en: "water", cz: "voda", kind: "food", heal: 2, drink: true, icon: "art/out/water.png", note: "Pitná voda (+2 HP). Používá se i na vaření v kuchyni." },
  stew: { en: "stew", cz: "teplá konzerva", kind: "food", cooked: true, heal: 6, icon: "art/out/can.png", note: "Ohřáté jídlo z kuchyně. V terénu i v boji doplní +6 HP." },
  roast: { en: "roast", cz: "pečené maso", kind: "food", cooked: true, heal: 7, icon: "art/out/meat.png", note: "Osolené pečené maso z kuchyně. V terénu i v boji doplní +7 HP." },
  soup: { en: "soup", cz: "horká polévka", kind: "food", cooked: true, heal: 10, icon: "art/out/pot.png", note: "Silná polévka z kuchyně II. V terénu i v boji doplní +10 HP." },
  ration: { en: "ration", cz: "vydatná porce", kind: "food", cooked: true, heal: 99, fed: true, icon: "art/out/pot.png", note: "Jídlo z kuchyně III. Doplní zdraví naplno a přidá +1 AP do příštího boje." },
  bottle: { en: "bottle", cz: "láhev", kind: "spec", icon: "art/out/bottle.png", note: "Prázdná láhev. V dílně z ní s olejem udělám zápalnou láhev." },
  firebomb: { en: "fire bottle", cz: "zápalná láhev", kind: "spec", icon: "art/out/firebomb.png", note: "Zbraň na hod: v boji zasáhne cíl i čtverce kolem něj." },
  cat: { en: "cat", cz: "kočka", kind: "spec", icon: "art/out/cat.png", note: "Mia. Malá černá kočka paní Rose." }
};
// co padne z nepřátel (po boji: Prohledat)
// (nepřítel může mít kořist i přímo v zadání obrazovky: foes: [{ type, x, y, loot: [...] }])
window.LOOT = { dog: [["meat"], ["collar"]], rat: [["scrap"]], boss: [["key", "metal", "metal", "screws", "battery"]],
  boar: [["meat"], ["meat", "$2"]], raider: [["$5", "screws"], ["$4", "bottle"], ["$6"]], thug: [["$3", "pipe"], ["$4"], ["$2", "rope"]],
  drone: [["battery"], ["wire", "glass"], ["wire"]], captain: [["$30", "weapon:rifle"]], guard: [["battery", "metal", "metal", "wire"]] };
// výroba v dílně: z čeho se co vyrobí (předměty musí být přeložené)
window.CRAFT = [{ id: "firebomb", from: { bottle: 1, oil: 1 }, dilna: 1, learn: [["fire bottle", "zápalná láhev"]] }];
// vaření v kuchyni: teplá jídla na cesty i do boje (vyžadují úroveň kuchyně)
window.COOK = [
  { id: "stew", from: { can: 1, water: 1 }, kuchyne: 1, heal: 6, learn: [["stew", "teplá konzerva"], ["warm", "teplý"]] },
  { id: "roast", from: { meat: 1, salt: 1 }, kuchyne: 1, heal: 7, learn: [["roast", "pečené maso"], ["cook", "vařit"]] },
  { id: "soup", from: { meat: 1, water: 1, salt: 1 }, kuchyne: 2, heal: 10, learn: [["soup", "horká polévka"], ["boil", "vařit vodu"]] },
  { id: "ration", from: { can: 1, meat: 1, water: 1 }, kuchyne: 3, heal: 99, fed: true, learn: [["ration", "vydatná porce"], ["fresh", "čerstvý"]] }
];
