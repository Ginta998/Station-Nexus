#!/usr/bin/env python3
"""Au doigt : chaque porte du dock, puis chaque porte de chaque page (un vrai toucher ; refusé si quelque chose est posé dessus),
puis chaque appli. À chaque écran : le contrôle « couvert.js » et une capture /tmp/doi_*.png. Usage : doigt.py [largeur] [dock|applis]"""
import os, sys
from playwright.sync_api import sync_playwright
BASE = os.environ.get("NX_APERCU", "http://localhost:8770/index.html"); W = int(sys.argv[1]) if len(sys.argv) > 1 else 390; QUOI = sys.argv[2] if len(sys.argv) > 2 else "dock"
ICI = os.path.dirname(os.path.abspath(__file__)); V = open(f"{ICI}/couvert.js").read(); V = V[V.index("() =>"):]; n = 0; vu = 0
with sync_playwright() as p:
    b = p.chromium.launch(); tel = W < 700; quand = [""]; c = g = None
    def charge():  # une personne qui arrive : un navigateur neuf
        global c, g
        if c: c.close()
        c = b.new_context(viewport={"width": W, "height": 844 if tel else 900}, is_mobile=tel, has_touch=tel); c.add_init_script("try{localStorage.setItem('nx-os-astuces','1');localStorage.setItem('sx_tour_done','1');sessionStorage.setItem('nx-eq-hello','1')}catch(e){}"); g = c.new_page()
        g.on("pageerror", lambda e: print("  ERREUR", quand[0], str(e)[:200], flush=True)); g.on("dialog", lambda d: d.dismiss())
        g.goto(BASE + "#atelier"); g.wait_for_selector("[data-testid=nxos-dock]", timeout=90000); g.wait_for_timeout(6500); g.evaluate("()=>document.querySelector('[data-testid=alerte-rouge]')?.remove()")
    def touche(l): (l.tap if tel else l.click)(timeout=3500)
    def voir(k):
        global n, vu
        g.wait_for_timeout(900); vu += 1; L = g.evaluate(V); g.screenshot(path=f"/tmp/doi_{W}_{k}.png")
        for x in L: print(f"  {k} : {x}", flush=True)
        n += len(L)
    charge()
    if QUOI == "dock":
        for G in sys.argv[3:] or ("creer", "publier", "promouvoir", "comptes", "voyage"):
            quand[0] = G; touche(g.locator(f"[data-testid=nxos-dock-geste-{G}]")); voir(G); P = g.evaluate("()=>[...document.querySelectorAll('.nxo-geste button[data-testid]')].map(e=>e.dataset.testid).filter(x=>x!=='geste-retour')"); P = list(dict.fromkeys(P))[:22]
            for t in P:
                quand[0] = f"{G}>{t}"
                try:
                    if not g.locator(f"[data-testid=nxos-geste-{G}]").count() or g.locator(".cp,[role=dialog],.nxo-plein,.nxo-fen").count(): charge(); touche(g.locator(f"[data-testid=nxos-dock-geste-{G}]")); g.wait_for_timeout(700)
                    a = g.evaluate("()=>document.body.innerText.length+document.body.innerHTML.length"); touche(g.locator(f"[data-testid='{t}']").first); voir(f"{G}-{t}")
                    if g.evaluate("()=>document.body.innerText.length+document.body.innerHTML.length") == a: print(f"  {quand[0]} : rien ne se passe"); n += 1
                    r = g.locator("[data-testid=geste-retour]")
                    if r.count() and r.first.is_visible() and "Retour" in r.first.inner_text(): touche(r.first); g.wait_for_timeout(500)
                    else: charge(); touche(g.locator(f"[data-testid=nxos-dock-geste-{G}]")); g.wait_for_timeout(700)
                except Exception as e: print(f"  {quand[0]} : {str(e).splitlines()[0][:110]}", next((l.strip()[:140] for l in str(e).splitlines() if 'intercepts' in l), ""), flush=True); n += 1; charge(); touche(g.locator(f"[data-testid=nxos-dock-geste-{G}]")); g.wait_for_timeout(700)
            charge()
    else:
        for k in g.evaluate("()=>window.__nxos.apps()"):
            if k in ("station",): continue
            quand[0] = k; g.evaluate("k=>window.__nxos.ouvrirApp(k)", k); g.wait_for_timeout(2600); voir("app-" + k.replace("@", "")); d = g.evaluate("()=>{const t=document.body.innerText.trim().length;return t}")
            if d < 30: print(f"  {k} : écran vide"); n += 1
            g.evaluate("()=>window.__nxos.toutFermer()"); g.wait_for_timeout(300)
            if g.locator(".nxo-geste,.cp,[class*=fx3-],[data-testid=atelier-focus-close]").count(): charge()
    b.close()
print(f"{vu} écrans vus, {n} choses à corriger"); sys.exit(1 if n else 0)
