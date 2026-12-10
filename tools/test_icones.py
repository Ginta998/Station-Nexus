# Jamais deux fois la même icône dans un même menu, dans aucun pack.
# Lit les noms d'icônes du menu de la Station (StationMenu.js) et des pages de l'Atelier (groups.js),
# puis compare les images, pack par pack. Échoue (code 1) au premier doublon.
import hashlib, os, re, sys
R = os.path.join(os.path.dirname(__file__), "..", "frontend", "src")
P = os.path.join(R, "assets", "iconpacks")
menu = open(os.path.join(R, "components", "StationMenu.js"), encoding="utf-8").read()
a, b = menu.index("const menuItems"), menu.index("];", menu.index("const menuItems"))
MENUS = {"menu de la Station": re.findall(r'NxIcon name="([^"]+)"', menu[a:b]),
         "Atelier": re.findall(r'\bic: "([^"]+)"', open(os.path.join(R, "components", "atelier", "groups.js"), encoding="utf-8").read())}
mal = 0
for nom, noms in MENUS.items():
    d = [n for n in set(noms) if noms.count(n) > 1]
    if d: print(f"✗ {nom} : le même nom deux fois : {d}"); mal += 1
    for pk in sorted(os.listdir(P)):
        h = {}
        for n in noms:
            f = next((os.path.join(P, pk, f"{n}.{e}") for e in ("webp", "png") if os.path.exists(os.path.join(P, pk, f"{n}.{e}"))), None)
            if f: h.setdefault(hashlib.md5(open(f, "rb").read()).hexdigest(), []).append(n)
        for v in h.values():
            if len(set(v)) > 1: print(f"✗ {nom} · pack {pk} : même image pour {sorted(set(v))}"); mal += 1
print("icônes :", "OK" if not mal else f"{mal} doublon(s)")
sys.exit(1 if mal else 0)
