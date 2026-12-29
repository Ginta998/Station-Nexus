# L'atelier de l'affiche, étape par étape : modèle (trois groupes), style et couleurs, texte ou logo, mouvement, valider ; et détourer à la main.
from base import *
import os,base64
W=int(os.environ.get('W','386')); H=int(os.environ.get('H','858' if W<700 else '900')); IMG=os.environ.get('IMG','/tmp/astro.png'); TH=os.environ.get('TH')
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=W<900,W=(W,H)); A.on('dialog',lambda d:d.accept())
  if TH: A.goto(U+'/'); A.wait_for_timeout(1500); A.evaluate("t=>localStorage.setItem('sx_theme',t)",TH)
  A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; f=api('brichel','','GET',f'/creations/{c}?media=1'); api('brichel','','PUT',f'/creations/{c}',{**f,'title':'United Sanctum Force','kanji':'警','tagline':"Rejoignez les brigades de l'USF !",'rating':'12','poster':'data:image/png;base64,'+base64.b64encode(open(IMG,'rb').read()).decode()})
  vue=lambda n:A.screenshot(path=f'/tmp/n/et{W}_{n}.png'); I=lambda i:A.locator(f'[data-testid={i}]'); noms=lambda:A.locator('.afx .fil button').evaluate_all("L=>L.map(e=>e.getAttribute('aria-label'))"); par=lambda k:A.wait_for_function("k=>document.querySelector('.afx .pas [aria-current]')?.dataset.k===k",arg=k)
  dedans=lambda:A.evaluate("()=>[...document.querySelectorAll('.afx header *,.afx .pas *,.afx .groupes *,.afx .source *,.afx .bas *,.afx .bloc .deux *,.afx .bloc .mots *,.afx .dcp-o *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1||(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2))}).map(e=>e.textContent.slice(0,30))")
  def net(n): d=dedans(); ok('rien ne dépasse, '+n+(' '+str(d[:4]) if d else ''),not d)
  A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c}))",c); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(2500); I('fiche-composer').click(); par('image'); A.wait_for_timeout(1800); vue('1'); net('image'); entier_=lambda:A.wait_for_selector('.afx .fil button'); I('affiche-suite').click(); par('modele'); entier_(); A.wait_for_timeout(14000); vue('2'); net('modèle'); E1=noms(); print(len(E1)); ok('les 36 modèles, image entière',len(E1)==36)
  I('etape-image').click(); par('image'); A.wait_for_timeout(1500); I('groupe-detoure').click(); A.wait_for_selector('[data-testid=decoupe-ok]',timeout=60000); A.wait_for_timeout(800); vue('3'); net('détourer')
  r=A.locator('.dcp-s').bounding_box(); k=min(r['width'],r['height']); X=r['x']+r['width']/2; Y=r['y']+r['height']/2; px=lambda a,b_:(X+(a-.5)*k,Y+(b_-.5)*k)
  def trait(L): A.mouse.move(*px(*L[0])); A.mouse.down(); [A.mouse.move(*px(*p),steps=6) for p in L[1:]]; A.mouse.up(); A.wait_for_timeout(1300)
  I('decoupe-garder').click(); trait([(.62,.9),(.7,.75),(.85,.75),(.9,.9)]); I('decoupe-enlever').click(); trait([(.62,.32),(.68,.45),(.73,.3)]); vue('5'); ok('on peut revenir en arrière',I('decoupe-annuler').is_enabled())
  I('decoupe-ok').click(); par('image'); A.wait_for_timeout(2000); vue('6'); ok('image détourée',I('groupe-detoure').get_attribute('aria-pressed')=='true'); net('image détourée'); I('affiche-suite').click(); par('modele'); entier_(); A.wait_for_timeout(14000); vue('4'); ok('les mêmes 36, image détourée',noms()==E1)
  A.locator('.afx .fil button[aria-label="Le contraste"]').click(); A.wait_for_timeout(1500)
  I('affiche-prendre').click(); par('style'); A.wait_for_timeout(5000); vue('7'); net('style'); ok('les couleurs sont là',I('couleur-fond').count()+I('couleur-vif').count()>=1); I('style-3').click(); A.wait_for_timeout(2500); ok('l’ambiance choisie',I('style-3').get_attribute('aria-pressed')=='true')
  if I('couleur-fond').count(): I('couleur-fond').locator('button').nth(5).click(); A.wait_for_timeout(1200)
  vue('8'); I('affiche-suite').click(); par('texte'); A.wait_for_timeout(1800); vue('9'); net('texte'); A.locator('.afx [data-k=sous]').fill('Une série de Brichel'); I('affiche-plus').click(); A.wait_for_timeout(1500); ok('générique',A.locator('.afx [data-k=credits]').count()==1)
  I('affiche-suite').click(); par('mouvement'); A.wait_for_timeout(1800); vue('10'); net('mouvement'); T=A.locator('.afx .mots button').all_inner_texts(); print(len(T),T); ok('neuf mouvements, sept effets, onze airs',len(T)==27)
  A.locator('.afx .mots [data-v=balance]').click(); A.locator('.afx .mots [data-v=flamme]').click(); A.wait_for_timeout(1500); vue('11'); I('fixe-1').click(); A.wait_for_timeout(900); vue('12'); I('fixe-0').click(); A.wait_for_timeout(900)
  I('affiche-suite').click(); par('fini'); A.wait_for_timeout(3000); vue('13'); net('valider'); I('etape-texte').click(); par('texte'); A.wait_for_timeout(900); ok('ce qu’on a écrit reste',A.locator('.afx [data-k=sous]').input_value()=='Une série de Brichel'); I('affiche-retour').click(); par('style'); I('etape-fini').click(); par('fini'); A.wait_for_timeout(1500); I('affiche-garder').click()
  for _ in range(90):
    A.wait_for_timeout(1000)
    if not I('affiche-studio').count(): break
  s=api('brichel','','GET',f'/creations/{c}/affiche'); R=s['reglages']; print({k:v for k,v in R.items() if k!='_o'},len(s['sources'])); ok('gardée : découpe, mouvement, effet',isinstance(R.get('coupe'),int) and R['coupe']<len(s['sources']) and R.get('mv')=='balance' and R.get('tv')=='flamme')
  A.wait_for_timeout(2500); I('fiche-composer').click(); par('fini'); A.wait_for_timeout(4000); vue('14'); I('etape-image').click(); par('image'); A.wait_for_timeout(2000); ok('rouverte sur sa découpe',I('groupe-detoure').get_attribute('aria-pressed')=='true'); I('groupe-entier').click(); A.wait_for_timeout(2500); ok('et l’image entière revient',I('groupe-entier').get_attribute('aria-pressed')=='true'); I('groupe-sans').click(); A.wait_for_timeout(2000); I('affiche-suite').click(); par('modele'); entier_(); ok('sans image : ceux du titre seul',len(noms())==13); print('JS',ERR[:4]); b.close()
