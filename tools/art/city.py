"""Sektor A1: nová místa (Brána, Náměstí, Supermarket, Byt paní Rose) a sdílené pomůcky pro city2.py.
Každá mapa se nakreslí dvakrát: 1080 x 1200 s mřížkou (art/outsideN.webp) a ve vysokém rozlišení bez mřížky,
z něhož se vyříznou zvětšeniny věcí (art/cu/<kind>.webp, 960 x 450) podle souřadnic v tools/art/screens.json."""
import os, json, sys
import cv2, numpy as np
from out3 import *
HERE = os.path.dirname(os.path.abspath(__file__))
SCR = json.load(open(os.path.join(HERE, 'screens.json')))
HS = 2.4                     # zvětšení pro zvětšeniny
GRID = True

def begin(seed, s=1.0):
    new(W_ * s, H_ * s, seed=seed)
    if s != 1.0:
        S.C.scale(s, s); S.K.scale(s, s)

def render(n, fn, seed, vig=(640, 560, 760, 760), vstr=.4):
    """nakreslí mapu outside<n>.webp a zvětšeniny pro všechny věci s kind 'c<n>_…'"""
    global GRID
    GRID = True; begin(seed); fn(); grid(); corners()
    save(os.path.join(BASE, 'outside%d.webp' % n), vig=vig, vstr=vstr, quality=82, paper=.05)
    GRID = False; begin(seed, HS); fn(); corners()
    tmp = '/tmp/hi_%d.png' % n
    save(tmp, vig=None, quality=95, paper=.05)
    big = cv2.imread(tmp); H, W = big.shape[:2]
    for o in SCR.get('out%d' % n, []):
        k = o.get('kind') or ''
        if not k.startswith('c%d_' % n) and not k.startswith('c0_'): continue
        crop_cu(big, o, k)
    print('outside%d ok' % n, flush=True)

def crop_cu(big, o, name):
    H, W = big.shape[:2]; s = W / W_
    x0, y0, w, h = o['x'] * T_, WALL + o['y'] * T_, o['w'] * T_, o['h'] * T_
    cx, cy = x0 + w / 2, y0 + h / 2
    A = 960 / 450
    bw = max(w * 1.3, h * 1.12 * A, 400); bw = min(bw, W_); bh = bw / A
    if bh > H_: bh = H_; bw = bh * A
    bx = min(max(0, cx - bw / 2), W_ - bw); by = min(max(0, cy - bh / 2), H_ - bh)
    c = big[int(by * s):int((by + bh) * s), int(bx * s):int((bx + bw) * s)]
    c = cv2.resize(c, (960, 450), interpolation=cv2.INTER_AREA)
    yy, xx = np.mgrid[0:450, 0:960].astype(np.float32)
    d = np.sqrt(((xx - 480) / 560) ** 2 + ((yy - 225) / 330) ** 2); v = np.clip((d - .55) * 1.4, 0, 1)[..., None] * .5
    c = (c.astype(np.float32) * (1 - v) + c.astype(np.float32) * np.array([0.35, 0.25, 0.3]) * v).astype(np.uint8)
    cv2.imwrite(os.path.join(CU, name + '.webp'), c, [cv2.IMWRITE_WEBP_QUALITY, 82])

# ---------------- podklady ----------------
def tile_floor(c1, c2, size=60, a=.6, lines=True):
    fillp(rect(0, WALL, W_, H_ - WALL), c1)
    for r in range(int((H_ - WALL) / size)):
        for c in range(int(W_ / size)):
            if (r + c) % 2: fillp(rect(c * size, WALL + r * size, size, size), c2, a)
    if lines:
        for r in range(int((H_ - WALL) / size) + 1): line([(0, WALL + r * size), (W_, WALL + r * size)], 1.0, .25, taper=False, amp=.8)
    shade(rect(0, WALL, W_, H_ - WALL), depth=.25, sp=8, a=.35, side=(-.6, .8))
def wood_floor(c1, c2):
    fillp(rect(0, WALL, W_, H_ - WALL), c1)
    for r in range(0, H_ - WALL, 40):
        off = (r // 40) % 3 * 70
        line([(0, WALL + r), (W_, WALL + r)], 1.4, .5, taper=False)
        for x in range(-off, W_, 210): line([(x, WALL + r), (x, WALL + r + 40)], 1.2, .45, taper=False)
        if (r // 40) % 2: fillp(rect(0, WALL + r, W_, 40), c2, .35)
    shade(rect(0, WALL, W_, H_ - WALL), depth=.3, sp=8, a=.35, side=(-.6, .8))
def wall_in(col, col2=None, y0=0, y1=WALL, stripes=0):
    fillp(rect(0, y0, W_, y1 - y0), col)
    if stripes:
        for x in range(0, W_, stripes): fillp(rect(x, y0, stripes / 2.6, y1 - y0), col2 or dark(col, .9), .5)
    shape(rect(0, y1 - 16, W_, 16), dark(col, .7), 3.4, tn=.3)
    shade(rect(0, y0, W_, y1 - y0), depth=.35, sp=7, a=.35, side=(.8, .6))
def sign(x, y, w, h, txt, col, tcol=INK, size=34, rot=0, sub=None, subsize=None):
    shape(T(rect(x, y, w, h), rot=rot, cx=x + w / 2, cy=y + h / 2), col, 4, sh=dict(depth=.4, sp=5, dots=60))
    text(txt, x + w / 2, y + h / 2 + size * .36 - (subsize or 0) * .6 if sub else y + h / 2 + size * .36, size, col=tcol, anchor='c', rot=rot)
    if sub: text(sub, x + w / 2, y + h / 2 + size * .36 + (subsize or size * .6) * .9, subsize or size * .6, col=tcol, anchor='c', rot=rot)
def window(x, y, w, h, frame=P['white'], glass=(0.30, 0.36, 0.46), broken=False, cross=True):
    shape(rect(x, y, w, h), frame, 3.6)
    g = rect(x + 6, y + 6, w - 12, h - 12); shape(g, glass, 2.4, tn=.35)
    line([(x + 14, y + h - 18), (x + w * .45, y + 14)], 2, .5, col=P['white'])
    if cross: line([(x + w / 2, y + 6), (x + w / 2, y + h - 6)], 3); line([(x + 6, y + h / 2), (x + w - 6, y + h / 2)], 3)
    if broken: crack([(x + w * .3, y + 8), (x + w * .45, y + h * .4), (x + w * .38, y + h * .7)], 2.2)
def car(cx, cy, s=1.0, col=P['red'], rot=0, roof=None, extra=None):
    X = lambda p: T(p, cx, cy, s, rot)
    cast(X(rect(-120, -10, 240, 60)), -16, 10)
    body = [(-130, 30), (-130, -6), (-96, -16), (-60, -56), (60, -56), (96, -16), (130, -10), (132, 30)]
    shape(X(body), col, 4.4 * s, sh=dict(depth=.5, sp=5, cross=.3, side=(-.6, .8)))
    shape(X([(-50, -50), (-4, -50), (-4, -16), (-84, -16)]), (0.32, 0.38, 0.48), 2.6 * s, tn=.3)
    shape(X([(4, -50), (52, -50), (86, -16), (4, -16)]), (0.32, 0.38, 0.48), 2.6 * s, tn=.3)
    line(X([(-120, 4), (120, 6)]), 2 * s, .7)
    for wx in (-82, 82): shape(X(ell(wx, 32, 24, 24, 18)), INK, 3 * s); shape(X(ell(wx, 32, 10, 10, 12)), P['steel'], 2 * s)
    if roof: shape(X(rect(-24, -70, 48, 14)), roof, 2.6 * s)
    if extra: extra(X)
def truck(cx, cy, s=1.0, col=P['olive']):
    X = lambda p: T(p, cx, cy, s)
    cast(X(rect(-180, 0, 360, 70)), -18, 12)
    shape(X(rect(-180, -110, 250, 140)), col, 4.6 * s, sh=dict(depth=.55, sp=5, cross=.4, dots=120, side=(-.6, .8)))
    for k in range(5): line(X([(-170 + k * 50, -100), (-170 + k * 50, 20)]), 1.6 * s, .6)
    shape(X([(70, 30), (70, -80), (140, -80), (180, -30), (180, 30)]), dark(col, .85), 4.4 * s, sh=dict(depth=.5, sp=5))
    shape(X([(84, -70), (134, -70), (164, -34), (84, -34)]), (0.32, 0.38, 0.48), 2.6 * s, tn=.3)
    crack(X([(100, -66), (118, -48), (110, -40)]), 1.8 * s)
    for wx in (-130, -60, 130): shape(X(ell(wx, 36, 28, 28, 18)), INK, 3.4 * s); shape(X(ell(wx, 36, 11, 11, 12)), P['steel'], 2 * s)
    fillp(X(rect(-180, -110, 90, 140)), P['rust'], .35)
def tree(cx, cy, s=1.0, green=True):
    X = lambda p: T(p, cx, cy, s)
    shape(X([(-10, 0), (-8, -90), (8, -90), (12, 0)]), P['brown'], 3.4 * s, hat=(80, 5, 1, .5))
    if green:
        for (dx, dy, r) in ((-40, -110, 44), (36, -116, 46), (0, -150, 52), (-10, -96, 40)):
            shape(X(smooth([(dx + r * math.cos(t) * rnd.uniform(.8, 1.1), dy + r * .8 * math.sin(t) * rnd.uniform(.8, 1.1)) for t in [i * math.pi / 5 for i in range(10)]], 3)), P['green'], 3.2 * s, sh=dict(depth=.5, sp=4, side=(-.6, .8)))
    else:
        line(X([(0, -80), (-40, -130)]), 4 * s); line(X([(2, -70), (44, -120)]), 4 * s); line(X([(0, -88), (6, -150)]), 3.4 * s)
def bench(x, y, w=150, col=P['brown']):
    shape(rect(x, y, w, 14), col, 3); shape(rect(x, y - 30, w, 12), col, 3)
    for lx in (x + 10, x + w - 18): shape(rect(lx, y + 14, 8, 26), INK, 2)
def crate(x, y, w=60, h=50, col=P['brown']):
    shape(rect(x, y, w, h), col, 3.4, hat=(0, 8, 1, .3)); line([(x, y), (x + w, y + h)], 2.4); line([(x + w, y), (x, y + h)], 2.4)
def sky_city(seed_cols=None):
    cols = seed_cols or [(0.90, 0.62, 0.46), (0.86, 0.57, 0.47), (0.80, 0.53, 0.49), (0.73, 0.50, 0.52), (0.66, 0.48, 0.54)]
    for i, c in enumerate(cols): fillp(rect(0, i * 40, W_, 46), c)
    for k in range(-300, W_ + 300, 24): line([(k, 0), (k - 200, 200)], 1.2, .14, col=P['rust'])
def facade(x, y, w, h, col, roof=None):
    shape(rect(x, y, w, h), col, 4.4, sh=dict(depth=.45, sp=5, side=(-.7, .7), dots=80))
    if roof: shape(rect(x - 6, y - 14, w + 12, 18), roof, 3.4)
def door_pic(x, y, w, h, col=(0.25, 0.22, 0.28)):
    shape(rect(x, y, w, h), col, 3.6, sh=dict(depth=.7, sp=4, a=.6)); line([(x + w / 2, y + 4), (x + w / 2, y + h)], 2)

# ---------------- Brána (out5) ----------------
def draw5():
    sky_city()
    skyline(330, 760, 226, 160)
    # strážní věž nájezdníků uprostřed
    for (a, b) in (((520, 236), (540, 70)), ((600, 236), (580, 70)), ((524, 180), (596, 140)), ((596, 180), (524, 140))): line([a, b], 4)
    shape(rect(510, 40, 100, 40), P['brown2'], 3.6, hat=(0, 7, 1, .4)); shape([(500, 40), (560, 4), (620, 40)], P['rust'], 3.4)
    line([(612, 4), (612, -30)], 2.6); shape([(612, -30), (650, -20), (612, -10)], P['red'], 2)
    # cedule WELCOME (x 0-2)
    for px_ in (70, 290): line([(px_, 236), (px_, 150)], 7)
    shape(rect(16, 40, 330, 120), P['green'], 4.6, sh=dict(depth=.45, sp=5, dots=200))
    text('WELCOME TO', 181, 84, 30, anchor='c', col=P['white']); text('GREENFIELD', 181, 130, 40, anchor='c', col=P['white'])
    for (x, y) in ((40, 60), (300, 140)): fillp(ell(x, y, 10, 6, 10), P['rust'], .6)
    crack([(250, 46), (276, 90), (262, 120)], 2.2)
    # zeď s nápisem (x 6-8)
    shape(rect(724, 60, 356, 178), (0.62, 0.60, 0.58), 4.6, sh=dict(depth=.5, sp=5, cross=.3, dots=250))
    for yy in range(60, 238, 36): line([(724, yy), (1080, yy)], 1.4, .5, taper=False)
    text("CAPTAIN'S TOWN", 902, 122, 32, anchor='c', col=P['red'], rot=-3); text('PAY OR GO BACK', 902, 176, 30, anchor='c', col=P['red'], rot=-2)
    for (x, y) in ((760, 196), (1040, 90)): line([(x, y), (x + 2, y + 30)], 2.4, col=P['red'])
    # zem a silnice
    ground_tiles((0.58, 0.53, 0.48), (0.68, 0.62, 0.56)); road()
    # brána: zátarasy z pytlů s pískem nad i pod silnicí vpravo
    for (y0, y1) in ((480, 590), (730, 840)):
        for yy in range(y0, y1, 30):
            for xx in (980, 1030): shape(ell(xx, yy + 15, 26, 15, 14), (0.70, 0.62, 0.46), 2.6, tn=.35)
    for xx in range(980, 1080, 20): line([(xx, 470), (xx + 10, 460)], 1.6); line([(xx, 850), (xx + 10, 840)], 1.6)
    # náklaďák jako zátaras (x 4-6, y 0-1)
    truck(600, 430, 0.95, (0.45, 0.52, 0.40))
    # policejní auto (x 1-2, y 5-6)
    car(240, 1000, 0.95, P['white'], -4, roof=P['blue'], extra=lambda X: (shape(X(rect(-128, -6, 256, 18)), P['blue'], 2.6), text('POLICE', 240, 1004, 22, anchor='c', col=P['white'])))
    # taxi (x 5-6, y 5)
    car(720, 900, 0.85, P['yellow'], 3, roof=P['white'], extra=lambda X: text('TAXI', 720, 838, 18, anchor='c'))
    # kolo bez kol (x 3, y 6)
    cast(rect(380, 1010, 100, 30), -10, 8)
    line([(380, 1030), (420, 990), (460, 1030), (380, 1030)], 4, col=P['red']); line([(420, 990), (430, 970), (446, 966)], 4, col=P['red']); line([(380, 1030), (372, 1000), (388, 996)], 3)
    shape(ell(400, 1046, 10, 4, 10), INK, 2); shape(ell(470, 1046, 10, 4, 10), INK, 2)
    for (x, y) in ((140, 330), (900, 1120), (620, 1150), (980, 640)): stone(x, y, rnd.uniform(10, 18))

# ---------------- Náměstí (out6) ----------------
def draw6():
    sky_city([(0.86, 0.62, 0.50), (0.82, 0.58, 0.50), (0.76, 0.55, 0.52), (0.70, 0.52, 0.55), (0.64, 0.50, 0.56)])
    # kavárna (x 0-2)
    facade(0, 40, 362, 200, (0.80, 0.55, 0.40), P['brown2'])
    for k in range(7): fillp([(10 + k * 50, 110), (60 + k * 50, 110), (54 + k * 50, 150), (16 + k * 50, 150)], P['red'] if k % 2 else P['white'])
    outl([(10, 110), (360, 110), (354, 150), (16, 150)], 3)
    text('CAFE', 180, 94, 40, anchor='c', col=P['cream'])
    window(30, 160, 150, 76, broken=True); shape(rect(220, 160, 110, 76), P['slate3'], 3)
    shape(rect(236, 170, 80, 56), INK, 2.4); text('COFFEE', 276, 192, 14, anchor='c', col=P['white']); text('$2', 276, 216, 18, anchor='c', col=P['yellow'])
    # panelák se dveřmi (x 3)
    facade(362, 0, 120, 240, (0.62, 0.62, 0.66))
    for yy in (20, 80): window(378, yy, 40, 44, cross=False); window(426, yy, 40, 44, cross=False)
    fillp(rect(384, 26, 28, 32), P['yellow'], .8)
    door_pic(392, 150, 60, 90); text('APARTMENTS', 422, 142, 12, anchor='c')
    # banka (x 4-6)
    facade(482, 30, 356, 210, (0.86, 0.84, 0.78), (0.70, 0.68, 0.64))
    shape([(470, 34), (660, -6), (850, 34)], (0.80, 0.78, 0.72), 4); text('BANK', 660, 76, 40, anchor='c')
    for cx_ in (530, 600, 720, 790): shape(rect(cx_ - 14, 96, 28, 140), P['white'], 3, sh=dict(depth=.5, sp=4))
    door_pic(632, 150, 56, 90, (0.35, 0.28, 0.22))
    # supermarket (x 7-8)
    facade(838, 40, 242, 200, (0.45, 0.62, 0.72), P['white'])
    sign(850, 52, 218, 40, 'SUPERMARKET', P['yellow'], size=24)
    window(852, 110, 90, 126, broken=True); shape(rect(950, 110, 120, 128), (0.30, 0.36, 0.46), 3, tn=.3); line([(1010, 110), (1010, 238)], 3)
    # dlažba náměstí
    tile_floor((0.66, 0.62, 0.58), (0.72, 0.68, 0.62), 60, .55)
    shape([(0, 950), (1080, 950), (1080, 1200), (0, 1200)], (0.34, 0.32, 0.36), 3.6, sh=dict(depth=.5, sp=6, a=.5))
    for k in range(6): shape(rect(420, 960 + k * 40, 120, 20), P['white'], 1.8, a=.85)
    # stánek (x 1-2, y 1)
    cast(rect(120, 360, 240, 100))
    shape(rect(124, 400, 232, 70), P['brown'], 3.6, hat=(0, 8, 1, .3))
    for k in range(6): fillp([(110 + k * 44, 330), (154 + k * 44, 330), (158 + k * 44, 370), (114 + k * 44, 370)], P['teal'] if k % 2 else P['cream'])
    outl([(110, 330), (374, 330), (378, 370), (114, 370)], 3); line([(124, 370), (124, 470)], 4); line([(356, 370), (356, 470)], 4)
    for (x, c) in ((150, P['red']), (210, P['green']), (270, P['orange'])):
        crate(x, 410, 50, 40)
        for k in range(4): shape(ell(x + 12 + k * 9, 406, 7, 7, 10), c, 1.8)
    # informační tabule (x 6, y 1)
    line([(740, 470), (740, 420)], 5); line([(800, 470), (800, 420)], 5)
    shape(rect(724, 340, 94, 84), P['cream'], 3.6, sh=dict(depth=.4, sp=4))
    text('INFO', 771, 362, 16, anchor='c', col=P['blue']); line([(736, 380), (806, 380)], 1.4)
    for (a, b) in (((740, 400), (800, 392)), ((770, 380), (772, 416))): line([a, b], 2, col=P['red'])
    shape(rect(760, 396, 16, 12), P['steel'], 1.8)
    # semafor (x 4, y 2)
    line([(540, 590), (540, 470)], 6); shape(rect(522, 420, 36, 76), INK, 3)
    for k, c in enumerate((P['red'], P['yellow'], P['green'])): shape(ell(540, 434 + k * 23, 9, 9, 12), c if k != 1 else (0.4, 0.35, 0.2), 1.8)
    glow(540, 434, 24, P['red'], 4, .15)
    # telefonní budka (x 8, y 5)
    cast(rect(980, 860, 90, 100))
    shape(rect(982, 820, 86, 140), P['red'], 4, sh=dict(depth=.5, sp=4)); window(992, 846, 66, 90, frame=P['red'])
    text('PHONE', 1025, 838, 14, anchor='c', col=P['white'])
    # park (x 1-2, y 5-6)
    shape(smooth([(130, 860), (350, 850), (360, 1040), (120, 1050)], 3), (0.50, 0.62, 0.38), 3.4, sh=dict(depth=.4, sp=6, a=.5))
    for _ in range(40): x, y = rnd.uniform(140, 340), rnd.uniform(870, 1030); line([(x, y), (x + 2, y - 8)], 1.2, .7, col=(0.25, 0.4, 0.2))
    tree(200, 960, 1.0, True); bench(250, 1010, 90)
    for (x, y) in ((620, 700), (980, 600), (90, 760)): stone(x, y, rnd.uniform(8, 14))

# ---------------- Supermarket (out7) ----------------
def shelf(x, y, w, h, items):
    cast(rect(x, y, w, h), -14, 10)
    shape(rect(x, y, w, h), (0.70, 0.72, 0.76), 4, sh=dict(depth=.4, sp=5, side=(-.6, .8)))
    n = max(2, int(h / 70))
    for i in range(n):
        sy = y + 14 + i * (h - 20) / n; line([(x, sy + (h - 20) / n - 6), (x + w, sy + (h - 20) / n - 6)], 3)
        xx = x + 8
        while xx < x + w - 16:
            c = rnd.choice(items); bw = rnd.choice((14, 18, 22)); bh = (h - 20) / n - 16
            shape(rect(xx, sy + 4, bw, bh), c, 1.8, tn=.3); xx += bw + 4
def draw7():
    wall_in((0.80, 0.82, 0.78), (0.74, 0.78, 0.74), stripes=0)
    for x in range(0, W_, 40): line([(x, 0), (x, 224)], 1, .2, taper=False)
    # otevírací doba (x 0-2)
    shape(rect(30, 40, 300, 150), P['white'], 4, sh=dict(depth=.3, sp=5))
    text('OPEN', 180, 84, 30, anchor='c', col=P['green']); text('MON - SAT  8:00 - 20:00', 180, 128, 20, anchor='c'); text('SUNDAY: CLOSED', 180, 164, 20, anchor='c', col=P['red'])
    # výprodej (x 3-5)
    line([(360, 30), (720, 30)], 2); shape([(380, 40), (700, 40), (690, 190), (390, 190)], P['yellow'], 4.4, sh=dict(depth=.35, sp=5))
    text('SALE!', 540, 100, 44, anchor='c', col=P['red']); text('HALF PRICE', 540, 160, 32, anchor='c')
    # kancelář (x 6-8)
    shape(rect(740, 30, 320, 196), (0.55, 0.50, 0.46), 4); window(760, 50, 160, 110, frame=P['brown2'])
    door_pic(950, 60, 90, 166, (0.45, 0.36, 0.28)); text('OFFICE', 995, 52, 16, anchor='c', col=P['white'])
    tile_floor((0.84, 0.84, 0.80), (0.70, 0.74, 0.74), 60, .6)
    # regály
    shelf(124, 260, 112, 340, [(0.45, 0.30, 0.22), P['brown'], P['cream'], P['green'], P['red']])
    text('COFFEE · TEA', 180, 256, 14, anchor='c')
    shelf(484, 260, 112, 340, [P['brown2'], P['pink'], P['red'], P['purple'], P['yellow']])
    text('CHOCOLATE', 540, 256, 14, anchor='c')
    # lednice (x 8, y 0-1)
    cast(rect(964, 250, 112, 230))
    shape(rect(964, 246, 112, 234), P['white'], 4, sh=dict(depth=.4, sp=5)); shape(rect(974, 258, 92, 210), (0.70, 0.84, 0.88), 2.6, tn=.2)
    for k in range(3): line([(974, 320 + k * 60), (1066, 320 + k * 60)], 2)
    for (x, y, c) in ((984, 296, P['white']), (1010, 296, P['white']), (1040, 356, P['yellow']), (990, 416, P['orange'])): shape(rect(x, y, 16, 22), c, 1.6)
    text('MILK', 1020, 470, 14, anchor='c')
    # kancelářský stůl (x 7, y 1)
    shape(rect(846, 400, 108, 50), P['brown'], 3.6, hat=(0, 7, 1, .3)); shape(rect(856, 450, 10, 26), P['brown2'], 2); shape(rect(934, 450, 10, 26), P['brown2'], 2)
    shape(T(rect(-22, -14, 44, 28), 880, 392, rot=-8), P['white'], 2); shape(rect(910, 380, 30, 30), P['blue'], 2.4); shape(rect(918, 384, 14, 9), P['steel'], 1.4)
    # ovoce a zelenina (x 1-2, y 5)
    for (x, c) in ((130, P['red']), (190, P['yellow']), (250, P['brown']), (310, P['green'])):
        crate(x - 4, 880, 56, 50, (0.62, 0.48, 0.32))
        for k in range(5): shape(ell(x + 6 + (k % 3) * 14, 874 - (k // 3) * 10, 8, 7, 10), c, 1.8, tn=.3)
    # pokladna (x 6-7, y 5)
    cast(rect(724, 860, 230, 90))
    shape(rect(724, 870, 232, 74), (0.42, 0.40, 0.46), 4, sh=dict(depth=.4, sp=5)); shape(rect(740, 852, 110, 20), INK, 2.4)
    shape(rect(860, 820, 70, 52), (0.55, 0.55, 0.60), 3.2); shape(rect(868, 828, 54, 18), (0.30, 0.50, 0.40), 2); text('10.50', 895, 843, 14, anchor='c', col=P['yellow'])
    # kaluž a smetí
    fillp(smooth([(560, 1060), (660, 1050), (690, 1100), (580, 1120)], 3), (0.55, 0.62, 0.70), .6)
    for (x, y) in ((420, 760), (780, 700), (120, 1120)): shape(T(rect(-12, -6, 24, 12), x, y, rot=rnd.uniform(-40, 40)), P['white'], 1.4)

# ---------------- Byt paní Rose (out8) ----------------
def draw8():
    wall_in((0.86, 0.74, 0.62), (0.80, 0.66, 0.56), stripes=36)
    for x in range(18, W_, 36):
        for y in range(20, 220, 44): shape(ell(x, y, 4, 4, 8), P['pinkD'], 1.0, a=.6)
    # okno s výhledem na město (x 0-1)
    shape(rect(24, 30, 196, 170), P['white'], 4)
    fillp(rect(36, 42, 172, 146), (0.90, 0.62, 0.46))
    for (x, w, h) in ((40, 30, 80), (74, 24, 110), (102, 40, 70), (146, 26, 120), (176, 30, 90)): fillp(rect(x, 188 - h, w, h), SIL)
    line([(122, 42), (122, 188)], 3); line([(36, 112), (208, 112)], 3)
    for (x0, c) in ((14, P['red']), (196, P['red'])): shape([(x0, 24), (x0 + 30, 24), (x0 + 24, 210), (x0 + 4, 210)], c, 2.6, sh=dict(depth=.5, sp=4))
    # fotky (x 2-3)
    for (x, y, w, h, c) in ((262, 46, 80, 96, P['brown']), (356, 70, 70, 84, P['yellow']), (290, 152, 110, 60, P['brown2'])):
        shape(rect(x, y, w, h), c, 3); shape(rect(x + 8, y + 8, w - 16, h - 16), P['cream'], 2, tn=.3)
        shape(ell(x + w / 2, y + h * .42, w * .14, h * .14, 12), P['skinD'], 1.6); shape([(x + w * .3, y + h - 10), (x + w / 2, y + h * .58), (x + w * .7, y + h - 10)], P['slate'], 1.6)
    # hodiny (x 4)
    shape(ell(540, 110, 46, 46, 30), P['white'], 4); shape(ell(540, 110, 38, 38, 26), P['cream'], 2)
    line([(540, 110), (540, 80)], 3); line([(540, 110), (562, 104)], 3)
    for k in range(12): a_ = k * math.pi / 6; fillp(ell(540 + 32 * math.cos(a_), 110 + 32 * math.sin(a_), 2.4, 2.4, 6), INK)
    # police s knihami (x 5-6)
    shape(rect(610, 24, 220, 200), P['brown2'], 4)
    for sy in (84, 144, 204):
        line([(610, sy), (830, sy)], 3); xx = 618
        while xx < 820:
            bw = rnd.choice((10, 14, 18)); shape(rect(xx, sy - rnd.choice((44, 50, 54)), bw, 50), rnd.choice((P['red'], P['blue'], P['green'], P['cream'], P['yellow'])), 1.6); xx += bw + 2
    # kuchyňská linka (x 7-8)
    shape(rect(850, 40, 220, 70), P['tealL'], 3.6, sh=dict(depth=.4, sp=4)); line([(960, 40), (960, 110)], 2.4)
    shape(rect(850, 150, 220, 74), P['tealL'], 3.6, sh=dict(depth=.4, sp=4)); shape(rect(846, 138, 228, 14), P['cream'], 3)
    shape(ell(920, 132, 26, 8, 14), P['steel'], 2.4); line([(1010, 138), (1010, 112), (1026, 106)], 3)
    for (x, c) in ((870, P['white']), (900, P['red'])): shape(rect(x, 120, 16, 18), c, 1.6)
    wood_floor((0.70, 0.52, 0.36), (0.62, 0.44, 0.30))
    shape(smooth([(260, 520), (820, 510), (840, 820), (240, 830)], 2), (0.70, 0.30, 0.30), 3, a=.85, hat=(45, 14, 1, .25))
    # televize (x 0-1, y 1)
    shape(rect(20, 420, 200, 56), P['brown'], 3.6); shape(rect(50, 340, 140, 86), INK, 3.6); shape(rect(60, 350, 120, 66), (0.30, 0.36, 0.40), 2, tn=.3)
    line([(120, 340), (100, 310)], 2); line([(120, 340), (146, 306)], 2)
    # stůl s čajem a židlemi (x 4-5, y 2)
    cast(rect(490, 540, 220, 80))
    shape(ell(600, 560, 110, 34, 30), P['brown'], 4, sh=dict(depth=.4, sp=5)); shape(rect(588, 590, 24, 50), P['brown2'], 2.4)
    shape(rect(570, 520, 40, 36), P['white'], 2.6); shape(ell(590, 520, 20, 6, 12), P['white'], 2); line([(610, 530), (626, 524)], 3)
    for x in (540, 650): shape(ell(x, 548, 12, 5, 10), P['white'], 2)
    for x in (470, 730): shape(rect(x - 20, 520, 40, 70), P['brown2'], 3)
    # postel (x 7-8, y 1-2)
    cast(rect(850, 380, 220, 220))
    shape(rect(856, 364, 210, 236), P['brown'], 4); shape(rect(866, 380, 190, 200), P['white'], 2.6); shape(rect(866, 470, 190, 110), P['pinkD'], 2.6, sh=dict(depth=.5, sp=4))
    shape(rect(886, 390, 70, 40), P['cream'], 2); shape(ell(820, 586, 26, 14, 16), P['red'], 2.6); shape(ell(820, 582, 16, 8, 12), P['cream'], 1.6)
    # skříň (x 8, y 4-5)
    cast(rect(964, 730, 110, 230))
    shape(rect(964, 716, 110, 240), P['brown2'], 4, sh=dict(depth=.5, sp=5)); line([(1019, 720), (1019, 950)], 2.4)
    for y in (820, 830): shape(ell(1008 + (y - 820), y, 4, 4, 8), P['yellow'], 1.4)
    shape([(990, 730), (1010, 730), (1008, 790), (992, 790)], P['red'], 1.8, a=.8)
    # koupelna (x 5-6, y 6)
    shape(rect(600, 960, 240, 100), P['white'], 3.6, sh=dict(depth=.4, sp=5)); shape(rect(612, 970, 216, 60), (0.66, 0.80, 0.86), 2, tn=.2)
    line([(820, 960), (820, 890), (790, 880)], 3); shape(ell(786, 880, 16, 8, 12), P['steel'], 2)
    line([(600, 940), (840, 940)], 2.4, .6); text('BATHROOM', 720, 932, 14, anchor='c')
    # dveře ven (vlevo dole)
    shape(rect(0, 940, 30, 140), (0.40, 0.30, 0.22), 3)

if __name__ == '__main__':
    which = sys.argv[1:] or ['5', '6', '7', '8']
    for n in which:
        n = int(n)
        render(n, {5: draw5, 6: draw6, 7: draw7, 8: draw8}[n], 500 + n)
