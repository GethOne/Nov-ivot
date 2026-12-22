"""Sladí zbývající starší piktogramy v art/ico/ do tlumené matné palety S.T.A.L.K.E.R.
(přeskakuje 20 nově ručně kreslených ikon zbraní a HUDu, které už mají výsledný styl).
"""
import os
import glob
import random
from PIL import Image, ImageEnhance

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ICO_DIR = os.path.join(REPO, "art", "ico")
BRAIN = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/55f1d4c6-e6bf-4a79-a7f1-dd4ec1003f44"

NEW_HAND_DRAWN = {
    "pistol.webp", "knife.webp", "bat.webp", "shotgun.webp", "rifle.webp",
    "vest.webp", "flashlight.webp", "firebomb.webp", "chain.webp",
    "backpack.webp", "book.webp", "map.webp", "gear.webp", "computer.webp",
    "aim.webp", "sound.webp", "hand.webp", "search.webp", "sparkle.webp", "arrow.webp",
}

def harmonize_icon(path):
    im = Image.open(path).convert("RGBA")
    r, g, b, a = im.split()
    rgb = Image.merge("RGB", (r, g, b))
    # Ztlumit syté pastelové barvy a přidat lehký teplý papírový nádech + kontrast tuše
    rgb = ImageEnhance.Color(rgb).enhance(0.76)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.92)
    w, h = rgb.size
    px = rgb.load()
    apx = a.load()
    rng = random.Random(os.path.basename(path))
    for y in range(h):
        for x in range(w):
            if apx[x, y] < 16:
                continue
            cr, cg, cb = px[x, y]
            # Není-li to černý tušový obrys, přidat jemný vintage teplý okr-břidlicový tón a mikro-zrno
            lum = (cr + cg + cb) / 3.0
            if lum > 42:
                grain = rng.randint(-6, 6)
                cr = max(0, min(255, int(cr * 1.01 + grain)))
                cg = max(0, min(255, int(cg * 0.98 + grain)))
                cb = max(0, min(255, int(cb * 0.90 + grain)))
                px[x, y] = (cr, cg, cb)
    out = Image.merge("RGBA", (*rgb.split(), a))
    out.save(path, "WEBP", quality=92)

if __name__ == "__main__":
    count = 0
    for p in sorted(glob.glob(os.path.join(ICO_DIR, "*.webp"))):
        if os.path.basename(p) in NEW_HAND_DRAWN:
            continue
        harmonize_icon(p)
        count += 1
    print(f"Harmonized {count} legacy icons (preserved {len(NEW_HAND_DRAWN)} new hand-inked icons).")
