"""Finální vlna grafického zpracování:
1. Rozřeže 5panelový úvodní komiks (art/comic/p1..p5.webp).
2. Rozřeže 4 zbývající obálky kapitol (art/ch/c5..c8.webp).
3. Rozřeže 54 ručně kreslených 3×3 detailů (art/cu/*.webp).
4. Vysází 10 detailů sbíratelných předmětů (art/out/*.png) na tmavý betonový S.T.A.L.K.E.R. podklad.
5. Vytvoří ostré přiblížené 4:3 výřezy pro zbývajících 58 objektů přímo z našich nových map art/outside*.webp
   (kromě keypad.webp, který má pevné klikací souřadnice tlačítek v walk.js).
"""
import json
import math
import os
import random
import subprocess
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = os.path.join(REPO, "art")
BRAIN = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/55f1d4c6-e6bf-4a79-a7f1-dd4ec1003f44"
SCRATCH = os.path.join(BRAIN, "scratch")
os.makedirs(SCRATCH, exist_ok=True)


def find_runs(arr, thr=0.12, min_span=40):
    out, s = [], None
    for i, v in enumerate(arr):
        if v > thr and s is None:
            s = i
        elif v <= thr and s is not None:
            if i - s > min_span:
                out.append((s, i))
            s = None
    if s is not None and len(arr) - s > min_span:
        out.append((s, len(arr)))
    return out


def detect_grid(im, dark=36):
    w, h = im.size
    px = im.load()
    cb = [sum(1 for y in range(h) if sum(px[x, y]) > dark * 3) / h for x in range(w)]
    rb = [sum(1 for x in range(w) if sum(px[x, y]) > dark * 3) / w for y in range(h)]
    return find_runs(cb), find_runs(rb)


def slice_intro_comic():
    im = Image.open(os.path.join(BRAIN, "intro_comic_stalker_page_1797941855096.jpg")).convert("RGB")
    w, h = im.size
    px = im.load()
    rb = [sum(1 for x in range(w) if sum(px[x, y]) > 36 * 3) / w for y in range(h)]
    ys = find_runs(rb)
    assert len(ys) == 3, f"Expected 3 vertical bands, got {ys}"
    y0, y1 = ys[0]
    cb_top = [sum(1 for y in range(y0, y1) if sum(px[x, y]) > 36 * 3) / (y1 - y0) for x in range(w)]
    xs_top = find_runs(cb_top)
    assert len(xs_top) == 2
    rx0, rx1 = xs_top[1]
    rb_tr = [sum(1 for x in range(rx0, rx1) if sum(px[x, y]) > 36 * 3) / (rx1 - rx0) for y in range(y0, y1)]
    ys_tr = [(y0 + a, y0 + b) for a, b in find_runs(rb_tr)]
    assert len(ys_tr) == 2

    def band_x(by0, by1):
        cb = [sum(1 for y in range(by0, by1) if sum(px[x, y]) > 36 * 3) / (by1 - by0) for x in range(w)]
        return find_runs(cb)[0]

    mx0, mx1 = band_x(*ys[1])
    bx0, bx1 = band_x(*ys[2])

    panels = [
        ("p1", (xs_top[0][0] + 4, y0 + 4, xs_top[0][1] - 4, y1 - 4)),
        ("p2", (rx0 + 4, ys_tr[0][0] + 4, rx1 - 4, ys_tr[0][1] - 4)),
        ("p3", (rx0 + 4, ys_tr[1][0] + 4, rx1 - 4, ys_tr[1][1] - 4)),
        ("p4", (mx0 + 4, ys[1][0] + 4, mx1 - 4, ys[1][1] - 4)),
        ("p5", (bx0 + 4, ys[2][0] + 4, bx1 - 4, ys[2][1] - 4)),
    ]
    outs = []
    for name, box in panels:
        crop = im.crop(box)
        out_p = os.path.join(ART, "comic", f"{name}.webp")
        crop.save(out_p, "WEBP", quality=91)
        outs.append((name, out_p))
    print(f"intro comic sliced: {len(outs)}")
    return outs


def slice_chapters():
    im = Image.open(os.path.join(BRAIN, "chapters_c5_c8_sheet_1797941858030.jpg")).convert("RGB")
    xs, ys = detect_grid(im)
    assert len(xs) == 2 and len(ys) == 2
    grid = [["c5", "c6"], ["c7", "c8"]]
    outs = []
    for r, (y0, y1) in enumerate(ys):
        for c, (x0, x1) in enumerate(xs):
            name = grid[r][c]
            crop = im.crop((x0 + 4, y0 + 4, x1 - 4, y1 - 4))
            out_p = os.path.join(ART, "ch", f"{name}.webp")
            crop.save(out_p, "WEBP", quality=91)
            outs.append((name, out_p))
    print(f"chapters c5-c8 sliced: {len(outs)}")
    return outs


def slice_ai_closeups():
    sheets = [
        (
            "cu_room1_surface_9_1797941860858.jpg",
            [
                ["table", "lamp", "crate"],
                ["puddle", "hatch", "car"],
                ["sign", "city", "smoke"],
            ],
        ),
        (
            "cu_surface_benzinka_9_1797941898723.jpg",
            [
                ["sky", "tree", "ash"],
                ["steps", "shop", "wind"],
                ["pump", "shelf", "fire"],
            ],
        ),
        (
            "cu_benzinka_zastavka_9_1797941898769.jpg",
            [
                ["barrel", "tire", "billboard"],
                ["tower", "stop", "bus"],
                ["cart", "sewer", "terminal"],
            ],
        ),
        (
            "cu_scrapyard_gate_9_1797941903434.jpg",
            [
                ["crane", "junk", "throne"],
                ["pile", "fridge", "container"],
                ["machine", "c5_welcome", "c5_graffiti"],
            ],
        ),
        (
            "cu_rose_school_9_1797941950869.jpg",
            [
                ["c8_photos", "c8_table", "c8_tv"],
                ["c8_books", "c8_bed", "c9_board"],
                ["c9_map", "c9_desk", "c9_balls"],
            ],
        ),
        (
            "cu_hospital_farm_station_tower_9_1797941954201.jpg",
            [
                ["c10_xray", "c10_pharmacy", "c10_wheelchair"],
                ["c11_tractor", "c11_barn", "c12_clock"],
                ["c12_wagon", "c13_tower", "c13_radio"],
            ],
        ),
    ]
    outs = []
    done_names = set()
    for fname, grid in sheets:
        im = Image.open(os.path.join(BRAIN, fname)).convert("RGB")
        xs, ys = detect_grid(im)
        assert len(xs) == 3 and len(ys) == 3, f"Grid fail on {fname}: {xs}, {ys}"
        for r, (y0, y1) in enumerate(ys):
            for c, (x0, x1) in enumerate(xs):
                name = grid[r][c]
                crop = im.crop((x0 + 4, y0 + 4, x1 - 4, y1 - 4))
                out_p = os.path.join(ART, "cu", f"{name}.webp")
                crop.save(out_p, "WEBP", quality=90)
                outs.append((name, out_p))
                done_names.add(name)
    print(f"54 hand-inked closeups sliced: {len(outs)}")
    return outs, done_names


def add_vignette(im_rgb, strength=0.42):
    w, h = im_rgb.size
    out = im_rgb.copy()
    px = out.load()
    cx, cy = w / 2.0, h / 2.0
    max_d = math.hypot(cx, cy)
    for y in range(h):
        dy = (y - cy) / (h * 0.5)
        for x in range(w):
            dx = (x - cx) / (w * 0.5)
            d = math.sqrt(dx * dx + dy * dy)
            if d > 0.62:
                f = max(1.0 - strength, 1.0 - ((d - 0.62) / 0.8) * strength)
                r, g, b = px[x, y]
                px[x, y] = (int(r * f), int(g * f), int(b * f))
    return out


def make_pickup_closeups():
    """Vysází 10 detailů sbíratelných předmětů z ručně kreslených art/out/*.png na temný beton."""
    mapping = {
        "metal": "metal.png",
        "wire": "wire.png",
        "pipe": "pipe.png",
        "battery": "battery.png",
        "rope": "rope.png",
        "screws": "screws.png",
        "chain": "chain.png",
        "water": "water.png",
        "bottle": "bottle.png",
        "c6_bicycle": "wheel.png",
    }
    # Použít čistou prázdnou betonovou podlahu z nové mapy art/room.webp (bez cizích objektů v pozadí)
    bg_src = Image.open(os.path.join(ART, "room.webp")).convert("RGB")
    slab = bg_src.crop((340, 420, 720, 680)).resize((540, 360), Image.Resampling.LANCZOS)
    slab = ImageEnhance.Brightness(slab).enhance(0.88)
    slab = ImageEnhance.Contrast(slab).enhance(1.10)
    slab = slab.filter(ImageFilter.GaussianBlur(radius=0.8))
    slab = add_vignette(slab, 0.45)

    outs = []
    for cu_name, item_png in mapping.items():
        canvas = slab.copy().convert("RGBA")
        spr = Image.open(os.path.join(ART, "out", item_png)).convert("RGBA")
        # Přizpůsobit do 275x275 uprostřed se stínem pod předmětem
        spr.thumbnail((275, 275), Image.Resampling.LANCZOS)
        ox = (540 - spr.width) // 2
        oy = (360 - spr.height) // 2
        # Měkký kontaktní stín
        sh = Image.new("RGBA", (540, 360), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sd.ellipse([ox + 18, oy + spr.height - 34, ox + spr.width - 18, oy + spr.height + 10], fill=(8, 9, 12, 165))
        sh = sh.filter(ImageFilter.GaussianBlur(radius=9))
        canvas = Image.alpha_composite(canvas, sh)
        canvas.paste(spr, (ox, oy), spr)
        out_p = os.path.join(ART, "cu", f"{cu_name}.webp")
        canvas.convert("RGB").save(out_p, "WEBP", quality=90)
        outs.append((cu_name, out_p))
    print(f"pickup closeups composed: {len(outs)}")
    return outs, set(mapping.keys())


def make_map_zoom_closeups(already_done, force_kinds=None):
    """Vytvoří ostré 4:3 komiksové přiblížení pro zbývající objekty přímo z našich nových map outside*.webp."""
    force_kinds = set(force_kinds or ())
    js = """
const fs = require("fs");
global.window = {};
for (const f of fs.readdirSync("episodes").filter(f=>f.endsWith(".js")).sort()) eval(fs.readFileSync("episodes/"+f, "utf8"));
const out = {};
for (let i=0;i<=13;i++) if (window["OUT"+i]) out["OUT"+i] = window["OUT"+i];
console.log(JSON.stringify(out));
"""
    raw = subprocess.check_output(["node", "-e", js], cwd=REPO, text=True)
    rooms = json.loads(raw)

    # Jemné posuny pro objekty na okraji dlaždic
    overrides = {
        "c12_bags": (3.5, 4.9, 2.4, 1.7),
        "c8_wardrobe": (8.5, 4.9, 2.3, 1.7),
    }

    outs = []
    for rname, r in rooms.items():
        bg = Image.open(os.path.join(ART, r["bg"])).convert("RGB")
        W, H = bg.size
        gc, gr, gw = r.get("cols", 9), r.get("rows", 8), r.get("wallRows", 2)
        sx, sy = W / gc, H / (gr + gw)
        for o in r.get("objects", []):
            kind = o.get("kind")
            if not kind or kind in ("road", "self", "keypad") or kind in already_done:
                continue
            out_p = os.path.join(ART, "cu", f"{kind}.webp")
            if not os.path.exists(out_p):
                continue
            if kind not in force_kinds and Image.open(out_p).size != (960, 450):
                continue
            if kind in overrides:
                ox, oy, ow, oh = overrides[kind]
                cx, cy = ox * sx, (oy + gw) * sy
                bw, bh = ow * sx, oh * sy
            else:
                cx = (o["x"] + o["w"] / 2.0) * sx
                cy = (o["y"] + gw + o["h"] / 2.0) * sy
                bw = max(o["w"] * sx * 1.45, sx * 2.2)
                bh = max(o["h"] * sy * 1.45, sy * 1.65)
            # Udržet poměr stran 4:3 (šířka / výška = 1.42)
            ratio = 1.42
            if bw / bh < ratio:
                bw = bh * ratio
            else:
                bh = bw / ratio
            bw = min(bw, W * 0.72)
            bh = bw / ratio
            if bh > H * 0.72:
                bh = H * 0.72
                bw = bh * ratio
            x0 = max(0, min(W - bw, cx - bw / 2.0))
            y0 = max(0, min(H - bh, cy - bh / 2.0))
            crop = bg.crop((int(x0), int(y0), int(x0 + bw), int(y0 + bh)))
            crop = crop.resize((540, 380), Image.Resampling.LANCZOS)
            crop = ImageEnhance.Contrast(crop).enhance(1.08)
            crop = ImageEnhance.Sharpness(crop).enhance(1.35)
            crop = add_vignette(crop, 0.30)
            crop.save(out_p, "WEBP", quality=90)
            outs.append((kind, out_p))
            already_done.add(kind)
    print(f"map-zoom closeups created: {len(outs)}")
    return outs


def make_contact(items, cols, cw, ch, out_name):
    if not items:
        return
    rows = (len(items) + cols - 1) // cols
    bg = Image.new("RGB", (cols * cw + 16, rows * ch + 16), (18, 20, 24))
    d = ImageDraw.Draw(bg)
    for idx, (label, path) in enumerate(items):
        r, c = divmod(idx, cols)
        im = Image.open(path).convert("RGB")
        im.thumbnail((cw - 14, ch - 26), Image.Resampling.LANCZOS)
        ox = 8 + c * cw + (cw - im.width) // 2
        oy = 8 + r * ch + (ch - 22 - im.height) // 2
        bg.paste(im, (ox, oy))
        d.text((12 + c * cw, 8 + (r + 1) * ch - 18), label, fill=(225, 190, 110))
    out_p = os.path.join(SCRATCH, out_name)
    bg.save(out_p)
    print("verify:", out_p)


if __name__ == "__main__":
    intro = slice_intro_comic()
    chs = slice_chapters()
    ai_cus, done = slice_ai_closeups()
    pick_cus, done_p = make_pickup_closeups()
    done |= done_p
    zoom_cus = make_map_zoom_closeups(done)

    make_contact(intro + chs, cols=3, cw=320, ch=250, out_name="verify_intro_chapters.png")
    make_contact(ai_cus, cols=6, cw=210, ch=165, out_name="verify_cu_54_ai.png")
    make_contact(pick_cus + zoom_cus, cols=6, cw=210, ch=165, out_name="verify_cu_68_complete.png")
