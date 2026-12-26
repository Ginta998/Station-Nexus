from neu import *
import os
M=set(json.load(open('/tmp/morts.json'))); VU={}
JSC="()=>[...new Set([...document.querySelectorAll('[class]')].flatMap(e=>[...e.classList]))]"
def note(g,ou):
    for c in g.evaluate(JSC):
        if c in M and c not in VU: VU[c]=ou; print('MORTE VUE',c,ou,flush=True)
R=["/","/parametres","/membres","/journal","/journal/nouveau","/bibliotheque","/planning","/soutien","/a-propos","/tour","/services","/contact","/voyage","/marketplace","/shop","/salon"]
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); n=0
  for qui,st in (('brichel',''),('ada','ada-okonkwo')):
    c=api(qui,st or None,'POST','/creations',{"title":"Marée haute","category":"livres","launch_type":"chapters","chapters":[{"title":"Un","content":"<p>La mer monte.</p>","rich":True}]})
    for W in ((int(os.environ.get('LG','390')),) if qui=='brichel' else ()):
      A=humain(b,qui,qui,W,900,W<900); B=U+('/'+st if st else '')
      for r in R+['/oeuvre/'+str(c.get('id'))]:
        try: A.goto(B+r); A.wait_for_timeout(2600); note(A,r); A.screenshot(path=f'/tmp/n/{TAILLE}_{n:03d}.jpg',type='jpeg',quality=50); n+=1
        except Exception as e: print(r,str(e)[:80])
      # chaque onglet des paramètres et de la tour
      for r in ('/parametres','/tour'):
        A.goto(B+r); A.wait_for_timeout(2500)
        for k in range(min(40,A.locator('nav button, [role=tab]').count())):
          try: A.evaluate("k=>document.querySelectorAll('nav button, [role=tab]')[k].click()",k); A.wait_for_timeout(500); note(A,r+str(k))
          except Exception: pass
      A.goto(B+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000); note(A,'bureau')
      T(A,'nxos-dock-tout'); A.wait_for_timeout(1200); note(A,'applis'); N=A.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&e.closest('[class*=lan],[class*=ray],[class*=app]')).length"); print('applis',N)
      L=A.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&e.closest('[class*=lan],[class*=ray],[class*=app]')).map(e=>e.innerText.trim()).filter(Boolean)"); print(L[:60])
      for t in dict.fromkeys(L):
        try:
          A.goto(B+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]'); A.wait_for_timeout(900); T(A,'nxos-dock-tout'); A.wait_for_timeout(500)
          A.evaluate("t=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&e.innerText.trim()===t).pop()?.click()",t); A.wait_for_timeout(1800); note(A,'appli '+t); A.screenshot(path=f'/tmp/n/{TAILLE}_{n:03d}.jpg',type='jpeg',quality=50); n+=1
        except Exception as e: print(t,str(e)[:80])
  json.dump(VU,open('/tmp/vu.json','w')); print('vues',n,'classes retirées mais présentes :',VU); b.close()
