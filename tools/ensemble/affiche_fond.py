# L'affiche : son personnage et son fond, à soi ou de la Station. Vu, gardé, rouvert ; téléphone et PC.
from base import *
import os, io; from PIL import Image, ImageDraw
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
# mes images : un personnage sur fond uni, un paysage à moi (moitié rouge, moitié verte)
p=Image.new('RGB',(600,900),'#ffffff'); d=ImageDraw.Draw(p); d.ellipse((200,80,400,300),fill='#d08050'); d.rectangle((150,300,450,900),fill='#2040c0'); p.save('/tmp/perso.png')
f=Image.new('RGB',(1600,900),'#c02020'); ImageDraw.Draw(f).rectangle((800,0,1600,900),fill='#20a040'); f.save('/tmp/fond.png')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=TEL,W=(W,H)); A.on('pageerror',lambda e:print('ERREUR',str(e)[:200])); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']
  def ouvrir():
    A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c+':id'}))",c); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(1500); A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(4000)
  ouvrir()
  for _ in range(4):
    if A.locator('[data-testid=affiche-modifier]').count(): break
    A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(4500)
  A.locator('[data-testid=affiche-modifier]').click(); A.wait_for_timeout(1500); A.locator('.afx .onglets [data-k=image]').click(); A.wait_for_timeout(1500)
  vue=lambda n:A.screenshot(path=f'/tmp/n/{W}_{n}.png'); vue('f1')
  def toile():
    I=Image.open(io.BytesIO(A.locator('.afx .toile:visible canvas').first.screenshot())).convert('RGB'); return I
  # mon personnage, mon fond
  A.locator('[data-testid=affiche-perso]').click(); A.wait_for_selector('[data-testid=choisir-image]'); A.wait_for_timeout(700); ok('le sélecteur dit « Ton image »',A.locator('.chx h2').inner_text()=='Ton image'); A.locator('[data-testid=choisir-fichier]').set_input_files('/tmp/perso.png'); A.wait_for_timeout(2500); A.locator('.afx .bloc [data-testid=affiche-detouree]').click(); A.wait_for_timeout(1200)
  A.locator('[data-testid=affiche-fond]').click(); A.wait_for_selector('[data-testid=choisir-image]'); A.locator('[data-testid=choisir-fichier]').set_input_files('/tmp/fond.png'); A.wait_for_timeout(3000); vue('f2')
  ok('mon fond est coché',A.locator('.afx .decors [aria-label="Mon fond"][aria-pressed=true]').count()==1)
  ok('mon fond n’est pas dans les personnages',A.locator('.afx .images button[aria-pressed=true]').count()==1)
  def part(I):
    px=list(I.resize((60,90)).getdata()); return sum(r>90 and g<70 and b<70 for r,g,b in px),sum(g>80 and r<70 for r,g,b in px)
  A.locator('.afx [data-k=fondX]').evaluate("e=>{e.value=0;e.dispatchEvent(new Event('input'))}"); A.wait_for_timeout(1500); g=part(toile()); A.locator('.afx [data-k=fondX]').evaluate("e=>{e.value=1;e.dispatchEvent(new Event('input'))}"); A.wait_for_timeout(1500); r=part(toile()); print(g,r); ok('mon fond glisse de gauche à droite',g[0]>g[1] and r[1]>r[0])
  A.locator('.afx .decors [data-v=""]').click(); A.wait_for_timeout(900); ok('un fond retiré ne devient pas un personnage',A.locator('.afx .images button').count()==1 and A.locator('.afx .images button[aria-pressed=true]').count()==1)
  # de la Station
  A.locator('[data-testid=affiche-fond]').click(); A.locator('[data-testid=choisir-station]').click(); A.wait_for_timeout(1500); fam=A.locator('.chx-tab button').all_inner_texts(); print(fam); vue('f3')
  tot=0; vues=[]
  for i in range(len(fam)):
    A.locator('.chx-tab button').nth(i).click(); A.wait_for_timeout(250); 
    if A.locator('.chx-plus').count(): A.locator('.chx-plus').click()
    n=A.locator('.chx-g button').count(); tot+=n; vues+=A.locator('.chx-g button').evaluate_all("L=>L.map(e=>e.title)")
  print('fonds',tot); ok('rien d’écarté',not any('Windrise' in v or 'erisiers' in v for v in vues))
  A.locator('[data-testid=choisir-fam-ocean]').click(); A.wait_for_timeout(600); vue('f4'); A.locator('.chx-g button').first.click(); A.wait_for_timeout(1200); vue('f5'); A.locator('[data-testid=choisir-prendre]').click(); A.wait_for_timeout(2500); vue('f6')
  A.locator('[data-testid=affiche-fond]').click(); A.locator('[data-testid=choisir-station]').click(); A.locator('[data-testid=choisir-fam-peint]').click(); A.wait_for_timeout(500); A.locator('.chx-g button[title*="icinio"],.chx-g button').last.click(); A.wait_for_timeout(700); print(A.locator('.chx-vise p').all_inner_texts()); A.locator('[data-testid=choisir-prendre]').click(); A.wait_for_timeout(2500); vue('f7'); mot=A.locator('.afx .dit').inner_text(); print(mot); ok('l’auteur est nommé','ajouté au générique' in mot)
  ok('changer de fond remplace l’ancien',A.locator('.afx .images button').count()==1)
  A.locator('[data-testid=affiche-perso]').click(); A.locator('[data-testid=choisir-station]').click(); A.wait_for_timeout(800); vue('f8'); A.locator('[data-testid=choisir-fam-bestiaire]').click(); A.locator('.chx-g button').nth(1).click(); A.wait_for_timeout(1200); vue('f9'); A.locator('[data-testid=choisir-prendre]').click(); A.wait_for_timeout(3000); vue('f10')
  ok('rien ne dépasse',A.evaluate("()=>[...document.querySelectorAll('.afx .bloc *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).length")==0)
  A.locator('.afx .onglets [data-k=texte]').click(); A.wait_for_timeout(400); cr=A.locator('.afx [data-k=credits]').input_value(); print('générique :',cr); ok('le générique porte l’auteur','CC BY 4.0' in cr)
  A.locator('[data-testid=affiche-ok]').click(); A.wait_for_timeout(2500); vue('f11'); A.on('response',lambda r:print('  →',r.request.method,r.status,r.url[-40:]) if r.request.method=='PUT' and 'affiche' in r.url else 0); A.locator('[data-testid=affiche-garder]').click()
  for _ in range(60):
    A.wait_for_timeout(1000)
    if not A.locator('[data-testid=affiche-studio]').count(): break
  else: vue('ko'); print('toujours là',A.locator('.afx .bas').inner_text(),A.locator('[data-sonner-toast]').all_inner_texts())
  A.wait_for_timeout(1500)
  s=api('brichel','','GET',f'/creations/{c}/affiche'); print(s['reglages'],[len(x) for x in s['sources']]); ok('gardé sur le serveur',isinstance(s['reglages'].get('fondImg'),int) and s['reglages']['fondImg']<len(s['sources']))
  A.on('dialog',lambda d:d.accept()); A.goto(U+'/'); A.wait_for_timeout(3000); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(9000); vue('r1'); 
  if not A.locator('[data-testid=fiche-composer]').is_visible(): A.get_by_text('Titre, accroche, univers').first.click()
  A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(5000); A.wait_for_timeout(2000); vue('f12'); A.locator('[data-testid=affiche-modifier]').click(); A.wait_for_timeout(1500); A.locator('.afx .onglets [data-k=image]').click(); A.wait_for_timeout(1200); ok('rouvert avec son fond',A.locator('.afx .decors [aria-label="Mon fond"][aria-pressed=true]').count()==1)
  A.locator('.afx .decors [data-v=e5]').click(); A.wait_for_timeout(1500); vue('f13'); A.locator('.afx .onglets [data-k=texte]').click(); ok('le nom part avec le fond','CC BY' not in A.locator('.afx [data-k=credits]').input_value())
  # un modèle sans générique (Le signe) nomme quand même l'auteur, sur le bord
  A.locator('.afx .onglets [data-k=image]').click(); A.locator('[data-testid=affiche-fond]').click(); A.locator('[data-testid=choisir-station]').click(); A.locator('[data-testid=choisir-fam-interieurs]').click(); A.locator('.chx-g button').first.click(); A.wait_for_timeout(700); print(A.locator('.chx-vise p').inner_text()); A.locator('[data-testid=choisir-prendre]').click(); A.wait_for_timeout(2500); A.locator('[data-testid=affiche-ok]').click(); A.wait_for_timeout(1500)
  A.locator('[data-testid=affiche-autre-modele]').click(); A.wait_for_timeout(4000)
  if A.locator('[data-testid=affiche-tout]').count(): A.locator('[data-testid=affiche-tout]').click(); A.wait_for_timeout(9000)
  noms=A.locator('.afx .fil button').evaluate_all("L=>L.map(e=>e.getAttribute('aria-label'))"); print(noms); i=noms.index("L'image entière") if "L'image entière" in noms else 2; A.locator('.afx .fil button').nth(i).click(); A.wait_for_timeout(5000); vue('f14')
  print('JS',ERR[:3])
