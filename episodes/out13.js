// Sektor A1, místo 13: Rádiová věž. Konec sektoru A1: finální boss Strážce (starý robot) a Prověrka A1 u rádia.
window.OUT13 = {
  bg: "outside13.webp",
  place: "Rádiová věž",
  start: [1, 4],
  cols: 9, rows: 7,
  entries: { out12: [1, 4] },
  tier: 6, respawn: 0, goal: 4,
  foes: [{ type: "guard", x: 6, y: 3, loot: ["battery", "metal", "metal", "wire"] }, { type: "drone", x: 4, y: 1 }, { type: "drone", x: 5, y: 6 }],
  foesIntro: "Strážce! Starý obrovský robot a dva drony. Pancíř ubere 2 z každé rány, jen ne zezadu… a do hlavy.",
  boss: {
    name: "Strážce", img: "art/cu/guard.webp",
    lines: [["WARNING. PRIVATE AREA.", "VAROVÁNÍ. SOUKROMÝ PROSTOR."], ["IDENTIFY YOURSELF.", "IDENTIFIKUJTE SE."], ["IDENTIFICATION FAILED.", "IDENTIFIKACE SELHALA."], ["REMOVING VISITOR.", "ODSTRAŇUJI NÁVŠTĚVNÍKA."]]
  },
  bossWin: "Strážce padl. Věž je volná. V kabině bliká rádio.",
  lookText: "Rozhlédni se: plot, věž, generátor, parabola, kabina…",
  doneText: "Vím dost. Rádio v kabině čeká.",
  goalToast: "Vím dost. Rádio je v kabině.",
  self: { say: "Hand.", word: "hand", cz: "ruka", sent: ["This is it. The red light.", "Tak tohle je ono. Červené světlo."], props: [["ready", "připravený"], ["excited", "nadšený"]] },
  objects: [
    { id: "west", kind: "road", x: 0, y: 4, w: 1, h: 1, block: false, go: "out12", img: "ico/arrow.webp", flip: true },
    { id: "fence", kind: "c13_fence", x: 0, y: -2, w: 3, h: 2, look: true, say: "Private area.", word: "area", cz: "oblast", also: [["private", "soukromý"]], sent: ["Private area. Keep out.", "Soukromý prostor. Vstup zakázán."], props: [["dangerous", "nebezpečný"], ["high", "vysoký"]] },
    { id: "tower13", kind: "c13_tower", x: 3, y: -2, w: 3, h: 2, look: true, say: "A message.", word: "message", cz: "zpráva", also: [["send", "poslat"]], sent: ["The tower sends a message. Every day. For years.", "Věž posílá zprávu. Každý den. Celé roky."], note: "Nahoře bliká červené světlo. To světlo je pro mě.", props: [["tall", "vysoký"], ["red", "červený"]] },
    { id: "generator", kind: "c13_gen", x: 6, y: -2, w: 3, h: 2, look: true, pick: "disk:technika", actText: "Řídicí kabina u generátoru. Na pultu leží disketa.", say: "A sound.", word: "sound", cz: "zvuk", also: [["loud", "hlasitý"]], sent: ["The generator makes a loud sound. It still works.", "Generátor dělá hlasitý zvuk. Pořád funguje."], props: [["loud", "hlasitý"], ["old", "starý"]] },
    { id: "dish", kind: "c13_dish", x: 1, y: 5, w: 2, h: 2, look: true, say: "Space.", word: "space", cz: "vesmír", also: [["star", "hvězda"]], sent: ["A big dish. It listens to space and the stars.", "Velká parabola. Poslouchá vesmír a hvězdy."], props: [["big", "velký"], ["white", "bílý"]] },
    { id: "panels", kind: "c13_panels", x: 4, y: 5, w: 2, h: 1, look: true, pick: "glass", actText: "Solární panely. Jeden je rozbitý, sklo jde vzít.", say: "The sun.", word: "sun", cz: "slunce", also: [["light", "světlo"]], sent: ["Solar panels. Power from the sun.", "Solární panely. Energie ze slunce."], props: [["blue", "modrý"], ["useful", "užitečný"]] },
    { id: "radio13", kind: "c13_radio", x: 7, y: 1, w: 2, h: 3, finale: true, look: true, say: "The radio.", word: "radio", cz: "rádio", also: [["computer", "počítač"]], sent: ["The radio of Anna. It calls North.", "Annino rádio. Volá Sever."] }
  ],
  journal: "Day thirteen. The radio tower. On the desk there are two cups. One is dirty. One is clean, upside down. It waits. I am here, Anna.",
  journalCz: "Den třináctý. Rádiová věž. Na stole stojí dva hrnky. Jeden je špinavý. Druhý je čistý, obrácený dnem vzhůru. Čeká. Jsem tady, Anno."
};
