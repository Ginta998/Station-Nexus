#!/usr/bin/env python3
"""Date de mise à jour de chaque livre d'Alexandrie (frontend/src/data/alexandrie/versions.json).

Pour chaque fichier de livre : la date du dernier commit qui l'a touché (ou maintenant s'il est modifié
sans commit) et une empreinte du texte. La station s'en sert pour afficher « mis à jour le … » et pour
proposer la nouvelle version quand une copie enregistrée est plus ancienne. À lancer avant chaque envoi.
"""
import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "frontend/src/data/alexandrie"
SKIP = {"index.js", "meta.js", "paste.js", "lots.js", "covers.js", "looks.js"}


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


dirty = set(git("status", "--porcelain", "--", str(DIR)).splitlines())
dirty = {l[3:].strip() for l in dirty}
out = {}
for f in sorted(DIR.glob("*.js")):
    if f.name in SKIP:
        continue
    src = f.read_text(encoding="utf-8")
    m = re.search(r"""\bid:\s*["']([\w-]+)["']""", src)
    if not m or "text:" not in src:
        continue
    rel = str(f.relative_to(ROOT))
    if rel in dirty:
        date = datetime.now(timezone.utc).isoformat(timespec="minutes")
    else:
        date = git("log", "-1", "--format=%cI", "--", rel) or datetime.now(timezone.utc).isoformat(timespec="minutes")
    rec = {"date": date, "hash": hashlib.sha1(src.encode()).hexdigest()[:10]}
    # Dernière vraie mise à jour (voir le seuil plus bas) : les envois d'Emergent retouchent
    # tous les fichiers à la fois, la date du dernier commit ne suffit pas. « nouveau » : c'était l'arrivée du livre.
    maj = None
    # Les livres s'écrivent en longs paragraphes (une ligne chacun) : on mesure donc les caractères
    # changés, pas les lignes. Vraie mise à jour : au moins 15 % du livre (ou 6000 caractères) d'un coup.
    seuil = min(6000, max(1500, len(src) * 0.15))
    def poids(patch):
        return sum(len(l) - 1 for l in patch.splitlines()
                   if l[:1] in "+-" and not l.startswith(("+++", "---")))
    if rel in dirty:
        n = poids(git("diff", "--unified=0", "HEAD", "--", rel))
        if n >= seuil:
            maj = (date, n, False)
    if not maj:
        commits = git("log", "--format=%H %cI", "--", rel).splitlines()
        for i, c in enumerate(commits):
            h, d = c.split(" ", 1)
            n = poids(git("show", "--format=", "--unified=0", h, "--", rel))
            if n >= seuil:
                maj = (d, n, i == len(commits) - 1)
                break
    if maj:
        rec.update({"maj": maj[0], "car": maj[1], "nouveau": maj[2]})
    out[m.group(1)] = rec
(DIR / "versions.json").write_text(json.dumps(out, ensure_ascii=False, indent=0, sort_keys=True) + "\n", encoding="utf-8")
print(f"{len(out)} livres datés → {DIR / 'versions.json'}")

# Les livres en un seul fichier, lu par le bouton « Actualiser la bibliothèque » d'Alexandrie
# (il le prend sur GitHub, branche main : les livres arrivent sans republier la Station).
NODE = r"""
const fs = require("fs"), vm = require("vm"), path = require("path");
const dir = process.argv[1], skip = new Set(JSON.parse(process.argv[2]));
const books = [];
for (const f of fs.readdirSync(dir).sort()) {
  if (!f.endsWith(".js") || skip.has(f)) continue;
  const src = fs.readFileSync(path.join(dir, f), "utf8");
  if (!/\btext:/.test(src) || /^\s*import\s/m.test(src)) continue;
  const ctx = { module: { exports: {} } };
  try { vm.runInNewContext(src.replace(/export\s+default\s+/g, "module.exports = "), ctx); } catch (e) { console.error("livre illisible", f, e.message); continue; }
  const b = ctx.module.exports; if (b && b.id && b.text) books.push(b);
}
process.stdout.write(JSON.stringify(books));
"""
books = json.loads(subprocess.run(["node", "-e", NODE, str(DIR), json.dumps(sorted(SKIP))], capture_output=True, text=True, check=True).stdout)
PUB = ROOT / "frontend/public/alexandrie"
PUB.mkdir(parents=True, exist_ok=True)
(PUB / "livres.json").write_text(json.dumps({"versions": out, "books": books}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(books)} livres exportés → {PUB / 'livres.json'}")
