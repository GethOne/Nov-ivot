/* Gramatika A1, další témata (rozšíření gram.js). Stejný formát: q = [věta s ___, správně, [špatně], překlad],
   build = [česky, anglicky, [kartičky navíc]], type = [věta s ___ (základ), správně].
   GRAM_ORDER = pořadí v kurzu na počítači (každé další téma se otevře po zvládnutí předchozího, první tři jsou otevřená). */
Object.assign(window.GRAM, {
  art: {
    name: "Členy: a, an, the",
    rule: "<b>a</b> = nějaký (poprvé, jeden z mnoha): a dog. Před samohláskou (a, e, i, o, u) <b>an</b>: an apple, an old map.<br><b>the</b> = ten konkrétní, o kterém už víme: The dog is hungry. Čeština členy nemá, angličtina je chce skoro vždy.",
    q: [["I have ___ key.", "a", ["an", "the"], "Mám (nějaký) klíč."], ["It is ___ old map.", "an", ["a", "the"], "Je to stará mapa."], ["Close ___ door, please.", "the", ["a", "an"], "Zavři (ty) dveře, prosím."],
        ["I see ___ apple.", "an", ["a"], "Vidím jablko."], ["There is ___ black dog.", "a", ["an"], "Je tam černý pes."], ["She is ___ doctor.", "a", ["an", "the"], "Je lékařka."], ["___ sun is hot.", "The", ["A", "An"], "Slunce pálí."]],
    build: [["Mám jablko.", "I have an apple", ["a"]], ["Je to stará mapa.", "It is an old map", ["a"]], ["Ten pes je hladový.", "The dog is hungry", ["an"]]],
    type: [["I am ___ student. (a/an)", "a"], ["It is ___ egg. (a/an)", "an"], ["Open ___ window. (ten)", "the"]]
  },
  plural: {
    name: "Množné číslo",
    rule: "Víc věcí: přidej <b>-s</b>: dog → dogs, key → keys. Po s, x, ch, sh <b>-es</b>: box → boxes, bus → buses. Souhláska + y → <b>-ies</b>: city → cities.<br>Nepravidelné: man → <b>men</b>, woman → <b>women</b>, child → <b>children</b>, foot → <b>feet</b>, tooth → <b>teeth</b>, mouse → <b>mice</b>, person → <b>people</b>, sheep → <b>sheep</b>.",
    q: [["Two ___.", "dogs", ["dog", "doges"], "Dva psi."], ["Three ___.", "boxes", ["boxs", "box"], "Tři bedny."], ["Many ___.", "people", ["persons", "peoples"], "Mnoho lidí."],
        ["Two ___ and a woman.", "men", ["mans", "man"], "Dva muži a žena."], ["The ___ are hungry.", "children", ["childs", "child"], "Děti mají hlad."], ["Big ___.", "cities", ["citys", "cityes"], "Velká města."], ["My ___ hurt.", "feet", ["foots", "feets"], "Bolí mě nohy."]],
    build: [["Vidím tři psy.", "I see three dogs", ["dog"]], ["Děti jsou tady.", "The children are here", ["childs"]], ["Dva muži.", "Two men", ["mans"]]],
    type: [["Five ___. (bus)", "buses"], ["Ten ___. (woman)", "women"], ["Two ___. (city)", "cities"]]
  },
  this: {
    name: "This, that, these, those",
    rule: "Blízko: <b>this</b> (tohle, jedna věc), <b>these</b> (tyhle, víc věcí).<br>Daleko: <b>that</b> (tamto), <b>those</b> (tamty).<br>This is my bag. These are my keys. That is a dog. Those are rats.",
    q: [["___ is my bag. (tady)", "This", ["These", "Those"], "Tohle je moje taška."], ["___ are my keys. (tady)", "These", ["This", "That"], "Tohle jsou moje klíče."], ["___ is a dog. (tam)", "That", ["Those", "These"], "Tamto je pes."],
        ["___ are rats. (tam)", "Those", ["That", "This"], "Tamto jsou krysy."], ["Look at ___ stars! (tam)", "those", ["that", "this"], "Podívej se na ty hvězdy!"], ["Is ___ your coat? (tady)", "this", ["these", "those"], "Je tohle tvůj kabát?"]],
    build: [["Tohle je moje taška.", "This is my bag", ["These"]], ["Tamto jsou krysy.", "Those are rats", ["That"]], ["Tyhle boty jsou staré.", "These shoes are old", ["This"]]],
    type: [["___ is my key. (tady)", "this"], ["___ are my friends. (tady)", "these"], ["___ is the town. (tam)", "that"]]
  },
  poss: {
    name: "Můj, tvůj, jeho: my, your, his, her…",
    rule: "I → <b>my</b>, you → <b>your</b>, he → <b>his</b>, she → <b>her</b>, it → <b>its</b>, we → <b>our</b>, they → <b>their</b>.<br>Čí: <b>Anna's</b> photo = Annina fotka (přidej <b>'s</b>).",
    q: [["She has a cat. ___ cat is black.", "Her", ["His", "Its"], "Má kočku. Její kočka je černá."], ["He has a gun. ___ gun is old.", "His", ["Her", "Their"], "Má zbraň. Jeho zbraň je stará."], ["We have a home. ___ home is the vault.", "Our", ["Their", "My"], "Máme domov. Náš domov je trezor."],
        ["They have a farm. ___ farm is big.", "Their", ["Our", "His"], "Mají farmu. Jejich farma je velká."], ["What is ___ name?", "your", ["you", "yours"], "Jak se jmenuješ?"], ["This is ___ photo.", "Anna's", ["Anna", "Annas"], "Tohle je Annina fotka."], ["The dog eats ___ food.", "its", ["it's", "his"], "Pes jí svoje jídlo."]],
    build: [["Jak se jmenuješ?", "What is your name", ["you"]], ["Její kočka je černá.", "Her cat is black", ["His"]], ["Tohle je náš domov.", "This is our home", ["their"]]],
    type: [["I have a bag. ___ bag is heavy. (můj)", "my"], ["Tom has a dog. ___ dog is brown. (jeho)", "his"], ["They have a car. ___ car is red. (jejich)", "their"]]
  },
  there: {
    name: "There is / there are: je tam, jsou tam",
    rule: "Když říkáš, že něco někde <b>je</b>: <b>There is</b> + jedna věc, <b>There are</b> + víc věcí.<br>There is a dog. There are three rats. Otázka: <b>Is there</b> water? <b>Are there</b> people? Zápor: There <b>isn't</b> any food.",
    q: [["There ___ a dog in the yard.", "is", ["are", "am"], "Na dvoře je pes."], ["There ___ three rats.", "are", ["is", "be"], "Jsou tam tři krysy."], ["___ there any water?", "Is", ["Are", "Do"], "Je tam nějaká voda?"],
        ["___ there people in the town?", "Are", ["Is", "Do"], "Jsou ve městě lidé?"], ["There ___ any food. (není)", "isn't", ["aren't", "not"], "Není tu žádné jídlo."], ["There ___ two doors.", "are", ["is"], "Jsou tam dvoje dveře."], ["There is ___ old car.", "an", ["a", "the"], "Je tam staré auto."]],
    build: [["Na stole je klíč.", "There is a key on the table", ["are"]], ["Jsou tam tři krysy.", "There are three rats", ["is"]], ["Je tu voda?", "Is there water", ["Are"]]],
    type: [["There ___ a cat under the bed. (is/are)", "is"], ["There ___ many cars. (is/are)", "are"], ["___ there a doctor? (is/are)", "is"]]
  },
  prepP: {
    name: "Kde to je: in, on, under, next to…",
    rule: "<b>in</b> = v · <b>on</b> = na · <b>under</b> = pod · <b>next to</b> = vedle · <b>behind</b> = za · <b>in front of</b> = před · <b>between</b> = mezi · <b>near</b> = blízko · <b>opposite</b> = naproti.<br>The key is in the box. The cup is on the table. The cat is under the bed.",
    q: [["The key is ___ the box. (v)", "in", ["on", "under"], "Klíč je v bedně."], ["The cup is ___ the table. (na)", "on", ["in", "under"], "Hrnek je na stole."], ["The cat is ___ the bed. (pod)", "under", ["on", "in"], "Kočka je pod postelí."],
        ["The cafe is ___ the bank. (vedle)", "next to", ["behind", "under"], "Kavárna je vedle banky."], ["He is ___ the car. (za)", "behind", ["between", "on"], "Je za autem."], ["The shop is ___ the bank and the hotel. (mezi)", "between", ["next", "in"], "Obchod je mezi bankou a hotelem."], ["Wait ___ the door. (před)", "in front of", ["behind of", "front"], "Počkej přede dveřmi."]],
    build: [["Klíč je v bedně.", "The key is in the box", ["on"]], ["Kočka je pod postelí.", "The cat is under the bed", ["on"]], ["Kavárna je vedle banky.", "The cafe is next to the bank", ["in"]]],
    type: [["The photo is ___ the wall. (na)", "on"], ["The dog is ___ the car. (za)", "behind"], ["My bag is ___ the chair. (pod)", "under"]]
  },
  imp: {
    name: "Rozkazy: Sit down! Don't move!",
    rule: "Rozkaz nebo prosba: sloveso bez <b>you</b>: <b>Sit</b> down. <b>Open</b> the door. <b>Come</b> here.<br>Zákaz: <b>Don't</b> + sloveso: <b>Don't</b> move! <b>Don't</b> be afraid. Zdvořileji přidej please.",
    q: [["___ down, please.", "Sit", ["Sits", "Sitting"], "Sedni si, prosím."], ["___ move! (nehýbej se)", "Don't", ["No", "Not"], "Ani hnout!"], ["___ the door, please.", "Open", ["Opens", "To open"], "Otevři dveře, prosím."],
        ["Don't ___ afraid.", "be", ["are", "is"], "Neboj se."], ["___ here!", "Come", ["Comes", "Coming"], "Pojď sem!"], ["Don't ___ the water. It is dirty.", "drink", ["drinks", "drinking"], "Nepij tu vodu. Je špinavá."]],
    build: [["Sedni si, prosím.", "Sit down please", ["sits"]], ["Ani hnout!", "Don't move", ["No"]], ["Neboj se.", "Don't be afraid", ["are"]]],
    type: [["___ me, please! (help)", "help"], ["___ open the box! (nedělej to)", "don't"], ["___ left. (turn)", "turn"]]
  },
  neg: {
    name: "Zápor: don't, doesn't",
    rule: "Zápor u běžných sloves: I, you, we, they + <b>don't</b> + sloveso · he, she, it + <b>doesn't</b> + sloveso (bez -s!).<br>I don't know. She doesn't like rats. It doesn't work.<br>Pozor: u be je zápor jinak: I am not, he isn't, they aren't.",
    q: [["I ___ know.", "don't", ["doesn't", "not"], "Nevím."], ["She ___ like rats.", "doesn't", ["don't", "isn't"], "Nemá ráda krysy."], ["The radio ___ work.", "doesn't", ["don't", "not"], "Rádio nefunguje."],
        ["We ___ have food.", "don't", ["doesn't", "aren't"], "Nemáme jídlo."], ["He doesn't ___ here.", "live", ["lives", "living"], "Nebydlí tady."], ["They ___ speak English.", "don't", ["doesn't", "not"], "Nemluví anglicky."], ["I ___ hungry.", "am not", ["don't", "doesn't"], "Nemám hlad."]],
    build: [["Nevím.", "I don't know", ["doesn't"]], ["Rádio nefunguje.", "The radio doesn't work", ["works"]], ["Nemáme jídlo.", "We don't have food", ["doesn't"]]],
    type: [["He ___ speak English. (nemluví)", "doesn't"], ["I ___ like coffee. (nemám rád)", "don't"], ["It doesn't ___. (work)", "work"]]
  },
  ques: {
    name: "Otázky: Do you…? Does she…?",
    rule: "Otázka u běžných sloves: <b>Do</b> + I/you/we/they + sloveso? · <b>Does</b> + he/she/it + sloveso (bez -s!)?<br>Do you speak English? Does she live here? Krátká odpověď: Yes, I do. / No, she doesn't.<br>U be se jen prohodí pořadí: Are you OK? Is he a doctor?",
    q: [["___ you speak English?", "Do", ["Does", "Are"], "Mluvíš anglicky?"], ["___ she live here?", "Does", ["Do", "Is"], "Bydlí tady?"], ["Does he ___ a car?", "have", ["has", "having"], "Má auto?"],
        ["___ you OK?", "Are", ["Do", "Does"], "Jsi v pořádku?"], ["Do you like tea? Yes, I ___.", "do", ["am", "does"], "Máš rád čaj? Ano."], ["___ it work?", "Does", ["Do", "Is"], "Funguje to?"], ["___ they hungry?", "Are", ["Do", "Does"], "Mají hlad?"]],
    build: [["Mluvíš anglicky?", "Do you speak English", ["Does"]], ["Bydlí tady?", "Does she live here", ["lives"]], ["Jsi v pořádku?", "Are you OK", ["Do"]]],
    type: [["___ you have water? (Do/Does)", "do"], ["___ he know you? (Do/Does)", "does"], ["___ she a doctor? (be)", "is"]]
  },
  wh: {
    name: "Otázky: what, where, who, when, why, how",
    rule: "<b>What</b> = co · <b>Where</b> = kde · <b>Who</b> = kdo · <b>When</b> = kdy · <b>Why</b> = proč · <b>How</b> = jak · <b>How much</b> = kolik (peněz, vody) · <b>How many</b> = kolik (kusů) · <b>How old</b> = kolik let.<br>Where are you from? How much is it? How many dogs?",
    q: [["___ is your name?", "What", ["Who", "Where"], "Jak se jmenuješ?"], ["___ are you from?", "Where", ["What", "When"], "Odkud jsi?"], ["___ is that man?", "Who", ["What", "How"], "Kdo je ten muž?"],
        ["___ is it? Ten dollars.", "How much", ["How many", "What"], "Kolik to stojí? Deset dolarů."], ["___ dogs are there?", "How many", ["How much", "Who"], "Kolik je tam psů?"], ["___ are you sad?", "Why", ["When", "Where"], "Proč jsi smutný?"], ["___ does the train come?", "When", ["Who", "What"], "Kdy přijede vlak?"]],
    build: [["Odkud jsi?", "Where are you from", ["What"]], ["Kolik to stojí?", "How much is it", ["many"]], ["Kdo jsi?", "Who are you", ["What"]]],
    type: [["___ old are you? (jak)", "how"], ["___ is the key? (kde)", "where"], ["___ do you want? (co)", "what"]]
  },
  freq: {
    name: "Jak často: always, usually, often, sometimes, never",
    rule: "<b>always</b> = vždy · <b>usually</b> = obvykle · <b>often</b> = často · <b>sometimes</b> = někdy · <b>never</b> = nikdy.<br>Stojí <b>před</b> běžným slovesem: I <b>often</b> eat rice. Ale <b>za</b> be: He is <b>always</b> tired.",
    q: [["I ___ eat rice. (často)", "often", ["never", "always"], "Často jím rýži."], ["He is ___ tired. (vždy)", "always", ["never", "often"], "Je pořád unavený."], ["We ___ go out at night. (nikdy)", "never", ["always", "usually"], "V noci nikdy nevycházíme."],
        ["Choose the right order:", "I sometimes read.", ["I read sometimes always.", "Sometimes I am read."], "Někdy čtu."], ["She ___ drinks tea. (obvykle)", "usually", ["sometimes", "never"], "Obvykle pije čaj."], ["Choose the right order:", "She is often late.", ["She often is late.", "Often she late is."], "Často chodí pozdě."]],
    build: [["Často jím rýži.", "I often eat rice", ["always"]], ["Je vždycky unavený.", "He is always tired", ["never"]], ["V noci nikdy nespím.", "I never sleep at night", ["always"]]],
    type: [["I ___ forget. (nikdy)", "never"], ["It ___ rains in spring. (často)", "often"], ["She is ___ happy. (vždy)", "always"]]
  },
  prepT: {
    name: "Kdy: at, on, in",
    rule: "<b>at</b> + čas na hodinách: at six o'clock, at night, at midnight · <b>on</b> + den: on Monday, on my birthday · <b>in</b> + měsíc, rok, roční období, část dne: in May, in 2051, in winter, in the morning.",
    q: [["The train comes ___ nine o'clock.", "at", ["on", "in"], "Vlak přijede v devět."], ["I go ___ Monday.", "on", ["in", "at"], "Jdu v pondělí."], ["It snows ___ winter.", "in", ["on", "at"], "V zimě sněží."],
        ["___ the morning, I drink coffee.", "In", ["On", "At"], "Ráno piju kávu."], ["I sleep ___ night.", "at", ["in", "on"], "Spím v noci."], ["She was born ___ 2010.", "in", ["on", "at"], "Narodila se v roce 2010."], ["The party is ___ Saturday.", "on", ["in", "at"], "Večírek je v sobotu."]],
    build: [["Vlak jede v devět.", "The train is at nine", ["on"]], ["Uvidíme se v pondělí.", "See you on Monday", ["in"]], ["V zimě je zima.", "It is cold in winter", ["on"]]],
    type: [["I wake up ___ seven. (at/on/in)", "at"], ["My birthday is ___ June. (at/on/in)", "in"], ["We meet ___ Friday. (at/on/in)", "on"]]
  },
  pron: {
    name: "Mě, ho, ji: me, him, her, us, them",
    rule: "Když je osoba <b>předmět</b> (koho, komu): I → <b>me</b>, he → <b>him</b>, she → <b>her</b>, we → <b>us</b>, they → <b>them</b>, you → you, it → it.<br>Help <b>me</b>. I see <b>him</b>. Call <b>her</b>. Follow <b>us</b>. I don't know <b>them</b>.",
    q: [["Help ___, please. (mi)", "me", ["I", "my"], "Pomoz mi, prosím."], ["I see ___. (ho)", "him", ["he", "his"], "Vidím ho."], ["Call ___. (ji)", "her", ["she", "hers"], "Zavolej jí."],
        ["Follow ___. (nás)", "us", ["we", "our"], "Pojď za námi."], ["I don't know ___. (je)", "them", ["they", "their"], "Neznám je."], ["Tom is my friend. I like ___.", "him", ["he", "her"], "Tom je můj kamarád. Mám ho rád."]],
    build: [["Pomoz mi.", "Help me", ["I"]], ["Vidím ho.", "I see him", ["he"]], ["Neznám je.", "I don't know them", ["they"]]],
    type: [["Give it to ___. (mně)", "me"], ["Anna? I miss ___. (ji)", "her"], ["The dogs? I can see ___. (je)", "them"]]
  },
  like: {
    name: "Like, love, hate + -ing",
    rule: "Co dělám rád: <b>like / love / hate</b> + sloveso s <b>-ing</b>.<br>I like cooking. She loves reading. I hate waiting.<br><b>would like</b> = chtěl bych (zdvořile, teď): I would like water.",
    q: [["I like ___.", "cooking", ["cook", "cooks"], "Rád vařím."], ["She loves ___ books.", "reading", ["read", "reads"], "Miluje čtení knih."], ["I hate ___.", "waiting", ["wait", "waits"], "Nesnáším čekání."],
        ["Do you like ___?", "swimming", ["swim", "swims"], "Rád plaveš?"], ["He ___ playing football.", "likes", ["like", "liking"], "Rád hraje fotbal."], ["We love ___ to music.", "listening", ["listen", "listens"], "Rádi posloucháme hudbu."]],
    build: [["Rád vařím.", "I like cooking", ["cook"]], ["Nesnáším čekání.", "I hate waiting", ["wait"]], ["Ona ráda čte.", "She likes reading", ["read"]]],
    type: [["I love ___. (dance)", "dancing"], ["He hates ___. (run)", "running"], ["Do you like ___? (sing)", "singing"]]
  },
  some: {
    name: "Some a any",
    rule: "<b>some</b> = nějaký, trochu (v kladné větě): I have some water.<br><b>any</b> = nějaký (v otázce), žádný (v záporu): Do you have any food? There isn't any food.<br>Nabídka nebo prosba: Would you like some tea?",
    q: [["I have ___ water.", "some", ["any"], "Mám trochu vody."], ["Do you have ___ food?", "any", ["some"], "Máš nějaké jídlo?"], ["There isn't ___ milk.", "any", ["some"], "Není tu žádné mléko."],
        ["Would you like ___ tea?", "some", ["any"], "Dáš si čaj?"], ["We need ___ bread.", "some", ["any"], "Potřebujeme chleba."], ["Are there ___ people?", "any", ["some"], "Jsou tam nějací lidé?"]],
    build: [["Mám trochu vody.", "I have some water", ["any"]], ["Máš nějaké jídlo?", "Do you have any food", ["some"]], ["Nemáme žádné mléko.", "We don't have any milk", ["some"]]],
    type: [["There aren't ___ dogs here. (some/any)", "any"], ["I want ___ coffee. (some/any)", "some"], ["Is there ___ water? (some/any)", "any"]]
  },
  much: {
    name: "Much, many, a lot of",
    rule: "<b>many</b> = hodně (věcí, které jdou spočítat): many dogs, many people · <b>much</b> = hodně (nespočítatelné): much water, much time (hlavně v otázce a záporu).<br><b>a lot of</b> = spousta, jde s obojím: a lot of dogs, a lot of water.<br>How many? How much?",
    q: [["There are ___ cars.", "many", ["much"], "Je tu mnoho aut."], ["We don't have ___ water.", "much", ["many"], "Nemáme moc vody."], ["___ people are here?", "How many", ["How much"], "Kolik lidí tu je?"],
        ["___ is the coffee?", "How much", ["How many"], "Kolik stojí ta káva?"], ["There is a ___ of junk.", "lot", ["many", "much"], "Je tu spousta harampádí."], ["I don't have ___ time.", "much", ["many"], "Nemám moc času."]],
    build: [["Je tu mnoho aut.", "There are many cars", ["much"]], ["Nemáme moc vody.", "We don't have much water", ["many"]], ["Kolik lidí?", "How many people", ["much"]]],
    type: [["How ___ dogs? (much/many)", "many"], ["How ___ money? (much/many)", "much"], ["A ___ of people. (spousta)", "lot"]]
  },
  was: {
    name: "Minulost: was, were",
    rule: "„Být“ v minulosti: I, he, she, it <b>was</b> · you, we, they <b>were</b>.<br>I was a teacher. The city was beautiful. We were happy. Zápor: <b>wasn't</b>, <b>weren't</b>. Otázka: <b>Was</b> it cold?",
    q: [["I ___ a teacher.", "was", ["were", "am"], "Byl jsem učitel."], ["We ___ happy.", "were", ["was", "are"], "Byli jsme šťastní."], ["The city ___ beautiful.", "was", ["were"], "Město bylo krásné."],
        ["They ___ at home.", "were", ["was"], "Byli doma."], ["___ it cold yesterday?", "Was", ["Were", "Is"], "Byla včera zima?"], ["You ___ not here.", "were", ["was"], "Nebyl jsi tady."], ["My son ___ a doctor.", "was", ["were"], "Můj syn byl lékař."]],
    build: [["Byl jsem učitel.", "I was a teacher", ["were"]], ["Byli jsme šťastní.", "We were happy", ["was"]], ["Byla včera zima?", "Was it cold yesterday", ["Were"]]],
    type: [["She ___ my friend. (be, minulost)", "was"], ["They ___ in the town. (be, minulost)", "were"], ["It ___ not easy. (be, minulost)", "was"]]
  },
  past: {
    name: "Minulý čas: -ed",
    rule: "Co se stalo (hotovo): pravidelná slovesa + <b>-ed</b>: work → work<b>ed</b>, walk → walk<b>ed</b>, live → live<b>d</b>, stop → stop<b>ped</b>, study → stud<b>ied</b>.<br>Zápor: <b>didn't</b> + základ: I didn't walk. Otázka: <b>Did</b> you walk?",
    q: [["Yesterday I ___ to the town.", "walked", ["walk", "walks"], "Včera jsem šel do města."], ["She ___ in a hospital.", "worked", ["work", "works"], "Pracovala v nemocnici."], ["We ___ in a vault.", "lived", ["live", "liveed"], "Bydleli jsme v trezoru."],
        ["The bus ___ here.", "stopped", ["stoped", "stop"], "Autobus tu zastavil."], ["I didn't ___ the door.", "open", ["opened", "opens"], "Neotevřel jsem dveře."], ["___ you call me?", "Did", ["Do", "Was"], "Volal jsi mi?"], ["He ___ English.", "studied", ["studyed", "study"], "Studoval angličtinu."]],
    build: [["Včera jsem šel do města.", "Yesterday I walked to the town", ["walk"]], ["Neotevřel jsem dveře.", "I didn't open the door", ["opened"]], ["Volal jsi mi?", "Did you call me", ["Do"]]],
    type: [["I ___ for you. (wait, minulost)", "waited"], ["She ___ me. (help, minulost)", "helped"], ["We ___ the dog. (watch, minulost)", "watched"]]
  },
  pastIrr: {
    name: "Minulý čas: nepravidelná slovesa",
    rule: "Některá slovesa mají vlastní tvar: go → <b>went</b>, see → <b>saw</b>, have → <b>had</b>, come → <b>came</b>, get → <b>got</b>, eat → <b>ate</b>, take → <b>took</b>, give → <b>gave</b>, make → <b>made</b>, find → <b>found</b>, say → <b>said</b>, know → <b>knew</b>, sleep → <b>slept</b>.<br>Zápor a otázka zase přes didn't / did + základ: I didn't see him. Did you go?",
    q: [["Yesterday I ___ to the farm.", "went", ["goed", "go"], "Včera jsem šel na farmu."], ["I ___ a big dog.", "saw", ["seed", "see"], "Viděl jsem velkého psa."], ["We ___ no food.", "had", ["haved", "has"], "Neměli jsme jídlo."],
        ["She ___ home late.", "came", ["comed", "come"], "Přišla domů pozdě."], ["I ___ a key in the box.", "found", ["finded", "find"], "Našel jsem v bedně klíč."], ["Did you ___ him?", "see", ["saw", "seen"], "Viděl jsi ho?"], ["He ___ my name.", "knew", ["knowed", "know"], "Znal moje jméno."]],
    build: [["Šel jsem domů.", "I went home", ["go"]], ["Viděl jsem psa.", "I saw a dog", ["see"]], ["Neviděl jsem ho.", "I didn't see him", ["saw"]]],
    type: [["I ___ bread. (eat, minulost)", "ate"], ["She ___ me a key. (give, minulost)", "gave"], ["We ___ for ten years. (sleep, minulost)", "slept"]]
  },
  going: {
    name: "Plány: be going to",
    rule: "Co <b>chci udělat</b> (plán): am / is / are + <b>going to</b> + sloveso.<br>I am going to find the tower. We are going to eat. Is she going to come?",
    q: [["I am ___ to find the tower.", "going", ["go", "goes"], "Najdu tu věž. (mám to v plánu)"], ["We are going to ___.", "eat", ["eating", "eats"], "Budeme jíst."], ["She ___ going to help us.", "is", ["are", "am"], "Pomůže nám."],
        ["They are going ___ leave.", "to", ["for", "at"], "Odejdou."], ["___ you going to stay?", "Are", ["Do", "Is"], "Zůstaneš?"], ["It is going to ___. Look at the sky.", "rain", ["rains", "raining"], "Bude pršet. Podívej se na oblohu."]],
    build: [["Najdu tu věž.", "I am going to find the tower", ["go"]], ["Budeme jíst.", "We are going to eat", ["eating"]], ["Zůstaneš?", "Are you going to stay", ["Do"]]],
    type: [["I am ___ to call North. (go)", "going"], ["He is going ___ sleep. (to)", "to"], ["We ___ going to win. (be)", "are"]]
  },
  will: {
    name: "Budoucnost: will",
    rule: "<b>will</b> + sloveso = budu, slibuju, rozhodnu se teď: I <b>will</b> come back. It <b>will</b> rain. Zkráceně: I'll. Zápor: <b>won't</b> (will not): I won't forget you.",
    q: [["I ___ come back.", "will", ["am", "do"], "Vrátím se."], ["I ___ forget you. (nezapomenu)", "won't", ["don't", "willn't"], "Nezapomenu na tebe."], ["It will ___ cold tomorrow.", "be", ["is", "are"], "Zítra bude zima."],
        ["___ you help me?", "Will", ["Do", "Are"], "Pomůžeš mi?"], ["She will ___ us.", "call", ["calls", "calling"], "Zavolá nám."], ["They ___ come. (nepřijdou)", "won't", ["will", "don't"], "Nepřijdou."]],
    build: [["Vrátím se.", "I will come back", ["am"]], ["Nezapomenu na tebe.", "I won't forget you", ["don't"]], ["Pomůžeš mi?", "Will you help me", ["Do"]]],
    type: [["I ___ help you. (budu)", "will"], ["It ___ be easy. (nebude)", "won't"], ["We will ___ tomorrow. (go)", "go"]]
  },
  would: {
    name: "Zdvořile: I would like…",
    rule: "<b>I would like</b> (I'd like) = chtěl bych, dal bych si. Zdvořilejší než I want.<br>I would like water, please. I'd like to buy a map. Otázka: <b>Would you like</b> some tea? Odpověď: Yes, please. / No, thank you.",
    q: [["I ___ like water, please.", "would", ["will", "am"], "Dal bych si vodu, prosím."], ["___ you like some tea?", "Would", ["Do", "Are"], "Dáš si čaj?"], ["I would like ___ buy a map.", "to", ["for", "-"], "Chtěl bych koupit mapu."],
        ["Would you like coffee? Yes, ___.", "please", ["thanks you", "I like"], "Dáš si kávu? Ano, prosím."], ["Choose the polite one:", "I would like bread, please.", ["Give bread!", "I like would bread."], "Chtěl bych chleba, prosím."], ["I'd ___ a ticket, please.", "like", ["want to", "liking"], "Chtěl bych lístek, prosím."]],
    build: [["Dal bych si vodu, prosím.", "I would like water please", ["will"]], ["Dáš si čaj?", "Would you like tea", ["Do"]], ["Chtěl bych koupit mapu.", "I would like to buy a map", ["for"]]],
    type: [["I would ___ a room, please. (chtěl bych)", "like"], ["___ you like some bread? (Would)", "would"], ["I'd like ___ go home. (to)", "to"]]
  },
  must: {
    name: "Musím, měl bys: must, have to, should",
    rule: "<b>must</b> / <b>have to</b> = musím: I must go. I have to find water (he <b>has to</b>).<br><b>should</b> = měl bys (rada): You should rest.<br><b>mustn't</b> = nesmíš: You mustn't go there. <b>don't have to</b> = nemusíš.",
    q: [["I ___ go now.", "must", ["musts", "am"], "Teď musím jít."], ["She ___ to work.", "has", ["have", "must"], "Musí pracovat."], ["You ___ rest. (měl bys)", "should", ["must to", "shoulds"], "Měl bys odpočívat."],
        ["You ___ go there. It is dangerous. (nesmíš)", "mustn't", ["don't must", "not must"], "Nesmíš tam chodit. Je to nebezpečné."], ["I have ___ find water.", "to", ["-", "for"], "Musím najít vodu."], ["You don't ___ to pay.", "have", ["has", "must"], "Nemusíš platit."]],
    build: [["Teď musím jít.", "I must go now", ["to"]], ["Měl bys odpočívat.", "You should rest", ["must"]], ["Musím najít vodu.", "I have to find water", ["has"]]],
    type: [["He ___ to go. (musí)", "has"], ["You ___ eat something. (měl bys)", "should"], ["We ___ stop. (musíme)", "must"]]
  },
  comp: {
    name: "Porovnání: bigger, better, the best",
    rule: "Krátké přídavné jméno + <b>-er</b> (than = než): big → bigg<b>er</b>, fast → fast<b>er</b>, easy → eas<b>ier</b>. Dlouhé: <b>more</b> + slovo: more dangerous.<br>Nejvíc: <b>the</b> + <b>-est</b> / <b>the most</b>: the biggest, the most dangerous.<br>Nepravidelné: good → <b>better</b> → <b>the best</b>, bad → <b>worse</b> → <b>the worst</b>.",
    q: [["A dog is ___ than a rat.", "bigger", ["more big", "biger"], "Pes je větší než krysa."], ["Today is ___ than yesterday.", "better", ["gooder", "more good"], "Dnes je to lepší než včera."], ["The robot is ___ than the dog.", "more dangerous", ["dangerouser", "most dangerous"], "Robot je nebezpečnější než pes."],
        ["You are my ___ friend.", "best", ["better", "goodest"], "Jsi můj nejlepší kamarád."], ["The train is ___ than the bus.", "faster", ["more fast", "fastest"], "Vlak je rychlejší než autobus."], ["This is the ___ day of my life.", "worst", ["baddest", "worse"], "Tohle je nejhorší den mého života."]],
    build: [["Pes je větší než krysa.", "A dog is bigger than a rat", ["more"]], ["Dnes je to lepší.", "Today is better", ["gooder"]], ["Jsi můj nejlepší kamarád.", "You are my best friend", ["better"]]],
    type: [["The tower is ___ than the house. (tall)", "taller"], ["Tea is ___ than coffee. (good)", "better"], ["It is the ___ town. (big, nej-)", "biggest"]]
  }
});
window.GRAM_ORDER = ["be", "art", "plural", "this", "have", "poss", "there", "prepP", "imp", "s3", "neg", "ques", "wh", "freq", "prepT", "can", "pron", "like", "cont", "some", "much", "was", "past", "pastIrr", "going", "will", "would", "must", "comp"];
