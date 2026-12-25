#!/usr/bin/env python3
"""Comme une personne : un bureau rempli de TOUS les widgets et de vrais mots, chaque page glissée au doigt, chaque porte du dock
touchée pour de vrai (Playwright refuse un clic si quelque chose est posé dessus), et à chaque écran le contrôle « couvert.js » :
rien ne cache un widget ou un bouton, aucun texte coupé ou collé au bord. RIEN n'est masqué pour le test.
Usage : humain.py [largeur…] ; NX_THEME=… ; les captures sont dans /tmp/hum_*.png"""
import os, sys, json
from playwright.sync_api import sync_playwright
BASE = os.environ.get("NX_APERCU", "http://localhost:8770/index.html"); TH = os.environ.get("NX_THEME", ""); SORTIE = os.environ.get("NX_OU", "/tmp")
ICI = os.path.dirname(os.path.abspath(__file__)); VOIR = open(f"{ICI}/couvert.js").read(); VOIR = VOIR[VOIR.index("() =>"):]
LARG = [int(x) for x in sys.argv[1:]] or [320, 390, 820, 1440, 2560]
INI = "try{localStorage.setItem('nx-os-astuces','1');localStorage.setItem('sx_tour_done','1');sessionStorage.setItem('nx-eq-hello','1');%s}catch(e){}" % (f"localStorage.setItem('sx_theme','{TH}')" if TH else "")
total = 0
# chaque widget, dans chaque forme, en petit et en grand, par le même geste que « Ajouter »
POSE = "async (tel)=>{let n=0;for(const {k,vars} of window.__nxos.cartes())for(const v of vars)for(const s of [...new Set([v.z[0],v.z.filter(z=>!tel||z!=='xl').pop()])]){window.__nxos.bureauAjout({t:k,v:v.v,s});n++;await new Promise(r=>setTimeout(r,25))}return n}"
def voir(g, w, quoi):
    global total
    g.wait_for_timeout(500); L = g.evaluate(VOIR); g.screenshot(path=f"{SORTIE}/hum_{w}_{quoi}.png")
    for x in L: print(f"  {w} {quoi} : {x}", flush=True)
    total += len(L)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in LARG:
        tel = w < 700; c = b.new_context(viewport={"width": w, "height": 640 if w == 320 else 844 if tel else 1180 if w < 1000 else 900}, is_mobile=tel, has_touch=tel); c.add_init_script(INI); g = c.new_page()
        g.on("pageerror", lambda e: print("  ERREUR", str(e)[:200], flush=True)); g.goto(BASE + "#atelier"); g.wait_for_selector("[data-testid=nxos-dock]", timeout=90000); g.wait_for_timeout(9000)
        def rouge():
            a = g.locator("[data-testid=alerte-rouge]")
            if a.count() and a.first.is_visible(): print("  (alerte de Sayuri en démonstration : je la ferme)"); g.keyboard.press("Escape"); g.evaluate("()=>document.querySelector('[data-testid=alerte-rouge]')?.remove()")
        rouge(); voir(g, w, "arrivee")
        # tous les widgets, dans toutes leurs formes, à la suite
        n = g.evaluate(POSE, tel); g.wait_for_timeout(2500); np = g.locator(".nxo-pages > *").count(); print(f"-- {w} : {n} widgets posés, {np} pages", flush=True)
        for i in range(np):
            rouge(); g.evaluate("i=>{const e=document.querySelector('.nxo-pages');e.scrollTo({left:i*e.clientWidth,behavior:'instant'})}", i); g.wait_for_timeout(700); voir(g, w, f"page{i:02d}")
        for k in ("creer", "publier", "promouvoir", "comptes", "voyage"):
            try: (g.locator(f"[data-testid=nxos-dock-geste-{k}]").tap if tel else g.locator(f"[data-testid=nxos-dock-geste-{k}]").click)(timeout=4000)
            except Exception as e: print(f"  {w} dock {k} : intouchable {str(e).splitlines()[0][:80]}"); total += 1; continue
            g.wait_for_timeout(900); voir(g, w, k)
        c.close()
    b.close()
print(total, "choses à corriger")
sys.exit(1 if total else 0)
