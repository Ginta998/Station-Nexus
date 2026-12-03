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
import shutil
import subprocess
import sys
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
    env = {**os.environ, "GENERATE_SOURCEMAP": "false", "DISABLE_ESLINT_PLUGIN": "true", "PUBLIC_URL": "",
           "REACT_APP_BACKEND_URL": "", "NODE_OPTIONS": "--max-old-space-size=6144", "CI": "false"}
    sh("npx craco build", cwd=app, env=env)
    am = json.loads((app / "build/asset-manifest.json").read_text())
    entry = am.get("entrypoints", [])
    return app / "build", [e for e in entry if e.endswith(".js")], [e for e in entry if e.endswith(".css")]


def main():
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
