/* Příběh: hlášení v počítači trezoru (Anna, Vault 7, Projekt Nový život) a nalezené vzkazy do Prověrky A1.
   Psáno metodou Kino mysli (fyzické scény v přítomném čase), Zmenšení velkého příběhu, Kontrast a „ale a tudíž“. */
window.LOGS = [
  { id: "boot", date: "SYSTÉM", title: "Start", need: {},
    text: ["VAULT 7. PROJECT NEW LIFE.", "Patient seven: awake.", "Year: two thousand fifty one.", "Other patients: zero.", "Power: low. Red light on the radio tower: on."],
    cz: "VAULT 7. PROJEKT NOVÝ ŽIVOT. Pacient sedm: vzhůru. Rok: 2051. Další pacienti: nula. Energie: nízká. Červené světlo na rádiové věži: zapnuté." },
  { id: "l2029", date: "2029", title: "Anna", need: { words: 120 },
    text: ["I am sitting by bed seven. It is three in the morning.", "My coffee is cold, but your heart on the screen is steady. Beep. Beep.", "My name is Anna. I am the night doctor here.", "You do not know me yet, Seven. That is OK. I keep the light on for you."],
    cz: "Sedím u lůžka sedm. Jsou tři ráno. Moje káva je studená, ale tvoje srdce na obrazovce bije klidně. Píp. Píp. Jmenuju se Anna. Jsem tu noční doktorka. Ještě mě neznáš, Sedmičko. To nevadí. Nechávám ti rozsvícené světlo." },
  { id: "l2000", date: "2000", title: "Nový život", need: { words: 180 },
    text: ["I found your old paper from the year two thousand under the desk.", "Age: thirty. Name: crossed out twice with black ink.", "You did not ask for money or a big house. You wrote only three words on the back:", "I want quiet. Why did you run from your life, Seven?"],
    cz: "Našla jsem pod stolem tvůj starý papír z roku dva tisíce. Věk: třicet. Jméno: dvakrát přeškrtnuté černým inkoustem. Nežádal jsi peníze ani velký dům. Na zadní stranu jsi napsal jen tři slova: Chci klid. Před čím jsi utíkal ze svého života, Sedmičko?" },
  { id: "l2031", date: "2031", title: "Tma", need: { visit: "out6", words: 250 },
    text: ["I am making tea in the small kitchen. It is Tuesday.", "Suddenly, the water stops boiling. The lamp goes black.", "I look out the window. No cars. No phones. No street lights.", "Only one dog barking in the dark. I walk downstairs and close the heavy steel door."],
    cz: "Vařím čaj v malé kuchyni. Je úterý. Najednou voda přestane vřít. Lampa zhasne. Dívám se z okna. Žádná auta. Žádné telefony. Žádné pouliční lampy. Jen jediný pes štěká ve tmě. Scházím dolů a zavírám těžké ocelové dveře." },
  { id: "l2032", date: "2032", title: "Probouzení", need: { words: 320 },
    text: ["Good news! Two hundred beds open today. People cry, laugh, hug each other.", "I run down the hall to bed seven. I smile and press the green button.", "Nothing happens. A red light blinks on the glass.", "If I open your bed now, your heart stops. Everybody leaves the room, but I cannot move."],
    cz: "Dobrá zpráva! Dnes se otevírá dvě stě lůžek. Lidé pláčou, smějí se, objímají se. Běžím chodbou k lůžku sedm. Usměju se a zmáčknu zelené tlačítko. Nic se neděje. Na skle bliká červené světlo. Když teď lůžko otevřu, zastaví se ti srdce. Všichni odcházejí z místnosti, ale já se nedokážu pohnout." },
  { id: "l2033", date: "2033", title: "Sever", need: { flag: "met_lena", words: 380, hint: "promluvit s doktorkou v nemocnici" },
    text: ["The big door is open. People take bags, coats and bread. They walk north.", "My student Lena stands at the stairs. She says: Come with us, Anna!", "I look at the sun on the road. Then I look back at your small yellow lamp.", "I drop my bag on the floor. Go, Lena. Somebody has to stay when Seven wakes up."],
    cz: "Velké dveře jsou otevřené. Lidé berou tašky, kabáty a chleba. Jdou na sever. Moje studentka Lena stojí na schodech. Říká: Pojď s námi, Anno! Podívám se na slunce na silnici. Pak se ohlédnu za tvou malou žlutou lampou. Upustím tašku na podlahu. Jdi, Leno. Někdo tu musí zůstat, až se Sedmička probudí." },
  { id: "l2040", date: "2040", title: "Večery", need: { words: 450 },
    text: ["I am fifty today. My hair is gray and my knees hurt.", "I found one dry biscuit and one birthday candle. Happy birthday to me.", "I sit by your bed and tell you a terrible joke about my old boss. You do not laugh. You never laugh.", "Sometimes I think I am crazy. Then your monitor goes: Beep. Beep. OK. I am not alone."],
    cz: "Dnes je mi padesát. Mám šedivé vlasy a bolí mě kolena. Našla jsem jednu suchou sušenku a jednu narozeninovou svíčku. Všechno nejlepší mně. Sedím u tvé postele a vyprávím ti hrozný vtip o mém starém šéfovi. Nesměješ se. Nikdy se nesměješ. Někdy si myslím, že jsem se zbláznila. Pak tvůj monitor pípne: Píp. Píp. Dobře. Nejsem sama." },
  { id: "l2044", date: "2044", title: "Nájezdníci", need: { flag: "captain_dead", words: 500, hint: "porazit Kapitána na nádraží" },
    text: ["Boots on the stairs above. A man in a red hat bangs on the hatch.", "They want medicine, water, batteries — everything.", "My hands shake, so I lock the steel hatch from inside. Code: seven, three, zero, five.", "I hide the code in the old radio. Only you will hear it, Seven. Do not open to strangers."],
    cz: "Boty na schodech nahoře. Muž v červeném klobouku buší na poklop. Chtějí léky, vodu, baterie — všechno. Třesou se mi ruce, tak zamykám ocelový poklop zevnitř. Kód: sedm, tři, nula, pět. Schovávám kód do starého rádia. Uslyšíš ho jen ty, Sedmičko. Neotvírej cizím." },
  { id: "l2045", date: "2045", title: "Věž", need: { words: 600 },
    text: ["I climbed the old radio tower today. My coat is wet and the wind is loud.", "I fixed the red lamp on top so you can see it from the street.", "I left the tower key with a big quiet man at the junk yard. He was kind once.", "When you wake up, climb up here and call North. Say your name. Tell them Anna waited."],
    cz: "Dnes jsem vylezla na starou rádiovou věž. Kabát mám mokrý a vítr řve. Opravila jsem nahoře červenou lampu, abys ji viděl z ulice. Klíč od věže jsem nechala u velkého tichého chlapa na sběrném dvoře. Kdysi býval hodný. Až se probudíš, vylez sem a zavolej Sever. Řekni své jméno. Řekni jim, že Anna čekala." },
  { id: "l2046", date: "2046", title: "Poslední zpráva", need: { words: 750 },
    text: ["The battery is almost dead. The wind on the tower is so cold.", "When power returns, your bed will open. You will not know my face, and that is OK.", "Learn the words. Eat warm food. Do not stay alone in the dark.", "I think I hear a voice on the radio from the north... wait—"],
    cz: "Baterie je skoro vybitá. Vítr na věži je tak studený. Až se vrátí proud, lůžko se otevře. Nebudeš znát mou tvář, a to nevadí. Uč se slova. Jez teplé jídlo. Nezůstávej sám ve tmě. Myslím, že v rádiu ze severu slyším hlas… počkej—" },
  { id: "north", date: "2051", title: "Sever odpovídá", need: { flag: "a1done", hint: "projít Prověrkou A1 na rádiové věži" },
    text: ["NORTH: Signal clear. We hear you, Vault 7.", "Your English is strong. You made it to the tower.", "Anna never arrived here, but her name is painted in yellow on our gate.", "Hold on, friend. The bridge to Sector A2 opens at dawn. We are coming."],
    cz: "SEVER: Signál je čistý. Slyšíme tě, Vaulte 7. Tvoje angličtina je silná. Došel jsi až na věž. Anna sem nikdy nedorazila, ale její jméno je žlutě napsané na naší bráně. Vydrž, příteli. Most do Sektoru A2 se otevírá za úsvitu. Jdeme pro tebe." }
];

/* Čtení do Prověrky A1: autentické nalezené lístky a vzkazy z pustiny (ne učebnicové věty). */
window.READING = [
  { text: "Note in a school desk: My name is Tom. I am ten. I ran from the dogs, so I sleep in the gym. Please tell my uncle Karel at the farm.", q: "Where does Tom sleep?", a: "In the gym.", wrong: ["At the farm.", "In the vault."] },
  { text: "Sign at Mira's stall: Water is two dollars. Meat is six dollars. No guns! I close before dark, because raiders come at night.", q: "Why does Mira close before dark?", a: "Because raiders come at night.", wrong: ["Because she has no water.", "Because it is Sunday."] },
  { text: "Anna's diary: Today is my birthday. I ate one dry biscuit by bed seven and told a bad joke. Patient seven did not laugh, but his heart is strong.", q: "What did Anna eat on her birthday?", a: "One dry biscuit.", wrong: ["Birthday cake.", "Hot soup."] },
  { text: "Map of Vault 7: The workshop is next to room one. The kitchen is downstairs under room one. The computer is in the archive on the right.", q: "Where is the kitchen?", a: "Downstairs under room one.", wrong: ["Next to room one.", "On the roof."] },
  { text: "Card on Rose's fridge: Yesterday it was cold, so I wore my husband's coat and walked to the market. I only found bread and two apples, but Mia was happy.", q: "Whose coat did Rose wear?", a: "Her husband's coat.", wrong: ["Her son's coat.", "Mira's coat."] },
  { text: "Hospital log by Lena: The drones broke the front window on Tuesday. I have no medicine left, but I cannot leave the sick people here.", q: "What broke the front window?", a: "The drones.", wrong: ["The dogs.", "The wind."] },
  { text: "Paper in Vik's pocket: Monday, Tuesday, Wednesday... I practice five words every night, but I hide this notebook from the Captain.", q: "Who does Vik hide the notebook from?", a: "From the Captain.", wrong: ["From Mira.", "From Tom."] },
  { text: "Karel's note on the barn door: Wild pigs eat my potatoes every night. Bring a gun, or stay away from my gate!", q: "What eats Karel's potatoes?", a: "Wild pigs.", wrong: ["Wild dogs.", "Rats."] }
];
