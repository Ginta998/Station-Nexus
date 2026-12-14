#!/usr/bin/env python3
"""
Les vérifications d'avant push, en une commande : le test de sécurité, les parcours dans l'aperçu, puis les parcours des artefacts.
Le résultat est écrit dans backend/tour/verifications.json : la tour de contrôle (Sécurité › Vérifications) l'affiche.
    python3 tools/verifier.py            (l'aperçu doit être servi sur http://localhost:8766, voir tools/parcours/parcours.py)
Rien de privé : des noms de parcours, des OK / échecs et des scores.
"""
import json, re, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent
SORTIE = ICI / "backend" / "tour" / "verifications.json"

def securite():
    r = subprocess.run([sys.executable, str(ICI / "tools" / "securite" / "attaque.py")], capture_output=True, text=True, cwd=ICI)
    m = re.findall(r"(\d+)\s*/\s*(\d+)", r.stdout)
    return {"ok": int(m[-1][0]), "total": int(m[-1][1])} if m else None

def parcours():
    sys.path.insert(0, str(ICI / "tools" / "parcours"))
    import parcours as P
    from playwright.sync_api import sync_playwright
    out = []
    with sync_playwright() as p:
        for W in (390, 1280):
            for f in P.PARCOURS:
                c = P.Ctx(p, W); ok, msg = True, ""
                try:
                    f(c)
                    if c.err: raise AssertionError("erreur dans la page : " + c.err[0])
                except Exception as e:
                    ok, msg = False, (str(e).splitlines() or [type(e).__name__])[0][:200]
                finally:
                    try: c.b and c.b.close()
                    except Exception: pass
                out.append({"nom": f.__name__, "taille": W, "ok": ok, "quoi": f.__doc__.strip().splitlines()[0], "msg": msg})
                print(("OK   " if ok else "ÉCHEC"), W, f.__name__, msg)
    return out

def artefacts():
    sys.path.insert(0, str(ICI / "tools" / "parcours"))
    import artefacts as A
    return A.lancer()

if __name__ == "__main__":
    s = securite(); print("sécurité", s)
    pr = parcours() + artefacts()
    SORTIE.write_text(json.dumps({"date": datetime.now(timezone.utc).isoformat(timespec="seconds"), "securite": s, "parcours": pr}, ensure_ascii=False, indent=1), encoding="utf-8")
    ko = sum(1 for x in pr if not x["ok"]) + (0 if s and s["ok"] == s["total"] else 1)
    print(f"\n{len(pr) - sum(1 for x in pr if not x['ok'])} / {len(pr)} parcours · sécurité {s['ok'] if s else '?'} / {s['total'] if s else '?'}")
    sys.exit(1 if ko else 0)
