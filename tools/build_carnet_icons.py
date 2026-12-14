# Les icônes du Carnet (outils de dessin et de lecture) dans les douze packs d'icônes de la Station.
# Règle : chaque nouvelle icône existe dans tous les packs, tirée des fichiers de l'artiste du pack.
# Sources attendues (hors dépôt) : /home/claude/p2 (Game Icon Pack, 1-bit Pixel Icons, Hand Drawn Icon Pack)
# et /tmp/ic (pixelarticons, pixel-icon-library HackerNoon, lucide-static, MingCute) — voir tools/build_cinema_icon.py.
import glob, json, os, re, subprocess, sys
from PIL import Image, ImageOps
OUT = sys.argv[1]  # frontend/src/assets/iconpacks
LIB = os.path.join(os.path.dirname(OUT), "iconlib")
P2 = "/home/claude/p2"; IC = "/tmp/ic"
NAMES = ["c-pinceau", "c-gomme", "c-selection", "c-inserer", "c-calques", "c-couleur", "c-pages", "c-lire", "c-dessiner", "c-lampe", "c-annuler", "c-retablir", "c-ecrire"]

def mask_save(alpha, path, size, fmt):
    """Un masque blanc (ou noir) : seule la transparence compte, le thème colore l'icône."""
    a = alpha.resize((size, size), Image.LANCZOS if size > 64 else Image.NEAREST)
    im = Image.new("RGBA", (size, size), (255, 255, 255, 0)); im.putalpha(a)
    if fmt == "webp": im.save(path, "WEBP", lossless=True)
    else: im.save(path)

def trim_square(a, pad=0.06):
    bb = a.getbbox(); a = a.crop(bb); s = max(a.size); p = int(s * pad)
    c = Image.new("L", (s + 2 * p, s + 2 * p), 0); c.paste(a, ((s - a.width) // 2 + p, (s - a.height) // 2 + p)); return c

def flip(a): return ImageOps.mirror(a)

# ---------- Arrondi : Game Icon Pack (Nieobie, CC0) ----------
GI = P2 + "/gameicon/no-padding/256px/white/"
ARR = {"c-pinceau": "10-editing/paintbrush", "c-gomme": "10-editing/eraser", "c-selection": "10-editing/select", "c-inserer": "9-media/image", "c-calques": "10-editing/copy",
       "c-couleur": "10-editing/palette", "c-pages": "8-ui/grid-02", "c-lire": "2-items/book", "c-dessiner": "10-editing/pencil", "c-lampe": "2-items/light",
       "c-annuler": "10-editing/undo", "c-retablir": "10-editing/redo", "c-ecrire": "10-editing/pen"}
for n, f in ARR.items():
    a = Image.open(GI + f + ".png").convert("RGBA").split()[3]
    mask_save(trim_square(a), f"{OUT}/arrondi/{n}.webp", 96, "webp")

# ---------- Pixel et Cyber : 1-bit Pixel Icons (Nikoichu, CC0) ; le pack Cyber est complété en pixel ----------
PX = P2 + "/b2b7ba58-1-bit_Pixel_Icons/Sprites/"
PIX = {"c-pinceau": "Tools_Crafting_Graphic_Design_Paintbrush", "c-gomme": "Tools_Crafting_Graphic_Design_Eraser", "c-selection": "Tools_Crafting_Graphic_Design_Selection_Lasso_Freeform",
       "c-inserer": "Software_Image_File_Picture_Framed_Painting_Landscape_Photo_Decoration", "c-calques": "Boardgames_Cards_Deck_Pile", "c-couleur": "Tools_Crafting_Graphic_Design_Paint_Color_Palette",
       "c-pages": "Software_File_Document_Page_Text_Word", "c-lire": "Tools_Crafting_Books_Manual_Documentation_Reading", "c-dessiner": "Tools_Crafting_Graphic_Design_Pencil",
       "c-lampe": "Software_Lighting_Bulb_Idea_Brainstorming_Electricity_Lit_On", "c-annuler": "Arrows_Reload_Refresh_Rotate_Counterclockwise", "c-retablir": "Arrows_Reload_Refresh_Rotate_Clockwise",
       "c-ecrire": "Tools_Crafting_Writing_Pen_Quill_Feather_Inkwell"}
def white_only(f):
    im = Image.open(f).convert("RGBA"); px = im.load(); w, h = im.size; o = Image.new("L", (w, h), 0); q = o.load()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and px[x, y][0] > 128: q[x, y] = 255
    return o
for n, f in PIX.items():
    a = white_only(PX + f + ".png")
    for pk in ("pixel", "cyber"): mask_save(a, f"{OUT}/{pk}/{n}.png", 64, "png")

# ---------- Carnet : Hand Drawn Icon Pack (Limofeus, CC0), version noir et blanc ----------
HD = P2 + "/HandDrawnIconPack/HandDrawnIcons/CartoonyBW/"
CAR = {"c-pinceau": "stuff/Torch2", "c-gomme": "stuff/Smoke1", "c-selection": "elements/Circle2", "c-inserer": "stuff/Items1", "c-calques": "stuff/Tiles2",
       "c-couleur": "stuff/Potion1", "c-pages": "stuff/Document2", "c-lire": "stuff/Scroll1", "c-dessiner": "elements/Squigle1", "c-lampe": "stuff/Candle1",
       "c-annuler": "elements/CircleArrow1", "c-retablir": ("elements/CircleArrow1", True), "c-ecrire": "elements/Text1"}
for n, f in CAR.items():
    mir = isinstance(f, tuple); f = f[0] if mir else f
    a = Image.open(HD + f + ".png").convert("L")
    a = a.point(lambda v: 0 if v < 60 else min(255, int((v - 60) * 1.4)))
    if mir: a = flip(a)
    mask_save(trim_square(a, .08), f"{OUT}/carnet/{n}.webp", 112, "webp")

# ---------- Pinceau, Craie (SunGraphica), Aventure (Wenrexa), Pixel objets (Crusenho) : les planches de la bibliothèque ----------
meta = {m["key"]: m for m in json.load(open(os.path.join(LIB, "iconlib.json")))}
SHEETS = {  # numéro dans la planche ; (numéro, True) = retourné en miroir (rétablir = annuler à l'envers)
 "pinceau": ("pinceau", [58, 59, 78, 40, 85, 60, 99, 92, 62, 79, 7, (7, True), 61]),
 "craie": ("craie", [11, 12, 31, 85, 39, 13, 59, 4, 15, 32, 52, (52, True), 14]),
 "aventure": ("rpg", [12, 13, 42, 7, 28, 41, 35, 32, 14, 54, 50, (50, True), 22]),
 "objets": ("essentiel", [65, 50, 71, 20, 49, 26, 19, 3, 51, 39, 60, (60, True), 43]),
}
for pk, (lib, idx) in SHEETS.items():
    m = meta[lib]; sheet = Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA"); cols = m.get("cols", 16)
    for n, i in zip(NAMES, idx):
        mode = None
        if isinstance(i, tuple): i, mode = i
        c = sheet.crop(((i % cols) * 64, (i // cols) * 64, (i % cols) * 64 + 64, (i // cols) * 64 + 64)).resize((112, 112), Image.NEAREST if lib == "essentiel" else Image.LANCZOS)
        a = c.split()[3]
        if lib == "essentiel": a = a.point(lambda v: 0 if v == 0 else min(255, v * 2 + 90))
        if mode is True: a = flip(a)
        elif mode == "L": a = a.rotate(-45, resample=Image.BICUBIC)   # la flèche pointe vers la gauche
        elif mode == "R": a = flip(a.rotate(-45, resample=Image.BICUBIC))
        mask_save(a, f"{OUT}/{pk}/{n}.webp", 112, "webp")

# ---------- 8-bit (Pixelarticons), Bloc (Pixel Icon Library HackerNoon, complété en Pixelarticons), HUD (Lucide), Hexa (MingCute) ----------
PA = glob.glob(IC + "/pixelarticons-2.4.2/package/svg")[0]
HN = glob.glob(IC + "/hackernoon-pixel-icon-library-1.1.0/package/icons/SVG/solid")[0]
LU = glob.glob(IC + "/lucide-static-1.81.0/package/icons")[0]
MC = json.load(open(glob.glob(IC + "/iconify-json-mingcute-1.2.10/package/icons.json")[0]))["icons"]
def svg2png(src, dst):
    subprocess.run(["rsvg-convert", "-w", "64", "-h", "64", "-o", dst, src], check=True)
B8 = {"c-pinceau": "brush", "c-gomme": "eraser", "c-selection": "lasso", "c-inserer": "image-2-plus", "c-calques": "copy", "c-couleur": "colors-swatch", "c-pages": "grid-2x2-2",
      "c-lire": "book-open", "c-dessiner": "pencil", "c-lampe": "lightbulb", "c-annuler": "undo", "c-retablir": "redo", "c-ecrire": "note"}
for n, f in B8.items(): svg2png(f"{PA}/{f}.svg", f"{OUT}/8bit/{n}.png")
BL = {"c-pinceau": HN + "/paint-brush-solid.svg", "c-gomme": PA + "/eraser-solid.svg", "c-selection": PA + "/square-dashed-cursor-sharp.svg", "c-inserer": HN + "/image-solid.svg",
      "c-calques": HN + "/copy-solid.svg", "c-couleur": PA + "/colors-swatch-sharp.svg", "c-pages": HN + "/grid-solid.svg", "c-lire": HN + "/book-solid.svg", "c-dessiner": HN + "/pencil-solid.svg",
      "c-lampe": HN + "/lightbulb-solid.svg", "c-annuler": PA + "/undo-sharp.svg", "c-retablir": PA + "/redo-sharp.svg", "c-ecrire": HN + "/pen-nib-solid.svg"}
for n, f in BL.items(): svg2png(f, f"{OUT}/bloc/{n}.png")
HUDN = {"c-pinceau": "paintbrush", "c-gomme": "eraser", "c-selection": "lasso-select", "c-inserer": "image-plus", "c-calques": "layers", "c-couleur": "palette", "c-pages": "layout-grid",
        "c-lire": "book-open", "c-dessiner": "pencil", "c-lampe": "lamp-desk", "c-annuler": "undo-2", "c-retablir": "redo-2", "c-ecrire": "notebook-pen"}
HEXN = {"c-pinceau": "brush-fill", "c-gomme": "eraser-fill", "c-selection": "lasso-select-fill", "c-inserer": "image-plus-fill", "c-calques": "layers-fill", "c-couleur": "palette-fill",
        "c-pages": "grid-fill", "c-lire": "book-open-text-fill", "c-dessiner": "pencil-fill", "c-lampe": "bulb-fill", "c-annuler": "back-2-fill", "c-retablir": "forward-2-fill", "c-ecrire": "signature-fill"}
HUD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#000"><path d="M41 46h5v-5" stroke-width="2.2" stroke-linecap="square"/>'
       '<g transform="translate(2 2) scale(1.55)" stroke-width="2.05" stroke-linecap="square" stroke-linejoin="miter">%s</g></svg>')
HEXA = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 2.5 42.6 13.25v21.5L24 45.5 5.4 34.75v-21.5Z" fill="none" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/>'
        '<path d="M24 2.5v4.5M24 41v4.5" stroke="#000" stroke-width="2.6"/><circle cx="42.6" cy="13.25" r="2.4" fill="#000"/><circle cx="5.4" cy="34.75" r="2.4" fill="#000"/>'
        '<g transform="translate(12 12)">%s</g></svg>')
os.makedirs("/tmp/ic/_c", exist_ok=True)
for n in NAMES:
    body = re.search(r"<svg[^>]*>(.*)</svg>", open(f"{LU}/{HUDN[n]}.svg").read(), re.S).group(1).replace("currentColor", "#000")
    open(f"/tmp/ic/_c/hud_{n}.svg", "w").write(HUD % body); svg2png(f"/tmp/ic/_c/hud_{n}.svg", f"{OUT}/hud/{n}.png")
    open(f"/tmp/ic/_c/hexa_{n}.svg", "w").write(HEXA % MC[HEXN[n]]["body"].replace("currentColor", "#000")); svg2png(f"/tmp/ic/_c/hexa_{n}.svg", f"{OUT}/hexa/{n}.png")

# ---------- L'entrée « Carnets » du menu de l'Atelier (at-carnet), dessin distinct du Journal et d'Alexandrie dans chaque pack ----------
a = Image.open(GI + "10-editing/clipboard.png").convert("RGBA").split()[3]; mask_save(trim_square(a), f"{OUT}/arrondi/at-carnet.webp", 96, "webp")
a = white_only(PX + "Software_Notepad_Wordpad_Text_Editor.png")
for pk in ("pixel", "cyber"): mask_save(a, f"{OUT}/{pk}/at-carnet.png", 64, "png")
a = Image.open(HD + "stuff/Document1.png").convert("L").point(lambda v: 0 if v < 60 else min(255, int((v - 60) * 1.4))); mask_save(trim_square(a, .08), f"{OUT}/carnet/at-carnet.webp", 112, "webp")
for pk, (lib, i) in {"pinceau": ("pinceau", 100), "craie": ("craie", 11), "aventure": ("rpg", 35), "objets": ("essentiel", 51)}.items():
    m = meta[lib]; sheet = Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA"); cols = m.get("cols", 16)
    a = sheet.crop(((i % cols) * 64, (i // cols) * 64, (i % cols) * 64 + 64, (i // cols) * 64 + 64)).resize((112, 112), Image.NEAREST if lib == "essentiel" else Image.LANCZOS).split()[3]
    if lib == "essentiel": a = a.point(lambda v: 0 if v == 0 else min(255, v * 2 + 90))
    mask_save(a, f"{OUT}/{pk}/at-carnet.webp", 112, "webp")
svg2png(f"{PA}/sticky-note-text.svg", f"{OUT}/8bit/at-carnet.png")
svg2png(HN + "/book-bookmark-solid.svg", f"{OUT}/bloc/at-carnet.png")
body = re.search(r"<svg[^>]*>(.*)</svg>", open(f"{LU}/notebook-text.svg").read(), re.S).group(1).replace("currentColor", "#000")
open("/tmp/ic/_c/hud_at-carnet.svg", "w").write(HUD % body); svg2png("/tmp/ic/_c/hud_at-carnet.svg", f"{OUT}/hud/at-carnet.png")
open("/tmp/ic/_c/hexa_at-carnet.svg", "w").write(HEXA % MC["notebook-2-fill"]["body"].replace("currentColor", "#000")); svg2png("/tmp/ic/_c/hexa_at-carnet.svg", f"{OUT}/hexa/at-carnet.png")

# ---------- L'accès au Nexus Shop depuis l'Atelier (at-shop) ----------
import glob as _g
a = Image.open(_g.glob(GI + "*/shop.png")[0]).convert("RGBA").split()[3]; mask_save(trim_square(a), f"{OUT}/arrondi/at-shop.webp", 96, "webp")
a = white_only(PX + "Map_Markers_Building_Shop_Storefront.png")
for pk in ("pixel", "cyber"): mask_save(a, f"{OUT}/{pk}/at-shop.png", 64, "png")
a = Image.open(HD + "stuff/Stall1.png").convert("L").point(lambda v: 0 if v < 60 else min(255, int((v - 60) * 1.4))); mask_save(trim_square(a, .08), f"{OUT}/carnet/at-shop.webp", 112, "webp")
for pk, (lib, i) in {"pinceau": ("pinceau", 11), "craie": ("craie", 56), "aventure": ("rpg", 7), "objets": ("essentiel", 62)}.items():
    m = meta[lib]; sheet = Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA"); cols = m.get("cols", 16)
    a = sheet.crop(((i % cols) * 64, (i // cols) * 64, (i % cols) * 64 + 64, (i // cols) * 64 + 64)).resize((112, 112), Image.NEAREST if lib == "essentiel" else Image.LANCZOS).split()[3]
    if lib == "essentiel": a = a.point(lambda v: 0 if v == 0 else min(255, v * 2 + 90))
    mask_save(a, f"{OUT}/{pk}/at-shop.webp", 112, "webp")
svg2png(f"{PA}/shopping-bag.svg", f"{OUT}/8bit/at-shop.png")
svg2png(HN + "/shop-solid.svg", f"{OUT}/bloc/at-shop.png")
body = re.search(r"<svg[^>]*>(.*)</svg>", open(f"{LU}/store.svg").read(), re.S).group(1).replace("currentColor", "#000")
open("/tmp/ic/_c/hud_at-shop.svg", "w").write(HUD % body); svg2png("/tmp/ic/_c/hud_at-shop.svg", f"{OUT}/hud/at-shop.png")
open("/tmp/ic/_c/hexa_at-shop.svg", "w").write(HEXA % MC["shop-fill"]["body"].replace("currentColor", "#000")); svg2png("/tmp/ic/_c/hexa_at-shop.svg", f"{OUT}/hexa/at-shop.png")
print("ok", len(NAMES) + 2, "icônes × 12 packs")
