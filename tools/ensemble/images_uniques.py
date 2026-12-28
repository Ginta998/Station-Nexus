"""Jamais deux fois la même image dans les menus à tuiles (Brichel, 28 déc.). Usage : python3 tools/ensemble/images_uniques.py"""
import json, os, re, sys
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../frontend/src/")
ids = sorted((d["id"] for d in json.load(open(S + "assets/decors/decors.json"))), key=len, reverse=True)
F = ["components/atelier/nexusos/Gestes.js", "components/atelier/nexusos/MesComptes.js", "components/voyage/terminal/Inviter.js", "components/voyage/terminal/Visite.js", "components/voyage/terminal/lieu.js", "lib/metiers.js"]
vu = {}
for f in F:
    s = open(S + f).read()
    for m in re.finditer('"(' + "|".join(ids) + ')"', s): vu.setdefault(m[1], []).append(f"{f.split('/')[-1]}:{s.count(chr(10), 0, m.start()) + 1}")
# « reçu » est une seule tuile, écrite à deux endroits de la page de visite
D = {k: v for k, v in vu.items() if len(v) > 1 and not (k == "nostalgie-078" and all("Visite" in x for x in v))}
print(len(vu), "images,", "aucune répétée" if not D else D); sys.exit(bool(D))
