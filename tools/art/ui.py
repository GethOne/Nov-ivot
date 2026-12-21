"""Textury papíru a ručně kreslené rámečky (border-image) pro rozhraní."""
import numpy as np, cv2, math, random, os
from ink import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'ui')
os.makedirs(OUT, exist_ok=True)
R = random.Random(5)

def tile_noise(n, sig):
    a = np.random.rand(n, n).astype(np.float32)
    t = np.tile(a, (3, 3)); t = cv2.GaussianBlur(t, (0, 0), sig)
    return t[n:2*n, n:2*n]

def texture(name, base, n=512, grain=.10, fib=220, fibcol=None, dots=900, dotcol=(0.09, 0.07, 0.1), dota=.18, blot=.06):
    np.random.seed(len(name))
    b = np.array(base[::-1], np.float32)
    img = np.ones((n, n, 3), np.float32)*b
    g = tile_noise(n, .7); g = (g-g.mean())/g.std()
    big = tile_noise(n, 40); big = (big-big.mean())/big.std()
    img *= (1 + grain*0.5*g + blot*big)[..., None]
    big3 = np.tile(img, (3, 3, 1))
    fc = np.array((fibcol or [min(1, c*1.12) for c in base])[::-1], np.float32)
    for _ in range(fib):
        x, y = R.uniform(n, 2*n), R.uniform(n, 2*n); a = R.uniform(0, math.pi); L = R.uniform(6, 26)
        pts = [(x, y)]
        for k in range(4):
            a += R.uniform(-.5, .5); x += math.cos(a)*L/4; y += math.sin(a)*L/4; pts.append((x, y))
        col = fc if R.random() < .6 else b*0.86
        cv2.polylines(big3, [np.int32(pts)], False, col.tolist(), 1, cv2.LINE_AA)
    dc = np.array(dotcol[::-1], np.float32)
    for _ in range(dots):
        x, y, r = R.uniform(n, 2*n), R.uniform(n, 2*n), R.uniform(.4, 1.3)
        col = (b*(1-dota) + dc*dota).tolist()
        cv2.circle(big3, (int(x*4), int(y*4)), max(1, int(r*4)), col, -1, cv2.LINE_AA, 2)
    img = big3[n:2*n, n:2*n].copy()
    cv2.imwrite(os.path.join(OUT, name), (np.clip(img, 0, 1)*255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])

texture('paper.webp', P['paper'], grain=.07, fib=200, dots=1100, dota=.18, blot=.015)
texture('page.webp', P['page'], grain=.16, fib=160, fibcol=(0.2, 0.19, 0.19), dots=600, dotcol=(0.4, 0.38, 0.36), dota=.25, blot=.08)
texture('lined.webp', (0.93, 0.87, 0.67), grain=.09, fib=200, dots=900, dota=.2, blot=.03)

# tileable šrafy a tečky (průhledné), na barevné výplně
def hatch_tile(name, n=48, ang=45, sp=8, w=1.6, a=.55):
    new(n*3, n*3, seed=n)
    th = math.radians(ang); dx, dy = math.cos(th), math.sin(th)
    for o in range(-n*5, n*5, sp):
        x0, y0 = n*1.5 - dy*o - dx*n*4, n*1.5 + dx*o - dy*n*4
        t = 0
        while t < n*8:
            l = rnd.uniform(10, 30)
            S.K.set_source_rgba(*INK, a); S.K.set_line_width(w*rnd.uniform(.8, 1.2)); S.K.set_line_cap(1)
            S.K.move_to(x0+dx*t, y0+dy*t); S.K.line_to(x0+dx*(t+l), y0+dy*(t+l)); S.K.stroke(); t += l + rnd.uniform(2, 6)
    k = np.frombuffer(S.Ks.get_data(), np.uint8).reshape(n*3, n*3, 4)[n:2*n, n:2*n]
    # průhledné: tuš + alfa
    out = np.zeros((n, n, 4), np.uint8); out[..., :3] = (np.array(INK[::-1])*255).astype(np.uint8); out[..., 3] = k[..., 3]
    cv2.imwrite(os.path.join(OUT, name), out)
hatch_tile('hatch.png')
hatch_tile('hatch2.png', ang=-35, sp=6, a=.4)
def dot_tile(name, n=64, cnt=60, a=.6):
    out = np.zeros((n*4, n*4, 4), np.uint8)
    for _ in range(cnt):
        x, y, r = R.uniform(0, n), R.uniform(0, n), R.uniform(.6, 1.6)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                cv2.circle(out, (int((x+ox)*4), int((y+oy)*4)), max(1, int(r*4)), (int(INK[2]*255), int(INK[1]*255), int(INK[0]*255), int(255*a)), -1, cv2.LINE_AA)
    out = cv2.resize(out, (n, n), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, name), out)
dot_tile('dots.png')

# střední barva papíru: výplň rámečků musí sedět k textuře, jinak je vidět vnitřní obdélník
_pm = cv2.imread(os.path.join(OUT, 'paper.webp')).reshape(-1, 3).mean(0)[::-1] / 255
PM = tuple(float(v) for v in _pm)
_lm = cv2.imread(os.path.join(OUT, 'lined.webp')).reshape(-1, 3).mean(0)[::-1] / 255
print('paper mean', '#%02x%02x%02x' % tuple(int(v*255) for v in PM))
# ---------- rámečky (9-slice): střed průhledný, mezi linkou a vnitřkem barva, venku stín ----------
def frame(name, fill, size=180, sl=42, lw=9, shadow=9, r=10, cut=False, inner=None, rough=2.0):
    new(size, size, seed=sum(map(ord, name)), lw=1.0)
    m = 7                                    # okraj vlevo/nahoře
    x0, y0, x1, y1 = m, m, size-m-shadow, size-m-shadow
    if cut:
        sh = [(x0, y0), (x1-14, y0), (x1, y0+14), (x1, y1), (x0, y1)]
    else:
        sh = rrect(x0, y0, x1-x0, y1-y0, r) if r else rect(x0, y0, x1-x0, y1-y0)
    if shadow:
        fillp(T(sh, shadow, shadow), INK, 1)
    if fill is not None:
        fillp(sh, fill, 1)
    outl(sh, lw, amp=rough)
    if inner:  # tenká vnitřní linka (komiksový panel)
        outl(rect(x0+lw+5, y0+lw+5, x1-x0-2*lw-10, y1-y0-2*lw-10), inner, amp=rough*.7, a=.85)
    # vyříznout střed, aby prosvítalo CSS pozadí s texturou
    c0, c1 = sl, size-sl
    for ctx in (S.C, S.K):
        ctx.save(); ctx.set_operator(0); ctx.rectangle(c0, c0, c1-c0, c1-c0); ctx.fill(); ctx.restore()
    save(os.path.join(OUT, name), mode='rgba', grain=0, dx=0, dy=0)

frame('f_paper.png', PM)
frame('f_white.png', P['white'], r=18)
frame('f_yellow.png', P['yellow'], cut=True, r=0)
frame('f_plum.png', P['plum'])
frame('f_teal.png', P['tealL'])
frame('f_red.png', P['red'])
frame('f_pink.png', P['pink'])
frame('f_flat.png', PM, shadow=0)            # bez stínu (stisknuté)
frame('f_chip.png', PM, shadow=5, lw=7, sl=30, size=120, r=6)
frame('f_chipdark.png', P['plum'], shadow=5, lw=7, sl=30, size=120, r=6)
frame('f_panel.png', None, shadow=0, lw=13, r=0, inner=0, rough=2.6)
frame('f_sheet.png', PM, shadow=12, lw=11, r=4)

# ocásek bubliny (dolů vlevo)
new(90, 70, seed=3)
tl = [(14, 0), (36, 58), (58, 0)]
fillp(tl, P['white']); line([(14, 2), (36, 58), (58, 2)], 7, amp=1.2)
save(os.path.join(OUT, 'tail.png'), mode='rgba', grain=0, dx=0, dy=0)

# cíl chůze a stopy
new(120, 120, seed=9)
shape(ell(60, 64, 46, 34, 26), P['yellow'], 7, a=0.9, amp=1.6)
line([(38, 46), (82, 82)], 8, col=P['red']); line([(82, 46), (38, 82)], 8, col=P['red'])
save(os.path.join(OUT, 'target.png'), mode='rgba', grain=0, dx=0, dy=0)
new(60, 60, seed=10)
shape(ell(30, 30, 13, 10, 14), P['yellow'], 5, amp=.8)
save(os.path.join(OUT, 'step.png'), mode='rgba', grain=0, dx=0, dy=0)
print('ui ok')
# řídké tečky do plochých papírových ploch (bez viditelného okraje textury)
def speck_tile(name, n=128, cnt=26, a=.22, col=INK):
    out = np.zeros((n*4, n*4, 4), np.uint8)
    for _ in range(cnt):
        x, y, r = R.uniform(0, n), R.uniform(0, n), R.uniform(.5, 1.3)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                cv2.circle(out, (int((x+ox)*4), int((y+oy)*4)), max(1, int(r*4)), (int(col[2]*255), int(col[1]*255), int(col[0]*255), int(255*a)), -1, cv2.LINE_AA)
    for _ in range(int(cnt*.6)):   # krátká vlákna
        x, y, ang, L = R.uniform(0, n), R.uniform(0, n), R.uniform(0, math.pi), R.uniform(4, 10)
        p0 = (int(x*4), int(y*4)); p1 = (int((x+math.cos(ang)*L)*4), int((y+math.sin(ang)*L)*4))
        cv2.line(out, p0, p1, (int(col[2]*255), int(col[1]*255), int(col[0]*255), int(255*a*.5)), 3, cv2.LINE_AA)
    cv2.imwrite(os.path.join(OUT, name), cv2.resize(out, (n, n), interpolation=cv2.INTER_AREA))
speck_tile('speck.png')
print('speck ok')

# ================= papírový deník: útržky, páska, stužka, kroužek =================
def torn(x0, y0, x1, y1, j=5, step=10):
    pts = []
    for (ax, ay, bx, by) in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)):
        d = math.hypot(bx-ax, by-ay); n = max(2, int(d/step))
        for i in range(n):
            t = i/n; nx, ny = -(by-ay)/d, (bx-ax)/d
            o = rnd.uniform(-j, j) if i else 0
            pts.append((ax+(bx-ax)*t + nx*o, ay+(by-ay)*t + ny*o))
    return pts
def scrap(name, fill, size=180, sl=40, sh_a=.28, ink=2.4, j=4.5):
    new(size, size, seed=sum(map(ord, name)))
    m = 9; p = torn(m, m, size-m-6, size-m-6, j)
    fillp(T(p, 4, 5), INK, sh_a)                       # měkký stín papírku
    fillp(p, fill); outl(p, ink, amp=.6)
    stipple(p, 60, 1.0, .25)
    for ctx in (S.C, S.K):
        ctx.save(); ctx.set_operator(0); ctx.rectangle(sl, sl, size-2*sl, size-2*sl); ctx.fill(); ctx.restore()
    save(os.path.join(OUT, name), mode='rgba', grain=0, dx=0, dy=0)
scrap('s_paper.png', PM)
scrap('s_white.png', P['white'])
scrap('s_yellow.png', P['yellow'], ink=2.8)
scrap('s_teal.png', P['tealL'], ink=2.8)
scrap('s_pink.png', P['pink'], ink=2.8)

# páska (průsvitná)
new(120, 44, seed=77)
tp = torn(6, 6, 114, 38, 3, 6)
fillp(tp, (0.90, 0.84, 0.62), .86); outl(tp, 1.6, a=.55)
for k in range(6): line([(14 + k*18, 8), (10 + k*18, 36)], 1, .12, col=(1, 1, 1))
save(os.path.join(OUT, 'tape.png'), mode='rgba', grain=0, dx=0, dy=0)

# červený kroužek (zakroužkované slovo)
new(300, 130, seed=8)
for k in range(2):
    pts = [(150 + (128 + k*6)*math.cos(t) + rnd.uniform(-3, 3), 66 + (50 - k*5)*math.sin(t) + rnd.uniform(-2, 2)) for t in [i*math.pi/18 + k*.4 for i in range(37 + k*3)]]
    brush(pts, 5.5 - k*1.5, False, col=P['red'], taper=True, layer='K', amp=.6)
save(os.path.join(OUT, 'circle.png'), mode='rgba', grain=0, dx=0, dy=0)

# podtržení štětcem
new(400, 40, seed=9)
brush([(10, 26), (120, 20), (260, 22), (390, 16)], 8, False, taper=True, amp=1.2)
save(os.path.join(OUT, 'stroke.png'), mode='rgba', grain=0, dx=0, dy=0)

# stužka-záložka (visí z horního okraje)
new(110, 300, seed=12)
rb = [(18, 0), (92, 0), (94, 276), (55, 236), (16, 278)]
fillp(rb, P['red']); tone(rb, dark(P['red'], .72), .4, side=(1, 0)); shade(rb, depth=.5, sp=5, side=(1, 0.2))
outl(rb, 4.2)
line([(30, 0), (30, 250)], 1.6, .4, col=(1, 1, 1))
save(os.path.join(OUT, 'ribbon.png'), mode='rgba', grain=0, dx=0, dy=0)

# ručně kreslená šipka
new(220, 120, seed=13)
brush([(14, 90), (60, 50), (120, 36), (180, 50)], 7, False, amp=1.4)
brush([(150, 22), (192, 52), (146, 78)], 7, False, amp=1)
save(os.path.join(OUT, 'arrow.png'), mode='rgba', grain=0, dx=0, dy=0)

# otvory kroužkové vazby (opakují se svisle)
new(60, 90, seed=14)
shape(ell(30, 45, 13, 13, 18), (0.12, 0.10, 0.12), 3)
fillp(ell(26, 41, 5, 4, 8), (1, 1, 1), .15)
save(os.path.join(OUT, 'holes.png'), mode='rgba', grain=0, dx=0, dy=0)

# rámeček měřidla (vody / tepla)
frame('f_gauge.png', None, size=120, sl=26, lw=6, shadow=0, r=4, rough=1.6)
# čmáranice přes zamčenou stránku
new(300, 300, seed=15)
for k in range(9):
    y = 40 + k*26
    brush([(30, y + rnd.uniform(-8, 8)), (270, y + 14 + rnd.uniform(-8, 8))], 3.2, False, a=.55, amp=4)
save(os.path.join(OUT, 'scribble.png'), mode='rgba', grain=0, dx=0, dy=0)
print('diary parts ok')

# výzdoba stránky: kroužek od hrnku, tužkové čmáranice (velmi jemně)
new(420, 420, seed=31)
for k, (r, a_) in enumerate(((150, .22), (142, .12))):
    pts = [(250 + r*math.cos(t) + rnd.uniform(-2, 2), 250 + r*math.sin(t) + rnd.uniform(-2, 2)) for t in [i*math.pi/30 for i in range(52)]]
    brush(pts, 9 - k*4, False, a=a_, col=(0.45, 0.30, 0.16), amp=1.5, taper=True)
for (x, y) in ((60, 70), (90, 110)):
    brush([(x, y), (x+30, y-6), (x+52, y+4)], 2, False, a=.35, col=(0.29, 0.27, 0.32))
brush(star(80, 330, 26, 10, 5), 2.2, True, a=.35, col=(0.29, 0.27, 0.32) if False else None)
save(os.path.join(OUT, 'decor.png'), mode='rgba', grain=0, dx=0, dy=0)
print('decor ok')
