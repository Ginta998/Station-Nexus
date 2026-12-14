# Jamais deux fois la même icône dans un même menu : quelques icônes des packs d'artistes
# (Pinceau, Craie, Aventure, Pixel objets) reprenaient le même dessin pour deux rubriques. On en redonne une autre,
# tirée de la même planche. Cyber : complété en pixel (Nikoichu, CC0).
import json, os, shutil, sys
from PIL import Image
SRC = sys.argv[1]  # frontend/src
LIB = os.path.join(SRC, "assets/iconlib"); OUT = os.path.join(SRC, "assets/iconpacks")
meta = {m["key"]: m for m in json.load(open(os.path.join(LIB, "iconlib.json")))}
OVR = {
 "pinceau": ("pinceau", {"at-focus": 50, "at-inbox": 98, "at-journal": 93, "at-publication": 57, "journal": 94, "at-carnet": 44, "c-lire": 6}),
 "craie": ("craie", {"at-focus": 3, "at-inbox": 58, "at-journal": 23, "journal": 42, "at-newsletter": 84, "at-publication": 27, "c-lire": 87, "at-carnet": 44}),
 "aventure": ("rpg", {"at-bureau": 3, "c-inserer": 26, "at-cinema": 55, "at-inbox": 46, "journal": 16, "at-newsletter": 11, "volume": 6, "at-reseau": 47, "c-calques": 34, "at-carnet": 0, "c-lire": 49, "at-templates": 10, "at-journal": 25}),
 "objets": ("essentiel", {"at-alexandrie": 54, "at-focus": 13, "at-inbox": 52, "journal": 44, "at-journal": 8, "at-carnet": 9, "c-calques": 53}),
}
for pk, (lib, m) in OVR.items():
    cols = meta[lib].get("cols", 16); sheet = Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA")
    for name, i in m.items():
        c = sheet.crop(((i % cols) * 64, (i // cols) * 64, (i % cols) * 64 + 64, (i // cols) * 64 + 64))
        c = c.resize((112, 112), Image.NEAREST if lib == "essentiel" else Image.LANCZOS)
        a = c.split()[3]
        if lib == "essentiel": a = a.point(lambda v: 0 if v == 0 else min(255, v * 2 + 90))
        w = Image.new("RGBA", c.size, (255, 255, 255, 0)); w.putalpha(a)
        w.save(os.path.join(OUT, pk, name + ".webp"), "WEBP", lossless=True)
for n in ["menu", "planning", "partager"]:
    for ext in ("webp", "png"):
        s = os.path.join(OUT, "pixel", n + "." + ext)
        if os.path.exists(s):
            for old in ("webp", "png"):
                o = os.path.join(OUT, "cyber", n + "." + old)
                if os.path.exists(o): os.remove(o)
            shutil.copy(s, os.path.join(OUT, "cyber", n + "." + ext)); break
print("ok")
