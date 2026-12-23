// Epizoda 1: Probuzení v bunkru
// Úroveň angličtiny: A0 -> A1 (čísla, předměty). Hráč je sám, má jen deník. Cíl: rozluštit čtyřciferný kód na poklopu.
// Typy kroků: title, inner, wake, walk, end (starší typy say, learn, point, find, explore dál fungují)
window.EPISODE1 = {
  title: "Probuzení",
  steps: [
    { t: "title" },
    { t: "inner", beep: true, text: "Tiché pípání. Pak nic. Jen hučení někde za zdí." },
    { t: "wake" },
    { t: "inner", text: "Beton. Jedna žárovka. Ocelový poklop. Nikdo tu není. Na levém zápěstí mám stopy po jehle a vedle nich modrou šmouhu. V pravé ruce svírám deník." },
    { t: "inner", text: "Podlaha je rozdělená na čtverce jako papír v sešitě. Pamatuju si rok 2000. Ale tohle není ono. Musím se dostat ven." },
    { t: "walk" },
    { t: "end" }
  ],

  // Stránka deníku. Slova, která hráč zná, jsou čitelná, ostatní rozmazaná. Obsahuje druhou půlku kódu.
  notebookText: "Hello.\nMy name is ______.\nIf you can read this,\nyou are awake.\nThe last numbers: zero, five.\nA."
};

// Místnost 9 x 11 dlaždic. x, y, w, h jsou dlaždice. Věci s polem say se dají zkoumat.
// Kód poklopu: 7 3 0 5. Rádio říká první dvě čísla, deník poslední dvě. Kalendář a mapa učí čísla.
window.ROOM1 = {
  start: [4, 3],
  cols: 9, rows: 7,
  code: "7305",
  idle: "Probudil jsem se v bunkru. Beton, jedna žárovka, ocelový poklop. Nikdo tu není. V ruce svírám deník. Musím se dostat ven.",
  self: { say: "Hand.", word: "hand", cz: "ruka", also: [["diary", "deník"]], sent: ["My hand. My diary.", "Moje ruka. Můj deník."], props: [["weak", "slabý"], ["tired", "unavený"], ["alone", "sám"]], diary: true },
  objects: [
    { id: "bed", kind: "bed", x: 0, y: 0, w: 2, h: 4, say: "Bed.", word: "bed", cz: "postel", sent: ["My bed. A blanket.", "Moje postel. Přikrývka."], give: { warm: 30 }, props: [["soft", "měkký"], ["safe", "bezpečný"], ["heavy", "těžký"]] },
    { id: "table", kind: "table", x: 2, y: 0, w: 1, h: 2, say: "Water.", word: "water", cz: "voda", also: [["glass", "sklenice"], ["drink", "pít"]], sent: ["Drink water.", "Pij vodu."], give: { water: 45 }, props: [["empty", "prázdný"], ["full", "plný"], ["clear", "čirý"]] },
    { id: "map", kind: "map", x: 0, y: -2, w: 2, h: 2, say: "Map.", word: "map", cz: "mapa", also: [["sector", "sektor"]], sent: ["Sector five. A red mark.", "Sektor pět. Červená značka."], note: "Nástěnná mapa okolí. Je plná červených značek. Zatím nevím, co znamenají. Možná z nich bude cesta ven.", props: [["five", "pět"], ["red", "červený"], ["north", "sever"], ["south", "jih"]] },
    { id: "lamp", kind: "lamp", x: 3, y: -2, w: 1, h: 2, say: "Light.", word: "light", cz: "světlo", also: [["bulb", "žárovka"], ["generator", "generátor"]], sent: ["One bulb. The generator is loud.", "Jedna žárovka. Generátor hučí."], props: [["bright", "jasný"], ["weak", "slabý"], ["loud", "hlasitý"]] },
    { id: "radio", kind: "radio", x: 4, y: -2, w: 2, h: 2, say: "Radio.", word: "radio", cz: "rádio", also: [["code", "kód"]], sent: ["...Code. Seven. Three. Seven. Three...", "...Kód. Sedm. Tři. Sedm. Tři..."], speakSent: true, clue: "radio", note: "Šum a pak ženský hlas. Unavený. Pořád dokola opakuje dvě čísla. Zapíšu si je.", props: [["seven", "sedm"], ["three", "tři"], ["noise", "šum"]] },
    { id: "calendar", kind: "calendar", x: 6, y: -2, w: 1, h: 2, say: "Year.", word: "year", cz: "rok", also: [["calendar", "kalendář"]], sent: ["It is 2051.", "Je rok 2051."], note: "Dva tisíce padesát jedna? Pamatuju si rok 2000. Kolik let jsem pryč?", props: [["zero", "nula"], ["one", "jedna"], ["two", "dvě"], ["five", "pět"]] },
    { id: "door", kind: "door", x: 7, y: -2, w: 2, h: 2, say: "Door.", word: "door", cz: "dveře", also: [["hatch", "poklop"]], keypad: true },
    { id: "crate", kind: "crate", x: 7, y: 3, w: 2, h: 1, say: "Box.", word: "box", cz: "bedna", sent: ["An old box. It is empty.", "Stará bedna. Je prázdná."], props: [["old", "starý"], ["empty", "prázdný"], ["hard", "tvrdý"]] },
    { id: "puddle", kind: "puddle", x: 5, y: 5, w: 3, h: 2, block: false, say: "Puddle.", word: "puddle", cz: "kaluž", sent: ["A puddle. It is cold.", "Kaluž. Je studená."], props: [["wet", "mokrý"], ["cold", "studený"], ["dirty", "špinavý"]] }
  ],
  dialogues: {}
};
