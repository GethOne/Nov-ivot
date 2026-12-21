/* Výbava: angličtina předměty „boostuje“. Každý předmět má sadu slov.
   - Úroveň (0 = rozbitý, I-III): v dílně za konkrétní předměty ze skladu (items) a zkoušku z gramatiky (gram, viz gram.js).
   - Spolehlivost = jak dobře znáš slova předmětu pro jeho úroveň (síla v paměti, neznámé slovo = 0). Testík = čištění.
   - Když spolehlivost klesá, předmět se nerozbije: zbraň se víc zasekává, vesta častěji nepovolí, svítilna míň pomáhá.
   n = kolik prvních slov ze seznamu patří k úrovni I, II, III (z nich se počítá spolehlivost). dilna = potřebná úroveň dílny. */
window.GEAR = {
  pistol: {
    slot: "Zbraň", name: "Pistole", icon: "art/ico/pistol.webp", img: "art/cu/pistol.webp",
    words: [["gun", "zbraň"], ["load", "nabít"], ["aim", "mířit"], ["shoot", "střílet"], ["barrel", "hlaveň"], ["trigger", "spoušť"], ["bullet", "náboj"], ["spring", "pružina"], ["grip", "rukojeť"], ["safety", "pojistka"]],
    n: [4, 7, 10],
    stats: { dmg: [0, 2, 2, 3], mag: [0, 6, 6, 8], aim: [0, 0, 10, 10] },
    found: "Ve skříňce v dílně leží stará pistole. Zrezivělá, ale celá.",
    levels: [
      { name: "Stará pistole", gives: "Pistole zase střílí.", items: {}, gram: "be", dilna: 1 },
      { name: "Hledí", gives: "+10 % k přesnosti.", items: { glass: 1, screws: 1 }, gram: "s3", dilna: 1 },
      { name: "Nová hlaveň", gives: "Poškození 3, zásobník 8.", items: { pipe: 1, metal: 1, oil: 1 }, gram: "cont", dilna: 2 }
    ]
  },
  vest: {
    slot: "Zbroj", name: "Vesta", icon: "art/ico/vest.webp", img: "art/cu/vest.webp",
    words: [["vest", "vesta"], ["chest", "hrudník"], ["strap", "popruh"], ["protect", "chránit"], ["plate", "plát"], ["layer", "vrstva"], ["belt", "opasek"], ["shoulder", "rameno"], ["pocket", "kapsa"], ["heavy", "těžký"]],
    n: [4, 7, 10],
    stats: { armor: [0, 1, 2, 3] },
    found: "Na háku visí stará vesta. Chybí jí pláty.",
    levels: [
      { name: "Plát na hrudi", gives: "Ubere 1 z každé rány.", items: {}, gram: "have", dilna: 1 },
      { name: "Popruhy", gives: "Ubere 2 z každé rány.", items: { rope: 1, metal: 1 }, gram: "can", dilna: 1 },
      { name: "Ramena", gives: "Ubere 3 z každé rány.", items: { metal: 1, screws: 1, wood: 1 }, gram: "cont", dilna: 2 }
    ]
  },
  flashlight: {
    slot: "Vybavení", name: "Svítilna", icon: "art/ico/flashlight.webp", img: "art/cu/flashlight.webp",
    words: [["lamp", "lampa"], ["switch", "vypínač"], ["bright", "jasný"], ["dark", "tmavý"], ["beam", "paprsek"], ["battery", "baterie"], ["lens", "čočka"], ["press", "zmáčknout"], ["glass", "sklo"], ["see", "vidět"]],
    n: [4, 7, 10],
    stats: { aim: [0, 5, 10, 15] },
    found: "V šuplíku je svítilna. Bez baterie nesvítí. Světlo oslní nepřítele a pomůže mířit.",
    levels: [
      { name: "Baterie", gives: "+5 % k přesnosti.", items: { battery: 1 }, gram: "can", dilna: 1 },
      { name: "Čočka", gives: "+10 % k přesnosti.", items: { glass: 1 }, gram: "s3", dilna: 1 },
      { name: "Silný paprsek", gives: "+15 % k přesnosti.", items: { wire: 1, battery: 1 }, gram: "cont", dilna: 2 }
    ]
  }
};

/* Nepřátelé pro boj. hp, dmg (kousnutí), spd (kolik čtverců ujde za tah). weak = slova z anglického popisu v bestiáři:
   když je všechna znám, vím, kam mířit (šance na zásah do slabého místa). */
window.FOES = {
  dog: { name: "Zdivočelý pes", img: "art/foe/dog.png", w: 60, h: 48, xp: 10, hp: 3, dmg: 2, spd: 3, beast: "dog", weak: ["wild", "fast", "bite", "head"] },
  rat: { name: "Krysa", img: "art/foe/rat.png", w: 52, h: 39, xp: 6, hp: 2, dmg: 1, spd: 4, beast: "rat", weak: ["rat", "teeth", "eye", "small"] },
  // boss: pancíř (armor) ubere z každé rány kromě rány do hlavy; útočí i na dálku (range, rdmg, racc = šance v %)
  boss: { name: "Šrotař", img: "art/foe/boss.png", w: 70, h: 86, xp: 150, hp: 12, dmg: 3, spd: 2, armor: 1, range: 4, rdmg: 3, racc: 50, boss: true, beast: "boss", weak: ["slow", "armor", "helmet", "head"] }
};
