/* Příběh: hlášení v počítači trezoru. Jeden význam: kdo chtěl klid a škrtl své jméno, se na konci ozve.
   Pravidla textů a nastražené stopy (ptáček, dva hrnky, „chci klid“, V…) jsou v DESIGN.md. Pointu neprozrazovat předem. */
window.LOGS = [
  { id: "boot", date: "SYSTÉM", title: "Start", need: {},
    text: ["VAULT 7. PROJECT NEW LIFE.", "Patient seven: awake.", "Year: two thousand fifty one. Other patients: zero.", "Night doctor: no answer for five years.","Red light on the radio tower: on."],
    cz: "VAULT 7. PROJEKT NOVÝ ŽIVOT. Pacient sedm: vzhůru. Rok: dva tisíce padesát jedna. Další pacienti: nula. Noční lékař: pět let neodpovídá. Červené světlo na rádiové věži: svítí." },
  { id: "l2029", date: "2029", title: "Anna", need: { words: 120 },
    text: ["I am sitting by bed seven. It is three in the morning.", "My coffee is cold, but your heart is strong. Beep. Beep.", "My name is Anna. I am the new night doctor.", "You do not know me. But I know how you carry a heavy bag."],
    cz: "Sedím u lůžka sedm. Jsou tři ráno. Káva mi vystydla, ale tvoje srdce bije silně. Píp. Píp. Jmenuju se Anna. Jsem tu nová noční doktorka. Neznáš mě. Ale já vím, jak nosíš těžkou tašku." },
  { id: "l2000", date: "2000", title: "Nový život", need: { words: 180 },
    text: ["I found your old paper under the desk. Age: thirty. Name: two black lines.", "Question: Why do you want to sleep?", "Your answer is only three words: I want quiet.", "So now I talk very quietly. Sorry. I am bad at it."],
    cz: "Našla jsem pod stolem tvůj starý papír. Věk: třicet. Jméno: dvě černé čáry. Otázka: Proč chcete spát? Odpověděl jsi jen třemi slovy: Chci mít klid. Tak teď mluvím hodně potichu. Promiň. Moc mi to nejde." },
  { id: "l2030", date: "2030", title: "Pod čarou", need: { words: 700, dream: "c6", hint: "vidět ve snu seznam s přeškrtnutým řádkem" },
    text: ["Tonight I held the list of beds up to the lamp.", "Under the black ink I read a name: Vera. Bed seven was not for you.", "It was for my grandmother.", "After the stairs she said: He carried my bag, and he is so tired. Give him my quiet place.", "Today my boss asked me to go home. I said no."],
    cz: "Dnes v noci jsem zvedla seznam lůžek proti lampě. Pod černým inkoustem jsem přečetla jméno: Věra. Sedmé lůžko nebylo tvoje. Patřilo mojí babičce. Po těch schodech řekla: Nesl mi tašku a je tak unavený. Dejte mu moje tiché místo. Šéf mi dnes řekl, ať jdu domů. Řekla jsem ne." },
  { id: "l2031", date: "2031", title: "Tma", need: { visit: "out6", words: 250 },
    text: ["I am making tea, two cups, like every night.", "Suddenly the water stops boiling. The lamp goes black.", "No cars. No phones. Only one dog in the dark.", "I do not run to the window. I run to you.", "Your screen is still green. I close the heavy door."],
    cz: "Vařím čaj, dva hrnky, jako každou noc. Najednou voda přestane vřít. Lampa zhasne. Žádná auta. Žádné telefony. Jen jeden pes ve tmě. Neběžím k oknu. Běžím k tobě. Tvoje obrazovka pořád svítí zeleně. Zavírám těžké dveře." },
  { id: "l2032", date: "2032", title: "Probouzení", need: { words: 320 },
    text: ["Good news! Today we open two hundred beds.", "I wash my hair. I put two cups on the table. I practice: Hello, I am Anna.", "Bed one opens. Bed two. Bed three. People cry and laugh.", "I press the green button on bed seven. A red light.", "The machine says: Open it, and his heart stops. So I drink both cups."],
    cz: "Dobrá zpráva! Dnes otevíráme dvě stě lůžek. Umyju si vlasy. Postavím na stůl dva hrnky. Zkouším si to: Ahoj, já jsem Anna. Otevře se lůžko jedna. Dvě. Tři. Lidé pláčou a smějí se. Zmáčknu zelené tlačítko u sedmičky. Červené světlo. Stroj hlásí: Po otevření se jeho srdce zastaví. Tak vypiju oba hrnky." },
  { id: "l2033", date: "2033", title: "Sever", need: { flag: "met_lena", words: 380, hint: "promluvit s doktorkou v nemocnici" },
    text: ["The big door is open. People take coats and bread and walk north.", "Lena, my student, waits on the stairs. Come with us, Anna!", "I want to go. I really want to go. My bag is ready.", "Then I hear you. Beep.", "Go, Lena. I have one patient."],
    cz: "Velké dveře jsou otevřené. Lidé berou kabáty a chleba a jdou na sever. Lena, moje studentka, čeká na schodech. Pojď s námi, Anno! Chci jít. Hrozně moc chci jít. Tašku mám sbalenou. Pak tě uslyším. Píp. Běž, Leno. Mám tu jednoho pacienta." },
  { id: "l2040", date: "2040", title: "Večery", need: { words: 450 },
    text: ["I am fifty today. My knees hurt. I have one dry biscuit and one candle.", "I tell you a great joke about my old boss. You do not laugh.", "Sometimes I hate you a little. You sleep, and I get old.", "Then you say beep. OK. Sorry. Happy birthday to me."],
    cz: "Dnes je mi padesát. Bolí mě kolena. Mám jednu suchou sušenku a jednu svíčku. Povím ti skvělý vtip o svém starém šéfovi. Nesměješ se. Někdy tě trochu nenávidím. Ty spíš a já stárnu. Pak uděláš píp. Dobře. Promiň. Všechno nejlepší mně." },
  { id: "l2044", date: "2044", title: "Nájezdníci", need: { flag: "captain_dead", words: 500, hint: "porazit Kapitána na nádraží" },
    text: ["Boots on the stairs. A man in a red hat hits the hatch.", "He wants water and medicine. Then he asks: Who is down there?", "My hands shake, but my voice does not. Nobody, I say. Only me.", "I lock the hatch. Code: seven, three, zero, five.", "I put the code in the old radio. Only you will need it."],
    cz: "Boty na schodech. Muž v červeném klobouku tluče do poklopu. Chce vodu a léky. Pak se zeptá: Kdo je tam dole? Ruce se mi třesou, ale hlas ne. Nikdo, řeknu. Jen já. Zamknu poklop. Kód: sedm, tři, nula, pět. Nahraju kód do starého rádia. Potřebovat ho budeš jen ty." },
  { id: "l2045", date: "2045", title: "Věž", need: { words: 600 },
    text: ["I climbed the radio tower today. I am fifty five, and I hate ladders.", "I fixed the red lamp, so you can see it from the street.", "I gave the tower key to a big man at the junk yard. He has a dog. He is kind.", "When you wake up, come here and say your name.", "If you do not remember it, choose one."],
    cz: "Dnes jsem vylezla na rádiovou věž. Je mi padesát pět a nesnáším žebříky. Opravila jsem červenou lampu, abys ji viděl z ulice. Klíč od věže jsem dala velkému chlapovi na sběrném dvoře. Má psa. Je hodný. Až se probudíš, přijď sem a řekni svoje jméno. Jestli si ho nepamatuješ, vyber si nějaké." },
  { id: "l2046", date: "2046", title: "Poslední zpráva", need: { words: 750 },
    text: ["The battery is almost dead. The wind on the tower is cold.", "This morning I changed your needle. Next to it I drew a small blue bird.","When you wake up, look at it and breathe.", "Eat warm food. Learn the words. Do not stay alone.", "Wait. There is a voice on the radio. It is not from the north. Who is—"],
    cz: "Baterie je skoro vybitá. Na věži fouká studený vítr. Ráno jsem ti měnila jehlu. Vedle ní jsem nakreslila malého modrého ptáčka. Až se probudíš, dívej se na něj a dýchej. Jez teplé jídlo. Uč se slova. Nezůstávej sám. Počkej. V rádiu je hlas. Není ze severu. Kdo je—" },
  { id: "north", date: "2051", title: "Sever odpovídá", need: { flag: "a1done", hint: "projít Prověrkou A1 na rádiové věži" },
    text: ["NORTH: Signal clear. We hear you, Seven.", "Anna is not here. She never came.", "We painted her name on our gate, in yellow. We waited, too.", "But every spring a woman calls us. She does not say her name.", "She asks only one question: Is Seven awake?", "Her last call was three weeks ago. It came from across the river."],
    czl: ["SEVER: Signál je čistý. Slyšíme tě, Sedmičko.", "Anna tu není. Nikdy nedorazila.", "Žlutou barvou jsme napsali její jméno na naši bránu. Taky jsme čekali.", "Jenže každé jaro nám volá nějaká žena. Jméno neřekne.", "Ptá se jen na jedno: Už je Sedm vzhůru?", "Naposledy volala před třemi týdny. Zpoza řeky."],
    cz: "SEVER: Signál je čistý. Slyšíme tě, Sedmičko. Anna tu není. Nikdy nedorazila. Žlutou barvou jsme napsali její jméno na naši bránu. Taky jsme čekali. Jenže každé jaro nám volá nějaká žena. Jméno neřekne. Ptá se jen na jedno: Už je Sedm vzhůru? Naposledy volala před třemi týdny. Zpoza řeky." }
];

/* Čtení do Prověrky A1: autentické nalezené lístky a vzkazy z pustiny (ne učebnicové věty). */
window.READING = [
  { text: "Note in a school desk: My name is Tom. I am ten. I ran from the dogs, so I sleep in the gym. Please tell my uncle Karel at the farm.", q: "Where does Tom sleep?", a: "In the gym.", wrong: ["At the farm.", "In the vault."] },
  { text: "Sign at Mira's stall: Water is two dollars. Meat is six dollars. No guns! I close before dark, because raiders come at night.", q: "Why does Mira close before dark?", a: "Because raiders come at night.", wrong: ["Because she has no water.", "Because it is Sunday."] },
  { text: "Anna's diary: Today is my birthday. I ate one dry biscuit by bed seven and told a great joke. Patient seven did not laugh, but his heart is strong.", q: "What did Anna eat on her birthday?", a: "One dry biscuit.", wrong: ["Birthday cake.", "Hot soup."] },
  { text: "Map of Vault 7: The workshop is next to room one. The kitchen is downstairs under room one. The computer is in the archive on the right.", q: "Where is the kitchen?", a: "Downstairs under room one.", wrong: ["Next to room one.", "On the roof."] },
  { text: "Card on Rose's fridge: Yesterday it was cold, so I wore my husband's coat and walked to the market. I only found bread and two apples, but Mia was happy.", q: "Whose coat did Rose wear?", a: "Her husband's coat.", wrong: ["Her son's coat.", "Mira's coat."] },
  { text: "Hospital log by Lena: The drones broke the front window on Tuesday. I have no medicine left, but I cannot leave the sick people here.", q: "What broke the front window?", a: "The drones.", wrong: ["The dogs.", "The wind."] },
  { text: "Paper in Vik's pocket: Monday, Tuesday, Wednesday... I practice five words every night, but I hide this notebook from the Captain.", q: "Who does Vik hide the notebook from?", a: "From the Captain.", wrong: ["From Mira.", "From Tom."] },
  { text: "Karel's note on the barn door: Wild pigs eat my potatoes every night. Bring a gun, or stay away from my gate!", q: "What eats Karel's potatoes?", a: "Wild pigs.", wrong: ["Wild dogs.", "Rats."] }
];
