"""Ručně kreslené ikony (místo emoji). Plátno 160 x 160, uloží se 112 x 112 s průhledností."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'ico')
os.makedirs(OUT, exist_ok=True)
REG = {}
def icon(name):
    def d(f): REG[name] = f; return f
    return d
W5 = 5.2   # hlavní linka

@icon('play')
def _(): shape([(52, 34), (126, 80), (52, 126)], P['yellow'], W5, hat=(0, 9, 1.4, .35))
@icon('back')
def _(): shape([(108, 34), (34, 80), (108, 126)], P['cream'], W5, hat=(0, 9, 1.4, .3))
@icon('arrow')
def _(): shape([(24, 66), (88, 66), (88, 40), (136, 80), (88, 120), (88, 94), (24, 94)], P['cream'], W5, hat=(0, 9, 1.4, .3))
@icon('down')
def _(): shape(T([(24, 66), (88, 66), (88, 40), (136, 80), (88, 120), (88, 94), (24, 94)], rot=90, cx=80, cy=80), P['cream'], W5)
@icon('check')
def _(): shape([(26, 84), (50, 60), (70, 82), (118, 28), (140, 50), (70, 128)], P['tealL'], W5, hat=(45, 8, 1.3, .35))
@icon('cross')
def _():
    shape([(34, 50), (52, 32), (80, 60), (108, 32), (126, 50), (98, 80), (126, 108), (108, 126), (80, 98), (52, 126), (34, 108), (62, 80)], P['red'], W5, hat=(45, 8, 1.3, .35))
def speaker():
    shape([(22, 62), (50, 62), (84, 30), (84, 130), (50, 98), (22, 98)], P['cream'], W5, hat=(0, 8, 1.3, .3))
@icon('sound')
def _():
    speaker()
    for r in (22, 40):
        arc(84, 80, r+8, -50, 50, 9, P['yellow'], layer='C'); arc(84, 80, r+8, -50, 50, 4)
@icon('mute')
def _():
    speaker()
    shape(T([(34, 50), (52, 32), (80, 60), (108, 32), (126, 50), (98, 80), (126, 108), (108, 126), (80, 98), (52, 126), (34, 108), (62, 80)], 44, 0, s=.5, cx=80, cy=80), P['red'], 4)
@icon('book')
def _():
    shape(T(rect(36, 22, 92, 118), rot=-6, cx=80, cy=80), P['brown'], W5, hat=(45, 8, 1.3, .65))
    shape(T(rect(56, 20, 14, 122), rot=-6, cx=80, cy=80), P['red'], 3.6)
    shape(T(rect(80, 46, 34, 26), rot=-6, cx=80, cy=80), P['yellow'], 3.4)
    line(T([(40, 138), (126, 138)], rot=-6, cx=80, cy=80), 3, .8, col=P['cream'])
@icon('page')
def _():
    shape([(38, 20), (104, 20), (126, 42), (126, 142), (38, 142)], P['white'], W5)
    shape([(104, 20), (104, 42), (126, 42)], P['cream'], 3.4)
    for i in range(5): line([(52, 62 + i*16), (112, 62 + i*16)], 3, .7)
@icon('scroll')
def _():
    shape(rect(40, 36, 80, 92), P['cream'], W5, hat=(25, 10, 1.0, .3))
    shape(ell(80, 34, 50, 12, 20), P['skinD'], 4); shape(ell(80, 128, 50, 12, 20), P['skinD'], 4)
    for i in range(3): line([(54, 64 + i*18), (106, 64 + i*18)], 3, .7)
@icon('bulb')
def _():
    for a_ in range(-150, 40, 38):
        t = math.radians(a_); cline([(80+44*math.cos(t), 66+44*math.sin(t)), (80+62*math.cos(t), 66+62*math.sin(t))], 6, 1, col=P['yellow'])
    shape(smooth([(80, 30), (112, 50), (108, 86), (96, 104), (64, 104), (52, 86), (48, 50)], 4), P['yellow'], W5)
    fillp(ell(70, 56, 8, 12, 10), P['white'], .9)
    shape(rect(62, 104, 36, 28), P['steelD'], 4.4, hat=(0, 6, 1.1, .5))
@icon('lock')
def _():
    arc(80, 66, 28, 180, 360, 12, P['steel'], layer='C'); arc(80, 66, 34, 180, 360, 4); arc(80, 66, 22, 180, 360, 4)
    line([(46, 66), (46, 80)], 4); line([(114, 66), (114, 80)], 4); line([(58, 66), (58, 80)], 4); line([(102, 66), (102, 80)], 4)
    shape(rect(36, 74, 88, 66), P['yellow'], W5, hat=(60, 9, 1.2, .35))
    shape([(74, 120), (76, 104), (72, 96), (80, 88), (88, 96), (84, 104), (86, 120)], INK, 0)
@icon('unlock')
def _():
    arc(80, 50, 28, 180, 330, 12, P['steel'], layer='C'); arc(80, 50, 34, 180, 330, 4); arc(80, 50, 22, 180, 330, 4)
    line([(46, 50), (46, 80)], 4); line([(58, 50), (58, 80)], 4)
    shape(rect(36, 74, 88, 66), P['yellow'], W5, hat=(60, 9, 1.2, .35))
def blade(cx, cy, rot, col=None):
    shape(T([(-6, -60), (6, -60), (10, 20), (0, 34), (-10, 20)], cx, cy, rot=rot, cx=0, cy=0), P['steel'], 4.4, hat=(80, 6, 1.0, .35))
    shape(T(rect(-22, 18, 44, 10), cx, cy, rot=rot, cx=0, cy=0), P['yellow'], 3.6)
    shape(T(rect(-6, 28, 12, 28), cx, cy, rot=rot, cx=0, cy=0), col or P['brown'], 3.6)
@icon('dagger')
def _(): blade(80, 80, 40)
@icon('swords')
def _(): blade(80, 80, 40, P['rust']); blade(80, 80, -40)
@icon('burst')
def _():
    shape(star(80, 80, 72, 34, 9, -80), P['orange'], W5, hat=(45, 9, 1.2, .3))
    shape(star(80, 80, 40, 18, 7, -60), P['yellow'], 4)
@icon('backspace')
def _():
    shape([(20, 80), (56, 40), (138, 40), (138, 120), (56, 120)], P['cream'], W5)
    line([(76, 60), (116, 100)], 6); line([(116, 60), (76, 100)], 6)
@icon('swirl')
def _():
    shape(ell(80, 84, 62, 58, 32), P['purple'], W5, hat=(60, 9, 1.2, .4))
    pts = [(80 + (4 + t*4.2)*math.cos(t), 84 + (4 + t*4.2)*math.sin(t)) for t in [i*0.25 for i in range(45)]]
    line(pts, 5, col=P['pink'])
    for x in (62, 98): shape(ell(x, 60, 10, 13, 12), P['yellow'], 3.4); fillp(ell(x+2, 62, 4, 6, 8), INK)
@icon('fog')
def _():
    c = smooth([(24, 110), (24, 80), (46, 60), (64, 36), (98, 34), (118, 58), (138, 74), (140, 106), (120, 122), (40, 124)], 5)
    shape(c, P['steel'], W5, hat=(10, 9, 1.2, .35)); stipple(c, 160, 1.6, .5)
    for x in (66, 100): fillp(ell(x, 80, 6, 9, 10), INK)
    line([(70, 104), (82, 100), (94, 104)], 3)
@icon('ghost')
def _():
    g = [(36, 140), (36, 70), (52, 36), (80, 24), (108, 36), (124, 70), (124, 140), (110, 128), (96, 142), (80, 128), (64, 142), (50, 128)]
    shape(g, P['plum'], W5, hat=(60, 8, 1.2, .5))
    for x in (64, 96): shape(ell(x, 70, 10, 14, 12), P['yellow'], 3.4); fillp(ell(x, 72, 3.6, 7, 8), INK)
    line([(64, 104), (72, 98), (80, 106), (88, 98), (96, 104)], 3.4)
def heart(col, hat=True):
    h = smooth([(80, 136), (30, 88), (24, 58), (40, 34), (66, 32), (80, 50), (94, 32), (120, 34), (136, 58), (130, 88)], 5)
    shape(h, col, W5, hat=(50, 9, 1.2, .35) if hat else None)
    if hat: fillp(ell(52, 58, 10, 7, 10, -30), P['white'], .8)
@icon('heart')
def _(): heart(P['red'])
@icon('heart_e')
def _(): heart(P['plum'], False); stipple(smooth([(80, 128), (36, 86), (32, 60), (46, 42), (66, 40), (80, 58), (94, 40), (114, 42), (128, 60), (124, 86)], 5), 140, 1.6, .5)
@icon('puzzle')
def _():
    p = [(30, 50), (62, 50), (60, 38), (72, 26), (88, 26), (100, 38), (98, 50), (130, 50), (130, 80), (142, 80), (148, 92), (142, 104), (130, 104), (130, 136), (30, 136), (30, 104), (42, 104), (48, 92), (42, 80), (30, 80)]
    shape(p, P['tealL'], W5, hat=(45, 9, 1.2, .35))
@icon('train')
def _():
    shape(rect(24, 70, 86, 50), P['red'], W5, hat=(0, 8, 1.2, .35)); shape(rect(80, 40, 46, 80), P['plum'], W5)
    shape(rect(90, 52, 26, 22), P['yellow'], 3.4); shape(rect(36, 46, 16, 26), P['steelD'], 4)
    stipple(rect(24, 10, 40, 34), 60, 3, .5)
    for x in (44, 80, 112): shape(ell(x, 124, 14, 14, 14), P['steelD'], 4.4); fillp(ell(x, 124, 4, 4, 8), INK)
@icon('chain')
def _():
    for (cx, cy) in ((58, 64), (102, 98)):
        o = ell(cx, cy, 40, 24, 30, -38); i_ = ell(cx, cy, 24, 10, 26, -38)
        shape(o, P['steel'], W5, hat=(60, 6, 1, .3))
        for c in (S.C, S.K):
            c.save(); c.set_operator(0); path(c, i_, True); c.fill(); c.restore()
        outl(i_, 4)
@icon('bricks')
def _():
    for (x, y, w) in ((20, 92, 60), (82, 92, 60), (50, 54, 60), (112, 54, 30), (20, 54, 28)):
        shape(rect(x, y, w, 36), P['rust'], 4.4, hat=(45, 8, 1.1, .4))
    shape(rect(20, 128, 122, 10), P['steelD'], 3.6)
@icon('pencil')
def _():
    p = T([(-12, -60), (12, -60), (12, 40), (0, 62), (-12, 40)], 80, 80, rot=45, cx=0, cy=0)
    shape(p, P['yellow'], W5, hat=(80, 7, 1.1, .3))
    shape(T([(-12, 40), (12, 40), (0, 62)], 80, 80, rot=45, cx=0, cy=0), P['skin'], 3.6)
    shape(T(rect(-12, -70, 24, 14), 80, 80, rot=45, cx=0, cy=0), P['pink'], 3.6)
@icon('watch')
def _():
    shape(rect(70, 14, 20, 16), P['steelD'], 4); shape(ell(80, 90, 54, 54, 36), P['cream'], W5)
    for a_ in range(0, 360, 30):
        t = math.radians(a_); line([(80+42*math.cos(t), 90+42*math.sin(t)), (80+48*math.cos(t), 90+48*math.sin(t))], 3)
    line([(80, 90), (80, 56)], 4.4); line([(80, 90), (104, 102)], 4.4, col=P['red'])
@icon('speech')
def _():
    b = rrect(18, 26, 124, 84, 22); shape(b, P['white'], W5)
    shape([(48, 106), (40, 140), (78, 108)], P['white'], 4.4); erase_ink(rrect(22, 30, 116, 74, 20)); fillp(rrect(22, 30, 116, 74, 20), P['white'])
    for x in (54, 80, 106): fillp(ell(x, 68, 6, 6, 10), INK)
@icon('thought')
def _():
    c = smooth([(20, 80), (30, 48), (60, 30), (96, 28), (130, 44), (142, 76), (122, 104), (84, 112), (44, 106)], 5)
    shape(c, P['white'], W5)
    shape(ell(38, 124, 12, 10, 12), P['white'], 4); shape(ell(22, 146, 7, 6, 10), P['white'], 3.4)
@icon('bow')
def _():
    arc(54, 80, 64, -62, 62, 12, P['brown'], layer='C'); arc(54, 80, 64, -62, 62, 4); arc(54, 80, 56, -62, 62, 3)
    line([(84, 24), (84, 136)], 2.4)
    line([(36, 80), (140, 80)], 4); shape([(140, 80), (122, 70), (122, 90)], P['steel'], 3.4)
    shape([(36, 80), (24, 68), (30, 80), (24, 92)], P['red'], 3)
@icon('scales')
def _():
    line([(80, 30), (80, 132)], 6); shape(rect(52, 130, 56, 12), P['brown'], 4)
    line([(30, 46), (130, 46)], 6, col=P['brown']); line([(30, 46), (130, 46)], 2.4)
    for x in (30, 130):
        line([(x, 46), (x-20, 90)], 2.4); line([(x, 46), (x+20, 90)], 2.4)
        shape([(x-26, 88), (x+26, 88), (x+16, 104), (x-16, 104)], P['yellow'], 4)
@icon('yinyang')
def _():
    shape(ell(80, 80, 58, 58, 40), P['white'], W5)
    half = [(80, 22)] + [(80 + 29*math.cos(math.radians(a)), 51 + 29*math.sin(math.radians(a))) for a in range(-90, 91, 15)] + \
           [(80 - 29*math.cos(math.radians(a)), 109 - 29*math.sin(math.radians(a))) for a in range(-90, 91, 15)][::-1] + \
           [(80 + 58*math.cos(math.radians(a)), 80 + 58*math.sin(math.radians(a))) for a in range(90, 271, 10)]
    fillp(half, P['plum']); hatch(half, 45, 6, 1, .5)
    fillp(ell(80, 51, 8, 8, 10), P['plum']); fillp(ell(80, 109, 8, 8, 10), P['white'])
    outl(ell(80, 80, 58, 58, 40), W5)
@icon('couch')
def _():
    shape(rect(30, 46, 100, 50), P['pinkD'], W5, hat=(60, 8, 1.2, .45))
    shape(rect(18, 70, 26, 60), P['pink'], 4.4); shape(rect(116, 70, 26, 60), P['pink'], 4.4)
    shape(rect(40, 90, 80, 32), P['pink'], 4.4, hat=(0, 8, 1.1, .3))
    shape(rect(24, 128, 10, 14), P['brown'], 3); shape(rect(126, 128, 10, 14), P['brown'], 3)
@icon('cards')
def _():
    shape(T(rrect(36, 30, 64, 96, 8), rot=-14, cx=80, cy=80), P['white'], W5, hat=(60, 8, 1, .25))
    shape(T(rrect(60, 34, 64, 96, 8), rot=10, cx=80, cy=80), P['cream'], W5)
    heart_s = smooth([(92, 104), (76, 88), (78, 72), (92, 76), (106, 72), (108, 88)], 4); shape(heart_s, P['red'], 3)
@icon('letters')
def _():
    shape(rrect(22, 30, 74, 74, 8), P['cream'], W5, hat=(0, 9, 1.0, .25)); text('A', 59, 86, 58, anchor='c')
    shape(rrect(70, 66, 70, 70, 8), P['yellow'], W5); text('b', 105, 120, 56, anchor='c')
@icon('shuffle')
def _():
    line([(22, 46), (60, 46), (100, 114), (130, 114)], 7); line([(22, 114), (60, 114), (100, 46), (130, 46)], 7)
    shape([(126, 30), (150, 46), (126, 62)], P['yellow'], 3.6); shape([(126, 98), (150, 114), (126, 130)], P['yellow'], 3.6)
@icon('brain')
def _():
    b = smooth([(80, 30), (106, 28), (130, 48), (138, 78), (124, 110), (96, 124), (64, 124), (36, 110), (22, 78), (30, 48), (54, 28)], 5)
    shape(b, P['pink'], W5, hat=(60, 9, 1.1, .35))
    line([(80, 32), (78, 60), (84, 90), (80, 122)], 3.4)
    for pts in (((40, 60), (60, 70), (54, 92)), ((112, 56), (100, 74), (116, 96)), ((50, 104), (66, 100))): line(list(pts), 3)
@icon('headphones')
def _():
    arc(80, 86, 50, 180, 360, 12, P['steelD'], layer='C'); arc(80, 86, 56, 180, 360, 4); arc(80, 86, 44, 180, 360, 3)
    shape(rrect(20, 78, 30, 54, 10), P['red'], W5); shape(rrect(110, 78, 30, 54, 10), P['red'], W5)
@icon('hand')
def _():
    shape(smooth([(40, 70), (96, 66), (140, 64), (142, 80), (100, 84), (104, 96), (98, 116), (60, 124), (36, 110)], 4), P['skin'], W5, hat=(70, 9, 1, .3))
    for y in (92, 106): line([(70, y), (98, y)], 3, .8)
    shape(rect(14, 70, 26, 56), P['olive'], 4.4, hat=(60, 7, 1.1, .7))
@icon('sparkle')
def _():
    shape(star(80, 80, 66, 16, 4, -90), P['yellow'], W5)
    shape(star(126, 34, 20, 6, 4, -90), P['cream'], 3.4)
@icon('party')
def _():
    shape([(30, 138), (64, 50), (118, 104)], P['orange'], W5, hat=(45, 9, 1.2, .4))
    line([(46, 98), (82, 120)], 3.4, col=P['yellow']); line([(54, 76), (98, 108)], 3.4, col=P['yellow'])
    for (x, y, c) in ((96, 30, 'yellow'), (130, 50, 'tealL'), (120, 22, 'pink'), (142, 86, 'yellow'), (84, 58, 'pink')):
        shape(T(rect(-7, -4, 14, 8), x, y, rot=rnd.uniform(0, 90), cx=0, cy=0), P[c], 2.6)
@icon('gift')
def _():
    shape(rect(30, 66, 100, 76), P['tealL'], W5, hat=(0, 9, 1.2, .35)); shape(rect(22, 48, 116, 24), P['teal'], W5)
    shape(rect(70, 48, 20, 94), P['red'], 4)
    shape(smooth([(80, 48), (54, 26), (44, 40), (60, 50)], 3), P['red'], 3.6); shape(smooth([(80, 48), (106, 26), (116, 40), (100, 50)], 3), P['red'], 3.6)
@icon('turtle')
def _():
    shape(ell(36, 98, 16, 12, 12), P['green'], 4); shape(ell(132, 92, 18, 16, 14), P['green'], 4.4)
    fillp(ell(138, 88, 3, 3, 6), INK)
    for x in (54, 104): shape(ell(x, 118, 12, 10, 10), P['green'], 3.6)
    shape(smooth([(30, 104), (44, 64), (80, 46), (116, 64), (130, 104)], 5), P['olive'], W5, hat=(45, 9, 1, .4))
    for (x, y) in ((64, 76), (96, 76), (80, 96)): outl(poly(x, y, 12, 6), 3)
@icon('square')
def _(): shape(rect(52, 52, 56, 56), P['cream'], W5)
@icon('cz')
def _():
    shape([(14, 40), (138, 40), (148, 52), (138, 118), (14, 118)], P['yellow'], W5); text('CZ', 78, 100, 58, anchor='c')
@icon('drop')
def _():
    d = smooth([(80, 18), (110, 70), (116, 100), (100, 132), (60, 132), (44, 100), (50, 70)], 5)
    shape(d, P['tealL'], W5, hat=(60, 9, 1.1, .3)); fillp(ell(68, 98, 7, 12, 10, 20), P['white'], .9)
@icon('coat')
def _():
    shape([(40, 34), (70, 26), (80, 46), (90, 26), (120, 34), (140, 120), (110, 128), (104, 76), (100, 140), (60, 140), (56, 76), (50, 128), (20, 120)], P['olive'], W5, hat=(60, 8, 1.2, .6))
    shape([(70, 26), (80, 46), (90, 26), (86, 60), (74, 60)], P['red'], 3.6)
@icon('star')
def _(): shape(star(80, 82, 64, 28, 5), P['yellow'], W5, hat=(0, 9, 1.2, .3))
@icon('map')
def _():
    shape([(20, 40), (60, 26), (100, 40), (140, 26), (140, 120), (100, 134), (60, 120), (20, 134)], P['cream'], W5, hat=(25, 10, 1, .25))
    line([(60, 26), (60, 120)], 3, .7); line([(100, 40), (100, 134)], 3, .7)
    line([(32, 110), (62, 80), (96, 96), (126, 56)], 4, col=P['blue']); arc(126, 56, 9, 0, 360, 4, P['red'], layer='C')

@icon('gear')
def _():
    g = []
    for i in range(8):
        a = math.radians(i*45)
        for da, r in ((-14, 58), (-8, 70), (8, 70), (14, 58)): g.append((80 + r*math.cos(a + math.radians(da)), 80 + r*math.sin(a + math.radians(da))))
    shape(g, P['steel'], W5, hat=(45, 9, 1.2, .4)); shape(ell(80, 80, 20, 20, 18), P['cream'], 4)
@icon('claw')
def _():
    for (dx, rot) in ((-34, -14), (0, 0), (34, 14)):
        shape(T([(-10, 50), (-14, -10), (-6, -50), (8, -64), (6, -20), (12, 50)], 80 + dx, 82, rot=rot), P['rust'], 4.4, hat=(60, 7, 1.1, .5))
@icon('ladder')
def _():
    line([(52, 20), (52, 144)], 7); line([(108, 20), (108, 144)], 7)
    for y in range(36, 140, 24): line([(52, y), (108, y)], 6, col=P['steelD']); line([(52, y), (108, y)], 2.4)

@icon('pistol')
def _():
    shape([(20, 50), (128, 50), (134, 58), (134, 76), (84, 76), (78, 90), (64, 90), (60, 76), (20, 76)], P['steel'], W5, hat=(0, 8, 1.2, .35))
    shape([(60, 76), (86, 76), (78, 138), (50, 138)], P['brown2'], W5, hat=(70, 7, 1.1, .4))
    shape([(78, 84), (98, 84), (96, 104), (80, 104)], INK, 3, a=0); line([(84, 86), (88, 98)], 3)
    line([(30, 60), (120, 60)], 2, .6)
@icon('vest')
def _():
    shape([(40, 24), (62, 24), (80, 46), (98, 24), (120, 24), (136, 60), (128, 140), (32, 140), (24, 60)], P['olive'], W5, hat=(70, 8, 1.2, .45))
    for y in (78, 104): line([(36, 80 + (y-78)), (124, 80 + (y-78))], 4, col=P['brown2']); line([(36, y), (124, y)], 1.8)
    shape(rect(66, 56, 28, 24), P['oliveD'], 3)
@icon('flashlight')
def _():
    shape(T([(-60, -16), (20, -16), (44, -30), (60, -30), (60, 30), (44, 30), (20, 16), (-60, 16)], 80, 86, rot=-30), P['red'], W5, hat=(0, 8, 1.2, .35))
    for a in (-64, -46, -28): t = math.radians(a); line([(80 + 70*math.cos(t), 86 + 70*math.sin(t)), (80 + 98*math.cos(t), 86 + 98*math.sin(t))], 5, col=P['yellow'])
@icon('shield')
def _(): shape([(80, 20), (134, 40), (128, 100), (80, 142), (32, 100), (26, 40)], P['tealL'], W5, hat=(45, 8, 1.3, .35))
@icon('target2')
def _():
    for r, c in ((60, P['red']), (40, P['cream']), (20, P['red'])): shape(ell(80, 80, r, r, 30), c, W5 if r == 60 else 3.6)

@icon('hand')
def _():
    palm = smooth([(46, 150), (40, 96), (30, 70), (36, 62), (50, 70), (58, 92), (58, 40), (68, 32), (76, 40), (78, 80), (82, 28), (92, 22), (100, 30), (98, 80), (104, 36), (114, 32), (120, 42), (116, 86), (124, 58), (134, 56), (138, 66), (128, 110), (112, 150)], 3)
    shape(palm, P['skin'], W5, hat=(60, 9, 1.1, .3))
    for x in (78, 98, 116): line([(x, 96), (x + 2, 110)], 2, .6)
@icon('eye')
def _():
    shape([(14, 80), (50, 44), (80, 36), (110, 44), (146, 80), (110, 116), (80, 124), (50, 116)], P['white'], W5)
    shape(ell(80, 80, 30, 30, 26), P['tealD'], 4); fillp(ell(80, 80, 13, 13, 16), INK); fillp(ell(72, 72, 6, 6, 10), P['white'])
@icon('search')
def _():
    shape(ell(66, 66, 40, 40, 30), P['tealL'], W5, hat=(45, 8, 1.2, .3)); fillp(ell(54, 54, 10, 7, 12, -30), P['white'], .8)
    line([(96, 96), (138, 138)], 16, col=P['brown2']); line([(96, 96), (138, 138)], 4)
@icon('backpack')
def _():
    shape(rrect(34, 40, 92, 108, 20), P['olive'], W5, hat=(70, 8, 1.2, .4))
    shape(rrect(50, 84, 60, 40, 8), P['oliveD'], 4); line([(64, 40), (64, 24), (96, 24), (96, 40)], 6)
    shape(rect(74, 96, 12, 10), P['yellow'], 2.4)
@icon('crate')
def _():
    shape(rect(24, 50, 112, 92), P['brown'], W5, hat=(0, 10, 1.2, .35)); line([(24, 50), (136, 142)], 4); line([(136, 50), (24, 142)], 4)
    shape(rect(18, 36, 124, 18), P['brown2'], 4)
@icon('aim')
def _():
    shape(ell(80, 80, 52, 52, 30), P['red'], W5, a=0); line(ell(80, 80, 52, 52, 30) + [ell(80, 80, 52, 52, 30)[0]], W5, col=P['red'])
    for (a, b) in (((80, 14), (80, 50)), ((80, 110), (80, 146)), ((14, 80), (50, 80)), ((110, 80), (146, 80))): line([a, b], 5)
    fillp(ell(80, 80, 6, 6, 10), P['red'])

for name, f in REG.items():
    new(160, 160, seed=sum(map(ord, name)), lw=1.25, hs=1.0)
    f()
    save(os.path.join(OUT, name + '.webp'), mode='rgba', grain=0.04, dx=1.6, dy=1.0, size=(112, 112), quality=90)
print(len(REG), 'icons ok')
