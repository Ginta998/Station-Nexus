# L'affiche part de ton image entière : elle se voit dans tous les modèles proposés ; détourer est un choix ; les fonds de la Station s'ouvrent dès le premier écran.
from base import *
import os,base64
W=int(os.environ.get('W','386')); H=858 if W<700 else 900; TEL=W<900; IMG=os.environ.get('IMG','/tmp/ecusson.png')
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=TEL,W=(W,H)); A.on('dialog',lambda d:d.accept()); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; f=api('brichel','','GET',f'/creations/{c}?media=1'); api('brichel','','PUT',f'/creations/{c}',{**f,'title':'United Sanctum Force','tagline':"Rejoignez les brigades de l'USF !",'rating':'12','poster':'data:image/png;base64,'+base64.b64encode(open(IMG,'rb').read()).decode()})
  vue=lambda n:A.screenshot(path=f'/tmp/n/ie{W}_{n}.png'); A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c}))",c); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(2500); A.locator('[data-testid=fiche-composer]').click(); A.wait_for_selector('.afx .fil button'); A.wait_for_timeout(6000); vue('1')
  L=A.locator('.afx .fil button').evaluate_all("L=>L.map(e=>e.getAttribute('aria-label'))"); print(L); ok('quinze modèles avec l’image entière',L==["Le film","Ton image, sans texte","Le murmure","Le passage","La revue","La colonne","Le contraste","Le monument","La ceinture","L'élan","Le tome","La marge","Le titre en haut","Le bandeau","Le grand titre"])
  ok('rien ne dépasse',A.evaluate("()=>[...document.querySelectorAll('.afx .source *,.afx header *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length")==0)
  A.locator('[data-testid=affiche-tout]').click(); A.wait_for_timeout(9000); T=A.locator('.afx .fil button').evaluate_all("L=>L.map(e=>e.getAttribute('aria-label'))"); print(T); ok('aucun modèle qui cache l’image',not set(T)&{'Le silence','Contre-jour','Orbite','Le refrain','Les rayons','Le signe','La lame','Le titre géant'})
  if A.locator('[data-testid=affiche-detouree]').count():
    A.locator('[data-testid=affiche-detouree]').click(); A.wait_for_timeout(7000); vue('2'); ok('détourée : d’autres modèles',A.locator('.afx .fil button[aria-label="Contre-jour"]').count()==1); A.locator('[data-testid=affiche-entiere]').click(); A.wait_for_timeout(5000)
  else: print('  (détourage pas propre : pas proposé)')
  A.locator('[data-testid=affiche-image]').click(); A.wait_for_selector('[data-testid=choisir-station]'); A.locator('[data-testid=choisir-station]').click(); A.wait_for_timeout(1500); F=A.locator('.chx-tab button').all_inner_texts(); print(F); vue('3'); ok('les fonds ET les portraits',len(F)>4 and 'Aventuriers' in F)
  A.locator('[data-testid=choisir-fam-peint]').click(); A.wait_for_timeout(600); A.locator('.chx-g button[title]').evaluate_all("L=>{}"); A.locator('.chx-g button').last.click(); A.wait_for_timeout(900); print(A.locator('.chx-vise p').all_inner_texts()); A.locator('[data-testid=choisir-prendre]').click(); A.wait_for_timeout(7000); vue('4')
  A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(5000); vue('5'); A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(4000); vue('6')
  A.locator('[data-testid=affiche-modifier]').click(); A.wait_for_timeout(1200); cr=A.locator('.afx [data-k=credits]').input_value(); print('générique',cr); ok('le peintre est nommé','CC BY 4.0' in cr)
  A.locator('.afx .onglets [data-k=image]').click(); A.wait_for_timeout(900); vue('7'); A.locator('[data-testid=affiche-perso]').click(); A.locator('[data-testid=choisir-fichier]').set_input_files(IMG); A.wait_for_timeout(2500); A.locator('.afx .onglets [data-k=texte]').click(); ok('le peintre s’en va avec son tableau','CC BY' not in A.locator('.afx [data-k=credits]').input_value())
  A.locator('[data-testid=affiche-ok]').click(); A.wait_for_timeout(2500); vue('8'); A.locator('[data-testid=affiche-garder]').click()
  for _ in range(60):
    A.wait_for_timeout(1000)
    if not A.locator('[data-testid=affiche-studio]').count(): break
  A.wait_for_timeout(2000); vue('9'); s=api('brichel','','GET',f'/creations/{c}/affiche'); print({k:v for k,v in s['reglages'].items() if k!='_o'}); ok('gardée entière',s['reglages'].get('entier')==1)
  A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(4000); vue('10'); print(ERR)
