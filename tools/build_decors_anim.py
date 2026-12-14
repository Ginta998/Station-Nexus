# Décors reçus le 2 décembre : animés (forêts, étang de sakura, pluie à la fenêtre, clairière) et fixes.
# Un décor animé = une seule image WebP animée (full.webp), pas de calques. Ajouté à decors.json.
import os, sys, json, glob
import numpy as np
from PIL import Image
A = "/home/claude/a3"; OUT = sys.argv[1]
FE = A + "/Animated_Pixel-Art_Backgrounds_Free_1/Animated Pixel-Art Backgrounds Free/Art/"
def pixel_factor(im):
  a = np.asarray(im.convert("RGB")).astype(np.int16); w, h = im.size
  for k in (8, 6, 5, 4, 3, 2):
    if w % k or h % k: continue
    sm = im.resize((w // k, h // k), Image.NEAREST).resize((w, h), Image.NEAREST)
    if np.abs(a - np.asarray(sm.convert("RGB")).astype(np.int16)).mean() < 1.5: return k
  return 1
def grid(f, cols, rows, n):
  im = Image.open(f).convert("RGB"); w, h = im.width // cols, im.height // rows
  return [im.crop(((i % cols) * w, (i // cols) * h, (i % cols + 1) * w, (i // cols + 1) * h)) for i in range(n)]
def seq(paths, k=1): return [(lambda im: im.resize((im.width // k, im.height // k), Image.NEAREST) if k > 1 else im)(Image.open(p).convert("RGB")) for p in paths]
num = lambda p: int("".join(c for c in os.path.basename(p) if c.isdigit()) or 0)
ANIM = [
 ("anim-foret-rose", "Animé · la forêt au matin", sorted(glob.glob(FE + "Animations/Pixel-Art Background 1/*.png")), 83, True),
 ("anim-prairie", "Animé · la prairie", sorted(glob.glob(FE + "Animations/Pixel-Art Background 2/*.png")), 83, True),
 ("anim-ville-foret", "Animé · la ville dans les arbres", sorted(glob.glob(FE + "Animations/Pixel-Art Background 3/*.png")), 83, True),
 ("anim-tour-nuit", "Animé · la tour, la nuit", sorted(glob.glob(FE + "Animations/Pixel-Art Background 4/*.png")), 100, True),
 ("anim-sakura", "Animé · l'étang aux cerisiers", "sakura-day", 100, True),
 ("anim-sakura-nuit", "Animé · l'étang aux lanternes", "sakura-night", 100, True),
 ("anim-pluie", "Animé · pluie à la fenêtre", sorted(glob.glob(A + "/rainyByWindowBG_byFadingPixels/*/FullHD_imagesSequence/*.png"), key=num), 100, True),
 ("anim-clairiere", "Animé · la clairière aux toiles", sorted(glob.glob(A + "/dewweb-glade-pack/frames_640x360/*.png")), 80, False),
]
man = json.load(open(os.path.join(OUT, "decors.json")))
ids = {x[0] for x in ANIM} | {"feony-champignons", "feony-cristaux", "feony-galaxie", "windrise", "ville-lointaine"}
man = [m for m in man if m["id"] not in ids]
total = 0
def save_meta(did, label, fam, full, pixel, layers=None, w=None, h=None):
  global total
  d = os.path.join(OUT, did); os.makedirs(d, exist_ok=True)
  th = full.copy(); th.thumbnail((240, 135)); th.save(os.path.join(d, "thumb.webp"), "WEBP", quality=80)
  top = np.asarray(full.convert("RGB"))[:3].reshape(-1, 3).mean(0).astype(int)
  for f in os.listdir(d): total += os.path.getsize(os.path.join(d, f))
  man.append({"id": did, "label": label, "fam": fam, "pixel": pixel, "w": w or full.width, "h": h or full.height, "layers": layers or [], "top": "#%02x%02x%02x" % tuple(top), **({"anim": True} if fam == "anime" else {})})
for did, label, src, ms, pixel in ANIM:
  if src == "sakura-day": fr = grid(A + "/Pixel_Sakura_Pond_Pack_v1_1/spritesheets/sakura_scene_full_96f_grid_320x180.png", 12, 8, 96)
  elif src == "sakura-night": fr = grid(A + "/Pixel_Sakura_Pond_Pack_v1_1/spritesheets/sakura_scene_night_96f_grid_320x180.png", 12, 8, 96)
  else:
    im0 = Image.open(src[0]); k = pixel_factor(im0.convert("RGB")) if pixel else 1
    fr = seq(src, k)
  d = os.path.join(OUT, did); os.makedirs(d, exist_ok=True); fp = os.path.join(d, "full.webp")
  kw = dict(save_all=True, append_images=fr[1:], duration=ms, loop=0, method=4)
  fr[0].save(fp, "WEBP", lossless=True, quality=90, **kw)
  if os.path.getsize(fp) > 2_600_000: fr[0].save(fp, "WEBP", quality=88, **kw)
  print(did, fr[0].size, len(fr), os.path.getsize(fp) // 1024, "Ko")
  save_meta(did, label, "anime", fr[0], pixel)
# fixes : les trois grandes toiles de FeonY, Windrise, la ville lointaine (à calques)
for did, label, fam, f in [("feony-champignons", "Peint · champignons lumineux", "peint", FE + "Background 5 (Bonus).png"), ("feony-cristaux", "Peint · les cristaux", "peint", FE + "Background 6 (Bonus).png"), ("feony-galaxie", "Peint · la galaxie", "peint", FE + "Background 7 (Bonus).png"),
                           ("windrise", "Été · la colline au grand arbre", "ete", glob.glob(A + "/Mondstadt_Background_Wallpaper/*/windrise-background-4k.png")[0])]:
  im = Image.open(f).convert("RGB"); k = pixel_factor(im); pixel = k > 1
  im = im.resize((im.width // k, im.height // k), Image.NEAREST) if pixel else im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
  d = os.path.join(OUT, did); os.makedirs(d, exist_ok=True)
  im.save(os.path.join(d, "full.webp"), "WEBP", **({"lossless": True, "method": 6} if pixel else {"quality": 84, "method": 6}))
  print(did, im.size, pixel); save_meta(did, label, fam, im, pixel)
# la ville lointaine : 7 calques (du fond vers l'avant), pour la profondeur à la souris
L = ["-6", "-5", "-4", "-3", "-2", "-1", "0"]; d = os.path.join(OUT, "ville-lointaine"); os.makedirs(d, exist_ok=True); lay = []
ims = [Image.open(f"{A}/far_city_background/{n}.png").convert("RGBA") for n in L]
full = Image.new("RGBA", ims[0].size, (0, 0, 0, 255))
for i, im in enumerate(ims):
  im.save(os.path.join(d, f"{i}.webp"), "WEBP", lossless=True, method=6); full.alpha_composite(im)
  a = np.asarray(im)[..., 3]; hh = a.shape[0]; bottom = (a[int(hh * .75):] > 20).mean(); top = (a[:int(hh * .5)] > 20).mean(); cover = (a > 20).mean()
  lay.append({"drift": bool(i > 0 and bottom < 0.15 and top > 0.05 and cover < 0.7), "opaque": bool(cover > 0.98)})
full.convert("RGB").save(os.path.join(d, "full.webp"), "WEBP", lossless=True, method=6)
save_meta("ville-lointaine", "Ville · au loin", "ville", full.convert("RGB"), True, lay)
json.dump(man, open(os.path.join(OUT, "decors.json"), "w"), ensure_ascii=False, indent=1)
print("total KB", total // 1024)
