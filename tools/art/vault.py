"""Řez trezorem jako stránka deníku: 1080 x 1200 px = plocha 360 x 400 ve hře.
Nahoře povrch (pustina), pod zemí 3 patra po 2 místnostech, vpravo šachta s žebříkem.
Výstup: art/vault_lit.webp (všechny místnosti opravené a rozsvícené) a art/vault_dark.webp (temné, zavalené).
Hra skládá obě: základ je temný obrázek, opravené místnosti se ukážou výřezem ze světlého.
Souřadnice místností musí odpovídat vault.js (ROOMS: x, y, w, h v jednotkách hry = px / 3)."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art')
W_, H_ = 1080, 1200
new(W_, H_, seed=61)

ROWS = [(216, 288), (540, 288), (864, 288)]          # y, h pater
COLA, COLB = (36, 402), (462, 402)                   # x, w sloupců
SH = (894, 138)                                      # šachta x, w
ROOMS = {
    'bunkr': (COLA, ROWS[0]), 'dilna': (COLB, ROWS[0]),
    'kuchyne': (COLA, ROWS[1]), 'spolecenska': (COLB, ROWS[1]),
    'osetrovna': (COLA, ROWS[2]), 'archiv': (COLB, ROWS[2]),
}
EARTH = (0.43, 0.35, 0.29)

def bolt(x, y, r=5):
    shape(ell(x, y, r, r, 10), P['steel'], 2.2); fillp(ell(x-r*.3, y-r*.3, r*.35, r*.35, 6), P['white'], .8)
def stone(x, y, r, col=None):
    p = smooth([(x + r*math.cos(t)*rnd.uniform(.7, 1.2), y + r*.7*math.sin(t)*rnd.uniform(.7, 1.2)) for t in [i*math.pi/4 for i in range(8)]], 3)
    shape(p, col or (0.55, 0.48, 0.42), 2.6, tn=.45)

# ---------------- obloha a povrch ----------------
sky = [(0.93, 0.62, 0.38), (0.90, 0.56, 0.40), (0.84, 0.50, 0.44), (0.74, 0.46, 0.48)]
for i, c in enumerate(sky): fillp(rect(0, i*34, W_, 40), c)
fillp(rect(0, 0, W_, 150), P['yellow'], .08)
for k in range(-200, W_+200, 26): line([(k, 0), (k-140, 140)], 1.2, .18, col=P['rust'])
glow(250, 52, 90, P['yellow'], 8, .1); shape(ell(250, 52, 30, 30, 26), P['cream'], 3.2, a=.9)
# zničené město na obzoru
sil = (0.36, 0.27, 0.36)
for (x, w, h, brk) in ((380, 50, 70, 1), (436, 34, 96, 0), (476, 60, 58, 1), (544, 28, 110, 1), (580, 48, 74, 0), (636, 40, 52, 1), (690, 70, 88, 1), (770, 36, 60, 0)):
    top = 128 - h
    pts = [(x, 132), (x, top + (10 if brk else 0)), (x + w*.35, top), (x + w*.55, top + (18 if brk else 0)), (x + w*.75, top + (4 if brk else 0)), (x + w, top + (24 if brk else 0)), (x + w, 132)]
    shape(pts, sil, 2.6, sh=dict(depth=.5, sp=5, a=.5))
    for wy in range(int(top) + 22, 124, 16):
        for wx in range(int(x) + 8, int(x + w) - 6, 12):
            if rnd.random() < .55: fillp(rect(wx, wy, 5, 7), INK, .7)
for sx in (560, 700):                                # kouř
    p = [(sx, 30)]
    for k in range(7): p.append((sx + 18*math.sin(k*.9) + k*8, 30 - k*6))
    for r_, (px_, py_) in enumerate(smooth([(sx, 40), (sx+10, 20), (sx+30, 6), (sx+60, -4)], 3)):
        fillp(ell(px_, py_, 12 + r_*1.6, 9 + r_, 12), (0.45, 0.40, 0.44), .35)
# zem povrchu
gr = [(0, 132), (120, 126), (260, 136), (420, 128), (600, 134), (780, 126), (900, 130), (1080, 124), (1080, 176), (0, 176)]
shape(gr, (0.60, 0.50, 0.40), 4.2, sh=dict(depth=.6, sp=5, dots=200))
stipple(rect(0, 124, W_, 54), 900, 1.6, .55)
# mrtvý strom
line([(120, 132), (126, 70), (118, 40)], 7); line([(124, 92), (96, 66), (88, 56)], 4); line([(125, 78), (150, 56), (166, 52)], 4)
line([(118, 50), (104, 30)], 2.6); line([(150, 58), (160, 38)], 2.4)
# rezavý vrak
shape([(232, 132), (236, 112), (262, 104), (300, 104), (318, 116), (324, 132)], P['rust'], 3.6, sh=dict(depth=.6, sp=4, cross=.4))
shape(ell(252, 132, 9, 9, 12), INK, 2); shape(ell(306, 132, 9, 9, 12), INK, 2)
shape([(262, 108), (296, 108), (306, 118), (258, 118)], (0.45, 0.40, 0.44), 2.2)
# domek nad šachtou s poklopem
HX = SH[0] + SH[1]/2
shape([(HX-80, 132), (HX-80, 84), (HX+80, 84), (HX+80, 132)], P['slate'], 4.6, tn=.35, sh=dict(depth=.5, sp=5, dots=80))
shape(rect(HX-92, 74, 184, 16), P['slate3'], 4, tn=.4)
shape(ell(HX, 110, 26, 18, 22), P['steelD'], 4, tn=.3); shape(ell(HX, 110, 8, 6, 10), P['steel'], 2.6)
for a_ in range(0, 360, 60):
    t = math.radians(a_); line([(HX+8*math.cos(t), 110+6*math.sin(t)), (HX+30*math.cos(t), 110+22*math.sin(t))], 3)
fillp([(HX-80, 84), (HX-60, 84), (HX-80, 112)], P['rust'], .4)

# ---------------- země ----------------
fillp(rect(0, 176, W_, H_-176), EARTH)
for i, y0 in enumerate(range(200, H_, 120)):
    band = [(0, y0)] + [(x, y0 + 14*math.sin(x/170 + i)) for x in range(0, W_+60, 60)] + [(W_, y0 + 60), (0, y0 + 60)]
    fillp(band, dark(EARTH, .86 if i % 2 else .94))
    line([(x, y0 + 14*math.sin(x/170 + i)) for x in range(0, W_+60, 60)], 1.8, .5)
for k in range(-H_, W_+H_, 15): line([(k, 176), (k-1024, H_)], 1.0, .18)
stipple(rect(0, 176, W_, H_-176), 5000, 1.6, .5)
for _ in range(60): stone(rnd.uniform(0, W_), rnd.uniform(190, H_), rnd.uniform(6, 16))
for (x, y) in ((60, 190), (160, 184), (700, 186), (1000, 190)):   # kořeny
    pts = [(x, y)]
    for k in range(5): pts.append((pts[-1][0] + rnd.uniform(-14, 14), pts[-1][1] + rnd.uniform(6, 12)))
    line(pts, 2.4, .8)

# ---------------- betonové skořepiny ----------------
def shell(x, y, w, h):
    o = rect(x-18, y-18, w+36, h+36)
    shape(o, P['slate3'], 5, sh=dict(depth=.6, sp=5, cross=.5, dots=120))
    for k in range(0, int(w+36), 60): line([(x-18+k, y-18), (x-18+k, y-4)], 1.4, .6)
for (cx, cw) in (COLA, COLB):
    for (ry, rh) in ROWS: shell(cx, ry, cw, rh)
shell(SH[0], 140, SH[1], H_-170)

# ---------------- šachta s žebříkem ----------------
sx, sw = SH
fillp(rect(sx, 140, sw, H_-170), (0.22, 0.20, 0.28))
for r in range(0, 26):
    b = rect(sx, 140 + r*42, sw, 40); outl(b, 1.6, amp=1.2); hatch(b, 60, 8, 1.0, .45)
shade(rect(sx, 140, sw, H_-170), depth=.7, sp=5, cross=.5, side=(1, 0), a=.7)
for lx in (sx+38, sx+100): line([(lx, 136), (lx, H_-40)], 6, col=P['steelD'], taper=False); line([(lx, 136), (lx, H_-40)], 2.4, taper=False)
for y in range(150, H_-40, 34):
    line([(sx+38, y), (sx+100, y + 2)], 5, col=P['steel'], taper=False); line([(sx+38, y+2), (sx+100, y+4)], 1.8, taper=False)
for (ry, rh) in ROWS:                                  # nouzová světla a průchody do pater
    glow(sx + sw/2, ry + 40, 70, P['red'], 6, .06)
    shape(rect(sx + sw/2 - 12, ry + 26, 24, 18), P['red'], 3, tn=.3)
    door = rect(sx - 18, ry + rh - 130, 26, 130); fillp(door, (0.18, 0.16, 0.22)); outl(door, 3.4)
shape(smooth([(sx+10, H_-36), (sx+40, H_-70), (sx+90, H_-62), (sx+130, H_-34)], 4), (0.5, 0.44, 0.4), 3.6, sh=dict(depth=.6, sp=4, dots=80))

# ---------------- interiéry (světlá verze) ----------------
def interior(key, wall, floor=P['slate3']):
    (x, w), (y, h) = ROOMS[key]
    fillp(rect(x, y, w, h), wall)
    shape(rect(x, y+h-40, w, 40), floor, 3.4, sh=dict(depth=.7, sp=5, cross=.4))
    for k in range(0, w, 60): line([(x+k, y+h-40), (x+k-20, y+h)], 1.2, .5)
    return x, y, w, h
def lamp(cx, y, col=P['yellow'], r=150):
    line([(cx, y), (cx, y+30)], 2.6); shape(rect(cx-8, y+28, 16, 10), P['steelD'], 2.6)
    glow(cx, y+60, r, col, 12, .05); shape(ell(cx, y+48, 12, 14, 16), col, 3.2); fillp(ell(cx-3, y+44, 4, 5, 8), P['white'], .9)
def blocks(x, y, w, h, c1, c2, bw=70, bh=34, a=.45):
    for r in range(int(h // bh) + 1):
        for c in range(-1, int(w // bw) + 1):
            b = rect(x + c*bw + (bw/2 if r % 2 else 0), y + r*bh, bw - 2, bh - 2)
            S.C.save(); S.C.rectangle(x, y, w, h); S.C.clip(); fillp(b, c1 if (r+c) % 3 else c2); S.C.restore()
    for r in range(int(h // bh) + 1): line([(x, y + r*bh), (x+w, y + r*bh)], 1.2, a, taper=False)
def cast(pts, dx=10, dy=6, a=.35):
    sh_ = T(pts, dx, dy); fillp(sh_, P['navy'], a); hatch(sh_, 30, 5, 1.0, .4)

# Můj pokoj: postel, stolek s vodou, rádio, mapa, žárovka, poklop vpravo
x, y, w, h = interior('bunkr', P['slate2'], P['teal'])
blocks(x, y, w, h-40, P['slate2'], P['slate'])
lamp(x+190, y, r=170)
shape(rect(x+22, y+40, 96, 70), P['cream'], 3.2); line([(x+30, y+92), (x+56, y+64), (x+80, y+84), (x+108, y+56)], 2.4, col=P['blue'])
arc(x+56, y+64, 8, 0, 360, 2.6, P['red'], layer='C'); arc(x+108, y+56, 8, 0, 360, 2.6, P['red'], layer='C')
shape(rect(x+240, y+86, 100, 8), P['brown'], 3); shape(rect(x+254, y+46, 76, 40), P['orange'], 3.4, tn=.3); shape(ell(x+312, y+66, 10, 10, 14), P['cream'], 2.4)
for i in range(3):
    for j in range(3): fillp(ell(x+266 + j*9, y+56 + i*9, 2, 2, 6), INK)
cast(rect(x+20, y+h-96, 150, 56))
shape(rect(x+20, y+h-96, 150, 26), P['cream'], 3.4); shape(rect(x+20, y+h-110, 40, 22), P['white'], 3); shape(rect(x+60, y+h-102, 110, 20), P['pinkD'], 3.2, sh=dict(depth=.6, sp=4))
for lx in (x+24, x+164): shape(rect(lx, y+h-70, 6, 30), P['brown'], 2.4)
shape(rect(x+200, y+h-84, 54, 8), P['yellow'], 3); shape(rect(x+206, y+h-76, 6, 36), P['brown'], 2.2); shape(rect(x+242, y+h-76, 6, 36), P['brown'], 2.2)
shape(rect(x+212, y+h-112, 16, 28), P['blue'], 2.6)
fr = rect(x+w-78, y+h-170, 66, 130); fillp(fr, P['yellow'])
S.C.save(); path(S.C, fr, True); S.C.clip()
for k in range(-6, 14): fillp([(x+w-78 + k*16, y+h-170), (x+w-70 + k*16, y+h-170), (x+w-70 + k*16 - 130, y+h-40), (x+w-78 + k*16 - 130, y+h-40)], INK, .85)
S.C.restore(); outl(fr, 3.4)
shape(rect(x+w-68, y+h-160, 46, 120), P['steel'], 3.6, tn=.3); shape(ell(x+w-45, y+h-100, 14, 14, 16), P['steelD'], 3)

# Dílna: ponk, nástěnka s nářadím, svěrák, ozubené kolo, bedna s nářadím
x, y, w, h = interior('dilna', P['olive'], P['brown2'])
blocks(x, y, w, h-40, P['olive'], P['oliveD'], a=.35)
shape(rect(x+40, y+46, 200, 110), P['cream'], 3.4, stp=(160, 1.2, .5))
for (px_, py_) in [(x+50+i*24, y+56+j*24) for i in range(8) for j in range(4)]: fillp(ell(px_, py_, 1.6, 1.6, 6), INK, .7)
shape([(x+66, y+64), (x+76, y+64), (x+76, y+120), (x+66, y+120)], P['brown'], 2.4); shape(rect(x+56, y+60, 30, 14), P['steelD'], 2.6)   # kladivo
shape([(x+110, y+62), (x+118, y+62), (x+118, y+140), (x+110, y+140)], P['steel'], 2.4); shape(ell(x+114, y+60, 12, 9, 12), P['steel'], 2.4)   # klíč
shape([(x+150, y+66), (x+200, y+66), (x+200, y+96), (x+150, y+110)], P['steel'], 2.4); shape(rect(x+200, y+66, 22, 16), P['brown'], 2.4)   # pila
for k in range(8): line([(x+152 + k*6, y+110 - k*1.8), (x+155 + k*6, y+104 - k*1.8)], 1.2)
shape(rect(x+170, y+118, 50, 20), P['red'], 2.6)
lamp(x+262, y, P['orange'], 170)
g = poly(x+330, y+86, 40, 10); gg = []
for i, p in enumerate(g):
    a_ = math.atan2(p[1]-(y+86), p[0]-(x+330)); gg += [(x+330+48*math.cos(a_-.13), y+86+48*math.sin(a_-.13)), (x+330+48*math.cos(a_+.13), y+86+48*math.sin(a_+.13)), (x+330+36*math.cos(a_+.3), y+86+36*math.sin(a_+.3))]
shape(gg, P['steelD'], 3, tn=.3); shape(ell(x+330, y+86, 12, 12, 14), P['olive'], 2.6)
cast(rect(x+30, y+h-110, 250, 70))
shape(rect(x+30, y+h-110, 250, 18), P['brown'], 3.6, hat=(0, 6, 1, .5))
for lx in (x+40, x+260): shape(rect(lx, y+h-92, 12, 52), P['brown2'], 2.6)
shape(rect(x+200, y+h-138, 40, 28), P['steelD'], 3); shape(rect(x+190, y+h-146, 60, 10), P['steel'], 2.6)
shape(rect(x+70, y+h-130, 60, 20), P['white'], 2.6); line([(x+76, y+h-122), (x+120, y+h-122)], 1.4)
shape(rect(x+300, y+h-80, 70, 40), P['red'], 3.4, tn=.3); shape(rect(x+322, y+h-90, 26, 12), P['steelD'], 2.4, a=0)

# Kuchyně: kachlíky, sporák s hrncem, police s konzervami, stůl
x, y, w, h = interior('kuchyne', P['cream'], P['rust'])
for r in range(0, h-40, 30):
    for c in range(0, w, 30): outl(rect(x+c, y+r, 30, 30), 1.0, .35, amp=.5)
lamp(x+210, y, P['yellow'], 170)
for sy in (y+60, y+120):
    shape(rect(x+24, sy, 150, 8), P['brown'], 3)
    for i, col in enumerate((P['red'], P['blue'], P['red'], P['green'], P['yellow'])):
        shape(rect(x+30 + i*28, sy-30, 20, 30), col, 2.4, tn=.3); line([(x+30 + i*28, sy-20), (x+50 + i*28, sy-20)], 1.2, col=P['white'])
for (hx_, r_) in ((x+260, 18), (x+300, 22), (x+344, 16)):
    line([(hx_, y+40), (hx_, y+60)], 2); shape(ell(hx_, y+60+r_, r_, r_, 18), P['steelD'], 2.8, tn=.4)
cast(rect(x+220, y+h-120, 120, 80))
shape(rect(x+220, y+h-120, 120, 80), P['steel'], 3.6, tn=.3, sh=dict(depth=.5, sp=5)); shape(rect(x+236, y+h-100, 88, 40), INK, 2.6)
glow(x+280, y+h-80, 30, P['orange'], 5, .12)
shape(rect(x+240, y+h-156, 70, 36), P['steelD'], 3.2, tn=.3); line([(x+236, y+h-148), (x+226, y+h-152)], 3)
for k in range(3):
    sx_ = x+256 + k*18; line([(sx_, y+h-164), (sx_+8, y+h-180), (sx_, y+h-196), (sx_+6, y+h-210)], 2.2, .6, col=P['white'])
shape(rect(x+30, y+h-90, 140, 12), P['brown'], 3.2); shape(rect(x+40, y+h-78, 8, 38), P['brown2'], 2.2); shape(rect(x+152, y+h-78, 8, 38), P['brown2'], 2.2)
shape(ell(x+80, y+h-96, 16, 5, 12), P['white'], 2.2); shape(ell(x+124, y+h-96, 16, 5, 12), P['white'], 2.2)
shape([(x+176, y+h-130), (x+184, y+h-130), (x+188, y+h-40), (x+180, y+h-40)], P['brown2'], 2.2); shape(rect(x+176, y+h-90, 34, 8), P['brown'], 2.4)

# Společenská místnost: pruhovaná tapeta, gauč, koberec, stolek s hrnky, lampa, police s knihami, kytka, obraz
x, y, w, h = interior('spolecenska', P['purple'], P['brown'])
for k in range(0, w, 26): fillp(rect(x+k, y, 10, h-40), P['plum'], .45)
glow(x+300, y+h-140, 160, P['yellow'], 12, .05)
shape(rect(x+140, y+40, 90, 64), P['brown'], 3.4); shape(rect(x+150, y+50, 70, 44), P['tealL'], 2.6, tn=.3)
shape([(x+160, y+90), (x+180, y+66), (x+200, y+84), (x+212, y+74), (x+212, y+90)], P['green'], 1.8)
shape(rect(x+20, y+40, 100, 160), P['brown2'], 3.4)
for sy in (y+80, y+120, y+160):
    line([(x+20, sy), (x+120, sy)], 3)
    xx = x+26
    while xx < x+112:
        bw_ = rnd.choice((8, 10, 12)); shape(rect(xx, sy-rnd.choice((28, 32, 34)), bw_, 30), rnd.choice((P['red'], P['yellow'], P['teal'], P['cream'])), 1.8); xx += bw_ + 2
shape(smooth([(x+80, y+h-40), (x+340, y+h-40), (x+330, y+h-30), (x+90, y+h-30)], 2), P['red'], 2.4, a=.9)
cast(rect(x+120, y+h-118, 180, 78))
shape(rect(x+120, y+h-118, 180, 50), P['teal'], 3.6, sh=dict(depth=.6, sp=5)); shape(rect(x+110, y+h-96, 200, 40), P['tealD'], 3.6, tn=.3)
shape(rect(x+104, y+h-110, 26, 56), P['teal'], 3.2); shape(rect(x+290, y+h-110, 26, 56), P['teal'], 3.2)
shape(rect(x+160, y+h-112, 40, 26), P['pink'], 2.6)
line([(x+330, y+h-40), (x+330, y+h-170)], 3); shape([(x+312, y+h-170), (x+348, y+h-170), (x+340, y+h-200), (x+320, y+h-200)], P['yellow'], 3)
shape(ell(x+372, y+h-56, 16, 16, 14), P['brown'], 2.6)
for a_ in (-60, -90, -120, -30, -150): t = math.radians(a_); shape(ell(x+372 + 22*math.cos(t), y+h-80 + 18*math.sin(t), 10, 5, 10, a_), P['green'], 2)

# Ošetřovna: lůžko, závěs, stojan s infuzí, skříňka s křížem, monitor
x, y, w, h = interior('osetrovna', P['tealL'], P['slate'])
blocks(x, y, w, h-40, P['tealL'], (0.55, 0.78, 0.74), a=.3)
lamp(x+200, y, P['white'], 160)
line([(x+20, y+30), (x+170, y+30)], 3)
for k in range(6): shape([(x+24 + k*24, y+32), (x+44 + k*24, y+32), (x+42 + k*24, y+200), (x+22 + k*24, y+204)], P['white'] if k % 2 else P['cream'], 2.2)
cast(rect(x+180, y+h-100, 170, 60))
shape(rect(x+180, y+h-100, 170, 20), P['white'], 3.4); shape(rect(x+180, y+h-110, 40, 14), P['white'], 2.6)
for lx in (x+186, x+340): shape(rect(lx, y+h-80, 6, 40), P['steel'], 2.2)
line([(x+372, y+h-40), (x+372, y+h-200)], 3); line([(x+356, y+h-200), (x+388, y+h-200)], 3)
shape([(x+360, y+h-196), (x+384, y+h-196), (x+382, y+h-160), (x+362, y+h-160)], P['cream'], 2.6); line([(x+372, y+h-160), (x+352, y+h-110), (x+330, y+h-104)], 1.6)
shape(rect(x+240, y+50, 110, 70), P['white'], 3.2); shape([(x+288, y+62), (x+302, y+62), (x+302, y+78), (x+318, y+78), (x+318, y+92), (x+302, y+92), (x+302, y+108), (x+288, y+108), (x+288, y+92), (x+272, y+92), (x+272, y+78), (x+288, y+78)], P['red'], 2.2)
shape(rect(x+250, y+140, 70, 44), INK, 3); line([(x+256, y+164), (x+272, y+164), (x+280, y+148), (x+288, y+176), (x+296, y+164), (x+314, y+164)], 2.2, col=P['green'])

# Archiv: vysoké police s krabicemi a šanony, stůl s promítačkou, kotouče filmu
x, y, w, h = interior('archiv', P['brown'], P['brown2'])
blocks(x, y, w, h-40, P['brown'], (0.36, 0.25, 0.17), a=.3)
lamp(x+290, y, P['yellow'], 150)
for sxx in (x+20,):
    shape(rect(sxx, y+20, 100, h-60), P['brown2'], 3.4)
    for sy in range(y+70, y+h-40, 50):
        line([(sxx, sy), (sxx+100, sy)], 3)
        xx = sxx+6
        while xx < sxx+90:
            if rnd.random() < .5:
                shape(rect(xx, sy-34, 28, 34), P['cream'], 2, tn=.3); line([(xx+6, sy-20), (xx+22, sy-20)], 1.2); xx += 30
            else:
                shape(rect(xx, sy-40, 10, 40), rnd.choice((P['red'], P['blue'], P['olive'], P['yellow'])), 1.8); xx += 12
cast(rect(x+250, y+h-100, 130, 60))
shape(rect(x+250, y+h-100, 130, 14), P['brown2'], 3.2); shape(rect(x+258, y+h-86, 8, 46), P['brown2'], 2.2); shape(rect(x+364, y+h-86, 8, 46), P['brown2'], 2.2)
# počítač: skříň s cívkami a monitor s klávesnicí na stole
shape(rect(x+136, y+30, 100, h-70), (0.50, 0.52, 0.56), 3.6, sh=dict(depth=.5, sp=5))
for cy_ in (y+80, y+150):
    shape(ell(x+186, cy_, 30, 30, 20), P['steel'], 3); shape(ell(x+186, cy_, 8, 8, 10), INK, 1.6)
    for a_ in (0, 2.1, 4.2): line([(x+186, cy_), (x+186 + 26*math.cos(a_), cy_ + 26*math.sin(a_))], 1.8)
for k in range(4): shape(ell(x+156 + k*20, y+200, 5, 5, 8), (P['red'], P['yellow'], P['green'], P['red'])[k], 1.4)
shape(rrect(x+262, y+h-196, 104, 80, 10), P['cream'], 3.4, tn=.25); shape(rect(x+272, y+h-186, 84, 56), (0.12, 0.20, 0.16), 2.6)
glow(x+314, y+h-158, 60, P['yellow'], 5, .07)
for k in range(3): line([(x+280, y+h-174 + k*12), (x+280 + (56, 40, 24)[k], y+h-174 + k*12)], 2.4, col=P['yellow'])
shape([(x+300, y+h-116), (x+328, y+h-116), (x+334, y+h-104), (x+294, y+h-104)], P['steelD'], 2.4)
shape(rrect(x+262, y+h-110, 100, 12, 4), P['cream'], 2.6)
for k in range(3): shape(ell(x+290, y+h-48 - k*8, 26, 6, 16), P['steelD'], 2.2)

# hrany místností a dveře mezi nimi
for key, ((x, w), (y, h)) in ROOMS.items():
    outl(rect(x, y, w, h), 4.4)
for (ry, rh) in ROWS:
    d = rect(COLA[0] + COLA[1] - 6, ry + rh - 130, 36, 130); fillp(d, (0.18, 0.16, 0.22)); outl(d, 3.4)
    shade(d, depth=1, sp=4, a=.6)

fillp(rect(0, 0, W_, H_), P['yellow'], .03)
save(os.path.join(OUT, 'vault_lit.webp'), vig=(540, 600, 760, 800), vstr=.38, quality=84, paper=.05)

# ---------------- temná verze: tma, sutiny, pavučiny ----------------
for key, ((x, w), (y, h)) in ROOMS.items():
    if key == 'bunkr': continue
    r = rect(x+2, y+2, w-4, h-4)
    fillp(r, (0.10, 0.09, 0.15), .84)
    hatch(r, 50, 7, 1.1, .55); hatch(r, 120, 9, 1.0, .4)
    stipple(r, 900, 1.6, .5)
    # spadlý trám
    bx0 = x + rnd.uniform(40, 140)
    shape([(bx0, y+4), (bx0+26, y+4), (bx0+180, y+h-44), (bx0+150, y+h-40)], (0.33, 0.30, 0.34), 3.4, sh=dict(depth=.8, sp=4, cross=.4))
    # hromada sutin
    side = rnd.choice((0, 1)); px0 = x + (w - 170 if side else 30)
    for _ in range(14): stone(px0 + rnd.uniform(0, 140), y + h - 44 - rnd.uniform(0, 50)*rnd.random(), rnd.uniform(8, 20), (0.35, 0.32, 0.36))
    # pavučina v rohu
    cx_, cy_ = (x+6, y+6) if side else (x+w-6, y+6); sg = 1 if side else -1
    for a_ in (0, 22, 45, 68, 90):
        t = math.radians(a_); line([(cx_, cy_), (cx_ + sg*70*math.cos(t), cy_ + 70*math.sin(t))], 1.2, .7, col=P['cream'])
    for rr in (24, 44, 64): line([(cx_ + sg*rr*math.cos(math.radians(a_)), cy_ + rr*math.sin(math.radians(a_))) for a_ in range(0, 91, 15)], 1.0, .6, col=P['cream'])
    # prasklina
    cx0 = x + rnd.uniform(w*.4, w*.8)
    line([(cx0, y+4), (cx0+12, y+40), (cx0-8, y+70), (cx0+6, y+110)], 2.6)
    outl(rect(x, y, w, h), 4.4)
save(os.path.join(OUT, 'vault_dark.webp'), vig=(540, 600, 760, 800), vstr=.38, quality=84, paper=.05)
print('vault ok')
