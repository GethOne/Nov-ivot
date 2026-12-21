"""Komiks cesty z trezoru ven: 5 panelů. Bubliny a titulky dodává hra (HTML), tady je jen kresba.
p1 450 x 660 (šachta zespodu), p2 a p3 600 x 315 (poklop, oči), p4 1080 x 600 (pustina), p5 1080 x 360 (Hello?)."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'comic')
os.makedirs(OUT, exist_ok=True)
# postava z man.py (bez kreslení spritů)
NS = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'man.py')}
src = open(os.path.join(os.path.dirname(__file__), 'man.py')).read().split("for view, fn in")[0]
exec(src, NS)
def place(cx, by, sc): NS['CX'], NS['BY'], NS['SC'] = cx, by, sc
def fin(name, vig, vstr=.5):
    save(os.path.join(OUT, name + '.webp'), vig=vig, vstr=vstr, quality=84)

# ---------- 1: žebřík v šachtě, pohled zespodu, nahoře světlo ----------
W_, H_ = 450, 660
new(W_, H_, seed=101)
fillp(rect(0, 0, W_, H_), (0.18, 0.16, 0.24))
VX, VY = 225, 40                                  # úběžník
for k in range(0, 12):                            # stěny šachty v perspektivě
    y = H_ - (k**1.6)*14
    if y < 70: break
    s = (y - VY)/(H_ - VY)
    line([(VX - 300*s, y), (VX + 300*s, y)], 1.6, .55)
for x in (-300, -150, 0, 150, 300): line([(VX + x, H_), (VX + x*0.05, VY + 20)], 1.4, .45)
shade(rect(0, 0, W_, H_), depth=.6, sp=5, cross=.5, side=(-1, 0), a=.7); shade(rect(0, 0, W_, H_), depth=.6, sp=5, cross=.5, side=(1, 0), a=.7)
glow(VX, VY + 14, 160, P['yellow'], 12, .06)
shape(rect(VX - 22, VY, 44, 30), P['cream'], 3)                 # světlo nahoře
for a_ in range(200, 341, 20):
    t = math.radians(a_); cline([(VX + 30*math.cos(t), VY + 14 + 30*math.sin(t)), (VX + 70*math.cos(t), VY + 14 + 70*math.sin(t))], 2.6, .8, col=P['yellow'])
for lx in (-80, 80):                                            # žebřík
    line([(VX + lx*1.6, H_), (VX + lx*0.18, VY + 34)], 9, col=P['steelD'], taper=False); line([(VX + lx*1.6, H_), (VX + lx*0.18, VY + 34)], 2.6, taper=False)
for k in range(14):
    t = (k/14)**1.5; y = H_ - t*(H_ - VY - 40); s = (y - VY)/(H_ - VY)
    line([(VX - 128*s - 2, y), (VX + 128*s + 2, y)], 7*s + 2, col=P['steel'], taper=False); line([(VX - 128*s, y + 2), (VX + 128*s, y + 2)], 1.6*s + .6, taper=False)
# postava zezadu, ruce nahoře na příčce
place(225, 650, 0.62)
TT, X, Y = NS['TT'], NS['X'], NS['Y']
NS['boot_front'](-46, 0, True); NS['boot_front'](46, 60, True)
NS['leg_front'](-43, 0); NS['leg_front'](43, 60)
for sx in (-1, 1):
    shape(TT([(sx*70, -390), (sx*96, -400), (sx*134, -520), (sx*124, -600), (sx*96, -596), (sx*92, -520)]), P['olive'], 3.8, sm=True, hat=(75, 7, 1.2, .8))
    shape(TT(ell(sx*112, -620, 18, 22, 14)), P['skin'], 3.2)
for i in range(3): line(TT([(-128, -578 + i*8), (-98, -580 + i*8)]), 3.2, 1, col=P['white'])
shape(TT([(-92, -404), (92, -404), (96, -252), (102, -108), (-102, -108), (-96, -252)]), P['olive'], 4, sm=True, hat=(60, 7, 1.3, .85))
line(TT([(0, -250), (0, -110)]), 3)
shape(TT(ell(0, -410, 54, 20, 26)), P['rust'], 3.8, hat=(20, 6, 1.1, .8))
shape(TT([(-14, -404), (16, -404), (22, -350), (2, -344), (-10, -360)]), P['red'], 3.4, hat=(70, 6, 1.2, .8))
NS['head_back'](X(0), Y(-490), 0.62)
fin('p1', (225, 300, 300, 420), .6)

# ---------- 2: ruce tlačí poklop, škvíra světla ----------
W_, H_ = 600, 315
new(W_, H_, seed=102)
fillp(rect(0, 0, W_, H_), (0.20, 0.18, 0.26))
for k in range(-H_, W_ + H_, 16): line([(k, 0), (k - H_, H_)], 1.2, .3)
hatch_ = [(0, 0), (W_, 0), (W_, 120), (0, 140)]
shape(hatch_, P['steelD'], 5, tn=.3, sh=dict(depth=.5, sp=5, cross=.4, dots=200))
for x in range(40, W_, 90): shape(ell(x, 40, 9, 9, 10), P['steel'], 2.4)
glow(300, 136, 260, P['yellow'], 10, .07)
fillp([(0, 140), (W_, 120), (W_, 134), (0, 156)], P['white'])         # škvíra
fillp([(0, 140), (W_, 120), (W_, 134), (0, 156)], P['yellow'], .5)
for x in range(30, W_, 50): cline([(x, 150 - x*.035), (x - 30, 230)], 3, .55, col=P['yellow'])
for (hx, rot, band) in ((200, -8, True), (410, 10, False)):              # ruce
    shape(T([(-40, 60), (-36, -10), (-20, -40), (0, -46), (20, -40), (36, -14), (40, 60)], hx, 190, rot=rot), P['skin'], 4.4, sh=dict(depth=.5, sp=5))
    for k in (-24, -8, 8, 24): shape(T(rrect(k - 8, -96, 16, 60, 7), hx, 190, rot=rot), P['skin'], 3.6, tn=.2)
    shape(T(rect(-46, 60, 92, 120), hx, 190, rot=rot), P['olive'], 4.4, hat=(70, 7, 1.2, .8))
    if band:
        shape(T(rect(-38, 30, 76, 34), hx, 190, rot=rot), P['white'], 3.4)
        for k in range(3): line(T([(-36, 38 + k*9), (36, 36 + k*9)], hx, 190, rot=rot), 1.4, .7)
        fillp(T(ell(10, 46, 6, 7, 8), hx, 190, rot=rot), P['red'], .8)
fin('p2', (300, 160, 360, 230))

# ---------- 3: oči v ostrém světle ----------
new(W_, H_, seed=103)
fillp(rect(0, 0, W_, H_), P['cream'])
glow(300, 160, 360, P['yellow'], 12, .08)
for a_ in range(0, 360, 6):                                             # paprsky
    t = math.radians(a_); r0 = rnd.uniform(220, 260)
    cline([(300 + r0*math.cos(t), 160 + r0*math.sin(t)), (300 + 700*math.cos(t), 160 + 700*math.sin(t))], rnd.uniform(1.4, 3.4), .55, col=P['orange'])
face = smooth([(60, 315), (40, 120), (120, 30), (300, 0), (480, 30), (560, 120), (540, 315)], 6)
shape(face, P['skin'], 5, sh=dict(depth=.35, sp=5, side=(-.2, 1)))
for ex in (190, 410):                                                   # přimhouřené oči
    line([(ex - 70, 160), (ex - 20, 150), (ex + 30, 152), (ex + 70, 166)], 6)
    line([(ex - 60, 176), (ex - 10, 182), (ex + 50, 176)], 3, .8)
    for k in range(3): line([(ex - 80 - k*6, 150 + k*14), (ex - 104 - k*8, 146 + k*16)], 2.4)
    line([(ex - 74, 116), (ex - 20, 100), (ex + 40, 104), (ex + 74, 120)], 7, col=P['brown2']); line([(ex - 74, 116), (ex + 74, 120)], 2.2, .6)
line([(300, 140), (290, 230), (320, 236)], 3.6)
hair = [(20, 0), (600, 0), (600, 50), (560, 70), (530, 40), (500, 66), (460, 34), (420, 60), (380, 30), (340, 58), (300, 26), (260, 56), (220, 30), (180, 62), (140, 34), (100, 66), (60, 40), (20, 70)]
shape(hair, P['brown2'], 4.4, hat=(40, 7, 1.0, .5))
stipple([(100, 240), (500, 240), (520, 315), (80, 315)], 500, 1.6, .8)
shape([(470, 315), (520, 220), (600, 180), (600, 315)], P['skin'], 4.4, sh=dict(depth=.5, sp=5))      # dlaň nad očima
for k in range(4): line([(520 + k*18, 216 - k*6), (560 + k*14, 190 - k*8)], 2.6, .8)
fin('p3', (300, 160, 360, 220), .35)

# ---------- 4: pustina ----------
W_, H_ = 1080, 600
new(W_, H_, seed=104)
sky = [(0.96, 0.68, 0.40), (0.93, 0.60, 0.40), (0.88, 0.54, 0.42), (0.80, 0.50, 0.46), (0.70, 0.46, 0.50)]
for i, c in enumerate(sky): fillp(rect(0, i*60, W_, 66), c)
for k in range(-400, W_ + 400, 22): line([(k, 0), (k - 260, 300)], 1.2, .15, col=P['rust'])
glow(190, 120, 220, P['yellow'], 12, .07); shape(ell(190, 120, 54, 54, 32), P['cream'], 3.8, a=.92)
for (cx, cy) in ((240, 70), (620, 46), (960, 200)):
    for k in range(6): fillp(ell(cx + k*40 - 100, cy + (k % 2)*8, 60, 18, 20), (0.98, 0.78, 0.6), .4)
    line([(cx - 150, cy + 18), (cx + 140, cy + 20)], 1.6, .5)
SIL = (0.36, 0.27, 0.36)
for (x, w, h, brk) in ((330, 50, 120, 1), (386, 36, 170, 0), (428, 70, 100, 1), (504, 30, 200, 1), (540, 60, 140, 0), (606, 44, 90, 1), (656, 80, 150, 1), (742, 40, 96, 0), (790, 56, 120, 1)):
    top = 330 - h
    pts = [(x, 336), (x, top + (14 if brk else 0)), (x + w*.3, top), (x + w*.5, top + (24 if brk else 0)), (x + w*.75, top + 6), (x + w, top + (30 if brk else 0)), (x + w, 336)]
    shape(pts, SIL, 3.2, sh=dict(depth=.5, sp=5, a=.5, side=(-.8, .6)))
    for wy in range(int(top) + 28, 326, 18):
        for wx in range(int(x) + 8, int(x + w) - 8, 13):
            if rnd.random() < .6: fillp(rect(wx, wy, 6, 8), INK, .75)
for i, (px_, py_) in enumerate(smooth([(600, 330), (612, 270), (640, 210), (690, 150), (760, 100), (860, 70)], 4)):
    r = 16 + i*2.2; e = ell(px_ + rnd.uniform(-6, 6), py_, r, r*.75, 14); fillp(e, (0.38, 0.34, 0.4), .85); fillp(T(e, 6, 5, .7, cx=px_, cy=py_), (0.28, 0.25, 0.32), .5)
gr = [(0, 330)] + [(x, 326 + 10*math.sin(x/70)) for x in range(0, W_ + 60, 60)] + [(W_, H_), (0, H_)]
shape(gr, (0.60, 0.52, 0.46), 4, sh=dict(depth=.5, sp=6, dots=500, side=(-.4, .9)))
road = [(380, 600), (720, 600), (560, 336), (520, 336)]
shape(road, (0.32, 0.30, 0.34), 4, sh=dict(depth=.5, sp=6, a=.5));
for k in range(6):
    t0, t1 = k/6, k/6 + .06; y0, y1 = 600 - t0*264, 600 - t1*264
    w0 = 6*(1 - t0) + 1; fillp([(550 - w0, y0), (550 + w0, y0), (550 + w0*.9, y1), (550 - w0*.9, y1)], P['cream'], .85)
shape([(600, 470), (640, 452), (700, 452), (722, 470), (722, 494), (600, 494)], P['rust'], 3.6, sh=dict(depth=.6, sp=4, cross=.4))
line([(160, 600), (180, 470), (160, 400)], 12, col=P['brown2']); line([(176, 480), (120, 430), (100, 424)], 6, col=P['brown2']); line([(170, 440), (220, 400), (236, 380)], 6, col=P['brown2'])
line([(160, 600), (180, 470), (160, 400)], 3); line([(176, 480), (120, 430)], 2); line([(170, 440), (220, 400)], 2)
shape([(840, 600), (850, 420), (960, 400), (1080, 410), (1080, 600)], P['slate'], 5, sh=dict(depth=.7, sp=5, cross=.4, dots=200, side=(-.7, .7)))   # domek s poklopem v popředí
shape([(830, 420), (1080, 396), (1080, 420), (840, 440)], P['slate2'], 4.4)
place(930, 590, 0.5); NS['man_back'](0)                                           # on zezadu
stipple(rect(0, 330, W_, 270), 1400, 1.6, .5, bias=lambda x, y: ((y - 330)/270)**1.4)
fin('p4', (540, 300, 720, 420), .45)

# ---------- 5: Hello? ----------
W_, H_ = 1080, 360
new(W_, H_, seed=105)
for i, c in enumerate([(0.93, 0.62, 0.42), (0.86, 0.54, 0.44), (0.76, 0.48, 0.48)]): fillp(rect(0, i*80, W_, 90), c)
for k in range(-400, W_ + 400, 22): line([(k, 0), (k - 260, 300)], 1.2, .15, col=P['rust'])
gr = [(0, 250)] + [(x, 246 + 6*math.sin(x/90)) for x in range(0, W_ + 60, 60)] + [(W_, H_), (0, H_)]
shape(gr, (0.60, 0.52, 0.46), 4, sh=dict(depth=.5, sp=6, dots=400))
for (x, h) in ((80, 40), (130, 70), (170, 30), (960, 50), (1010, 80)): shape([(x, 250), (x, 250 - h), (x + 30, 250 - h + 8), (x + 30, 250)], (0.45, 0.36, 0.42), 2.6, a=.9)
place(540, 352, 0.62); NS['man_front'](0)
# otevřená ústa
hx, hy = NS['X'](0), NS['Y'](-496)
fillp(ell(hx + 2*0.62, hy + 40*0.62, 9*0.62, 11*0.62, 12), INK)
for k in (1, 2, 3):                                                           # ozvěna
    arc(hx + 60, hy + 20, 40 + k*36, -40, 40, 3, a=.8 - k*.2)
fin('p5', (540, 200, 640, 260), .4)
print('comic ok')
