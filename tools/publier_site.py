#!/usr/bin/env python3
"""Construit l'interface et la dépose sur la branche `site` de GitHub (Paramètres › Mises à jour).

    python3 tools/publier_site.py            construit et prépare la branche (sans envoyer)
    python3 tools/publier_site.py --envoyer  … et l'envoie sur GitHub

La version n'est PAS mise en ligne : elle apparaît dans Paramètres › Mises à jour, où l'administrateur
la teste puis la met en ligne. La branche `site` ne garde que les 5 dernières versions et un seul commit
(elle est réécrite à chaque fois : son historique ne sert à rien et le dépôt reste léger).

Variables utiles :
  NX_NODE_MODULES   dossier node_modules à réutiliser (sinon : yarn install)
  NX_BUILD_DIR      dossier de travail (défaut : /tmp/nx-publier)
"""
import json
import os
import re
import hashlib
import shutil
import subprocess
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = Path(os.environ.get("NX_BUILD_DIR", "/tmp/nx-publier"))
KEEP = 5


def sh(cmd, cwd=None, env=None, capture=False):
    print("·", cmd if isinstance(cmd, str) else " ".join(cmd), flush=True)
    r = subprocess.run(cmd, cwd=cwd, env=env, shell=isinstance(cmd, str), check=True, text=True,
                       stdout=subprocess.PIPE if capture else None)
    return r.stdout.strip() if capture else ""


def api_level():
    m = re.search(r"^API_LEVEL\s*=\s*(\d+)", (ROOT / "backend/live_site.py").read_text(), re.M)
    return int(m.group(1)) if m else 1


def notes():
    try:
        cl = json.loads((ROOT / "frontend/src/data/changelog.json").read_text())
        p = cl["patches"][0]
        out = [p.get("title", "")] if p.get("title") else []
        for items in (p.get("groups") or {}).values():
            out += items
        return cl.get("version", "0"), [re.sub(r"\s+", " ", n)[:300] for n in out][:30]
    except Exception:
        return "0", []


def build():
    app = WORK / "app"
    if app.exists():
        shutil.rmtree(app)
    shutil.copytree(ROOT / "frontend", app, ignore=shutil.ignore_patterns("node_modules", "build"))
    nm = os.environ.get("NX_NODE_MODULES")
    if nm:
        (app / "node_modules").symlink_to(nm)
    else:
        sh("yarn install --frozen-lockfile --network-timeout 600000", cwd=app)
    # garde-fou : une constante lue avant sa définition plante la page en ligne (Paramètres › Son, 22 décembre)
    sh("npx eslint --no-eslintrc --no-inline-config --rulesdir " + str(ROOT / "tools/regles") + " --parser-options=ecmaVersion:2022 --parser-options=sourceType:module"
       " --parser-options=ecmaFeatures:{jsx:true} --rule avant-definition:error --env browser,es2022,node src --ext .js", cwd=app, env={**os.environ, "ESLINT_USE_FLAT_CONFIG": "false"})
    env = {**os.environ, "GENERATE_SOURCEMAP": "false", "DISABLE_ESLINT_PLUGIN": "true", "PUBLIC_URL": "",
           "REACT_APP_BACKEND_URL": "", "NODE_OPTIONS": "--max-old-space-size=6144", "CI": "false"}
    sh("npx craco build", cwd=app, env=env)
    am = json.loads((app / "build/asset-manifest.json").read_text())
    entry = am.get("entrypoints", [])
    return app / "build", [e for e in entry if e.endswith(".js")], [e for e in entry if e.endswith(".css")]


def retirer_prives(static):
    """La branche `site` est publique : les images réservées (packs achetés) en sont retirées et rassemblées dans un paquet .zip.
    Le site les demande au serveur (/api/prives/<nom>), où Brichel dépose le paquet une fois (tour de contrôle, « Déposer »)."""
    src = [f for d in ("prives", "decors-prives") for f in (ROOT / "frontend/src/assets" / d).rglob("*") if f.suffix in (".webp", ".bin", ".png", ".jpg")]
    if not src:
        print("Aucune image réservée sur cette machine : la version n'en demandera pas.")
        return None
    sha = {hashlib.sha256(f.read_bytes()).hexdigest(): f for f in src}
    pris = {}
    for f in (static / "media").iterdir():
        h = hashlib.sha256(f.read_bytes()).hexdigest()
        if h in sha:
            pris[f.name] = (f, h)
    manque = [str(sha[h].name) for h in sha if h not in {x[1] for x in pris.values()}]
    if manque:
        sys.exit(f"ARRÊT : {len(manque)} images réservées introuvables dans la version (peut-être glissées dans le code) : {manque[:5]}")
    js = re.compile(r'[A-Za-z_$][\w$]{0,3}\.p\+"static/media/([^"]+)"'); css = re.compile(r'(?:\.\./|/)*static/media/([\w.-]+)')
    for f in [*static.rglob("*.js"), *static.rglob("*.css")]:
        t = f.read_text(encoding="utf-8")
        n = js.sub(lambda m: f'"/api/prives/{m[1]}"' if m[1] in pris else m[0], t)
        if f.suffix == ".css":
            n = css.sub(lambda m: f"/api/prives/{m[1]}" if m[1] in pris else m[0], n)
        if any(("static/media/" + k) in n for k in pris):
            sys.exit(f"ARRÊT : une image réservée est encore demandée à GitHub dans {f.name}")
        if n != t:
            f.write_text(n, encoding="utf-8")
    z = WORK / "images-reservees.zip"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_STORED) as a:
        for k, (f, _) in sorted(pris.items()):
            a.write(f, k)
            f.unlink()
    print(f"{len(pris)} images réservées retirées de la version ; paquet : {z} ({z.stat().st_size // 1024} Ko)")
    return z


def verrou():
    """27 déc. : aucune version ne sort si une attaque passe, ou si une fonction qui touche aux données communes n'a pas été relue."""
    if not (ROOT / "backend/server.py").exists():
        return
    for t in ("controle_communes.py", "attaque.py", "attaque_artiste.py"):
        r = subprocess.run([sys.executable, "-W", "ignore", str(ROOT / "tools/securite" / t)], cwd=ROOT, capture_output=True, text=True)
        if r.returncode:
            print("\n".join(x for x in r.stdout.splitlines() if x.startswith(("FAIL", "      ", "à relire")))[:3000])
            sys.exit(f"PUBLICATION ARRÊTÉE : {t} a trouvé quelque chose.")
        print(f"Sécurité : {t} OK", flush=True)


def main():
    sh([sys.executable, os.path.join(ROOT, "tools/parcours/syntaxe.py")])  # une faute dans un script du Shop = un Shop vide
    verrou()
    send = "--envoyer" in sys.argv
    base_commit = sh(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture=True)
    if sh(["git", "status", "--porcelain", "--", "frontend", "backend"], cwd=ROOT, capture=True):
        print("⚠ des fichiers ne sont pas validés (commit) : la version contiendra l'état actuel du dossier.")
    appv, nts = notes()
    version = f"{appv}-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M')}"
    out, js, css = build()

    site = WORK / "site"
    if site.exists():
        shutil.rmtree(site)
    remote = sh(["git", "remote", "get-url", "origin"], cwd=ROOT, capture=True)
    try:
        sh(["git", "clone", "--depth", "1", "--branch", "site", remote, str(site)])
    except subprocess.CalledProcessError:
        site.mkdir(parents=True)
        sh(["git", "init", "-q"], cwd=site)
        sh(["git", "remote", "add", "origin", remote], cwd=site)
    mf = site / "manifest.json"
    man = json.loads(mf.read_text()) if mf.exists() else {"versions": []}
    vers = [v for v in man.get("versions", []) if v.get("version") != version]
    dest = site / "v" / version
    shutil.copytree(out / "static", dest / "static")
    if "--sans-reservees" in sys.argv:  # par défaut, les images des packs restent dans la version (décision de Brichel, 22 décembre)
        retirer_prives(dest / "static")
    vers.insert(0, {"version": version, "built_at": datetime.now(timezone.utc).isoformat(), "base_commit": base_commit,
                    "requires_api": api_level(), "js": js, "css": css, "notes": nts})
    vers = vers[:KEEP]
    keep = {v["version"] for v in vers}
    for d in (site / "v").iterdir():
        if d.name not in keep:
            shutil.rmtree(d)
    mf.write_text(json.dumps({"versions": vers}, ensure_ascii=False, indent=1))
    (site / "README.md").write_text("Versions construites de l'interface de Station Nexus (Paramètres › Mises à jour).\n"
                                    "Branche générée par tools/publier_site.py : ne pas modifier à la main.\n")
    # un seul commit, réécrit à chaque fois
    sh("git checkout -q --orphan nouvelle && git add -A && git -c user.name='Station Nexus' -c user.email='noreply@stationexus.store' "
       f"commit -q -m 'Interface {version} (depuis {base_commit})' && git branch -M site", cwd=site)
    print(f"\nVersion {version} prête ({len(js)} js, {len(css)} css, niveau serveur {api_level()}).")
    if send:
        sh(["git", "push", "-f", "origin", "site"], cwd=site)
        print("Envoyée : elle apparaît dans Paramètres › Mises à jour d'ici une minute.")
    else:
        print(f"Pas envoyée. Pour l'envoyer : cd {site} && git push -f origin site")


if __name__ == "__main__":
    main()
