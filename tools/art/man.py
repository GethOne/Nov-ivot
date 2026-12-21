"""Hlavní postava: hubený chlap, olivový kabát, rudý šátek, obvázané zápěstí, deník s gumičkou.
Pohledy: front (dolů), back (nahoru), side (doprava; doleva se zrcadlí v prohlížeči). Snímky: 0 = stoj, 1 a 2 = kroky."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art')
CW, CH = 300, 420           # plátno
CX, BY = 150, 404           # chodidla
SC = 0.56

def X(x): return CX + x*SC
def Y(y): return BY + y*SC
def TT(pts, dx=0, dy=0): return [(X(x+dx), Y(y+dy)) for x, y in pts]

def boot_front(x0, lift=0, heel=False):
    pts = [(x0-26, 0), (x0+26, 0), (x0+30, -22), (x0+22, -56), (x0-14, -56), (x0-22, -28)] if x0 > 0 else \
          [(x0-26, 0), (x0+26, 0), (x0+22, -28), (x0+14, -56), (x0-22, -56), (x0-30, -22)]
    shape(TT(pts, 0, -lift), P['brown'], 3.8, hat=(35, 6, 1.1, .8))
    line(TT([(x0-26, -2), (x0+26, -2)], 0, -lift), 6, 1, col=P['brown2'])
    if heel: line(TT([(x0-12, -10), (x0+12, -10)], 0, -lift), 3, .8)
def leg_front(x0, lift=0):
    pts = [(x0-21, -56), (x0+21, -56), (x0+24, -150), (x0+28, -256), (x0-28, -256), (x0-24, -150)]
    pts = [(x, y - (lift if y > -100 else lift*0.4)) for x, y in pts]
    shape(TT(pts), P['oliveD'], 3.8, hat=(60, 7, 1.2, .8))

def head_front(cx, cy, s):
    Xh = lambda x: cx + x*s; Yh = lambda y: cy + y*s
    for sx in (-1, 1): shape(ell(Xh(sx*58), Yh(8), 11*s, 17*s, 14), P['skin'], 3)
    shape(ell(Xh(0), Yh(0), 56*s, 66*s, 36), P['skin'], 3.8)
    hatch([(Xh(30), Yh(-40)), (Xh(56), Yh(-20)), (Xh(52), Yh(40)), (Xh(30), Yh(60)), (Xh(20), Yh(10))], 70, 6, 1.2, 0.7)
    stipple([(Xh(-42), Yh(24)), (Xh(42), Yh(24)), (Xh(30), Yh(58)), (Xh(0), Yh(66)), (Xh(-30), Yh(58))], 160, 1.3, 0.8)
    hair = [(-60, -8), (-64, -44), (-50, -76), (-56, -104), (-32, -90), (-26, -120), (-4, -96), (10, -126), (24, -92), (46, -108), (50, -76), (64, -50), (62, -10),
            (50, -34), (32, -42), (10, -30), (-14, -46), (-36, -34), (-52, -14)]
    shape([(Xh(x), Yh(y)) for x, y in hair], P['brown2'], 3.6, hat=(40, 7, 1.0, 0.0))
    for sx in (-1, 1): fillp(ell(Xh(sx*36), Yh(18), 11*s, 7*s, 14), P['pink'], 0.75)
    for ex in (-21, 23): fillp(ell(Xh(ex), Yh(-8), 5.6*s, 6.4*s, 10), INK)
    line([(Xh(-36), Yh(-30)), (Xh(-8), Yh(-38))], 3.4); line([(Xh(10), Yh(-26)), (Xh(38), Yh(-24))], 3.4)
    line([(Xh(-12), Yh(36)), (Xh(-4), Yh(32)), (Xh(4), Yh(40)), (Xh(14), Yh(34))], 3)
    line([(Xh(3), Yh(-4)), (Xh(-1), Yh(22)), (Xh(13), Yh(23))], 3)

def head_back(cx, cy, s):
    Xh = lambda x: cx + x*s; Yh = lambda y: cy + y*s
    for sx in (-1, 1): shape(ell(Xh(sx*58), Yh(10), 11*s, 17*s, 14), P['skin'], 3)
    shape(ell(Xh(0), Yh(0), 56*s, 66*s, 36), P['skin'], 3.8)
    hair = [(-60, 30), (-66, -10), (-64, -44), (-50, -76), (-56, -104), (-32, -90), (-26, -120), (-4, -96), (10, -126), (24, -92), (46, -108), (50, -76),
            (64, -50), (66, -10), (60, 30), (46, 44), (34, 34), (18, 50), (0, 38), (-16, 52), (-34, 36), (-48, 46)]
    shape([(Xh(x), Yh(y)) for x, y in hair], P['brown2'], 3.6, hat=(40, 7, 1.0, 0.0))
    for x0, y0, x1, y1 in ((-30, -70, -20, 10), (0, -90, 2, 20), (28, -76, 22, 14)):
        line([(Xh(x0), Yh(y0)), (Xh(x1), Yh(y1))], 1.8, 0.9, col=P['brown'])

def head_side(cx, cy, s):
    Xh = lambda x: cx + x*s; Yh = lambda y: cy + y*s
    shape([(Xh(x), Yh(y)) for x, y in [(-14, 40), (22, 40), (26, 70), (-18, 70)]], P['skinD'], 3.2)      # krk
    h = [(-50, -20), (-40, -56), (0, -68), (40, -52), (54, -20), (56, 0), (70, 14), (58, 22), (56, 40), (40, 62), (10, 70), (-30, 58), (-52, 30)]
    shape(smooth([(Xh(x), Yh(y)) for x, y in h], 4), P['skin'], 3.8)
    hatch([(Xh(-50), Yh(-10)), (Xh(-10), Yh(-10)), (Xh(-6), Yh(60)), (Xh(-46), Yh(40))], 70, 6, 1.2, 0.6)
    stipple([(Xh(0), Yh(26)), (Xh(54), Yh(30)), (Xh(40), Yh(62)), (Xh(4), Yh(66))], 120, 1.3, .8)
    shape(ell(Xh(-10), Yh(6), 12*s, 18*s, 14), P['skin'], 3)                                   # ucho
    hair = [(-58, 20), (-74, -6), (-68, -40), (-86, -64), (-52, -70), (-60, -104), (-26, -86), (-16, -122), (8, -92), (30, -112), (34, -80), (60, -76), (52, -46),
            (40, -40), (20, -46), (4, -30), (-14, -40), (-24, -14), (-34, -4), (-42, 18)]
    shape([(Xh(x), Yh(y)) for x, y in hair], P['brown2'], 3.6, hat=(40, 7, 1.0, 0.0))
    fillp(ell(Xh(34), Yh(-8), 5.6*s, 6.6*s, 10), INK)
    line([(Xh(22), Yh(-30)), (Xh(50), Yh(-28))], 3.4)
    fillp(ell(Xh(30), Yh(22), 11*s, 7*s, 14), P['pink'], .75)
    line([(Xh(38), Yh(44)), (Xh(54), Yh(42))], 3)

def man_front(step=0):
    fillp(ell(CX, BY+4, 86*SC, 13*SC, 30), (0.12, 0.08, 0.2), 0.5)
    lL = 22 if step == 1 else 0; lR = 22 if step == 2 else 0
    boot_front(-46, lL); boot_front(46, lR)
    leg_front(-43, lL); leg_front(43, lR)
    shape(TT([(-60, -150 - lL*.5), (-26, -150 - lL*.5), (-26, -120 - lL*.5), (-60, -120 - lL*.5)]), P['orange'], 3, hat=(0, 5, 1.0, .5))
    shape(TT([(-66, -398), (66, -398), (62, -250), (-62, -250)]), P['teal'], 3.8, hat=(70, 8, 1.2, .55))
    sw = {0: 0, 1: 10, 2: -10}[step]
    shape(TT([(-90, -392), (-66, -398), (-80, -262), (-92 + sw, -200), (-122 + sw, -200), (-116, -266), (-104, -340)]), P['olive'], 3.8, sm=True, hat=(75, 7, 1.2, .8))
    shape(TT(ell(-108 + sw, -180, 15, 20, 14)), P['skin'], 3.2)
    for i in range(3): line(TT([(-122 + sw, -206+i*7), (-95 + sw, -203+i*7)]), 3.2, 1, col=P['white'])
    shape(TT([(-86, -404), (-30, -398), (-24, -252), (-34, -116), (-98, -108), (-94, -252)]), P['olive'], 4, sm=True, hat=(60, 7, 1.3, .85))
    shape(TT([(86, -404), (30, -398), (24, -252), (34, -116), (98, -108), (94, -252)]), P['olive'], 4, sm=True, hat=(60, 7, 1.3, .85))
    shape(TT(rect(40, -230, 34, 30)), P['pink'], 2.8, hat=(0, 4, 1.0, .5))
    shape(TT([(70, -396), (102, -380), (128, -300), (104, -250), (64, -276), (88, -316)]), P['olive'], 3.8, sm=True, hat=(75, 7, 1.2, .8))
    shape(TT([(10, -338), (64, -326), (58, -262), (4, -274)]), P['brown'], 3.6, hat=(45, 6, 1.1, .75))
    shape(TT([(26, -334), (34, -332), (28, -268), (20, -270)]), P['red'], 2.2)
    shape(TT(rect(38, -312, 14, 18)), P['yellow'], 2.2)
    shape(TT(ell(58, -290, 16, 14, 12)), P['skin'], 3.2)
    shape(TT(ell(0, -408, 54, 20, 26)), P['rust'], 3.8, hat=(20, 6, 1.1, .8))
    shape(TT([(-34, -404), (8, -398), (16, -326), (-8, -316), (-30, -350)]), P['red'], 3.8, hat=(70, 6, 1.2, .8))
    shape(TT([(-18, -440), (18, -440), (22, -410), (-22, -410)]), P['skinD'], 3.2)
    head_front(X(0), Y(-496), SC)

def man_back(step=0):
    fillp(ell(CX, BY+4, 86*SC, 13*SC, 30), (0.12, 0.08, 0.2), 0.5)
    lL = 22 if step == 1 else 0; lR = 22 if step == 2 else 0
    boot_front(-46, lL, True); boot_front(46, lR, True)
    leg_front(-43, lL); leg_front(43, lR)
    sw = {0: 0, 1: -10, 2: 10}[step]
    for sx in (-1, 1):
        k = sw*sx
        shape(TT([(sx*90, -392), (sx*66, -398), (sx*80, -262), (sx*92 + k, -200), (sx*122 + k, -200), (sx*116, -266), (sx*104, -340)]), P['olive'], 3.8, sm=True, hat=(75, 7, 1.2, .8))
        shape(TT(ell(sx*108 + k, -180, 15, 20, 14)), P['skin'], 3.2)
    for i in range(3): line(TT([(-122 - sw, -206+i*7), (-95 - sw, -203+i*7)]), 3.2, 1, col=P['white'])
    shape(TT([(-92, -404), (92, -404), (96, -252), (102, -108), (-102, -108), (-96, -252)]), P['olive'], 4, sm=True, hat=(60, 7, 1.3, .85))
    line(TT([(0, -250), (0, -110)]), 3); line(TT([(-60, -330), (60, -330)]), 2.4, .7)
    stipple(TT([(-90, -150), (90, -150), (100, -110), (-100, -110)]), 140, 1.4, .6)
    shape(TT(ell(0, -410, 54, 20, 26)), P['rust'], 3.8, hat=(20, 6, 1.1, .8))
    shape(TT([(-14, -404), (16, -404), (22, -350), (2, -344), (-10, -360)]), P['red'], 3.4, hat=(70, 6, 1.2, .8))
    shape(TT([(-18, -440), (18, -440), (22, -412), (-22, -412)]), P['skinD'], 3.2)
    head_back(X(0), Y(-496), SC)

def man_side(step=0):
    fillp(ell(CX, BY+4, 70*SC, 12*SC, 30), (0.12, 0.08, 0.2), 0.5)
    stride = {0: 0, 1: 1, 2: -1}[step]
    def leg(front, dark):
        f = stride if front else -stride
        foot = 52*f
        hip = (0, -256)
        col = P['oliveD'] if not dark else (0.24, 0.28, 0.24)
        pts = [(hip[0]-24, -256), (hip[0]+24, -256), (foot*0.5+20, -150), (foot+18, -56), (foot-20, -56), (foot*0.5-24, -150)]
        shape(TT(pts), col, 3.8, hat=(60, 7, 1.2, .9 if dark else .8))
        b = [(foot-30, 0), (foot+34, 0), (foot+30, -18), (foot+12, -26), (foot+16, -56), (foot-20, -56), (foot-28, -28)]
        shape(TT(b), P['brown'] if not dark else P['brown2'], 3.8, hat=(35, 6, 1.1, .8))
        line(TT([(foot-30, -2), (foot+34, -2)]), 6, 1, col=P['brown2'])
    leg(False, True)
    sw = -stride*26
    shape(TT([(-30, -392), (0, -398), (-4, -300), (-2 + sw*.4, -260), (-10 + sw, -200), (-34 + sw, -204), (-30 + sw*.4, -270), (-34, -330)]), (0.4, 0.43, 0.33), 3.8, sm=True, hat=(75, 6, 1.2, .9))
    leg(True, False)
    shape(TT([(30, -398), (46, -396), (44, -250), (30, -252)]), P['teal'], 3.4, hat=(70, 8, 1.2, .5))
    shape(TT([(-44, -404), (34, -404), (38, -252), (52, -116), (-60, -108), (-52, -252)]), P['olive'], 4, sm=True, hat=(60, 7, 1.3, .85))
    shape(TT(rect(4, -230, 30, 28)), P['pink'], 2.8, hat=(0, 4, 1.0, .5))
    shape(TT([(-6, -396), (22, -388), (34, -330), (70, -310), (64, -284), (20, -300), (0, -340)]), P['olive'], 3.8, sm=True, hat=(75, 7, 1.2, .8))
    shape(TT([(52, -344), (96, -332), (92, -272), (48, -282)]), P['brown'], 3.6, hat=(45, 6, 1.1, .75))
    shape(TT([(60, -342), (68, -340), (62, -278), (54, -280)]), P['red'], 2.2)
    shape(TT(ell(66, -300, 15, 13, 12)), P['skin'], 3.2)
    shape(TT(ell(0, -408, 40, 18, 24)), P['rust'], 3.8, hat=(20, 6, 1.1, .8))
    flap = 8*stride
    shape(TT([(-30, -414), (-6, -404), (-36 - flap, -350), (-70 - flap, -340), (-60, -372)]), P['red'], 3.6, hat=(70, 6, 1.2, .8))
    head_side(X(4), Y(-496), SC)

os.makedirs(OUT, exist_ok=True)
for view, fn in (('front', man_front), ('back', man_back), ('side', man_side)):
    for st in (0, 1, 2):
        new(CW, CH, seed=100 + st, lw=1.45, hs=1.4)
        fn(st)
        save(os.path.join(OUT, f'man_{view}{st}.webp'), mode='rgba', grain=0.06, dx=1.4, dy=0.8, size=(180, 252), quality=88)
print('man ok')
