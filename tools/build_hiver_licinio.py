# Décors des nouveaux thèmes (17 déc.) :
#  - gamme Hiver : tableaux du domaine public (collection « Classical Music for Winter Evenings »), un décor fixe par toile,
#    famille « Tableaux », collection « hiver » (on écarte, comme pour les autres collections, les œuvres de 1929 et après) ;
#  - Walter Licinio : peintures de paysages publiées sous licence CC BY 4.0 (crédit « Walter Licinio, CC BY 4.0 »),
#    famille « Peints », collections « licinio-chaud » et « licinio-froid ».
import os, sys, json, re, glob
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
HIVER, LIC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
man = json.load(open(os.path.join(OUT, "decors.json")))
man = [m for m in man if m.get("coll") not in ("hiver", "licinio-chaud", "licinio-froid")]
CLASSE = {"lune": "006 010 013 026 031 044 004", "crepuscule": "014 055 028 025 024 041 030 049 023 039", "villes": "007 012 036 038 042 043 045 047 061", "neige": "001 005 016 020 021 040 035 011 003 032"}
groupe = {n: g for g, l in CLASSE.items() for n in l.split()}
def sauver(im, did, W=1280, q=68):
  if im.width > W: im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
  dd = os.path.join(OUT, did); os.makedirs(dd, exist_ok=True)
  im.save(os.path.join(dd, "full.webp"), "WEBP", quality=q, method=6)
  th = im.copy(); th.thumbnail((240, 135)); th.save(os.path.join(dd, "thumb.webp"), "WEBP", quality=78)
  top = np.asarray(im)[:3].reshape(-1, 3).mean(0).astype(int)
  return im, "#%02x%02x%02x" % tuple(top), sum(os.path.getsize(os.path.join(dd, x)) for x in os.listdir(dd))
txt = open(os.path.join(HIVER, "Paintings in this video.txt"), encoding="utf-8").read()
dates = {m.group(1): int(m.group(2)) for m in re.finditer(r"^(\d{3})\s.*?\((?:c\.\s*|circa\s*|ca\.\s*|between\s*)?(1[89]\d\d)", txt, re.M)}
res = {"hiver": {}, "licinio": {"chaud": [], "froid": []}}; total = 0
for f in sorted(glob.glob(os.path.join(HIVER, "*.jpg"))):
  b = os.path.basename(f); n = b[:3]
  if dates.get(n, 0) >= 1929 or n not in groupe: print("écarté", b); continue
  m = re.match(r"\d+\s+(.+?)\s+-\s+(.+)\.jpg", b); artist, title = (m.group(1), m.group(2)) if m else ("", b)
  if artist.startswith("Verlag"): artist, title = (title.split("–")[0].strip(), title.split("–")[-1].strip()) if "–" in title else (artist, title)
  did = f"hiver-{n}"; im, top, sz = sauver(Image.open(f).convert("RGB"), did); total += sz
  man.append({"id": did, "label": f"{artist.split()[-1] if artist else ''} · {title[:60]}", "artist": artist, "fam": "tableaux", "coll": "hiver", "pixel": False, "w": im.width, "h": im.height, "layers": [], "top": top, "credit": f"{artist}, « {title} » (domaine public)"})
  res["hiver"].setdefault(groupe[n], []).append(did)
for idx, f in enumerate(sorted(glob.glob(os.path.join(LIC, "*.jpg"))), 1):
  im = Image.open(f).convert("RGB")
  if im.width < 900 or im.width < im.height * 1.25: continue
  a = np.asarray(im.resize((64, 40))).reshape(-1, 3).astype(float); w = (a[:, 0] - a[:, 2]).mean(); L = a.mean()
  coll = "chaud" if w > 12 else "froid" if w < 2 else None
  if not coll or L < 45: continue
  if len(res["licinio"][coll]) >= 12: continue
  n = str(idx); did = f"licinio-{idx:02d}"; im, top, sz = sauver(im, did); total += sz
  man.append({"id": did, "label": f"Licinio · paysage {n}", "artist": "Walter Licinio", "fam": "peint", "coll": "licinio-" + coll, "pixel": False, "w": im.width, "h": im.height, "layers": [], "top": top, "credit": "Walter Licinio, CC BY 4.0"})
  res["licinio"][coll].append(did)
json.dump(man, open(os.path.join(OUT, "decors.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False)); print("poids", round(total / 1e6, 1), "Mo")
