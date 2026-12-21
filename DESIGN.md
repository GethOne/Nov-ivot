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
