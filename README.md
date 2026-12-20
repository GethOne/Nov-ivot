# Nový život

Hra na učení angličtiny pro psychoterapeuty. Hráč se probudí z kómatu, neumí anglicky a nepamatuje si, co se stalo. Slovíčka sbírá do deníku. Se zvyšující se angličtinou se mu odemykají temnější příběhy o duševních obtížích.

## Stav

Epizoda 1, Probuzení: první scéna, deník, 14 slov (úroveň A0 až A1). Grafika je zatím jednoduchá a provizorní.

## Spuštění

Bez instalace. Otevři `index.html` v prohlížeči, nebo lokálně:

```
python3 -m http.server 8000
```

a otevři http://localhost:8000. Adresa s `?reset` vymaže uložený deník.

## Struktura

- `index.html`, `style.css` – obrazovka a provizorní grafika (SVG)
- `game.js` – engine (kroky, deník, zvuk, ukládání do prohlížeče)
- `episodes/ep1.js` – obsah epizody: repliky, slova, úkoly
- `mapgen.js`, `mapa.html` – generátor map pro roguelite (patra ze seedu, místnosti různých typů)
- `common.js` – společné pomůcky (kontrola psaného s tolerancí překlepu, generátor gramatické chyby, zvuk)
- `lexicon.js` – slovník cvičení (anglicky, česky, věta, překlad věty, epizoda)
- `puzzles.js`, `puzzles.css` – 15 hádanek (osmisměrka, slovní tetris, pexeso, křížovka, zámek a další)
- `battle.js` – boj slovy
- `scrabble.js` – rychlý Scrabble boj (z písmen skládáš slova na čas)
- `play.html` – stránka, kde se dá vyzkoušet každá hádanka i boj

Nová epizoda je nový soubor `episodes/epN.js` ve stejném formátu.

## Mechanika

- Anglická slova, která hráč ještě nezná, jsou v textu rozmazaná, naučená svítí.
- Nová slova se učí z kontextu: gesto nebo ukázání na předmět a volba z českých možností (bez trestu za chybu).
- Poslechový úkol: Anna řekne slovo, hráč klepne na správný předmět.
- Výslovnost zajišťuje hlas prohlížeče (`speechSynthesis`), takže kvalita závisí na zařízení.

## Boj slovy

Tahový souboj po vzoru WonderLangu. Každý tah si volíš útok a čím těžší úkol, tím větší zásah:

- Lehký (1 zásah): výběr z možností, poslech
- Střední (2 zásahy): napsat slovo, diktát, doplnit slovo, poskládat písmena
- Těžký (3 zásahy): poskládat větu z kousků, najít a opravit chybu

Série 3 správných odpovědí dává kritický zásah (+1). Chybná slova se v tomtéž boji vracejí. Časovač je výchozí vypnutý. Použití: `BATTLE.start(element, { words, foes, hearts, timer, onEnd })`, výsledek obsahuje i seznam slov, ve kterých hráč chyboval, pro opakování.

## Hádanky

Každá je `PUZZLES.<id>` s metodou `run(ctx)`. Kontext vyrábí `LANG.makeCtx({ root, out, words, known, onWin })`. Slova ze seznamu `known` (to, co hráč už zná) se používají přednostně. Hádanky bez příběhových postav a bez mikrofonu přenesené z repozitáře Angli-tina.

## Rychlý Scrabble

Osm písmen, 30 sekund na kolo. Čím delší slovo, tím větší zásah (3 písmena 1, 4 písmena 2, 5 písmen 3, 6 a víc 4). Slova z deníku se počítají dvojnásobně. Kolo bez jediného slova stojí srdce. Funguje bez zvuku. `SCRABBLE.start(element, { words, known, secs, hearts, foeHp, onEnd })`.

## Prozkoumat předměty

Krok `explore` v epizodě: klepneš na předmět v pokoji a objeví se jeho vlastnosti (lampa: jasný, teplý, horký). Klepnutím je sbíráš do deníku. Data jsou v `episodes/ep1.js`, každý předmět má `props: [["warm","teplý"], …]`.
