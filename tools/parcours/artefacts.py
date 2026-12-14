#!/usr/bin/env python3
"""
Les parcours des artefacts : pour huit artefacts du Nexus Shop, un robot fait le geste principal comme un artiste,
recharge, et vérifie que c'est gardé (et visible là où il doit l'être). Téléphone (390) et ordinateur (1280).
L'artefact est ouvert comme dans la Station (mode atelier), ses données gardées par une boîte locale (tools/test_artefacts.py).
    python3 tools/parcours/artefacts.py              (tous)
    python3 tools/parcours/artefacts.py stand 390    (un seul, une largeur)
"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import test_artefacts as T  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

REP = "Repère 42"
OUT = "/tmp/parcours"; os.makedirs(OUT, exist_ok=True)


class A:
    def __init__(self, b, base, mod, W):
        self.mod, self.W, self.err = mod, W, []
        self.pg = b.new_page(viewport={"width": W, "height": 844 if W < 600 else 860})
        self.pg.on("pageerror", lambda e: self.err.append(str(e)[:200]))
        self.url = f"{base}/__hote?m={mod}"
        self.pg.goto(self.url); self.pg.wait_for_timeout(2500)

    @property
    def f(self): return self.pg.frames[1]
    def clic(self, texte, n=0):
        self.f.locator("button", has_text=texte).nth(n).click(); self.f.wait_for_timeout(700)
    def boite(self, mod=None):
        # la boîte de la Station (tout ce que l'artefact a gardé) ; le pont relève l'état toutes les 1,5 s
        self.f.wait_for_timeout(2600)
        return self.pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('nxt:')).map(k=>localStorage.getItem(k)).join('|')")
    def recharger(self):
        self.f.wait_for_timeout(2600); self.pg.reload(); self.pg.wait_for_timeout(2800)
    def texte(self):
        return self.f.evaluate("document.body.innerText")
    def capture(self, nom): self.pg.screenshot(path=f"{OUT}/art_{nom}_{self.W}.png")


def remplir(a, sel, val):
    el = a.f.locator(sel + ":visible").first; el.fill(val); el.dispatch_event("input"); el.dispatch_event("change"); a.f.wait_for_timeout(500)


# ---------------- les huit ----------------
def commandes(a):
    """Commandes et services : changer le prix d'un article ; il est gardé et le public le voit."""
    a.clic("Ta boutique"); remplir(a, "input[type=number]", "12"); a.f.wait_for_timeout(900)
    a.recharger(); a.clic("Ta boutique")
    assert a.f.locator("input[type=number]").first.input_value() == "12", "le prix n'est pas gardé"
    a.clic("Ce que voit le public"); assert "12" in a.texte(), "le public ne voit pas le nouveau prix"


def comptes(a):
    """Comptes : préparer ses comptes avec Mina (le profil) ; le profil est gardé et l'accueil ne le redemande plus."""
    a.clic("Préparer mes comptes"); a.clic("Je vends ou je facture")
    for _ in range(5):
        fin = a.f.locator(".ob button", has_text="C'est parti")
        if fin.count(): fin.first.click(); break
        a.f.locator(".ob button", has_text="Suivant").first.click(); a.f.wait_for_timeout(500)
    assert '"fait":true' in a.boite(), "le profil n'est pas gardé"
    a.recharger(); assert '"fait":true' in a.boite(), "le profil est perdu au rechargement"


def galerie(a):
    """Galerie : renommer une œuvre côté artiste ; le visiteur voit le nouveau nom après rechargement."""
    a.clic("L'artiste"); remplir(a, "input:not([type]), input[type=text]", REP); a.f.wait_for_timeout(900)
    a.recharger(); a.clic("Le visiteur")
    assert REP in a.texte(), "le visiteur ne voit pas le nouveau nom"


def kit(a):
    """Kit de promotion : une image avec le titre de l'œuvre ; le réglage est gardé."""
    a.clic("Une image"); remplir(a, "input[placeholder='Ton œuvre']", REP); a.f.wait_for_timeout(900)
    assert REP in a.boite(), "le titre n'est pas gardé"
    a.recharger(); assert REP in a.boite(), "le titre est perdu au rechargement"


def podcasts(a):
    """Podcasts : publier un épisode ; il est dans la liste après rechargement."""
    a.f.evaluate("document.querySelector('#pub').open = true"); a.f.wait_for_timeout(300)
    remplir(a, "#u-t", "Épisode 4 · " + REP); a.f.locator("#u-go").click(); a.f.wait_for_timeout(900)
    a.recharger(); assert REP in a.texte(), "l'épisode publié n'est pas dans la liste"


def sorties(a):
    """Sorties : programmer une sortie ; elle est dans « À venir » après rechargement."""
    a.clic("Programmer"); remplir(a, "input[placeholder^='Chapitre 13']", REP)
    import re as _re
    a.f.locator("button:visible", has_text=_re.compile(r"^\s*Programmer\s*$")).last.click(); a.f.wait_for_timeout(900)
    a.recharger(); a.clic("À venir"); assert REP in a.texte(), "la sortie programmée n'est pas gardée"


def presse(a):
    """Dossier de presse : créer une présentation (page blanche) et l'enregistrer ; elle est dans la bibliothèque après rechargement."""
    n0 = a.boite().count('\\"id\\":\\"p')
    a.clic("+ Nouvelle"); a.clic("Une page blanche"); a.clic("Fichier")
    import re as _re
    a.f.locator("button:visible", has_text=_re.compile(r"^\s*Enregistrer\s*$")).first.click(); a.f.wait_for_timeout(1200)
    a.recharger(); n1 = a.boite().count('\\"id\\":\\"p')
    assert n1 > n0, f"la nouvelle présentation n'est pas gardée ({n0} → {n1})"


def stand(a):
    """Stand : encaisser une vente ; elle est comptée après rechargement."""
    a.clic("La caisse"); a.clic("+ Ajouter"); a.f.wait_for_timeout(400)
    a.f.locator("button", has_text="Encaisser").first.click(); a.f.wait_for_timeout(900)
    b1 = a.boite(); assert b1, "la vente n'est pas gardée"
    a.recharger(); assert a.boite() == b1, "la vente est perdue au rechargement"


PARCOURS = [commandes, comptes, galerie, kit, podcasts, sorties, presse, stand]


def lancer(noms=None, tailles=(390, 1280), dire=print):
    s = T.serveur(); base = f"http://127.0.0.1:{s.server_address[1]}"; out = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for W in tailles:
            for f in PARCOURS:
                if noms and f.__name__ not in noms: continue
                a = None; ok, msg = True, ""
                try:
                    a = A(b, base, f.__name__, W); f(a); a.capture(f.__name__)
                    if a.err: raise AssertionError("erreur dans la page : " + a.err[0])
                except Exception as e:
                    ok, msg = False, (str(e).splitlines() or [type(e).__name__])[0][:200]
                    try: a and a.capture(f.__name__ + "_echec")
                    except Exception: pass
                finally:
                    try: a and a.pg.close()
                    except Exception: pass
                out.append({"nom": "artefact_" + f.__name__, "taille": W, "ok": ok, "quoi": f.__doc__.strip().splitlines()[0], "msg": msg})
                dire(f"{'OK   ' if ok else 'ÉCHEC'} {W:>4}  {f.__name__:<10} {msg or f.__doc__.strip().splitlines()[0][:70]}")
        b.close()
    s.shutdown(); return out


if __name__ == "__main__":
    noms = [x for x in sys.argv[1:] if not x.isdigit()]; tailles = [int(x) for x in sys.argv[1:] if x.isdigit()] or [390, 1280]
    r = lancer(noms or None, tailles); ko = sum(not x["ok"] for x in r)
    print(f"\n {len(r) - ko} / {len(r)}"); sys.exit(1 if ko else 0)
