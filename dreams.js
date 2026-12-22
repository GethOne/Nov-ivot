/* Sny a flashbacky při spánku a táboření (kapitoly c2–c8 v Deníku).
   Každý sen staví na pětivteřinovém okamžiku, kontrastu „ale a tudíž“ a fyzickém probuzení (bez vysvětlujících mott).
   Volba (tag) zapisuje stopu identity hrdiny (world.identity), na kterou reagují obyvatelé Trezoru a finále na věži. */
window.DREAMS = [
  {
    id: "c2",
    title: "Domov",
    subtitle: "Vzpomínka 2 · Kuchyně v sedm ráno",
    img: "art/ch/c2.webp",
    mood: "warm",
    words: [["home", "domov"], ["family", "rodina"], ["kitchen", "kuchyně"], ["fridge", "lednice"], ["window", "okno"]],
    steps: [
      {
        en: "Yellow morning light hits a small kitchen table. Rain taps the window. A kettle whistles on the stove.",
        cz: "Žluté ranní světlo dopadá na malý kuchyňský stůl. Déšť ťuká na okno. Na sporáku píská konvice.",
        voice: "Yellow morning light hits a small kitchen table. A kettle whistles."
      },
      {
        en: "Someone calls my name from the hall — my real name! I turn around, but the doorway is empty. Only a photo hangs on the fridge.",
        cz: "Někdo na mě z chodby zavolá — mým pravým jménem! Otočím se, ale dveře jsou prázdné. Jen na lednici visí fotka.",
        voice: "Someone calls my name. But the doorway is empty.",
        choices: [
          {
            tag: "tea",
            en: "I pour two cups of hot tea and wait.",
            cz: "Naliju dva hrnky horkého čaje a počkám.",
            replyEn: "Steam rises from both cups. On the second cup is a small chip I know by touch.",
            replyCz: "Z obou hrnků stoupá pára. Na druhém hrnku je malý oťuk, který znám po hmatu."
          },
          {
            tag: "photo",
            en: "I pull the photo off the fridge and turn it over.",
            cz: "Sundám fotku z lednice a otočím ji.",
            replyEn: "The faces are smeared like wet ink, but on the back someone wrote in my handwriting: Come back safe.",
            replyCz: "Tváře jsou rozmazané jako mokrý inkoust, ale na zadní straně je mým písmem: Vrať se v bezpečí."
          }
        ]
      },
      {
        en: "I wake up in the dark. My right hand is still curled around a warm cup that is not there.",
        cz: "Probudím se ve tmě. Pravou ruku mám pořád sevřenou kolem teplého hrnku, který tam není.",
        voice: "My hand is still curled around a cup that is not there."
      }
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
      {
        en: "Everyone laughs and claps around a bright cake. Thirty small yellow candles burn in front of my face.",
        cz: "Všichni se smějí a tleskají kolem zářícího dortu. Přímo před obličejem mi hoří třicet malých žlutých svíček.",
        voice: "Everyone laughs around a bright cake. Thirty candles burn."
      },
      {
        en: "I lean forward to blow them out — but right next to the cake lies a white form: PROJECT NEW LIFE. Signature at the bottom. This is not a party. It is a goodbye.",
        cz: "Nakloním se, abych je sfoukl — ale hned vedle dortu leží bílý formulář: PROJEKT NOVÝ ŽIVOT. Dole podpis. Tohle není oslava. Je to rozlučka.",
        voice: "Next to the cake lies a white form. This is not a party. It is a goodbye.",
        choices: [
          {
            tag: "wish",
            en: "I blow out the candles anyway and make a silent wish.",
            cz: "Stejně svíčky sfouknu a v duchu si něco přeju.",
            replyEn: "Thick grey smoke fills the room. Through the smoke, a woman whispers: See you in a better year.",
            replyCz: "Pokoj zaplní hustý šedý kouř. Skrz kouř žena zašeptá: Uvidíme se v lepším roce."
          },
          {
            tag: "paper",
            en: "I push the cake away and grab the paper.",
            cz: "Odstrčím dort a popadnu ten papír.",
            replyEn: "The ink is still wet. My own hand signed it five minutes ago — and crossed my name out twice.",
            replyCz: "Inkoust je ještě mokrý. Podepsala to moje vlastní ruka před pěti minutami — a dvakrát přeškrtla moje jméno."
          }
        ]
      },
      {
        en: "The candle smoke turns into cold morning fog. My throat still tastes like wax and sugar.",
        cz: "Kouř ze svíček se mění ve studenou ranní mlhu. V krku mám ještě chuť vosku a cukru.",
        voice: "My throat still tastes like wax and sugar."
      }
    ]
  },
  {
    id: "c4",
    title: "Oblečení",
    subtitle: "Vzpomínka 4 · Jízdenka v kapse",
    img: "art/ch/c4.webp",
    mood: "cold",
    words: [["coat", "kabát"], ["boots", "boty"], ["winter", "zima"], ["pocket", "kapsa"], ["heavy", "těžký"]],
    steps: [
      {
        en: "Wet snow falls outside a dark station. I put on a heavy brown coat and boots two sizes too big.",
        cz: "Před tmavým nádražím padá mokrý sníh. Oblékám si těžký hnědý kabát a boty o dvě čísla větší.",
        voice: "Wet snow falls outside. I put on a heavy brown coat."
      },
      {
        en: "The boots hurt my heels, so I stop under a street lamp. Something stiff scratches my fingers inside the left pocket.",
        cz: "Boty mě dřou na patách, tak zastavím pod pouliční lampou. V levé kapse mě do prstů škrábne něco tvrdého.",
        voice: "Something stiff scratches my fingers inside the pocket.",
        choices: [
          {
            tag: "ticket",
            en: "I pull out a crumpled train ticket to the North.",
            cz: "Vytáhnu zmačkanou jízdenku na vlak na Sever.",
            replyEn: "The train leaves at six. I look at the station clock: six zero five. I missed it — or I chose to stay.",
            replyCz: "Vlak odjíždí v šest. Podívám se na nádražní hodiny: šest nula pět. Ujel mi — anebo jsem zůstal schválně."
          },
          {
            tag: "collar",
            en: "I leave it in the pocket and turn up my collar.",
            cz: "Nechám to v kapse a zvednu si límec.",
            replyEn: "The wool smells of rain and pine smoke. I walk away from the station, toward the concrete stairs.",
            replyCz: "Vlna voní deštěm a borovicovým kouřem. Odcházím od nádraží pryč, směrem k betonovým schodům."
          }
        ]
      },
      {
        en: "My boots are dry now, but my heels ache as if I walked all night.",
        cz: "Boty mám teď suché, ale paty mě bolí, jako bych šel celou noc.",
        voice: "My heels ache as if I walked all night."
      }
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
      {
        en: "Small yellow lights blink on a pine tree. Six plates steam with hot soup on a white tablecloth.",
        cz: "Na borovici blikají malá žlutá světýlka. Na bílém ubrusu se kouří ze šesti talířů s horkou polévkou.",
        voice: "Small lights blink on a tree. Six plates steam with hot soup."
      },
      {
        en: "Five people eat in silence. The sixth chair is pulled back, and the soup in front of it is cold. Nobody looks at it — so I step closer.",
        cz: "Pět lidí jí mlčky. Šestá židle je odsunutá a polévka před ní je studená. Nikdo se na ni nedívá — tak přijdu blíž.",
        voice: "Five people eat in silence. The sixth chair is empty.",
        choices: [
          {
            tag: "sit",
            en: "I sit down on the empty chair and pick up the spoon.",
            cz: "Sednu si na prázdnou židli a vezmu lžíci.",
            replyEn: "The moment I touch the spoon, all five heads turn to me at once. They smile — and the soup turns warm.",
            replyCz: "Ve chvíli, kdy se dotknu lžíce, se ke mně najednou otočí všech pět hlav. Usmějí se — a polévka zteplá."
          },
          {
            tag: "ask",
            en: "I ask quietly: Whose chair is this?",
            cz: "Tiše se zeptám: Čí je tahle židle?",
            replyEn: "The tree lights flicker once. An old woman reaches across the table and touches my wrist: Yours. You were gone so long.",
            replyCz: "Světýlka na stromku jednou bliknou. Stará žena sáhne přes stůl a dotkne se mého zápěstí: Tvoje. Byl jsi pryč tak dlouho."
          }
        ]
      },
      {
        en: "I open my eyes. The bulb overhead hums like a tiny string of Christmas lights.",
        cz: "Otevřu oči. Žárovka nad hlavou bzučí jako tenký řetěz vánočních světýlek.",
        voice: "The bulb overhead hums."
      }
    ]
  },
  {
    id: "c6",
    title: "Práce",
    subtitle: "Vzpomínka 6 · Dvakrát přeškrtnuté jméno",
    img: "art/ch/c6.webp",
    mood: "cold",
    words: [["work", "práce"], ["desk", "psací stůl"], ["paper", "papír"], ["clock", "hodiny"], ["tired", "unavený"]],
    steps: [
      {
        en: "Grey fluorescent light. A tall stack of folders sits on my desk. The wall clock ticks loudly: five to midnight.",
        cz: "Šedé světlo zářivky. Na mém stole leží vysoká hromada složek. Nástěnné hodiny hlasitě tikají: za pět minut půlnoc.",
        voice: "A stack of folders sits on my desk. Five to midnight."
      },
      {
        en: "I open the top folder: VAULT 7 — SEVEN SEATS. Six names are printed neatly, but line seven is crossed out twice in thick black ink — and my own pen is still in my fingers.",
        cz: "Otevřu horní složku: VAULT 7 — SEDM MÍST. Šest jmen je úhledně vytištěných, ale sedmý řádek je dvakrát přeškrtnutý tlustým černým inkoustem — a vlastní pero mám pořád v prstech.",
        voice: "Line seven is crossed out twice. And my own pen is in my fingers.",
        choices: [
          {
            tag: "read",
            en: "I hold the paper up to the lamp to read under the ink.",
            cz: "Zvednu papír proti lampě, abych přečetl jméno pod inkoustem.",
            replyEn: "Beneath the black lines sits another name — someone else gave up seat seven so I could live.",
            replyCz: "Pod černými čarami je cizí jméno — někdo jiný se vzdal sedmého místa, abych mohl žít já."
          },
          {
            tag: "close",
            en: "I shut the folder and switch off the green screen.",
            cz: "Zaklapnu složku a vypnu zelenou obrazovku.",
            replyEn: "The office goes silent. Outside the glass, orange ash drifts slowly past the fourth floor.",
            replyCz: "V kanceláři zavládne ticho. Za sklem čtvrtého patra pomalu sněží oranžový popel."
          }
        ]
      },
      {
        en: "I sit up fast. There is dark ink smudged along the side of my right thumb — wait, no. Just ash.",
        cz: "Prudce se posadím. Na boku pravého palce mám šmouhu černého inkoustu — ne, počkat. Jen popel.",
        voice: "Just ash."
      }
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
      {
        en: "A siren screams over the rooftops. Rain pours down wet concrete stairs as people push underground.",
        cz: "Nad střechami kvílí siréna. Po mokrých betonových schodech teče déšť a lidé se tlačí do podzemí.",
        voice: "A siren screams. People run down wet concrete stairs."
      },
      {
        en: "I stop halfway down to look back at the red sky — but a young woman in a white coat grabs my sleeve. Anna! Her hands are shaking, yet her voice is calm: English is your key, Seven. Do not lose it.",
        cz: "V půlce schodů se zastavím a ohlédnu k rudé obloze — ale mladá žena v bílém plášti mě chytí za rukáv. Anna! Ruce se jí třesou, ale hlas má klidný: Angličtina je tvůj klíč, Sedmičko. Neztrať ho.",
        voice: "Anna grabs my sleeve. English is your key, Seven. Do not lose it.",
        choices: [
          {
            tag: "why",
            en: "I shout over the siren: Why are you helping me?",
            cz: "Překřičím sirénu: Proč pomáháš zrovna mně?",
            replyEn: "She pulls the steel hatch shut. Because you did not leave the old woman on the stairs.",
            replyCz: "Přibouchne ocelový poklop. Protože jsi na schodech nenechal tu starou paní."
          },
          {
            tag: "promise",
            en: "I nod and hold her hand: I will remember.",
            cz: "Kývnu a stisknu jí ruku: Budu si pamatovat.",
            replyEn: "She takes yellow chalk and writes a big 7 on the wall. The siren cuts off as the lock clicks.",
            replyCz: "Vezme žlutou křídu a napíše na zeď velkou sedmičku. Zámek cvakne a siréna rázem utichne."
          }
        ]
      },
      {
        en: "The glued page in my diary lies open now. I still hear the click of that steel lock.",
        cz: "Slepená stránka v mém deníku je teď otevřená. Pořád slyším cvaknutí toho ocelového zámku.",
        voice: "I still hear the click of that steel lock."
      }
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
      {
        en: "No floor, no ceiling — only black water up to my knees. Far ahead blinks one red light, like the tower in the storm.",
        cz: "Žádná podlaha, žádný strop — jen černá voda po kolena. Daleko vepředu bliká jedno červené světlo, jako věž v bouřce.",
        voice: "Black water up to my knees. One red light blinks far ahead."
      },
      {
        en: "The machine's voice echoes out of the dark: Patient Seven. Fifty years are gone. Everybody you knew is dust. Why do you keep walking?",
        cz: "Ze tmy se ozve hlas stroje: Paciente Sedm. Padesát let je pryč. Všichni, které jsi znal, jsou prach. Proč pořád jdeš dál?",
        voice: "Fifty years are gone. Why do you keep walking?",
        choices: [
          {
            tag: "truth",
            en: "I step forward into the water: Because Anna waited for me.",
            cz: "Vykročím vodou kupředu: Protože Anna na mě čekala.",
            replyEn: "The red light turns warm yellow. Under my boots, solid concrete appears.",
            replyCz: "Červené světlo se změní v teplé žluté. Pod botami se objeví pevný beton."
          },
          {
            tag: "people",
            en: "I shout back: Because people in Vault 7 are alive right now!",
            cz: "Zakřičím zpátky: Protože lidé ve Vaultu 7 jsou právě teď naživu!",
            replyEn: "The black glass cracks from top to bottom. Cold fresh air rushes in — smelling of rain and pine.",
            replyCz: "Černé sklo praskne odshora dolů. Dovnitř se nahrne studený čerstvý vzduch — voní deštěm a borovicemi."
          }
        ]
      },
      {
        en: "My heart beats fast. I touch the cold floor beside me, take one deep breath, and stand up.",
        cz: "Srdce mi rychle buší. Dotknu se studené podlahy vedle sebe, jednou se zhluboka nadechnu a vstanu.",
        voice: "I take one deep breath, and stand up."
      }
    ]
  }
];
