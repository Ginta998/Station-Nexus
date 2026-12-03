# Des packs d'icônes complets (une icône par rubrique de la Station) tirés des bibliothèques de l'artiste
import json, os, sys
from PIL import Image
SRC = sys.argv[1]  # frontend/src
LIB = os.path.join(SRC, "assets/iconlib"); OUT = os.path.join(SRC, "assets/iconpacks")
meta = json.load(open(os.path.join(LIB, "iconlib.json"))); meta = {m["key"]: m for m in (meta if isinstance(meta, list) else meta.values())}
N = "apropos at-alexandrie at-arcade at-bureau at-cinema at-cockpit at-dev at-drive at-focus at-inbox at-journal at-newsletter at-pont at-publication at-quitter at-radio at-reglages at-reseau at-salon at-stats at-templates creer etagere journal membres menu muet parametres partager planning plein profil reduire salon son soutien taille voir volume".split()
MAP = {
 "pinceau": ("pinceau", [37,92,33,71,1,72,52,15,79,40,61,99,0,78,25,10,12,55,83,34,14,30,35,62,23,18,8,12,77,100,49,24,31,83,9,2,47,51,16]),
 "craie":   ("craie",   [82,14,78,24,46,25,5,60,32,85,15,31,45,30,70,55,57,9,35,79,59,75,80,15,68,63,53,57,30,67,2,69,76,35,54,47,0,4,61]),
 "aventure":("rpg",     [57,32,53,7,54,40,17,8,13,41,22,14,44,2,45,56,36,50,39,28,30,38,35,22,1,5,33,36,19,37,24,21,27,39,56,20,18,4,56]),
 "objets":  ("essentiel",[35,3,30,5,6,45,77,25,39,20,51,38,34,75,23,47,32,14,28,73,19,50,12,51,69,49,64,32,22,68,71,10,60,28,66,15,42,24,67]),
}
for pack, (lib, idx) in MAP.items():
    assert len(idx) == len(N), (pack, len(idx))
    m = meta[lib]; sheet = Image.open(os.path.join(LIB, lib + ".webp")).convert("RGBA"); cols = m.get("cols", 16)
    os.makedirs(os.path.join(OUT, pack), exist_ok=True)
    for name, i in zip(N, idx):
        c = sheet.crop(((i % cols) * 64, (i // cols) * 64, (i % cols) * 64 + 64, (i // cols) * 64 + 64))
        c = c.resize((112, 112), Image.NEAREST if lib == "essentiel" else Image.LANCZOS)
        a = c.split()[3]
        if lib == "essentiel": a = a.point(lambda v: 0 if v == 0 else min(255, v * 2 + 90))  # les gris clairs du pixel art restent lisibles
        w = Image.new("RGBA", c.size, (255, 255, 255, 0)); w.putalpha(a)
        w.save(os.path.join(OUT, pack, name + ".webp"), "WEBP", lossless=True)
    print(pack, len(idx))
