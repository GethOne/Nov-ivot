/* Sny a flashbacky při spánku a táboření: odemykají a oživují vzpomínkové kapitoly c2–c8 v Deníku.
   Každý sen má 3 scény, anglický text s klikacími slovíčky, volbu v angličtině a odměnu (slovíčka + XP). */
window.DREAMS = [
  {
    id: "c2",
    title: "Domov",
    subtitle: "Vzpomínka 2 · Rodina a dům",
    img: "art/ch/c2.webp",
    mood: "warm",
    words: [["home", "domov"], ["family", "rodina"], ["kitchen", "kuchyně"], ["fridge", "lednice"], ["window", "okno"]],
    steps: [
      {
        en: "A small kitchen. Morning light comes through the window. A photo hangs on the fridge.",
        cz: "Malá kuchyně. Ranní světlo prochází oknem. Na lednici visí fotka.",
        voice: "A small kitchen. Morning light comes through the window. A photo hangs on the fridge."
      },
      {
        en: "Two people smile in the photo. My family. Someone calls my name from the next room.",
        cz: "Dva lidé se na fotce usmívají. Moje rodina. Někdo na mě volá z vedlejší místnosti.",
        voice: "Two people smile in the photo. My family.",
        choices: [
          {
            en: "I open the door and answer.",
            cz: "Otevřu dveře a odpovím.",
            replyEn: "The room is empty, only warm tea stands on the table. I remember the smell of home.",
            replyCz: "Místnost je prázdná, jen na stole stojí teplý čaj. Pamatuju si vůni domova."
          },
          {
            en: "I look closer at the photo.",
            cz: "Podívám se blíž na fotku.",
            replyEn: "The faces blur like rain on glass. On the back someone wrote: Come home safe.",
            replyCz: "Tváře se rozmazávají jako déšť na skle. Na zadní straně někdo napsal: Vrať se domů v bezpečí."
          }
        ]
      },
      {
        en: "I wake up. The smell of coffee is gone, but the word home stays with me.",
        cz: "Probudím se. Vůně kávy je pryč, ale slovo domov ve mně zůstává.",
        voice: "The word home stays with me."
      }
    ]
  },
  {
    id: "c3",
    title: "Narozeniny",
    subtitle: "Vzpomínka 3 · Oslava a věk",
    img: "art/ch/c3.webp",
    mood: "amber",
    words: [["birthday", "narozeniny"], ["cake", "dort"], ["candle", "svíčka"], ["wish", "přání"], ["age", "věk"]],
    steps: [
      {
        en: "Dark room, warm yellow candles on a cake. People sing a birthday song.",
        cz: "Tmavý pokoj, teplé žluté svíčky na dortu. Lidé zpívají narozeninovou píseň.",
        voice: "Warm yellow candles on a cake. People sing a birthday song."
      },
      {
        en: "I try to count the candles to know my age. The smoke rises and blurs the numbers.",
        cz: "Snažím se spočítat svíčky, abych zjistil svůj věk. Kouř stoupá a rozmazává čísla.",
        voice: "Make a wish.",
        choices: [
          {
            en: "I blow out the candles and make a wish.",
            cz: "Sfouknu svíčky a něco si přeju.",
            replyEn: "Everyone claps in the dark. For one second I feel safe and young.",
            replyCz: "Všichni ve tmě tleskají. Na jedinou vteřinu se cítím v bezpečí a mladý."
          },
          {
            en: "I ask: How old am I?",
            cz: "Zeptám se: Kolik mi je?",
            replyEn: "A woman laughs gently: Old enough to remember, young enough to start again.",
            replyCz: "Žena se tiše zasměje: Dost starý na to pamatovat si, dost mladý na nový začátek."
          }
        ]
      },
      {
        en: "The smoke turns into grey mist outside. Morning is here.",
        cz: "Kouř se mění v šedou mlhu venku. Je ráno.",
        voice: "Morning is here."
      }
    ]
  },
  {
    id: "c4",
    title: "Oblečení",
    subtitle: "Vzpomínka 4 · Kabát a zima",
    img: "art/ch/c4.webp",
    mood: "cold",
    words: [["coat", "kabát"], ["boots", "boty"], ["winter", "zima"], ["pocket", "kapsa"], ["heavy", "těžký"]],
    steps: [
      {
        en: "Snow falls outside a quiet shop. I put on a heavy brown coat and old boots.",
        cz: "Před tichým obchodem padá sníh. Oblékám si těžký hnědý kabát a staré boty.",
        voice: "Snow falls outside. I put on a heavy coat and old boots."
      },
      {
        en: "The boots are two sizes too big, but they keep out the cold winter wind.",
        cz: "Boty jsou o dvě čísla větší, ale nepustí studený zimní vítr.",
        voice: "Winter is coming.",
        choices: [
          {
            en: "I check the coat pocket.",
            cz: "Prohledám kapsu kabátu.",
            replyEn: "Inside the pocket is a crumpled train ticket to the North. No date on it.",
            replyCz: "Uvnitř kapsy je zmačkaná jízdenka na vlak na Sever. Bez data."
          },
          {
            en: "I pull the collar up against the wind.",
            cz: "Zvednu si límec proti větru.",
            replyEn: "The wool smells of rain and pine trees. Whatever happened, I was ready to walk far.",
            replyCz: "Vlna voní deštěm a borovicemi. Ať se stalo cokoli, byl jsem připravený jít daleko."
          }
        ]
      },
      {
        en: "My hands are cold, then warm again. Time to move.",
        cz: "Ruce mám studené, pak se zase zahřejí. Je čas vyrazit.",
        voice: "Time to move."
      }
    ]
  },
  {
    id: "c5",
    title: "Vánoce",
    subtitle: "Vzpomínka 5 · Světýlka a prázdná židle",
    img: "art/ch/c5.webp",
    mood: "warm",
    words: [["winter", "zima"], ["table", "stůl"], ["chair", "židle"], ["empty", "prázdný"], ["quiet", "tichý"]],
    steps: [
      {
        en: "Small lights glow on a pine tree. The table is full of food, plates and warm soup.",
        cz: "Na borovici září malá světýlka. Stůl je plný jídla, talířů a teplé polévky.",
        voice: "Small lights glow on a tree. The table is full of food."
      },
      {
        en: "One chair at the table is empty. Nobody talks about it, but everyone looks at it.",
        cz: "Jedna židle u stolu je prázdná. Nikdo o ní nemluví, ale všichni se na ni dívají.",
        voice: "One chair is empty.",
        choices: [
          {
            en: "I sit down on the empty chair.",
            cz: "Sednu si na prázdnou židli.",
            replyEn: "The wood is still warm. Someone puts a plate in front of me without a word.",
            replyCz: "Dřevo je ještě teplé. Někdo přede mě beze slova položí talíř."
          },
          {
            en: "I ask who is missing.",
            cz: "Zeptám se, kdo chybí.",
            replyEn: "The lights flicker once. A quiet voice whispers: You were gone for a long time.",
            replyCz: "Světýlka jednou bliknou. Tichý hlas zašeptá: Byl jsi pryč moc dlouho."
          }
        ]
      },
      {
        en: "I open my eyes. Even in the wasteland, small lights matter.",
        cz: "Otevřu oči. I v pustině na malých světlech záleží.",
        voice: "Small lights matter."
      }
    ]
  },
  {
    id: "c6",
    title: "Práce",
    subtitle: "Vzpomínka 6 · Stůl a únava",
    img: "art/ch/c6.webp",
    mood: "cold",
    words: [["work", "práce"], ["desk", "psací stůl"], ["paper", "papír"], ["clock", "hodiny"], ["tired", "unavený"]],
    steps: [
      {
        en: "A grey office. A stack of paper on my desk. The wall clock moves very slowly.",
        cz: "Šedá kancelář. Hromada papírů na mém stole. Nástěnné hodiny jdou strašně pomalu.",
        voice: "A stack of paper on my desk. The clock moves slowly."
      },
      {
        en: "A green screen flashes: SECTOR A1 — EVACUATION. My eyes are heavy and tired.",
        cz: "Zelená obrazovka bliká: SEKTOR A1 — EVAKUACE. Oči mám těžké a unavené.",
        voice: "I am very tired.",
        choices: [
          {
            en: "I read the paper on the desk.",
            cz: "Přečtu si papír na stole.",
            replyEn: "It is a list of seven names for Vault 7. My name is at the bottom, crossed out twice.",
            replyCz: "Je to seznam sedmi jmen pro Vault 7. Moje jméno je dole, dvakrát přeškrtnuté."
          },
          {
            en: "I turn off the computer and stand up.",
            cz: "Vypnu počítač a vstanu.",
            replyEn: "The humming stops. Outside the window, the sky is already orange with ash.",
            replyCz: "Bzučení ustane. Za oknem už je obloha oranžová od popela."
          }
        ]
      },
      {
        en: "A new morning breaks. At least out here, my time is my own.",
        cz: "Začíná nové ráno. Tady venku aspoň můj čas patří mně.",
        voice: "My time is my own."
      }
    ]
  },
  {
    id: "c7",
    title: "Vzpomínka",
    subtitle: "Vzpomínka 7 · Slepená stránka",
    img: "art/ch/c7.webp",
    mood: "amber",
    words: [["memory", "vzpomínka"], ["voice", "hlas"], ["siren", "siréna"], ["underground", "podzemí"], ["stay", "zůstat"]],
    steps: [
      {
        en: "A siren wails over the city. People run down wet concrete stairs into the underground.",
        cz: "Nad městem kvílí siréna. Lidé běží po mokrých betonových schodech do podzemí.",
        voice: "A siren wails. People run underground."
      },
      {
        en: "Doctor Anna holds my shoulder. Her voice is calm: Stay awake, Seven. Don't forget English. It is your key.",
        cz: "Doktorka Anna mě drží za rameno. Její hlas je klidný: Zůstaň vzhůru, Sedmičko. Nezapomeň angličtinu. Je to tvůj klíč.",
        voice: "Stay awake, Seven. English is your key.",
        choices: [
          {
            en: "I ask: Why only me?",
            cz: "Zeptám se: Proč jen já?",
            replyEn: "Anna closes the heavy hatch above us. Because someone has to reach the radio tower.",
            replyCz: "Anna nad námi zavře těžký poklop. Protože někdo musí dojít k rádiové věži."
          },
          {
            en: "I promise: I will remember.",
            cz: "Slíbím: Budu si pamatovat.",
            replyEn: "She writes a number on the concrete wall — 7 — and turns on a single yellow bulb.",
            replyCz: "Napíše na betonovou zeď číslo — 7 — a rozsvítí jedinou žlutou žárovku."
          }
        ]
      },
      {
        en: "The glued page in my diary finally opens. Now I remember her voice.",
        cz: "Slepená stránka v mém deníku se konečně otevřela. Teď už si její hlas pamatuju.",
        voice: "Now I remember her voice."
      }
    ]
  },
  {
    id: "c8",
    title: "Noční můra",
    subtitle: "Vzpomínka 8 · Hlas ve tmě",
    img: "art/ch/c8.webp",
    mood: "dark",
    words: [["nightmare", "noční můra"], ["darkness", "temnota"], ["fear", "strach"], ["alive", "naživu"], ["truth", "pravda"]],
    steps: [
      {
        en: "Darkness without a floor. A red light blinks far away, like the eye of a machine.",
        cz: "Temnota bez dna. V dálce bliká červené světlo, jako oko stroje.",
        voice: "Darkness without a floor. A red light blinks."
      },
      {
        en: "A voice in the dark knows my number: Patient Seven. You slept for fifty years. Why do you still fight?",
        cz: "Hlas ve tmě zná moje číslo: Paciente Sedm. Spal jsi padesát let. Proč ještě bojuješ?",
        voice: "Patient Seven. Why do you still fight?",
        choices: [
          {
            en: "Because I am alive. I want the truth.",
            cz: "Protože jsem naživu. Chci znát pravdu.",
            replyEn: "The darkness cracks like old glass. Warm daylight floods through the breach.",
            replyCz: "Temnota praskne jako staré sklo. Trhlinou dovnitř proudí teplé denní světlo."
          },
          {
            en: "Because people in the vault need me.",
            cz: "Protože mě lidé v trezoru potřebují.",
            replyEn: "The red light fades. Fear shrinks to the size of a spark, and goes out.",
            replyCz: "Červené světlo pohasne. Strach se smrskne na jedinou jiskru a zhasne."
          }
        ]
      },
      {
        en: "I breathe in deeply. No more running from the dark. I am awake.",
        cz: "Zhluboka se nadechnu. Už žádný útěk před tmou. Jsem vzhůru.",
        voice: "I am awake."
      }
    ]
  }
];
