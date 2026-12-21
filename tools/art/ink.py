"""Kreslení v komiksovém stylu: plochá barva + tuš (šrafy, tečky), papírové zrno, lehce posunutá tisková vrstva.
Dvě vrstvy: S.C (barva) a S.K (tuš). new(w, h) založí plátno, save(...) složí obrázek (s průhledností nebo bez)."""
import cairocffi as cairo, numpy as np, cv2, math, random, os

class _S: pass
S = _S()
rnd = random.Random(11)

def hexc(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
P = {k: hexc(v) for k, v in dict(
    page='262424', slate='6f93ab', slate2='88aac0', slate3='4d6f8a', navy='34406e', purple='5b4a86', plum='3a2f55',
    teal='4f9a9a', tealL='7fc0b8', tealD='3d7a7e', cream='f2e4b6', paper='efe2b8', skin='f0dcae', skinD='d8b98a', yellow='f2c14e',
    orange='e5783c', red='d4483f', rust='b2452f', pink='eaa2b4', pinkD='cf6f86', brown='6a4a30', brown2='3f2c20', olive='7d8467',
    oliveD='4f5a48', steel='8fa3b0', steelD='5d7080', white='f6f1e2', blue='3a5aa6', green='6f9a4f', black='1f1a24').items()}
INK = (0.085, 0.07, 0.10)

def new(w, h, seed=11, lw=1.0, hs=1.0):
    S.W, S.H = int(w), int(h)
    S.Cs = cairo.ImageSurface(cairo.FORMAT_ARGB32, S.W, S.H); S.C = cairo.Context(S.Cs)
    S.Ks = cairo.ImageSurface(cairo.FORMAT_ARGB32, S.W, S.H); S.K = cairo.Context(S.Ks)
    S.lw, S.hs = lw, hs
    rnd.seed(seed); np.random.seed(seed)

def smooth(pts, n=6):
    Q = [pts[-1]] + list(pts) + [pts[0], pts[1]]; out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i-1], Q[i], Q[i+1], Q[i+2]
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * ((2*p1[j]) + (-p0[j]+p2[j])*t + (2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t + (-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3) for j in (0, 1)))
    return out
def wob(pts, amp=1.1, step=18, closed=False):
    pts = list(pts) + ([pts[0]] if closed else []); out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d = math.hypot(x1-x0, y1-y0); n = max(1, int(d/step))
        for i in range(n):
            t = i/n; out.append((x0+(x1-x0)*t + rnd.uniform(-amp, amp), y0+(y1-y0)*t + rnd.uniform(-amp, amp)))
    out.append((pts[-1][0]+rnd.uniform(-amp, amp)*.5, pts[-1][1]+rnd.uniform(-amp, amp)*.5)); return out
def path(c, pts, close=False):
    c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    if close: c.close_path()
def ell(cx, cy, rx, ry, n=30, rot=0):
    r = math.radians(rot); out = []
    for i in range(n):
        t = 2*math.pi*i/n; x, y = rx*math.cos(t), ry*math.sin(t)
        out.append((cx + x*math.cos(r) - y*math.sin(r), cy + x*math.sin(r) + y*math.cos(r)))
    return out
def rect(x, y, w, h): return [(x, y), (x+w, y), (x+w, y+h), (x, y+h)]
def rrect(x, y, w, h, r):
    return smooth([(x+r, y), (x+w-r, y), (x+w, y+r), (x+w, y+h-r), (x+w-r, y+h), (x+r, y+h), (x, y+h-r), (x, y+r)], 4)
def poly(cx, cy, r, n, rot=-90):
    return [(cx + r*math.cos(math.radians(rot + i*360/n)), cy + r*math.sin(math.radians(rot + i*360/n))) for i in range(n)]
def star(cx, cy, r1, r2, n=5, rot=-90):
    out = []
    for i in range(n*2):
        r = r1 if i % 2 == 0 else r2; a = math.radians(rot + i*180/n); out.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    return out
def T(pts, dx=0, dy=0, s=1.0, rot=0, cx=0, cy=0):
    r = math.radians(rot); out = []
    for x, y in pts:
        x, y = (x-cx)*s, (y-cy)*s
        out.append((cx + dx + x*math.cos(r) - y*math.sin(r), cy + dy + x*math.sin(r) + y*math.cos(r)))
    return out

def fillp(pts, col, a=1.0):
    S.C.set_source_rgba(*col, a); path(S.C, pts, True); S.C.fill()
def erase_ink(pts):
    S.K.save(); S.K.set_operator(cairo.OPERATOR_CLEAR); path(S.K, pts, True); S.K.fill(); S.K.restore()
SD = (0.7071, 0.7071)   # směr stínu (světlo zleva shora)
def _dens(pts, step=6):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d = math.hypot(x1-x0, y1-y0); n = max(1, int(d/step))
        for i in range(n): t = i/n; out.append((x0+(x1-x0)*t, y0+(y1-y0)*t))
    out.append(pts[-1]); return out
def brush(pts, w=3.6, closed=True, a=1.0, amp=1.0, col=None, taper=True, layer='K', contrast=0.55):
    """štětcový tah: vyplněný obrys se šířkou podle orientace (silnější na stinné straně) a jemným kolísáním tlaku"""
    c = S.K if layer == 'K' else S.C
    p = wob(pts, amp, 18, closed)
    if closed: p = p + [p[0]]
    p = _dens(p, 5)
    n = len(p)
    if n < 2: return
    area = 0
    if closed:
        for (x0, y0), (x1, y1) in zip(p, p[1:]): area += x0*y1 - x1*y0
    sgn = 1 if area > 0 else -1
    L, Rr = [], []
    ph = rnd.uniform(0, 6.28); fr = rnd.uniform(.02, .05)
    for i in range(n):
        x0, y0 = p[max(0, i-1)]; x1, y1 = p[min(n-1, i+1)]
        dx, dy = x1-x0, y1-y0; d = math.hypot(dx, dy) or 1
        nx, ny = -dy/d, dx/d
        on = (nx*sgn*-1, ny*sgn*-1) if closed else (nx, ny)
        f = on[0]*SD[0] + on[1]*SD[1] if closed else 0
        ww = w*S.lw*(1 + contrast*f)*(0.88 + 0.24*math.sin(ph + i*fr*5))
        if taper and not closed:
            t = min(i, n-1-i)/max(1, min(10, n/3)); ww *= min(1, 0.25 + 0.75*t)
        ww = max(.4, ww)/2
        L.append((p[i][0]+nx*ww, p[i][1]+ny*ww)); Rr.append((p[i][0]-nx*ww, p[i][1]-ny*ww))
    c.set_source_rgba(*(col or INK), a); path(c, L + Rr[::-1], True); c.fill()
def outl(pts, w=3.6, closed=True, a=1.0, amp=1.0):
    brush(pts, w, closed, a, amp)
def shape(pts, col, w=3.6, a=1.0, sm=False, hat=None, stp=None, amp=1.0, tn=0.0, sh=None, tk=0.72):
    p = smooth(pts, 6) if sm else pts
    if a >= 0.99: erase_ink(p)
    if a > 0: fillp(p, col, a)
    if tn: tone(p, dark(col, tk), tn)
    if hat: hatch(p, *hat)
    if sh: shade(p, **sh) if isinstance(sh, dict) else shade(p, *sh)
    if stp: stipple(p, *stp)
    if w: outl(p, w, amp=amp)
    return p
def line(pts, w=3.0, a=1.0, col=None, amp=.8, taper=True):
    brush(pts, w, False, a, amp, col=col, taper=taper)
def cline(pts, w=3.0, a=1.0, col=None):
    """čára na barevné vrstvě (nepřekryje ji tuš, např. žluté paprsky)"""
    C = S.C; C.set_source_rgba(*(col or INK), a); C.set_line_width(w*S.lw); C.set_line_cap(cairo.LINE_CAP_ROUND); C.set_line_join(cairo.LINE_JOIN_ROUND)
    path(C, wob(pts, .8, 18)); C.stroke()
def arc(cx, cy, r, a0, a1, w=3.0, col=None, a=1.0, layer='K'):
    c = S.K if layer == 'K' else S.C
    c.set_source_rgba(*(col or INK), a); c.set_line_width(w*S.lw); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.new_path(); c.arc(cx, cy, r, math.radians(a0), math.radians(a1)); c.stroke()
def hatch(pts, ang=60, sp=7, w=1.3, a=0.85, col=None):
    K = S.K; sp *= S.hs
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    cx, cy = (min(xs)+max(xs))/2, (min(ys)+max(ys))/2; R = math.hypot(max(xs)-min(xs), max(ys)-min(ys))/2 + 8
    K.save(); path(K, pts, True); K.clip()
    th = math.radians(ang); dx, dy = math.cos(th), math.sin(th); nx, ny = -dy, dx; o = -R
    seg = max(6, 24*S.hs)
    while o < R:
        t = -R
        while t < R:
            l = rnd.uniform(seg*.42, seg*1.6)
            x0, y0 = cx+nx*o+dx*t, cy+ny*o+dy*t; x1, y1 = cx+nx*o+dx*(t+l), cy+ny*o+dy*(t+l)
            K.set_source_rgba(*(col or INK), a); K.set_line_width(w*S.lw*rnd.uniform(.75, 1.25)); K.set_line_cap(cairo.LINE_CAP_ROUND)
            K.move_to(x0, y0); K.line_to(x1, y1); K.stroke()
            t += l + rnd.uniform(2, 9)*S.hs
        o += sp*rnd.uniform(.8, 1.2)
    K.restore()
def shade(pts, depth=0.45, ang=None, sp=6, w=1.2, a=.9, cross=0.0, dots=0, side=None, col=None):
    """šrafy jen ve stinné části tvaru, hustota roste ke stinné straně; cross>0 přidá křížové šrafy v nejtmavší části"""
    K = S.K; sd = side or SD; sp *= S.hs
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    proj = [p[0]*sd[0] + p[1]*sd[1] for p in pts]; pmin, pmax = min(proj), max(proj); rng = (pmax - pmin) or 1
    def tval(x, y): return ((x*sd[0] + y*sd[1]) - pmin) / rng
    def fam(angle, thr, alpha):
        cx, cy = (min(xs)+max(xs))/2, (min(ys)+max(ys))/2; R = math.hypot(max(xs)-min(xs), max(ys)-min(ys))/2 + 8
        th = math.radians(angle); dx, dy = math.cos(th), math.sin(th); nx, ny = -dy, dx; o = -R
        K.save(); path(K, pts, True); K.clip()
        while o < R:
            t = -R
            while t < R:
                l = rnd.uniform(7, 22)*S.hs
                x0, y0 = cx+nx*o+dx*t, cy+ny*o+dy*t; x1, y1 = cx+nx*o+dx*(t+l), cy+ny*o+dy*(t+l)
                tv = tval((x0+x1)/2, (y0+y1)/2)
                g = (tv - thr) / max(1e-3, 1 - thr)
                if g > 0 and rnd.random() < g**0.8:
                    K.set_source_rgba(*(col or INK), alpha); K.set_line_width(w*S.lw*rnd.uniform(.7, 1.3)*(0.6 + 0.6*g)); K.set_line_cap(cairo.LINE_CAP_ROUND)
                    K.move_to(x0, y0); K.line_to(x1, y1); K.stroke()
                t += l + rnd.uniform(1.5, 6)*S.hs
            o += sp*rnd.uniform(.85, 1.15)
        K.restore()
    if ang is None: ang = math.degrees(math.atan2(sd[1], sd[0])) + 90 + rnd.uniform(-12, 12)
    fam(ang, 1 - depth, a)
    if cross: fam(ang + 70, 1 - depth*cross, a*.9)
    if dots: stipple(pts, dots, 1.5, a, bias=lambda x, y: max(0, (tval(x, y) - (1 - depth*1.3)) / (depth*1.3))**1.2)
def tone(pts, col, depth=0.4, side=None, a=1.0):
    """plochý stínový tón (cel shading): tmavší barva na stinné straně s ostrým, mírně zvlněným okrajem"""
    sd = side or SD
    proj = [p[0]*sd[0] + p[1]*sd[1] for p in pts]; pmin, pmax = min(proj), max(proj); cut = pmax - (pmax - pmin)*depth
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    big = max(max(xs)-min(xs), max(ys)-min(ys))*2 + 50
    cx, cy = sd[0]*cut, sd[1]*cut
    nx, ny = -sd[1], sd[0]
    half = [(cx + nx*big, cy + ny*big), (cx + nx*big + sd[0]*big, cy + ny*big + sd[1]*big), (cx - nx*big + sd[0]*big, cy - ny*big + sd[1]*big), (cx - nx*big, cy - ny*big)]
    S.C.save(); path(S.C, pts, True); S.C.clip(); fillp(wob(half, 2, 30, True), col, a); S.C.restore()
def dark(c, k=0.72): return tuple(v*k for v in c)
def stipple(pts, n=300, dmax=1.8, a=0.85, bias=None, col=None):
    K = S.K; xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    K.save(); path(K, pts, True); K.clip()
    for _ in range(int(n)):
        x = rnd.uniform(min(xs), max(xs)); y = rnd.uniform(min(ys), max(ys))
        if bias and rnd.random() > bias(x, y): continue
        K.set_source_rgba(*(col or INK), a); path(K, ell(x, y, rnd.uniform(.5, dmax), rnd.uniform(.5, dmax), 6), True); K.fill()
    K.restore()
def glow(cx, cy, r, col, steps=6, a=0.13, sq=1.0):
    for i in range(steps, 0, -1):
        fillp(ell(cx, cy, r*i/steps, r*i/steps*sq, 40), col, a)
def clip_rect(x, y, w, h):
    for c in (S.C, S.K):
        c.save(); c.rectangle(x, y, w, h); c.clip()
def clip_pts(pts):
    for c in (S.C, S.K):
        c.save(); path(c, pts, True); c.clip()
def unclip():
    for c in (S.C, S.K): c.restore()
def text(s, x, y, size=22, col=INK, layer='K', font="Shantell Sans Light ExtraBold", anchor='l', rot=0):
    c = S.K if layer == 'K' else S.C
    c.save(); c.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); c.set_font_size(size)
    w = c.text_extents(s)[4]
    ox = {'l': 0, 'c': -w/2, 'r': -w}[anchor]
    c.translate(x, y); c.rotate(math.radians(rot)); c.move_to(ox, 0); c.set_source_rgba(*col, 1); c.text_path(s); c.fill()
    # zesílení: obrys stejné barvy, ať písmo působí jako tuš
    c.move_to(ox, 0); c.text_path(s); c.set_line_width(size*0.02); c.stroke()
    c.restore()
def bubble(x, y, w, h, lines, tail=(0, 0), size=26, tx=0.3):
    r = rrect(x, y, w, h, 16)
    tl = [(x+w*tx, y+h-2), (tail[0], tail[1]), (x+w*tx+26, y+h-2)]
    fillp(r, P['white']); fillp(tl, P['white']); erase_ink(r); outl(r, 3.0); line([tl[0], tl[1], tl[2]], 3.0)
    for i, s in enumerate(lines): text(s, x+w/2, y+size+10+i*(size+6), size, anchor='c')
def caption(x, y, w, h, s, size=26, col=None):
    shape([(x, y), (x+w, y), (x+w+6, y+8), (x+w, y+h), (x, y+h)], col or P['yellow'], 3.6)
    text(s, x+14, y+h/2+size*0.36, size)
def spark(x, y, r=14, col=None):
    col = col or P['yellow']
    shape(star(x, y, r, r*.36, 4, -90), col, 2.6)

def _np(s): return np.frombuffer(s.get_data(), np.uint8).reshape(S.H, S.W, 4).astype(np.float32)/255

def save(out, mode='rgb', bg=None, vig=None, vcol=(0.12, 0.09, 0.2), vstr=0.55, dx=2.2, dy=1.2, grain=0.14, size=None, quality=82, paper=0.06):
    c = _np(S.Cs); k = _np(S.Ks)
    ca = c[..., 3:4]
    n = cv2.GaussianBlur(np.random.rand(S.H, S.W).astype(np.float32), (0, 0), 0.8)
    if mode == 'rgb':
        base = np.array((bg or P['page'])[::-1], np.float32)
        img = c[..., :3] + base[None, None, :]*(1-ca)          # cairo = premultiplied BGRA
    else:
        img = np.where(ca > 0, c[..., :3]/np.maximum(ca, 1e-4), 0)
    img = img*(1-grain/2+grain*n[..., None])
    if vig is not None:
        yy, xx = np.mgrid[0:S.H, 0:S.W].astype(np.float32); cx, cy, rx, ry = vig
        d = np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2); v = np.clip((d-0.45)*1.1, 0, 1)**1.3*vstr
        tint = np.array(vcol[::-1], np.float32)
        img = img*(1-v[..., None]) + img*tint[None, None, :]*3.2*v[..., None]
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    ka = cv2.warpAffine(k[..., 3], M, (S.W, S.H), flags=cv2.INTER_LINEAR)
    kc = cv2.warpAffine(k[..., :3], M, (S.W, S.H), flags=cv2.INTER_LINEAR)
    kcol = np.where(ka[..., None] > 0, kc/np.maximum(ka[..., None], 1e-4), 0)
    ka = np.clip(ka*(0.9+0.12*n), 0, 1)
    img = img*(1-ka[..., None]) + kcol*ka[..., None]
    if paper and mode == 'rgb':
        pt = cv2.imread(os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'ui', 'paper.webp'))
        if pt is not None:
            pl = cv2.cvtColor(pt, cv2.COLOR_BGR2GRAY).astype(np.float32)/255; pl = pl/pl.mean()
            reps = (S.H//pl.shape[0]+1, S.W//pl.shape[1]+1); pl = np.tile(pl, reps)[:S.H, :S.W]
            img = img*(1 + (pl[..., None]-1)*paper*4)
    img = np.clip(img, 0, 1)
    if mode == 'rgb':
        out_img = (img*255).astype(np.uint8)
    else:
        al = np.clip(ca[..., 0] + ka - ca[..., 0]*ka, 0, 1)
        out_img = np.dstack([(img*255).astype(np.uint8), (al*255).astype(np.uint8)])
    if size:
        out_img = cv2.resize(out_img, size, interpolation=cv2.INTER_AREA)
    params = [cv2.IMWRITE_WEBP_QUALITY, quality] if out.endswith('.webp') else ([cv2.IMWRITE_JPEG_QUALITY, quality] if out.endswith('.jpg') else [])
    cv2.imwrite(out, out_img, params)
    return out
