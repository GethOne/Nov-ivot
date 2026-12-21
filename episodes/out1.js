// Výprava 1: Povrch. Nebojuje se, jen se rozhlédneš, jak vypadá svět. Prozkoumej aspoň 5 věcí, pak se vrať k poklopu.
// Předměty se sbírají ručičkou do batohu: díly (kov, drát, trubka) zmizí z mapy, z auta jde vzít sklo, ze stromu dřevo (pick).
// Mapa 9 x 8 čtverců + obzor (2 řádky, y = -2 a -1). Obrázek art/outside1.webp, zvětšeniny art/cu/*.webp.
window.OUT1 = {
  bg: "outside1.webp",
  place: "Povrch",
  start: [2, 1],
  cols: 9, rows: 7,
  goal: 5,
  entries: { out2: [7, 3] },
  lookText: "Rozhlédni se: město, kouř, obloha, stopy…",
  doneText: "Vím dost. Můžu se vrátit k poklopu, nebo jít po silnici dál na benzínku.",
  goalToast: "Vím dost. Silnice vpravo vede dál.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["Ash on my hand.", "Popel na mé ruce."], props: [["grey", "šedý"], ["dirty", "špinavý"]] },
  objects: [
    { id: "east", kind: "road", x: 8, y: 3, w: 1, h: 1, block: false, go: "out2", need: "out1", img: "ico/arrow.webp", wait: "Silnice vede dál. Nejdřív se ale rozhlédnu tady.", noGun: "Od benzínky je slyšet štěkot a vrčení. Bez zbraně tam nepůjdu." },
    { id: "hatch", kind: "hatch", x: 0, y: 0, w: 2, h: 2, say: "Hatch.", word: "hatch", cz: "poklop", exit: true },
    { id: "city", kind: "city", x: 0, y: -2, w: 4, h: 2, look: true, say: "City.", word: "city", cz: "město", also: [["ruin", "ruina"]], sent: ["The city is dead.", "Město je mrtvé."], note: "Okna bez světla. Žádný pohyb. Jen vítr.", props: [["dead", "mrtvý"], ["quiet", "tichý"], ["far", "daleko"]] },
    { id: "smoke", kind: "smoke", x: 4, y: -2, w: 2, h: 2, look: true, say: "Smoke.", word: "smoke", cz: "kouř", also: [["fire", "oheň"]], sent: ["Smoke. A fire. Someone?", "Kouř. Oheň. Někdo?"], note: "Oheň sám od sebe nehoří. Někdo ho zapálil?", props: [["black", "černý"], ["grey", "šedý"]] },
    { id: "sky", kind: "sky", x: 6, y: -2, w: 3, h: 2, look: true, say: "Sky.", word: "sky", cz: "obloha", also: [["sun", "slunce"]], sent: ["The sky is orange. The sun is weak.", "Obloha je oranžová. Slunce je slabé."], props: [["orange", "oranžový"], ["hot", "horký"], ["weak", "slabý"]] },
    { id: "sign", kind: "sign", x: 4, y: 0, w: 1, h: 2, look: true, say: "Sign.", word: "sign", cz: "cedule", also: [["danger", "nebezpečí"]], sent: ["Danger.", "Nebezpečí."], note: "Žlutá cedule s vykřičníkem. Varuje před něčím. Před čím?", props: [["yellow", "žlutý"], ["old", "starý"]] },
    { id: "car", kind: "car", x: 5, y: 3, w: 2, h: 1, look: true, pick: "glass", actText: "Staré auto. Rozbité sklo by se mohlo hodit.", say: "Car.", word: "car", cz: "auto", also: [["glass", "sklo"], ["road", "silnice"]], sent: ["An old car. Broken glass.", "Staré auto. Rozbité sklo."], note: "Uvnitř nikdo. Klíčky jsou pořád v zapalování.", props: [["broken", "rozbitý"], ["rusty", "rezavý"], ["empty", "prázdný"]] },
    { id: "crow", kind: "bird", x: 7, y: 0, w: 1, h: 1, look: true, beast: "crow", say: "Bird.", word: "bird", cz: "pták", sent: ["A black bird. It is alive.", "Černý pták. Je živý."], note: "Něco tady pořád žije.", props: [["black", "černý"], ["alive", "živý"]] },
    { id: "tree", kind: "tree", x: 1, y: 4, w: 1, h: 2, look: true, pick: "wood", actText: "Mrtvý strom. Suché dřevo by šlo ulomit.", say: "Tree.", word: "tree", cz: "strom", also: [["wood", "dřevo"]], sent: ["A dead tree. Dry wood.", "Mrtvý strom. Suché dřevo."], props: [["dead", "mrtvý"], ["dry", "suchý"]] },
    { id: "ash", kind: "ash", x: 3, y: 5, w: 2, h: 1, block: false, look: true, say: "Ash.", word: "ash", cz: "popel", sent: ["Grey ash. Everywhere.", "Šedý popel. Všude."], note: "Padá z nebe jako sníh. Jen není studený.", props: [["grey", "šedý"], ["soft", "měkký"]] },
    { id: "steps", kind: "steps", x: 5, y: 6, w: 3, h: 1, block: false, look: true, say: "Footprints.", word: "footprints", cz: "stopy", sent: ["Footprints! Someone is here.", "Stopy! Někdo tu je."], note: "Čerstvé. Menší než moje. Nejsem tu sám.", props: [["fresh", "čerstvý"], ["small", "malý"]] },
    { id: "metal", kind: "metal", x: 7, y: 2, w: 1, h: 1, part: true, img: "out/metal.png", say: "Metal.", word: "metal", cz: "kov", sent: ["Metal. I take it.", "Kov. Beru si ho."], props: [["heavy", "těžký"], ["cold", "studený"]] },
    { id: "wire", kind: "wire", x: 0, y: 6, w: 1, h: 1, part: true, img: "out/wire.png", say: "Wire.", word: "wire", cz: "drát", sent: ["Wire. I take it.", "Drát. Beru si ho."], props: [["long", "dlouhý"], ["thin", "tenký"]] },
    { id: "pipe", kind: "pipe", x: 8, y: 5, w: 1, h: 1, part: true, img: "out/pipe.png", say: "Pipe.", word: "pipe", cz: "trubka", sent: ["A pipe. I take it.", "Trubka. Beru si ji."], props: [["rusty", "rezavý"], ["hard", "tvrdý"]] }
  ],
  // zápis do deníku po návratu (anglicky; neznámá slova jsou rozmazaná)
  journal: "Day one. I am outside. The sky is orange. The city is dead. Grey ash, everywhere. But there is smoke, and there are footprints. I am not alone.",
  journalCz: "Den první. Jsem venku. Obloha je oranžová. Město je mrtvé. Všude šedý popel. Ale je tam kouř a jsou tam stopy. Nejsem sám."
};
