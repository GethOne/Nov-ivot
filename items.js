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
  can: { en: "can", cz: "konzerva", kind: "food", icon: "art/out/can.png" },
  salt: { en: "salt", cz: "sůl", kind: "food", icon: "art/out/salt.png" },
  meat: { en: "meat", cz: "maso", kind: "food", icon: "art/out/meat.png" },
  pot: { en: "pot", cz: "hrnec", kind: "spec", icon: "art/out/pot.png" },
  key: { en: "key", cz: "klíč", kind: "spec", icon: "art/out/key.png", note: "Na cedulce je napsáno TOWER. Klíč od věže s červeným světlem?" },
  collar: { en: "collar", cz: "obojek", kind: "spec", icon: "art/out/collar.png", note: "Na známce je napsáno MAX. Ten pes někomu patřil." },
  water: { en: "water", cz: "voda", kind: "food", icon: "art/out/water.png" },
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
