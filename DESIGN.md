# Nový život: návrh roguelite smyčky

## Příběh a rámec
Postava se probouzí z kómatu, neumí anglicky a nepamatuje si nic. Epizoda 1 (Probuzení) je úvod a hraje se jednou. Potom hra přechází na běhy (runy). Každý běh je cesta jednou oblastí života, kterou si postava postupně vybavuje. Zapomínání je součást příběhu: mlha vzpomínek se vrací a slova, která neopakuješ, slábnou.

## Oblasti života (biomy)
Každá oblast má 3 patra, slovní zásobu, vlastní nepřátele a odemyká další. Od lehkého k temnému.

Všední život
1. Probuzení a nemocnice (hotovo, epizoda 1)
2. Domov a rodina
3. Narozeniny
4. Oblečení a nakupování (názvy oblečení, velikosti, barvy, zkoušení, ceny)
5. Vánoce a svátky
6. Práce
7. Cestování a město
8. Škola a dětství

Vnitřní svět
9. Pocity a tělo
10. Vztahy a hádky
11. Sny
12. Imaginace (bezpečné místo)
13. Flashbacky
14. Noční můry
15. Ztráta a smutek
16. Umírání a loučení
17. Oslavy a přelomy (svatba, narození, důchod)
18. Terapie (sezení, terapeutická slovní zásoba)

(Zrušeno 12/2026: nepřátelé už nejsou emoce. Viz Boj a výbava níže.) Sbírají se „vzpomínky" (předměty, ke kterým patří vlastnosti: oheň, teplý, agresivní).

## Rychlý začátek (Hrát za 5 sekund)
- Úvodní obrazovka má jedno velké tlačítko **Hrát**. Žádné menu před akcí.
- Poprvé spustí epizodu 1. Potom už vždy rovnou vstoupí do běhu, první místnost je boj.
- Běh má dvě délky: **Chvilka** (3 minuty, jedno patro, 4 místnosti) a **Celý běh** (10 minut, 3 patra).
- Běh se ukládá po každé místnosti. Když se hra přeruší, nabídne **Pokračovat** a vrátí na stejné místo.
- Místnosti: boj, Scrabble, hádanka, truhla (nová slova a vlastnosti předmětů), tábor (opakování slábnoucích slov), výstup nebo boss.

## Zapomínání (hotovo v prototypu)
- Každé slovo má krabičku 0 až 6 a čas posledního opakování. Síla klesá jako křivka zapomínání.
- Správně: krabička +1, zapomíná se pomaleji. Chyba: krabička −2.
- Slábnoucí slova se v textu příběhu opět rozmazávají, zapomenutá jsou rozmazaná úplně. V deníku má každé slovo pruh síly.
- Rychlé opakování: boj se Zapomněním, který bere nejslabší slova jako první.
- Plánováno: boj, tábor a běh si slova vybírají podle síly, takže se opakuje právě to, co hrozí zapomenutím.

## Co je hotové
Epizoda 1, generátor map, 15 hádanek, boj slovy, Scrabble, sbírání vlastností předmětů, režim bez zvuku, zapomínání.
Zbývá: spojit mapu, boj, hádanky a Scrabble do jedné hry s úvodní obrazovkou a uložením běhu.

## Trezor a výpravy (prosinec 2026)
- Po otevření poklopu hráč nevyjde ven, ale do prázdného trezoru (řez jako ve Fallout Shelter, kreslený jako stránka deníku). Hra pak začíná tam, kde hráč naposledy byl.
- Místnosti se opravují dvěma věcmi: **slova** z kategorie místnosti (musíš jich znát dost) a **díly** z povrchu. Opravená místnost odemkne lekci (text v angličtině, rozmazaná slova jdou klepnutím přečíst) a jednu věc ve hře.
- Žádné časovače, žádné hlídání jídla, nic se samo nekazí. Jen když slova místnosti slábnou, světlo v ní bliká a krátké opakování ho ustálí.
- Šachta vede na povrch. Na povrchu se chodí po čtvercích, předměty jsou slova, která sbíráš (díly zmizí z mapy). Poprvé se cesta ven ukáže jako komiks.
- Výprava 1 (Povrch): jen zjistit, jak vypadá svět (prozkoumat 5 věcí), 3 díly, první tvor do bestiáře, zápis do deníku.
- Bestiář: záložka v deníku. Tvorové se zapíšou, když je poprvé uvidíš. Návrh tvorů se ladí.
- Lidé: někteří zůstanou v pustině, jiné jde pozvat dovnitř (společenská místnost).
- Kód: vault.js (místnosti, výpravy, bestiář, slovníček), episodes/out1.js (povrch), kresby tools/art/vault.py, outside.py, comic.py.
- Výslovnost: nahrané soubory hlasem Kokoro (af_heart) v audio/, manifest audio/index.js. Texty sbírá tools/tts/collect.js, nahrává tools/tts/gen.py. Když nahrávka chybí, hraje nejlepší hlas prohlížeče.
- Značky: jiskra = ještě neprozkoumané, malá fajfka = prozkoumané (pamatuje se v world.seen).
- Testík: na každé obrazovce (slova, která z ní znám) a v každé opravené místnosti. Kondice místnosti = průměrná síla slov v paměti; testík ji zvedá.
- Úrovně místností: levels ve vault.js (díly + počet slov + kondice). Každá úroveň přidá lekci a slova.
- Povrch je síť obrazovek: Povrch (poklop) -> silnice -> Benzínka (episodes/out2.js, tools/art/out2.py). Dál vede cesta k městu (zatím zavřená).

## Boj a výbava (prosinec 2026)
- Boj je normální akce: pistole a další zbraně, žádná gramatika ani terapie v boji. Nepřátelé jsou fyzičtí: mutovaná zvířata, nájezdníci, drony, stroje.
- Angličtina výbavu „boostuje“: každá zbraň, zbroj a vybavení má sadu slov a anglický návod. Čím líp je umíš (kondice slov), tím vyšší účinnost a spolehlivost. Vylepšení v dílně = díly + přečtený návod.
- Když slova slábnou, předmět se nerozbije, jen přijde o bonus a víc se zasekává; testík ho „vyčistí“.
- Psychoterapeutická rovina se odehrává jinde: v rozhovorech a postavách (lidé z pustiny, společenská místnost), ne v bojích.
- Starý „boj větami“ zůstává jako trénink/hádanka, ne jako hlavní boj.
- Boj je tahový na čtvercích (fight.js): krok až o 3 čtverce + jedna akce (výstřel, přebít, konec tahu). Šance klesá se vzdáleností a za krytem. Prohra = probuzení v bunkru, ztráta toho, co jsem na výpravě našel (slova zůstanou).
- Výbava (gear.js): pistole, vesta, svítilna. Najde se v dílně po opravě. Oprava/vylepšení = díly + přečtený návod (rozmazaná slova) + seřazení kroků. Spolehlivost = síla slov předmětu v paměti; čištění = testík.
- Benzínku hlídají dva psi; bez pistole se tam nejde.
- Sbírání: klepnutí na sebratelnou věc ukáže kreslenou nabídku (oko = prozkoumat, ručička = sebrat, lupa = prohledat). Věci jdou do batohu; po návratu do skladu. Při prohře je batoh pryč.
- Předmět, jehož anglický název neznám, je v batohu „???“ a musím ho přeložit (výběr ze tří). Používat jde jen přeložený předmět (items.js).
- Opravy místností spotřebují přeložené materiály ze skladu. Výbava chce konkrétní předměty + zkoušku z gramatiky (gram.js: to be, he/she/it -s, průběhový čas, have/has, can).
- Boj podle Falloutu: 8 AP, krok 1, výstřel 4, mířený výstřel 5 (hlava 2× poškození, nohy zpomalí), přebití 2. Po boji zůstanou těla, prohledat = kořist (LOOT).
- Cesta: Povrch -> Benzínka (psi) -> Zastávka (krysy z kanálu) -> Sběrný dvůr (boss Šrotař + pes). Šrotař před bojem mluví anglicky, má pancíř (ubere 1 kromě rány do hlavy) a střílí hřebíky na dálku. Kořist: klíč TOWER (háček na rádiovou věž).
- Objevování nepřátel: poprvé vždy navržená sestava. Na vyčištěnou obrazovku se můžou vrátit jednou za výpravu podle šance (respawn, benzínka 40 %, zastávka 50 %). Boss se nevrací, u poklopu je bezpečno. Nic podle času.
- Síla nepřátel: vracející se mají úroveň = nebezpečnost místa (tier) + polovina úrovně hráče; víc životů a poškození.
- Úrovně postavy: XP za nová slova (2), testíky (2 za odpověď), zkoušky (25), průzkum obrazovky (20), opravy (30/40), výbavu (25), zabité nepřátele (dle druhu × úroveň). Potřeba celkem 30·L·(L+1). Každá úroveň +1 život a bonus na výběr (Tvrdá kůže +3 životy, Pevná ruka +5 % přesnost, Rychlé nohy +1 AP). Během boje se volba odloží.

## Sektor A1 (prosinec 2026)
- Venkovní svět je rozdělený na sektory podle úrovně angličtiny. Teď je hotový **Sektor A1**; další (A2, B1…) se budou přidávat na mapu kraje. Každý sektor končí finálním bossem a **prověrkou** všech dovedností dané úrovně.
- Cesta: Povrch → Benzínka → Zastávka → Sběrný dvůr (Šrotař) → **Brána** (hlídač Vik: mýtné 10 $, nebo boj) → **Náměstí** (rozcestí, obchodnice Mira) → Supermarket, Byt paní Rose (panelák), **Škola** (Tom, robot Profesor B7), **Nemocnice** (doktorka Lena) → **Farma** (farmář Karel) → **Nádraží** (boss Kapitán Rex) → **Rádiová věž** (finální boss Strážce, Prověrka A1, zpráva na Sever).
- **Mapa kraje** (ikona mapy nahoře, nebo ze šachty): na místa, kde už jsem byl, se dá jít rovnou. Podle nebezpečnosti cíle hrozí přepadení na cestě (obrazovka Cesta pustinou, episodes/out0.js).
- **Počítač** v trezoru (místnost Počítačovna = archiv): kurz A1 na disketách (a1.js: 901 slov z Oxford 3000 A1, překlad a ukázková věta, 16 disket; 3 jsou v počítači hned, ostatní se najdou venku nebo je dají lidé), gramatika (29 témat v pořadí, gram.js + gram2.js, GRAM_ORDER), zprávy (story.js: Annina hlášení, odemykají se slovy a příběhem), přehled a Prověrka nanečisto. Kód pc.js.
- **Prověrka A1** (pc.js exam): 10 slov, 5 poslech, 8 gramatika, 3 čtení, 4 psaní; projde se s 80 %. Ostrá na věži odemkne rádio; pak se skládá zpráva pro Sever. Hotovo = world.a1done.
- **Lidé** (npcs.js, engine npc.js): rozhovory s volbami v angličtině, špatná angličtina = postava nerozumí. Nálada (−3 až +3) se pamatuje. Akce: příznaky, předměty, peníze, diskety, zbraně, boj, obchod, pozvání do trezoru (Rose, Lena: bydlí ve společenské místnosti; Lena +2 životy). Ne všichni jsou vlídní.
- **Obchod** (Mira): cenu řekne anglicky, zaplatit musím správnou částku (čísla). Peníze: dolary z kořisti, pokladen a prodeje.
- **Zbraně** (gear.js, fight.js): nůž a pálka na blízko (pálka omráčí), pistole, brokovnice (dostřel 4, velké poškození), puška (dostřel 10, přesná), zápalná láhev (hod, zasáhne i sousední čtverce; vyrábí se v dílně z láhve a oleje). Zbraně se přepínají zdarma. Každá zbraň se opravuje a vylepšuje zkouškou z gramatiky; spolehlivost = slova zbraně.
- **Noví nepřátelé**: divoké prase, nájezdník (střílí), rváč (tyč), dron (létá, kryt nepomůže), Kapitán Rex (puška, pancíř), Strážce (robot, pancíř 2, finální boss). Bestiář má jejich stránky.
- Příběh: Projekt Nový život (rok 2000), Vault 7, doktorka Anna zůstala s pacientem sedm, lidé odešli na Sever, rádiová věž je Annin maják. Konec sektoru: Sever odpovídá, cesta do sektoru A2 se otevře v další kapitole.
- Kresby: tools/art/city.py, city2.py (mapy; zvětšeniny se vyřezávají z kresby ve vysokém rozlišení podle screens.json), people.py (lidé a nepřátelé), gear2.py (ikony, zbraně, monitor, mapa kraje). Výslovnost: 3337 textů, 10 balíčků (audiopack/p0-9.mp3), stahují se postupně.

## Ohlášené tahy nepřátel (prosinec 2026, zkušební verze)
Pes, prase a dron na začátku mého tahu anglicky řeknou, co udělají (intents.js, chování ve fight.js). Kdo rozumí, uhne: +1 AP do dalšího tahu (nejvýš +2).
První dvě setkání s větou mají překlad a červené čtverce zdarma, potom stojí překlad 1 AP. Pes = vzdálenost, prase = uhnout z dráhy (náraz ho omráčí, rány 2×), dron = být blízko, nebo daleko.
Ostatní nepřátelé zatím bojují postaru.
Příběh: Anně bylo v roce 2000 deset let, hrdina zachránil její babičku na schodech. Proto u něj později zůstala.

## Příběh a stopy (prosinec 2026)

Jeden význam: kdo chtěl mít klid a škrtl své jméno, na konci řekne jméno a pošle vzkaz.

Pravidla textů: přítomný čas, konkrétní místo a věc, žádné ponaučení ani vysvětlování pocitů, pointu neprozrazovat předem, každá zpráva má obrat („ale“). Angličtina A1.

Nastražené stopy a kde se rozplétají (nepřidávat vysvětlení jinam):

| Stopa | Kde poprvé | Kde se rozplete |
|---|---|---|
| modrá šmouha u jehly | probuzení, Lena (needle) | l2046 ptáček, sen c7, Tom u řeky |
| ženský hlas v rádiu, „A.“ v deníku | 1. epizoda | zpráva l2044 (kód nahrála Anna) |
| dva hrnky | sen c2, Rose tři hrnky | l2031, l2032, deník na věži |
| „Chci klid“ | l2000 | sen c8 |
| písmeno V pod inkoustem | sen c6 | l2030 (Věra, babička Anny) |
| těžká taška na schodech | l2029 | sen c7, l2030 |
| Max a klíč TOWER | deník ze sběrného dvora | l2045 (ten muž byl hodný) |
| šest nula pět | sen c4 | hodiny na nádraží |
| žena, která se ptá po Sedmičce | zpráva Severu, Tom | otevřené pro sektor A2 |

Fakta: Anna se narodila 1990, v roce 2000 jí bylo deset; hrdinovi bylo třicet. Všichni odešli na sever v roce 2033 (před 18 lety). Anna přestala odpovídat 2046.
