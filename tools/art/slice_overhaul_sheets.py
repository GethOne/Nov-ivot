"""Rozřeže vygenerované S.T.A.L.K.E.R. komiksové archy (nepřátelé, NPC, předměty,
portréty, bestiář, vybavení a bunkr closeupy) na produkční průhledné PNG/WebP
soubory s přesným zarovnáním na poměr stran v gear.js / walk.js a bez bílého lemu.
"""
import os
from collections import deque
from PIL import Image, ImageDraw

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = os.path.join(REPO, "art")
BRAIN = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/55f1d4c6-e6bf-4a79-a7f1-dd4ec1003f44"
SCRATCH = os.path.join(BRAIN, "scratch")
os.makedirs(SCRATCH, exist_ok=True)


def is_bg_pixel(r, g, b, strict=False):
    mx, mn = max(r, g, b), min(r, g, b)
    if strict:
        return mn > 238 and (mx - mn) < 12
    return mn > 224 and (mx - mn) < 22


def clean_transparent(cell_rgb, remove_inner_white=True, inner_min_area=20):
    """Flood-fill odstraní bílé pozadí zvenku, volitelně uzavřené bílé mezery
    (např. mezi nohama/pažemi) a provede 2 průchody odstraňování světlého JPEG halo lemu.
    """
    im = cell_rgb.convert("RGBA")
    w, h = im.size
    px = im.load()

    bg = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_pixel(r, g, b):
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if not bg[y][x] and is_bg_pixel(r, g, b):
                bg[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_pixel(r, g, b):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    if remove_inner_white:
        vis = [[False] * w for _ in range(h)]
        for y in range(h):
            for x in range(w):
                if bg[y][x] or vis[y][x]:
                    continue
                r, g, b, _ = px[x, y]
                if is_bg_pixel(r, g, b, strict=True):
                    comp = []
                    cq = deque([(x, y)])
                    vis[y][x] = True
                    while cq:
                        cx, cy = cq.popleft()
                        comp.append((cx, cy))
                        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx] and not vis[ny][nx]:
                                rr, gg, bb, _ = px[nx, ny]
                                if is_bg_pixel(rr, gg, bb, strict=True):
                                    vis[ny][nx] = True
                                    cq.append((nx, ny))
                    if len(comp) >= inner_min_area:
                        for cx, cy in comp:
                            bg[cy][cx] = True

    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                px[x, y] = (0, 0, 0, 0)

    for _ in range(2):
        to_fade = []
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                adj_bg = False
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                        adj_bg = True
                        break
                if adj_bg:
                    lum = (r + g + b) / 3.0
                    if lum > 205:
                        to_fade.append((x, y, 0))
                    elif lum > 155:
                        na = int(max(0, min(255, (215 - lum) / 60.0 * 255)))
                        to_fade.append((x, y, na))
        for x, y, na in to_fade:
            r, g, b, _ = px[x, y]
            if na == 0:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (int(r * 0.45), int(g * 0.45), int(b * 0.45), na)

    return im


def fit_on_canvas(im_rgba, out_w, out_h, pad_x=10, pad_top=10, pad_bottom=10, valign="bottom"):
    """Ořízne na obsah, proporcionálně přizpůsobí bez deformace a usadí na cílové plátno."""
    bbox = im_rgba.getbbox()
    if not bbox:
        return Image.new("RGBA", (out_w, out_h), (0, 0, 0, 0))
    spr = im_rgba.crop(bbox)
    sw, sh = spr.size
    avail_w = max(1, out_w - 2 * pad_x)
    avail_h = max(1, out_h - pad_top - pad_bottom)
    scale = min(avail_w / float(sw), avail_h / float(sh))
    nw, nh = max(1, int(round(sw * scale))), max(1, int(round(sh * scale)))
    spr = spr.resize((nw, nh), Image.Resampling.LANCZOS)

    px = int(round((out_w - nw) / 2.0))
    if valign == "bottom":
        py = out_h - pad_bottom - nh
    else:
        py = int(round(pad_top + (avail_h - nh) / 2.0))

    canvas = Image.new("RGBA", (out_w, out_h), (0, 0, 0, 0))
    canvas.paste(spr, (px, py), spr)
    return canvas


def detect_dark_panels(im, dark_thresh=42, min_span=40):
    """Najde přesné souřadnice světlejších komiksových panelů oddělených tmavými okraji."""
    w, h = im.size
    px = im.load()
    col_bright = [sum(1 for y in range(h) if sum(px[x, y]) > dark_thresh * 3) / h for x in range(w)]
    row_bright = [sum(1 for x in range(w) if sum(px[x, y]) > dark_thresh * 3) / w for y in range(h)]

    def runs(arr, thr=0.15):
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

    return runs(col_bright), runs(row_bright)


def slice_foes():
    src = Image.open(os.path.join(BRAIN, "foes_map_sheet_all9_1797902148502.jpg")).convert("RGB")
    W, H = src.size
    cw, ch = W / 3.0, H / 3.0
    # (name, canvas_w, canvas_h, valign)
    grid = [
        [("dog", 300, 240, "bottom"), ("rat", 240, 180, "bottom"), ("boar", 280, 200, "bottom")],
        [("raider", 250, 400, "bottom"), ("thug", 270, 400, "bottom"), ("drone", 270, 200, "center")],
        [("boss", 360, 440, "bottom"), ("captain", 272, 400, "bottom"), ("guard", 400, 446, "bottom")],
    ]
    outs = []
    for r in range(3):
        for c in range(3):
            name, ow, oh, va = grid[r][c]
            cell = src.crop((int(round(c * cw)), int(round(r * ch)), int(round((c + 1) * cw)), int(round((r + 1) * ch))))
            cleaned = clean_transparent(cell, remove_inner_white=True, inner_min_area=24)
            fitted = fit_on_canvas(cleaned, ow, oh, pad_x=10, pad_top=10, pad_bottom=8, valign=va)
            out_p = os.path.join(ART, "foe", f"{name}.png")
            fitted.save(out_p, "PNG", optimize=True)
            outs.append((name, out_p))
    print(f"foes sliced: {len(outs)}")
    return outs


def slice_npcs():
    src = Image.open(os.path.join(BRAIN, "npcs_map_sheet_all8_1797902187590.jpg")).convert("RGB")
    W, H = src.size
    cw, ch = W / 4.0, H / 2.0
    # Tom je kluk (nižší), ostatní dospělí/robot -> jednotné plátno 240x380 (odpovídá 48x76 v walk.js)
    grid = [
        [("vik", "npc", 14), ("mira", "npc", 14), ("rose", "npc", 22), ("tom", "npc", 62)],
        [("robot", "npc", 10), ("lena", "npc", 18), ("farmer", "npc", 12), ("cat", "out", 24)],
    ]
    outs = []
    for r in range(2):
        for c in range(4):
            name, kind, pad_top = grid[r][c]
            cell = src.crop((int(round(c * cw)), int(round(r * ch)), int(round((c + 1) * cw)), int(round((r + 1) * ch))))
            cleaned = clean_transparent(cell, remove_inner_white=(kind == "npc"), inner_min_area=20)
            if kind == "npc":
                fitted = fit_on_canvas(cleaned, 240, 380, pad_x=10, pad_top=pad_top, pad_bottom=10, valign="bottom")
                out_p = os.path.join(ART, "npc", f"{name}.png")
            else:
                fitted = fit_on_canvas(cleaned, 240, 240, pad_x=20, pad_top=20, pad_bottom=20, valign="center")
                out_p = os.path.join(ART, "out", f"{name}.png")
            fitted.save(out_p, "PNG", optimize=True)
            outs.append((name, out_p))
    print(f"npcs + cat sliced: {len(outs)}")
    return outs


def slice_items():
    hollow_items = {"wire", "rope", "chain", "spring", "wheel", "key", "collar"}
    sheets = [
        (
            "items_ground_sheet_1_1797902227756.jpg",
            [
                ["metal", "wire", "pipe", "glass"],
                ["wood", "battery", "rope", "screws"],
                ["oil", "scrap", "chain", "spring"],
            ],
        ),
        (
            "items_ground_sheet_2_1797902234426.jpg",
            [
                ["wheel", "can", "salt", "meat"],
                ["pot", "key", "collar", "water"],
                ["bottle", "firebomb", "ico_vest", "ico_flashlight"],
            ],
        ),
    ]
    outs = []
    for fname, grid in sheets:
        src = Image.open(os.path.join(BRAIN, fname)).convert("RGB")
        W, H = src.size
        cw, ch = W / 4.0, H / 3.0
        for r in range(3):
            for c in range(4):
                tag = grid[r][c]
                cell = src.crop((int(round(c * cw)), int(round(r * ch)), int(round((c + 1) * cw)), int(round((r + 1) * ch))))
                cleaned = clean_transparent(cell, remove_inner_white=(tag in hollow_items), inner_min_area=30)
                if tag.startswith("ico_"):
                    iname = tag[4:]
                    ico = fit_on_canvas(cleaned, 128, 128, pad_x=8, pad_top=8, pad_bottom=8, valign="center")
                    out_p = os.path.join(ART, "ico", f"{iname}.webp")
                    ico.save(out_p, "WEBP", quality=92)
                    outs.append((tag, out_p))
                else:
                    fitted = fit_on_canvas(cleaned, 240, 240, pad_x=18, pad_top=18, pad_bottom=18, valign="center")
                    out_p = os.path.join(ART, "out", f"{tag}.png")
                    fitted.save(out_p, "PNG", optimize=True)
                    outs.append((tag, out_p))
                    if tag == "firebomb":
                        ico = fit_on_canvas(cleaned, 128, 128, pad_x=8, pad_top=8, pad_bottom=8, valign="center")
                        ico_p = os.path.join(ART, "ico", "firebomb.webp")
                        ico.save(ico_p, "WEBP", quality=92)
                        outs.append(("ico_firebomb", ico_p))
                    elif tag == "chain":
                        ico = fit_on_canvas(cleaned, 128, 128, pad_x=8, pad_top=8, pad_bottom=8, valign="center")
                        ico.save(os.path.join(ART, "ico", "chain.webp"), "WEBP", quality=92)
    print(f"items + gear icons sliced: {len(outs)}")
    return outs


def slice_closeup_sheets():
    configs = [
        (
            "bestiary_sheet_part2_1797902147596.jpg",
            [
                ["bird", "rat"],
                ["thug", "boar"],
                ["captain", "guard"],
            ],
        ),
        (
            "npcs_portraits_sheet_all8_1797902187519.jpg",
            [
                ["npc_vik", "npc_mira", "npc_rose", "npc_tom"],
                ["npc_robot", "npc_lena", "npc_farmer", "cat"],
            ],
        ),
        (
            "gear_bunker_closeups_sheet_1797902232286.jpg",
            [
                ["vest", "flashlight", "radio"],
                ["bed", "map", "calendar"],
            ],
        ),
    ]
    outs = []
    for fname, grid in configs:
        src = Image.open(os.path.join(BRAIN, fname)).convert("RGB")
        xs, ys = detect_dark_panels(src)
        assert len(xs) == len(grid[0]) and len(ys) == len(grid), f"Panel mismatch in {fname}: {xs}, {ys}"
        for r, (y0, y1) in enumerate(ys):
            for c, (x0, x1) in enumerate(xs):
                name = grid[r][c]
                # Oříznout 3px dovnitř, aby neprosvítal tmavý okraj mřížky
                panel = src.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3))
                out_p = os.path.join(ART, "cu", f"{name}.webp")
                panel.save(out_p, "WEBP", quality=90)
                outs.append((name, out_p))
    print(f"closeups sliced: {len(outs)}")
    return outs


def make_contact(items, cols, cell_w, cell_h, out_name, dark_grid=True):
    rows = (len(items) + cols - 1) // cols
    bg = Image.new("RGBA", (cols * cell_w + 20, rows * cell_h + 20), (36, 46, 50, 255))
    d = ImageDraw.Draw(bg)
    if dark_grid:
        for x in range(0, bg.width, 32):
            d.line([(x, 0), (x, bg.height)], fill=(25, 32, 36, 255), width=1)
        for y in range(0, bg.height, 32):
            d.line([(0, y), (bg.width, y)], fill=(25, 32, 36, 255), width=1)
    for idx, (label, path) in enumerate(items):
        r, c = divmod(idx, cols)
        im = Image.open(path).convert("RGBA")
        im.thumbnail((cell_w - 20, cell_h - 32), Image.Resampling.LANCZOS)
        ox = 10 + c * cell_w + (cell_w - im.width) // 2
        oy = 10 + r * cell_h + (cell_h - 24 - im.height) // 2
        bg.paste(im, (ox, oy), im)
        d.rectangle([10 + c * cell_w + 6, 10 + (r + 1) * cell_h - 22, 10 + (c + 1) * cell_w - 6, 10 + (r + 1) * cell_h - 4], fill=(16, 18, 22, 230))
        d.text((10 + c * cell_w + 12, 10 + (r + 1) * cell_h - 19), label, fill=(224, 186, 102, 255))
    out_p = os.path.join(SCRATCH, out_name)
    bg.convert("RGB").save(out_p)
    print("verify:", out_p)


if __name__ == "__main__":
    foes = slice_foes()
    npcs = slice_npcs()
    items = slice_items()
    cus = slice_closeup_sheets()

    make_contact(foes + npcs, cols=6, cell_w=180, cell_h=220, out_name="verify_foes_npcs.png")
    make_contact(items, cols=5, cell_w=170, cell_h=170, out_name="verify_items.png")
    make_contact(cus, cols=5, cell_w=220, cell_h=240, out_name="verify_closeups.png", dark_grid=False)
