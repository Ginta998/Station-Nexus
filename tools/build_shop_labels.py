# Étiquettes des nouveaux artefacts du Nexus Shop : une œuvre du domaine public tramée en 1 bit (comme les autres)
# et une petite icône, ajoutées à LBI dans public/nexus-shop/index.html. Sources : les œuvres du domaine public du Carnet.
import base64, io, json, math, re
from PIL import Image, ImageDraw, ImageEnhance, ImageOps
R = "/home/claude/station-nexus/frontend/public"
# chaque image a une raison : le bureau des comptes, la roue qui tourne (simuler), la route devant (candidater), les porteurs (commandes),
# le marché de nuit (stand), la salle qui attend (sorties), la ville et sa foule (presse), le Fuji rouge, l'affiche (kit), le port la nuit (écouter),
# le tableau doré (galerie), le reflet (avant / après), les promeneurs croqués (gribouille), la chambre où l'on se retrouve (ensemble), les nuages en couches (calques)
SRC = {"comptes": "ch-bleue-jour", "simu": "es-18", "commandes": "es-08", "stand": "no-140", "sorties": "vi-27", "presse": "vi-05", "kit": "es-06",
       "candid": "vi-16", "podcast": "no-100", "galerie": "aq-or", "avap": "es-21", "grib": "vi-31", "ensemble": "ca-dortoir-lampe", "calques": "aq-homer"}
def trame(path):
    im = Image.open(path).convert("L"); W, H = 180, 154
    im = ImageOps.fit(im, (W, H), Image.LANCZOS); im = ImageOps.autocontrast(im, cutoff=2); im = ImageEnhance.Contrast(im).enhance(1.25)
    px = im.load()
    for y in range(H):
        for x in range(W):  # fondu vers le papier sur les bords
            d = math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)); f = min(1, max(0, (d - .62) / .5))
            px[x, y] = int(px[x, y] + (255 - px[x, y]) * f)
    b = im.convert("1")  # Floyd–Steinberg
    out = Image.new("LA", (W, H), (0, 0)); o = out.load(); bp = b.load()
    for y in range(H):
        for x in range(W):
            if bp[x, y] == 0: o[x, y] = (0, 255)
    return out
def icone(k):
    S = 64; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); w = (255, 255, 255, 255)
    if k == "comptes": d.rectangle([12, 8, 52, 56], outline=w, width=5); [d.line([20, y, 44, y], fill=w, width=4) for y in (22, 32, 42)]
    elif k == "simu": [d.line([10, y, 54, y], fill=w, width=4) for y in (18, 32, 46)]; [d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=w) for x, y in ((22, 18), (42, 32), (28, 46))]
    elif k == "commandes": d.rectangle([10, 20, 54, 54], outline=w, width=5); d.line([10, 32, 54, 32], fill=w, width=5); d.line([32, 20, 32, 54], fill=w, width=5)
    elif k == "stand": d.polygon([(8, 26), (16, 10), (48, 10), (56, 26)], fill=w); d.rectangle([14, 26, 50, 54], outline=w, width=5)
    elif k == "sorties": d.rectangle([8, 10, 56, 54], outline=w, width=5); d.polygon([(26, 22), (44, 32), (26, 42)], fill=w)
    elif k == "presse": d.rectangle([12, 8, 52, 56], outline=w, width=5); d.rectangle([20, 16, 44, 28], fill=w); [d.line([20, y, 44, y], fill=w, width=4) for y in (36, 46)]
    elif k == "kit": d.polygon([(10, 26), (44, 10), (44, 54), (10, 38)], fill=w); d.rectangle([46, 24, 54, 40], fill=w)
    elif k == "candid": d.rectangle([8, 16, 56, 48], outline=w, width=5); d.line([8, 16, 32, 34, 56, 16], fill=w, width=5)
    elif k == "podcast": d.rounded_rectangle([22, 6, 42, 38], radius=10, fill=w); d.arc([14, 18, 50, 48], 0, 180, fill=w, width=5); d.line([32, 48, 32, 58], fill=w, width=5)
    elif k == "galerie": d.rectangle([8, 10, 56, 54], outline=w, width=5); d.polygon([(14, 48), (28, 28), (38, 40), (44, 32), (50, 48)], fill=w)
    elif k == "avap": d.rectangle([8, 12, 56, 52], outline=w, width=5); d.rectangle([32, 12, 56, 52], fill=w); d.line([32, 6, 32, 58], fill=w, width=4)
    elif k == "grib": d.line([12, 50, 22, 30, 32, 44, 42, 22, 52, 34], fill=w, width=5, joint="curve")
    elif k == "ensemble": [d.ellipse([x - 9, 12, x + 9, 30], fill=w) for x in (22, 42)]; [d.pieslice([x - 15, 34, x + 15, 64], 180, 360, fill=w) for x in (22, 42)]
    elif k == "calques": [d.polygon([(32, y), (56, y + 10), (32, y + 20), (8, y + 10)], outline=w, width=4) for y in (8, 20, 32)]
    return im
def b64(im):
    f = io.BytesIO(); im.save(f, "PNG", optimize=True); return "data:image/png;base64," + base64.b64encode(f.getvalue()).decode()
p = f"{R}/nexus-shop/index.html"; s = open(p, encoding="utf-8").read()
i = s.find("const LBI={"); assert i > 0
for k in SRC:  # on remplace les étiquettes déjà posées
    m = re.search(r'"%s": \{"img": "[^"]*", "ico": "[^"]*"\}, ' % k, s[i:i + 900000])
    if m: s = s[:i + m.start()] + s[i + m.end():]
add = "".join(f'"{k}": {json.dumps({"img": b64(trame(f"{R}/modules/carnet/img/{v}.webp")), "ico": b64(icone(k))})}, ' for k, v in SRC.items() if f'"{k}": {{"img"' not in s[i:i + 600000])
s = s[:i + len("const LBI={")] + add + s[i + len("const LBI={"):]
open(p, "w", encoding="utf-8").write(s); print("ajoutés", add.count('"img"'))
