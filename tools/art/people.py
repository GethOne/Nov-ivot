"""Lidé a noví nepřátelé sektoru A1 (stejná tuš jako zbytek hry).
Postavy: sprity art/npc/<id>.png (48 x 76 ve hře), portréty art/cu/npc_<id>.webp (960 x 450).
Nepřátelé: art/foe/<typ>.png a zvětšeniny do bestiáře art/cu/<typ>.webp."""
import os
from outside import *
NPC = os.path.join(BASE, 'npc'); FOE = os.path.join(BASE, 'foe')
os.makedirs(NPC, exist_ok=True); os.makedirs(FOE, exist_ok=True)

def face(X, cy, s, hs, expr='neutral', age=0, glasses=False, beard=None, bcol=None):
    ey = cy - 4 * hs
    for ex in (-15, 15):
        if expr == 'scared': shape(X(ell(ex * hs, ey, 6 * hs, 7 * hs, 10)), P['white'], 1.6 * s); fillp(X(ell(ex * hs, ey, 3 * hs, 3.4 * hs, 8)), INK)
        else: fillp(X(ell(ex * hs, ey, 3.6 * hs, 3.2 * hs, 8)), INK)
    if expr in ('stern', 'angry'):
        line(X([(-26 * hs, ey - 12 * hs), (-6 * hs, ey - 7 * hs)]), 3.4 * s); line(X([(26 * hs, ey - 12 * hs), (6 * hs, ey - 7 * hs)]), 3.4 * s)
    elif expr == 'scared':
        line(X([(-24 * hs, ey - 12 * hs), (-8 * hs, ey - 16 * hs)]), 2.8 * s); line(X([(24 * hs, ey - 12 * hs), (8 * hs, ey - 16 * hs)]), 2.8 * s)
    else:
        line(X([(-24 * hs, ey - 12 * hs), (-8 * hs, ey - 13 * hs)]), 2.8 * s); line(X([(24 * hs, ey - 12 * hs), (8 * hs, ey - 13 * hs)]), 2.8 * s)
    line(X([(0, ey + 2 * hs), (-4 * hs, ey + 14 * hs), (2 * hs, ey + 16 * hs)]), 2.2 * s)
    my = cy + 22 * hs
    if expr == 'smile': line(X([(-12 * hs, my - 2 * hs), (0, my + 4 * hs), (12 * hs, my - 2 * hs)]), 2.6 * s)
    elif expr == 'scared': shape(X(ell(0, my + 2 * hs, 6 * hs, 7 * hs, 10)), (0.45, 0.2, 0.2), 1.8 * s)
    elif expr == 'angry': line(X([(-12 * hs, my + 3 * hs), (0, my - 2 * hs), (12 * hs, my + 3 * hs)]), 2.8 * s)
    else: line(X([(-11 * hs, my), (11 * hs, my)]), 2.6 * s)
    if age:
        for ex in (-1, 1): line(X([(ex * 24 * hs, ey + 6 * hs), (ex * 30 * hs, ey + 2 * hs)]), 1.4 * s, .8)
        line(X([(-14 * hs, ey - 22 * hs), (14 * hs, ey - 22 * hs)]), 1.2 * s, .6)
    if glasses:
        for ex in (-15, 15): line(X(ell(ex * hs, ey, 11 * hs, 9 * hs, 16)) + [X(ell(ex * hs, ey, 11 * hs, 9 * hs, 16))[0]], 2.2 * s)
        line(X([(-4 * hs, ey), (4 * hs, ey)]), 2 * s)
    if beard:
        bc = bcol or P['brown2']
        if beard == 'full': shape(X([(-40 * hs, cy), (-36 * hs, cy + 36 * hs), (0, cy + 58 * hs), (36 * hs, cy + 36 * hs), (40 * hs, cy), (20 * hs, cy + 18 * hs), (0, cy + 14 * hs), (-20 * hs, cy + 18 * hs)]), bc, 3 * s, hat=(70, 5 * s, 1.1 * s, .7))
        elif beard == 'mustache': shape(X([(-16 * hs, my - 6 * hs), (0, my - 10 * hs), (16 * hs, my - 6 * hs), (12 * hs, my - 1 * hs), (0, my - 4 * hs), (-12 * hs, my - 1 * hs)]), bc, 2 * s)
        elif beard == 'stubble': stipple(X(ell(0, cy + 24 * hs, 30 * hs, 20 * hs, 16)), 60, 1.4 * s, .7)

def person(ox, oy, s, sp):
    """postava zepředu, chodidla v (ox, oy), výška asi 440 * s (dítě menší, s větší hlavou)"""
    kid = sp.get('kid'); k = .72 if kid else 1.0; hs = 1.18 if kid else 1.0
    X = lambda pts: T([(x * k if not isinstance(x, str) else x, y * k) for x, y in pts], ox, oy, s)
    XH = lambda pts: T(pts, ox, oy + (1 - k) * 0, s)
    skin = sp.get('skin', P['skin']); coat = sp.get('coat', P['olive']); pants = sp.get('pants', (0.30, 0.30, 0.36)); shoes = sp.get('shoes', P['brown2'])
    clen = sp.get('clen', 'short')
    fillp(T(ell(0, 4, 90 * k, 12 * k, 24), ox, oy, s), P['plum'], .35)
    # nohy a boty
    if clen != 'dress':
        for lx in (-26, 26): shape(X([(lx - 18, -200), (lx + 18, -200), (lx + 16, -30), (lx - 16, -30)]), pants, 3.6 * s, sh=dict(depth=.45, sp=4 * s, side=(-.6, .8)))
    else:
        for lx in (-20, 20): shape(X([(lx - 10, -90), (lx + 10, -90), (lx + 9, -30), (lx - 9, -30)]), skin if not sp.get('stockings') else sp['stockings'], 3 * s)
    for lx in (-28, 28): shape(X(rrect(lx - 24, -36, 48, 34, 10)), shoes, 3.4 * s)
    # kabát / šaty
    if clen == 'long': shape(X([(-80, -330), (80, -330), (96, -70), (-96, -70)]), coat, 4 * s, sh=dict(depth=.5, sp=4.5 * s, side=(-.6, .8)))
    if clen == 'dress': shape(X([(-70, -320), (70, -320), (104, -90), (-104, -90)]), sp.get('dress', coat), 4 * s, sh=dict(depth=.5, sp=4.5 * s, side=(-.6, .8)))
    # trup
    torso = [(-78, -336), (78, -336), (86, -250), (74, -186), (-74, -186), (-86, -250)]
    shape(X(torso), coat, 4.2 * s, sh=dict(depth=.5, sp=4.5 * s, side=(-.6, .8), dots=30))
    if sp.get('shirt'): shape(X([(-22, -336), (22, -336), (12, -260), (-12, -260)]), sp['shirt'], 2.6 * s)
    if sp.get('overalls'): shape(X([(-50, -280), (50, -280), (60, -186), (-60, -186)]), sp['overalls'], 3.4 * s, tn=.3); line(X([(-40, -280), (-56, -336)]), 5 * s, col=sp['overalls']); line(X([(40, -280), (56, -336)]), 5 * s, col=sp['overalls'])
    if sp.get('apron'): shape(X([(-56, -300), (56, -300), (62, -110), (-62, -110)]), sp['apron'], 3.4 * s, tn=.25); shape(X(rect(-34, -200, 68, 40)), dark(sp['apron'], .85), 2.4 * s)
    if sp.get('vest'): shape(X([(-70, -330), (-14, -330), (-18, -190), (-72, -190)]), sp['vest'], 3.4 * s, hat=(60, 6 * s, 1.1 * s, .6)); shape(X([(70, -330), (14, -330), (18, -190), (72, -190)]), sp['vest'], 3.4 * s, hat=(60, 6 * s, 1.1 * s, .6))
    if sp.get('armor'): shape(X([(-50, -320), (50, -320), (56, -230), (-56, -230)]), P['steelD'], 3.6 * s, sh=dict(depth=.4, sp=4 * s, dots=30)); [fillp(X(ell(bx, by, 4, 4, 8)), INK) for bx in (-40, 40) for by in (-308, -244)]
    if sp.get('belt', True): shape(X(rect(-76, -198, 152, 16)), P['brown2'], 2.8 * s); shape(X(rect(-10, -200, 20, 20)), P['yellow'], 2 * s)
    if sp.get('scarf'): shape(X([(-40, -344), (40, -344), (36, -316), (-36, -316)]), sp['scarf'], 3 * s); shape(X([(16, -320), (34, -320), (40, -260), (20, -262)]), sp['scarf'], 2.6 * s)
    if sp.get('stetho'): line(X([(-30, -334), (-36, -280), (-10, -250), (14, -262)]), 3 * s, col=P['steelD']); shape(X(ell(14, -262, 8, 8, 10)), P['steel'], 2 * s)
    if sp.get('card'): shape(X(rect(30, -300, 26, 34)), P['white'], 2 * s); line(X([(34, -290), (52, -290)]), 1.2 * s)
    # ruce
    item = sp.get('item')
    arm = lambda x0, x1, y1: shape(X([(x0 - 16, -330), (x0 + 16, -330), (x1 + 14, y1), (x1 - 14, y1)]), coat, 3.8 * s, sh=dict(depth=.45, sp=4 * s, side=(-.6, .8)))
    arm(-90, -100, -184); shape(X(ell(-100, -176, 15, 16, 12)), skin, 3 * s)
    if item in ('rifle', 'shotgun'):
        arm(90, 30, -230); shape(X(ell(26, -226, 15, 15, 12)), skin, 3 * s)
        L = 260 if item == 'rifle' else 210
        shape(X([(-120, -170), (-120 + L, -310), (-110 + L, -296), (-110, -156)]), (0.20, 0.18, 0.22), 3 * s)
        shape(X([(-130, -176), (-80, -200), (-70, -176), (-120, -150)]), P['brown'], 3 * s)
        if item == 'rifle': shape(X(rect(10, -258, 40, 14)), INK, 2 * s)
    elif item == 'pipe':
        arm(90, 104, -184); shape(X(ell(104, -176, 15, 16, 12)), skin, 3 * s); shape(X([(96, -190), (112, -190), (130, -40), (114, -40)]), P['rust'], 3 * s, hat=(10, 5 * s, 1, .5))
    elif item == 'bat':
        arm(90, 104, -184); shape(X(ell(104, -176, 15, 16, 12)), skin, 3 * s); shape(X([(98, -186), (110, -186), (138, -20), (114, -20)]), P['brown'], 3 * s)
    elif item == 'pistol':
        arm(90, 110, -200); shape(X(ell(110, -194, 15, 16, 12)), skin, 3 * s); shape(X([(100, -214), (150, -214), (150, -200), (118, -200), (116, -180), (104, -180)]), INK, 2.4 * s)
    elif item == 'teapot':
        arm(90, 40, -230); shape(X(ell(40, -226, 15, 15, 12)), skin, 3 * s)
        shape(X(ell(70, -230, 30, 24, 20)), P['white'], 3 * s); line(X([(98, -236), (120, -256)]), 4 * s, col=P['white']); line(X([(98, -236), (120, -256)]), 1.4 * s)
        shape(X(rect(60, -262, 20, 10)), P['white'], 2 * s); for_ = [shape(X(ell(60 + j * 14, -226, 4, 4, 8)), P['blue'], 1 * s) for j in range(2)]
    elif item == 'clipboard':
        arm(90, 40, -230); shape(X(ell(40, -226, 15, 15, 12)), skin, 3 * s); shape(X(rect(20, -280, 56, 74)), P['brown'], 3 * s); shape(X(rect(26, -272, 44, 60)), P['white'], 2 * s)
        for j in range(4): line(X([(32, -260 + j * 12), (62, -260 + j * 12)]), 1.2 * s)
    elif item == 'bag':
        arm(90, 100, -184); shape(X(ell(100, -176, 15, 16, 12)), skin, 3 * s); shape(X(rrect(80, -170, 60, 60, 10)), P['brown'], 3 * s, hat=(0, 6, 1, .4)); line(X([(92, -170), (100, -196), (124, -170)]), 2.4 * s)
    else:
        arm(90, 100, -184); shape(X(ell(100, -176, 15, 16, 12)), skin, 3 * s)
    # krk a hlava
    hy = -386 * k - (40 * hs - 40) * .6
    shape(T(rect(-14, hy + 36 * hs, 28, 26), ox, oy, s), sp.get('skinD', P['skinD']), 2.6 * s)
    Xh = lambda pts: T(pts, ox, oy, s)
    hair = sp.get('hair', P['brown2']); hst = sp.get('hstyle', 'short')
    if hst in ('long', 'bun') or sp.get('hood'):
        shape(Xh(smooth([(-46 * hs, hy - 20 * hs), (-52 * hs, hy + 40 * hs), (-40 * hs, hy + 70 * hs), (40 * hs, hy + 70 * hs), (52 * hs, hy + 40 * hs), (46 * hs, hy - 20 * hs)], 3)), sp.get('hood') or hair, 3 * s, hat=(80, 5 * s, 1 * s, .6))
    head = smooth([(-40 * hs, hy), (-38 * hs, hy - 34 * hs), (0, hy - 50 * hs), (38 * hs, hy - 34 * hs), (40 * hs, hy), (30 * hs, hy + 34 * hs), (0, hy + 46 * hs), (-30 * hs, hy + 34 * hs)], 4)
    shape(Xh(head), skin, 3.8 * s, sh=dict(depth=.3, sp=4 * s, side=(-.6, .8)))
    face(Xh, hy, s, hs, sp.get('expr', 'neutral'), sp.get('age', 0), sp.get('glasses'), sp.get('beard'), sp.get('bcol'))
    if sp.get('mask'): shape(Xh([(-40 * hs, hy + 6 * hs), (40 * hs, hy + 6 * hs), (30 * hs, hy + 38 * hs), (0, hy + 48 * hs), (-30 * hs, hy + 38 * hs)]), sp['mask'], 3 * s, hat=(40, 5 * s, 1 * s, .5))
    if hst == 'short': shape(Xh(smooth([(-42 * hs, hy - 10 * hs), (-38 * hs, hy - 40 * hs), (0, hy - 54 * hs), (38 * hs, hy - 40 * hs), (42 * hs, hy - 10 * hs), (24 * hs, hy - 30 * hs), (-10 * hs, hy - 34 * hs)], 3)), hair, 3 * s, hat=(30, 5 * s, 1 * s, .6))
    elif hst == 'spiky':
        pts = [(-40 * hs, hy - 18 * hs)] + [(x * hs, hy - (66 if i % 2 else 44) * hs) for i, x in enumerate(range(-36, 40, 12))] + [(40 * hs, hy - 18 * hs)]
        shape(Xh(pts), hair, 3 * s, hat=(80, 5 * s, 1 * s, .6))
    elif hst in ('long', 'bun'):
        shape(Xh(smooth([(-44 * hs, hy + 4 * hs), (-40 * hs, hy - 42 * hs), (0, hy - 56 * hs), (40 * hs, hy - 42 * hs), (44 * hs, hy + 4 * hs), (28 * hs, hy - 26 * hs), (0, hy - 36 * hs), (-28 * hs, hy - 26 * hs)], 3)), hair, 3 * s, hat=(30, 5 * s, 1 * s, .6))
        if hst == 'bun': shape(Xh(ell(0, hy - 62 * hs, 22 * hs, 18 * hs, 16)), hair, 3 * s, hat=(30, 5 * s, 1 * s, .6))
    hat = sp.get('hat')
    hc = sp.get('hatcol', P['red'])
    if hat == 'brim': shape(Xh(ell(0, hy - 34 * hs, 70 * hs, 14 * hs, 24)), hc, 3.4 * s); shape(Xh([(-38 * hs, hy - 36 * hs), (-34 * hs, hy - 76 * hs), (34 * hs, hy - 76 * hs), (38 * hs, hy - 36 * hs)]), hc, 3.4 * s, sh=dict(depth=.4, sp=4 * s)); shape(Xh(rect(-38 * hs, hy - 50 * hs, 76 * hs, 10 * hs)), dark(hc, .6), 2 * s)
    elif hat == 'cap': shape(Xh(smooth([(-42 * hs, hy - 22 * hs), (-36 * hs, hy - 56 * hs), (0, hy - 64 * hs), (36 * hs, hy - 56 * hs), (42 * hs, hy - 22 * hs)], 3)), hc, 3.2 * s, tn=.3); shape(Xh([(-10 * hs, hy - 26 * hs), (64 * hs, hy - 20 * hs), (60 * hs, hy - 10 * hs), (-10 * hs, hy - 16 * hs)]), hc, 3 * s)
    elif hat == 'beanie': shape(Xh(smooth([(-44 * hs, hy - 18 * hs), (-40 * hs, hy - 58 * hs), (0, hy - 70 * hs), (40 * hs, hy - 58 * hs), (44 * hs, hy - 18 * hs)], 3)), hc, 3.2 * s, hat=(0, 5 * s, 1 * s, .5)); shape(Xh(rect(-46 * hs, hy - 26 * hs, 92 * hs, 14 * hs)), dark(hc, .8), 2.6 * s)
    elif hat == 'scarf': shape(Xh(smooth([(-48 * hs, hy + 10 * hs), (-46 * hs, hy - 44 * hs), (0, hy - 62 * hs), (46 * hs, hy - 44 * hs), (48 * hs, hy + 10 * hs), (34 * hs, hy - 28 * hs), (0, hy - 40 * hs), (-34 * hs, hy - 28 * hs)], 3)), hc, 3.2 * s, hat=(40, 6 * s, 1 * s, .4))

def robot_teacher(ox, oy, s):
    X = lambda pts: T(pts, ox, oy, s)
    fillp(X(ell(0, 4, 90, 12, 24)), P['plum'], .35)
    for wx in (-40, 40): shape(X(ell(wx, -20, 22, 22, 18)), INK, 3 * s); shape(X(ell(wx, -20, 8, 8, 10)), P['steel'], 2 * s)
    shape(X(rect(-60, -70, 120, 40)), P['steelD'], 3.4 * s)
    shape(X(rrect(-70, -250, 140, 186, 16)), (0.62, 0.70, 0.74), 4 * s, sh=dict(depth=.45, sp=4 * s, side=(-.6, .8)))
    shape(X(rect(-40, -220, 80, 60)), P['cream'], 2.6 * s); text('B7', ox, oy - 178 * s, 34 * s, anchor='c', col=P['blue'])
    for k in range(3): shape(X(ell(-30 + k * 30, -130, 7, 7, 10)), (P['red'], P['yellow'], P['green'])[k], 1.6 * s)
    shape(X([(-70, -236), (-110, -180), (-98, -170), (-62, -214)]), P['steel'], 3 * s); shape(X([(70, -236), (120, -300), (132, -290), (78, -214)]), P['steel'], 3 * s)
    line(X([(126, -296), (170, -360)]), 4 * s, col=P['brown']); fillp(X(ell(170, -362, 4, 4, 8)), P['white'])
    shape(X(rect(-14, -270, 28, 22)), P['steelD'], 2.4 * s)
    shape(X(rrect(-70, -380, 140, 112, 18)), (0.50, 0.56, 0.60), 4 * s, sh=dict(depth=.4, sp=4 * s))
    shape(X(rrect(-54, -366, 108, 82, 12)), (0.15, 0.25, 0.22), 3 * s)
    glow(ox, oy - 325 * s, 50 * s, P['green'], 4, .1)
    for ex in (-22, 22): shape(X(rect(ex - 8, -346, 16, 16)), (0.55, 0.95, 0.65), 1.4 * s)
    line(X([(-22, -306), (0, -296), (22, -306)]), 3 * s, col=(0.55, 0.95, 0.65))
    line(X([(0, -380), (0, -420)]), 3 * s); shape(X(ell(0, -426, 9, 9, 10)), P['red'], 2 * s)

def cat_pic(ox, oy, s):
    X = lambda pts: T(pts, ox, oy, s)
    fillp(X(ell(0, 4, 50, 8, 20)), P['plum'], .35)
    line(X([(36, -10), (66, -30), (70, -60)]), 7 * s, col=INK)
    shape(X(ell(0, -24, 44, 26, 20)), (0.12, 0.10, 0.14), 3 * s)
    shape(X(ell(-40, -50, 22, 20, 16)), (0.12, 0.10, 0.14), 3 * s)
    shape(X([(-58, -62), (-56, -84), (-46, -66)]), INK, 2 * s); shape(X([(-36, -66), (-28, -86), (-22, -64)]), INK, 2 * s)
    for ex in (-48, -32): fillp(X(ell(ex, -52, 4, 3, 8)), P['yellow'])

# ---------------- nepřátelé ----------------
def boar(ox, oy, s):
    X = lambda pts: T(pts, ox, oy, s)
    fur = (0.36, 0.26, 0.20)
    for lx in (-50, -26, 30, 52): shape(X(rect(lx, -10, 14, 40)), fur, 3 * s)
    body = smooth([(-90, -20), (-70, -70), (0, -90), (70, -76), (96, -36), (80, 0), (-60, 4)], 4)
    shape(X(body), fur, 4.2 * s, sh=dict(depth=.55, sp=4 * s, cross=.3, side=(0, 1)))
    for k in range(14): line(X([(-60 + k * 10, -82 + abs(k - 7) * 1.6), (-56 + k * 10, -98 + abs(k - 7) * 1.6)]), 2 * s)
    head = smooth([(-70, -66), (-120, -56), (-146, -30), (-140, -10), (-100, -4), (-70, -10)], 4)
    shape(X(head), fur, 4 * s, sh=dict(depth=.4, sp=4 * s, side=(0, 1)))
    shape(X(ell(-142, -22, 10, 13, 12)), P['pinkD'], 2.4 * s); fillp(X(ell(-144, -20, 2, 3, 6)), INK)
    shape(X([(-128, -12), (-118, -40), (-112, -14)]), P['white'], 2 * s)
    fillp(X(ell(-104, -44, 6, 5, 10)), P['red']); fillp(X(ell(-105, -44, 2.4, 2.4, 6)), INK); line(X([(-114, -54), (-94, -48)]), 3 * s)
    shape(X([(-82, -70), (-74, -96), (-64, -72)]), fur, 2.6 * s)
    line(X([(92, -40), (110, -50), (106, -64)]), 3 * s)
def drone(ox, oy, s):
    X = lambda pts: T(pts, ox, oy, s)
    fillp(X(ell(0, 60, 70, 10, 20)), P['plum'], .3)
    for (ax, ay) in ((-80, -20), (80, -20)):
        line(X([(0, 0), (ax, ay)]), 6 * s, col=P['steelD']); line(X([(0, 0), (ax, ay)]), 1.6 * s)
        shape(X(ell(ax, ay - 8, 44, 8, 20)), P['steel'], 2.4 * s, a=.6); line(X([(ax - 44, ay - 8), (ax + 44, ay - 8)]), 2 * s)
    shape(X(rrect(-44, -20, 88, 50, 14)), (0.30, 0.32, 0.36), 3.6 * s, sh=dict(depth=.4, sp=4 * s))
    glow(ox, oy + 8 * s, 34 * s, P['red'], 5, .16); shape(X(ell(0, 8, 14, 14, 16)), P['red'], 3 * s); fillp(X(ell(-4, 4, 4, 4, 8)), P['white'])
    line(X([(-30, 30), (-40, 50)]), 3 * s); line(X([(30, 30), (40, 50)]), 3 * s)
def guard_robot(ox, oy, s):
    X = lambda pts: T(pts, ox, oy, s)
    fillp(X(ell(0, 4, 170, 16, 30)), P['plum'], .35)
    for tx in (-1, 1):
        shape(X(rrect(tx * 90 - 50, -70, 100, 70, 26)), (0.20, 0.19, 0.24), 4 * s)
        for k in range(5): shape(X(ell(tx * 90 - 34 + k * 17, -34, 7, 7, 8)), P['steelD'], 1.6 * s)
    shape(X(rect(-110, -320, 70, 160)), P['yellow'], 3.6 * s, hat=(0, 6 * s, 1 * s, .4)); text('BATTERY', ox - 75 * s, oy - 230 * s, 14 * s, anchor='c', rot=-90)
    shape(X([(-100, -340), (100, -340), (120, -100), (-120, -100)]), (0.48, 0.52, 0.46), 4.6 * s, sh=dict(depth=.5, sp=5 * s, cross=.3, dots=60, side=(-.6, .8)))
    for (x, y) in ((-80, -320), (80, -320), (-96, -120), (96, -120)): fillp(X(ell(x, y, 6, 6, 8)), INK)
    shape(X(rect(-50, -300, 100, 70)), P['steelD'], 3 * s); text('GUARD', ox, oy - 258 * s, 22 * s, anchor='c', col=P['yellow'])
    for sx in (-1, 1):
        shape(X([(sx * 100, -330), (sx * 160, -300), (sx * 170, -190), (sx * 130, -190), (sx * 120, -280)]), (0.40, 0.44, 0.40), 4 * s, sh=dict(depth=.4, sp=4 * s))
        shape(X(rect(sx * 150 - 20, -200, 40, 80)), (0.22, 0.22, 0.26), 3.4 * s); fillp(X(ell(sx * 150, -118, 8, 8, 10)), P['red'])
    shape(X(rrect(-64, -430, 128, 96, 20)), (0.44, 0.48, 0.42), 4.4 * s, sh=dict(depth=.4, sp=4 * s))
    shape(X(rect(-50, -400, 100, 26)), INK, 3 * s); glow(ox, oy - 387 * s, 60 * s, P['red'], 5, .14); shape(X(rect(-40, -394, 80, 14)), P['red'], 1.8 * s)
    line(X([(30, -430), (40, -480)]), 3 * s); fillp(X(ell(40, -484, 6, 6, 8)), P['red'])

SPEC = {
    'vik': dict(coat=(0.42, 0.30, 0.22), pants=(0.28, 0.28, 0.30), hat='beanie', hatcol=(0.30, 0.36, 0.30), beard='stubble', expr='stern', item='pistol', scarf=P['red'], vest=(0.30, 0.26, 0.22)),
    'mira': dict(coat=P['teal'], pants=(0.36, 0.30, 0.28), hat='scarf', hatcol=P['orange'], hstyle='none', hair=P['brown2'], expr='stern', apron=P['cream'], item='bag'),
    'rose': dict(coat=P['pinkD'], clen='dress', dress=P['purple'], hstyle='bun', hair=(0.80, 0.80, 0.82), age=1, glasses=True, expr='smile', item='teapot', shoes=P['brown']),
    'tom': dict(kid=True, coat=P['blue'], pants=(0.40, 0.36, 0.30), hat='cap', hatcol=P['red'], hair=P['brown'], expr='scared', shoes=P['white']),
    'lena': dict(coat=P['white'], pants=(0.30, 0.40, 0.48), hstyle='short', hair=P['black'] if 'black' in P else INK, expr='stern', stetho=True, item='clipboard', card=True),
    'farmer': dict(coat=P['red'], overalls=P['blue'], pants=P['blue'], hat='brim', hatcol=(0.70, 0.58, 0.36), beard='full', bcol=(0.60, 0.56, 0.52), age=1, expr='angry', item='shotgun'),
    'raider': dict(coat=(0.40, 0.28, 0.20), pants=(0.25, 0.25, 0.28), hstyle='spiky', hair=P['orange'], mask=P['red'], expr='angry', item='pistol', vest=(0.25, 0.22, 0.22)),
    'thug': dict(coat=(0.36, 0.40, 0.30), pants=(0.25, 0.25, 0.28), hat='cap', hatcol=(0.20, 0.20, 0.22), beard='stubble', expr='angry', item='pipe', vest=(0.50, 0.40, 0.30)),
    'captain': dict(coat=(0.30, 0.22, 0.20), clen='long', pants=(0.22, 0.22, 0.26), hat='brim', hatcol=P['red'], beard='mustache', bcol=INK, expr='stern', item='rifle', armor=True),
}

def sprite_npc(nm, fn, W=240, H=380, sc=.8, path=None):
    new(W, H, seed=sum(map(ord, nm)))
    fn(W / 2, H - 10, sc)
    save(path or os.path.join(NPC, nm + '.png'), mode='rgba', grain=.05)
def portrait(nm, fn, bg, lc, sc=1.55, oy=None, ox=420):
    cstart(sum(map(ord, nm)) + 7, bg, lc, .18)
    fn(ox, oy if oy is not None else 40 + 480 * sc, sc)
    cfin(nm)

def main():
    P.setdefault('black', INK)
    for nm in ('vik', 'mira', 'rose', 'tom', 'lena', 'farmer'):
        sp = SPEC[nm]; f = (lambda sp: (lambda x, y, s: person(x, y, s, sp)))(sp)
        sprite_npc(nm, f)
        bgs = {'vik': ((0.80, 0.55, 0.45), P['rust']), 'mira': ((0.70, 0.62, 0.52), P['brown']), 'rose': ((0.86, 0.74, 0.62), P['pinkD']), 'tom': ((0.62, 0.74, 0.66), P['tealD']), 'lena': ((0.80, 0.88, 0.84), P['tealD']), 'farmer': ((0.80, 0.70, 0.52), P['olive'])}[nm]
        portrait('npc_' + nm, f, bgs[0], bgs[1], sc=2.6 if nm == 'tom' else 2.25, oy=(30 + 337 * 2.6) if nm == 'tom' else (30 + 480 * 2.25), ox=470)
    sprite_npc('robot', robot_teacher, sc=.8)
    portrait('npc_robot', robot_teacher, (0.62, 0.74, 0.66), P['tealD'], sc=2.0, oy=30 + 430 * 2.0, ox=440)
    # kočka (předmět) a nepřátelé
    new(240, 240, seed=77); cat_pic(130, 200, 1.2); save(os.path.join(OUT, 'cat.png'), mode='rgba', grain=.06)
    for nm, (W, H, sc) in {'raider': (250, 400, .82), 'thug': (270, 400, .82), 'captain': (272, 400, .82)}.items():
        sp = SPEC[nm]; f = (lambda sp: (lambda x, y, s: person(x, y, s, sp)))(sp)
        sprite_npc(nm, f, W, H, sc, os.path.join(FOE, nm + '.png'))
        portrait(nm, f, (0.70, 0.46, 0.42), P['plum'], sc=2.1, oy=30 + 480 * 2.1, ox=470)
    new(280, 200, seed=301); boar(160, 170, .9); save(os.path.join(FOE, 'boar.png'), mode='rgba', grain=.06)
    cstart(311, (0.66, 0.60, 0.42), P['olive'], .2); ground(380, (0.55, 0.48, 0.36)); boar(560, 370, 2.4); cfin('boar')
    new(270, 200, seed=302); drone(135, 110, .95); save(os.path.join(FOE, 'drone.png'), mode='rgba', grain=.06)
    cstart(312, (0.44, 0.40, 0.52), P['plum'], .2); drone(480, 200, 2.8); cfin('drone')
    new(400, 446, seed=303); guard_robot(200, 436, .82); save(os.path.join(FOE, 'guard.png'), mode='rgba', grain=.06)
    cstart(313, (0.50, 0.40, 0.52), P['plum'], .2); ground(420, (0.5, 0.48, 0.48)); guard_robot(480, 900, 1.9); cfin('guard')
    print('people ok')

if __name__ == '__main__':
    main()
