# Les armées des échecs (Chess Piece Mega Pack, Out of Tokens Studio), une planche par armée vers src/assets/prives (jamais dans le dépôt).
# Les croix au sommet des rois sont remplacées par un losange de la même couleur (règle de la Station : aucun signe religieux).
import io, json, os, sys, zipfile
import numpy as np
from PIL import Image, ImageDraw
Z = zipfile.ZipFile(sys.argv[1]); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../frontend/src/assets/prives"); C = 128
# clé, nom, dossier, le roi porte une croix (à remplacer)
A = [("tournoi", "Tournoi", "ivory-and-charcoal", 1), ("noyer", "Noyer", "maple-and-walnut", 1), ("fleurs", "Fleurs de cerisier", "cherry-blossom", 1), ("robots", "Robots", "mech-robots", 1), ("foret", "Forêt", "forest", 1), ("pirates", "Pirates", "pirate", 0), ("vapeur", "Vapeur", "steampunk", 0), ("sushi", "Sushi", "sushi", 1), ("cyber", "Néon", "arcade", 0), ("gobelins", "Os", "bone", 1), ("cristal", "Améthyste", "crystal", 1), ("or", "Trésor", "gold", 1),
     ("vikings", "Nord", "viking", 0), ("peste", "Corbeaux", "undead-plague", 0), ("encre", "Plis", "origami", 0), ("loups", "Loups", "undead-werewolf", 0), ("samourais", "Shogun", "samurai", 0), ("marbre", "Marbre", "veined-marble", 1), ("feuglace", "Feu et glace", "ice-and-fire", 1), ("liche", "Archives", "undead-lich", 0), ("vampires", "Vampires", "undead-vampire", 0), ("glitch", "Signal", "glitch", 1), ("sirenes", "Abysses", "atlantis", 0), ("mages", "Mages", "wizard", 0),
     ("galaxie", "Galaxie", "galaxy", 1), ("chevaliers", "Citrouilles", "undead-pumpkin-knight", 0), ("dinos", "Fossiles", "dino", 0), ("insectes", "Scarabées", "insect", 0), ("lave", "Lave", "lava", 1), ("vitrail", "Vitrail", "stained-glass", 1), ("nuit", "Nuit étoilée", "starry-night", 1), ("automne", "Automne", "autumn", 1)]
def sans_croix(im):
    a = np.array(im); m = a[..., 3] > 90; larg = m.sum(1); ys = np.where(larg)[0]; y0 = ys[0]; H = ys[-1] - y0
    # la croix : tige fine, barre, tige fine ; on descend jusqu'à la dernière ligne fine avant que la pièce s'élargisse vraiment
    haut = larg[y0:y0 + int(H * .22)]; mx = larg.max(); fine = [i for i, w in enumerate(haut) if w and w < mx * .24]; 
    if not fine: return im
    barre = max(haut[:max(2, int(H * .1))]); bas = None
    for i in range(int(H * .04), len(haut)):
        if haut[i] > barre * 1.35: bas = i; break
    if bas is None: bas = fine[-1]
    # la tige la plus fine sous la barre
    y1 = y0 + bas; xs = np.where(m[y0:y1].any(0))[0]; cx = int(np.median(np.where(m[y1])[0])); zone = a[y0:y1][m[y0:y1]]; lum = zone[:, :3].sum(1); cl = tuple(int(v) for v in np.median(zone[lum > np.percentile(lum, 55)], 0)[:3]); fo = tuple(int(v) for v in np.median(zone[lum <= np.percentile(lum, 25)], 0)[:3])
    a[y0:y1] = 0; o = Image.fromarray(a); d = ImageDraw.Draw(o); r = max(5, int((y1 - y0) * .36)); cy = y1 - int(r * 1.05); d.polygon([(cx, cy - int(r * 1.4)), (cx + r, cy), (cx, cy + int(r * 1.4)), (cx - r, cy)], fill=fo + (255,)); q = r - max(2, r // 4); d.polygon([(cx, cy - int(q * 1.4)), (cx + q, cy), (cx, cy + int(q * 1.4)), (cx - q, cy)], fill=cl + (255,)); return o
N = {n.split("/")[2]: "/".join(n.split("/")[:3]) for n in Z.namelist() if n.count("/") >= 3}; tot = 0; vue = Image.new("RGB", (4 * (12 * 60 + 14), 8 * 82), "#8d7a63")
for j, (k, nom, dos, croix) in enumerate(A):
    S = Image.new("RGBA", (C * 6, C * 2)); L = {}
    for c in ("white", "black"):
        for p in ("king", "queen", "bishop", "knight", "rook", "pawn"):
            im = Image.open(io.BytesIO(Z.read(f"{N[dos]}/pieces-aligned/{c}_{p}.png"))).convert("RGBA"); L[c, p] = sans_croix(im) if croix and p == "king" else im
    w, h = L["white", "king"].size; boites = [L[k2].getbbox() for k2 in L]; x0 = min(b[0] for b in boites); x1 = max(b[2] for b in boites); y0 = min(b[1] for b in boites); y1 = max(b[3] for b in boites); cote = max(x1 - x0, y1 - y0)
    for i, ((c, p), im) in enumerate(L.items()):
        b = im.getbbox(); q = im.crop(b); e = (C - 6) / cote * (1.12 if p == "pawn" and (b[3] - b[1]) < .62 * cote else 1); q = q.resize((max(1, round(q.width * e)), max(1, round(q.height * e))), Image.LANCZOS); S.alpha_composite(q, ((i % 6) * C + (C - q.width) // 2, (i // 6) * C + C - 3 - q.height - round((y1 - b[3]) * e * .5)))
    f = f"{D}/armee-{k}.webp"; S.save(f, quality=86, method=6); tot += os.path.getsize(f)
    for i in range(12): t = S.crop(((i % 6) * C, (i // 6) * C, (i % 6) * C + C, (i // 6) * C + C)).resize((62, 62), Image.LANCZOS); vue.paste(t, ((j % 4) * (12 * 60 + 14) + i * 60, (j // 4) * 82 + 4), t)
X = json.load(open(f"{D}/index.json")); X["armees"] = [[k, n] for k, n, *_ in A]
for k, *_ in A: X[f"armee-{k}"] = {"cols": 6, "n": 12}
json.dump(X, open(f"{D}/index.json", "w"), ensure_ascii=False); print(len(A), "armées", tot // 1024, "Ko"); vue.save(sys.argv[2], quality=88)
