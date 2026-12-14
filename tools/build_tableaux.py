# Tableaux du domaine public (collections reçues le 2 décembre) : un décor fixe par toile, famille « Tableaux ».
# On écarte ce qui peut encore être protégé quelque part (œuvres de 1929 et après, Roerich).
import os, sys, json, re, glob
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
A = "/home/claude/a4"; OUT = sys.argv[1]
COLS = [("vienne", "2026-11-26_Vienna*"), ("estampe", "2026-11-16_Debussy*"), ("nocturne", "Night"), ("nostalgie", "Nostalgic")]
man = json.load(open(os.path.join(OUT, "decors.json")))
man = [m for m in man if m.get("fam") != "tableaux"]
total = 0; kept = {}
for key, pat in COLS:
  d = glob.glob(os.path.join(A, pat))[0]
  txt = "\n".join(open(f, encoding="utf-8", errors="ignore").read() for f in glob.glob(d + "/*.txt"))
  dates = {m.group(1): int(m.group(2)) for m in re.finditer(r"^(\d{3})\s.*?\((?:c\.\s*|circa\s*|after\s*)?(1[89]\d\d)\)", txt, re.M)}
  for f in sorted(glob.glob(d + "/*.jpg")):
    b = os.path.basename(f); n = b[:3]
    if dates.get(n, 0) >= 1929 or "Roerich" in b: print("écarté", b); continue
    m = re.match(r"\d+\s+(.+?)\s+-\s+(.+)\.jpg", b); artist, title = (m.group(1), m.group(2)) if m else ("", b)
    title = re.sub(r"\s*\(from the series.*?\)", "", title); title = title[:60]
    im = Image.open(f).convert("RGB"); W = 1280
    if im.width > W: im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    did = f"{key}-{n}"; dd = os.path.join(OUT, did); os.makedirs(dd, exist_ok=True)
    im.save(os.path.join(dd, "full.webp"), "WEBP", quality=70, method=6)
    th = im.copy(); th.thumbnail((240, 135)); th.save(os.path.join(dd, "thumb.webp"), "WEBP", quality=78)
    top = np.asarray(im)[:3].reshape(-1, 3).mean(0).astype(int)
    total += sum(os.path.getsize(os.path.join(dd, x)) for x in os.listdir(dd))
    man.append({"id": did, "label": f"{artist.split()[-1] if artist else ''} · {title}", "artist": artist, "fam": "tableaux", "coll": key, "pixel": False, "w": im.width, "h": im.height, "layers": [], "top": "#%02x%02x%02x" % tuple(top)})
    kept.setdefault(key, []).append(did)
json.dump(man, open(os.path.join(OUT, "decors.json"), "w"), ensure_ascii=False, indent=1)
json.dump(kept, open("/tmp/tableaux_ids.json", "w"))
print({k: len(v) for k, v in kept.items()}, "total Mo", round(total / 1e6, 1))
