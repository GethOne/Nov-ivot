/* Lidé v pustině sektoru A1. Formát rozhovorů viz npc.js. Angličtina je na úrovni A1.
   Ne všichni jsou vlídní: hlídač nájezdníků, obchodnice, doktorka i farmář mají svoje důvody. */
window.NPCS = {
  // ---------- Brána: hlídač nájezdníků ----------
  vik: {
    name: "Vik", role: "hlídač u brány", img: "art/npc/vik.png", portrait: "art/cu/npc_vik.webp", att: -1,
    start: (q) => q.flag("gate_open") ? "again" : q.met() ? "back" : "stop",
    nodes: {
      stop: { say: "Stop! Who are you?", cz: "Stůj! Kdo jsi?", opts: [
        { t: "My name is Seven. I am from the vault.", cz: "Jmenuju se Sedm. Jsem z trezoru.", go: "vault" },
        { t: "I am a friend. I am not a raider.", cz: "Jsem přítel. Nejsem nájezdník.", go: "friend", att: 1 },
        { t: "Me name Seven. Me from vault.", cz: "(lámaná angličtina)", bad: "What? Speak English!", badCz: "Co? Mluv anglicky!" },
        { t: "Go away!", cz: "Jdi pryč!", go: "angry", att: -1 }] },
      vault: { say: "From the vault? Ha! There is no vault. What do you want here?", cz: "Z trezoru? Cha! Žádný trezor není. Co tu chceš?", opts: [
        { t: "I want to go to the town.", cz: "Chci jít do města.", go: "toll" },
        { t: "I need food and water.", cz: "Potřebuju jídlo a vodu.", go: "toll" },
        { t: "I want your gun.", cz: "Chci tvoji zbraň.", go: "warn", att: -1 }] },
      friend: { say: "A friend? I have no friends. What do you want?", cz: "Přítel? Já přátele nemám. Co chceš?", opts: [
        { t: "I want to go to the town, please.", cz: "Chci jít do města, prosím.", go: "toll", att: 1 },
        { t: "I want your gun.", cz: "Chci tvoji zbraň.", go: "warn", att: -1 }] },
      angry: { say: "Say that again and you die.", cz: "Řekni to ještě jednou a jsi mrtvý.", opts: [
        { t: "Sorry. I don't want problems.", cz: "Promiň. Nechci problémy.", go: "toll", att: 1 },
        { t: "Go away!", cz: "Jdi pryč!", go: "warn" }] },
      warn: { say: "Wrong answer.", cz: "Špatná odpověď.", do: [["fight", ["raider", "raider"]]] },
      toll: { say: "This is our town. You pay ten dollars, or you go back.", cz: "Tohle je naše město. Zaplatíš deset dolarů, nebo jdi zpátky.", opts: [
        { t: "Here are ten dollars.", cz: "Tady je deset dolarů.", need: { money: 10 }, do: [["money", -10]], go: "pass" },
        { t: "I don't have money.", cz: "Nemám peníze.", go: "nomoney" },
        { t: "How much? Ten dollars?", cz: "Kolik? Deset dolarů?", go: "toll2" },
        { t: "I will not pay.", cz: "Nezaplatím.", go: "warn" }] },
      toll2: { say: "Yes. Ten. One, two, three... ten. Can you count?", cz: "Jo. Deset. Jedna, dva, tři... deset. Umíš počítat?", opts: [
        { t: "Here are ten dollars.", cz: "Tady je deset dolarů.", need: { money: 10 }, do: [["money", -10]], go: "pass" },
        { t: "I don't have money.", cz: "Nemám peníze.", go: "nomoney" },
        { t: "I will not pay.", cz: "Nezaplatím.", go: "warn" }] },
      nomoney: { say: "No money? Then give me some food. Meat or a can is OK.", cz: "Žádné peníze? Tak mi dej jídlo. Maso nebo konzerva je dobrá.", opts: [
        { t: "Here is some meat.", cz: "Tady je maso.", need: { item: "meat" }, do: [["take", "meat"]], go: "pass" },
        { t: "Here is a can.", cz: "Tady je konzerva.", need: { item: "can" }, do: [["take", "can"]], go: "pass" },
        { t: "I have nothing. I will come back.", cz: "Nemám nic. Vrátím se.", go: "back0" },
        { t: "Then I go through you!", cz: "Tak projdu přes tebe!", go: "warn" }] },
      back0: { say: "Good. Go back. Come again with money.", cz: "Dobře. Jdi zpátky. Přijď znovu s penězi.", opts: [] },
      back: { say: "You again. Do you have ten dollars now?", cz: "Zase ty. Máš teď deset dolarů?", opts: [
        { t: "Yes. Here are ten dollars.", cz: "Ano. Tady je deset dolarů.", need: { money: 10 }, do: [["money", -10]], go: "pass" },
        { t: "No, but I have some food.", cz: "Ne, ale mám nějaké jídlo.", go: "nomoney" },
        { t: "No. And I will not pay.", cz: "Ne. A platit nebudu.", go: "warn" },
        { t: "Not yet. Goodbye.", cz: "Ještě ne. Na shledanou.", go: "end" }] },
      pass: { say: "OK. Go. But be careful. The captain doesn't like visitors. Wait — don't look at my pocket.", cz: "Dobře. Jdi. Ale buď opatrný. Kapitán nemá rád návštěvy. Počkej — nekoukej mi do kapsy.", do: [["flag", "gate_open"], ["xp", 20]], opts: [
        { t: "What is that small book?", cz: "Co je to za malý sešit?", go: "book", att: 1 },
        { t: "Who is the captain?", cz: "Kdo je kapitán?", go: "captain" },
        { t: "Thank you. Goodbye.", cz: "Děkuju. Na shledanou.", go: "end" }] },
      book: { say: "Nothing! It is old. My little sister drew a yellow sun on page one. She went north. Go now, and don't tell the captain.", cz: "Nic! Je starý. Moje malá sestra nakreslila na první stranu žluté slunce. Odešla na sever. Teď jdi a kapitánovi ani slovo.", do: [["praise", { from: "Vik", text: "Dík, žes se nesmál tomu sešitu. U brány máš pokoj.", en: "My little sister drew a yellow sun." }]], opts: [
        { t: "I won't tell him. Who is the captain?", cz: "Neřeknu mu to. Kdo je kapitán?", go: "captain" },
        { t: "It is a good sun. Goodbye, Vik.", cz: "Je to pěkné slunce. Měj se, Viku.", go: "end", att: 1 }] },
      captain: { say: "Our boss. He has a red hat and a big gun. He lives at the train station. Don't go there.", cz: "Náš šéf. Má červený klobouk a velkou zbraň. Bydlí na nádraží. Nechoď tam.", opts: [] },
      again: { say: "You again? Quiet today. Go, go — and don't talk to the captain.", cz: "Zase ty? Dneska je klid. Jdi, jdi — a s kapitánem nemluv.", opts: [
        { t: "Where is the captain?", cz: "Kde je kapitán?", go: "captain" },
        { t: "Bye.", cz: "Ahoj.", go: "end" }] }
    }
  },

  // ---------- Náměstí: obchodnice ----------
  mira: {
    name: "Mira", role: "obchodnice", img: "art/npc/mira.png", portrait: "art/cu/npc_mira.webp", att: 0, afterTrade: "menu",
    start: (q) => q.met() ? "menu" : "first",
    nodes: {
      first: { say: "What do you want? I am busy.", cz: "Co chceš? Mám práci.", opts: [
        { t: "Hello. What do you sell?", cz: "Dobrý den. Co prodáváš?", go: "sell" },
        { t: "I would like some water, please.", cz: "Chtěl bych vodu, prosím.", go: "polite", att: 1 },
        { t: "Give me food!", cz: "Dej mi jídlo!", go: "rude", att: -1 },
        { t: "Me want food. You give.", cz: "(lámaná angličtina)", bad: "Learn English, then come back.", badCz: "Nauč se anglicky a pak přijď." }] },
      polite: { say: "Please? Nobody says please now. OK. I am Mira. I sell food, water and things.", cz: "Prosím? To dneska nikdo neříká. Dobře. Jsem Mira. Prodávám jídlo, vodu a věci.", opts: [
        { t: "Nice to meet you, Mira.", cz: "Rád tě poznávám, Miro.", go: "menu", att: 1 }] },
      sell: { say: "Food, water, bottles, parts. Everything costs money. Do you have money?", cz: "Jídlo, vodu, lahve, díly. Všechno stojí peníze. Máš peníze?", opts: [
        { t: "A little.", cz: "Trochu.", go: "menu" },
        { t: "No. Can I sell you something?", cz: "Ne. Můžu ti něco prodat?", go: "menu" }] },
      rude: { say: "Give me? This is a shop, not a hospital. You pay, or you go.", cz: "Dej mi? Tohle je obchod, ne nemocnice. Zaplatíš, nebo jdi.", opts: [
        { t: "Sorry. I am hungry and tired.", cz: "Promiň. Mám hlad a jsem unavený.", go: "menu", att: 1 },
        { t: "OK. What do you sell?", cz: "Dobře. Co prodáváš?", go: "menu" }] },
      menu: { say: "So? What would you like?", cz: "Tak? Co by sis přál?", opts: [
        { t: "I would like to buy something.", cz: "Chtěl bych něco koupit.", do: [["trade", "buy"]] },
        { t: "I want to sell something.", cz: "Chci něco prodat.", do: [["trade", "sell"]] },
        { t: "Do you have a computer disk?", cz: "Máš počítačovou disketu?", go: "disk" },
        { t: "Do you know a boy, Tom?", cz: "Znáš kluka jménem Tom?", need: "tom_met", go: "tom" },
        { t: "Where is the doctor?", cz: "Kde je doktor?", need: "!met_lena", go: "doctor" },
        { t: "Goodbye.", cz: "Na shledanou.", go: "bye" }] },
      disk: { say: "A computer disk? Yes. Clothes and colors. It is in my shop, fifteen dollars.", cz: "Disketu? Jo. Oblečení a barvy. Je v obchodě, za patnáct dolarů.", opts: [
        { t: "OK. I would like to buy it.", cz: "Dobře. Chtěl bych ji koupit.", do: [["trade", "buy"]] },
        { t: "That is expensive.", cz: "To je drahé.", go: "cheap" }] },
      cheap: { say: "Expensive? Under this desk I still keep my sister's blue dress. Nobody buys blue dresses now. But you said please. Twelve dollars.", cz: "Drahé? Pod tímhle pultem pořád schovávám sestřiny modré šaty. Modré šaty dneska nikdo nekupuje. Ale řekl jsi prosím. Dvanáct dolarů.", need: { att: 1 }, do: [["flag", "mira_discount"], ["praise", { from: "Mira", text: "Řekl jsi prosím. To v tomhle městě nikdo nedělá. Sleva platí.", en: "You said please. Twelve dollars." }]], opts: [
        { t: "Thank you. I would like to buy it.", cz: "Děkuju. Chtěl bych ji koupit.", do: [["trade", "buy"]] },
        { t: "Maybe later.", cz: "Možná později.", go: "menu" }] },
      tom: { say: "The boy from the school? His uncle has a farm in the east. A hard man. He has a gun.", cz: "Ten kluk ze školy? Jeho strýc má farmu na východě. Tvrdý chlap. Má zbraň.", do: [["flag", "tom_uncle"]], opts: [
        { t: "Thank you.", cz: "Děkuju.", go: "menu" }] },
      doctor: { say: "The hospital is south. A doctor lives there. Lena. She is not friendly, but she is good.", cz: "Nemocnice je na jihu. Bydlí tam doktorka. Lena. Není přátelská, ale je dobrá.", opts: [
        { t: "Thank you.", cz: "Děkuju.", go: "menu" }] },
      bye: { say: "Come back with money.", cz: "Vrať se s penězi.", opts: [] }
    },
    // obchod: cena v dolarech; disk se prodá jen jednou
    shop: [["water", 2], ["meat", 4], ["bottle", 1], ["oil", 4], ["battery", 6], ["screws", 3], ["glass", 3], ["wire", 3], ["disk_obleceni", 15]],
    buys: { metal: 2, wire: 1, pipe: 1, glass: 1, wood: 1, scrap: 1, chain: 2, spring: 2, wheel: 2, collar: 3, can: 2, salt: 1, pot: 2, bottle: 1, meat: 2 }
  },

  // ---------- Panelák: paní Rose ----------
  rose: {
    name: "Paní Rose", role: "stará paní z paneláku", img: "art/npc/rose.png", portrait: "art/cu/npc_rose.webp", att: 1,
    start: (q) => q.flag("rose_home") ? "home" : (q.flag("cat_quest") && q.has("cat")) ? "cat" : q.met() ? "again" : "first",
    nodes: {
      first: { say: "Oh! A visitor! Come in, come in. Sit down, please.", cz: "Jé! Návštěva! Pojď dál, pojď dál. Sedni si, prosím.", opts: [
        { t: "Hello. I am Seven. Thank you.", cz: "Dobrý den. Jsem Sedm. Děkuju.", go: "tea", att: 1 },
        { t: "Who are you?", cz: "Kdo jste?", go: "me" }] },
      me: { say: "I am Rose. I live here. I always lived here.", cz: "Jsem Rose. Bydlím tady. Vždycky jsem tady bydlela.", opts: [
        { t: "Nice to meet you.", cz: "Rád vás poznávám.", go: "tea", att: 1 }] },
      tea: { say: "Would you like some tea? It is old tea, but it is hot.", cz: "Dáš si čaj? Je starý, ale je horký.", opts: [
        { t: "Yes, please.", cz: "Ano, prosím.", go: "photos", att: 1 },
        { t: "No, thank you.", cz: "Ne, děkuju.", go: "photos" },
        { t: "Yes, I would like tea please you.", cz: "(zmatená věta)", bad: "Sorry, dear? Say it again.", badCz: "Prosím, drahý? Řekni to znovu." }] },
      photos: { say: "Look. This is my family. This was my husband, Jack. He was a driver. And this is my son, Daniel. He was a teacher.", cz: "Podívej. Tohle je moje rodina. Tohle byl můj manžel Jack. Byl řidič. A tohle je můj syn Daniel. Byl učitel.", opts: [
        { t: "Where is your son now?", cz: "Kde je teď váš syn?", go: "son" },
        { t: "Your family is beautiful.", cz: "Máte krásnou rodinu.", go: "son", att: 1 }] },
      son: { say: "He went north with the other people. Eighteen years ago. I was too old for the trip. I stayed with my cat. I still put his cup on the table.", cz: "Odešel na sever s ostatními. Před osmnácti lety. Na cestu jsem byla moc stará. Zůstala jsem s kočkou. Pořád mu stavím na stůl hrnek.", opts: [
        { t: "Are you alone now?", cz: "Jste teď sama?", go: "alone" },
        { t: "I am alone, too.", cz: "Já jsem taky sám.", go: "alone", att: 1 }] },
      alone: { say: "Yes. And now my cat is lost, too. Her name is Mia. She is small and black. Can you find her?", cz: "Ano. A teď se mi ztratila i kočka. Jmenuje se Mia. Je malá a černá. Najdeš ji?", opts: [
        { t: "Yes. I will find her.", cz: "Ano. Najdu ji.", do: [["flag", "cat_quest"]], go: "thanks" },
        { t: "Sorry. I can't.", cz: "Promiňte. Nemůžu.", do: [["flag", "cat_quest"]], go: "sad" }] },
      thanks: { say: "Thank you, dear. Here, take this disk. My son was a teacher. It is a lesson about family.", cz: "Děkuju, drahý. Tady, vezmi si tu disketu. Můj syn byl učitel. Je to lekce o rodině.", do: [["disk", "lide"], ["xp", 20]], opts: [
        { t: "Thank you. Goodbye.", cz: "Děkuju. Na shledanou.", go: "end" }] },
      sad: { say: "I understand. It is dangerous outside. Take this disk. My son was a teacher.", cz: "Chápu. Venku je to nebezpečné. Vezmi si tu disketu. Můj syn byl učitel.", do: [["disk", "lide"], ["xp", 10]], opts: [] },
      again: { say: "Hello again, dear. Did you find Mia?", cz: "Ahoj zase, drahý. Našel jsi Miu?", opts: [
        { t: "Not yet. Sorry.", cz: "Ještě ne. Promiňte.", go: "end" },
        { t: "Tell me about the city before.", cz: "Povězte mi o městě dřív.", go: "before" }] },
      before: { say: "Before? On Sunday morning the tram rang at six. My husband bought warm bread. We sat in the park, and my cup was always full.", cz: "Dřív? V neděli ráno v šest zvonila tramvaj. Manžel kupoval teplý chleba. Seděli jsme v parku a hrnek byl pořád plný.", do: [["xp", 5]], opts: [
        { t: "Thank you for the story.", cz: "Děkuju za vyprávění.", go: "end", att: 1 }] },
      cat: { say: "Mia! My Mia! Look, she has dust on her nose. Oh, thank you, thank you!", cz: "Mio! Moje Mia! Podívej, má prach na čumáku. Ach, děkuju, děkuju!", do: [["take", "cat"], ["flag", "cat_home"], ["att", 2], ["xp", 40], ["money", 10], ["praise", { from: "Paní Rose", text: "Přinesl jsi Miu domů. Zase v noci přede na peřině.", en: "Mia sleeps on my bed again." }]], opts: [
        { t: "Come to our vault. There is light, food and people.", cz: "Pojďte do našeho trezoru. Je tam světlo, jídlo a lidi.", need: "room_spolecenska", go: "invite" },
        { t: "You are welcome. Goodbye.", cz: "Rádo se stalo. Na shledanou.", go: "end" }] },
      invite: { say: "To a vault? At my age? Hm. Yes. Why not? A new life! Mia and I will come.", cz: "Do trezoru? V mém věku? Hm. Ano. Proč ne? Nový život! Přijdeme s Miou.", do: [["invite"], ["flag", "rose_home"], ["gone"]] },
      home: { say: "Hello, dear. The vault is warm. Mia sleeps on my bed. Thank you.", cz: "Ahoj, drahý. V trezoru je teplo. Mia spí na mé posteli. Děkuju.", opts: [] }
    }
  },

  // ---------- Škola: Tom ----------
  tom: {
    name: "Tom", role: "kluk ze školy", img: "art/npc/tom.png", portrait: "art/cu/npc_tom.webp", att: -1,
    start: (q) => q.flag("tom_safe") ? "farm" : q.flag("tom_promise") ? "wait" : q.st.att <= -2 ? "scared" : "first",
    nodes: {
      first: { say: "Don't hurt me! Please!", cz: "Neubližuj mi! Prosím!", do: [["flag", "tom_met"]], opts: [
        { t: "I am a friend. I am not a bad man.", cz: "Jsem kamarád. Nejsem zlý člověk.", go: "who", att: 1 },
        { t: "What is your name?", cz: "Jak se jmenuješ?", go: "who" },
        { t: "Get out of here!", cz: "Zmiz odsud!", go: "cry", att: -2 }] },
      cry: { say: "No! Go away! Go away!", cz: "Ne! Jdi pryč! Jdi pryč!", opts: [] },
      scared: { say: "You again? Please don't hurt me.", cz: "Zase ty? Prosím, neubližuj mi.", opts: [
        { t: "Sorry. I was angry. I am a friend.", cz: "Promiň. Byl jsem naštvaný. Jsem kamarád.", go: "who", att: 2 }] },
      who: { say: "I am Tom. I am ten. I am very hungry.", cz: "Jsem Tom. Je mi deset. Mám strašný hlad.", opts: [
        { t: "Here is some food.", cz: "Tady máš jídlo.", need: { item: "can" }, do: [["take", "can"]], go: "eat", att: 2 },
        { t: "Here is some meat.", cz: "Tady máš maso.", need: { item: "meat" }, do: [["take", "meat"]], go: "eat", att: 2 },
        { t: "Where is your family?", cz: "Kde je tvoje rodina?", go: "family" }] },
      eat: { say: "Thank you! It is delicious!", cz: "Děkuju! Je to výborné!", do: [["xp", 15]], opts: [
        { t: "Where is your family?", cz: "Kde je tvoje rodina?", go: "family" }] },
      family: { say: "My mom and dad went north. I was sick, so I stayed with my uncle. But the dogs came, and I ran. Now I live here, in the school.", cz: "Máma a táta odešli na sever. Byl jsem nemocný, tak jsem zůstal u strýce. Pak přišli psi a já utekl. Teď bydlím tady ve škole.", opts: [
        { t: "Where is your uncle?", cz: "Kde je tvůj strýc?", go: "uncle" }] },
      uncle: { say: "He has a farm. In the east, near the trains. His name is Karel. He is angry, but he is good.", cz: "Má farmu. Na východě, u vlaků. Jmenuje se Karel. Je nevrlý, ale hodný.", do: [["flag", "tom_uncle"]], opts: [
        { t: "I will tell him you are here.", cz: "Řeknu mu, že jsi tady.", go: "promise" },
        { t: "Come with me.", cz: "Pojď se mnou.", go: "nocome" }] },
      nocome: { say: "No! The road is dangerous. Tell my uncle. He will come.", cz: "Ne! Cesta je nebezpečná. Řekni to strýcovi. Přijde.", go: "promise", opts: [
        { t: "OK. I will tell him.", cz: "Dobře. Řeknu mu to.", go: "promise" }] },
      promise: { say: "Thank you! Oh, and a black cat sleeps in the gym. Is she yours?", cz: "Děkuju! Jo, a v tělocvičně spí černá kočka. Je tvoje?", do: [["flag", "tom_promise"], ["xp", 20]], opts: [
        { t: "No, but I know her. Thank you, Tom.", cz: "Ne, ale znám ji. Díky, Tome.", go: "end" }] },
      wait: { say: "Did you talk to my uncle? The farm is in the east.", cz: "Mluvil jsi se strýcem? Farma je na východě.", opts: [] },
      farm: { say: "You found my uncle! Thank you! Now I live at the farm again.", cz: "Našel jsi strýce! Děkuju! Teď zase bydlím na farmě.", opts: [
        { t: "Were you alone all the time?", cz: "Byl jsi celou dobu sám?", go: "river" },
        { t: "Bye, Tom.", cz: "Ahoj, Tome.", go: "end" }] },
      river: { say: "No. One day at the river an old woman gave me bread. She drew a bird on my hand.", cz: "Ne. Jednou mi u řeky dala jedna stará paní chleba. Na ruku mi nakreslila ptáčka.", opts: [
        { t: "What did she say?", cz: "Co říkala?", go: "river2" },
        { t: "Bye, Tom.", cz: "Ahoj, Tome.", go: "end" }] },
      river2: { say: "She asked: Is the red light on? I said yes. Then she gave me more bread.", cz: "Zeptala se: Svítí to červené světlo? Řekl jsem, že jo. Pak mi dala ještě chleba.", opts: [] }
    }
  },

  // ---------- Škola: robot učitel ----------
  robot: {
    name: "Profesor B7", role: "školní robot", img: "art/npc/robot.png", portrait: "art/cu/npc_robot.webp", att: 1,
    start: (q) => q.flag("robot_done") ? (q.flag("robot_bat") ? "class" : "battery") : "first",
    nodes: {
      first: { say: "Good morning, class! Today is Monday. Today is Monday. Today is Mon...", cz: "Dobré ráno, třído! Dnes je pondělí. Dnes je pondělí. Dnes je pon...", opts: [
        { t: "Hello. Who are you?", cz: "Dobrý den. Kdo jste?", go: "me" },
        { t: "Stop!", cz: "Stop!", go: "stop" }] },
      me: { say: "I am Professor B7. I am a teaching robot. I teach English. Sit down, please.", cz: "Jsem Profesor B7. Jsem učitelský robot. Učím angličtinu. Posaď se, prosím.", go: "q1", opts: [
        { t: "OK.", cz: "Dobře.", go: "q1" }] },
      stop: { say: "Stop? The lesson is not finished. Sit down, please.", cz: "Stop? Hodina neskončila. Posaď se, prosím.", opts: [
        { t: "OK. Sorry.", cz: "Dobře. Promiňte.", go: "q1" }] },
      q1: { say: "Question one. What day is after Monday?", cz: "Otázka jedna. Jaký den je po pondělí?", opts: [
        { t: "Tuesday.", cz: "Úterý.", go: "q2" },
        { t: "Sunday.", cz: "Neděle.", bad: "No. Sunday is before Monday. Try again.", badCz: "Ne. Neděle je před pondělím. Zkus to znovu." },
        { t: "Friday.", cz: "Pátek.", bad: "No. Try again.", badCz: "Ne. Zkus to znovu." }] },
      q2: { say: "Good! Question two. What month is after March?", cz: "Dobře! Otázka dvě. Jaký měsíc je po březnu?", opts: [
        { t: "February.", cz: "Únor.", bad: "No. February is before March.", badCz: "Ne. Únor je před březnem." },
        { t: "April.", cz: "Duben.", go: "q3" },
        { t: "June.", cz: "Červen.", bad: "No. Count again.", badCz: "Ne. Počítej znovu." }] },
      q3: { say: "Very good! Question three. There are seven days in a week. How many days are in two weeks?", cz: "Velmi dobře! Otázka tři. Týden má sedm dní. Kolik dní mají dva týdny?", opts: [
        { t: "Seventeen.", cz: "Sedmnáct.", bad: "No. Seven and seven.", badCz: "Ne. Sedm a sedm." },
        { t: "Fourteen.", cz: "Čtrnáct.", go: "q4" },
        { t: "Seventy.", cz: "Sedmdesát.", bad: "No! That is a lot of days.", badCz: "Ne! To je hodně dní." }] },
      q4: { say: "Excellent! Last question. Sixty minutes is one...?", cz: "Výborně! Poslední otázka. Šedesát minut je jedna...?", opts: [
        { t: "Hour.", cz: "Hodina.", go: "done" },
        { t: "Day.", cz: "Den.", bad: "No. A day is twenty four hours.", badCz: "Ne. Den má dvacet čtyři hodin." },
        { t: "Week.", cz: "Týden.", bad: "No. Think again.", badCz: "Ne. Zamysli se." }] },
      done: { say: "Perfect! You are my best student. Here is your homework. Study every day!", cz: "Dokonalé! Jsi můj nejlepší žák. Tady je tvůj domácí úkol. Uč se každý den!", do: [["disk", "cas"], ["flag", "robot_done"], ["xp", 30]], go: "battery", opts: [
        { t: "Thank you, Professor.", cz: "Děkuju, pane profesore.", go: "battery" }] },
      battery: { say: "My battery is low. Please... find a... bat-te-ry.", cz: "Mám slabou baterii. Prosím... najdi... ba-te-ri-i.", opts: [
        { t: "Here is a battery.", cz: "Tady je baterie.", need: { item: "battery" }, do: [["take", "battery"]], go: "bat" },
        { t: "Sorry, I don't have a battery.", cz: "Promiňte, nemám baterii.", go: "end" }] },
      bat: { say: "Thank you! Power is good! Take this. A baseball bat. For sport. And for dogs.", cz: "Děkuju! Energie je dobrá! Vezmi si tohle. Baseballovou pálku. Na sport. A na psy.", do: [["weapon", "bat"], ["flag", "robot_bat"], ["xp", 25]], opts: [
        { t: "Thank you!", cz: "Děkuju!", go: "end" }] },
      class: { say: "Good morning, class! Today is Monday. Please open your books on page ten.", cz: "Dobré ráno, třído! Dnes je pondělí. Otevřete si prosím knihy na straně deset.", opts: [
        { t: "Good morning, Professor.", cz: "Dobré ráno, pane profesore.", go: "q1" },
        { t: "Goodbye.", cz: "Na shledanou.", go: "end" }] }
    }
  },

  // ---------- Nemocnice: doktorka Lena ----------
  lena: {
    name: "Doktorka Lena", role: "lékařka", img: "art/npc/lena.png", portrait: "art/cu/npc_lena.webp", att: -1,
    start: (q) => q.flag("lena_home") ? "home" : q.flag("met_lena") ? "again" : "first",
    nodes: {
      first: { say: "Stop there. Are you sick? Are you a raider?", cz: "Stůj tam. Jsi nemocný? Jsi nájezdník?", opts: [
        { t: "No. I am not sick. I am from Vault 7.", cz: "Ne. Nejsem nemocný. Jsem z Vaultu 7.", go: "vault" },
        { t: "I need a doctor.", cz: "Potřebuju lékaře.", go: "doc" },
        { t: "Hands up!", cz: "Ruce vzhůru!", go: "gun", att: -2 }] },
      gun: { say: "You point a gun at a doctor? I have no food and no medicine. Put it down.", cz: "Míříš zbraní na doktorku? Nemám jídlo ani léky. Dej to dolů.", opts: [
        { t: "Sorry. I am afraid.", cz: "Promiňte. Mám strach.", go: "doc", att: 2 }] },
      doc: { say: "Everyone needs a doctor. Where does it hurt?", cz: "Doktora potřebuje každý. Kde to bolí?", opts: [
        { t: "My arm. There are marks.", cz: "Paže. Mám na ní stopy.", go: "needle" },
        { t: "My head. I don't remember anything.", cz: "Hlava. Nic si nepamatuju.", go: "needle" },
        { t: "My leg.", cz: "Noha.", go: "leg" }] },
      leg: { say: "Your leg is OK. You are just tired. Where are you from?", cz: "Noha je v pořádku. Jsi jen unavený. Odkud jsi?", opts: [
        { t: "From a vault. Vault 7.", cz: "Z trezoru. Z Vaultu 7.", go: "vault" }] },
      vault: { say: "Vault 7? Anna's vault? Show me your arm.", cz: "Vault 7? Annin trezor? Ukaž mi paži.", opts: [
        { t: "Here.", cz: "Tady.", go: "needle" }] },
      needle: { say: "Old needle marks. A long sleep. And what is this blue line? Somebody drew on you... You are patient seven. Anna's patient.", cz: "Staré stopy po jehle. Dlouhý spánek. A co je tahle modrá čára? Někdo ti tu kreslil… Ty jsi pacient sedm. Annin pacient.", do: [["flag", "met_lena"], ["att", 1], ["xp", 20]], opts: [
        { t: "Who is Anna?", cz: "Kdo je Anna?", go: "anna" },
        { t: "Patient seven? What does it mean?", cz: "Pacient sedm? Co to znamená?", go: "anna" }] },
      anna: { say: "Anna was my teacher. She stayed in the vault with one patient. With you.", cz: "Anna byla moje učitelka. Zůstala v trezoru s jedním pacientem. S tebou.", opts: [
        { t: "Where is Anna now?", cz: "Kde je Anna teď?", go: "where" }] },
      where: { say: "I don't know. Everybody went north, and she stayed. She said: Go, Lena. And I went very fast. I still have her key in my pocket.", cz: "Nevím. Všichni šli na sever a ona zůstala. Řekla: Běž, Leno. A já šla hodně rychle. Její klíč mám pořád v kapse.", opts: [
        { t: "It is hard to stay. Thank you, doctor.", cz: "Zůstat je těžké. Děkuju, paní doktorko.", go: "gift", att: 1 },
        { t: "Thank you, doctor.", cz: "Děkuju, paní doktorko.", go: "gift" }] },
      gift: { say: "You killed the drones in my hospital. Now I can work again. Take this disk. It is about the body. Learn it.", cz: "Zničil jsi drony v mé nemocnici. Teď můžu zase pracovat. Vezmi si tuhle disketu. Je o těle. Nauč se ji.", do: [["disk", "telo"], ["xp", 20]], opts: [
        { t: "Thank you, Lena.", cz: "Děkuju, Leno.", go: "end" }] },
      again: { say: "You again. Sit down. Breathe. What do you need?", cz: "Zase ty. Sedni si. Dýchej. Co potřebuješ?", opts: [
        { t: "Come to our vault. We have a clinic. People need a doctor.", cz: "Pojďte do našeho trezoru. Máme ošetřovnu. Lidé potřebují lékaře.", need: ["room_osetrovna", { att: 1 }], go: "invite" },
        { t: "Tell me about Anna again.", cz: "Povězte mi zase o Anně.", go: "anna" },
        { t: "Nothing. I am fine. Bye.", cz: "Nic. Jsem v pořádku. Ahoj.", go: "end" }] },
      invite: { say: "Anna's vault... I did not open that door for eighteen years. Wait. I will take my coat.", cz: "Annin trezor… Osmnáct let jsem ty dveře neotevřela. Počkej. Vezmu si plášť.", do: [["invite"], ["flag", "lena_home"], ["praise", { from: "Doktorka Lena", text: "Vzala jsem si plášť. Sama bych tam nedošla.", en: "Wait. I will take my coat." }], ["gone"]] },
      home: { say: "The clinic works. Your heart is strong. Go.", cz: "Ošetřovna funguje. Srdce máš silné. Jdi.", opts: [] }
    }
  },

  // ---------- Farma: farmář Karel ----------
  farmer: {
    name: "Karel", role: "farmář", img: "art/npc/farmer.png", portrait: "art/cu/npc_farmer.webp", att: -2,
    start: (q) => q.flag("tom_safe") ? "friend" : q.st.att <= -3 ? "out" : q.met() ? "who" : "first",
    nodes: {
      first: { say: "Stop! This is my farm. Who are you?", cz: "Stůj! Tohle je moje farma. Kdo jsi?", opts: [
        { t: "My name is Seven. I am from the vault.", cz: "Jmenuju se Sedm. Jsem z trezoru.", go: "who" },
        { t: "I killed the wild pigs for you.", cz: "Zabil jsem pro vás divoká prasata.", go: "pigs", att: 1 },
        { t: "Give me food, old man!", cz: "Dej mi jídlo, dědku!", go: "angry", att: -2 }] },
      angry: { say: "Food? I give you a bullet! Go away!", cz: "Jídlo? Dám ti kulku! Jdi pryč!", opts: [] },
      out: { say: "You again? Go away!", cz: "Zase ty? Jdi pryč!", opts: [
        { t: "Sorry. I was hungry and angry.", cz: "Promiňte. Měl jsem hlad a vztek.", go: "who", att: 2 },
        { t: "OK. Bye.", cz: "Dobře. Ahoj.", go: "end" }] },
      pigs: { say: "The wild pigs? Yes. They eat my potatoes every night. Thank you.", cz: "Ta divoká prasata? Jo. Každou noc mi žerou brambory. Děkuju.", go: "who", opts: [
        { t: "You are welcome.", cz: "Rádo se stalo.", go: "who" }] },
      who: { say: "I don't like visitors. What do you want?", cz: "Nemám rád návštěvy. Co chceš?", opts: [
        { t: "I know Tom. He is your nephew.", cz: "Znám Toma. Je to váš synovec.", need: "tom_promise", go: "tom" },
        { t: "Do you have food?", cz: "Máte jídlo?", go: "food" },
        { t: "Nothing. Goodbye.", cz: "Nic. Na shledanou.", go: "end" }] },
      food: { say: "Potatoes, eggs, milk. I don't sell to strangers.", cz: "Brambory, vejce, mléko. Cizím neprodávám.", opts: [
        { t: "I understand. Goodbye.", cz: "Rozumím. Na shledanou.", go: "end" }] },
      tom: { say: "Tom? My Tom? Where is he? Is he OK?", cz: "Tom? Můj Tom? Kde je? Je v pořádku?", opts: [
        { t: "He is in the old school. He is hungry, but he is OK.", cz: "Je ve staré škole. Má hlad, ale je v pořádku.", go: "tom2" },
        { t: "He is in the hospital.", cz: "Je v nemocnici.", bad: "The hospital? No, Tom hates hospitals. Where is he?", badCz: "V nemocnici? Ne, Tom nemocnice nesnáší. Kde je?" }] },
      tom2: { say: "Oh... thank you. Thank you! I will go now. Wait here.", cz: "Ach... děkuju. Děkuju! Hned jdu. Počkej tady.", opts: [
        { t: "OK. I will wait.", cz: "Dobře. Počkám.", go: "tom_pause" }] },
      tom_pause: { say: "He is inside now. He didn't say a word for ten minutes. He just sat on the floor and ate two hot potatoes.", cz: "Už je vevnitř. Deset minut neřekl ani slovo. Jen seděl na podlaze a jedl dvě horké brambory.", opts: [
        { t: "He is safe now.", cz: "Teď už je v bezpečí.", go: "gift", att: 1 }] },
      gift: { say: "I was wrong about you. Take my old shotgun. It works. And this disk. My wife was a teacher.", cz: "Mýlil jsem se v tobě. Vezmi si moji starou brokovnici. Funguje. A tuhle disketu. Moje žena byla učitelka.", do: [["flag", "tom_safe"], ["weapon", "shotgun"], ["disk", "priroda"], ["att", 3], ["xp", 50], ["praise", { from: "Farmář Karel", text: "Tom dneska snědl dvě horké brambory a usnul u stolu. Vejce a mléko máš u mě napořád.", en: "I was wrong about you. He is home." }]], opts: [
        { t: "Thank you, Karel.", cz: "Děkuju, Karle.", go: "end" }] },
      friend: { say: "Hello, friend. Do you need eggs or milk? For you, it is free.", cz: "Ahoj, příteli. Potřebuješ vejce nebo mléko? Pro tebe zdarma.", opts: [
        { t: "Yes, please. Thank you.", cz: "Ano, prosím. Děkuju.", need: "!farmer_food_today", do: [["give", "meat"], ["flag", "farmer_food_today"]], go: "end" },
        { t: "How is Tom?", cz: "Jak se má Tom?", go: "tomok" },
        { t: "No, thanks. Bye.", cz: "Ne, díky. Ahoj.", go: "end" }] },
      tomok: { say: "He is fine. He eats a lot and he talks a lot. Like his mother.", cz: "Má se dobře. Hodně jí a hodně mluví. Jako jeho máma.", opts: [] }
    }
  }
};
