"""Zvětšeniny předmětů (960 x 450), zobrazí se dole po klepnutí na věc. Barva pozadí podle nálady."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'cu')
os.makedirs(OUT, exist_ok=True)
W_, H_ = 960, 450

def bg_blocks(base=P['slate'], alt=P['slate2'], tint=P['navy'], ta=.28):
    for r in range(0, 9):
        for c in range(-1, 9):
            b = rect(c*130 + (65 if r % 2 else 0), r*64, 126, 60)
            fillp(b, alt if (r+c) % 3 else base); outl(b, 2.2, amp=1.4); hatch(b, 55, 9, 1.0, .35)
    fillp(rect(0, 0, W_, H_), tint, ta)
def bg_diag(col, lines_col, a=.22, step=22):
    fillp(rect(0, 0, W_, H_), col)
    for k in range(-H_, W_+H_, step): line([(k, 0), (k-H_, H_)], 1.4, a, col=lines_col)
def bg_floor():
    for r in range(4):
        for c in range(8):
            t = rect(c*130-20, r*130-40, 130, 130); fillp(t, P['teal'] if (r+c) % 2 else (0.37, 0.59, 0.62)); outl(t, 2.4, amp=1.3); hatch(t, rnd.choice((30, 60, 120)), 9, 1.0, .35)
    fillp(rect(0, 0, W_, H_), P['navy'], .22)
def low_stipple(n=900):
    stipple(rect(0, 0, W_, H_), n, 1.8, .5, bias=lambda x, y: (y/H_)**1.6)
def corners():
    shade(rect(0, 0, W_, H_), depth=.32, sp=6, cross=.55, side=(0.8, 0.6), dots=700, a=.6)
    shade(rect(0, 0, W_, H_), depth=.18, sp=7, side=(-0.8, -0.6), dots=300, a=.45)
def fin(name, vig=(480, 225, 560, 330)):
    corners()
    save(os.path.join(OUT, name + '.webp'), vig=vig, vstr=.5, quality=82)

# --- rádio
new(W_, H_, seed=31)
bg_diag(P['plum'], P['pink'])
low_stipple()
glow(560, 250, 300, P['orange'], 12, .04)
shape(rect(440, 380, 420, 22), P['brown'], 4, hat=(0, 6, 1.0, .6))
shape(rect(470, 160, 360, 220), P['orange'], 5.4, hat=(60, 8, 1.2, .5))
shape(rect(500, 190, 160, 160), P['rust'], 3.6, hat=(0, 6, 1.1, .85))
for i in range(8):
    for j in range(7): fillp(ell(518 + j*20, 206 + i*18, 4, 4, 8), INK, .85)
shape(ell(746, 262, 52, 52, 26), P['cream'], 4.6); line([(746, 262), (776, 226)], 4)
for a_ in range(0, 360, 30):
    t = math.radians(a_); line([(746+40*math.cos(t), 262+40*math.sin(t)), (746+48*math.cos(t), 262+48*math.sin(t))], 2.2)
shape(rect(700, 330, 30, 22), P['steelD'], 3); shape(rect(770, 330, 30, 22), P['steelD'], 3)
line([(800, 162), (900, 40)], 5); fillp(ell(900, 40, 9, 9, 12), P['white']); outl(ell(900, 40, 9, 9, 12), 3)
for rr in (90, 140, 190):
    arc(450, 270, rr, 145, 215, 9, P['yellow'], .95, layer='C'); arc(450, 270, rr, 145, 215, 3.6)
fin('radio')

# --- zámek / klávesnice: 900 x 720, klávesy 3 x 4 (hra na ně dává klikací plochy, displej dopisuje)
KW, KH = 900, 720
new(KW, KH, seed=32)
for r in range(0, 13):
    for c in range(-1, 9):
        b = rect(c*130 + (65 if r % 2 else 0), r*60, 126, 56)
        shape(b, P['slate2'] if (r+c) % 3 else P['slate'], 2.2, amp=1.4, sh=dict(depth=.45, sp=6, a=.6, dots=20))
fillp(rect(0, 0, KW, KH), P['navy'], .3)
glow(300, 300, 520, P['yellow'], 14, .03)
cast_ = T(rect(40, 30, 520, 660), 18, 14); fillp(cast_, P['plum'], .6); hatch(cast_, 30, 5, 1, .5)
shape(rect(40, 30, 520, 660), P['steel'], 6.4, tn=.18, sh=dict(depth=.55, sp=6, cross=.4, dots=300))
for (x, y) in ((62, 52), (538, 52), (62, 668), (538, 668)):
    shape(ell(x, y, 8, 8, 10), P['steel'], 2.6); line([(x-5, y-5), (x+5, y+5)], 2)
shape(rect(80, 60, 440, 120), P['plum'], 6, sh=dict(depth=.5, sp=4, a=.6))
fillp(rect(92, 72, 416, 96), P['navy'], .55)
glow(300, 120, 200, P['yellow'], 6, .03)
labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK']
for i, lab in enumerate(labels):
    cx, cy = 80 + (i % 3)*140, 210 + (i // 3)*120
    key = rect(cx, cy, 120, 100)
    fillp(T(key, 8, 8), INK, 1)
    col = P['red'] if lab == '<' else (P['tealL'] if lab == 'OK' else (P['yellow'] if (i % 2) else P['cream']))
    shape(key, col, 4.6, tn=.22, sh=dict(depth=.35, sp=5, a=.5))
    if lab == '<':
        shape([(cx+26, cy+50), (cx+50, cy+26), (cx+96, cy+26), (cx+96, cy+74), (cx+50, cy+74)], P['white'], 3.4)
        line([(cx+60, cy+38), (cx+84, cy+62)], 4); line([(cx+84, cy+38), (cx+60, cy+62)], 4)
    else:
        text(lab, cx + 60, cy + 70, 56 if lab != 'OK' else 46, anchor='c')
WX, WY = 760, 380
shape(ell(WX, WY, 210, 210, 48), P['steelD'], 8, sh=dict(depth=.6, sp=6, cross=.5, dots=300))
shape(ell(WX, WY, 150, 150, 40), P['steel'], 6, tn=.25, sh=dict(depth=.45, sp=6))
shape(ell(WX, WY, 44, 44, 24), P['steelD'], 6)
for a_ in range(0, 360, 60):
    t = math.radians(a_); p0 = (WX+44*math.cos(t), WY+44*math.sin(t)); p1 = (WX+205*math.cos(t), WY+205*math.sin(t))
    line([p0, p1], 26, 1, col=P['steelD'], taper=False); line([p0, p1], 5)
shape([(580, 24), (840, 24), (856, 40), (840, 96), (580, 96)], P['yellow'], 5); text('KÓD?', 610, 80, 52)
shade(rect(0, 0, KW, KH), depth=.28, sp=6, cross=.5, side=(0.8, 0.6), dots=700, a=.6)
save(os.path.join(OUT, 'keypad.webp'), vig=(400, 360, 560, 480), vstr=.45, quality=84)

# --- mapa
new(W_, H_, seed=33)
bg_blocks(tint=P['navy'], ta=.32)
glow(480, 220, 380, P['yellow'], 10, .03)
shape([(150, 40), (810, 30), (820, 420), (140, 426)], P['cream'], 6, hat=(25, 14, 1.0, .25))
line([(170, 120), (800, 110)], 1.4, .4); line([(170, 330), (806, 324)], 1.4, .4); line([(480, 44), (482, 420)], 1.4, .4)
line([(190, 370), (290, 250), (390, 300), (500, 150), (620, 210), (700, 110), (780, 90)], 6, col=P['blue'])
line([(180, 90), (320, 70), (460, 120), (640, 80), (800, 140)], 3, .8, col=P['brown'])
for (px, py) in ((290, 250), (500, 150), (700, 110), (610, 340)):
    arc(px, py, 26, 0, 360, 8, P['red'], layer='C'); arc(px, py, 26, 0, 360, 3)
    line([(px-18, py-18), (px+18, py+18)], 5, col=P['red'])
for (x, y) in ((150, 40), (810, 30), (820, 420), (140, 426)):
    shape(T(rect(-34, -14, 68, 28), x, y, rot=rnd.uniform(-30, 30)), P['yellow'], 3.4, a=.9)
text('SEKTOR 5', 220, 410, 40)
text('N', 760, 380, 44); line([(770, 340), (770, 300)], 4); line([(758, 312), (770, 296), (782, 312)], 4)
fin('map')

# --- kalendář
new(W_, H_, seed=34)
bg_blocks(base=P['slate3'], alt=P['slate'], tint=P['plum'], ta=.3)
shape(rect(300, 24, 360, 410), P['cream'], 6, hat=(25, 14, 1.0, .25))
shape(rect(300, 24, 360, 96), P['red'], 6, hat=(60, 8, 1.1, .55))
text('2051', 480, 100, 78, col=P['white'], anchor='c')
for r in range(4):
    for c in range(6):
        xx, yy = 336 + c*58, 160 + r*64
        if r*6+c < 21: line([(xx-14, yy-14), (xx+14, yy+14)], 5); line([(xx+14, yy-14), (xx-14, yy+14)], 5)
        else: outl(ell(xx, yy, 12, 12, 10), 3)
shape(ell(480, 24, 14, 14, 12), P['steelD'], 4)
fin('calendar')

# --- žárovka
new(W_, H_, seed=35)
fillp(rect(0, 0, W_, H_), P['navy']); hatch(rect(0, 0, W_, H_), 50, 12, 1.2, .35)
glow(480, 250, 420, P['yellow'], 16, .045)
glow(480, 250, 200, P['orange'], 10, .04)
line([(480, 0), (480, 160)], 5)
shape(rect(448, 140, 64, 56), P['steelD'], 5, hat=(0, 7, 1.0, .6))
for i in range(3): line([(452, 154 + i*14), (508, 150 + i*14)], 2.6)
shape(ell(480, 272, 70, 84, 30), P['yellow'], 6)
fillp(ell(458, 248, 20, 28, 14), P['white'], .9)
line([(462, 210), (470, 290), (490, 290), (498, 210)], 3.4, col=P['orange'])
for a_ in range(0, 360, 24):
    t = math.radians(a_); r2 = 190 if a_ % 48 == 0 else 150
    cline([(480+110*math.cos(t), 272+110*math.sin(t)), (480+r2*math.cos(t), 272+r2*math.sin(t))], 8, .95, col=P['yellow'])
for (mx, my) in ((660, 120), (300, 330)):
    shape(ell(mx, my, 10, 6, 10), P['cream'], 2.6); line([(mx-14, my-8), (mx, my)], 2); line([(mx+14, my-8), (mx, my)], 2)
fin('lamp')

# --- postel
new(W_, H_, seed=36)
bg_diag(P['purple'], P['pink'], .2)
shape([(60, 80), (900, 60), (920, 430), (40, 440)], P['cream'], 6, hat=(30, 14, 1.0, .2))
shape(smooth([(120, 100), (480, 84), (520, 130), (500, 250), (130, 260), (100, 180)], 5), P['white'], 5.4, hat=(70, 9, 1.1, .35))
line([(200, 160), (300, 190), (420, 150)], 3, .8)
shape([(60, 300), (520, 260), (920, 290), (930, 450), (40, 450)], P['pinkD'], 6, hat=(60, 9, 1.4, .75))
shape([(520, 260), (700, 330), (920, 290)], P['pink'], 4.4, hat=(60, 8, 1.0, .5))
line([(150, 330), (260, 360), (380, 320), (500, 380)], 3.4)
stipple(rect(0, 0, W_, H_), 500, 1.6, .5, bias=lambda x, y: (x/W_)**2)
fin('bed')

# --- stolek s vodou
new(W_, H_, seed=37)
bg_diag(P['tealD'], P['tealL'], .25)
glow(480, 200, 380, P['yellow'], 10, .035)
shape([(80, 330), (880, 316), (900, 450), (60, 450)], P['yellow'], 6, hat=(0, 12, 1.1, .3))
shape(rect(250, 70, 190, 290), P['blue'], 6, hat=(80, 9, 1.2, .65))
shape(rect(290, 30, 110, 50), P['steel'], 5)
shape(rect(310, 10, 70, 26), P['steelD'], 4)
shape(rect(276, 150, 138, 90), P['white'], 4); text('WATER', 345, 206, 32, anchor='c')
fillp(rect(262, 110, 166, 40), P['tealL'], .5)
shape([(540, 190), (680, 190), (668, 350), (552, 350)], P['cream'], 5.4, hat=(80, 10, 1.0, .25))
fillp([(546, 236), (674, 236), (668, 348), (552, 348)], P['tealL'], .7); outl([(546, 236), (674, 236)], 3, False)
line([(680, 220), (730, 240), (676, 300)], 5)
for (dx, dy) in ((760, 280), (790, 330), (720, 390)):
    shape([(dx, dy-24), (dx+12, dy), (dx, dy+12), (dx-12, dy)], P['tealL'], 3.4)
fin('table')

# --- bedna
new(W_, H_, seed=38)
bg_blocks(base=P['slate3'], alt=P['slate'], tint=P['plum'], ta=.35)
shape([(220, 120), (760, 110), (770, 420), (210, 430)], P['brown'], 6, hat=(0, 10, 1.2, .55))
for y in (200, 300): line([(214, y), (766, y - 6)], 4)
line([(230, 130), (750, 410)], 4); line([(750, 120), (230, 420)], 4)
shape([(200, 90), (780, 80), (800, 130), (190, 140)], P['rust'], 5.4, hat=(60, 8, 1.1, .6))
shape(rect(400, 230, 180, 90), P['cream'], 4.4); text('No. 5', 490, 290, 44, anchor='c')
for (x, y) in ((240, 150), (740, 140), (240, 400), (740, 396)): fillp(ell(x, y, 7, 7, 10), P['steel']); outl(ell(x, y, 7, 7, 10), 2.6)
low_stipple(700)
fin('crate')

# --- kaluž
new(W_, H_, seed=39)
bg_floor()
p = ell(480, 250, 380, 140, 40); fillp(p, P['tealL'], .9); outl(p, 5)
for k in (0.7, 0.45, 0.22): outl(ell(480, 250, 380*k, 140*k, 32), 2.6, a=.7)
glow(560, 220, 90, P['yellow'], 8, .08)
shape(ell(560, 214, 26, 30, 18), P['yellow'], 3, a=.8)
line([(330, 230), (450, 214)], 5, .8, col=P['white']); line([(600, 300), (690, 290)], 4, .7, col=P['white'])
stipple(p, 400, 1.4, .45)
fin('puddle')

# --- vlastní ruka s deníkem
new(W_, H_, seed=40)
bg_diag(P['pinkD'], P['pink'], .3)
glow(480, 220, 420, P['yellow'], 10, .035)
shape([(300, 60), (640, 40), (670, 400), (320, 430)], P['brown'], 6, hat=(45, 9, 1.2, .7))
shape([(380, 54), (420, 52), (450, 412), (408, 416)], P['red'], 4)
shape(rect(450, 96, 84, 58), P['yellow'], 4.4); text('No. 1', 492, 136, 30, anchor='c')
line([(304, 66), (300, 410)], 3, .7, col=P['cream'])
for i in range(5): line([(324+i*4, 430-i*2), (650+i*2, 396-i*3)], 1.6, .6, col=P['cream'])
shape(smooth([(640, 120), (760, 110), (900, 150), (960, 200), (960, 450), (700, 450), (650, 380)], 5), P['skin'], 5.4, hat=(70, 10, 1.1, .35))
for i in range(4):
    y = 150 + i*62
    f = smooth([(660, y), (560, y+6), (536, y+26), (556, y+46), (664, y+44)], 4)
    shape(f, P['skin'], 5, hat=(80, 8, 1.0, .25) if i % 2 else None)
    line([(560, y+12), (552, y+28)], 2.4, .7)
shape(smooth([(700, 400), (620, 380), (600, 410), (640, 440), (720, 440)], 4), P['skin'], 5)
for i in range(4):
    x = 820 + i*30
    shape([(x, 120), (x+34, 124), (x+40, 450), (x+6, 450)], P['white'], 3.6, hat=(80, 9, 1.0, .25))
fillp(ell(842, 300, 14, 20, 12), P['red'], .55)
fin('self')
print('closeups ok')
