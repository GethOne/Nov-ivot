# Nový život: návrh roguelite smyčky

## Příběh a rámec
Postava se probouzí z kómatu, neumí anglicky a nepamatuje si nic. Epizoda 1 (Probuzení) je úvod a hraje se jednou. Potom hra přechází na běhy (runy). Každý běh je cesta jednou oblastí života, kterou si postava postupně vybavuje. Zapomínání je součást příběhu: mlha vzpomínek se vrací a slova, která neopakuješ, slábnou.

## Oblasti života (biomy)
Každá oblast má 3 patra, slovní zásobu, vlastní nepřátele (emoce) a odemyká další. Od lehkého k temnému.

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

Nepřátelé jsou emoce: Zmatek, Strach, Stud, Vina, Smutek, Hněv. Boss patra je silnější forma emoce. Sbírají se „vzpomínky" (předměty, ke kterým patří vlastnosti: oheň, teplý, agresivní).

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
