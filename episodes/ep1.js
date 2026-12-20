// Epizoda 1: Probuzení
// Úroveň angličtiny: A0 -> A1. Hráč se učí z kontextu (gesta, ukazování, předměty).
// Typy kroků: title, inner, wake, enter, say, learn, point, find, explore, yesno, notebook, end
window.EPISODE1 = {
  title: "Probuzení",
  steps: [
    { t: "title" },

    { t: "inner", beep: true,
      text: "Pípání. Něco se vzdaluje a zase přibližuje. Hlasy… někdo mluví, ale nerozumím ani slovu." },
    { t: "wake" },
    { t: "inner", text: "Strop. Světlo. V ruce hadička. Kde to jsem?" },
    { t: "enter" },

    // --- Pozdrav
    { t: "say", who: "Anna", text: "Hello.", gesture: "👋" },
    { t: "learn", word: "hello", cz: "ahoj",
      prompt: "Žena mává. Co asi říká?",
      options: ["ahoj", "sbohem", "děkuju"] },

    // --- Jméno
    { t: "say", who: "Anna", text: "Anna.", gesture: "🙋‍♀️" },
    { t: "inner", text: "Ukazuje na sebe. Asi se jmenuje Anna." },
    { t: "say", who: "Anna", text: "Name?", gesture: "👉" },
    { t: "learn", word: "name", cz: "jméno",
      prompt: "Ukazuje na mě a něco se ptá. Co to je za slovo?",
      options: ["jméno", "věk", "bolest"] },
    { t: "inner", text: "Mé jméno… Hledám ho. Nic. Jen prázdno." },

    // --- Voda
    { t: "point", items: [
      { target: "glass", say: "Water.", word: "water", cz: "voda", gesture: "💧" },
      { target: "glass", say: "Drink.", word: "drink", cz: "pít", gesture: "🥤" }
    ]},
    { t: "inner", text: "Voda. Pít. Tohle jsem pochopil. Poprvé něco dává smysl." },

    // --- Předměty v pokoji
    { t: "point", items: [
      { target: "window", say: "Window.", word: "window", cz: "okno" },
      { target: "bed", say: "Bed.", word: "bed", cz: "postel" },
      { target: "hand", say: "Hand.", word: "hand", cz: "ruka" }
    ]},
    { t: "inner", text: "Teď mě zkouší. Řekne slovo a já mám klepnout na správnou věc." },
    { t: "find", rounds: [
      { target: "window", say: "Window." },
      { target: "hand", say: "Hand." },
      { target: "glass", say: "Water." },
      { target: "bed", say: "Bed." }
    ]},

    // --- Bolest, ano, ne
    { t: "say", who: "Anna", text: "Pain?", gesture: "🤕" },
    { t: "learn", word: "pain", cz: "bolest",
      prompt: "Drží se za hlavu a mračí se. Co se ptá?",
      options: ["bolest", "žízeň", "únava"] },
    { t: "say", who: "Anna", text: "Yes.", gesture: "👍" },
    { t: "learn", word: "yes", cz: "ano",
      prompt: "Přikyvuje.",
      options: ["ano", "ne", "možná"] },
    { t: "say", who: "Anna", text: "No.", gesture: "🙅" },
    { t: "learn", word: "no", cz: "ne",
      prompt: "Kroutí hlavou.",
      options: ["ne", "ano", "možná"] },
    { t: "yesno", who: "Anna", text: "Pain? Yes? No?", gesture: "🤕",
      yes: "Řekl jsem „yes“. Hlava mě bolí. A poprvé jsem odpověděl jejím jazykem.",
      no: "Řekl jsem „no“. Nebolí mě nic, jen se mi trochu točí hlava. A poprvé jsem odpověděl jejím jazykem." },

    // --- Sestra, lékař
    { t: "say", who: "Anna", text: "Nurse.", gesture: "🧑‍⚕️" },
    { t: "learn", word: "nurse", cz: "sestra",
      prompt: "Ukazuje na sebe v uniformě. Kdo to je?",
      options: ["sestra", "pacientka", "učitelka"] },
    { t: "say", who: "Anna", text: "Doctor.", gesture: "🩺" },
    { t: "learn", word: "doctor", cz: "lékař",
      prompt: "Ukazuje na dveře a zvedne stetoskop. Kdo přijde?",
      options: ["lékař", "řidič", "kuchař"] },

    // --- Spánek a světlo
    { t: "say", who: "Anna", text: "Sleep.", gesture: "😴" },
    { t: "learn", word: "sleep", cz: "spát",
      prompt: "Přiloží dlaně k tváři a zavře oči. Co po mně chce?",
      options: ["spát", "jíst", "utíkat"] },
    { t: "point", items: [
      { target: "lamp", say: "Light.", word: "light", cz: "světlo", gesture: "💡", effect: "dim" }
    ]},

    // --- Jaké to je? Předměty a jejich vlastnosti (sbírají se do deníku)
    { t: "explore", min: 3, objects: [
      { id: "lamp", word: "lamp", cz: "lampa", gesture: "💡", props: [["bright", "jasný"], ["warm", "teplý"], ["hot", "horký"]] },
      { id: "window", word: "window", cz: "okno", gesture: "🪟", props: [["cold", "studený"], ["open", "otevřený"], ["dark", "tmavý"]] },
      { id: "bed", word: "bed", cz: "postel", gesture: "🛏️", props: [["soft", "měkký"], ["safe", "bezpečný"], ["heavy", "těžký"]] },
      { id: "hand", word: "hand", cz: "ruka", gesture: "✋", props: [["weak", "slabý"], ["tired", "unavený"], ["alone", "sám"]] },
      { id: "glass", word: "glass", cz: "sklenice", gesture: "🥛", props: [["empty", "prázdný"], ["full", "plný"], ["clear", "čirý"]] }
    ]},
    { t: "leave" },

    // --- Zápisník
    { t: "notebook" },

    { t: "end" }
  ],

  // Text v zápisníku. Slova, která hráč zná, jsou čitelná, ostatní rozmazaná.
  notebookText: "Hello.\nMy name is ______.\nIf you can read this,\nyou are awake."
};
