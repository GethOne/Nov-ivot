"""Sektor A1: ikony (zbraně, dveře, počítač, diskety), předměty (láhev, voda, zápalná láhev), zvětšeniny zbraní,
monitor počítače (cu/terminal.webp) a mapa kraje (art/worldmap.webp)."""
import os
from outside import *
ICO = os.path.join(BASE, 'ico')
W5 = 5.2
REG = {}
def icon(name):
    def d(f): REG[name] = f; return f
    return d

def knife_shape(X, s=1.0):
    shape(X([(-70, 8), (40, 8), (40, -8), (-60, -10), (-74, -2)]), P['steel'], 3.4 * s, tn=.3)
    line(X([(-66, -2), (30, -2)]), 1.4 * s, col=P['white'])
    shape(X(rect(40, -14, 12, 28)), P['steelD'], 2.6 * s); shape(X(rrect(52, -10, 60, 20, 8)), P['brown'], 3 * s, hat=(90, 6 * s, 1 * s, .5))
def bat_shape(X, s=1.0):
    shape(X([(-80, -16), (40, -9), (80, -5), (80, 5), (40, 9), (-80, 16)]), (0.72, 0.52, 0.32), 3.6 * s, sh=dict(depth=.4, sp=4 * s))
    shape(X(ell(-80, 0, 6, 16, 12)), (0.60, 0.42, 0.26), 2.6 * s); shape(X(rect(56, -6, 26, 12)), INK, 2 * s)
def shotgun_shape(X, s=1.0):
    shape(X([(-90, -6), (40, -6), (40, 6), (-90, 6)]), (0.22, 0.20, 0.24), 3 * s); shape(X([(-90, 6), (40, 6), (40, 14), (-90, 14)]), (0.30, 0.28, 0.32), 2.6 * s)
    shape(X([(40, -8), (70, -8), (110, 4), (106, 26), (60, 14), (40, 14)]), P['brown'], 3.4 * s, hat=(30, 6 * s, 1 * s, .5))
    shape(X(rect(-40, 14, 40, 10)), P['brown'], 2.6 * s); line(X([(46, 14), (54, 26), (64, 14)]), 2 * s)
def rifle_shape(X, s=1.0):
    shape(X([(-110, -4), (30, -4), (30, 4), (-110, 4)]), (0.22, 0.20, 0.24), 2.6 * s)
    shape(X([(-30, -4), (40, -10), (60, -10), (110, 0), (106, 20), (60, 8), (-30, 8)]), P['brown'], 3.4 * s, hat=(30, 6 * s, 1 * s, .5))
    shape(X(rrect(-24, -24, 60, 14, 6)), INK, 2.6 * s); shape(X(ell(-28, -17, 6, 8, 10)), (0.4, 0.6, 0.8), 1.6 * s)
    line(X([(10, 8), (16, 22), (28, 8)]), 2 * s)
def firebomb_shape(X, s=1.0):
    shape(X([(-24, 50), (24, 50), (28, -10), (12, -26), (12, -56), (-12, -56), (-12, -26), (-28, -10)]), (0.45, 0.62, 0.40), 3.6 * s, tn=.3)
    fillp(X([(-26, 50), (26, 50), (28, 10), (-28, 10)]), P['orange'], .6)
    shape(X([(-10, -56), (10, -56), (16, -70), (-16, -70)]), P['cream'], 2.4 * s)
    shape(X([(-6, -70), (0, -100), (8, -84), (14, -96), (12, -70)]), P['orange'], 2.4 * s); shape(X([(-2, -72), (2, -88), (8, -74)]), P['yellow'], 1.6 * s)
    line(X([(-16, 0), (-10, 40)]), 2 * s, .6, col=P['white'])

@icon('knife')
def _(): knife_shape(lambda p: T(p, 80, 80, .95, -35))
@icon('bat')
def _(): bat_shape(lambda p: T(p, 80, 80, .95, -40))
@icon('shotgun')
def _(): shotgun_shape(lambda p: T(p, 78, 84, .72, -30))
@icon('rifle')
def _(): rifle_shape(lambda p: T(p, 80, 84, .66, -30))
@icon('firebomb')
def _(): firebomb_shape(lambda p: T(p, 80, 92, .95))
@icon('door')
def _():
    shape(rect(42, 18, 76, 130), P['brown'], W5, hat=(90, 9, 1.2, .35)); shape(rect(52, 28, 56, 50), P['brown2'], 3); shape(rect(52, 88, 56, 50), P['brown2'], 3)
    shape(ell(100, 86, 6, 6, 10), P['yellow'], 2.4); shape([(20, 148), (140, 148), (140, 156), (20, 156)], P['steelD'], 3)
@icon('computer')
def _():
    shape(rrect(16, 20, 128, 94, 12), P['cream'], W5, tn=.25); shape(rect(30, 32, 100, 66), (0.15, 0.25, 0.22), 3.4)
    for k in range(3): line([(40, 48 + k * 14), (40 + [70, 50, 30][k], 48 + k * 14)], 3, col=P['yellow'])
    shape([(60, 114), (100, 114), (110, 132), (50, 132)], P['steelD'], 3.6); shape(rrect(24, 132, 112, 18, 6), P['cream'], 3.6)
for i, c in enumerate((P['blue'], P['red'], P['green'], P['orange'])):
    def mk(c=c):
        def _():
            shape(rrect(24, 24, 112, 112, 8), c, W5, sh=dict(depth=.4, sp=7)); shape(rect(48, 24, 64, 40), P['steel'], 3.4); shape(rect(86, 30, 14, 28), INK, 2)
            shape(rect(40, 82, 80, 54), P['white'], 3); line([(50, 96), (110, 96)], 2); line([(50, 110), (100, 110)], 2); line([(50, 124), (90, 124)], 2)
        return _
    REG['disk%d' % i] = mk()

def items():
    def bottle():
        shape([(96, 210), (144, 210), (148, 130), (132, 108), (132, 66), (108, 66), (108, 108), (92, 130)], (0.45, 0.62, 0.40), 4, tn=.3); shape(rect(106, 56, 28, 14), P['brown'], 2.6)
        line([(104, 140), (110, 196)], 2.4, .6, col=P['white'])
    def water():
        shape([(96, 210), (144, 210), (148, 130), (132, 108), (132, 66), (108, 66), (108, 108), (92, 130)], (0.70, 0.84, 0.92), 4, tn=.2); fillp([(96, 208), (144, 208), (146, 140), (94, 140)], P['blue'], .45)
        shape(rect(104, 54, 32, 16), P['blue'], 2.6); shape(rect(96, 150, 48, 30), P['white'], 2); text('WATER', 120, 170, 11, anchor='c', col=P['blue'])
    def fb(): firebomb_shape(lambda p: T(p, 120, 150, 1.2))
    for nm, fn in (('bottle', bottle), ('water', water), ('firebomb', fb)): part(nm, fn)

def weapon_cus():
    for nm, fn, sc, col in (('knife', knife_shape, 3.0, P['slate3']), ('bat', bat_shape, 3.0, P['tealD']), ('shotgun', shotgun_shape, 2.9, (0.55, 0.45, 0.35)), ('rifle', rifle_shape, 2.7, (0.45, 0.40, 0.50))):
        cstart(sum(map(ord, nm)), col, P['white'], .12); ground(360, ASHD)
        fn(lambda p: T(p, 480, 250, sc, -8), sc)
        cfin(nm)

def terminal():
    """monitor počítače: obrazovka zhruba 31-69 % šířky a 17-57 % výšky (texty dává CSS)"""
    cstart(901, P['brown'], P['brown2'], .2)
    shape(rect(0, 360, 960, 90), (0.45, 0.32, 0.22), 4, hat=(0, 8, 1, .3))
    shape(rrect(250, 30, 460, 250, 26), P['cream'], 6, sh=dict(depth=.4, sp=6, side=(-.6, .8)))
    shape(rrect(290, 66, 380, 186, 18), (0.12, 0.18, 0.16), 4.6)
    glow(480, 160, 220, P['yellow'], 8, .05)
    for y in range(76, 246, 8): line([(298, y), (662, y)], 1, .25, col=(0.3, 0.4, 0.35), taper=False)
    for k in range(3): shape(ell(640 - k * 26, 266, 7, 7, 10), (P['green'], P['yellow'], P['red'])[k], 1.8)
    text('VAULT-TEC', 330, 270, 16) if False else text('VAULT 7', 330, 272, 18)
    shape([(420, 280), (540, 280), (566, 330), (394, 330)], P['steelD'], 4.4)
    shape([(170, 340), (790, 340), (840, 420), (120, 420)], P['cream'], 5, sh=dict(depth=.4, sp=5))
    for r in range(4):
        for c in range(14):
            x = 170 + c * 44 + r * 10; y = 350 + r * 18; shape(rect(x, y, 36, 13), (0.92, 0.88, 0.76), 1.6)
    # cívky s páskou vpravo, šanony vlevo
    shape(rect(780, 40, 160, 300), (0.50, 0.52, 0.56), 5, sh=dict(depth=.5, sp=5))
    for cy in (110, 220): shape(ell(860, cy, 46, 46, 24), P['steel'], 4); shape(ell(860, cy, 14, 14, 12), INK, 2); [line([(860, cy), (860 + 40 * math.cos(a), cy + 40 * math.sin(a))], 2) for a in (0, 2.1, 4.2)]
    for k in range(5): shape(rect(30 + k * 40, 120, 34, 220), rnd.choice((P['red'], P['blue'], P['olive'], P['yellow'])), 3); line([(38 + k * 40, 160), (56 + k * 40, 160)], 2)
    cfin('terminal')

def worldmap():
    """mapa kraje: Sektor A1 (poklop vlevo dole, město uprostřed, věž nahoře), za řekou Sektor A2"""
    new(1080, 1200, seed=911)
    fillp(rect(0, 0, 1080, 1200), (0.90, 0.84, 0.66))
    for k in range(-1200, 1080, 26): line([(k, 1200), (k + 1200, 0)], 1, .08, col=P['brown'])
    # řeka a sektor A2 za ní
    river = [(0, 80), (200, 60), (380, 90), (560, 50), (760, 70), (900, 40), (1080, 60)]
    fillp(rect(0, 0, 1080, 70), (0.70, 0.70, 0.70), .5); hatch(rect(0, 0, 1080, 62), 45, 10, 1.2, .35); hatch(rect(0, 0, 1080, 62), 135, 10, 1.2, .35)
    line(river, 22, col=(0.45, 0.62, 0.80), taper=False); line(river, 2.4, taper=False)
    text('SEKTOR A2', 160, 36, 28, col=P['pencil'] if 'pencil' in P else INK)
    # hranice sektoru A1
    for k in range(0, 1040, 30): line([(20 + k, 100), (36 + k, 100)], 3, col=P['red'])
    for k in range(100, 1180, 30): line([(1050, k), (1050, k + 16)], 3, col=P['red'])
    text('SEKTOR A1', 820, 1170, 30, col=P['red'])
    # silnice: poklop -> benzínka -> zastávka -> dvůr -> brána -> náměstí
    road_pts = [(110, 905), (250, 860), (372, 800), (470, 700), (560, 600), (640, 505)]
    line(road_pts, 14, col=(0.55, 0.50, 0.46), taper=False); line(road_pts, 2, taper=False)
    for a, b in (((640, 505), (760, 470)), ((640, 505), (610, 400)), ((640, 505), (690, 640)), ((640, 505), (800, 360)), ((800, 360), (900, 270))):
        line([a, b], 10, col=(0.55, 0.50, 0.46), taper=False); line([a, b], 1.6, taper=False)
    # koleje: farma -> nádraží -> věž
    rail = [(900, 270), (800, 180), (660, 120)]
    line(rail, 4, taper=False)
    for i in range(len(rail) - 1):
        (x0, y0), (x1, y1) = rail[i], rail[i + 1]
        for t in range(0, 11):
            x, y = x0 + (x1 - x0) * t / 10, y0 + (y1 - y0) * t / 10; line([(x - 6, y - 8), (x + 6, y + 8)], 2)
    # město: bloky domů
    for (x, y, w, h) in ((570, 440, 50, 40), (690, 420, 60, 36), (590, 540, 40, 30), (700, 520, 50, 50), (540, 480, 30, 30), (740, 560, 40, 30)):
        shape(rect(x, y, w, h), (0.78, 0.70, 0.60), 2.4, hat=(45, 6, 1, .4))
    # pole u farmy, sběrný dvůr, poklop
    for k in range(6): line([(860 + k * 14, 300), (920 + k * 14, 240)], 2, col=P['green'])
    for _ in range(14): shape(T(rect(-8, -5, 16, 10), 470 + rnd.uniform(-40, 40), 700 + rnd.uniform(-30, 30), rot=rnd.uniform(0, 90)), (0.6, 0.55, 0.5), 1.4)
    shape(ell(110, 905, 22, 14, 16), P['steelD'], 3); line([(96, 905), (124, 905)], 2)
    # věž
    for (a, b) in (((640, 150), (660, 70)), ((680, 150), (660, 70))): line([a, b], 3)
    glow(660, 70, 30, P['red'], 5, .15)
    # hory, stromy, krajina
    for (x, y) in ((200, 500), (260, 460), (320, 520), (150, 600), (900, 700), (960, 760), (860, 820)):
        shape([(x - 30, y + 20), (x, y - 30), (x + 30, y + 20)], (0.66, 0.60, 0.52), 2.4, hat=(60, 6, 1, .4))
    for _ in range(40):
        x, y = rnd.uniform(40, 1040), rnd.uniform(130, 1150)
        if math.hypot(x - 640, y - 505) < 160 or abs(y - 905 + (x - 110) * .35) < 40: continue
        shape(ell(x, y, 8, 8, 10), (0.50, 0.58, 0.38), 1.6)
    # růžice
    cx, cy = 960, 1000
    shape([(cx, cy - 50), (cx + 12, cy), (cx, cy + 50), (cx - 12, cy)], P['cream'], 2.4); shape([(cx - 50, cy), (cx, cy - 12), (cx + 50, cy), (cx, cy + 12)], P['cream'], 2.4)
    text('N', cx, cy - 58, 22, anchor='c')
    save(os.path.join(BASE, 'worldmap.webp'), vig=(540, 600, 700, 760), vstr=.35, quality=82, paper=.08)

if __name__ == '__main__':
    for name, f in REG.items():
        new(160, 160, seed=sum(map(ord, name)), lw=1.25, hs=1.0); f()
        save(os.path.join(ICO, name + '.webp'), mode='rgba', grain=0.04, dx=1.6, dy=1.0, size=(112, 112), quality=90)
    items(); weapon_cus(); terminal(); worldmap(); small_cus()
    print('gear2 ok', len(REG))

def small_cus():
    cstart(931, (0.62, 0.56, 0.50), P['rust'], .15); ground(380, ASHD)
    shape([(400, 400), (560, 400), (572, 200), (520, 140), (520, 40), (440, 40), (440, 140), (388, 200)], (0.45, 0.62, 0.40), 6, tn=.3); shape(rect(430, 20, 100, 30), P['brown'], 4)
    line([(420, 220), (430, 380)], 4, .6, col=P['white']); cfin('bottle')
    cstart(932, (0.84, 0.84, 0.80), P['tealL'], .15); ground(380, (0.7, 0.72, 0.72))
    shape([(400, 400), (560, 400), (572, 200), (520, 140), (520, 40), (440, 40), (440, 140), (388, 200)], (0.70, 0.84, 0.92), 6, tn=.2); fillp([(402, 396), (558, 396), (566, 240), (394, 240)], P['blue'], .45)
    shape(rect(430, 18, 100, 30), P['blue'], 4); shape(rect(410, 260, 140, 70), P['white'], 3); text('WATER', 480, 306, 34, anchor='c', col=P['blue']); cfin('water')
