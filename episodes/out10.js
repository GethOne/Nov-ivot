// Sektor A1, místo 10: Nemocnice. Bezpečnostní drony střílejí na každého. Doktorka Lena se schovává v ordinaci.
window.OUT10 = {
  bg: "outside10.webp",
  place: "Nemocnice",
  start: [4, 6],
  entries: { out6: [4, 6] },
  tier: 4, respawn: 0.4, goal: 5,
  foes: [{ type: "drone", x: 3, y: 2, loot: ["battery"] }, { type: "drone", x: 6, y: 3, loot: ["wire"] }, { type: "rat", x: 2, y: 4 }],
  foesIntro: "Drony! Bezpečnostní drony nemocnice. Střílejí laserem.",
  waveIntro: "Další drony! Někde se pořád nabíjejí.",
  lookText: "Rozhlédni se: recepce, plakát s tělem, rentgen, lékárna, postele…",
  doneText: "Vím dost. Ven se jde dole.",
  goalToast: "Vím dost. Ven se jde dole.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["A hospital. I know this smell.", "Nemocnice. Tuhle vůni znám."], props: [["sick", "nemocný"], ["afraid", "vystrašený"]] },
  objects: [
    { id: "exit", kind: "road", x: 4, y: 7, w: 1, h: 1, block: false, go: "out6", img: "ico/down.webp" },
    { id: "reception", kind: "c10_reception", x: 0, y: -2, w: 3, h: 2, look: true, say: "Hospital.", word: "hospital", cz: "nemocnice", also: [["nurse", "zdravotní sestra"]], sent: ["Greenfield Hospital. Reception.", "Nemocnice Greenfield. Recepce."], props: [["white", "bílý"], ["quiet", "tichý"]] },
    { id: "poster", kind: "c10_poster", x: 3, y: -2, w: 2, h: 2, look: true, say: "The body.", word: "body", cz: "tělo", also: [["head", "hlava"], ["arm", "paže"], ["leg", "noha"], ["foot", "chodidlo"]], sent: ["The human body: head, arm, leg, foot.", "Lidské tělo: hlava, paže, noha, chodidlo."], props: [["healthy", "zdravý"], ["strong", "silný"]] },
    { id: "xray", kind: "c10_xray", x: 5, y: -2, w: 1, h: 2, look: true, say: "A tooth.", word: "tooth", cz: "zub", also: [["mouth", "ústa"]], sent: ["An X-ray of a mouth. One tooth is black.", "Rentgen úst. Jeden zub je černý."], props: [["white", "bílý"], ["black", "černý"]] },
    { id: "pharmacy", kind: "c10_pharmacy", x: 6, y: -2, w: 3, h: 2, look: true, say: "Health.", word: "health", cz: "zdraví", also: [["healthy", "zdravý"], ["sick", "nemocný"]], sent: ["Pharmacy. Medicine for health. It is empty.", "Lékárna. Léky pro zdraví. Je prázdná."], props: [["empty", "prázdný"], ["important", "důležitý"]] },
    { id: "beds", kind: "c10_beds", x: 0, y: 1, w: 2, h: 2, look: true, pick: "metal", actText: "Nemocniční postele. Z jedné jde odšroubovat kovová trubka.", say: "Beds.", word: "sick", cz: "nemocný", also: [["doctor", "lékař"]], sent: ["Beds for sick people. All empty.", "Postele pro nemocné. Všechny prázdné."], props: [["white", "bílý"], ["empty", "prázdný"]] },
    { id: "chart", kind: "c10_chart", x: 8, y: 2, w: 1, h: 1, look: true, say: "Eyes.", word: "eye", cz: "oko", also: [["nose", "nos"], ["ear", "ucho"], ["face", "obličej"]], sent: ["Close one eye. Read the letters.", "Zavři jedno oko. Přečti písmena."], props: [["big", "velký"], ["small", "malý"]] },
    { id: "wheel", kind: "c10_wheelchair", x: 1, y: 5, w: 1, h: 1, look: true, say: "A wheelchair.", word: "chair", cz: "židle", also: [["leg", "noha"]], sent: ["A chair with wheels. For people with bad legs.", "Židle s koly. Pro lidi s nemocnýma nohama."], props: [["old", "starý"], ["useful", "užitečný"]] },
    { id: "desk10", kind: "c10_desk", x: 6, y: 5, w: 2, h: 1, look: true, say: "The doctor's desk.", word: "doctor", cz: "lékař", also: [["exercise", "cvičení"]], sent: ["A note on the desk: walk every day. Exercise is good.", "Vzkaz na stole: každý den choď. Cvičení je dobré."], props: [["tired", "unavený"], ["busy", "zaneprázdněný"]] },
    { id: "lena", npc: "lena", kind: "npc_lena", x: 6, y: 4, w: 1, h: 1, img: "npc/lena.png", tall: true, unless: "lena_home", afterFight: true }
  ],
  journal: "Day ten. The hospital. Security drones shoot at everyone. A doctor lives here. Her name is Lena. She knows Anna.",
  journalCz: "Den desátý. Nemocnice. Bezpečnostní drony střílejí na každého. Bydlí tu doktorka. Jmenuje se Lena. Zná Annu."
};
