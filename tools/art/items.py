"""Předměty do batohu a skladu (240 x 240 s průhledností, art/out/*.png). Kov, drát, trubka, baterie, lano, šrouby už jsou z outside.py a out2.py."""
import os
from outside import *
def p_glass():
    for (dx, dy, r, s_) in ((0, 0, 10, 1), (-40, 10, -30, .7), (36, 18, 50, .6)):
        shape(T([(-30, 20), (-10, -40), (24, -30), (30, 26)], 120 + dx, 150 + dy, s_, rot=r), (0.70, 0.82, 0.88), 3.6, a=.85)
        line(T([(-6, -24), (10, 10)], 120 + dx, 150 + dy, s_, rot=r), 2, col=P['white'])
def p_wood():
    for (dy, r) in ((0, -8), (-34, 6)):
        shape(T(rect(-80, -18, 160, 36), 120, 160 + dy, rot=r), P['brown2'], 4.4, hat=(0, 6, 1, .6))
        shape(T(ell(80, 0, 10, 18, 14), 120, 160 + dy, rot=r), (0.75, 0.6, 0.42), 3); line(T([(74, -6), (86, 6)], 120, 160 + dy, rot=r), 1.4)
def p_can():
    shape(rect(84, 90, 72, 96), P['red'], 4.4, sh=dict(depth=.5, sp=5)); shape(ell(120, 90, 36, 10, 20), P['steel'], 3.4)
    shape(rect(84, 120, 72, 36), P['cream'], 3); text('FOOD', 120, 146, 18, anchor='c')
def p_salt():
    shape(rect(92, 80, 56, 110), P['white'], 4.4, sh=dict(depth=.4, sp=5)); shape(rect(92, 70, 56, 16), P['blue'], 3.4)
    text('SALT', 120, 142, 16, anchor='c', col=P['blue'])
def p_oil():
    shape([(96, 190), (96, 100), (110, 80), (110, 60), (130, 60), (130, 80), (144, 100), (144, 190)], (0.25, 0.25, 0.30), 4.4, sh=dict(depth=.5, sp=5))
    shape(rect(108, 50, 24, 14), P['yellow'], 3); shape(rect(100, 120, 40, 40), P['yellow'], 3); text('OIL', 120, 146, 16, anchor='c')
def p_pot():
    shape(rect(70, 100, 100, 74), P['steelD'], 4.4, sh=dict(depth=.5, sp=5)); shape(ell(120, 100, 50, 12, 24), P['steel'], 3.4)
    line([(70, 112), (46, 104)], 6); line([(170, 112), (194, 104)], 6)
def p_meat():
    m = smooth([(70, 150), (80, 110), (120, 92), (170, 104), (180, 140), (150, 170), (100, 172)], 4)
    shape(m, (0.75, 0.30, 0.30), 4.4, sh=dict(depth=.5, sp=5)); shape(ell(110, 134, 18, 12, 14), (0.95, 0.85, 0.80), 2.6)
    line([(176, 120), (206, 106)], 10, col=P['cream']); shape(ell(210, 104, 8, 8, 10), P['cream'], 2.4)
def p_collar():
    e = ell(120, 136, 64, 40, 30); line(e + [e[0]], 14, col=P['red'], taper=False); line(e + [e[0]], 3, taper=False)
    shape(ell(120, 178, 22, 22, 18), P['yellow'], 3.4); text('MAX', 120, 184, 14, anchor='c')
    shape(rect(100, 88, 40, 16), P['steel'], 2.6)
def p_scrap():
    for _ in range(6):
        x, y = rnd.uniform(80, 160), rnd.uniform(110, 170)
        shape(T(poly(0, 0, rnd.uniform(18, 30), rnd.choice((3, 4, 5))), x, y, rot=rnd.uniform(0, 90)), rnd.choice((P['steel'], P['steelD'], P['rust'])), 3, tn=.3)
if __name__ == '__main__':
    for nm, fn in (('glass', p_glass), ('wood', p_wood), ('can', p_can), ('salt', p_salt), ('oil', p_oil), ('pot', p_pot), ('meat', p_meat), ('collar', p_collar), ('scrap', p_scrap)):
        part(nm, fn)
    print('items ok')
