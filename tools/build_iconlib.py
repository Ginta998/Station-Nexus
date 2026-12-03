# Bibliothèque d'icônes pour le menu de l'Atelier : des planches (une image par jeu), chaque icône un masque blanc
# que la Station teinte avec la couleur du thème.
import os, sys, json, glob, re
import numpy as np
from PIL import Image
A = "/home/claude/a3"; OUT = sys.argv[1]; C = 64; COLS = 16
I = A + "/Icon_collection_2/Icon collection/PNG Files (Direct use)/"
num = lambda p: int((re.findall(r"\d+", os.path.basename(p)) or ["0"])[-1])
def from_alpha(im):
  im = im.convert("RGBA"); a = np.asarray(im)[..., 3]; return a
def from_light(im):  # blanc sur transparent : on garde la clarté (les traits sombres deviennent des creux)
  im = im.convert("RGBA"); x = np.asarray(im).astype(np.float32); l = (x[..., :3] @ [0.3, 0.59, 0.11]) / 255; return (x[..., 3] * np.clip((l - 0.12) / 0.6, 0, 1)).astype(np.uint8)
def from_pixel(im):  # pixel en couleur : la silhouette, et les détails sombres en creux
  im = im.convert("RGBA"); x = np.asarray(im).astype(np.float32); l = (x[..., :3] @ [0.3, 0.59, 0.11]) / 255; return (x[..., 3] * np.where(l < 0.16, 0, 1)).astype(np.uint8)
SETS = [
 ("pinceau", "Pinceau", "SunGraphica", sorted(glob.glob(I + "Icons_128 px/Set 1/*.png"), key=num) + sorted(glob.glob(I + "Icons_128 px/Set 2/*.png"), key=num) + sorted(glob.glob(I + "Icons_128 px/Set 3/*.png"), key=num), from_light, Image.LANCZOS),
 ("craie", "Craie", "SunGraphica", sorted(glob.glob(I + "Icons_Retro Style/Retro Icons 64px/*.png"), key=num) + sorted(glob.glob(I + "Icons_Retro Style/Retro Icons 64px 002/*.png"), key=num), from_light, Image.NEAREST),
 ("rpg", "Aventure", "Wenrexa", sorted(glob.glob(A + "/4._Icons_RPG__Military_102_Wenrexa/*/RPG Icons*/PNG/128x128px/White/*.png")), from_alpha, Image.LANCZOS),
 ("essentiel", "Pixel", "Crusenho", sorted(glob.glob(A + "/Icons_Essential_2/Icons_Essential/v1.2/Icons/*.png")), from_light, Image.NEAREST),
]
import numpy as _n
def sig(f):
  im = Image.open(f).convert("RGBA"); bb = im.getbbox(); im = im.crop(bb) if bb else im
  return _n.asarray(im.resize((16, 16)).split()[3]) > 60
gun = sig(I + "Icons_128 px/Set 1/IconSet_1  (45).png")
DROP = {I + "Icons_128 px/Set 1/IconSet_1  (45).png"}
for f in SETS[1][3]:
  if (sig(f) == gun).mean() > 0.9: DROP.add(f); print("retiré", os.path.basename(f))
os.makedirs(OUT, exist_ok=True); man = []
for key, label, by, files, conv, res in SETS:
  files = [f for f in files if f not in DROP]
  rows = (len(files) + COLS - 1) // COLS; sheet = np.zeros((rows * C, COLS * C), np.uint8); names = []
  for i, f in enumerate(files):
    im = Image.open(f).convert("RGBA"); bb = im.getbbox()
    if bb: im = im.crop(bb)
    s = max(im.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0)); sq.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    pad = int(C * 0.08); sq = sq.resize((C - 2 * pad, C - 2 * pad), res)
    a = conv(sq); r, c = divmod(i, COLS)
    sheet[r * C + pad: r * C + pad + a.shape[0], c * C + pad: c * C + pad + a.shape[1]] = a
    names.append(re.sub(r"\s*\(\d+\)|Wenrexa |\.png$|IconSet_\d+|Layer \d+", "", os.path.basename(f)).strip())
  img = Image.merge("RGBA", (Image.new("L", (COLS * C, rows * C), 255),) * 3 + (Image.fromarray(sheet),))
  p = os.path.join(OUT, key + ".webp"); img.save(p, "WEBP", lossless=True, method=6)
  man.append({"key": key, "label": label, "by": by, "n": len(files), "cols": COLS, "rows": rows, "names": names})
  print(key, len(files), os.path.getsize(p) // 1024, "Ko")
json.dump(man, open(os.path.join(OUT, "iconlib.json"), "w"), ensure_ascii=False)
