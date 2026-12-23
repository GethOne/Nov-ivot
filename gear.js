/* Výbava: angličtina předměty „boostuje“. Každý předmět má sadu slov.
   - Úroveň (0 = rozbitý, I-III): v dílně za konkrétní předměty ze skladu (items) a zkoušku z gramatiky (gram, viz gram.js).
   - Spolehlivost = jak dobře znáš slova předmětu pro jeho úroveň (síla v paměti, neznámé slovo = 0). Testík = čištění.
   - Když spolehlivost klesá, předmět se nerozbije: zbraň se víc zasekává, vesta častěji nepovolí, svítilna míň pomáhá.
   n = kolik prvních slov ze seznamu patří k úrovni I, II, III (z nich se počítá spolehlivost). dilna = potřebná úroveň dílny. */
window.GEAR = {
  pistol: {
    slot: "Zbraň", name: "Pistole", icon: "art/ico/pistol.webp", img: "art/cu/pistol.webp", get: "dilna",
    wpn: { ap: 4, apAim: 5, range: 7, fall: 7, sound: "BANG!" },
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
  knife: {
    slot: "Zbraň", name: "Nůž", icon: "art/ico/knife.webp", img: "art/cu/knife.webp", get: "dilna",
    wpn: { melee: true, ap: 3, apAim: 4, range: 1, sound: "ŠVIH!" },
    words: [["knife", "nůž"], ["sharp", "ostrý"], ["cut", "řezat"], ["close", "blízko"], ["blade", "čepel"], ["handle", "rukojeť"], ["point", "hrot"], ["fast", "rychlý"], ["quiet", "tichý"], ["steel", "ocel"]],
    n: [4, 7, 10],
    stats: { dmg: [0, 2, 3, 3], aim: [0, 0, 5, 10] },
    found: "V šuplíku v dílně leží starý kuchyňský nůž. Tupý, ale celý. Zbraň na blízko, bez nábojů.",
    levels: [
      { name: "Nabroušený nůž", gives: "Úder za 3 AP, poškození 2. Jen na sousední čtverec.", items: {}, gram: "art", dilna: 1 },
      { name: "Pevná rukojeť", gives: "Poškození 3, přesnost +5 %.", items: { wood: 1, rope: 1 }, gram: "plural", dilna: 1 },
      { name: "Ocelová čepel", gives: "Přesnost +10 %.", items: { metal: 1, oil: 1 }, gram: "imp", dilna: 2 }
    ]
  },
  bat: {
    slot: "Zbraň", name: "Baseballová pálka", icon: "art/ico/bat.webp", img: "art/cu/bat.webp", get: "Robot ve škole ji dá za baterii.",
    wpn: { melee: true, ap: 4, apAim: 5, range: 1, sound: "PRÁSK!" },
    words: [["bat", "pálka"], ["hit", "udeřit"], ["hard", "tvrdý"], ["wood", "dřevo"], ["swing", "máchnout"], ["heavy", "těžký"], ["strong", "silný"], ["ball", "míč"], ["sport", "sport"], ["break", "rozbít"]],
    n: [4, 7, 10],
    stats: { dmg: [0, 3, 4, 4], aim: [0, 0, 0, 5], stun: [0, 25, 35, 45] },
    found: "Školní pálka na baseball. Úder na blízko může nepřítele omráčit: jedno kolo nic neudělá.",
    levels: [
      { name: "Pálka", gives: "Úder 3, šance 25 % omráčit.", items: {}, gram: "there", dilna: 1 },
      { name: "Omotaná drátem", gives: "Úder 4, omráčí v 35 %.", items: { wire: 1, screws: 1 }, gram: "prepP", dilna: 1 },
      { name: "Okovaná", gives: "Omráčí v 45 %, přesnost +5 %.", items: { metal: 1, chain: 1 }, gram: "s3", dilna: 2 }
    ]
  },
  shotgun: {
    slot: "Zbraň", name: "Brokovnice", icon: "art/ico/shotgun.webp", img: "art/cu/shotgun.webp", get: "Farmář Karel ji dá tomu, komu věří.",
    wpn: { ap: 5, apAim: 6, range: 4, fall: 16, sound: "BUM!" },
    words: [["shotgun", "brokovnice"], ["near", "blízko"], ["loud", "hlasitý"], ["two", "dva"], ["shell", "náboj do brokovnice"], ["wide", "široký"], ["kick", "zpětný ráz"], ["reload", "přebít"], ["farm", "farma"], ["danger", "nebezpečí"]],
    n: [4, 7, 10],
    stats: { dmg: [0, 4, 5, 6], mag: [0, 2, 2, 3], aim: [0, 0, 5, 5] },
    found: "Stará brokovnice. Zblízka je strašná, na dálku skoro netrefí (dostřel 4 čtverce).",
    levels: [
      { name: "Stará brokovnice", gives: "Poškození 4, dvě rány, dostřel 4.", items: {}, gram: "neg", dilna: 1 },
      { name: "Nová pažba", gives: "Poškození 5, přesnost +5 %.", items: { wood: 1, screws: 1 }, gram: "ques", dilna: 2 },
      { name: "Třetí náboj", gives: "Poškození 6, zásobník 3.", items: { pipe: 1, spring: 1, oil: 1 }, gram: "wh", dilna: 2 }
    ]
  },
  rifle: {
    slot: "Zbraň", name: "Puška", icon: "art/ico/rifle.webp", img: "art/cu/rifle.webp", get: "Má ji Kapitán na nádraží.",
    wpn: { ap: 5, apAim: 6, range: 10, fall: 3, sound: "PRÁSK!" },
    words: [["rifle", "puška"], ["far", "daleko"], ["scope", "puškohled"], ["target", "cíl"], ["breathe", "dýchat"], ["still", "nehybně"], ["slow", "pomalý"], ["sight", "mířidla"], ["exact", "přesný"], ["wind", "vítr"]],
    n: [4, 7, 10],
    stats: { dmg: [0, 3, 4, 5], mag: [0, 5, 5, 6], aim: [0, 10, 15, 20] },
    found: "Kapitánova puška. Přesná i na velkou dálku.",
    levels: [
      { name: "Kapitánova puška", gives: "Poškození 3, přesnost +10 %, dostřel 10.", items: {}, gram: "was", dilna: 1 },
      { name: "Puškohled", gives: "Poškození 4, přesnost +15 %.", items: { glass: 2, screws: 1 }, gram: "past", dilna: 2 },
      { name: "Lepší hlaveň", gives: "Poškození 5, zásobník 6, přesnost +20 %.", items: { pipe: 1, metal: 1, oil: 1 }, gram: "pastIrr", dilna: 3 }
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
  dog: { name: "Zdivočelý pes", img: "art/foe/dog.png", w: 60, h: 48, xp: 10, hp: 4, dmg: 2, spd: 3, beast: "dog", weak: ["wild", "fast", "bite", "head"] },
  rat: { name: "Krysa", img: "art/foe/rat.png", w: 52, h: 39, xp: 6, hp: 2, dmg: 1, spd: 4, beast: "rat", weak: ["rat", "teeth", "eye", "small"] },
  // boss: pancíř (armor) ubere z každé rány kromě rány do hlavy; útočí i na dálku (range, rdmg, racc = šance v %)
  boss: { name: "Šrotař", img: "art/foe/boss.png", w: 70, h: 86, xp: 150, hp: 12, dmg: 3, spd: 2, armor: 1, range: 4, rdmg: 3, racc: 50, boss: true, beast: "boss", weak: ["slow", "armor", "helmet", "head"], rverb: "střílí hřebíky", rsfx: "PSST!" },
  // sektor A1: město a okolí
  boar: { name: "Divoké prase", img: "art/foe/boar.png", w: 64, h: 46, xp: 14, hp: 10, dmg: 3, spd: 3, beast: "boar", weak: ["pig", "big", "angry", "eye"] },
  raider: { name: "Nájezdník", img: "art/foe/raider.png", w: 50, h: 80, xp: 18, hp: 5, dmg: 2, spd: 2, range: 5, rdmg: 2, racc: 45, beast: "raider", weak: ["bad", "gun", "strong", "head"], rverb: "střílí", rsfx: "BANG!", human: true },
  thug: { name: "Rváč", img: "art/foe/thug.png", w: 54, h: 80, xp: 16, hp: 6, dmg: 3, spd: 3, beast: "thug", weak: ["angry", "fast", "far", "stay"], human: true },
  drone: { name: "Dron", img: "art/foe/drone.png", w: 54, h: 40, xp: 15, hp: 5, dmg: 1, spd: 3, range: 5, rdmg: 3, racc: 55, fly: true, beast: "drone", weak: ["fly", "red", "light", "eye"], rverb: "pálí laserem", rsfx: "ZZT!" },
  captain: { name: "Kapitán Rex", img: "art/foe/captain.png", w: 60, h: 88, xp: 200, hp: 16, dmg: 3, spd: 2, armor: 1, range: 6, rdmg: 3, racc: 55, boss: true, beast: "captain", weak: ["red", "hat", "strong", "fast"], rverb: "pálí z pušky", rsfx: "PRÁSK!", human: true },
  guard: { name: "Strážce", img: "art/foe/guard.png", w: 86, h: 96, xp: 260, hp: 22, dmg: 3, spd: 1, armor: 2, range: 5, rdmg: 3, racc: 55, boss: true, beast: "guard", weak: ["old", "slow", "battery", "back"], rverb: "pálí laserem", rsfx: "ZZZT!" }
};
