/* Slovník hry. Řádek: [anglicky, česky, věta, překlad věty, epizoda].
   Slovesa mají "to" (v hádankách se odřízne). Věta musí obsahovat slovo, aby šla doplňovačka. */
(function (root) {
  "use strict";
  const ROWS = [
    // epizoda 1: slova z probuzení
    ["hello", "ahoj", "Hello, how are you?", "Ahoj, jak se máš?", 1],
    ["name", "jméno", "What is your name?", "Jak se jmenuješ?", 1],
    ["water", "voda", "I want some water.", "Chci trochu vody.", 1],
    ["to drink", "pít", "I want to drink some water.", "Chci se napít vody.", 1],
    ["window", "okno", "The window is open.", "Okno je otevřené.", 1],
    ["bed", "postel", "I am in bed.", "Jsem v posteli.", 1],
    ["hand", "ruka", "Give me your hand.", "Podej mi ruku.", 1],
    ["pain", "bolest", "I have pain in my head.", "Mám bolest v hlavě.", 1],
    ["yes", "ano", "Yes, I understand.", "Ano, rozumím.", 1],
    ["no", "ne", "No, thank you.", "Ne, děkuji.", 1],
    ["nurse", "sestra", "The nurse is kind.", "Sestra je laskavá.", 1],
    ["doctor", "lékař", "The doctor is here.", "Lékař je tady.", 1],
    ["to sleep", "spát", "I need to sleep.", "Potřebuji spát.", 1],
    ["light", "světlo", "Turn off the light.", "Zhasni světlo.", 1],
    // pocity
    ["happy", "šťastný", "I am happy today.", "Dnes jsem šťastný.", 1],
    ["sad", "smutný", "She feels sad.", "Cítí se smutná.", 1],
    ["angry", "naštvaný", "He is angry.", "Je naštvaný.", 1],
    ["afraid", "vystrašený", "I am afraid of the dark.", "Bojím se tmy.", 1],
    ["tired", "unavený", "I am tired all the time.", "Jsem pořád unavený.", 1],
    ["worried", "ustaraný", "She is worried about her son.", "Má starost o syna.", 1],
    ["calm", "klidný", "Stay calm and breathe.", "Zůstaň klidný a dýchej.", 1],
    ["lonely", "osamělý", "I feel lonely at night.", "V noci se cítím osaměle.", 1],
    ["ashamed", "zahanbený", "He is ashamed of it.", "Stydí se za to.", 1],
    ["guilty", "provinilý", "I feel guilty.", "Cítím vinu.", 1],
    ["hurt", "zraněný", "I feel hurt.", "Cítím se zraněný.", 1],
    ["confused", "zmatený", "I am confused.", "Jsem zmatený.", 1],
    ["stressed", "ve stresu", "She is stressed before the exam.", "Před zkouškou je ve stresu.", 1],
    ["safe", "v bezpečí", "You are safe here.", "Tady jsi v bezpečí.", 1],
    // tělo a časté sloveso
    ["head", "hlava", "My head hurts.", "Bolí mě hlava.", 1],
    ["heart", "srdce", "My heart is fast.", "Srdce mi bije rychle.", 1],
    ["body", "tělo", "Listen to your body.", "Poslouchej své tělo.", 1],
    ["face", "obličej", "She has a kind face.", "Má laskavou tvář.", 1],
    ["to feel", "cítit", "How do you feel?", "Jak se cítíš?", 1],
    ["to help", "pomoci", "Can you help me?", "Můžeš mi pomoci?", 1],
    ["to breathe", "dýchat", "Breathe slowly.", "Dýchej pomalu.", 1],
    ["to cry", "plakat", "I want to cry.", "Chce se mi plakat.", 1],
    ["to talk", "mluvit", "We can talk now.", "Teď si můžeme promluvit.", 1],
    ["to listen", "poslouchat", "I listen to you.", "Poslouchám tě.", 1],
    ["always", "vždy", "I always feel tired.", "Vždy se cítím unavený.", 1],
    ["never", "nikdy", "I never sleep well.", "Nikdy dobře nespím.", 1],
    ["sometimes", "někdy", "Sometimes I feel sad.", "Někdy se cítím smutný.", 1],
    // epizoda 2: na sezení
    ["client", "klient", "The client is late.", "Klient má zpoždění.", 2],
    ["therapist", "terapeut", "The therapist listens.", "Terapeut poslouchá.", 2],
    ["session", "sezení", "The session is on Monday.", "Sezení je v pondělí.", 2],
    ["goal", "cíl", "What is your goal?", "Jaký je tvůj cíl?", 2],
    ["question", "otázka", "I have a question.", "Mám otázku.", 2],
    ["problem", "problém", "This is a big problem.", "To je velký problém.", 2],
    ["trust", "důvěra", "Trust takes time.", "Důvěra vyžaduje čas.", 2],
    ["change", "změna", "Change is hard.", "Změna je těžká.", 2],
    ["silence", "ticho", "Silence is okay here.", "Ticho je tady v pořádku.", 2],
    ["story", "příběh", "Tell me your story.", "Řekni mi svůj příběh.", 2],
    ["memory", "vzpomínka", "This is a bad memory.", "To je špatná vzpomínka.", 2],
    ["answer", "odpověď", "I do not know the answer.", "Neznám odpověď.", 2],
    ["support", "podpora", "I need support.", "Potřebuji podporu.", 2],
    ["fear", "strach", "Fear is normal.", "Strach je normální.", 2],
    ["boundary", "hranice", "I set a boundary.", "Stanovuji hranici.", 2],
    ["progress", "pokrok", "You made progress.", "Udělal jsi pokrok.", 2]
  ];
  const words = ROWS.map(([en, cs, ex, exCs, ep]) => ({ id: en.replace(/^to /, ""), en, cs, ex, exCs, ep }));
  root.LEXICON = { words, byId: (id) => words.find((w) => w.id === id) };
})(typeof window !== "undefined" ? window : globalThis);
