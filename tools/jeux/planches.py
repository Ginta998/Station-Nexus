# Les planches et les pions de dames (Wenrexa Chess Board, acheté) : recadrés au damier, vers src/assets/prives (jamais dans le dépôt).
import io, json, os, sys, zipfile
from PIL import Image, ImageEnhance
Z = zipfile.ZipFile(sys.argv[1]); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../frontend/src/assets/prives"); B = "Wenrexa Assets Chess Board 2048x2048px/"
P = [("noyer", "Noyer", "Yellow/Yellow_08"), ("miel", "Miel", "Yellow/Yellow_04"), ("acajou", "Acajou", "Red/Red_04"), ("ambre", "Ambre", "Orange/Orange_08"), ("marbre", "Marbre", "Black/Black_08"), ("brume", "Brume", "White/White_08"), ("encre", "Encre", "Black/Black_04"), ("craie", "Craie", "White/White_03"),
     ("glace", "Glace", "Original/Original_10"), ("nuit", "Nuit", "Original/Original_09"), ("saphir", "Saphir", "Original/Original_07"), ("jade", "Jade", "Green/Green_04"), ("foret", "Forêt", "Orange/Orange_04"), ("aurore", "Aurore", "Green/Green_09"), ("braise", "Braise", "Red/Red_09"), ("fuchsia", "Fuchsia", "Pink/Pink_08")]
N = 90; W = Image.new("RGB", (N * 8 * 4, N * 8 * 4))
for i, (k, n, f) in enumerate(P):
    im = Image.open(io.BytesIO(Z.read(f"{B}Board NO Notation/Color {f}.png"))).convert("RGB").crop((134, 134, 1866, 1866)).resize((N * 8, N * 8), Image.LANCZOS); im = ImageEnhance.Color(im).enhance(.66).point(lambda v: int(44 + v * .77)); im.save(f"{D}/planche-{k}.webp", quality=80, method=6)
Q = [("verre", "Verre", "Color White/White_15", "Color Black/Black_15"), ("cercle", "Cerclé", "Color White/White_10", "Color Black/Black_10"), ("bois", "Bois", "Color Yellow/Yellow_16", "Color Orange/Orange_16"), ("rubis", "Rubis", "Color White/White_15", "Color Red V2/DRed_v2_Original_15"), ("ocean", "Océan", "Color White/White_15", "Color Dark Blue V2/DBlue_v2_Original_15"), ("or", "Or", "Color Yellow V2/DYellow_v2_Original_15", "Color Black/Black_15")]
S = Image.new("RGBA", (128 * 2, 128 * len(Q)))
for j, (k, n, a, b) in enumerate(Q):
    for i, f in enumerate((a, b)):
        g = [x for x in Z.namelist() if "/Draughts/" in x and x.endswith("/" + f.split("/")[1] + ".png") and f.split("/")[0].replace("Color ", "") in x]; im = Image.open(io.BytesIO(Z.read(g[0]))).convert("RGBA"); im = im.resize((round(im.width * 124 / im.height), 124), Image.LANCZOS); S.alpha_composite(im, (i * 128 + (128 - im.width) // 2, j * 128 + 2))
S.save(f"{D}/pions.webp", quality=90, method=6)
X = json.load(open(f"{D}/index.json")); X["planches"] = [[k, n] for k, n, _ in P]; X["pions"] = {"cell": 128, "cols": 2, "n": len(Q) * 2, "ordre": [[k, n] for k, n, *_ in Q]}; json.dump(X, open(f"{D}/index.json", "w"), ensure_ascii=False)
print(sum(os.path.getsize(f"{D}/planche-{k}.webp") for k, *_ in P) // 1024, "Ko", os.path.getsize(f"{D}/pions.webp") // 1024)
