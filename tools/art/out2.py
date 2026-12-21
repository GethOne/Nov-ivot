"""Povrch 2: benzínka u silnice. 1080 x 1200 px, dlaždice 120 px, obzor 2 řádky (y 0-240).
Souřadnice odpovídají OUT2 v episodes/out2.js. Díly (baterie, lano, šrouby) zvlášť v art/out/, zvětšeniny v art/cu/."""
import os
from outside import *          # ink + pomocné funkce a cesty (BASE, OUT, CU, ASH...)

def draw_map():
    new(W_, H_, seed=72)
    sky = [(0.93, 0.62, 0.40), (0.90, 0.57, 0.41), (0.85, 0.52, 0.44), (0.78, 0.49, 0.47), (0.70, 0.47, 0.50)]
    for i, c in enumerate(sky): fillp(rect(0, i*40, W_, 46), c)
    for k in range(-300, W_+300, 24): line([(k, 0), (k-200, 200)], 1.2, .16, col=P['rust'])
    for (cx, cy) in ((300, 40), (840, 60)):
        for k in range(5): fillp(ell(cx + k*34 - 60, cy + (k % 2)*8, 50, 16, 20), (0.98, 0.78, 0.60), .35)
        line([(cx - 100, cy + 16), (cx + 120, cy + 18)], 1.6, .5)
    # kopce a větrná elektrárna (x 5-8)
    hz = [(560, 240)] + [(x, 190 + 22*math.sin(x/110)) for x in range(560, W_+60, 40)] + [(W_, 240)]
    shape(hz, (0.55, 0.42, 0.42), 3, sh=dict(depth=.5, sp=5, a=.5))
    line([(860, 200), (866, 60)], 7, col=P['cream']); line([(860, 200), (866, 60)], 2.4)
    shape(ell(866, 60, 7, 7, 10), P['cream'], 2.4)
    for (a_, l) in ((-80, 70), (40, 64)): t = math.radians(a_); shape([(866, 60), (866 + l*math.cos(t) - 6, 60 + l*math.sin(t)), (866 + l*math.cos(t) + 6, 60 + l*math.sin(t) + 4)], P['cream'], 2.4)
    shape([(890, 200), (930, 186), (960, 196), (940, 204)], P['cream'], 2.4)            # utržená lopatka na zemi
    # benzínka: budova obchodu (x 0-4)
    shape([(20, 236), (20, 96), (560, 96), (560, 236)], P['cream'], 4.6, sh=dict(depth=.5, sp=5, dots=200, side=(-.6, .8)))
    shape(rect(10, 70, 560, 34), P['red'], 4.2, tn=.35); text('GAS', 290, 96, 30, anchor='c', col=P['cream'])
    for x in range(40, 540, 100):                                                       # výlohy, rozbité
        w = rect(x, 120, 80, 80); shape(w, (0.25, 0.24, 0.30), 3.4)
        crack([(x+10, 124), (x+40, 160), (x+30, 196)], 2.4)
        if x == 240: fillp(rect(x+2, 122, 76, 76), INK, .7); shape(rect(x+20, 140, 40, 60), P['brown2'], 2.6)
    fillp(rect(20, 210, 540, 26), ASH, .6); stipple(rect(20, 96, 540, 140), 700, 1.6, .5)
    # zem
    fillp(rect(0, WALL, W_, H_-WALL), ASH)
    for r in range(8):
        for c in range(9):
            x, y = c*T_, WALL + r*T_; t = rect(x, y, T_, T_)
            fillp(t, ASHL if (r+c) % 2 else ASH, .55)
            lt = sunlight(x+60, y+60)
            if lt < .45: shade(t, depth=min(.9, .3 + (0.45 - lt)*1.4), sp=7, w=1.0, a=.55, side=(-.7, .7))
            else: hatch(t, rnd.choice((30, 60, 120, 150)), 12, 0.8, .2)
    # betonová plocha benzínky (řádky 0-2)
    shape([(0, 240), (W_, 240), (W_, 590), (0, 590)], (0.66, 0.64, 0.62), 3.4, sh=dict(depth=.35, sp=7, a=.4, side=(-.6, .8)), stp=(700, 1.4, .4))
    for x in range(0, W_, 180): line([(x, 240), (x, 590)], 1.6, .5)
    crack([(380, 260), (420, 330), (400, 400), (440, 470)], 2.6); crack([(760, 420), (800, 470), (780, 560)], 2.2)
    # silnice (řádek 3)
    road = [(0, 596), (W_, 600), (W_, 722), (0, 718)]
    shape(road, (0.30, 0.28, 0.32), 4.6, sh=dict(depth=.5, sp=6, a=.6, side=(-.5, .9)), stp=(900, 1.5, .5))
    for k in range(0, W_, 150): shape(rect(k+40, 654, 80, 10), P['cream'], 2.2, a=.8)
    crack([(560, 604), (590, 650), (570, 700)], 2.6)
    for r in range(9): line([(0, WALL + r*T_), (W_, WALL + r*T_)], 1.4, .35, taper=False, amp=1.2)
    for c in range(10): line([(c*T_, WALL), (c*T_, H_)], 1.4, .35, taper=False, amp=1.2)
    brush([(0, WALL), (W_, WALL)], 6, False, taper=False)
    # ostrůvek se stojany (x 2-3, y 1 -> px 240-480, 360-480)
    cast(rect(250, 370, 220, 100))
    shape(rrect(250, 400, 220, 66, 20), (0.6, 0.6, 0.62), 4, tn=.3)
    for px_ in (282, 392):
        shape(rect(px_, 340, 56, 92), P['red'], 4.2, sh=dict(depth=.5, sp=5, side=(-.6, .8)))
        shape(rect(px_ + 8, 350, 40, 24), P['cream'], 2.6); line([(px_ + 14, 362), (px_ + 40, 362)], 1.6)
        line([(px_ + 56, 380), (px_ + 74, 390), (px_ + 70, 420)], 4, col=INK)
        shape(rect(px_ + 64, 414, 14, 20), P['steelD'], 2.2)
    # police s konzervami (x 6-7, y 1)
    cast(rect(730, 360, 200, 90))
    shape(rect(730, 350, 200, 96), P['brown2'], 4.4, sh=dict(depth=.5, sp=5, side=(-.6, .8)))
    for sy in (378, 418):
        line([(730, sy + 10), (930, sy + 10)], 3)
        for i, col in enumerate((P['red'], P['blue'], P['green'], P['red'], P['yellow'], P['blue'])):
            if i in (2, 5) and sy == 418: continue
            shape(rect(742 + i*30, sy - 16, 22, 26), col, 2.4, tn=.3); line([(742 + i*30, sy - 6), (764 + i*30, sy - 6)], 1.2, col=P['white'])
    # krabička se šrouby je samostatný díl (x 5, y 0)
    # sud s olejem (x 1, y 5 -> px 120-240, 840-960)
    cast(ell(180, 930, 46, 18, 20), -26, 6, .5)
    shape(rect(136, 846, 88, 92), P['blue'], 4.4, sh=dict(depth=.6, sp=5, cross=.4, side=(-.6, .8)))
    shape(ell(180, 846, 44, 14, 24), (0.22, 0.24, 0.34), 3.6); fillp(ell(184, 848, 26, 8, 16), INK)
    for y in (870, 910): line([(136, y), (224, y)], 2.6)
    fillp(smooth([(200, 940), (260, 950), (290, 980), (220, 990), (180, 960)], 3), INK, .85)       # rozlitý olej
    # ohniště (x 4, y 5 -> px 480-600, 840-960)
    for k in range(9):
        t = k * 2*math.pi/9; stone(540 + 44*math.cos(t), 904 + 30*math.sin(t), 12, (0.45, 0.42, 0.42))
    fillp(ell(540, 904, 34, 22, 20), (0.25, 0.22, 0.24)); stipple(ell(540, 904, 34, 22, 20), 120, 1.6, .8, col=P['orange'])
    for (a, b) in (((516, 914), (566, 892)), ((520, 892), (564, 916))): line([a, b], 8, col=P['brown2']); line([a, b], 2.4)
    glow(540, 900, 40, P['orange'], 5, .1)
    line([(520, 880), (512, 860), (522, 840)], 1.6, .5, col=P['white']); line([(552, 878), (560, 856)], 1.6, .5, col=P['white'])
    shape(rect(584, 870, 36, 26), P['steelD'], 3, tn=.3); line([(584, 874), (572, 866)], 2.4)                         # hrnec
    # pneumatiky (x 8, y 5 -> px 960-1080, 840-960)
    for (cx, cy) in ((1010, 920), (1020, 880), (1000, 850)):
        shape(ell(cx, cy, 46, 22, 26), (0.22, 0.21, 0.25), 4); shape(ell(cx, cy, 20, 9, 16), ASHD, 2.4)
        for k in range(8): t = k*math.pi/4; line([(cx + 34*math.cos(t), cy + 16*math.sin(t)), (cx + 44*math.cos(t), cy + 21*math.sin(t))], 1.6, col=P['white'], a=.4)
    # stopy pokračují (od západu k ohništi)
    for i in range(6):
        fx, fy = 60 + i*70, 790 + (10 if i % 2 else -10) + i*16
        sole = smooth([(-20, -8), (12, -9), (22, -2), (20, 6), (4, 8), (-20, 6)], 4)
        shape(T(sole, fx, fy, rot=14), (0.36, 0.32, 0.34), 2.2, sh=dict(depth=.7, sp=3))
    for (x, y) in ((640, 1080), (900, 1120), (300, 1150), (980, 760)): stone(x, y, rnd.uniform(10, 18))
    for (cx, cy, rr) in ((0, 1200, 480), (1080, 1200, 300)):
        stipple(rect(max(0, cx-rr), max(WALL, cy-rr), 2*rr, 2*rr), 1400, 1.8, .55, bias=lambda x, y, cx=cx, cy=cy, rr=rr: max(0, 1-math.hypot(x-cx, y-cy)/rr)**1.2)
    save(os.path.join(BASE, 'outside2.webp'), vig=(640, 560, 760, 760), vstr=.4, quality=82, paper=.05)

def p_battery():
    shape(T(rect(-60, -40, 120, 80), 120, 150, rot=-8), (0.25, 0.25, 0.30), 4.4, sh=dict(depth=.5, sp=5))
    shape(T(rect(-60, -40, 120, 22), 120, 150, rot=-8), P['yellow'], 3.4)
    for dx in (-30, 30): shape(T(rect(dx - 9, -56, 18, 16), 120, 150, rot=-8), P['steel'] if dx < 0 else P['red'], 2.6)
    text('+', *T([(30, -2)], 120, 150, rot=-8)[0], 22, anchor='c', col=P['red'])
def p_rope():
    for k in range(5):
        e = ell(120, 150 - k*5, 70 - k*7, 30 - k*3, 30)
        line(e + [e[0]], 10, col=(0.78, 0.66, 0.42), taper=False); line(e + [e[0]], 2, taper=False)
        for j in range(0, 30, 3): line([e[j], e[(j+1) % 30]], 1.2, .6)
    line([(186, 150), (206, 128), (196, 96)], 10, col=(0.78, 0.66, 0.42)); line([(186, 150), (206, 128), (196, 96)], 2)
def p_screws():
    shape(T(rect(-56, -30, 112, 60), 120, 156, rot=6), P['brown'], 4.4, tn=.3, sh=dict(depth=.5, sp=5))
    shape(T(rect(-50, -24, 100, 48), 120, 150, rot=6), (0.35, 0.25, 0.18), 3)
    for _ in range(16):
        x, y = rnd.uniform(78, 162), rnd.uniform(130, 172); a_ = rnd.uniform(0, 180)
        line(T([(-12, 0), (12, 0)], x, y, rot=a_), 4, col=P['steel'], taper=False); line(T([(-12, 0), (12, 0)], x, y, rot=a_), 1.2, taper=False)
        shape(T(ell(-13, 0, 4, 4, 8), x, y, rot=a_), P['steel'], 1.4)

def closeups2():
    cstart(201, (0.90, 0.58, 0.42), P['rust'], .2)               # obchod
    shape([(40, 450), (40, 120), (920, 120), (920, 450)], P['cream'], 6, sh=dict(depth=.5, sp=6, dots=400))
    shape(rect(20, 70, 920, 70), P['red'], 5, tn=.35); text('GAS', 480, 124, 60, anchor='c', col=P['cream'])
    for x in (80, 300, 620):
        w = rect(x, 170, 200, 200); shape(w, (0.22, 0.21, 0.27), 4.6)
        crack([(x+30, 176), (x+100, 260), (x+70, 360)], 3.4); crack([(x+180, 180), (x+120, 240)], 2.6)
    shape(rect(520, 200, 80, 250), P['brown2'], 4.6); fillp(rect(530, 210, 60, 230), INK, .6)
    text('OPEN', 140, 300, 30, anchor='c', col=P['red'], rot=-8)
    cfin('shop')
    cstart(202, (0.86, 0.56, 0.44), P['rust'], .2)               # větrník
    shape([(0, 330), (300, 290), (600, 310), (960, 280), (960, 450), (0, 450)], (0.55, 0.42, 0.42), 5, sh=dict(depth=.5, sp=6))
    line([(480, 420), (490, 90)], 22, col=P['cream']); line([(480, 420), (490, 90)], 4)
    shape(ell(490, 90, 18, 18, 14), P['cream'], 3.6)
    for (a_, l) in ((-100, 150), (20, 140)): t = math.radians(a_); shape([(490, 90), (490 + l*math.cos(t) - 14, 90 + l*math.sin(t)), (490 + l*math.cos(t) + 14, 90 + l*math.sin(t) + 8)], P['cream'], 4, sh=dict(depth=.4, sp=5))
    shape([(620, 400), (760, 360), (820, 380), (700, 420)], P['cream'], 4, sh=dict(depth=.4, sp=5))
    for k in range(6): line([(100 + k*60, 60 + k*10), (160 + k*60, 66 + k*10)], 2, .5)
    cfin('wind')
    cstart(203, P['slate3'], P['slate'], .3)                     # stojan
    ground(400, (0.6, 0.6, 0.62))
    shape(rect(330, 60, 300, 350), P['red'], 6, sh=dict(depth=.5, sp=5, dots=300))
    shape(rect(370, 100, 220, 110), P['cream'], 4); text('0.00', 480, 175, 48, anchor='c')
    line([(630, 260), (720, 300), (700, 420)], 14, col=INK); shape(rect(680, 400, 50, 50), P['steelD'], 4)
    fillp(rect(330, 300, 300, 50), P['rust'], .5)
    cfin('pump')
    cstart(204, P['brown'], (0.3, 0.2, 0.15), .3)                # police
    for sy in (170, 330):
        shape(rect(40, sy, 880, 20), P['brown2'], 4.4)
        for i, col in enumerate((P['red'], P['blue'], P['green'], P['red'], P['yellow'], P['blue'], P['green'])):
            if sy == 330 and i in (1, 4, 6): continue
            x = 80 + i*120
            shape(rect(x, sy - 110, 84, 110), col, 4, sh=dict(depth=.4, sp=5)); shape(rect(x, sy - 76, 84, 40), P['cream'], 3)
            line([(x + 12, sy - 58), (x + 70, sy - 58)], 2)
    shape(rect(820, 230, 70, 60), P['white'], 3.4); text('SALT', 855, 268, 18, anchor='c')
    cfin('shelf')
    cstart(205, (0.82, 0.54, 0.44), P['rust'], .2)               # pneumatiky
    ground(380)
    for (cx, cy, r) in ((320, 320, 150), (620, 300, 140), (470, 180, 130)):
        shape(ell(cx, cy, r, r*.55, 40), (0.20, 0.19, 0.24), 6); shape(ell(cx, cy, r*.45, r*.24, 26), ASHD, 4)
        for k in range(16): t = k*math.pi/8; line([(cx + r*.8*math.cos(t), cy + r*.44*math.sin(t)), (cx + r*.98*math.cos(t), cy + r*.54*math.sin(t))], 3, col=P['white'], a=.35)
    cfin('tire')
    cstart(206, P['slate3'], P['slate'], .3)                     # sud
    ground(380)
    shape(rect(320, 80, 320, 340), P['blue'], 6, sh=dict(depth=.6, sp=5, cross=.4, dots=300))
    shape(ell(480, 80, 160, 40, 40), (0.2, 0.22, 0.32), 5); fillp(ell(490, 86, 90, 20, 30), INK)
    for y in (180, 300): line([(320, y), (640, y)], 5)
    fillp(smooth([(560, 420), (760, 430), (860, 450), (600, 450)], 3), INK, .9)
    text('OIL', 480, 260, 54, anchor='c', col=P['cream'])
    cfin('barrel')
    cstart(207, (0.40, 0.33, 0.36), P['plum'], .3)               # ohniště
    ground(300, (0.5, 0.46, 0.46))
    for k in range(12):
        t = k*2*math.pi/12; stone(480 + 300*math.cos(t), 360 + 90*math.sin(t), 40, (0.45, 0.42, 0.42))
    fillp(ell(480, 360, 260, 70, 40), (0.22, 0.20, 0.22)); stipple(ell(480, 360, 240, 60, 40), 900, 2.4, .9, col=P['orange'])
    for (a, b) in (((300, 390), (660, 320)), ((320, 320), (640, 400))): line([a, b], 34, col=P['brown2']); line([a, b], 5)
    glow(480, 350, 160, P['orange'], 8, .1)
    for x in (400, 480, 560): line([(x, 300), (x - 20, 220), (x + 10, 140), (x - 10, 60)], 3, .5, col=P['white'])
    shape(rect(700, 220, 160, 110), P['steelD'], 5, tn=.3); line([(700, 236), (650, 210)], 6)
    cfin('fire')
    for (name, col, fn) in (('battery', P['tealD'], cu_battery), ('rope', P['purple'], cu_rope), ('screws', P['olive'], cu_screws)):
        cstart(210 + len(name), col, P['white'], .12); ground(360, ASHD); fn(); cfin(name)

def cu_battery():
    shape(T(rect(-230, -130, 460, 260), 480, 280, rot=-5), (0.22, 0.22, 0.27), 6, sh=dict(depth=.5, sp=5, dots=200))
    shape(T(rect(-230, -130, 460, 70), 480, 280, rot=-5), P['yellow'], 5)
    for dx, c in ((-120, P['steel']), (120, P['red'])): shape(T(rect(dx - 30, -180, 60, 50), 480, 280, rot=-5), c, 4)
    text('12V', *T([(0, 40)], 480, 280, rot=-5)[0], 60, anchor='c', col=P['cream'], rot=-5)
def cu_rope():
    for k in range(7):
        e = ell(480, 330 - k*12, 260 - k*22, 90 - k*8, 40)
        line(e + [e[0]], 30, col=(0.78, 0.66, 0.42), taper=False); line(e + [e[0]], 4, taper=False)
        for j in range(0, 40, 2): line([e[j], e[(j+1) % 40]], 2, .6)
    line([(720, 320), (800, 220), (770, 120), (840, 40)], 30, col=(0.78, 0.66, 0.42)); line([(720, 320), (800, 220), (770, 120), (840, 40)], 4)
def cu_screws():
    shape(rect(200, 200, 560, 220), P['brown'], 6, sh=dict(depth=.5, sp=5))
    fillp(rect(220, 220, 520, 180), (0.35, 0.25, 0.18))
    for _ in range(40):
        x, y = rnd.uniform(240, 720), rnd.uniform(220, 400); a_ = rnd.uniform(0, 180)
        nail = rnd.random() < .5
        line(T([(-40, 0), (40, 0)], x, y, rot=a_), 10, col=P['steel'], taper=False); line(T([(-40, 0), (40, 0)], x, y, rot=a_), 2.4, taper=False)
        shape(T(ell(-42, 0, 10 if nail else 12, 10 if nail else 12, 10), x, y, rot=a_), P['steel'], 2.4)
        if not nail:
            for k in range(-30, 40, 10): line(T([(k, -6), (k + 4, 6)], x, y, rot=a_), 1.4)

if __name__ == '__main__':
    draw_map()
    for nm, fn in (('battery', p_battery), ('rope', p_rope), ('screws', p_screws)): part(nm, fn)
    closeups2()
    print('out2 ok')
