// Epizoda 1: Probuzení
// Úroveň angličtiny: A0 -> A1. Kostkovaná místnost: hráč se pohybuje klepnutím a sám vyvolává věty a rozhovory.
// Typy kroků: title, inner, wake, walk, end (starší typy say, learn, point, find, explore dál fungují)
window.EPISODE1 = {
  title: "Probuzení",
  steps: [
    { t: "title" },
    { t: "inner", beep: true, text: "Pípání. Něco se vzdaluje a zase přibližuje. Hlasy… někdo mluví, ale nerozumím ani slovu." },
    { t: "wake" },
    { t: "inner", text: "Strop. Beton. Jedna žárovka a tlumené hučení. V ruce hadička. Kde to jsem?" },
    { t: "inner", text: "Podlaha je rozdělená na čtverce jako papír v sešitě. Pamatuju si rok 2000. Ale tohle není ono. Musím vstát a zjistit, kde jsem." },
    { t: "walk" },
    { t: "end" }
  ],

  // Text v zápisníku. Slova, která hráč zná, jsou čitelná, ostatní rozmazaná.
  notebookText: "Hello.\nMy name is ______.\nIf you can read this,\nyou are awake."
};

// Místnost 9 x 11 dlaždic. x, y, w, h jsou dlaždice. Věci s polem say se dají zkoumat, s dialogue jsou lidé.
window.ROOM1 = {
  start: [3, 2],
  idle: "Kryt. Beton, zabedněné okno, jedna žárovka. A dva lidé.",
  self: { say: "Hand.", word: "hand", cz: "ruka", also: [["pain", "bolest"]], sent: ["My hand. Pain.", "Moje ruka. Bolest."], props: [["weak", "slabý"], ["tired", "unavený"], ["alone", "sám"]] },
  objects: [
    { id: "bed", kind: "bed", x: 1, y: 1, w: 2, h: 3, say: "Bed.", word: "bed", cz: "postel", sent: ["My bed. A blanket.", "Moje postel. Přikrývka."], give: { warm: 30 }, props: [["soft", "měkký"], ["safe", "bezpečný"], ["heavy", "těžký"]] },
    { id: "table", kind: "table", x: 3, y: 1, w: 1, h: 1, say: "Water.", word: "water", cz: "voda", also: [["glass", "sklenice"], ["drink", "pít"]], sent: ["Drink water.", "Pij vodu."], give: { water: 45 }, props: [["empty", "prázdný"], ["full", "plný"], ["clear", "čirý"]] },
    { id: "lamp", kind: "lamp", x: 4, y: 0, w: 1, h: 1, say: "Light.", word: "light", cz: "světlo", also: [["bulb", "žárovka"], ["generator", "generátor"]], sent: ["One bulb. The generator is loud.", "Jedna žárovka. Generátor hučí."], props: [["bright", "jasný"], ["weak", "slabý"], ["loud", "hlasitý"]] },
    { id: "radio", kind: "radio", x: 5, y: 0, w: 1, h: 1, say: "Radio.", word: "radio", cz: "rádio", sent: ["No voice. Only noise.", "Žádný hlas. Jen šum."], props: [["old", "starý"], ["broken", "rozbitý"], ["quiet", "tichý"]] },
    { id: "window", kind: "window", x: 6, y: 0, w: 2, h: 1, say: "Window.", word: "window", cz: "okno", sent: ["The window is closed.", "Okno je zabedněné."], props: [["closed", "zavřený"], ["dark", "tmavý"], ["cold", "studený"]] },
    { id: "calendar", kind: "calendar", x: 0, y: 5, w: 1, h: 1, say: "Year.", word: "year", cz: "rok", also: [["calendar", "kalendář"]], sent: ["It is 2051.", "Je rok 2051."], note: "Dva tisíce padesát jedna? Pamatuju si rok 2000. Kolik let jsem pryč?" },
    { id: "neighbor", kind: "bed2", x: 6, y: 3, w: 2, h: 3, dialogue: "neighbor" },
    { id: "nurse", kind: "nurse", x: 6, y: 8, w: 1, h: 1, dialogue: "nurse" },
    { id: "door", kind: "door", x: 4, y: 10, w: 1, h: 1, say: "Door.", word: "door", cz: "dveře", also: [["hatch", "poklop"]], door: true },
    { id: "desk", kind: "desk", x: 1, y: 8, w: 2, h: 1, notebook: true, needs: "nurse", blockedText: "Na stole leží zápisník. Nejdřív zjistím, kde jsem. Promluvím si se ženou u poklopu." }
  ],
  dialogues: {
    nurse: { id: "nurse", who: "Žena", sorry: "Sorry?", start: "a1", nodes: {
      a1: { say: "Hello.", cz: "Ahoj.", teach: [["hello", "ahoj"]], choices: [{ t: "Hello.", cz: "Ahoj.", ok: true, next: "a2" }, { t: "Water.", cz: "Voda." }, { t: "Bed.", cz: "Postel." }] },
      a2: { say: "I am Anna. I am a nurse. Name?", cz: "Jsem Anna. Jsem sestra. Jméno?", teach: [["name", "jméno"], ["nurse", "sestra"]], choices: [{ t: "I do not know.", cz: "Nevím.", ok: true, next: "a3" }, { t: "Yes.", cz: "Ano." }, { t: "Window.", cz: "Okno." }] },
      a3: { say: "Pain?", cz: "Bolest?", teach: [["know", "vědět"]], choices: [{ t: "Yes.", cz: "Ano.", ok: true, next: "a3b" }, { t: "No.", cz: "Ne.", ok: true, next: "a3b" }] },
      a3b: { say: "This is a shelter. You are safe.", cz: "Tohle je úkryt. Jsi v bezpečí.", teach: [["yes", "ano"], ["no", "ne"], ["shelter", "úkryt"], ["safe", "bezpečný"]], choices: [{ t: "Safe?", cz: "V bezpečí?", ok: true, next: "a4" }, { t: "Door.", cz: "Dveře." }] },
      a4: { say: "Sleep. The doctor comes tomorrow.", cz: "Spi. Lékař přijde zítra.", teach: [["sleep", "spát"], ["doctor", "lékař"]], choices: [{ t: "Thank you.", cz: "Děkuju.", ok: true, next: "a5" }, { t: "No.", cz: "Ne." }] },
      a5: { say: "You are welcome. Rest.", cz: "Není zač. Odpočívej.", teach: [["thank", "děkovat"], ["rest", "odpočívat"]], end: true }
    } },
    neighbor: { id: "neighbor", who: "Pán v posteli", sorry: "Hm?", start: "n1", nodes: {
      n1: { say: "Hello. You are awake.", cz: "Ahoj. Jsi vzhůru.", teach: [["hello", "ahoj"], ["awake", "vzhůru"]], choices: [{ t: "Hello.", cz: "Ahoj.", ok: true, next: "n2" }, { t: "Door.", cz: "Dveře." }] },
      n2: { say: "Are you okay?", cz: "Jsi v pořádku?", teach: [["okay", "v pořádku"]], choices: [{ t: "Yes.", cz: "Ano.", ok: true, next: "n3" }, { t: "No.", cz: "Ne.", ok: true, next: "n3" }] },
      n3: { say: "Me too. I cannot sleep. The night is long.", cz: "Já taky. Nemůžu spát. Noc je dlouhá.", teach: [["night", "noc"], ["long", "dlouhý"]], choices: [{ t: "Sleep.", cz: "Spát.", ok: true, next: "n4" }, { t: "Light.", cz: "Světlo." }] },
      n4: { say: "Good night.", cz: "Dobrou noc.", teach: [["good", "dobrý"]], end: true }
    } }
  }
};
