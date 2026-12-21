"""Nasazení nové temné S.T.A.L.K.E.R. komiksové grafiky a ořezů variabilních mřížek (Varianta 2).
1) Ořízne hotové AI ilustrace (Trezor, Bestiář, Zbraně, Hlavní postava, Kapitoly) do art/.
2) Vygeneruje temnou/zavalenou verzi art/vault_dark.webp z nového art/vault_lit.webp.
3) Aplikuje ořezy prázdných řádků/sloupců pro Variantu 2 a sjednocující temnou S.T.A.L.K.E.R.
   atmosférickou úpravu (tlumená paleta, zrno papíru, šrafovaná viněta) na ostatní herní mapy.
"""
import os, random, math
from PIL import Image, ImageEnhance, ImageDraw, ImageFilter

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = os.path.join(REPO, "art")
BRAIN = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/55f1d4c6-e6bf-4a79-a7f1-dd4ec1003f44"

# Přesné souřadnice 6 místností v novém art/vault_lit.webp (v jednotkách 360x400)
VAULT_ROOMS = {
    "bunkr":       (10, 111, 138, 87),
    "dilna":       (157, 111, 147, 87),
    "kuchyne":     (10, 207, 138, 87),
    "spolecenska": (157, 207, 147, 87),
    "osetrovna":   (10, 304, 138, 88),
    "archiv":      (157, 304, 147, 88),
}

def stalker_grade(im, darken=0.86, sat=0.76, contrast=1.10, vignette=0.42, grain=10, seed=42):
    """Sladí existující kresbu do temného S.T.A.L.K.E.R. komiksového tónu (tlumené barvy, zrno, viněta)."""
    rgba = im.mode == "RGBA"
    alpha = im.split()[-1] if rgba else None
    rgb = im.convert("RGB")
    rgb = ImageEnhance.Color(rgb).enhance(sat)
    rgb = ImageEnhance.Contrast(rgb).enhance(contrast)
    rgb = ImageEnhance.Brightness(rgb).enhance(darken)

    w, h = rgb.size
    rng = random.Random(seed)
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    if vignette > 0:
        steps = 18
        for i in range(steps):
            t = i / steps
            pad_x = int(w * 0.42 * t)
            pad_y = int(h * 0.42 * t)
            a = int((1 - t) ** 1.9 * 255 * vignette * 0.24)
            if a > 0:
                draw.rectangle([pad_x, pad_y, w - 1 - pad_x, h - 1 - pad_y], outline=(10, 11, 15, a), width=max(4, int(min(w, h) * 0.035)))

    if grain > 0:
        n_dots = min(14000, int((w * h) / 75))
        for _ in range(n_dots):
            x = rng.randint(0, w - 1)
            y = rng.randint(0, h - 1)
            if rng.random() < 0.65:
                draw.point((x, y), fill=(12, 11, 16, rng.randint(14, 34)))
            else:
                draw.point((x, y), fill=(230, 218, 190, rng.randint(8, 22)))

    out = Image.alpha_composite(rgb.convert("RGBA"), overlay)
    if rgba and alpha is not None:
        out.putalpha(alpha)
        return out
    return out.convert("RGB")

def build_vault():
    src = Image.open(os.path.join(BRAIN, "vault_stalker_brutal_1797880466726.jpg")).convert("RGB")
    lit = src.crop((49, 47, 815, 1102)).resize((1080, 1200), Image.Resampling.LANCZOS)
    lit.save(os.path.join(ART, "vault_lit.webp"), "WEBP", quality=90)

    # Temná verze trezoru: Můj pokoj a povrch svítí, ostatních 5 místností je utopeno ve tmě a šrafech
    dark = lit.copy().convert("RGBA")
    sx, sy = 1080 / 360.0, 1200 / 400.0

    for rid, (rx, ry, rw, rh) in VAULT_ROOMS.items():
        if rid == "bunkr":
            continue
        x0, y0, x1, y1 = int(rx * sx), int(ry * sy), int((rx + rw) * sx), int((ry + rh) * sy)
        # Odbarvení a ztlumení interiéru místnosti
        room_crop = dark.crop((x0, y0, x1, y1)).convert("RGB")
        room_crop = ImageEnhance.Color(room_crop).enhance(0.22)
        room_crop = ImageEnhance.Brightness(room_crop).enhance(0.32)
        room_crop = ImageEnhance.Contrast(room_crop).enhance(1.12)
        room_rgba = room_crop.convert("RGBA")

        ov = Image.new("RGBA", room_rgba.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        rw_px, rh_px = room_rgba.size
        # Jemné diagonální tušové šrafy ve stínech
        for step in range(-rh_px, rw_px + rh_px, 11):
            d.line([(step, 0), (step - rh_px, rh_px)], fill=(8, 9, 13, 68), width=1)
        # Jemná pavučina v pravém horním rohu místnosti
        cx, cy = rw_px - 3, 3
        for ang in (105, 125, 145, 165):
            ex = cx + int(math.cos(math.radians(ang)) * 58)
            ey = cy + int(math.sin(math.radians(ang)) * 58)
            d.line([(cx, cy), (ex, ey)], fill=(205, 198, 182, 82), width=1)
        for rad in (18, 34, 50):
            d.arc([cx - rad, cy - rad, cx + rad, cy + rad], 95, 175, fill=(205, 198, 182, 72), width=1)

        dark.paste(Image.alpha_composite(room_rgba, ov), (x0, y0))

    dark.convert("RGB").save(os.path.join(ART, "vault_dark.webp"), "WEBP", quality=88)
    print("vault_lit & vault_dark ok")

def crop_sheets():
    # Bestiář (4 nepřátelé)
    en = Image.open(os.path.join(BRAIN, "enemies_stalker_sheet_1797880740484.jpg")).convert("RGB")
    for name, box in [
        ("dog",    (49, 146, 422, 615)),
        ("raider", (441, 146, 814, 615)),
        ("drone",  (49, 652, 422, 1102)),
        ("boss",   (441, 652, 814, 1102)),
    ]:
        en.crop(box).save(os.path.join(ART, "cu", f"{name}.webp"), "WEBP", quality=90)

    # Zbraně (6 zbraní z dílny)
    wp = Image.open(os.path.join(BRAIN, "weapons_stalker_sheet_1797880674735.jpg")).convert("RGB")
    for name, box in [
        ("pistol",   (48, 144, 423, 452)),
        ("knife",    (440, 144, 814, 452)),
        ("bat",      (48, 470, 423, 777)),
        ("shotgun",  (440, 470, 814, 777)),
        ("rifle",    (48, 795, 423, 1103)),
        ("firebomb", (440, 795, 814, 1103)),
    ]:
        wp.crop(box).save(os.path.join(ART, "cu", f"{name}.webp"), "WEBP", quality=90)

    # Hlavní postava (portrait closeup)
    pr = Image.open(os.path.join(BRAIN, "protagonist_comic_concept_1797879444881.jpg")).convert("RGB")
    pr.crop((48, 46, 814, 734)).save(os.path.join(ART, "cu", "self.webp"), "WEBP", quality=90)

    # Náhledy prvních 4 kapitol v deníku
    for ch, src_name, box in [
        ("ep1", "room1_stalker_topdown_1797880262318.jpg",   (48, 48, 814, 814)),
        ("c2",  "vault_stalker_brutal_1797880466726.jpg",    (49, 47, 815, 813)),
        ("c3",  "surface1_stalker_topdown_1797880427185.jpg",(48, 47, 815, 814)),
        ("c4",  "map_combat_items_preview_1797880862625.jpg",(48, 47, 814, 813)),
    ]:
        im = Image.open(os.path.join(BRAIN, src_name)).convert("RGB").crop(box).resize((540, 540), Image.Resampling.LANCZOS)
        im.save(os.path.join(ART, "ch", f"{ch}.webp"), "WEBP", quality=88)
    print("sheets & chapters ok")

def restyle_maps_and_variant2():
    # Varianta 2: přesné ořezy prázdných okrajových řádků/sloupců + temný S.T.A.L.K.E.R. pass
    # Původní rozměr mapy je 1080 x 1200 (9 sloupců x 10 řádků po 120 px, horní 2 řádky = zeď/obzor).
    crops = {
        "room.webp":      (9, 7),
        "outside0.webp":  (7, 7),
        "outside1.webp":  (9, 7),
        "outside2.webp":  (9, 8),
        "outside3.webp":  (9, 7),
        "outside4.webp":  (9, 6),
        "outside5.webp":  (9, 7),
        "outside6.webp":  (9, 8),
        "outside7.webp":  (9, 8),
        "outside8.webp":  (9, 7),
        "outside9.webp":  (9, 7),
        "outside10.webp": (9, 8),
        "outside11.webp": (9, 7),
        "outside12.webp": (9, 7),
        "outside13.webp": (9, 7),
    }
    for fn, (cols, rows) in crops.items():
        path = os.path.join(ART, fn)
        im = Image.open(path).convert("RGB")
        # Ořízneme pouze pokud má obrázek ještě plnou šířku/výšku (idempotentní)
        tw, th = cols * 120, (rows + 2) * 120
        if im.size[0] >= tw and im.size[1] >= th and (im.size[0] != tw or im.size[1] != th):
            im = im.crop((0, 0, tw, th))
        graded = stalker_grade(im, darken=0.83, sat=0.72, contrast=1.12, vignette=0.48, grain=12, seed=hash(fn) & 0xFFFF)
        graded.save(path, "WEBP", quality=88)

    # Mapa kraje + komiksové panely + zbývající kapitoly c5..c8
    for rel, vig in [
        ("worldmap.webp", 0.35),
        ("comic/p1.webp", 0.38), ("comic/p2.webp", 0.38), ("comic/p3.webp", 0.32),
        ("comic/p4.webp", 0.38), ("comic/p5.webp", 0.38),
        ("ch/c5.webp", 0.35), ("ch/c6.webp", 0.35), ("ch/c7.webp", 0.35), ("ch/c8.webp", 0.35),
    ]:
        p = os.path.join(ART, rel)
        if os.path.exists(p):
            im = Image.open(p)
            stalker_grade(im, darken=0.85, sat=0.76, contrast=1.10, vignette=vig, grain=10, seed=hash(rel) & 0xFFFF).save(p, "WEBP", quality=88)

    # Nepřátelé a NPC na mapě: ztlumit dětskou sytost, zachovat průhlednost
    for sub in ("foe", "npc", "out"):
        d = os.path.join(ART, sub)
        for fn in sorted(os.listdir(d)):
            if not fn.endswith(".png"):
                continue
            p = os.path.join(d, fn)
            im = Image.open(p).convert("RGBA")
            graded = stalker_grade(im, darken=0.90, sat=0.74, contrast=1.10, vignette=0.0, grain=0)
            graded.save(p, "PNG", optimize=True)
    print("maps, worldmap, comic & sprites graded ok")

if __name__ == "__main__":
    build_vault()
    crop_sheets()
    restyle_maps_and_variant2()
