/* Sny při spánku (kapitoly c2–c8). Přítomný čas, konkrétní místo a věc, žádné ponaučení ani vysvětlování.
   Volba (tag) se ukládá do world.identity; reagují na ni obyvatelé Trezoru a konec na věži. Stopy viz DESIGN.md. */
window.DREAMS = [
  {
    id: "c2",
    title: "Domov",
    subtitle: "Vzpomínka 2 · Kuchyně v sedm ráno",
    img: "art/ch/c2.webp",
    mood: "warm",
    words: [["home", "domov"], ["family", "rodina"], ["kitchen", "kuchyně"], ["fridge", "lednice"], ["window", "okno"]],
    steps: [
      {"en": "Yellow morning light hits a small kitchen table. Rain taps the window. A kettle whistles on the stove.", "cz": "Žluté ranní světlo dopadá na malý kuchyňský stůl. Déšť ťuká na okno. Na sporáku píská konvice.", "voice": "Yellow morning light hits a small kitchen table. A kettle whistles."},
      {"en": "Someone calls my name from the hall. My real name! I turn around, but the doorway is empty. Only a photo hangs on the fridge.", "cz": "Někdo na mě z chodby zavolá. Mým pravým jménem! Otočím se, ale dveře jsou prázdné. Jen na lednici visí fotka.", "voice": "Someone calls my name. But the doorway is empty.", "choices": [{"tag": "tea", "en": "I pour two cups of hot tea and wait.", "cz": "Naliju dva hrnky horkého čaje a čekám.", "replyEn": "I wait a long time. The second cup gets cold. It is a little broken, and my finger knows the place.", "replyCz": "Čekám dlouho. Druhý hrnek stydne. Má malý oťuk a můj prst to místo zná."}, {"tag": "photo", "en": "I take the photo off the fridge and turn it over.", "cz": "Sundám fotku z lednice a otočím ji.", "replyEn": "The faces are like wet ink. But on the back there are words in my writing: Call Mum on Sunday.", "replyCz": "Obličeje jsou rozpité jako mokrý inkoust. Ale na zadní straně stojí mým písmem: V neděli zavolat mámě."}]},
      {"en": "I wake up in the dark. My right hand still holds a warm cup. There is no cup.", "cz": "Probudím se ve tmě. Pravá ruka pořád drží teplý hrnek. Žádný hrnek tam není.", "voice": "I wake up in the dark. My right hand still holds a warm cup. There is no cup."}
    ]
  },
  {
    id: "c3",
    title: "Narozeniny",
    subtitle: "Vzpomínka 3 · Třicet svíček",
    img: "art/ch/c3.webp",
    mood: "amber",
    words: [["birthday", "narozeniny"], ["cake", "dort"], ["candle", "svíčka"], ["wish", "přání"], ["age", "věk"]],
    steps: [
      {"en": "Everybody sings around a big cake. Thirty small candles burn in front of my face. Only my mum does not sing.", "cz": "Všichni zpívají kolem velkého dortu. Před obličejem mi hoří třicet malých svíček. Jenom máma nezpívá.", "voice": "Everybody sings around a big cake. Thirty small candles burn in front of my face. Only my mum does not sing."},
      {"en": "I want to blow out the candles. Then I see a white paper next to the cake: PROJECT NEW LIFE. My name is at the bottom. Mum does not look at it. She cuts the cake very slowly.", "cz": "Chci sfouknout svíčky. Pak vedle dortu uvidím bílý papír: PROJEKT NOVÝ ŽIVOT. Dole je moje jméno. Máma se na něj nedívá. Krájí dort, hrozně pomalu.", "voice": "I see a white paper next to the cake. My mum does not look at it.", "choices": [{"tag": "wish", "en": "I blow out the candles and make a wish.", "cz": "Sfouknu svíčky a něco si přeju.", "replyEn": "Smoke. My mum asks very quietly: Will you call me from there? I say yes.", "replyCz": "Kouř. Máma se docela potichu zeptá: Zavoláš mi odtamtud? Řeknu, že ano."}, {"tag": "paper", "en": "I push the cake away and take the paper.", "cz": "Odstrčím dort a vezmu ten papír.", "replyEn": "The ink is still wet. I signed it five minutes ago. Mum puts a piece of cake on top of it.", "replyCz": "Inkoust je ještě mokrý. Podepsal jsem to před pěti minutami. Máma na to položí kousek dortu."}]},
      {"en": "The candle smoke turns into cold morning fog. In my mouth I still have the taste of cake.", "cz": "Kouř ze svíček se mění ve studenou ranní mlhu. V puse mám ještě chuť dortu.", "voice": "The candle smoke turns into cold morning fog. In my mouth I still have the taste of cake."}
    ]
  },
  {
    id: "c4",
    title: "Oblečení",
    subtitle: "Vzpomínka 4 · Levá kapsa",
    img: "art/ch/c4.webp",
    mood: "cold",
    words: [["coat", "kabát"], ["boots", "boty"], ["winter", "zima"], ["pocket", "kapsa"], ["heavy", "těžký"]],
    steps: [
      {"en": "Wet snow falls outside a dark station. I put on a heavy brown coat and boots that are two sizes too big.", "cz": "Před tmavým nádražím padá mokrý sníh. Oblékám si těžký hnědý kabát a boty o dvě čísla větší.", "voice": "Wet snow falls outside. I put on a heavy brown coat."},
      {"en": "The boots hurt, so I stop under a street lamp. In the left pocket, something hard touches my fingers.", "cz": "Boty mě dřou, tak zastavím pod pouliční lampou. V levé kapse narazím prsty na něco tvrdého.", "voice": "The boots hurt. Something hard is in my pocket.", "choices": [{"tag": "ticket", "en": "I take it out. It is a train ticket to the North.", "cz": "Vytáhnu to. Je to jízdenka na vlak na sever.", "replyEn": "The train goes at six. The station clock says six zero five. I do not run.", "replyCz": "Vlak jede v šest. Nádražní hodiny ukazují šest nula pět. Neběžím."}, {"tag": "collar", "en": "I leave it in the pocket and walk on.", "cz": "Nechám to v kapse a jdu dál.", "replyEn": "I walk away from the station, to the concrete stairs. Behind me, a siren starts.", "replyCz": "Jdu od nádraží pryč, k betonovým schodům. Za zády se mi rozječí siréna."}]},
      {"en": "My boots are dry now, but my feet hurt, like after a long walk.", "cz": "Boty mám suché, ale nohy mě bolí jako po dlouhé cestě.", "voice": "My boots are dry now, but my feet hurt, like after a long walk."}
    ]
  },
  {
    id: "c5",
    title: "Vánoce",
    subtitle: "Vzpomínka 5 · Prázdná židle",
    img: "art/ch/c5.webp",
    mood: "warm",
    words: [["winter", "zima"], ["table", "stůl"], ["chair", "židle"], ["empty", "prázdný"], ["quiet", "tichý"]],
    steps: [
      {"en": "Small yellow lights shine on a green tree. Six plates of hot soup stand on a white tablecloth.", "cz": "Na zeleném stromku svítí malá žlutá světýlka. Na bílém ubrusu stojí šest talířů horké polévky.", "voice": "Small lights shine on a tree. Six plates of soup are on the table."},
      {"en": "Five people eat and nobody talks. The sixth chair is empty, and the soup there is cold. Nobody looks at it, so I come closer.", "cz": "Pět lidí jí a nikdo nemluví. Šestá židle je prázdná a polévka před ní studená. Nikdo se na ni nedívá, tak přijdu blíž.", "voice": "Five people eat. The sixth chair is empty.", "choices": [{"tag": "sit", "en": "I sit down on the empty chair and take the spoon.", "cz": "Sednu si na prázdnou židli a vezmu lžíci.", "replyEn": "All five heads turn to me. My mum stands up, takes my cold soup and brings a hot one.", "replyCz": "Všech pět hlav se ke mně otočí. Máma vstane, vezme studenou polévku a přinese mi horkou."}, {"tag": "ask", "en": "I ask quietly: Whose chair is this?", "cz": "Tiše se zeptám: Čí je ta židle?", "replyEn": "My mum touches my hand. She does not look at me. Yours, she says. We put it there every year.", "replyCz": "Máma se dotkne mé ruky. Nedívá se na mě. Tvoje, řekne. Chystáme ji každý rok."}]},
      {"en": "I open my eyes. The bulb over my head makes a quiet sound. I can still smell the soup.", "cz": "Otevřu oči. Žárovka nad hlavou tiše bzučí. Pořád cítím tu polévku.", "voice": "I open my eyes. The bulb over my head makes a quiet sound. I can still smell the soup."}
    ]
  },
  {
    id: "c6",
    title: "Práce",
    subtitle: "Vzpomínka 6 · Sedmé jméno",
    img: "art/ch/c6.webp",
    mood: "cold",
    words: [["work", "práce"], ["desk", "psací stůl"], ["paper", "papír"], ["clock", "hodiny"], ["tired", "unavený"]],
    steps: [
      {"en": "Cold white light. Many papers lie on my desk. The clock on the wall says five to midnight.", "cz": "Studené bílé světlo. Na stole mám spoustu papírů. Hodiny na stěně ukazují za pět minut dvanáct.", "voice": "Many papers are on my desk. It is five to midnight."},
      {"en": "I open the first paper: VAULT 7, WARD SEVEN. There are seven beds and seven names. Name seven has two black lines on it. The black pen is still in my hand.", "cz": "Otevřu první papír: VAULT 7, ODDĚLENÍ SEDM. Sedm lůžek a sedm jmen. Sedmé jméno má přes sebe dvě černé čáry. Černé pero pořád držím v ruce.", "voice": "Name seven has two black lines. The pen is in my hand.", "choices": [{"tag": "read", "en": "I hold the paper to the lamp and look under the black ink.", "cz": "Podržím papír proti lampě a podívám se pod černý inkoust.", "replyEn": "It is not my name. I can read only the first letter: V.", "replyCz": "Není to moje jméno. Přečtu jen první písmeno: V."}, {"tag": "close", "en": "I close it and turn off the screen.", "cz": "Zavřu to a vypnu obrazovku.", "replyEn": "In the black screen I see my face. Under it, on the paper, one letter is not covered: V.", "replyCz": "V černé obrazovce vidím svůj obličej. Pod ním na papíře kouká zpod čáry jedno písmeno: V."}]},
      {"en": "I sit up fast. There is black on my thumb. Ink? No. Only ash.", "cz": "Prudce se posadím. Na palci mám něco černého. Inkoust? Ne. Jen popel.", "voice": "I sit up fast. There is black on my thumb. Ink? No. Only ash."}
    ]
  },
  {
    id: "c7",
    title: "Vzpomínka",
    subtitle: "Vzpomínka 7 · Betonové schody",
    img: "art/ch/c7.webp",
    mood: "amber",
    words: [["memory", "vzpomínka"], ["voice", "hlas"], ["siren", "siréna"], ["underground", "podzemí"], ["stay", "zůstat"]],
    steps: [
      {"en": "A siren screams. Rain runs down the concrete stairs. People push to get underground.", "cz": "Kvílí siréna. Po betonových schodech teče déšť. Lidé se tlačí do podzemí.", "voice": "A siren screams. People run down the stairs."},
      {"en": "In the middle of the stairs an old woman stops. Her bag is too heavy. Everybody runs past her. I want to run, too. But I take her bag. Down at the steel hatch, a girl of ten is waiting for us.", "cz": "V půlce schodů se zastaví stará paní. Tašku má moc těžkou. Všichni ji míjejí. Taky chci běžet. Jenže tu tašku vezmu. Dole u ocelového poklopu na nás čeká desetiletá holka.", "voice": "An old woman stops. Her bag is too heavy. I take it.", "choices": [{"tag": "why", "en": "I shout: Why are you waiting for us?", "cz": "Křiknu: Proč na nás čekáš?", "replyEn": "We pull the hatch shut together. Because you did not leave my grandma on the stairs, she says.", "replyCz": "Společně přibouchneme poklop. Protože jsi nenechal moji babičku na schodech, řekne."}, {"tag": "promise", "en": "I take her hand: Thank you. I will remember you.", "cz": "Vezmu ji za ruku: Děkuju. Budu si tě pamatovat.", "replyEn": "She takes a blue pencil and draws a small bird on my wrist. My name is Anna, she says.", "replyCz": "Vezme modrou tužku a nakreslí mi na zápěstí malého ptáčka. Jmenuju se Anna, řekne."}]},
      {"en": "The old page in my diary is open now. I still hear the hatch. Click.", "cz": "Slepená stránka v deníku je otevřená. Pořád slyším poklop. Cvak.", "voice": "The old page in my diary is open now. I still hear the hatch. Click."}
    ]
  },
  {
    id: "c8",
    title: "Noční můra",
    subtitle: "Vzpomínka 8 · Padesát let tmy",
    img: "art/ch/c8.webp",
    mood: "dark",
    words: [["nightmare", "noční můra"], ["darkness", "temnota"], ["fear", "strach"], ["alive", "naživu"], ["truth", "pravda"]],
    steps: [
      {"en": "No floor, no sky. Only black water up to my knees. No wind, no dog, no beep. It is very quiet.", "cz": "Žádná podlaha, žádné nebe. Jen černá voda po kolena. Žádný vítr, žádný pes, žádné pípnutí. Je naprosté ticho.", "voice": "No floor, no sky. Only black water up to my knees. No wind, no dog, no beep. It is very quiet."},
      {"en": "Then a voice: You wanted quiet, Patient Seven. Here it is. Everybody you know is gone. Why do you still walk?", "cz": "Pak hlas: Chtěl jsi klid, paciente sedm. Tady ho máš. Všichni, které znáš, jsou pryč. Proč ještě jdeš?", "voice": "You wanted quiet. Here it is. Why do you still walk?", "choices": [{"tag": "truth", "en": "I walk on: Because somebody waited for me.", "cz": "Jdu dál: Protože na mě někdo čekal.", "replyEn": "Far away: beep. I stop. Then again: beep.", "replyCz": "Daleko: píp. Zastavím se. A znovu: píp."}, {"tag": "people", "en": "I shout: Because people wait for me now.", "cz": "Zakřičím: Protože na mě teď čekají lidé.", "replyEn": "The black glass breaks. A dog, a kettle, many people. It is very loud. I like it.", "replyCz": "Černé sklo praskne. Pes, konvice, spousta lidí. Je to hrozný rámus. A mně se líbí."}]},
      {"en": "My heart beats fast. I hold my wrist, take one deep breath and stand up.", "cz": "Srdce mi buší. Chytím se za zápěstí, jednou se zhluboka nadechnu a vstanu.", "voice": "My heart beats fast. I hold my wrist, take one deep breath and stand up."}
    ]
  }
];
