# Étiquettes des nouveaux artefacts du Nexus Shop : une œuvre du domaine public tramée en 1 bit (comme les autres)
# et une petite icône, ajoutées à LBI dans public/nexus-shop/index.html. Sources : les œuvres du domaine public du Carnet.
import base64, io, json, math, re
from PIL import Image, ImageDraw, ImageEnhance, ImageOps
R = "/home/claude/station-nexus/frontend/public"
# Les images viennent des décors de la Station (src/assets/decors), choisies une à une, sans reprendre celles des autres artefacts :
# le palais des administrations pour les comptes, le chemin qui part devant (on essaie où il mène) pour le simulateur, la maison où arrivent les commandes,
# le marché aux parasols pour le stand, le bal d'un soir de première pour les sorties, la place et sa foule pour la présentation, le grand cèdre du Fuji pour le livret,
# le Fuji dans son reflet, l'affiche qu'on retient, pour le kit, le sommet qu'on vise pour les candidatures, la mer sous la lune pour les podcasts,
# un portrait peint pour la galerie, la forêt à l'aube pour avant / après, le petit monde aux champignons pour la gribouille,
# la grande salle où l'on se retrouve pour « à plusieurs », et un décor en quatre calques (le pic) pour les calques.
D = "/home/claude/station-nexus/frontend/src/assets/decors"
# (décor, centre du cadrage x, y)
SRC = {"comptes": ("vienne-017", .5, .5), "simu": ("nostalgie-008", .5, .5), "commandes": ("ete-maison", .5, .55), "stand": ("vienne-002", .45, .6), "sorties": ("vienne-027", .5, .5),
       "presse": ("vienne-013", .5, .6), "livret": ("estampe-009", .6, .5), "kit": ("estampe-021", .5, .5), "candid": ("sommet", .5, .5), "podcast": ("ocean-nuit", .5, .45), "galerie": ("vienne-035", .5, .4),
       "avap": ("hiver-sapins-aube", .55, .55), "grib": ("feony-champignons", .45, .6), "ensemble": ("vienne-033", .5, .5), "calques": ("ete-pic", .5, .5),
       # le Mannequin : son propre portrait, rendu par l'artefact (tools/etiquettes/mannequin.png), détouré
       "mannequin": ("@mannequin", .5, .36)}
def source(v):
    import os
    if v[0] == "@": return f"/home/claude/station-nexus/tools/etiquettes/{v[1:]}.png"
    for f in ("full.webp", "thumb.webp", "0.webp"):
        if os.path.exists(f"{D}/{v}/{f}"): return f"{D}/{v}/{f}"
    raise FileNotFoundError(v)
def trame(src):
    v, cx, cy = src
    if v[0] == "@": return portrait(source(v))
    im = Image.open(source(v)).convert("RGBA"); bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("L"); W, H = 180, 154
    im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(cx, cy)); im = ImageOps.autocontrast(im, cutoff=1)
    im = im.point(lambda v: int(255 * (v / 255) ** .62))  # clair et aéré, comme les étiquettes d'origine
    px = im.load()
    for y in range(H):
        for x in range(W):  # un fondu léger vers le papier, seulement au bord
            e = min(x, y, W - 1 - x, H - 1 - y); f = max(0, 1 - e / 12)
            px[x, y] = int(px[x, y] + (255 - px[x, y]) * f)
    b = im.convert("1")  # Floyd–Steinberg
    out = Image.new("LA", (W, H), (0, 0)); o = out.load(); bp = b.load()
    for y in range(H):
        for x in range(W):
            if bp[x, y] == 0: o[x, y] = (0, 255)
    return out
def portrait(f):  # une figure détourée, tramée en 1 bit sur le papier de l'étiquette
    W, H = 180, 154; im = Image.open(f).convert("RGBA"); im = im.crop((0, 0, im.width, int(im.height * .74))); k = (H - 4) / im.height; im = im.resize((round(im.width * k), H - 4), Image.LANCZOS)
    bg = Image.new("RGBA", (W, H), (255, 255, 255, 255)); bg.alpha_composite(im, ((W - im.width) // 2, 4)); g = ImageOps.autocontrast(bg.convert("L"), cutoff=1).point(lambda v: int(255 * (v / 255) ** .8))
    b = g.convert("1").load(); al = im.getchannel("A"); out = Image.new("LA", (W, H), (0, 0)); o = out.load()
    for y in range(H):
        for x in range(W):
            if b[x, y] == 0: o[x, y] = (0, 255)
    return out
def icone(k):
    S = 64; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); w = (255, 255, 255, 255)
    if k == "comptes": d.rectangle([12, 8, 52, 56], outline=w, width=5); [d.line([20, y, 44, y], fill=w, width=4) for y in (22, 32, 42)]
    elif k == "simu": [d.line([10, y, 54, y], fill=w, width=4) for y in (18, 32, 46)]; [d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=w) for x, y in ((22, 18), (42, 32), (28, 46))]
    elif k == "commandes": d.rectangle([10, 20, 54, 54], outline=w, width=5); d.line([10, 32, 54, 32], fill=w, width=5); d.line([32, 20, 32, 54], fill=w, width=5)
    elif k == "stand": d.polygon([(8, 26), (16, 10), (48, 10), (56, 26)], fill=w); d.rectangle([14, 26, 50, 54], outline=w, width=5)
    elif k == "sorties": d.rectangle([8, 10, 56, 54], outline=w, width=5); d.polygon([(26, 22), (44, 32), (26, 42)], fill=w)
    elif k == "presse": d.rectangle([6, 10, 58, 42], outline=w, width=5); d.polygon([(27, 18), (27, 34), (40, 26)], fill=w); d.line([32, 42, 32, 54], fill=w, width=5); d.line([20, 56, 44, 56], fill=w, width=5)
    elif k == "livret": d.polygon([(6, 12), (30, 18), (30, 56), (6, 50)], outline=w, width=5); d.polygon([(58, 12), (34, 18), (34, 56), (58, 50)], fill=w)
    elif k == "kit": d.polygon([(10, 26), (44, 10), (44, 54), (10, 38)], fill=w); d.rectangle([46, 24, 54, 40], fill=w)
    elif k == "candid": d.rectangle([8, 16, 56, 48], outline=w, width=5); d.line([8, 16, 32, 34, 56, 16], fill=w, width=5)
    elif k == "podcast": d.rounded_rectangle([22, 6, 42, 38], radius=10, fill=w); d.arc([14, 18, 50, 48], 0, 180, fill=w, width=5); d.line([32, 48, 32, 58], fill=w, width=5)
    elif k == "galerie": d.rectangle([8, 10, 56, 54], outline=w, width=5); d.polygon([(14, 48), (28, 28), (38, 40), (44, 32), (50, 48)], fill=w)
    elif k == "avap": d.rectangle([8, 12, 56, 52], outline=w, width=5); d.rectangle([32, 12, 56, 52], fill=w); d.line([32, 6, 32, 58], fill=w, width=4)
    elif k == "grib": d.line([12, 50, 22, 30, 32, 44, 42, 22, 52, 34], fill=w, width=5, joint="curve")
    elif k == "ensemble": [d.ellipse([x - 9, 12, x + 9, 30], fill=w) for x in (22, 42)]; [d.pieslice([x - 15, 34, x + 15, 64], 180, 360, fill=w) for x in (22, 42)]
    elif k == "mannequin": d.ellipse([25, 4, 39, 20], fill=w); d.polygon([(20, 23), (44, 23), (40, 42), (24, 42)], fill=w); [d.line(L, fill=w, width=5) for L in ([18, 26, 10, 44], [46, 26, 54, 44], [28, 44, 24, 60], [36, 44, 40, 60])]
    elif k == "calques": [d.polygon([(32, y), (56, y + 10), (32, y + 20), (8, y + 10)], outline=w, width=4) for y in (8, 20, 32)]
    return im
def b64(im):
    f = io.BytesIO(); im.save(f, "PNG", optimize=True); return "data:image/png;base64," + base64.b64encode(f.getvalue()).decode()
p = f"{R}/nexus-shop/index.html"; s = open(p, encoding="utf-8").read()
i = s.find("const LBI={"); assert i > 0
for k in SRC:  # on remplace les étiquettes déjà posées
    m = re.search(r'"%s": \{"img": "[^"]*", "ico": "[^"]*"\}, ' % k, s[i:i + 900000])
    if m: s = s[:i + m.start()] + s[i + m.end():]
add = "".join(f'"{k}": {json.dumps({"img": b64(trame(v)), "ico": b64(icone(k))})}, ' for k, v in SRC.items() if f'"{k}": {{"img"' not in s[i:i + 600000])
s = s[:i + len("const LBI={")] + add + s[i + len("const LBI={"):]
open(p, "w", encoding="utf-8").write(s); print("ajoutés", add.count('"img"'))
