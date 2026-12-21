/* Příběh: hlášení v počítači trezoru (Anna, Vault 7, Projekt Nový život) a texty na čtení do Prověrky A1.
   need: words = kolik slov znát, visit = obrazovka, kde jsem už byl, flag = událost (world.flags). */
window.LOGS = [
  { id: "boot", date: "SYSTÉM", title: "Start", need: {},
    text: ["VAULT 7. PROJECT NEW LIFE.", "Patient seven: awake.", "Year: two thousand fifty one.", "Other patients: zero.", "Power: low. Radio tower: on."],
    cz: "VAULT 7. PROJEKT NOVÝ ŽIVOT. Pacient sedm: vzhůru. Rok: 2051. Další pacienti: nula. Energie: nízká. Rádiová věž: zapnutá." },
  { id: "l2029", date: "2029", title: "Anna", need: { words: 120 },
    text: ["Hello. My name is Anna.", "I am a doctor in Vault 7.", "You are patient seven.", "You are sleeping, and I check your heart every day.", "It is strong. Good."],
    cz: "Ahoj. Jmenuju se Anna. Jsem lékařka ve Vaultu 7. Ty jsi pacient sedm. Spíš a já ti každý den kontroluju srdce. Je silné. Dobře." },
  { id: "l2000", date: "2000", title: "Nový život", need: { words: 180 },
    text: ["This is your file from the year two thousand.", "Name: unknown. Age: thirty.", "Project New Life: you sleep now, and you wake up in a better world.", "You signed the paper. You wanted a new life.", "Why? The file does not say."],
    cz: "Tohle je tvoje složka z roku 2000. Jméno: neznámé. Věk: třicet. Projekt Nový život: teď usneš a probudíš se v lepším světě. Podepsal jsi to. Chtěl jsi nový život. Proč? Ve složce to není." },
  { id: "l2031", date: "2031", title: "Tma", need: { visit: "out6", words: 250 },
    text: ["Today the city is dark.", "No power, no phone, no internet.", "People are afraid. There is no food in the shops.", "We close the big door. We are safe in the vault."],
    cz: "Dnes je město temné. Žádná elektřina, telefon ani internet. Lidé se bojí. V obchodech není jídlo. Zavíráme velké dveře. V trezoru jsme v bezpečí." },
  { id: "l2032", date: "2032", title: "Probouzení", need: { words: 320 },
    text: ["We wake the patients. Two hundred people!", "They are weak, but they are alive.", "But your bed is broken.", "I cannot wake you. If I try, you will die.", "I am so sorry."],
    cz: "Budíme pacienty. Dvě stě lidí! Jsou slabí, ale žijí. Jenže tvoje lůžko je rozbité. Nemůžu tě probudit. Kdybych to zkusila, zemřel bys. Moc mě to mrzí." },
  { id: "l2033", date: "2033", title: "Sever", need: { flag: "met_lena", words: 380, hint: "promluvit s doktorkou v nemocnici" },
    text: ["The people go north. There is clean water and food in the north.", "They call the place North.", "Lena wants to stay in the city hospital.", "I stay here, with you.", "Somebody must stay."],
    cz: "Lidé odcházejí na sever. Na severu je čistá voda a jídlo. Tomu místu říkají Sever. Lena chce zůstat v městské nemocnici. Já zůstávám tady, s tebou. Někdo musí zůstat." },
  { id: "l2040", date: "2040", title: "Večery", need: { words: 450 },
    text: ["I am fifty now. My hair is gray.", "I talk to you every evening.", "I tell you about the weather, about the birds, about my mother.", "You never answer. That is OK.", "I think you can hear me."],
    cz: "Je mi padesát. Mám šedivé vlasy. Každý večer s tebou mluvím. Vyprávím ti o počasí, o ptácích, o mámě. Nikdy neodpovíš. To nevadí. Myslím, že mě slyšíš." },
  { id: "l2044", date: "2044", title: "Nájezdníci", need: { flag: "captain_dead", words: 500, hint: "porazit Kapitána na nádraží" },
    text: ["Bad men come to the city. Their boss has a red hat.", "They take food, water, everything.", "I close the vault. The code is seven, three, zero, five.", "I put the code on the radio. You will hear it.", "Only you can open the door."],
    cz: "Do města přicházejí zlí lidé. Jejich šéf má červený klobouk. Berou jídlo, vodu, všechno. Zavírám trezor. Kód je sedm, tři, nula, pět. Dám ten kód do rádia. Uslyšíš ho. Jen ty můžeš otevřít dveře." },
  { id: "l2045", date: "2045", title: "Věž", need: { words: 600 },
    text: ["I am very tired now.", "I build a radio on the old tower. The red light is for you.", "When you wake up, go to the tower.", "Call North. Say your name. They will come for you.", "The key to the tower is with an old friend at the junk yard."],
    cz: "Jsem teď hodně unavená. Stavím rádio na staré věži. To červené světlo je pro tebe. Až se probudíš, jdi k věži. Zavolej Sever. Řekni své jméno. Přijdou si pro tebe. Klíč od věže má starý přítel na sběrném dvoře." },
  { id: "l2046", date: "2046", title: "Poslední zpráva", need: { words: 750 },
    text: ["This is my last message.", "Your bed will wake you when there is power again.", "You will not remember me. That is OK.", "Learn the words. Walk. Live.", "A new life. Goodbye. Anna."],
    cz: "Tohle je moje poslední zpráva. Lůžko tě probudí, až bude zase elektřina. Nebudeš si mě pamatovat. To nevadí. Uč se slova. Choď. Žij. Nový život. Sbohem. Anna." },
  { id: "north", date: "2051", title: "Sever odpovídá", need: { flag: "a1done", hint: "projít Prověrkou A1 na rádiové věži" },
    text: ["NORTH: Message received.", "Hello, Seven. We hear you.", "Anna is not here, but her name is on our wall.", "Stay safe. The road to Sector A2 is open.", "We will meet you there."],
    cz: "SEVER: Zpráva přijata. Ahoj, Sedmičko. Slyšíme tě. Anna tu není, ale její jméno je na naší zdi. Buď v bezpečí. Cesta do sektoru A2 je otevřená. Setkáme se tam." }
];

/* Čtení do Prověrky A1: krátký text, otázka, správná odpověď, špatné odpovědi. */
window.READING = [
  { text: "Tom is ten. He lives on a farm with his uncle. He has a cat. Her name is Mia.", q: "Who does Tom live with?", a: "His uncle.", wrong: ["His mother.", "His sister."] },
  { text: "The shop opens at nine o'clock and closes at five. On Sunday it is closed.", q: "When is the shop closed?", a: "On Sunday.", wrong: ["At nine.", "On Monday."] },
  { text: "Anna is a doctor. Every evening she talks to patient seven. He never answers.", q: "What does Anna do every evening?", a: "She talks to patient seven.", wrong: ["She sleeps.", "She goes north."] },
  { text: "There are three rooms. The kitchen is next to the workshop. The bedroom is upstairs.", q: "Where is the kitchen?", a: "Next to the workshop.", wrong: ["Upstairs.", "Behind the bedroom."] },
  { text: "Yesterday it was cold. I wore a warm coat and went to the market. I bought bread and two apples.", q: "What did he buy?", a: "Bread and two apples.", wrong: ["A warm coat.", "Two breads and an apple."] },
  { text: "Mira sells food and water. Water is cheap, but meat is expensive. She doesn't sell guns.", q: "What does Mira not sell?", a: "Guns.", wrong: ["Water.", "Meat."] },
  { text: "The train station is far from the town. The next train is on Friday at six in the morning.", q: "When is the next train?", a: "On Friday at six.", wrong: ["On Monday at six.", "On Friday at nine."] },
  { text: "Lena is a doctor. She works in the old hospital. She is often tired, but she always helps people.", q: "Where does Lena work?", a: "In the old hospital.", wrong: ["On a farm.", "In the vault."] }
];
