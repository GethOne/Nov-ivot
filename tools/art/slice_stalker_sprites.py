"""Rozřeže vygenerované S.T.A.L.K.E.R. sprite sheety (12 kroků chůze + 6 bojových póz)
na čisté průhledné .webp snímky bez bílého okraje, přesně zarovnané na paty a jednotnou výšku.
"""
import os
from collections import deque
from PIL import Image, ImageDraw

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = os.path.join(REPO, "art")
BRAIN = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/55f1d4c6-e6bf-4a79-a7f1-dd4ec1003f44"

WALK_SRC = os.path.join(BRAIN, "stalker_walk_spritesheet_1797900327697.jpg")
COMBAT_SRC = os.path.join(BRAIN, "stalker_combat_spritesheet_1797900331676.jpg")

def is_bg_pixel(r, g, b, strict=False):
    mx, mn = max(r, g, b), min(r, g, b)
    if strict:
        return mn > 236 and (mx - mn) < 14
    return mn > 224 and (mx - mn) < 22

def clean_transparent(cell_rgb):
    """Odstraní bílé pozadí zvenku (flood-fill) i čistě bílé mezery mezi nohama/rukama a zjemní 1px lem."""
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

    # Také odstranit uzavřené čistě bílé mezery mezi nohama/pažemi (strict > 236)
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
                # Odstranit jen skutečné mezery (ne 1-2px odlesk v očích/kovu)
                if len(comp) >= 18:
                    for cx, cy in comp:
                        bg[cy][cx] = True

    # Nastavit alfu pozadí na 0 a odstranit světlý JPEG halo lem na 1px hraně
    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                px[x, y] = (0, 0, 0, 0)

    # 2 průchody odstraňování světlého JPEG lemu kolem průhlednosti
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
                # Ztmavit poloprůhledný lem směrem k tušovému obrysu, aby nevznikl bílý halo efekt
                px[x, y] = (int(r * 0.45), int(g * 0.45), int(b * 0.45), na)

    return im

def tight_crop_and_place(im_rgba, out_w, out_h, target_h, foot_y, anchor_x, align_mode="center"):
    bbox = im_rgba.getbbox()
    if not bbox:
        return Image.new("RGBA", (out_w, out_h), (0, 0, 0, 0))
    spr = im_rgba.crop(bbox)
    sw, sh = spr.size
    scale = target_h / float(sh)
    nw, nh = max(1, int(round(sw * scale))), max(1, int(round(sh * scale)))
    spr = spr.resize((nw, nh), Image.Resampling.LANCZOS)

    if align_mode == "torso":
        # Zarovnání na horizontální těžiště kapuce a trupu (horních 42 %), aby hlava při kroku ze strany necukala tam a zpět
        px = spr.load()
        xs = []
        top_lim = max(1, int(nh * 0.42))
        for yy in range(top_lim):
            for xx in range(nw):
                if px[xx, yy][3] > 80:
                    xs.append(xx)
        torso_cx = (sum(xs) / len(xs)) if xs else (nw / 2.0)
        paste_x = int(round(anchor_x - torso_cx))
    elif align_mode == "feet":
        foot_band = spr.crop((0, int(nh * 0.72), nw, nh))
        fb = foot_band.getbbox()
        if fb:
            feet_cx = (fb[0] + fb[2]) / 2.0
        else:
            feet_cx = nw / 2.0
        paste_x = int(round(anchor_x - feet_cx))
    else:
        paste_x = int(round(anchor_x - nw / 2.0))

    paste_y = int(round(foot_y - nh))
    canvas = Image.new("RGBA", (out_w, out_h), (0, 0, 0, 0))
    canvas.paste(spr, (paste_x, paste_y), spr)
    return canvas

def process_walk():
    src = Image.open(WALK_SRC).convert("RGB")
    W, H = src.size
    cw, ch = W / 4.0, H / 3.0
    views = ["front", "back", "side"]
    out_files = []
    for r, view in enumerate(views):
        for c in range(4):
            cell = src.crop((int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)))
            cleaned = clean_transparent(cell)
            aligned = tight_crop_and_place(cleaned, 220, 280, target_h=246, foot_y=268, anchor_x=110, align_mode="torso")
            out_p = os.path.join(ART, f"man_{view}{c}.webp")
            aligned.save(out_p, "WEBP", quality=92)
            out_files.append(out_p)
    print(f"walk sprites ok ({len(out_files)} files)")
    return out_files

def process_combat():
    src = Image.open(COMBAT_SRC).convert("RGB")
    W, H = src.size
    cw, ch = W / 3.0, H / 2.0
    names = [
        ["pistol", "shotgun", "rifle"],
        ["knife", "bat", "firebomb"],
    ]
    out_files = []
    for r in range(2):
        for c in range(3):
            cell = src.crop((int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)))
            cleaned = clean_transparent(cell)
            aligned = tight_crop_and_place(cleaned, 320, 280, target_h=246, foot_y=268, anchor_x=130, align_mode="feet")
            out_p = os.path.join(ART, f"man_act_{names[r][c]}.webp")
            aligned.save(out_p, "WEBP", quality=92)
            out_files.append(out_p)
    print(f"combat sprites ok ({len(out_files)} files)")
    return out_files

def make_debug_contact(walk_files, combat_files):
    # Náhled všech 18 průhledných spritů na tmavém betonovém pozadí pro vizuální kontrolu
    bg = Image.new("RGBA", (960, 1080), (42, 54, 58, 255))
    d = ImageDraw.Draw(bg)
    for x in range(0, 960, 40):
        d.line([(x, 0), (x, 1080)], fill=(28, 36, 40, 255), width=1)
    for y in range(0, 1080, 40):
        d.line([(0, y), (960, y)], fill=(28, 36, 40, 255), width=1)

    for idx, p in enumerate(walk_files):
        im = Image.open(p).convert("RGBA").resize((150, 190), Image.Resampling.LANCZOS)
        col, row = idx % 4, idx // 4
        bg.paste(im, (40 + col * 225, 20 + row * 195), im)
    for idx, p in enumerate(combat_files):
        im = Image.open(p).convert("RGBA").resize((220, 192), Image.Resampling.LANCZOS)
        col, row = idx % 3, idx // 3
        bg.paste(im, (30 + col * 310, 625 + row * 215), im)

    out = os.path.join(BRAIN, "scratch", "stalker_sprites_verify.png")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    bg.convert("RGB").save(out)
    print("verify sheet:", out)

if __name__ == "__main__":
    wf = process_walk()
    cf = process_combat()
    make_debug_contact(wf, cf)
