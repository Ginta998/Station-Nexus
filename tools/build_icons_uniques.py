# Les icônes du menu de l'Atelier, revues pack par pack (1.4.8) : chaque rubrique a son propre dessin, qui dit ce qu'elle est.
#   Alexandrie = une bibliothèque (jamais la plume du Manuscrit) ; YouTube = un écran qui joue (jamais une lampe) ;
#   aucun dessin en double dans le menu d'un même pack (Bureau ≠ Shop, Journal ≠ Manuscrit ≠ Carnets, Cinéma ≠ YouTube, Modèles ≠ Alexandrie).
# Sources (hors dépôt), les mêmes que tools/build_carnet_icons.py : /home/claude/p2 et /tmp/ic (npm pack pixelarticons,
# @hackernoon/pixel-icon-library, lucide-static, @iconify-json/mingcute) ; les planches de assets/iconlib.
# Craie et Pinceau n'ont pas de livre : la bibliothèque y est composée de leurs propres traits (les barres deviennent des dos de livres, le « = » l'étagère).
import glob, json, os, re, subprocess, sys
from PIL import Image, ImageOps
OUT = sys.argv[1]  # frontend/src/assets/iconpacks
LIB = os.path.join(os.path.dirname(OUT), "iconlib")
P2 = "/home/claude/p2"; IC = "/tmp/ic"
PA = glob.glob(IC + "/pixelarticons-2.4.2/package/svg")[0]
HN = glob.glob(IC + "/hackernoon-pixel-icon-library-1.1.0/package/icons/SVG/solid")[0]
LU = glob.glob(IC + "/lucide-static-1.81.0/package/icons")[0]
MC = json.load(open(glob.glob(IC + "/iconify-json-mingcute-1.2.10/package/icons.json")[0]))["icons"]
GI = P2 + "/gameicon/no-padding/256px/white/"
PX = P2 + "/b2b7ba58-1-bit_Pixel_Icons/Sprites/"
HD = P2 + "/HandDrawnIconPack/HandDrawnIcons/CartoonyBW/"
os.makedirs("/tmp/ic/_u", exist_ok=True)

def mask_save(alpha, path, size):
    a = alpha.resize((size, size), Image.LANCZOS if size > 64 else Image.NEAREST)
    im = Image.new("RGBA", (size, size), (255, 255, 255, 0)); im.putalpha(a)
    if path.endswith(".webp"): im.save(path, "WEBP", lossless=True)
    else: im.save(path)
def trim_square(a, pad=0.06):
    bb = a.getbbox(); a = a.crop(bb); s = max(a.size); p = int(s * pad)
    c = Image.new("L", (s + 2 * p, s + 2 * p), 0); c.paste(a, ((s - a.width) // 2 + p, (s - a.height) // 2 + p)); return c
def svg2png(src, dst): subprocess.run(["rsvg-convert", "-w", "64", "-h", "64", "-o", dst, src], check=True)
def dest(pk, n): return glob.glob(f"{OUT}/{pk}/{n}.*")[0]
def cell(lib, i):
    sh = Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA")
    a = sh.crop(((i % 16) * 64, (i // 16) * 64, (i % 16) * 64 + 64, (i // 16) * 64 + 64)).resize((112, 112), Image.NEAREST if lib == "essentiel" else Image.LANCZOS).split()[3]
    return a.point(lambda v: 0 if v == 0 else min(255, v * 2 + 90)) if lib == "essentiel" else a
def white_only(f):
    im = Image.open(f).convert("RGBA"); px = im.load(); w, h = im.size; o = Image.new("L", (w, h), 0); q = o.load()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and px[x, y][0] > 128: q[x, y] = 255
    return o
def hand(f): return trim_square(Image.open(HD + f + ".png").convert("L").point(lambda v: 0 if v < 60 else min(255, int((v - 60) * 1.4))), .08)
def shelf(lib, bars, eq):
    raw = lambda i: Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA").crop(((i % 16) * 64, (i // 16) * 64, (i % 16) * 64 + 64, (i // 16) * 64 + 64)).split()[3]
    bc = lambda a: a.crop(a.getbbox())
    b = bc(raw(bars)); one = bc(b.crop((0, 0, b.width // 2 - 1, b.height)))
    e = bc(raw(eq)); line = bc(e.crop((0, 0, e.width, e.height // 2 - 1)))
    S = 256; c = Image.new("L", (S, S), 0); bw = int(S * .16); H = int(S * .62); base = int(S * .80)
    for x, hh in zip([int(S * .13), int(S * .31), int(S * .49)], [H, int(H * .86), int(H * .95)]):
        bk = one.resize((bw, hh), Image.LANCZOS); c.paste(bk, (x, base - hh), bk)
    lean = one.resize((bw, int(H * .9)), Image.LANCZOS).rotate(-18, expand=True, resample=Image.BICUBIC); c.paste(lean, (int(S * .66), base - lean.size[1] + 4), lean)
    ln = line.resize((int(S * .86), int(S * .1)), Image.LANCZOS); c.paste(ln, (int(S * .07), base - 2), ln)
    return c
HUD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#000"><path d="M41 46h5v-5" stroke-width="2.2" stroke-linecap="square"/>'
       '<g transform="translate(2 2) scale(1.55)" stroke-width="2.05" stroke-linecap="square" stroke-linejoin="miter">%s</g></svg>')
HEXA = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 2.5 42.6 13.25v21.5L24 45.5 5.4 34.75v-21.5Z" fill="none" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/>'
        '<path d="M24 2.5v4.5M24 41v4.5" stroke="#000" stroke-width="2.6"/><circle cx="42.6" cy="13.25" r="2.4" fill="#000"/><circle cx="5.4" cy="34.75" r="2.4" fill="#000"/>'
        '<g transform="translate(12 12)">%s</g></svg>')
def hud(n, name):
    body = re.search(r"<svg[^>]*>(.*)</svg>", open(f"{LU}/{name}.svg").read(), re.S).group(1).replace("currentColor", "#000")
    open(f"/tmp/ic/_u/hud_{n}.svg", "w").write(HUD % body); svg2png(f"/tmp/ic/_u/hud_{n}.svg", dest("hud", n))
def hexa(n, name):
    open(f"/tmp/ic/_u/hexa_{n}.svg", "w").write(HEXA % MC[name]["body"].replace("currentColor", "#000")); svg2png(f"/tmp/ic/_u/hexa_{n}.svg", dest("hexa", n))

# --- Alexandrie : une bibliothèque ---
svg2png(f"{PA}/library.svg", dest("8bit", "at-alexandrie"))
svg2png(f"{PA}/library.svg", dest("bloc", "at-alexandrie"))
hud("at-alexandrie", "library-big"); hexa("at-alexandrie", "library-fill")
a = white_only(PX + "Tools_Crafting_Books_Library.png")
for pk in ("pixel", "cyber"): mask_save(a, dest(pk, "at-alexandrie"), 64)
mask_save(trim_square(Image.open(GI + "2-items/book.png").convert("RGBA").split()[3]), dest("arrondi", "at-alexandrie"), 96)
mask_save(trim_square(shelf("craie", 64, 63), .02), dest("craie", "at-alexandrie"), 112)
mask_save(trim_square(shelf("pinceau", 19, 18), .02), dest("pinceau", "at-alexandrie"), 112)
# (Carnet : la colonne de la bibliothèque d'Alexandrie reste ; ce sont les Modèles qui changent de dessin)
# --- YouTube : un écran qui joue ---
svg2png(f"{PA}/youtube.svg", dest("8bit", "at-salon"))
svg2png(f"{HN}/play-solid.svg", dest("bloc", "at-salon"))
hud("at-salon", "tv-minimal-play"); hexa("at-salon", "play-circle-fill")
mask_save(trim_square(Image.open(GI + "9-media/play.png").convert("RGBA").split()[3]), dest("arrondi", "at-salon"), 96)
mask_save(cell("craie", 62), dest("craie", "at-salon"), 112)
mask_save(cell("pinceau", 17), dest("pinceau", "at-salon"), 112)
mask_save(cell("essentiel", 55), dest("objets", "at-salon"), 112)
mask_save(cell("rpg", 30), dest("aventure", "at-salon"), 112)           # l'orbe où l'on regarde
mask_save(hand("stuff/FuturisticSign1"), dest("carnet", "at-salon"), 112)  # un écran
# --- plus jamais deux fois le même dessin dans le menu ---
mask_save(hand("stuff/Window1"), dest("carnet", "at-templates"), 112)   # Modèles : une grille de mise en page
mask_save(cell("rpg", 43), dest("aventure", "at-bureau"), 112)          # Bureau (outils) : la scie ; la sacoche reste au Shop
mask_save(cell("rpg", 14), dest("aventure", "at-journal"), 112)         # Journal : la plume ; l'encrier reste au Manuscrit
mask_save(cell("rpg", 7), dest("aventure", "at-newsletter"), 112)       # Lettre : la sacoche du facteur
mask_save(cell("rpg", 29), dest("aventure", "at-shop"), 112)            # Shop : les pièces d'or
mask_save(cell("rpg", 42), dest("aventure", "at-templates"), 112)       # Modèles : l'anneau (l'orbe va à YouTube)
mask_save(cell("essentiel", 50), dest("objets", "at-carnet"), 112)      # Carnets : le pinceau ; le crayon reste au Journal
mask_save(cell("essentiel", 37), dest("objets", "at-manuscrit"), 112)   # Manuscrit : le clavier (la machine à écrire)
mask_save(cell("pinceau", 93), dest("pinceau", "at-journal"), 112)      # Journal : la plume ; la plume d'acier reste au Manuscrit
hud("at-manuscrit", "feather")                                          # Manuscrit : la plume ; le carnet-stylo reste au Journal
print("ok")
