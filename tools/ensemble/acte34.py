# L'argent vrai : trois soutiens à 10 € font 30 €, les paiements d'essai ne comptent pas, le Simulateur est partout dans C.S.C.
from base import *
import os,re,urllib.request
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
import urllib.request
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=lambda r: urllib.request.urlopen('http://127.0.0.1:8790/_argent?reel=%d'%r).read()
  g(0); c=api('brichel','','GET','/admin/chiffres'); ok(f"clé d'essai : tout se voit, et c'est dit ({c['total']})",c['essai'] and round(c['total'],2)==289.97)
  g(1); c=api('brichel','','GET','/admin/chiffres'); print('    ',c['ce_mois'],c['essais'],c['soutiens'])
  ok('30 € ce mois-ci, pas 259,97',c['ce_mois']==30 and c['total']==30); ok('les essais sont dits à part',c['essais']=={'n':3,'total':259.97}); ok('trois soutiens, 30 € par mois ; l’accès offert ne compte pas',c['soutiens']['total']==30 and len(c['soutiens']['liste'])==3)
  f=api('brichel','','GET','/admin/finances'); ok(f"la tour aussi ({f['total']})",f['total']==3000)
  A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.goto(U+'/atelier'); T=lambda t:(A.locator(f'[data-testid={t}]').first.scroll_into_view_if_needed(),A.locator(f'[data-testid={t}]').first.click(),A.wait_for_timeout(1300))
  shot=lambda n:A.screenshot(path=f'/tmp/n/{W}_ar{n}.png'); large=lambda:A.evaluate("()=>[...document.querySelectorAll('.nxo-geste *')].filter(e=>e.offsetWidth&&!e.closest('.crt-lum')&&(e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='hidden'&&!e.querySelector('*'))).length")
  A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(7000); A.evaluate("()=>window.__nxos.ouvrirApp('@comptes')"); A.wait_for_selector('.mc-portes'); A.wait_for_timeout(1500); shot(1); ok('cinq portes, rien ne dépasse',A.locator('.mc-portes .gs-p').count()==5 and large()==0)
  T('mc-simuler'); ok('la porte mène au Simulateur',A.locator('[data-testid=es-reste]').count()==1); shot(2); T('geste-retour'); ok('retour à la page',A.locator('.mc-portes').count()==1)
  for k in ('soutien','commandes','services','chiffres'):
    T('mc-'+k); A.wait_for_timeout(1200); shot('_'+k); ok(f'{k} : le Simulateur est là, rien ne dépasse',A.locator('[data-testid=mc-simuler]').count()==1 and large()==0)
    if k=='chiffres': t=A.inner_text('[data-testid=chiffres]'); ok('à l’écran : 30 €, les noms, les essais à part','30 €' in t and '259,97' in t and 'Ada Okonkwo' in t and 'pas comptés' in t); A.locator('[data-testid=chiffres]').evaluate("e=>e.closest('.nxo-geste').scrollTo(0,e.scrollHeight)"); A.wait_for_timeout(400); shot('_chiffres2')
    T('mc-simuler'); 
    if k=='soutien': ok('le soutien vient en premier',(A.locator('.es-l input').first.get_attribute('data-testid') or '').startswith('es-f-'))
    T('geste-retour'); ok(f'   et retour à {k}',A.locator('[data-testid=mc-simuler]').count()==1); T('geste-retour')
  print('erreurs JS',ERR if 'ERR' in globals() else '')
