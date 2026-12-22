/* Úrovně: opravená místnost má úroveň 1. Vylepšení (levels) chce další díly, víc slov z kategorie (need = kolik slov celkem
   ze všech dosavadních úrovní) a kondici místnosti (cond, %). Kondice = jak dobře si pamatuješ slova místnosti; drží ji testík.
   Trezor: místnosti, které se opravují dvěma věcmi. Žádné časovače, nic se samo nekazí.
   1. Slova jsou klíč: musíš znát aspoň `need` slov z kategorie místnosti (sbíráš je na povrchu jako předměty).
   2. Díly z povrchu (kov, drát, trubka…): `parts` kusů.
   Opravená místnost odemkne lekci (text v angličtině, zbytek slov kategorie) a jednu věc ve hře (gives).
   Když slova místnosti slábnou, světlo v ní bliká: krátké opakování ho zase ustálí.
   Souřadnice x, y, w, h jsou v jednotkách hry (obrázek art/vault_*.webp má 3x víc pixelů, viz tools/art/vault.py). */
window.VAULT = {
  shaft: { x: 307, y: 92, w: 43, h: 300 },
  rooms: [
    { id: "bunkr", name: "Můj pokoj", x: 10, y: 111, w: 138, h: 87, open: true },
    {
      id: "dilna", name: "Dílna", x: 157, y: 111, w: 147, h: 87, cat: "Materiály", need: 5, parts: 3,
      gives: "Nářadí. Teď se dají opravovat další místnosti.",
      where: "Kov, drát, trubku, sklo a dřevo najdeš venku na povrchu.",
      words: [["metal", "kov"], ["wire", "drát"], ["pipe", "trubka"], ["glass", "sklo"], ["wood", "dřevo"], ["tool", "nářadí"], ["hammer", "kladivo"], ["fix", "opravit"], ["broken", "rozbitý"]],
      lesson: "This is my workshop. I have a hammer and a tool. Metal, wood, wire, glass, a pipe. A broken thing is not a dead thing. I can fix it.",
      levels: [
        { name: "Ponk a baterie", parts: 3, need: 11, cond: 70, words: [["screw", "šroub"], ["nail", "hřebík"], ["rope", "lano"], ["battery", "baterie"], ["oil", "olej"]],
          gives: "Baterie a jemnější nářadí. Dílna zvládne složitější opravy.", lesson: "Now I have a battery. I need a screw and a nail. I tie it with a rope. A little oil, and it works again." },
        { name: "Generátor", parts: 5, need: 17, cond: 80, words: [["engine", "motor"], ["wheel", "kolo"], ["saw", "pila"], ["drill", "vrtačka"], ["power", "energie"]],
          gives: "Vlastní elektřina. Celý trezor svítí jasněji.", lesson: "The engine is loud, but it is power. A wheel turns. I cut with a saw. I make a hole with a drill. The whole vault has light." }
      ]
    },
    {
      id: "kuchyne", name: "Kuchyně", x: 10, y: 207, w: 138, h: 87, cat: "Jídlo", need: 6, parts: 4, requires: "dilna",
      gives: "Teplé jídlo na cesty: v kuchyni uvaříš teplou konzervu (+6 HP) a pečené maso (+7 HP), které můžeš sníst v terénu i v boji.",
      where: "Jídlo najdeš venku, až rádio objeví další místa.",
      words: [["food", "jídlo"], ["hungry", "hladový"], ["cook", "vařit"], ["eat", "jíst"], ["bread", "chléb"], ["rice", "rýže"], ["salt", "sůl"], ["pot", "hrnec"], ["knife", "nůž"], ["can", "konzerva"]],
      lesson: "This is the kitchen. I am hungry. I cook rice in a pot. I eat bread with salt. The food is warm. I am not hungry now.",
      levels: [
        { name: "Čistá voda", parts: 4, need: 13, cond: 70, words: [["water", "voda"], ["boil", "vařit vodu"], ["spoon", "lžíce"], ["plate", "talíř"], ["cup", "hrnek"]],
          gives: "Horká polévka (+10 HP) a +1 HP navíc z každého jídla v terénu.", lesson: "I boil water in a pot. A plate, a spoon, a cup. There is food for two people now. Maybe for more." },
        { name: "Zahrádka", parts: 6, need: 18, cond: 80, words: [["garden", "zahrada"], ["seed", "semínko"], ["grow", "růst"], ["fresh", "čerstvý"], ["share", "dělit se"]],
          gives: "Vydatná porce (plné HP a +1 AP do příštího boje) + 2 HP navíc z každého jídla.", lesson: "Seeds grow in a small garden. Fresh food, every day. We share it." }
      ]
    },
    {
      id: "spolecenska", name: "Společenská", x: 157, y: 207, w: 147, h: 87, cat: "Pocity", need: 6, parts: 4, requires: "dilna",
      gives: "Lidé, které potkáš venku, tu můžou zůstat. Rozhovory, pocity, naslouchání.",
      where: "Pár slov o pocitech už znáš z bunkru. Další přinesou lidé.",
      words: [["alone", "sám"], ["tired", "unavený"], ["safe", "bezpečný"], ["weak", "slabý"], ["sad", "smutný"], ["angry", "naštvaný"], ["afraid", "vystrašený"], ["calm", "klidný"], ["happy", "šťastný"], ["feel", "cítit"], ["talk", "mluvit"]],
      lesson: "How do you feel today? I feel tired. I am not alone here. It is safe to talk. You can be sad. You can be angry. Take your time.",
      levels: [
        { name: "Kruh židlí", parts: 4, need: 14, cond: 70, words: [["listen", "naslouchat"], ["trust", "důvěra"], ["lonely", "osamělý"], ["hope", "naděje"], ["together", "spolu"]],
          gives: "Kruh židlí. Lidé tu sdílejí, co prožili.", lesson: "Sit down. I listen. You are not lonely here. We are together. Trust takes time. Hope is small, but it is here." },
        { name: "Tichý pokoj", parts: 6, need: 19, cond: 80, words: [["grief", "zármutek"], ["shame", "stud"], ["guilt", "vina"], ["anxious", "úzkostný"], ["relief", "úleva"]],
          gives: "Místo pro těžké rozhovory. Lidé tu zůstávají.", lesson: "Grief is heavy. Shame wants to hide. Guilt says: it was my fault. You feel anxious. We talk, and there is relief." }
      ]
    },
    {
      id: "osetrovna", name: "Ošetřovna", x: 10, y: 304, w: 138, h: 88, cat: "Tělo", need: 6, parts: 5, requires: "dilna",
      gives: "Ošetříš zranění z výprav. A možná zjistíš, odkud jsou ty stopy po jehle.",
      where: "Slova o těle přinesou výpravy a lidé.",
      words: [["hand", "ruka"], ["arm", "paže"], ["leg", "noha"], ["head", "hlava"], ["heart", "srdce"], ["pain", "bolest"], ["needle", "jehla"], ["scar", "jizva"], ["breathe", "dýchat"], ["sleep", "spát"]],
      lesson: "My arm has a scar. A needle, here. Who did this? Head, heart, arm, leg. Breathe. Sleep. Pain is a signal.",
      levels: [
        { name: "Obvazy a léky", parts: 5, need: 13, cond: 70, words: [["blood", "krev"], ["bandage", "obvaz"], ["medicine", "lék"], ["fever", "horečka"], ["wound", "rána"]],
          gives: "Obvazy a léky. Výpravy můžou být nebezpečnější.", lesson: "There is blood on my arm. A small wound. I clean it and put on a bandage. No fever. Good." },
        { name: "Kartotéka", parts: 7, need: 18, cond: 80, words: [["doctor", "lékař"], ["nurse", "sestra"], ["patient", "pacient"], ["injection", "injekce"], ["record", "záznam"]],
          gives: "Lékařské záznamy trezoru. Kdo jsem byl?", lesson: "An old record. Patient number seven. A nurse, a doctor, an injection every day. Patient seven. Is it me?" }
      ]
    },
    {
      id: "archiv", name: "Počítačovna", x: 157, y: 304, w: 147, h: 88, open: true, cat: "Čas a paměť", need: 5, parts: 3,
      gives: "Velký počítač trezoru běží na záložní baterii hned od začátku: kurz angličtiny A1 (diskety), gramatika, staré zprávy a Prověrka A1 nanečisto.",
      where: "Počítač už běží. Slova o čase a paměti a díly z povrchu ho vylepší na další úrovně.",
      words: [["year", "rok"], ["day", "den"], ["night", "noc"], ["before", "předtím"], ["after", "potom"], ["remember", "pamatovat si"], ["forget", "zapomenout"], ["photo", "fotka"], ["name", "jméno"], ["old", "starý"]],
      lesson: "It is the year two thousand fifty one. I remember the year two thousand. Before and after. A photo. A name. An old computer: it remembers everything.",
      levels: [
        { name: "Dopisy", parts: 5, need: 13, cond: 70, words: [["letter", "dopis"], ["map", "mapa"], ["week", "týden"], ["month", "měsíc"], ["story", "příběh"]],
          gives: "Dopisy a mapy z doby před koncem.", lesson: "A letter from before. One month, one week. A map with a red mark. Every letter is a story." },
        { name: "Pravda", parts: 7, need: 18, cond: 80, words: [["future", "budoucnost"], ["past", "minulost"], ["dream", "sen"], ["truth", "pravda"], ["lie", "lež"]],
          gives: "Pravda o trezoru. A o tobě.", lesson: "The past is a story. The future is a dream. What is the truth, and what is a lie? I want to know." }
      ]
    }
  ],
  // výpravy ze šachty; otevírají se postupně
  trips: [
    { id: "out1", name: "Povrch", d: "Pustina u poklopu. Silnice vede dál na benzínku." },
    { id: "out2", name: "???", d: "Rádio zatím nezná další místa. Po silnici se ale dá dojít pěšky.", locked: true },
    { id: "out3", name: "???", d: "Na mapě v pokoji jsou červené značky. Kam vedou?", locked: true }
  ]
};

/* Bestiář: stránky v deníku. Tvor se zapíše, když ho poprvé uvidíš. Bojuje se slovy (BATTLE). */
window.BESTIARY = [
  { id: "crow", name: "Havran", en: "crow", img: "art/cu/bird.webp", kind: "neškodný", where: "Povrch, na betonovém bloku",
    text: "Černý pták. Je živý. První živá věc, kterou jsem venku viděl. Dívá se na mě a nebojí se.", words: "bird, black, alive" },
  { id: "dog", hint: "U benzínky je slyšet štěkot a vrčení.", name: "Zdivočelý pes", en: "dog", img: "art/cu/dog.webp", kind: "nebezpečný", where: "Benzínka, u ohniště",
    text: "Hubený, rychlý a hladový. Chodí ve dvou. Když rozumím jeho popisu, vím, kam mířit.",
    desc: "A wild dog. It is fast and hungry. It can bite. Weak spot: the head.", words: "wild, fast, bite, head" },
  { id: "rat", hint: "U zastávky v kanálu cosi šustí.", name: "Krysa", en: "rat", img: "art/cu/rat.webp", kind: "otravná", where: "Zastávka, kanál",
    text: "Velká jako kočka, rudé oči. Sama nic, ale chodí ve třech.", desc: "A big rat. It is small, but it is fast. Weak spot: the eye.", words: "rat, small, eye, teeth" },
  { id: "boss", hint: "Sběrný dvůr má svého pána.", name: "Šrotař", en: "junk king", img: "art/cu/boss.webp", kind: "pán sběrného dvora (boss)", where: "Sběrný dvůr, na trůnu",
    text: "Obrovský chlap v brnění ze šrotu. Pancíř ubere z každé rány, střílí hřebíky i na dálku. Psi byli jeho.",
    desc: "The junk king. He is big and slow. His armor is metal, but he has no helmet. Shoot the head.", words: "slow, armor, helmet, head" },
  { id: "drone", hint: "Nad městem v noci bliká malé světlo. Létá.", name: "Dron", en: "drone", img: "art/cu/drone.webp", kind: "nebezpečný stroj", where: "Náměstí, nemocnice, věž",
    text: "Malý létající stroj s červeným okem. Střílí laserem. Létá, takže se před ním nedá schovat za překážku.",
    desc: "A small drone. It can fly. It has a red light: its eye. Shoot the eye.", words: "fly, red, light, eye" },
  { id: "raider", hint: "Na silnici k městu někdo staví zátarasy.", name: "Nájezdník", en: "raider", img: "art/cu/raider.webp", kind: "nebezpečný člověk", where: "Brána, nádraží, cesty",
    text: "Lidé Kapitána Rexe. Mají pistole a střílejí z dálky. Za autem nebo za lavičkou mě nevidí.",
    desc: "A bad man with a gun. He is not strong. Shoot the head.", words: "bad, gun, strong, head" },
  { id: "thug", hint: "Ve škole se někdo schovává. A někdo ho hledá.", name: "Rváč", en: "thug", img: "art/cu/thug.webp", kind: "nebezpečný člověk", where: "Škola",
    text: "Nájezdník s tyčí. Rychlý a vzteklý, bojuje jen zblízka. Nejlepší je držet si ho od těla.",
    desc: "He has a pipe. He is fast and angry. Stay far.", words: "angry, fast, far, stay" },
  { id: "boar", hint: "Na farmě někdo žere brambory. V noci.", name: "Divoké prase", en: "wild pig", img: "art/cu/boar.webp", kind: "nebezpečné zvíře", where: "Farma",
    text: "Velké, rychlé a vzteklé. Vydrží hodně ran. Z mrtvého je maso.",
    desc: "A wild pig. It is big and angry. Weak spot: the eye.", words: "pig, big, angry, eye" },
  { id: "captain", hint: "Na nádraží vládne muž v červeném klobouku.", name: "Kapitán Rex", en: "captain", img: "art/cu/captain.webp", kind: "šéf nájezdníků (boss)", where: "Nádraží",
    text: "Šéf nájezdníků. Puška, pancíř pod kabátem a červený klobouk. Střílí z velké dálky.",
    desc: "The captain. He has a rifle and a red hat. He is strong, but he is not fast.", words: "red, hat, strong, fast" },
  { id: "guard", hint: "Rádiovou věž někdo hlídá. Něco velkého a starého.", name: "Strážce", en: "guard", img: "art/cu/guard.webp", kind: "strážný robot (finální boss sektoru A1)", where: "Rádiová věž",
    text: "Starý obrovský robot, který hlídá věž. Pancíř ubere 2 z každé rány, kromě rány do hlavy. Je pomalý.",
    desc: "A big old robot. It is slow. The battery is on its back.", words: "old, slow, battery, back" },
  { id: "b6", hint: "Hluboko pod trezorem, za sutinami." }
];

/* Slovníček ke čtení: rozmazané slovo v zápisu nebo lekci jde klepnutím odhalit a přidá se do deníku. */
window.GLOSS = {
  this: "tohle", is: "je", my: "můj", workshop: "dílna", i: "já", have: "mám", a: "(nějaký)", and: "a", thing: "věc", not: "ne", dead: "mrtvý", can: "můžu / konzerva",
  it: "to", the: "(ten, ta, to)", kitchen: "kuchyně", am: "jsem", in: "v", with: "s", warm: "teplý", now: "teď", how: "jak", do: "(pomocné sloveso)", you: "ty",
  today: "dnes", here: "tady", to: "k, aby", be: "být", take: "vzít", your: "tvůj", time: "čas", has: "má", who: "kdo", did: "udělal", signal: "signál",
  two: "dvě", thousand: "tisíc", fifty: "padesát", one: "jedna", then: "pak", outside: "venku", everywhere: "všude", but: "ale", there: "tam", are: "jsou",
  need: "potřebovat", tie: "uvázat", little: "trochu, malý", works: "funguje", again: "znovu", loud: "hlasitý", turns: "točí se", cut: "řezat", make: "udělat",
  hole: "díra", whole: "celý", vault: "trezor", light: "světlo", for: "pro", people: "lidé", maybe: "možná", more: "víc", seeds: "semínka", small: "malý",
  every: "každý", we: "my", sit: "sednout si", down: "dolů", takes: "trvá, bere", heavy: "těžký", wants: "chce", hide: "schovat se", says: "říká", was: "byl",
  fault: "vina, chyba", on: "na", clean: "vyčistit", put: "dát", no: "ne, žádný", good: "dobrý", an: "(nějaký)", number: "číslo", seven: "sedm", me: "já, mě",
  from: "z, od", red: "červený", mark: "značka", what: "co", want: "chtít", know: "vědět",
  walk: "jít, chodit", road: "silnice", station: "stanice", still: "ještě", someone: "někdo", cooks: "vaří", cooked: "vařil", ashes: "popel", black: "černý",
  thick: "hustý", old: "starý", no: "ne, žádný", cans: "konzervy", tires: "pneumatiky", turbine: "turbína", windows: "okna", broken: "rozbitý", take: "vzít", them: "je",
  open: "otevřít", clean: "vyčistit", remove: "vyndat", new: "nový", check: "zkontrolovat", six: "šest", breathe: "nadechnout se", set: "nastavit", fix: "upevnit, opravit",
  tie: "uvázat", second: "druhý", close: "zavřít", cut: "uříznout", add: "přidat", change: "vyměnit", twice: "dvakrát", very: "velmi", everything: "všechno",
  long: "dlouhý", batteries: "baterie", plates: "pláty", bullets: "náboje", wild: "divoký", fast: "rychlý", hungry: "hladový", bite: "kousnout", weak: "slabý",
  spot: "místo", safe: "bezpečný", in: "v, do",
  orange: "oranžový", grey: "šedý", sky: "obloha", city: "město", ash: "popel", smoke: "kouř", footprints: "stopy", alone: "sám", day: "den"
};
