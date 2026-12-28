# Les six tuiles de la page d'une œuvre : leur ordre, et ce que chacune ouvre. Partager : le même menu que sur l'œuvre ; un brouillon ne se partage pas.
from base import *
import os
W=int(os.environ.get('W','386')); H=858 if W<700 else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=W<900,W=(W,H)); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; A.on('dialog',lambda d:d.accept())
  f=api('brichel','','GET',f'/creations/{c}?media=1'); import base64; api('brichel','','PUT',f'/creations/{c}',{**f,'title':'S.A.M : Service Après Mort','rating':'12','poster':'data:image/png;base64,'+base64.b64encode(open('/tmp/aff.png','rb').read()).decode()})
  A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c}))",c); A.wait_for_selector('[data-testid=fiche-affiche]'); A.wait_for_timeout(2500)
  L=A.locator('.of-t>b').all_inner_texts(); print(L); ok('l’ordre',[x.lower() for x in L]==["le contenu","l'affiche","l'objet","la vitrine","la sortie","partager"])
  A.evaluate("()=>document.querySelector('.of-tuiles').scrollIntoView()"); A.wait_for_timeout(700); vue=lambda n:A.screenshot(path=f'/tmp/n/six{W}_{n}.png'); vue('1')
  ok('rien ne dépasse',A.evaluate("()=>[...document.querySelectorAll('.of-t b,.of-t small,.of-t em,.of-n')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').length")==0)
  A.locator('[data-testid=fiche-tuile-affiche]').click(); A.wait_for_selector('[data-testid=affiche-studio]'); ok('L’affiche ouvre l’éditeur',True); A.wait_for_timeout(2500); A.locator('[data-testid=affiche-studio] button[aria-label*="ermer"],[data-testid=affiche-studio] button[aria-label*="etour"]').first.click(); A.wait_for_timeout(1200)
  A.locator('[data-testid=fiche-partager]').click(); A.wait_for_selector('[data-testid=share-card]'); A.wait_for_timeout(3000); vue('2'); ok('Partager : par-dessus la page',A.evaluate("()=>!!document.elementFromPoint(innerWidth/2,innerHeight/2).closest('.sc-wrap')")); ok('le bon lien',c in A.locator('[data-testid=share-link-top]').inner_text())
  A.go_back(); A.wait_for_timeout(900); ok('le geste retour ferme le menu, pas la page',A.locator('[data-testid=share-card]').count()==0 and A.locator('[data-testid=oeuvre-fiche]').count()==1)
  A.locator('[data-testid=fiche-sortie]').click(); A.wait_for_timeout(2500); vue('3'); D=A.locator('.rl-dock button').all_inner_texts() if A.locator('.rl-dock').count() else []; print('barre du bas',D); print(ERR)
  ok('les formats tiennent dans leur tuile',A.evaluate("()=>{const t=document.querySelector('[data-testid=fiche-partager]').getBoundingClientRect();return [...document.querySelectorAll('.of-vp')].every(e=>{const r=e.getBoundingClientRect();return r.left>=t.left+4&&r.right<=t.right-4&&r.top>=t.top})}"))
  A.goto(U+'/'); f=api('brichel','','GET',f'/creations/{c}?media=1'); api('brichel','','PUT',f'/creations/{c}',{**f,'brouillon':True,'coming_soon':False}); print('brouillon',api('brichel','','GET',f'/creations/{c}').get('brouillon'))
  A.evaluate("()=>['nx-fiche','nx-fiche-reprise'].forEach(k=>sessionStorage.removeItem(k))"); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000); A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c}))",c); A.wait_for_timeout(3500); vue('4'); print('fiche',A.locator('[data-testid=oeuvre-fiche]').count(),A.url); A.locator('[data-testid=fiche-partager]').click(timeout=5000); A.wait_for_timeout(1000); ok('un brouillon ne se partage pas',A.locator('[data-testid=share-card]').count()==0); print(A.locator('[data-sonner-toast]').all_inner_texts())
  A.locator('[data-testid=fiche-sortie]').click(); A.wait_for_timeout(2000); vue('5'); ok('La sortie dit Brouillon',A.get_by_text('Brouillon · ').count()>0 or 'BROUILLON' in A.locator('.rl').first.inner_text().upper())
