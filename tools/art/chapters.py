"""Obrázky kapitol (480 x 480) pro karty v deníku. Každá kapitola má svou barvu nálady."""
import os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'ch')
os.makedirs(OUT, exist_ok=True)
N = 480
def start(seed, col, lines=None, la=.2):
    new(N, N, seed=seed)
    fillp(rect(0, 0, N, N), col)
    if lines:
        for k in range(-N, 2*N, 20): line([(k, 0), (k-N, N)], 1.4, la, col=lines)
def fin(name, vig=(240, 240, 300, 300), vstr=.55):
    outl(rect(4, 4, N-8, N-8), 9)
    save(os.path.join(OUT, name + '.webp'), vig=vig, vstr=vstr, quality=82)

# 1 Probuzení: poklop, žárovka, deník na zemi
start(41, P['slate3'])
for r in range(6):
    for c in range(-1, 5):
        b = rect(c*120 + (60 if r % 2 else 0), r*60, 116, 56); fillp(b, P['slate2'] if (r+c) % 3 else P['slate']); outl(b, 2, amp=1.3); hatch(b, 55, 8, 1, .35)
fillp(rect(0, 340, N, 140), P['teal']); outl([(0, 340), (N, 340)], 5, False); hatch(rect(0, 340, N, 140), 30, 9, 1, .35)
fillp(rect(0, 0, N, N), P['navy'], .25)
glow(170, 130, 200, P['yellow'], 12, .05)
line([(170, 0), (170, 96)], 3.4); shape(rect(158, 92, 24, 20), P['steelD'], 3.4); shape(ell(170, 132, 24, 28, 20), P['yellow'], 4)
for a_ in range(0, 360, 45):
    t = math.radians(a_); cline([(170+40*math.cos(t), 132+40*math.sin(t)), (170+58*math.cos(t), 132+58*math.sin(t))], 4, .9, col=P['yellow'])
shape(rect(270, 60, 180, 280), P['steelD'], 5, hat=(60, 7, 1.1, .6)); shape(rect(284, 74, 152, 252), P['steel'], 4.6, hat=(75, 8, 1.1, .45))
shape(ell(360, 200, 50, 50, 26), P['steelD'], 5); shape(ell(360, 200, 16, 16, 14), P['steel'], 4)
for a_ in range(0, 360, 60):
    t = math.radians(a_); line([(360+16*math.cos(t), 200+16*math.sin(t)), (360+70*math.cos(t), 200+70*math.sin(t))], 4)
shape(T(rect(-50, -32, 100, 64), 150, 410, rot=-12), P['brown'], 4.4, hat=(45, 7, 1, .7))
shape(T(rect(-14, -32, 12, 64), 150, 410, rot=-12), P['red'], 2.6)
fin('ep1')

# 2 Domov: dům za soumraku, jedno rozsvícené okno
start(42, P['orange'], P['rust'], .22)
glow(240, 330, 300, P['yellow'], 10, .05)
shape([(0, 360), (N, 350), (N, N), (0, N)], P['brown2'], 4, hat=(20, 8, 1.1, .7))
shape([(110, 380), (110, 220), (240, 120), (370, 220), (370, 380)], P['plum'], 5, hat=(60, 7, 1.2, .55))
shape([(90, 230), (240, 104), (390, 230), (370, 236), (240, 128), (110, 236)], P['rust'], 4.4)
shape(rect(300, 130, 34, 70), P['plum'], 4); stipple(rect(296, 60, 50, 70), 120, 2.2, .5)
shape(rect(150, 250, 64, 64), P['yellow'], 4.4); line([(182, 250), (182, 314)], 3); line([(150, 282), (214, 282)], 3)
glow(182, 282, 70, P['yellow'], 8, .06)
shape(rect(260, 290, 56, 90), P['brown'], 4.4, hat=(0, 7, 1, .6))
shape(rect(250, 250, 70, 50), P['steelD'], 3.6, a=0)
line([(0, 120), (120, 150), (240, 140), (360, 160), (N, 130)], 2.4); line([(40, 90), (40, 360)], 4); line([(440, 80), (440, 352)], 4)
fin('c2')

# 3 Narozeniny: dort se svíčkami
start(43, P['purple'], P['pink'], .22)
glow(240, 200, 260, P['yellow'], 12, .05)
shape(ell(240, 390, 190, 40, 30), P['cream'], 4.4)
shape([(100, 260), (380, 260), (380, 380), (100, 380)], P['pink'], 5, hat=(70, 8, 1.2, .5))
shape(ell(240, 380, 140, 26, 26), P['pinkD'], 4, a=0);
shape(ell(240, 260, 140, 30, 30), P['cream'], 5)
line([(110, 300), (140, 316), (170, 300), (200, 316), (230, 300), (260, 316), (290, 300), (320, 316), (350, 300), (370, 310)], 3.4, col=P['white'])
for i, x in enumerate((170, 215, 260, 305)):
    shape(rect(x-7, 186, 14, 66), P['tealL'] if i % 2 else P['yellow'], 3.4, hat=(45, 5, 1, .4))
    glow(x, 166, 30, P['yellow'], 6, .12); shape(smooth([(x, 140), (x+10, 166), (x, 180), (x-10, 166)], 4), P['orange'], 3)
for (x, y, c) in ((80, 80, 'yellow'), (400, 120, 'tealL'), (120, 180, 'orange'), (390, 220, 'pink'), (60, 300, 'tealL'), (420, 330, 'yellow')):
    shape(T(rect(-8, -4, 16, 8), x, y, rot=rnd.uniform(0, 90)), P[c], 2.4)
fin('c3')

# 4 Oblečení: kabát na ramínku, boty
start(44, P['oliveD'], P['olive'], .3)
line([(0, 60), (N, 60)], 6); line([(240, 60), (240, 90)], 4)
shape(smooth([(240, 92), (256, 84), (262, 100)], 3), P['steel'], 0, a=0); line([(240, 90), (252, 80), (262, 92), (240, 108)], 3.4)
line([(150, 128), (240, 104), (330, 128)], 5, col=P['steelD']); line([(150, 128), (240, 104), (330, 128)], 2.4)
shape([(150, 130), (210, 116), (240, 150), (270, 116), (330, 130), (360, 400), (300, 410), (240, 200), (180, 410), (120, 400)], P['olive'], 5, sm=False, hat=(60, 8, 1.3, .8))
shape([(240, 150), (270, 116), (282, 130), (250, 220)], P['red'], 3.6, hat=(70, 6, 1.1, .7))
shape(rect(280, 290, 40, 36), P['pink'], 3.4, hat=(0, 5, 1, .5))
for x in (170, 300):
    shape([(x-40, 470), (x+44, 470), (x+40, 440), (x+16, 420), (x+16, 380), (x-24, 380), (x-34, 440)], P['brown'], 4.4, hat=(35, 7, 1.1, .7))
fin('c4')

# 5 Vánoce: světýlka a prázdná židle u stolu
start(45, P['plum'], P['purple'], .3)
pts = [(0, 60), (80, 100), (160, 70), (240, 104), (320, 72), (400, 102), (N, 70)]
line(pts, 3)
for (x, y) in pts[1:-1]:
    for k in (-24, 0):
        glow(x+k, y+16, 28, P['yellow'], 6, .1); shape(ell(x+k, y+14, 8, 11, 12), P['yellow'] if k else P['red'], 2.6)
shape([(40, 300), (440, 300), (460, 340), (20, 340)], P['cream'], 4.4, hat=(0, 10, 1, .25))
shape(rect(40, 340, 400, 140), P['brown'], 4.4, hat=(0, 8, 1.1, .6))
for x in (110, 180, 300, 370): shape(ell(x, 300, 24, 7, 14), P['white'], 3); shape(ell(x, 298, 14, 4, 10), P['steel'], 2, a=0)
shape(rect(214, 150, 70, 150), P['brown2'], 4.4, hat=(80, 7, 1.1, .6)); shape(rect(226, 166, 46, 120), P['plum'], 3, a=.6)
fin('c5')

# 6 Práce: stůl, papíry, lampa
start(46, P['tealD'], P['tealL'], .22)
glow(330, 180, 220, P['yellow'], 10, .05)
shape([(0, 300), (N, 290), (N, N), (0, N)], P['brown'], 4.6, hat=(0, 9, 1.1, .6))
for i in range(6): shape(T(rect(80, 270 - i*16, 170, 22), 0, 0, rot=rnd.uniform(-3, 3), cx=160, cy=280), P['white'] if i % 2 else P['cream'], 3.4)
line([(300, 300), (330, 160), (390, 110)], 6); shape([(360, 90), (430, 70), (450, 130), (400, 150)], P['yellow'], 4)
shape(rect(300, 296, 50, 12), P['steelD'], 3.4)
shape([(150, 330), (200, 330), (196, 380), (154, 380)], P['cream'], 4); line([(200, 342), (218, 352), (198, 366)], 3.4)
for (x, y) in ((168, 318), (182, 304)): line([(x, y), (x+6, y-16)], 2, .7)
fin('c6')

# 7 Vzpomínka: roztržená fotka
start(47, P['rust'], P['orange'], .25)
glow(240, 240, 280, P['yellow'], 10, .05)
ph = T(rect(-140, -170, 280, 330), 240, 240, rot=-6)
shape(ph, P['white'], 5)
inner = T(rect(-118, -150, 236, 230), 240, 240, rot=-6)
shape(inner, P['orange'], 3.6, hat=(60, 7, 1.1, .5))
shape(T([(-60, 70), (-60, 0), (-40, -40), (-20, 0), (-20, 70)], 240, 230, rot=-6), P['plum'], 3.4)
shape(T(ell(-40, -58, 18, 20, 16), 240, 230, rot=-6), P['plum'], 3.4)
shape(T([(10, 70), (10, 20), (40, -20), (70, 20), (70, 70)], 240, 230, rot=-6), P['plum'], 3.4, a=.0)
stipple(T(rect(0, -110, 110, 180), 240, 230, rot=-6), 260, 2, .7)
fillp([(330, 20), (480, 0), (480, 480), (300, 480), (340, 300), (300, 200), (350, 110)], P['rust'])
erase_ink([(331, 20), (480, 0), (480, 480), (300, 480), (340, 300), (300, 200), (350, 110)])
line([(330, 20), (350, 110), (300, 200), (340, 300), (300, 480)], 4)
for k in range(-N, 2*N, 20): pass
fin('c7')

# 8 Noční můra: oči ve tmě, spirála
start(48, P['black'])
stipple(rect(0, 0, N, N), 2600, 2.2, .7, col=P['plum'])
for r in range(12, 200, 14):
    arc(240, 250, r, r*3, r*3 + 250, 2.4, P['purple'], .9, layer='C')
glow(240, 250, 160, P['purple'], 8, .06)
for x in (190, 290):
    shape(smooth([(x-30, 220), (x, 204), (x+30, 220), (x, 236)], 4), P['yellow'], 3.6)
    fillp(ell(x, 220, 5, 12, 10), INK)
fin('c8', vstr=.7)
print('chapters ok')
