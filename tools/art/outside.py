"""Povrch, první výprava: 1080 x 1200 px = plocha 360 x 400 (dlaždice 120 px).
Horní pás (y 0-240, 2 řádky) je obzor: zničené město, kouř, obloha. Pod ním 9 x 8 čtverců pustiny.
Souřadnice odpovídají OUT1 v episodes/out1.js. Díly (kov, drát, trubka) jsou zvlášť (art/out/*.png), aby šly sebrat.
Zvětšeniny 960 x 450 jdou do art/cu/."""
import os
from ink import *
BASE = os.path.join(os.path.dirname(__file__), '..', '..', 'art')
OUT = os.path.join(BASE, 'out'); CU = os.path.join(BASE, 'cu')
os.makedirs(OUT, exist_ok=True)
T_, WALL, W_, H_ = 120, 240, 1080, 1200
ASH, ASHD, ASHL = (0.62, 0.56, 0.50), (0.48, 0.43, 0.40), (0.74, 0.68, 0.60)
SIL = (0.36, 0.27, 0.36)

def cast(pts, dx=-18, dy=12, a=.4):
    sh = T(pts, dx, dy); fillp(sh, P['plum'], a); hatch(sh, 150, 5, 1.0, .45)
def stone(x, y, r, col=None):
    p = smooth([(x + r*math.cos(t)*rnd.uniform(.7, 1.2), y + r*.75*math.sin(t)*rnd.uniform(.7, 1.2)) for t in [i*math.pi/4 for i in range(8)]], 3)
    shape(p, col or ASHD, 2.8, tn=.45)
def crack(pts, w=3):
    line(pts, w)
    for i in range(1, len(pts)-1, 2):
        x, y = pts[i]; a_ = rnd.uniform(0, 6.28); l = rnd.uniform(14, 30)
        line([(x, y), (x+math.cos(a_)*l, y+math.sin(a_)*l)], w*.55)
def sunlight(x, y):            # slunce vpravo nahoře, stín vlevo dole
    return max(0.0, 1 - math.hypot((x-900)/900, (y-200)/900))

def draw_map():
    new(W_, H_, seed=71)
    # ---- obloha
    sky = [(0.95, 0.66, 0.40), (0.93, 0.60, 0.40), (0.88, 0.54, 0.42), (0.80, 0.50, 0.46), (0.72, 0.48, 0.50)]
    for i, c in enumerate(sky): fillp(rect(0, i*40, W_, 46), c)
    for k in range(-300, W_+300, 24): line([(k, 0), (k-200, 200)], 1.2, .16, col=P['rust'])
    glow(880, 70, 160, P['yellow'], 12, .07); shape(ell(880, 70, 42, 42, 30), P['cream'], 3.4, a=.9)
    for (cx, cy) in ((200, 50), (650, 34), (990, 140)):                         # mraky prachu
        for k in range(5): fillp(ell(cx + k*34 - 60, cy + (k % 2)*8, 50, 16, 20), (0.98, 0.78, 0.60), .35)
        line([(cx - 100, cy + 16), (cx + 120, cy + 18)], 1.6, .5)
    # ---- město (x 0-3)
    for (x, w, h, brk) in ((10, 60, 110, 1), (74, 46, 150, 0), (124, 80, 96, 1), (210, 40, 170, 1), (254, 66, 124, 0), (324, 50, 90, 1), (380, 70, 140, 1), (456, 30, 70, 0)):
        top = 220 - h
        pts = [(x, 226), (x, top + (14 if brk else 0)), (x + w*.3, top), (x + w*.5, top + (24 if brk else 0)), (x + w*.7, top + (6 if brk else 0)), (x + w, top + (30 if brk else 0)), (x + w, 226)]
        shape(pts, SIL, 3.2, sh=dict(depth=.5, sp=5, a=.55, side=(-.8, .6)))
        for wy in range(int(top) + 28, 214, 18):
            for wx in range(int(x) + 8, int(x + w) - 8, 13):
                if rnd.random() < .6: fillp(rect(wx, wy, 6, 8), INK, .75)
        if brk: line([(x + w*.5, top + 24), (x + w*.5 + 10, top + 60)], 2)
    line([(212, 52), (214, 20), (236, 10)], 2.4); line([(214, 30), (200, 24)], 1.6)         # zbytek jeřábu/antény
    # ---- kouř (x 4)
    for i, (px_, py_) in enumerate(smooth([(520, 230), (530, 170), (560, 110), (600, 60), (650, 20), (700, 0)], 4)):
        r = 14 + i*1.8
        e = ell(px_ + rnd.uniform(-6, 6), py_, r, r*.8, 14); fillp(e, (0.40, 0.36, 0.40), .85); fillp(T(e, 5, 4, .7, cx=px_, cy=py_), (0.30, 0.27, 0.32), .5)
        if i % 3 == 0: line(e[2:9], 1.8, .7)
    glow(522, 226, 40, P['orange'], 6, .12); shape([(510, 228), (520, 204), (528, 216), (536, 200), (540, 228)], P['orange'], 2.4)
    # ---- daleké kopce a horizont
    hz = [(0, 226)] + [(x, 214 + 10*math.sin(x/90)) for x in range(400, W_+60, 60)] + [(W_, 240), (0, 240)]
    fillp(hz, (0.55, 0.42, 0.42)); line([(x, 214 + 10*math.sin(x/90)) for x in range(400, W_+60, 60)], 2.6)
    # ---- zem
    fillp(rect(0, WALL, W_, H_-WALL), ASH)
    for r in range(8):
        for c in range(9):
            x, y = c*T_, WALL + r*T_; t = rect(x, y, T_, T_)
            fillp(t, ASHL if (r+c) % 2 else ASH, .55)
            lt = sunlight(x+60, y+60)
            if lt < .45: shade(t, depth=min(.9, .3 + (0.45 - lt)*1.4), sp=7, w=1.0, a=.55, side=(-.7, .7))
            else: hatch(t, rnd.choice((30, 60, 120, 150)), 12, 0.8, .2)
    for (cx, cy, rx, ry) in ((420, 980, 160, 70), (860, 1120, 140, 60), (120, 400, 90, 40)):          # popelové duny
        p = smooth([(cx + rx*math.cos(t)*rnd.uniform(.8, 1.1), cy + ry*math.sin(t)*rnd.uniform(.8, 1.1)) for t in [i*math.pi/5 for i in range(10)]], 4)
        fillp(p, ASHL, .7); stipple(p, 300, 1.4, .4)
    # ---- silnice (řádek 3: y 600-720)
    road = [(0, 596), (W_, 604), (W_, 724), (0, 716)]
    shape(road, (0.30, 0.28, 0.32), 4.6, sh=dict(depth=.5, sp=6, a=.6, side=(-.5, .9)), stp=(900, 1.5, .5))
    for k in range(0, W_, 150): shape(rect(k+20, 654, 80, 10), P['cream'], 2.2, a=.8)
    crack([(160, 600), (190, 640), (170, 680), (200, 720)], 3); crack([(700, 604), (680, 650), (720, 690)], 2.6)
    for (x0, x1) in ((300, 380), (900, 980)): fillp(smooth([(x0, 600), (x1, 604), (x1-20, 630), (x0+10, 626)], 3), ASH, .9)
    # mřížka čtverců jako v sešitě (tužkou)
    for r in range(9): line([(0, WALL + r*T_), (W_, WALL + r*T_)], 1.4, .35, taper=False, amp=1.2)
    for c in range(10): line([(c*T_, WALL), (c*T_, H_)], 1.4, .35, taper=False, amp=1.2)
    brush([(0, WALL), (W_, WALL)], 6, False, taper=False)
    # ---- domek s poklopem (x 0-1, y 0-1 -> px 0-240, 240-480)
    cast(rect(24, 270, 200, 180))
    shape(rect(24, 300, 200, 150), P['slate'], 4.6, sh=dict(depth=.7, sp=5, cross=.5, dots=120, side=(-.6, .8)))
    shape(rect(24, 270, 200, 42), P['slate2'], 4.4, tn=.3)
    shape(ell(124, 380, 46, 34, 26), P['steelD'], 4.4, tn=.3); shape(ell(124, 380, 14, 10, 14), P['steel'], 3)
    for a_ in range(0, 360, 60):
        t = math.radians(a_); line([(124+14*math.cos(t), 380+10*math.sin(t)), (124+52*math.cos(t), 380+40*math.sin(t))], 3.4)
    fillp([(24, 300), (70, 300), (24, 360)], P['rust'], .35)
    for (x, y) in ((40, 286), (208, 286)): shape(ell(x, y, 5, 5, 10), P['steel'], 2)
    # ---- cedule (x 4, y 1 -> px 480-600, 360-480)
    cast(rect(530, 390, 14, 80), -20, 10); line([(536, 470), (538, 384)], 7, col=P['steelD']); line([(536, 470), (538, 384)], 2.6)
    sg = [(486, 330), (590, 318), (596, 392), (492, 404)]
    shape(sg, P['yellow'], 4.4, tn=.25); shape(T(poly(0, 0, 26, 3), 541, 362), P['yellow'], 3.4, a=0)
    line(T(poly(0, 0, 24, 3) + [poly(0, 0, 24, 3)[0]], 541, 364), 3.4)
    text('!', 541, 374, 26, anchor='c')
    for (x, y) in ((500, 346), (580, 334)): fillp(ell(x, y, 4, 4, 8), P['rust'])
    stipple(sg, 120, 1.6, .5)
    # ---- auto na silnici (x 5-6, y 3 -> px 600-840, 600-720)
    cast(rect(616, 618, 210, 90), -22, 14)
    shape(rect(612, 616, 214, 92), P['rust'], 4.6, sh=dict(depth=.7, sp=5, cross=.45, dots=160, side=(-.6, .8)))
    shape(rect(660, 628, 110, 68), (0.55, 0.30, 0.22), 3.6, tn=.3)
    shape([(640, 630), (660, 630), (660, 694), (640, 694)], (0.45, 0.50, 0.58), 3, tn=.4)
    for k in range(4): line([(644, 634 + k*14), (656, 646 + k*14)], 1.6, col=P['white'])
    shape([(770, 630), (800, 630), (800, 694), (770, 694)], (0.45, 0.50, 0.58), 3, tn=.4)
    crack([(780, 636), (790, 660), (782, 688)], 2)
    for (wx, wy) in ((640, 612), (790, 612), (640, 712), (790, 712)): shape(rect(wx-16, wy-8, 32, 16), INK, 2)
    for _ in range(14): stone(rnd.uniform(600, 840), rnd.uniform(712, 736), rnd.uniform(2, 4), (0.55, 0.62, 0.70))
    # ---- havran na betonovém bloku (x 7, y 0 -> px 840-960, 240-360)
    cast(rect(852, 290, 96, 60), -16, 10)
    shape(rect(852, 290, 96, 60), P['slate'], 4, sh=dict(depth=.6, sp=5, dots=80, side=(-.6, .8))); shape(rect(852, 276, 96, 18), P['slate2'], 3.6)
    line([(870, 276), (868, 256)], 3, col=P['rust']); line([(930, 276), (936, 250)], 3, col=P['rust'])
    shape(smooth([(882, 276), (880, 252), (896, 236), (920, 240), (930, 258), (940, 254), (928, 276)], 4), INK, 2.6)
    shape([(896, 236), (884, 232), (898, 230)], P['yellow'], 2); fillp(ell(902, 240, 2.6, 2.6, 8), P['white'])
    # ---- mrtvý strom (x 1, y 5 -> px 120-240, 840-960)
    cast(ell(184, 930, 40, 14, 20), -30, 0, .5)
    for (pts, w) in (([(180, 940), (184, 880), (176, 830), (186, 790)], 11), ([(182, 880), (150, 852), (130, 846)], 6), ([(180, 860), (214, 834), (232, 816)], 6),
                     ([(184, 820), (200, 790), (220, 782)], 4), ([(150, 852), (140, 826)], 3), ([(214, 834), (226, 846)], 3), ([(178, 812), (160, 790)], 3)):
        line(pts, w*2.2, col=P['brown2']); line(pts, w*.45)
    shape(ell(180, 940, 22, 8, 14), P['brown2'], 3)
    # ---- popel (x 3-4, y 5): kráter s popelem, nedá se stát? jde se přes něj
    pit = smooth([(372, 862), (460, 852), (540, 870), (552, 930), (480, 952), (390, 944), (360, 900)], 4)
    shape(pit, (0.40, 0.37, 0.38), 3.6, sh=dict(depth=.8, sp=4, cross=.5, dots=200, side=(.6, -.8)))
    for _ in range(40): fillp(ell(rnd.uniform(380, 540), rnd.uniform(866, 944), rnd.uniform(3, 9), rnd.uniform(2, 5), 8), ASHL, .7)
    # ---- stopy (x 5-7, y 6 -> px 600-960, 960-1080)
    for i in range(7):
        fx, fy = 620 + i*48, 1030 - i*6 + (14 if i % 2 else -14)
        rot = -8
        sole = smooth([(-20, -8), (12, -9), (22, -2), (20, 6), (4, 8), (-20, 6)], 4)
        shape(T(sole, fx, fy, rot=rot), (0.36, 0.32, 0.34), 2.2, sh=dict(depth=.7, sp=3))
        for k in range(3): line(T([(-14 + k*10, -5), (-14 + k*10, 5)], fx, fy, rot=rot), 1.4, .7)
    # ---- drobnosti: kamení, nákupní vozík, kosti ne
    for (x, y) in ((300, 300), (330, 330), (980, 500), (1020, 530), (60, 1150), (700, 860), (960, 880)): stone(x, y, rnd.uniform(10, 18))
    shape(T(rect(-40, -24, 80, 48), 330, 1130, rot=-18), (0.6, 0.62, 0.66), 3, a=0)
    for k in range(6): line(T([(-40 + k*16, -24), (-40 + k*16, 24)], 330, 1130, rot=-18), 1.6)
    for k in range(4): line(T([(-40, -24 + k*16), (40, -24 + k*16)], 330, 1130, rot=-18), 1.6)
    # stín od slunce, tma v rozích
    for (cx, cy, rr) in ((0, 1200, 480), (0, 240, 200), (1080, 1200, 300)):
        stipple(rect(max(0, cx-rr), max(WALL, cy-rr), 2*rr, 2*rr), 1600, 1.8, .55, bias=lambda x, y, cx=cx, cy=cy, rr=rr: max(0, 1-math.hypot(x-cx, y-cy)/rr)**1.2)
    glow(900, 300, 700, P['yellow'], 14, .02)
    save(os.path.join(BASE, 'outside1.webp'), vig=(640, 560, 760, 760), vstr=.4, quality=82, paper=.05)

# ---------------- díly: samostatné obrázky 240 x 240 s průhledností ----------------
def part(name, fn):
    new(240, 240, seed=hash(name) % 100)
    fillp(ell(120, 196, 80, 20, 24), P['plum'], .35)
    fn()
    save(os.path.join(OUT, name + '.png'), mode='rgba', grain=.08)
def p_metal():
    for (dx, dy, r, c) in ((0, 0, -12, P['steel']), (14, -20, 16, P['steelD']), (-20, -36, -4, (0.62, 0.66, 0.70))):
        s = T(rect(-70, -26, 140, 52), 120 + dx, 150 + dy, rot=r)
        shape(s, c, 4.4, tn=.3, sh=dict(depth=.5, sp=5))
        for k in (-46, 0, 46): fillp(T(ell(k, 0, 4, 4, 8), 120 + dx, 150 + dy, rot=r), INK)
    fillp(T(rect(-30, -10, 50, 20), 110, 120, rot=4), P['rust'], .5)
def p_wire():
    for k in range(6): shape(ell(120, 150 - k*3, 70 - k*4, 32 - k*2, 30), P['orange'], 3.6, a=0)
    for k in range(6): line(ell(120, 150 - k*3, 70 - k*4, 32 - k*2, 30) + [ell(120, 150 - k*3, 70 - k*4, 32 - k*2, 30)[0]], 6, col=P['orange'], taper=False)
    for k in range(6): line(ell(120, 150 - k*3, 70 - k*4, 32 - k*2, 30) + [ell(120, 150 - k*3, 70 - k*4, 32 - k*2, 30)[0]], 1.8, taper=False)
    line([(190, 146), (210, 120), (200, 90), (214, 70)], 6, col=P['orange']); line([(190, 146), (210, 120), (200, 90), (214, 70)], 1.8)
def p_pipe():
    shape(T(rect(-90, -20, 180, 40), 120, 150, rot=-24), P['rust'], 4.6, sh=dict(depth=.6, sp=4, cross=.4))
    shape(T(ell(90, 0, 10, 20, 16), 120, 150, rot=-24), (0.3, 0.2, 0.18), 3.4)
    shape(T(rect(-60, -24, 16, 48), 120, 150, rot=-24), P['steelD'], 3)
    stipple(T(rect(-90, -20, 180, 40), 120, 150, rot=-24), 100, 1.8, .6)

# ---------------- zvětšeniny 960 x 450 ----------------
CW, CH = 960, 450
def cstart(seed, col, lc=None, la=.2):
    new(CW, CH, seed=seed); fillp(rect(0, 0, CW, CH), col)
    if lc:
        for k in range(-CH, CW+CH, 22): line([(k, 0), (k-CH, CH)], 1.4, la, col=lc)
def cfin(name):
    shade(rect(0, 0, CW, CH), depth=.3, sp=6, cross=.5, side=(0.8, 0.6), dots=600, a=.55)
    shade(rect(0, 0, CW, CH), depth=.16, sp=7, side=(-0.8, -0.6), dots=250, a=.4)
    save(os.path.join(CU, name + '.webp'), vig=(480, 225, 560, 330), vstr=.5, quality=82)
def ground(y0=330, col=ASH):
    shape([(0, y0), (CW, y0 - 10), (CW, CH), (0, CH)], col, 4, sh=dict(depth=.6, sp=6, dots=200))

def closeups():
    # město
    cstart(81, (0.90, 0.56, 0.42), P['rust'], .2)
    glow(760, 120, 160, P['yellow'], 10, .07); shape(ell(760, 110, 40, 40, 26), P['cream'], 3.4, a=.9)
    for (x, w, h) in ((40, 110, 250), (160, 80, 320), (250, 140, 210), (400, 70, 360), (480, 120, 260), (610, 90, 300), (710, 150, 190), (870, 80, 240)):
        top = 400 - h; pts = [(x, 410), (x, top + 30), (x + w*.35, top), (x + w*.5, top + 40), (x + w*.8, top + 10), (x + w, top + 50), (x + w, 410)]
        shape(pts, SIL, 4.4, sh=dict(depth=.55, sp=6, cross=.3, side=(-.8, .6)))
        for wy in range(int(top) + 50, 400, 30):
            for wx in range(int(x) + 12, int(x + w) - 14, 22):
                if rnd.random() < .65: shape(rect(wx, wy, 10, 14), INK if rnd.random() < .85 else P['yellow'], 1.2)
    ground(400, (0.5, 0.42, 0.40))
    cfin('city')
    # kouř
    cstart(82, (0.84, 0.52, 0.44), P['rust'], .2)
    for i, (px_, py_) in enumerate(smooth([(420, 420), (440, 330), (500, 240), (580, 160), (690, 90), (820, 30), (960, -10)], 4)):
        r = 30 + i*3.2; e = ell(px_ + rnd.uniform(-10, 10), py_, r, r*.75, 18); fillp(e, (0.36, 0.32, 0.38), .9); fillp(T(e, 10, 8, .7, cx=px_, cy=py_), (0.26, 0.23, 0.30), .6)
        stipple(e, 30, 1.6, .5)
        if i % 4 == 0: line(e[3:12], 2.4, .8)
    glow(420, 420, 120, P['orange'], 8, .1)
    for (x, h) in ((380, 60), (420, 90), (460, 50)): shape([(x-24, 440), (x, 440 - h), (x+24, 440)], P['orange'], 3, tn=.3)
    ground(430, (0.42, 0.36, 0.38))
    cfin('smoke')
    # obloha a slunce
    cstart(83, (0.95, 0.64, 0.40), P['orange'], .25)
    for i, c in enumerate([(0.95, 0.66, 0.40), (0.90, 0.58, 0.42), (0.82, 0.52, 0.46), (0.72, 0.48, 0.50)]): fillp(rect(0, i*110, CW, 120), c, .9)
    glow(480, 200, 300, P['yellow'], 14, .05); shape(ell(480, 200, 90, 90, 40), P['cream'], 4.4, tn=.15)
    for k in range(5): fillp(rect(380, 170 + k*18, 200, 6), (0.95, 0.70, 0.50), .55)
    for (cx, cy) in ((180, 110), (760, 80), (680, 330)):
        for k in range(5): fillp(ell(cx + k*44 - 90, cy + (k % 2)*10, 64, 20, 20), (0.98, 0.78, 0.60), .7)
        line([(cx - 150, cy + 26), (cx + 170, cy + 30)], 2.4, .7)
    ground(400, (0.55, 0.42, 0.42))
    cfin('sky')
    # cedule
    cstart(84, P['slate3'], P['slate'], .3)
    line([(480, 450), (484, 190)], 16, col=P['steelD']); line([(480, 450), (484, 190)], 4)
    sg = T([(-170, -110), (170, -130), (180, 100), (-160, 120)], 480, 170, rot=6)
    shape(sg, P['yellow'], 6, sh=dict(depth=.5, sp=5, dots=200))
    tri = T(poly(0, 0, 70, 3), 480, 150, rot=6); shape(tri, P['yellow'], 6, a=0)
    text('!', 480, 175, 70, anchor='c', rot=6)
    text('DANGER', 480, 255, 60, anchor='c', rot=6)
    for (x, y) in ((340, 80), (620, 66), (330, 270), (630, 252)): shape(ell(x, y, 8, 8, 10), P['steel'], 2.6)
    fillp(T(rect(60, -100, 110, 90), 480, 170, rot=6), P['rust'], .5)
    ground(400)
    cfin('sign')
    # auto
    cstart(85, (0.86, 0.56, 0.42), P['rust'], .2)
    ground(360)
    car = [(100, 380), (110, 290), (240, 270), (320, 190), (620, 190), (720, 280), (860, 296), (870, 380)]
    shape(car, P['rust'], 6, sh=dict(depth=.6, sp=5, cross=.4, dots=300))
    shape([(340, 206), (480, 206), (480, 280), (270, 282)], (0.45, 0.50, 0.58), 4, tn=.3)
    shape([(500, 206), (610, 206), (690, 280), (500, 280)], (0.45, 0.50, 0.58), 4, tn=.3)
    crack([(560, 220), (580, 250), (560, 270)], 3); crack([(420, 214), (400, 240), (430, 262)], 2.6)
    for k in range(4): line([(350 + k*30, 220), (380 + k*30, 270)], 2, .7, col=P['white'])
    for wx in (230, 720): shape(ell(wx, 380, 60, 60, 24), INK, 4); shape(ell(wx, 380, 22, 22, 14), P['steelD'], 3)
    for _ in range(30): fillp(T(poly(0, 0, rnd.uniform(4, 9), 3), rnd.uniform(300, 700), rnd.uniform(400, 440), rot=rnd.uniform(0, 120)), (0.6, 0.7, 0.78), .9)
    cfin('car')
    # strom
    cstart(86, (0.80, 0.50, 0.46), P['plum'], .2)
    ground(380)
    for (pts, w) in (([(480, 400), (488, 300), (470, 200), (490, 100)], 30), ([(486, 300), (380, 230), (330, 210)], 14), ([(478, 240), (600, 170), (660, 120)], 14),
                     ([(488, 160), (540, 90), (590, 70)], 8), ([(380, 230), (360, 170)], 6), ([(600, 170), (640, 200)], 6), ([(476, 140), (420, 90)], 7)):
        line(pts, w, col=P['brown2']); line(pts, w*.18)
    for k in range(6): line([(470 + k*4, 380), (476 + k*4, 220)], 1.4, .6)
    cfin('tree')
    # popel
    cstart(87, (0.50, 0.46, 0.46), P['slate3'], .25)
    shape([(0, 160), (CW, 140), (CW, CH), (0, CH)], ASH, 4, sh=dict(depth=.5, sp=6))
    for _ in range(260): fillp(ell(rnd.uniform(0, CW), rnd.uniform(150, CH), rnd.uniform(4, 16), rnd.uniform(2, 7), 8), rnd.choice((ASHL, ASHD, (0.4, 0.37, 0.38))), .85)
    for _ in range(80): fillp(ell(rnd.uniform(0, CW), rnd.uniform(0, 160), rnd.uniform(2, 4), rnd.uniform(2, 4), 6), ASHL, .8)
    for _ in range(60):
        x, y = rnd.uniform(0, CW), rnd.uniform(0, 300); fillp(T(poly(0, 0, rnd.uniform(4, 8), 4), x, y, rot=rnd.uniform(0, 90)), (0.86, 0.84, 0.82), .9); line([(x, y - 6), (x - 3, y - 22)], 1.2, .4)
    for (x, y) in ((300, 300), (640, 340)):
        sole = smooth([(-60, -22), (40, -26), (66, -6), (60, 18), (10, 24), (-60, 18)], 4); shape(T(sole, x, y, rot=-10), (0.40, 0.37, 0.38), 3.4, sh=dict(depth=.7, sp=4))
    cfin('ash')
    # stopy
    cstart(88, ASH, ASHD, .25)
    for _ in range(140): fillp(ell(rnd.uniform(0, CW), rnd.uniform(0, CH), rnd.uniform(3, 10), rnd.uniform(2, 5), 8), ASHL, .7)
    for i in range(5):
        fx, fy = 120 + i*180, 240 + (60 if i % 2 else -50)
        sole = smooth([(-60, -22), (40, -26), (66, -6), (60, 18), (10, 24), (-60, 18)], 4)
        shape(T(sole, fx, fy, rot=-6), (0.36, 0.32, 0.34), 4, sh=dict(depth=.7, sp=4, cross=.4))
        for k in range(5): line(T([(-50 + k*22, -18), (-50 + k*22, 16)], fx, fy, rot=-6), 2.4, .7)
    text('?', 880, 120, 80, col=P['red'])
    cfin('steps')
    # pták
    cstart(89, (0.88, 0.58, 0.44), P['rust'], .2)
    shape(rect(300, 330, 360, 120), P['slate'], 5, sh=dict(depth=.6, sp=5, dots=200)); shape(rect(300, 300, 360, 40), P['slate2'], 4.6)
    body = smooth([(400, 300), (390, 220), (420, 150), (500, 120), (560, 140), (580, 190), (640, 200), (600, 260), (560, 300)], 5)
    shape(body, INK, 4); shape(smooth([(470, 170), (560, 150), (600, 220), (520, 250)], 4), (0.24, 0.22, 0.32), 3, a=.9)
    shape([(500, 124), (450, 118), (500, 104)], P['yellow'], 3); fillp(ell(512, 126, 8, 8, 12), P['white']); fillp(ell(514, 126, 3.6, 3.6, 8), INK)
    line([(460, 300), (452, 330)], 6, col=P['orange']); line([(520, 300), (526, 330)], 6, col=P['orange'])
    cfin('bird')
    # díly
    for (name, col, fn) in (('metal', P['tealD'], p_metal_cu), ('wire', P['purple'], p_wire_cu), ('pipe', P['olive'], p_pipe_cu)):
        cstart(90 + len(name), col, P['white'], .12); ground(360, ASHD); fn(); cfin(name)
    # poklop (návrat dolů)
    cstart(95, P['slate3'], P['slate'], .3)
    shape(ell(480, 250, 300, 170, 40), P['slate'], 6, sh=dict(depth=.6, sp=5, cross=.4, dots=300))
    shape(ell(480, 250, 220, 120, 40), P['steelD'], 6, tn=.3); shape(ell(480, 250, 60, 34, 24), P['steel'], 5)
    for a_ in range(0, 360, 60):
        t = math.radians(a_); line([(480+60*math.cos(t), 250+34*math.sin(t)), (480+240*math.cos(t), 250+136*math.sin(t))], 14, col=P['steelD'], taper=False); line([(480+60*math.cos(t), 250+34*math.sin(t)), (480+240*math.cos(t), 250+136*math.sin(t))], 4)
    glow(480, 250, 120, P['yellow'], 8, .06)
    cfin('hatch')

def p_metal_cu():
    for (dx, dy, r, c) in ((0, 0, -10, P['steel']), (40, -50, 14, P['steelD']), (-50, -96, -4, (0.62, 0.66, 0.70))):
        s = T(rect(-230, -60, 460, 120), 480, 330 + dy, rot=r)
        shape(s, c, 6, tn=.3, sh=dict(depth=.5, sp=5, dots=100))
        for k in (-160, 0, 160): shape(T(ell(k, 0, 10, 10, 10), 480, 330 + dy, rot=r), INK, 2)
def p_wire_cu():
    for k in range(9):
        e = ell(480, 330 - k*8, 230 - k*10, 80 - k*4, 40)
        line(e + [e[0]], 16, col=P['orange'], taper=False); line(e + [e[0]], 3.6, taper=False)
    line([(700, 320), (780, 220), (760, 140), (820, 60)], 16, col=P['orange']); line([(700, 320), (780, 220), (760, 140), (820, 60)], 3.6)
def p_pipe_cu():
    shape(T(rect(-330, -60, 660, 120), 480, 300, rot=-12), P['rust'], 6, sh=dict(depth=.6, sp=4, cross=.4, dots=300))
    shape(T(ell(330, 0, 30, 60, 20), 480, 300, rot=-12), (0.3, 0.2, 0.18), 5)
    shape(T(rect(-200, -70, 50, 140), 480, 300, rot=-12), P['steelD'], 4.6, tn=.3)

if __name__ == '__main__':
    draw_map()
    part('metal', p_metal); part('wire', p_wire); part('pipe', p_pipe)
    closeups()
    print('outside ok')
