#!/usr/bin/env python3
"""Les boutons muets : un robot touche chaque bouton visible de chaque page de l'APERÇU et relève ceux après lesquels
rien ne bouge (ni l'écran, ni l'adresse, ni un son, ni un message). Usage : muets.py [largeur] [page…]
Les pages : accueil, reglages, soutien, contact, membres, journal, apropos, planning, atelier, applis, et a:<appli>."""
import os, sys, time
from playwright.sync_api import sync_playwright
BASE = os.environ.get("NX_APERCU", "http://localhost:8770/index.html")
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
ROUTES = {"accueil": "/", "oeuvre": "/oeuvre/cr1", "soutien": "/soutien", "contact": "/contact", "membres": "/membres", "journal": "/journal", "apropos": "/a-propos", "planning": "/planning", "reglages": "/parametres", "etagere": "/etagere", "salon": "/salon", "travailler": "/travailler"}
APPLIS = [f"a:{k}" for k in ("manuscrit", "carnet", "maquettes", "commandes", "candidatures", "sorties", "stand", "comptes", "simulateur", "kit", "presse", "livret", "podcasts", "affiche", "alexandrie", "radio", "cinema", "inbox", "focus")]
PAGES = sys.argv[2:] or list(ROUTES) + ["atelier", "applis"] + APPLIS
INI = """try{localStorage.setItem('nx-os-astuces','1');localStorage.setItem('sx_tour_done','1');sessionStorage.setItem('nx-eq-hello','1');localStorage.setItem('sx_eq_auto','off')}catch(e){}
addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='[data-testid=alerte-rouge],.sg-voile,.cp-pass{display:none!important}';document.head.append(s)});
window.__bruit=0;(()=>{const p=window.AudioContext&&AudioContext.prototype;if(p){const f=p.createBufferSource;p.createBufferSource=function(){window.__bruit++;return f.call(this)}}
const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__bruit++;return pl.call(this)};const cl=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){window.__bruit++;return cl.call(this)}})();"""
OBS = """()=>{if(window.__obs)return;const nom=(n)=>{let e=n.nodeType===1?n:n.parentElement,r=[];for(let i=0;e&&i<4;i++,e=e.parentElement)r.push(e.tagName+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).split(' ')[0]);return r.join('<')};
window.__m=[];window.__obs=new MutationObserver(L=>{L.forEach(x=>window.__m.push(nom(x.target)+'|'+x.type+(x.attributeName||'')))});window.__obs.observe(document,{subtree:true,childList:true,attributes:true,characterData:true})}"""
LISTE = """()=>{const v=[];document.querySelectorAll('button,[role=button],summary,a[href]').forEach((e)=>{const r=e.getBoundingClientRect();if(r.width<8||r.height<8||e.disabled||e.getAttribute('aria-disabled')==='true')return;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0||s.pointerEvents==='none')return;
if(e.tagName==='A'&&/^(https?:|mailto:|tel:)/.test(e.getAttribute('href')||''))return;const n=(e.dataset.testid||'')+'|'+(e.getAttribute('aria-label')||e.innerText||e.title||'').trim().replace(/\\s+/g,' ').slice(0,46)+'|'+String(e.className.baseVal??e.className).split(' ').slice(0,2).join('.');v.push(n)});return v}"""
TOUCHE = """(k)=>{const L=[...document.querySelectorAll('button,[role=button],summary,a[href]')].filter(e=>{const n=(e.dataset.testid||'')+'|'+(e.getAttribute('aria-label')||e.innerText||e.title||'').trim().replace(/\\s+/g,' ').slice(0,46)+'|'+String(e.className.baseVal??e.className).split(' ').slice(0,2).join('.');const r=e.getBoundingClientRect();return n===k&&r.width>=8});const e=L[0];if(!e)return null;e.scrollIntoView({block:'center',inline:'center'});return true}"""
LIBRE = """(k)=>{const e=[...document.querySelectorAll('button,[role=button],summary,a[href]')].find(e=>{const n=(e.dataset.testid||'')+'|'+(e.getAttribute('aria-label')||e.innerText||e.title||'').trim().replace(/\\s+/g,' ').slice(0,46)+'|'+String(e.className.baseVal??e.className).split(' ').slice(0,2).join('.');return n===k&&e.getBoundingClientRect().width>=8});if(!e)return false;const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(e.contains(h)||h.contains(e))}"""
def ouvrir(b, p):
    c = b.new_context(viewport={"width": W, "height": 844 if W < 600 else 860}, has_touch=W < 600, is_mobile=W < 600); c.add_init_script(INI); g = c.new_page()
    g.on("pageerror", lambda e: print("   ERREUR", p, str(e)[:200], flush=True)); g.on("dialog", lambda d: d.dismiss())
    if p in ROUTES:
        g.add_init_script(f"window.__NX_START='{ROUTES[p]}'"); g.goto(BASE); g.wait_for_timeout(5000)
    else:
        g.goto(BASE + "#atelier"); g.wait_for_selector("[data-testid=nxos-dock]", timeout=90000); g.wait_for_timeout(5500)
        if p == "applis": g.evaluate("()=>document.querySelector('[data-testid=nxos-dock-applis],[data-testid=nxos-applis]')?.click()"); g.wait_for_timeout(2500)
        if p.startswith("a:"): g.evaluate("(k)=>window.dispatchEvent(new CustomEvent('nx-ouvrir-appli',{detail:k}))", p[2:]); g.wait_for_timeout(500); g.evaluate("(k)=>window.__nxos?.ouvrirApp(k)", p[2:]); g.wait_for_timeout(3500)
    g.evaluate(OBS); return c, g
with sync_playwright() as pw:
    b = pw.chromium.launch(); total = 0; morts = []
    for p in PAGES:
        try: c, g = ouvrir(b, p)
        except Exception as e: print("--", p, "ne s'ouvre pas", str(e)[:120], flush=True); continue
        K = list(dict.fromkeys(g.evaluate(LISTE))); base = set(K); d0 = len(morts); t0 = time.time()
        for k in K:
            if any(x in k.lower() for x in ("déconnex", "supprimer tout")): continue
            try:
                if g.evaluate(TOUCHE, k) is None or len(base & set(g.evaluate(LISTE))) < 0.6 * len(base) or not g.evaluate(LIBRE, k):
                    c.close(); c, g = ouvrir(b, p)
                    if g.evaluate(TOUCHE, k) is None: continue
                    g.wait_for_timeout(200)
                    if not g.evaluate(LIBRE, k): continue  # caché sous une page plein écran : personne ne peut le toucher
                g.wait_for_timeout(250); g.evaluate("()=>{window.__m=[]}"); g.wait_for_timeout(700)
                av = g.evaluate("()=>[[...new Set(window.__m)],location.href+history.length,window.__bruit,[...document.querySelectorAll('*')].reduce((a,e)=>a+(e.scrollTop||0)+(e.scrollLeft||0),0)|0]")
                g.evaluate("()=>{window.__m=[]}")
                h = g.evaluate_handle("""(k)=>[...document.querySelectorAll('button,[role=button],summary,a[href]')].find(e=>{const n=(e.dataset.testid||'')+'|'+(e.getAttribute('aria-label')||e.innerText||e.title||'').trim().replace(/\\s+/g,' ').slice(0,46)+'|'+String(e.className.baseVal??e.className).split(' ').slice(0,2).join('.');return n===k&&e.getBoundingClientRect().width>=8})""", k).as_element()
                if not h: continue
                total += 1
                try: h.click(timeout=1500)
                except Exception as e:
                    m = str(e); 
                    if "intercepts" in m and not g.__dict__.get("_neuf"):
                        c.close(); c, g = ouvrir(b, p); g.__dict__["_neuf"] = 1; g.evaluate(TOUCHE, k); g.wait_for_timeout(300)
                        h = g.evaluate_handle("""(k)=>[...document.querySelectorAll('button,[role=button],summary,a[href]')].find(e=>{const n=(e.dataset.testid||'')+'|'+(e.getAttribute('aria-label')||e.innerText||e.title||'').trim().replace(/\\s+/g,' ').slice(0,46)+'|'+String(e.className.baseVal??e.className).split(' ').slice(0,2).join('.');return n===k&&e.getBoundingClientRect().width>=8})""", k).as_element()
                        try: h and h.click(timeout=2500); m = ""
                        except Exception as e2: m = str(e2)
                    if "intercepts" in m: morts.append((p, k, "COUVERT par " + m.split("intercepts")[0].split("\n")[-1].strip()[:150])); print("  couvert", morts[-1], flush=True)
                    continue
                g.wait_for_timeout(800)
                ap = g.evaluate("()=>[[...new Set(window.__m)],location.href+history.length,window.__bruit,[...document.querySelectorAll('*')].reduce((a,e)=>a+(e.scrollTop||0)+(e.scrollLeft||0),0)|0,(document.activeElement||{}).tagName]")
                neuf = [x for x in ap[0] if x not in av[0]]
                if not neuf and ap[1:4] == av[1:4] and ap[4] not in ("INPUT", "TEXTAREA"): morts.append((p, k, "")); print("  MUET", p, k, flush=True)
                g.keyboard.press("Escape"); g.wait_for_timeout(120)
            except Exception as e: print("  ?", k, str(e)[:100], flush=True); c.close(); c, g = ouvrir(b, p)
        print(f"-- {p} : {len(K)} boutons, {len(morts) - d0} muets, {time.time() - t0:.0f} s", flush=True); c.close()
    print(f"TOTAL {total} touchés, {len(morts)} à voir"); b.close()
