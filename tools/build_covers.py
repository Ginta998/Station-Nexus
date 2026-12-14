# Pochettes des albums : un décor de la Station recadré en carré, grain, titre gravé. Sorties dans assets/albums/<clé>.webp
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
import numpy as np
SRC, MANI, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
PICK = {"cosmos": "feony-galaxie", "orient": "estampe-010", "chill-cat": "anim-pluie", "indigo": "ville-violette", "dunes": "desert", "contes": "feony-champignons",
        "fantasy-1": "sommet", "fantasy-2": "nocturne-048", "fantasy-3": "feony-cristaux", "foret": "foret-peinte", "piano": "vienne-027", "jrpg": "nuages-rose", "neige": "hiver-sapins", "towball": "ete-maison"}
PX = {"chill-cat", "indigo", "dunes", "fantasy-1", "neige", "towball", "jrpg"}
F = "/usr/share/fonts/truetype/dejavu/"
m = json.load(open(MANI)); os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(3)
for a in m["albums"]:
    im = Image.open(os.path.join(SRC, PICK[a["key"]], "full.webp")).convert("RGB")
    s = min(im.size); x = (im.width - s) // 2; y = max(0, im.height - s)  # le bas de l'image (là où vit le décor)
    im = im.crop((x, y, x + s, y + s)).resize((512, 512), Image.NEAREST if a["key"] in PX else Image.LANCZOS)
    arr = np.asarray(im, float)
    g = rng.normal(0, 7, (512, 512, 1)); arr = np.clip(arr + g, 0, 255)
    yy = np.linspace(0, 1, 512)[:, None, None]; arr = arr * (1 - 0.62 * np.clip((yy - 0.55) / 0.45, 0, 1) ** 1.3)  # le bas s'assombrit pour le titre
    im = Image.fromarray(arr.astype(np.uint8)); d = ImageDraw.Draw(im)
    t = a["title"]; size = 44
    while size > 22 and d.textlength(t, font=ImageFont.truetype(F + "DejaVuSerif-Bold.ttf", size)) > 450: size -= 2
    ft = ImageFont.truetype(F + "DejaVuSerif-Bold.ttf", size); fs = ImageFont.truetype(F + "DejaVuSans.ttf", 15)
    d.text((32, 512 - 78), t, font=ft, fill=(250, 246, 236), anchor="ls")
    d.text((33, 512 - 44), (a["by"] + "  ·  " + str(len(a["tracks"])) + " titres").upper(), font=fs, fill=(230, 224, 210), anchor="ls")
    d.text((480, 40), "STATION NEXUS · RADIO", font=fs, fill=(255, 255, 255, 200), anchor="rs")
    d.rectangle([12, 12, 499, 499], outline=(255, 255, 255), width=1)
    im.save(os.path.join(OUT, a["key"] + ".webp"), "WEBP", quality=82, method=6)
print("ok", len(m["albums"]))
