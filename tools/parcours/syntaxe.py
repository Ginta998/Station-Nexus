#!/usr/bin/env python3
"""Chaque script écrit dans une page (Shop, modules, essais) se relit-il sans faute ? Une faute = un écran vide."""
import re, subprocess, sys, glob, os, tempfile
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../frontend/public"); mal = 0; n = 0
for f in sorted(glob.glob(f"{R}/**/*.html", recursive=True) + glob.glob(f"{R}/**/*.js", recursive=True)):
    t = open(f, encoding="utf-8", errors="ignore").read(); L = [(0, t, "")] if f.endswith(".js") else [(t[:m.start(2)].count("\n"), m[2], m[1]) for m in re.finditer(r"<script([^>]*)>(.*?)</script>", t, re.S) if "src=" not in m[1] and "json" not in m[1] and "x-" not in m[1]]
    for l, s, a in L:
        if not s.strip() or "<%=" in s: continue  # un gabarit, complété à la compilation
        n += 1; mod = "module" in a or re.search(r"^\s*(import|export)\s", s, re.M)
        with tempfile.NamedTemporaryFile("w", suffix=".mjs" if mod else ".cjs", delete=False) as w: w.write(s)
        r = subprocess.run(["node", "--check", w.name], capture_output=True, text=True); os.unlink(w.name)
        if r.returncode: mal += 1; e = r.stderr.split("\n"); print(os.path.relpath(f, R), "ligne", l + int(re.search(r":(\d+)", e[0])[1]), next((x for x in e if "Error" in x), "")); print("   ", e[1][:160] if len(e) > 1 else "")
# la version que lit la Station (version.js) et celle de l'historique (changelog.json) disent la même chose
import json
D = os.path.join(R, "../src/data"); v = json.load(open(f"{D}/changelog.json", encoding="utf-8"))["version"]
if f'"{v}"' not in open(f"{D}/version.js", encoding="utf-8").read(): mal += 1; print("version.js n'est pas à jour :", v)
print(n, "scripts,", mal, "en faute"); sys.exit(1 if mal else 0)
