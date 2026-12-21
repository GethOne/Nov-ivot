"""Bunkr pro hru: 1080 x 1200 px = herní plocha 360 x 400 (dlaždice 40 -> 120 px).
Zeď: y 0-240 (2 řádky), podlaha: 9 x 8 dlaždic od y 240. Souřadnice předmětů odpovídají ROOM1 v episodes/ep1.js.
Kresba: plochá barva + štětcová tuš, šrafy a tečky ve stínech, světlo jedné žárovky."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art')
T_ = 120; WALL = 240; W_, H_ = 1080, 1200
new(W_, H_, seed=21)
BX, BY = 420, 140                     # žárovka
def lightf(x, y):                      # 1 = u žárovky, 0 = ve tmě
    return max(0.0, 1 - math.hypot((x-430)/560, (y-560)/430))
def darkbias(x, y): return (1 - lightf(x, y))**1.6

def box(x, y, w, h, d, top, front, tsh=None, fsh=None):
    """předmět shora s předním čelem (čelo je ve stínu)"""
    fr = shape(rect(x, y+h, w, d), front, 4.2, sh=fsh or dict(depth=.9, sp=5, cross=.4, dots=80))
    tp = shape(rect(x, y, w, h), top, 4.2, sh=tsh)
    return tp, fr
def cast(pts, dx=16, dy=12, a=.42):
    sh = T(pts, dx, dy); fillp(sh, P['navy'], a); hatch(sh, 30, 5, 1.0, .45)
def bolt(x, y, r=5):
    shape(ell(x, y, r, r, 10), P['steel'], 2.2); fillp(ell(x-r*.3, y-r*.3, r*.35, r*.35, 6), P['white'], .8)
def crack(pts, w=3):
    line(pts, w)
    for i in range(1, len(pts)-1, 2):
        x, y = pts[i]; a_ = rnd.uniform(0, 6.28); l = rnd.uniform(14, 30)
        line([(x, y), (x+math.cos(a_)*l, y+math.sin(a_)*l)], w*.55)
def stain(cx, cy, rx, ry, col, a=.35):
    p = smooth([(cx + rx*math.cos(t)*rnd.uniform(.7, 1.15), cy + ry*math.sin(t)*rnd.uniform(.7, 1.15)) for t in [i*math.pi/5 for i in range(10)]], 4)
    fillp(p, col, a); stipple(p, int(rx*ry/40), 1.3, .35)

fillp(rect(0, 0, W_, H_), P['slate3'])
# ---------------- zadní zeď z betonových bloků ----------------
for r in range(4):
    y = r*60
    for c in range(-1, 10):
        x = c*120 + (60 if r % 2 else 0)
        b = rect(x+1, y+1, 116, 56)
        base = P['slate2'] if (r*7+c) % 4 else P['slate']
        shape(b, base, 2.4, amp=1.5, sh=dict(depth=.42 + .3*darkbias(x+60, y+30), sp=6, w=1.0, a=.75, dots=30))
        for _ in range(4):   # póry betonu
            px_, py_ = x + rnd.uniform(10, 106), y + rnd.uniform(8, 48)
            fillp(ell(px_, py_, rnd.uniform(1, 2.4), rnd.uniform(.8, 1.8), 6), INK, .5)
        if rnd.random() < .25: line([(x + rnd.uniform(20, 90), y+2), (x + rnd.uniform(20, 90), y + rnd.uniform(14, 30))], 1.6)
fillp(rect(0, 0, W_, WALL), P['navy'], 0.2)
for sx in (150, 330, 610, 760):          # stékající rez a vlhkost pod potrubím
    st = [(sx-8, 58), (sx+10, 58), (sx+7, 58 + rnd.uniform(60, 130)), (sx-4, 58 + rnd.uniform(80, 150))]
    fillp(smooth(st, 3), P['rust'], .28)
for i in range(10): fillp(rect(0, WALL-8-i*6, W_, 8+i*6), P['plum'], 0.05)
stipple(rect(0, WALL-70, W_, 70), 1400, 1.5, .65, bias=lambda x, y: ((y-(WALL-70))/70)**1.3)
for (x0, x1) in ((0, 170), (910, 1080)):  # tma v horních rozích zdi
    shade(rect(x0, 0, x1-x0, WALL), depth=.9, sp=5, cross=.7, side=((-1, 0) if x0 == 0 else (1, 0)), dots=300, a=.8)
for g in range(4):                        # čárky na zdi: někdo tu počítal dny
    gx = 250 + g*30
    for k in range(4): line([(gx + k*5, 160), (gx + k*5 + 1, 186)], 2.2, .9)
    line([(gx-3, 182), (gx + 22, 162)], 2.2, .9)
line([(0, 68), (180, 70), (260, 64), (400, 66), (418, 62)], 3.2)     # kabel ke světlu
line([(430, 66), (560, 70), (600, 80), (612, 120)], 3)               # a k rádiu
for yy, col in ((22, P['teal']), (48, P['tealL'])):                   # potrubí
    shape(rect(-10, yy-10, W_+20, 20), col, 4.2, tn=.45)
    line([(0, yy-5), (W_, yy-5)], 2.2, .55, col=P['white'])
for bx in (120, 470, 790):
    shape(rect(bx, 6, 16, 58), P['steel'], 3.4, tn=.4)
    bolt(bx+8, 16, 3.5); bolt(bx+8, 54, 3.5)
shape(rect(266, 10, 30, 50), P['steelD'], 3.4, sh=dict(depth=.6, sp=4))
shape(rect(276, 60, 10, 14), P['steel'], 2.4)

# ---------------- podlaha ----------------
for r in range(8):
    for c in range(9):
        x, y = c*T_, WALL + r*T_
        t = rect(x, y, T_, T_)
        base = P['teal'] if (r+c) % 2 else (0.37, 0.59, 0.62)
        fillp(t, base)
        db = darkbias(x+60, y+60)
        if db > .15: shade(t, depth=min(.95, .25 + db*.8), sp=6, w=1.0, a=.7, cross=.5 if db > .6 else 0, dots=int(60*db))
        else: hatch(t, rnd.choice((30, 60, 120, 150)), 11, 0.8, 0.22)
        if rnd.random() < .3:   # odštípnutý roh
            cx, cy = (x, y) if rnd.random() < .5 else (x+T_, y+T_)
            sgn = 1 if cx == x else -1
            chip = [(cx, cy), (cx + sgn*rnd.uniform(14, 26), cy), (cx, cy + sgn*rnd.uniform(14, 26))]
            fillp(chip, P['slate3']); outl(chip, 2)
for r in range(9):   # spáry se špínou
    y = WALL + r*T_
    line([(0, y), (W_, y)], 2.6, amp=1.4, taper=False); stipple(rect(0, y-4, W_, 8), 260, 1.3, .6)
for c in range(10):
    x = c*T_
    line([(x, WALL), (x, H_)], 2.6, amp=1.4, taper=False); stipple(rect(x-4, WALL, 8, H_-WALL), 240, 1.3, .6)
fillp(rect(0, WALL, W_, H_-WALL), P['navy'], 0.16)
for i in range(10): fillp(rect(0, WALL, W_, 8+i*9), P['plum'], 0.06)
stipple(rect(0, WALL, W_, 110), 1600, 1.6, .6, bias=lambda x, y: (1-(y-WALL)/110)**1.5)
stain(700, 900, 70, 40, P['tealD'], .4); stain(180, 1080, 90, 50, P['slate3'], .4); stain(980, 1120, 80, 60, P['plum'], .35)
for (cx, cy, rr) in ((0, 1200, 380), (1080, 1200, 420), (1080, 260, 260), (0, 260, 200)):
    stipple(rect(max(0, cx-rr), max(WALL, cy-rr), 2*rr, 2*rr), 1800, 1.8, .6, bias=lambda x, y, cx=cx, cy=cy, rr=rr: max(0, 1-math.hypot(x-cx, y-cy)/rr)**1.2)
for (a_, b_) in ((0, 18), (W_-18, W_)):
    shape(rect(a_, WALL, b_-a_, H_-WALL), P['slate3'], 4.6, sh=dict(depth=1, sp=4, cross=.8))
shape(rect(-4, H_-16, W_+8, 22), P['plum'], 4.8, sh=dict(depth=1, sp=4, cross=.6))
brush([(0, WALL), (W_, WALL)], 7, False, taper=False)
glow(430, 560, 400, P['yellow'], 18, 0.03, .62)
glow(430, 560, 220, P['orange'], 12, 0.024, .62)

# ---------------- předměty na zdi ----------------
# mapa (x0-1)
shape(rect(22, 72, 200, 146), P['cream'], 4.4, sh=dict(depth=.35, sp=6, a=.5))
for k in range(1, 4): line([(22 + k*50, 76), (22 + k*50, 214)], 1.2, .35)
for k in range(1, 3): line([(26, 72 + k*48), (218, 72 + k*48)], 1.2, .35)
line([(40, 100), (96, 86), (150, 112), (212, 88)], 2, .8, col=P['brown'])
line([(46, 130), (90, 120), (130, 140), (190, 124)], 1.4, .6, col=P['brown'])
line([(36, 176), (78, 122), (118, 158), (160, 104), (196, 132), (210, 96)], 3.6, col=P['blue'])
for (px, py) in ((80, 126), (160, 106), (184, 172)):
    arc(px, py, 12, 0, 360, 4.2, P['red'], layer='C'); arc(px, py, 13, 0, 360, 1.6)
    line([(px-7, py-7), (px+7, py+7)], 2.6, col=P['red'])
text('?', 196, 150, 30, col=P['red'])
for (x, y) in ((22, 72), (222, 72)):
    shape(T(rect(-18, -8, 36, 16), x, y, rot=rnd.uniform(-35, 35)), P['yellow'], 2.4, a=.85)
text('SEKTOR 5', 40, 210, 20)
# žárovka (x3)
glow(BX, BY+6, 150, P['yellow'], 16, 0.045)
shape(rect(BX-10, BY-30, 20, 18), P['steelD'], 3.6, tn=.4)
for i in range(3): line([(BX-8, BY-26 + i*5), (BX+8, BY-28 + i*5)], 1.4)
shape(ell(BX, BY+8, 22, 26, 20), P['yellow'], 4.2, tn=.25)
fillp(ell(BX-6, BY+1, 7, 10, 10), P['white'], .95)
line([(BX-6, BY-6), (BX-2, BY+16), (BX+3, BY+16), (BX+6, BY-6)], 1.6, col=P['orange'])
for a_ in range(0, 360, 30):
    t = math.radians(a_); r2 = 62 if a_ % 60 == 0 else 48
    cline([(BX+36*math.cos(t), BY+8+36*math.sin(t)), (BX+r2*math.cos(t), BY+8+r2*math.sin(t))], 3.4, .95, col=P['yellow'])
# rádio na poličce (x4-5)
shape(rect(500, 200, 200, 12), P['brown'], 3.8, tn=.4)
for bx in (516, 670): shape([(bx, 212), (bx+14, 212), (bx, 236)], P['steelD'], 3)
cast(rect(520, 124, 150, 76), 10, 8, .35)
shape(rect(520, 124, 150, 76), P['orange'], 4.6, tn=.28, sh=dict(depth=.5, sp=5, cross=.4, dots=60))
shape(rect(534, 138, 62, 48), P['rust'], 3, sh=dict(depth=1, sp=3.5, a=.8))
for i in range(5):
    for j in range(4): fillp(ell(542 + i*11, 146 + j*11, 2.2, 2.2, 6), INK, .8)
shape(ell(632, 160, 22, 22, 18), P['cream'], 3.6, tn=.3); line([(632, 160), (646, 146)], 2.8)
for a_ in range(0, 360, 45):
    t = math.radians(a_); line([(632+16*math.cos(t), 160+16*math.sin(t)), (632+20*math.cos(t), 160+20*math.sin(t))], 1.4, taper=False)
shape(rect(610, 186, 14, 8), P['steelD'], 2); shape(rect(636, 186, 14, 8), P['steelD'], 2)
line([(662, 126), (704, 70)], 3.4); shape(ell(704, 70, 5, 5, 10), P['white'], 2.4)
for rr in (20, 34, 48): arc(512, 160, rr, 150, 210, 2.6, a=.8)
# kalendář (x6)
cast(rect(738, 70, 86, 120), 8, 6, .3)
shape(rect(738, 70, 86, 120), P['cream'], 4.2, sh=dict(depth=.3, sp=6, a=.5))
shape(rect(738, 70, 86, 26), P['red'], 4.2, tn=.3)
text('2051', 781, 92, 21, col=P['white'], anchor='c')
for r in range(4):
    for c_ in range(4):
        xx, yy = 752+c_*19, 112+r*19
        if (r*4+c_) < 13: line([(xx-5, yy-5), (xx+5, yy+5)], 2.4, taper=False); line([(xx+5, yy-5), (xx-5, yy+5)], 2.4, taper=False)
        else: outl(ell(xx, yy, 4, 4, 8), 1.8)
shape(ell(781, 70, 5, 5, 8), P['steelD'], 2)
# poklop s kolem (x7-8), varovné pruhy, klávesnice
DX, DY, DW, DH = 892, 44, 162, WALL-44
fr = rect(DX-16, DY-14, DW+32, DH+14)
fillp(fr, P['yellow'])
S.C.save(); path(S.C, fr, True); S.C.clip()
for k in range(-10, 30):
    x0 = DX-16 + k*24
    fillp([(x0, DY-14), (x0+12, DY-14), (x0+12-260, DY+DH), (x0-260, DY+DH)], INK, .85)
S.C.restore(); outl(fr, 4.6)
shape(rect(DX, DY, DW, DH), P['steel'], 4.8, tn=.3, sh=dict(depth=.55, sp=5, cross=.4, dots=120))
shape(rect(DX+14, DY+12, DW-28, 50), P['steelD'], 2.8, a=.45); shape(rect(DX+14, DY+DH-60, DW-28, 50), P['steelD'], 2.8, a=.45)
WX, WY = DX+DW/2, DY+DH/2+2
shape(ell(WX, WY, 40, 40, 26), P['steelD'], 5.4, sh=dict(depth=.6, sp=4)); shape(ell(WX, WY, 13, 13, 14), P['steel'], 4.2)
for a_ in range(0, 360, 60):
    t = math.radians(a_); p0 = (WX+13*math.cos(t), WY+13*math.sin(t)); p1 = (WX+56*math.cos(t), WY+56*math.sin(t))
    line([p0, p1], 8, 1, col=P['steelD'], taper=False); line([p0, p1], 2.6)
for i in range(6):
    for xx in (DX+8, DX+DW-8): bolt(xx, DY+16+i*32, 4)
fillp([(DX+4, DY+DH-34), (DX+56, DY+DH-34), (DX+36, DY+DH-4), (DX+4, DY+DH-4)], P['rust'], .5)
stipple(rect(DX+4, DY+DH-50, DW-8, 48), 300, 1.4, .6, bias=lambda x, y: (y-(DY+DH-50))/50)
glow(860, 130, 40, P['red'], 6, .06)
shape(rect(844, 104, 32, 52), P['plum'], 4); shape(rect(849, 109, 22, 11), P['red'], 2.2)
for r in range(3):
    for c_ in range(2): fillp(rect(849+c_*12, 125+r*9, 9, 6), P['yellow']); outl(rect(849+c_*12, 125+r*9, 9, 6), 1.2)
line([(860, 156), (858, 200), (870, 238)], 2.2)

# ---------------- předměty na podlaze ----------------
# postel (x0-1, y1-3 -> px 0-240, 360-720)
cast(rect(26, 384, 192, 322), 20, 14, .45)
shape(rect(18, 372, 12, 90), P['brown'], 3.8, tn=.4); shape(rect(214, 372, 12, 90), P['brown'], 3.8, tn=.4)
box(26, 384, 192, 300, 22, P['cream'], P['brown'], tsh=dict(depth=.3, sp=7, a=.4))
shape(smooth([(40, 398), (204, 396), (206, 462), (40, 466)], 3), P['white'], 4, tn=.3, sh=dict(depth=.45, sp=5))
line([(70, 420), (110, 432), (150, 424)], 2, .7)
bl = [(40, 500), (110, 524), (160, 506), (204, 514), (206, 676), (38, 680)]
shape(bl, P['pinkD'], 4.6, sh=dict(depth=.75, sp=5, cross=.45, dots=140))
for k in range(4): line([(48 + k*40, 530 + k*6), (70 + k*44, 660)], 1.8, .7)
shape([(40, 500), (88, 508), (40, 548)], P['pink'], 3.2, sh=dict(depth=.5, sp=5))
shape(rect(150, 640, 40, 26), P['olive'], 2.6, sh=dict(depth=.6, sp=4))
# stolek s kanystrem vody (x3, y1 -> px 360-480, 360-480)
cast(rect(370, 404, 100, 90), 18, 12, .45)
box(370, 404, 100, 54, 22, P['yellow'], P['brown'], tsh=dict(depth=.35, sp=6, a=.6))
for k in range(3): line([(376, 414 + k*14), (464, 412 + k*14)], 1.2, .5, col=P['brown'])
shape(rect(376, 480, 12, 26), P['brown'], 3.4, tn=.5); shape(rect(452, 480, 12, 26), P['brown'], 3.4, tn=.5)
shape(rect(384, 362, 34, 52), P['blue'], 4.2, tn=.35, sh=dict(depth=.5, sp=4, dots=40))
shape(rect(388, 378, 26, 16), P['white'], 2.2); shape(rect(390, 350, 22, 14), P['steel'], 3.4)
shape([(428, 400), (458, 400), (455, 432), (431, 432)], P['cream'], 3.6, tn=.3); line([(458, 408), (470, 414), (456, 424)], 3)
fillp(ell(443, 403, 14, 4, 12), P['tealL'], .9)
# bedna (x8, y3 -> px 960-1080, 600-720)
cast(rect(972, 610, 94, 104), 16, 12, .45)
box(972, 610, 94, 72, 32, P['brown'], P['rust'], tsh=dict(depth=.4, sp=5, a=.7))
for k in range(1, 3): line([(972, 610 + k*24), (1066, 610 + k*24)], 2.2, taper=False)
line([(980, 626), (1058, 674)], 2.2, .8); line([(1058, 626), (980, 674)], 2.2, .8)
shape(rect(990, 690, 30, 18), P['cream'], 2.4); text('5', 1005, 706, 16, anchor='c')
for (x, y) in ((978, 616), (1060, 616), (978, 676), (1060, 676)): bolt(x, y, 3)
# kaluž (x6-7, y6 -> px 720-960, 960-1080)
pud = ell(842, 1022, 104, 34, 30); fillp(pud, P['tealL'], .92); outl(pud, 3.6)
for k in (0.68, 0.42): outl(ell(842, 1022, 104*k, 34*k, 24), 1.5, a=.7)
glow(860, 1014, 30, P['yellow'], 5, .12)
stipple(pud, 200, 1.2, .5)
line([(806, 1014), (840, 1008)], 3.4, .9, col=P['white'])
# praskliny, kamení, smetí
crack([(420, 820), (446, 868), (430, 916), (470, 966), (456, 1020)], 3)
crack([(140, 960), (176, 990), (160, 1040), (180, 1080)], 2.6)
crack([(640, 300), (660, 330), (650, 352)], 2.2)
for (rx, ry) in ((250, 1090), (270, 1110), (238, 1118), (700, 800), (620, 1130), (1000, 900)):
    shape(smooth([(rx-14, ry+6), (rx-6, ry-9), (rx+10, ry-7), (rx+14, ry+6)], 4), P['slate3'], 3.2, tn=.4)
shape(smooth([(560, 1100), (600, 1090), (612, 1120), (590, 1140), (556, 1130)], 4), P['cream'], 3, sh=dict(depth=.5, sp=4))
line([(570, 1104), (590, 1126)], 1.6); line([(598, 1100), (580, 1132)], 1.6)
shape(T(rect(-18, -10, 36, 20), 300, 820, rot=20), P['red'], 3, tn=.35); shape(T(ell(18, 0, 4, 10, 10), 300, 820, rot=20), P['steel'], 2)
save(os.path.join(OUT, 'room.webp'), vig=(540, 560, 720, 720), vstr=0.45, quality=82, paper=.05)
print('room ok')
