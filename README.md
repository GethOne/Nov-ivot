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

Nová epizoda je nový soubor `episodes/epN.js` ve stejném formátu.

## Mechanika

- Anglická slova, která hráč ještě nezná, jsou v textu rozmazaná, naučená svítí.
- Nová slova se učí z kontextu: gesto nebo ukázání na předmět a volba z českých možností (bez trestu za chybu).
- Poslechový úkol: Anna řekne slovo, hráč klepne na správný předmět.
- Výslovnost zajišťuje hlas prohlížeče (`speechSynthesis`), takže kvalita závisí na zařízení.
