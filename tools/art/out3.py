"""Povrch 3: rozbitá autobusová zastávka (krysy z kanálu) a Povrch 4: sběrný dvůr se Šrotařem (boss).
Mapy 1080 x 1200 px, dlaždice 120 px, obzor 2 řádky. Souřadnice odpovídají episodes/out3.js a out4.js.
Sprity: art/foe/rat.png, art/foe/boss.png; předměty: art/out/chain|spring|wheel|key.png; zvětšeniny: art/cu/*.webp."""
import os
from outside import *
FOE = os.path.join(BASE, 'foe'); os.makedirs(FOE, exist_ok=True)

def sky(seed, cols):
    new(W_, H_, seed=seed)
    for i, c in enumerate(cols): fillp(rect(0, i*40, W_, 46), c)
    for k in range(-300, W_+300, 24): line([(k, 0), (k-200, 200)], 1.2, .16, col=P['rust'])
def ground_tiles(base=ASH, light=ASHL):
    fillp(rect(0, WALL, W_, H_-WALL), base)
    for r in range(8):
        for c in range(9):
            x, y = c*T_, WALL + r*T_; t = rect(x, y, T_, T_)
            fillp(t, light if (r+c) % 2 else base, .55)
            lt = sunlight(x+60, y+60)
            if lt < .45: shade(t, depth=min(.9, .3 + (0.45 - lt)*1.4), sp=7, w=1.0, a=.55, side=(-.7, .7))
            else: hatch(t, rnd.choice((30, 60, 120, 150)), 12, 0.8, .2)
def road(x1=W_):
    shape([(0, 596), (x1, 600), (x1, 722), (0, 718)], (0.30, 0.28, 0.32), 4.6, sh=dict(depth=.5, sp=6, a=.6, side=(-.5, .9)), stp=(900, 1.5, .5))
    for k in range(0, x1 - 60, 150): shape(rect(k+40, 654, 80, 10), P['cream'], 2.2, a=.8)
def grid():
    for r in range(9): line([(0, WALL + r*T_), (W_, WALL + r*T_)], 1.4, .35, taper=False, amp=1.2)
    for c in range(10): line([(c*T_, WALL), (c*T_, H_)], 1.4, .35, taper=False, amp=1.2)
    brush([(0, WALL), (W_, WALL)], 6, False, taper=False)
def corners():
    for (cx, cy, rr) in ((0, 1200, 480), (1080, 1200, 300)):
        stipple(rect(max(0, cx-rr), max(WALL, cy-rr), 2*rr, 2*rr), 1400, 1.8, .55, bias=lambda x, y, cx=cx, cy=cy, rr=rr: max(0, 1-math.hypot(x-cx, y-cy)/rr)**1.2)
def skyline(x0, x1, base=226, hmax=150):
    x = x0
    while x < x1:
        w = rnd.uniform(30, 70); h = rnd.uniform(50, hmax); brk = rnd.random() < .6; top = base - h
        pts = [(x, base + 4), (x, top + (12 if brk else 0)), (x + w*.4, top), (x + w*.6, top + (20 if brk else 0)), (x + w, top + (26 if brk else 4)), (x + w, base + 4)]
        shape(pts, SIL, 3, sh=dict(depth=.5, sp=5, a=.5, side=(-.8, .6)))
        for wy in range(int(top) + 26, int(base) - 6, 18):
            for wx in range(int(x) + 8, int(x + w) - 8, 13):
                if rnd.random() < .6: fillp(rect(wx, wy, 6, 8), INK, .75)
        x += w + rnd.uniform(4, 14)

# ---------------- zastávka ----------------
def bus(x, y, s=1.0, rot=0):
    B = lambda pts: T(pts, x, y, s, rot)
    shape(B([(-160, -60), (160, -60), (170, -40), (170, 60), (-170, 60), (-170, -40)]), P['yellow'], 4.6*s, sh=dict(depth=.55, sp=5, cross=.4, dots=150, side=(-.6, .8)))
    for k in range(6): shape(B(rect(-150 + k*50, -44, 40, 34)), (0.30, 0.32, 0.40), 3*s, tn=.3)
    crack(B([(-90, -40), (-70, -20), (-86, -6)]), 2.2*s); crack(B([(60, -42), (76, -20)]), 2*s)
    shape(B(rect(-170, 0, 340, 14)), P['rust'], 3*s)
    for wx in (-110, 110): shape(B(ell(wx, 62, 26, 12, 18)), INK, 3*s)
    fillp(B(rect(-170, -60, 70, 120)), P['rust'], .35)
def draw_stop():
    sky(73, [(0.92, 0.60, 0.42), (0.88, 0.55, 0.43), (0.83, 0.51, 0.46), (0.76, 0.48, 0.49), (0.68, 0.46, 0.51)])
    skyline(360, 1080, 226, 170)
    # radiová věž s blikajícím světlem (x 6-8)
    for (a, b) in (((850, 230), (900, 30)), ((950, 230), (900, 30)), ((870, 150), (930, 150)), ((880, 100), (920, 100))): line([a, b], 3.4)
    for k in range(6): line([(860 + k*6, 220 - k*30), (940 - k*6, 190 - k*30)], 1.6)
    glow(900, 30, 30, P['red'], 5, .15); shape(ell(900, 30, 6, 6, 10), P['red'], 2.2)
    # billboard (x 0-2)
    line([(90, 236), (90, 150)], 6); line([(260, 236), (260, 150)], 6)
    shape(rect(30, 50, 300, 110), P['cream'], 4.6, sh=dict(depth=.5, sp=5, dots=150))
    text('JUNK YARD', 180, 100, 34, anchor='c', col=P['rust']); text('1 km  >>', 180, 140, 26, anchor='c')
    fillp(rect(220, 52, 108, 40), INK, .3); crack([(60, 56), (90, 90), (70, 130)], 2.4)
    ground_tiles(); road()
    # zastávka s přístřeškem (x 1-2, y 0)
    cast(rect(140, 250, 220, 100))
    shape(rect(130, 250, 230, 22), P['tealD'], 4, tn=.3)
    for px_ in (140, 350): line([(px_, 272), (px_, 350)], 5)
    shape(rect(150, 320, 190, 18), P['brown2'], 3.6); for_k = [line([(160 + k*36, 338), (160 + k*36, 352)], 3) for k in range(6)]
    shape(rect(300, 260, 46, 60), P['white'], 3.4); text('BUS', 323, 282, 14, anchor='c'); line([(306, 296), (340, 296)], 1.4); line([(306, 306), (336, 306)], 1.4)
    # převrácený autobus (x 4-6, y 0-1)
    cast(rect(490, 280, 340, 180), -24, 14)
    bus(660, 370, 1.0, -6)
    # vozík (x 2, y 5)
    shape(T(rect(-46, -30, 92, 60), 300, 900, rot=-14), (0.62, 0.64, 0.68), 3.4, a=0)
    for k in range(7): line(T([(-46 + k*15, -30), (-46 + k*15, 30)], 300, 900, rot=-14), 1.8)
    for k in range(5): line(T([(-46, -30 + k*15), (46, -30 + k*15)], 300, 900, rot=-14), 1.8)
    for wx in (-36, 36): shape(T(ell(wx, 36, 9, 9, 10), 300, 900, rot=-14), INK, 2)
    shape(T(rect(46, -40, 14, 70), 300, 900, rot=-14), P['red'], 2.6)
    # kanál (x 6, y 5), z něj vylézají krysy
    shape(rect(736, 856, 88, 88), (0.30, 0.28, 0.32), 4)
    for k in range(5): line([(748 + k*16, 862), (748 + k*16, 938)], 4)
    fillp(rect(740, 860, 80, 80), INK, .35)
    for (x, y) in ((706, 900), (850, 880), (780, 980)): line([(x, y), (x + 12, y + 4), (x + 22, y - 2)], 2, .7)
    # kaluž a smetí
    fillp(smooth([(460, 1000), (560, 990), (600, 1040), (500, 1070), (440, 1040)], 4), (0.35, 0.40, 0.48), .8); line([(470, 1020), (540, 1010)], 1.6, .6, col=P['white'])
    for (x, y) in ((100, 820), (980, 470), (640, 1130), (200, 1100)): stone(x, y, rnd.uniform(10, 18))
    grid(); corners()
    save(os.path.join(BASE, 'outside3.webp'), vig=(640, 560, 760, 760), vstr=.4, quality=82, paper=.05)

# ---------------- sběrný dvůr ----------------
def junk_heap(cx, cy, w, h, seed=0):
    pts = smooth([(cx - w, cy), (cx - w*.6, cy - h*.7), (cx - w*.2, cy - h), (cx + w*.3, cy - h*.8), (cx + w*.7, cy - h*.5), (cx + w, cy)], 4)
    shape(pts, (0.45, 0.38, 0.36), 4, sh=dict(depth=.6, sp=5, cross=.4, dots=200, side=(-.6, .8)))
    for _ in range(int(w*h/700)):
        x, y = rnd.uniform(cx - w*.8, cx + w*.8), rnd.uniform(cy - h*.85, cy - 8)
        k = rnd.random()
        if k < .3: shape(ell(x, y, 12, 6, 12), INK, 2.4); shape(ell(x, y, 5, 3, 8), ASHD, 1.4)
        elif k < .6: shape(T(rect(-12, -8, 24, 16), x, y, rot=rnd.uniform(-30, 30)), rnd.choice((P['red'], P['blue'], P['steel'], P['yellow'], P['white'])), 2.2, tn=.3)
        else: line([(x - 14, y), (x + 14, y + rnd.uniform(-8, 8))], 3, col=P['steelD'])
def draw_yard():
    sky(74, [(0.88, 0.56, 0.42), (0.84, 0.51, 0.44), (0.79, 0.48, 0.47), (0.72, 0.45, 0.50), (0.64, 0.43, 0.52)])
    # jeřáb s magnetem a autem (x 0-3)
    line([(80, 236), (80, 40)], 12, col=P['yellow']); line([(80, 236), (80, 40)], 3)
    for y in range(60, 236, 24): line([(74, y), (86, y + 12)], 1.6)
    line([(60, 50), (420, 50)], 12, col=P['yellow']); line([(60, 50), (420, 50)], 3)
    for x in range(90, 420, 26): line([(x, 44), (x + 13, 56)], 1.6)
    line([(380, 56), (380, 110)], 2); shape(ell(380, 118, 30, 10, 20), P['steelD'], 3)
    shape(T([(-60, -20), (60, -20), (66, 16), (-66, 16)], 380, 150, rot=8), P['blue'], 3.4, sh=dict(depth=.5, sp=4))
    # hory harampádí (x 4-8)
    junk_heap(640, 236, 140, 130); junk_heap(880, 236, 180, 170); junk_heap(470, 236, 70, 60)
    # zem: hlína, olejové skvrny
    ground_tiles((0.55, 0.48, 0.42), (0.64, 0.57, 0.50))
    road(380)
    for (cx, cy, r) in ((560, 820, 70), (300, 1080, 50), (900, 700, 40)): fillp(ell(cx, cy, r, r*.5, 20), INK, .5)
    # plot s bránou (sloupec x 0, otvor na řádku 3)
    for y0, y1 in ((240, 590), (730, 1200)):
        for y in range(y0, y1, 30): line([(20, y), (40, y + 30)], 1.4); line([(40, y), (20, y + 30)], 1.4)
        line([(18, y0), (18, y1)], 4); line([(42, y0), (42, y1)], 4)
    # hromada aut (x 1-2, y 0-1)
    cast(rect(140, 260, 210, 210), -20, 12)
    for k, (col, dy) in enumerate(((P['red'], 0), (P['blue'], -46), (P['green'], -92), (P['cream'], -138))):
        shape(T(rect(-100, -22, 200, 44), 245, 450 + dy, rot=(-4 if k % 2 else 5)), col, 3.8, sh=dict(depth=.5, sp=4, side=(-.6, .8)))
        for wx in (-60, 60): shape(T(ell(wx, 22, 12, 5, 10), 245, 450 + dy, rot=(-4 if k % 2 else 5)), INK, 2)
    # lednice (x 4, y 1)
    cast(rect(500, 370, 80, 100))
    shape(rect(500, 350, 80, 116), P['white'], 4.2, sh=dict(depth=.4, sp=5, side=(-.6, .8))); line([(500, 392), (580, 392)], 2.6); line([(568, 360), (568, 384)], 4); line([(568, 402), (568, 440)], 4)
    # trůn ze šrotu (x 6-7, y 0-1)
    cast(rect(740, 270, 220, 200), -22, 12)
    shape([(750, 470), (760, 300), (800, 250), (850, 280), (900, 250), (940, 300), (950, 470)], (0.50, 0.42, 0.38), 4.6, sh=dict(depth=.6, sp=5, cross=.4, dots=200, side=(-.6, .8)))
    shape(rect(790, 380, 120, 70), P['red'], 4, tn=.3); shape(ell(850, 290, 26, 26, 20), P['steel'], 3.4); shape(ell(850, 290, 10, 10, 10), INK, 2)
    for (x, y) in ((780, 320), (920, 320), (770, 420), (930, 420)): shape(ell(x, y, 16, 16, 16), INK, 3); shape(ell(x, y, 6, 6, 8), ASHD, 1.6)
    # kontejner (x 1-2, y 5)
    cast(rect(130, 860, 220, 100))
    shape(rect(130, 850, 220, 100), P['green'], 4.4, sh=dict(depth=.5, sp=5, cross=.3, side=(-.6, .8)))
    for x in range(150, 340, 30): line([(x, 856), (x, 944)], 1.8, .7)
    shape(rect(130, 836, 220, 18), (0.25, 0.40, 0.30), 3.4)
    # pračka (x 7, y 5)
    shape(rect(860, 850, 90, 96), P['white'], 4.2, sh=dict(depth=.4, sp=5, side=(-.6, .8))); shape(ell(905, 905, 28, 28, 20), (0.35, 0.40, 0.48), 3.4); shape(ell(905, 905, 16, 16, 14), INK, 2)
    # sud s ohněm (x 4, y 6)
    shape(rect(510, 980, 60, 70), P['rust'], 4, sh=dict(depth=.5, sp=4)); glow(540, 970, 60, P['orange'], 6, .15)
    shape([(516, 984), (526, 950), (540, 964), (552, 940), (566, 984)], P['orange'], 2.6)
    for (x, y) in ((660, 640), (980, 1120), (420, 1150), (720, 1100)): stone(x, y, rnd.uniform(10, 18), (0.42, 0.36, 0.33))
    grid(); corners()
    save(os.path.join(BASE, 'outside4.webp'), vig=(640, 560, 760, 760), vstr=.42, quality=82, paper=.05)

# ---------------- krysa a Šrotař ----------------
def rat(ox, oy, s):
    X = lambda pts: T(pts, ox, oy, s)
    fur = (0.42, 0.36, 0.38)
    line(X([(70, -10), (110, -20), (140, -6), (170, -30)]), 6*s, col=P['pink']); line(X([(70, -10), (110, -20), (140, -6), (170, -30)]), 1.4*s)
    for lx in (40, -30): line(X([(lx, -10), (lx - 6, 18), (lx + 2, 26)]), 7*s, col=fur); line(X([(lx, -10), (lx - 6, 18)]), 1.4*s)
    body = smooth([(-70, -20), (-40, -56), (20, -66), (70, -46), (84, -14), (60, 8), (-10, 10), (-60, 4)], 4)
    shape(X(body), fur, 4*s, sh=dict(depth=.55, sp=4*s, side=(0, 1)))
    for k in range(10): line(X([(-40 + k*12, -60 + abs(k - 5)*2), (-36 + k*12, -72 + abs(k - 5)*2)]), 1.4*s, .8)
    head = smooth([(-56, -40), (-90, -40), (-120, -20), (-122, -8), (-90, 0), (-60, 0)], 4)
    shape(X(head), fur, 4*s, sh=dict(depth=.45, sp=4*s, side=(0, 1)))
    shape(X(ell(-66, -48, 12, 14, 14)), P['pink'], 2.6*s)
    fillp(X(ell(-92, -26, 5, 4, 10)), P['red']); fillp(X(ell(-93, -26, 2, 2, 6)), INK)
    for k in range(3): line(X([(-118, -14), (-140, -24 + k*8)]), 1*s)
    line(X([(-120, -6), (-112, 2)]), 2*s, col=P['white'])
    for lx in (-40, 20): line(X([(lx, 0), (lx - 4, 24), (lx - 12, 28)]), 7*s, col=fur); line(X([(lx, 0), (lx - 4, 24)]), 1.4*s)

def boss(ox, oy, s, face=True):
    """Šrotař: obrovský chlap v brnění ze šrotu. Hlava bez helmy (slabé místo), na zádech nádrž, v ruce hřebíkovačka."""
    X = lambda pts: T(pts, ox, oy, s)
    for lx, c in ((-50, P['brown2']), (40, P['brown2'])):
        shape(X(rect(lx, -150, 40, 130)), (0.30, 0.30, 0.36), 4*s, hat=(80, 6*s, 1.1*s, .7)); shape(X(rrect(lx - 8, -30, 58, 34, 10)), c, 4*s)
    shape(X(rect(-80, -320, 50, 160)), P['steelD'], 3.6*s, sh=dict(depth=.5, sp=4*s))      # nádrž za zády
    torso = [(-90, -330), (90, -330), (110, -260), (96, -150), (-96, -150), (-110, -260)]
    shape(X(torso), (0.48, 0.40, 0.34), 4.6*s, sh=dict(depth=.5, sp=5*s, side=(-.6, .8)))
    shape(X([(-60, -310), (60, -310), (68, -200), (-68, -200)]), P['red'], 4.4*s, sh=dict(depth=.4, sp=4*s, dots=40))   # plát ze dveří auta
    shape(X(rect(-40, -296, 60, 26)), (0.45, 0.50, 0.58), 3*s); crack(X([(-30, -250), (-10, -230), (-20, -214)]), 2*s)
    shape(X(rect(-100, -164, 200, 22)), P['brown2'], 3.6*s)
    for bx in (-70, -30, 30, 70): shape(X(rect(bx - 6, -162, 12, 18)), P['steel'], 2*s)
    for sx in (-1, 1):                                                                         # ramena z pneumatik
        shape(X(ell(sx*104, -318, 44, 30, 26)), (0.2, 0.19, 0.24), 4*s); shape(X(ell(sx*104, -318, 18, 12, 14)), ASHD, 2*s)
    shape(X([(70, -300), (130, -290), (150, -200), (130, -180), (100, -210)]), (0.48, 0.40, 0.34), 4*s)     # ruka s hřebíkovačkou
    shape(X(rect(110, -210, 120, 40)), P['yellow'], 4*s, tn=.3); shape(X(rect(130, -176, 30, 40)), INK, 3*s); shape(X(rect(220, -200, 20, 20)), P['steelD'], 2.4*s)
    shape(X([(-70, -300), (-130, -280), (-140, -190), (-110, -180), (-96, -230)]), (0.48, 0.40, 0.34), 4*s); shape(X(ell(-126, -180, 18, 16, 14)), P['skin'], 3*s)
    head = smooth([(-40, -330), (-46, -380), (-34, -420), (0, -434), (34, -420), (46, -380), (40, -330)], 4)
    shape(X(head), P['skin'], 4.4*s, sh=dict(depth=.35, sp=4*s, side=(-.6, .8)))
    shape(X([(-44, -370), (-40, -320), (0, -300), (40, -320), (44, -370), (20, -356), (0, -350), (-20, -356)]), (0.40, 0.28, 0.20), 4*s, hat=(70, 5*s, 1.2*s, .8))   # vousy
    shape(X(rrect(-40, -416, 80, 20, 8)), (0.30, 0.30, 0.36), 3*s); shape(X(ell(-20, -406, 12, 9, 12)), P['orange'], 2.4*s); shape(X(ell(20, -406, 12, 9, 12)), P['orange'], 2.4*s)   # brýle na čele
    for ex in (-16, 16): fillp(X(ell(ex, -384, 4, 3, 8)), INK)
    line(X([(-26, -392), (-6, -386)]), 3*s); line(X([(26, -392), (6, -386)]), 3*s)
    line(X([(-12, -350), (12, -350)]), 3*s, col=P['white'])

def sprites():
    new(240, 180, seed=401); fillp(ell(110, 168, 90, 10, 24), P['plum'], .35); rat(130, 140, .85)
    save(os.path.join(FOE, 'rat.png'), mode='rgba', grain=.06)
    new(360, 440, seed=402); fillp(ell(180, 426, 150, 14, 30), P['plum'], .35); boss(170, 420, .92)
    save(os.path.join(FOE, 'boss.png'), mode='rgba', grain=.06)

# ---------------- předměty ----------------
def p_chain():
    for k in range(7):
        x, y = 50 + k*22, 150 + (8 if k % 2 else -8)
        e = ell(x, y, 14 if k % 2 else 12, 8 if k % 2 else 12, 14)
        line(e + [e[0]], 7, col=P['steel'], taper=False); line(e + [e[0]], 1.6, taper=False)
def p_spring():
    pts = [(80 + k*3, 180 - k*2.2 + 16*math.sin(k*.6)) for k in range(0, 40)]
    pts = [(70 + 100*t/40 + 22*math.cos(t*.62), 160 - 50*t/40 + 22*math.sin(t*.62)*.5) for t in range(0, 41)]
    line(pts, 8, col=P['steel'], taper=False); line(pts, 1.8, taper=False)
def p_wheel():
    shape(ell(120, 150, 60, 60, 30), (0.22, 0.21, 0.25), 4.4); shape(ell(120, 150, 30, 30, 20), P['steel'], 3)
    for k in range(6): t = k*math.pi/3; line([(120, 150), (120 + 30*math.cos(t), 150 + 30*math.sin(t))], 3)
def p_key():
    shape(ell(80, 140, 30, 30, 24), P['yellow'], 4); shape(ell(80, 140, 12, 12, 12), P['pflat'] if 'pflat' in P else P['cream'], 2.4)
    shape([(108, 132), (190, 132), (190, 148), (108, 148)], P['yellow'], 3.4); for_t = [shape(rect(160 + k*14, 148, 8, 14), P['yellow'], 2) for k in range(2)]
    line([(80, 172), (100, 200)], 2); shape(T(rect(-26, 0, 60, 30), 112, 200, rot=10), P['cream'], 2.4); text('TOWER', 116, 222, 12, anchor='c', rot=10)

# ---------------- zvětšeniny ----------------
def cus():
    cstart(411, (0.86, 0.56, 0.44), P['rust'], .2); ground(400)
    line([(260, 450), (260, 300)], 14); line([(700, 450), (700, 300)], 14)
    shape(rect(80, 40, 800, 280), P['cream'], 6, sh=dict(depth=.5, sp=5, dots=300))
    text('JUNK YARD', 480, 160, 90, anchor='c', col=P['rust']); text('1 km  >>>', 480, 260, 56, anchor='c')
    fillp(rect(600, 44, 270, 90), INK, .3); crack([(120, 60), (200, 140), (160, 260)], 3)
    cfin('billboard')
    cstart(412, (0.80, 0.50, 0.46), P['plum'], .2); ground(420, (0.5, 0.42, 0.42))
    for (a, b) in (((380, 440), (480, 40)), ((580, 440), (480, 40)), ((410, 300), (550, 300)), ((430, 200), (530, 200)), ((450, 120), (510, 120))): line([a, b], 8)
    for k in range(8): line([(400 + k*10, 420 - k*45), (560 - k*10, 380 - k*45)], 3)
    glow(480, 40, 80, P['red'], 8, .15); shape(ell(480, 40, 14, 14, 14), P['red'], 3.6)
    for k in (1, 2): arc(480, 40, 30 + k*24, -60, 60, 3, a=.7); arc(480, 40, 30 + k*24, 120, 240, 3, a=.7)
    cfin('tower')
    cstart(413, (0.82, 0.54, 0.44), P['rust'], .2); ground(390)
    bus(480, 260, 2.4, -4)
    cfin('bus')
    cstart(414, P['slate3'], P['slate'], .3); ground(400)
    shape(rect(100, 60, 760, 40), P['tealD'], 5, tn=.3)
    for x in (130, 830): line([(x, 100), (x, 420)], 14)
    shape(rect(180, 300, 520, 40), P['brown2'], 5)
    shape(rect(600, 120, 200, 230), P['white'], 5); text('BUS STOP', 700, 170, 28, anchor='c')
    for k, t in enumerate(('6:40', '12:15', '23:15 LAST')): text(t, 700, 220 + k*40, 26, anchor='c', col=P['red'] if k == 2 else INK)
    cfin('stop')
    cstart(415, (0.84, 0.56, 0.44), P['rust'], .2); ground(380)
    cart = T(rect(-260, -120, 520, 220), 480, 240, rot=-6)
    for k in range(14): line(T([(-260 + k*40, -120), (-260 + k*40, 100)], 480, 240, rot=-6), 4)
    for k in range(7): line(T([(-260, -120 + k*36), (260, -120 + k*36)], 480, 240, rot=-6), 4)
    brush(cart, 6)
    for wx in (-200, 200): shape(T(ell(wx, 140, 36, 36, 20), 480, 240, rot=-6), INK, 4); shape(T(ell(wx, 140, 14, 14, 12), 480, 240, rot=-6), P['steel'], 3)
    shape(T(rect(260, -160, 40, 180), 480, 240, rot=-6), P['red'], 5)
    cfin('cart')
    cstart(416, (0.30, 0.28, 0.32), P['slate'], .3)
    shape(rect(240, 60, 480, 340), (0.25, 0.23, 0.28), 6)
    for k in range(8): line([(270 + k*60, 70), (270 + k*60, 390)], 16)
    fillp(rect(250, 70, 460, 320), INK, .4)
    for (x, y) in ((360, 230), (560, 190)): fillp(ell(x, y, 8, 6, 10), P['red']); fillp(ell(x + 30, y, 8, 6, 10), P['red'])
    cfin('sewer')
    cstart(417, P['tealD'], P['white'], .12); ground(360, ASHD); p_chain_cu(); cfin('chain')
    cstart(418, (0.80, 0.50, 0.46), P['plum'], .2); ground(390, ASHD); rat(520, 370, 2.3); cfin('rat')
    # sběrný dvůr
    cstart(421, (0.84, 0.52, 0.44), P['rust'], .2); ground(420, (0.5, 0.44, 0.40))
    line([(200, 450), (200, 60)], 26, col=P['yellow']); line([(200, 450), (200, 60)], 5); line([(140, 80), (900, 80)], 26, col=P['yellow']); line([(140, 80), (900, 80)], 5)
    for x in range(210, 900, 40): line([(x, 70), (x + 20, 92)], 2.4)
    line([(720, 92), (720, 200)], 4); shape(ell(720, 216, 70, 22, 24), P['steelD'], 5)
    shape([(600, 250), (840, 250), (860, 330), (580, 330)], P['blue'], 5, sh=dict(depth=.5, sp=5))
    cfin('crane')
    cstart(422, (0.80, 0.50, 0.46), P['plum'], .2); junk_heap(480, 450, 470, 380); cfin('junk')
    cstart(423, (0.45, 0.38, 0.38), P['plum'], .3); ground(420, (0.5, 0.44, 0.40))
    shape([(260, 440), (280, 140), (360, 40), (480, 100), (600, 40), (680, 140), (700, 440)], (0.50, 0.42, 0.38), 6, sh=dict(depth=.6, sp=5, cross=.4, dots=300))
    shape(rect(340, 280, 280, 150), P['red'], 5, tn=.3); shape(ell(480, 120, 50, 50, 24), P['steel'], 5)
    for (x, y) in ((300, 200), (660, 200), (290, 360), (670, 360)): shape(ell(x, y, 36, 36, 20), INK, 4); shape(ell(x, y, 14, 14, 12), ASHD, 2)
    text('KING', 480, 360, 50, anchor='c', col=P['cream'])
    cfin('throne')
    cstart(424, (0.82, 0.54, 0.44), P['rust'], .2); ground(430)
    for k, col in enumerate((P['red'], P['blue'], P['green'], P['cream'])):
        y = 380 - k*90; shape(T(rect(-300, -40, 600, 80), 480, y, rot=(3 if k % 2 else -3)), col, 5, sh=dict(depth=.5, sp=5, side=(-.6, .8)))
        for wx in (-200, 200): shape(T(ell(wx, 40, 30, 14, 16), 480, y, rot=(3 if k % 2 else -3)), INK, 3)
    cfin('pile')
    cstart(425, P['slate3'], P['slate'], .3); ground(420, (0.5, 0.44, 0.40))
    shape(rect(330, 40, 300, 390), P['white'], 6, sh=dict(depth=.4, sp=5, dots=200)); line([(330, 170), (630, 170)], 4); line([(590, 70), (590, 140)], 10); line([(590, 200), (590, 300)], 10)
    shape(rect(380, 190, 150, 110), (0.95, 0.95, 0.9), 3); shape(rect(400, 220, 40, 60), P['red'], 3); shape(ell(480, 260, 26, 10, 14), P['white'], 3)
    cfin('fridge')
    cstart(426, (0.84, 0.56, 0.44), P['rust'], .2); ground(420)
    shape(rect(140, 120, 680, 300), P['green'], 6, sh=dict(depth=.5, sp=5, cross=.3, dots=300)); shape(rect(140, 80, 680, 50), (0.25, 0.40, 0.30), 5)
    for x in range(180, 800, 60): line([(x, 140), (x, 400)], 3, .7)
    for _ in range(12): line([(rnd.uniform(200, 760), 90), (rnd.uniform(200, 760), 60)], 4, col=P['orange'])
    cfin('container')
    cstart(427, P['slate3'], P['slate'], .3); ground(420)
    shape(rect(300, 60, 360, 370), P['white'], 6, sh=dict(depth=.4, sp=5)); shape(ell(480, 250, 120, 120, 30), (0.35, 0.40, 0.48), 5); shape(ell(480, 250, 70, 70, 24), INK, 4)
    for x in (340, 400): shape(ell(x, 100, 16, 16, 12), P['steel'], 3)
    cfin('machine')
    cstart(428, (0.70, 0.42, 0.40), P['plum'], .25); ground(440, (0.5, 0.44, 0.40)); boss(470, 800, 1.7); cfin('boss')

def p_chain_cu():
    for k in range(12):
        x, y = 90 + k*68, 250 + (20 if k % 2 else -20)
        e = ell(x, y, 46 if k % 2 else 36, 24 if k % 2 else 36, 20)
        line(e + [e[0]], 22, col=P['steel'], taper=False); line(e + [e[0]], 4, taper=False)

if __name__ == '__main__':
    draw_stop(); draw_yard(); sprites()
    for nm, fn in (('chain', p_chain), ('spring', p_spring), ('wheel', p_wheel), ('key', p_key)): part(nm, fn)
    cus()
    print('out3 ok')
