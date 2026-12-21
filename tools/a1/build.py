"""Sestaví a1.js z tools/a1/*.txt. Každé slovo patří jen do první diskety, kde se objeví.
Kontrola: porovná se seznamem A1 z Oxford 3000 (tools/a1/oxford_a1.txt) a vypíše, co chybí."""
import os, re, json, glob, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
disks, words, order = [], {}, []
for f in sorted(glob.glob(os.path.join(H, '[0-9]*.txt'))):
    lines = [l.rstrip('\n') for l in open(f, encoding='utf8') if l.strip()]
    hid, name, where, src = [x.strip() for x in lines[0].lstrip('# ').split('|')]
    d = {'id': hid, 'name': name, 'where': where, 'src': src, 'words': []}
    for l in lines[1:]:
        p = [x.strip() for x in l.split('|')]
        if len(p) != 4: print('BAD', f, l); continue
        en = p[0].lower()
        if en in words: continue
        words[en] = [p[1], hid, p[2], p[3]]; d['words'].append(en)
    disks.append(d)
ox = [l.strip() for l in open(os.path.join(H, 'oxford_a1.txt'), encoding='utf8') if l.strip()]
miss = [w for w in ox if w not in words]
extra = [w for w in words if w not in set(ox)]
print('slov', len(words), 'disket', len(disks), {d['id']: len(d['words']) for d in disks})
print('CHYBÍ', len(miss), ' '.join(miss))
print('NAVÍC', len(extra), ' '.join(extra))
js = ('/* Kurz A1 (Oxford 3000, úroveň A1): všechna slova s překladem a ukázkovou větou, rozdělená do disket.\n'
      '   Vygenerováno z tools/a1/*.txt (tools/a1/build.py). words[en] = [česky, disketa, věta anglicky, věta česky]. */\n'
      'window.A1 = ' + json.dumps({'disks': disks, 'words': words}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(R, 'a1.js'), 'w', encoding='utf8').write(js)
