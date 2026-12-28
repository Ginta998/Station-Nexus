# Le logo à la place du titre et le numéro : posés, recolorés, agrandis, gardés, rouverts, retirés. Les cinq modèles « tome ».
from base import *
import os,base64
W=int(os.environ.get('W','386')); H=858 if W<700 else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=W<900,W=(W,H)); A.on('dialog',lambda d:d.accept()); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; f=api('brichel','','GET',f'/creations/{c}?media=1'); api('brichel','','PUT',f'/creations/{c}',{**f,'title':'United Sanctum Force','tagline':"Rejoignez les brigades de l'USF !",'rating':'12','poster':'data:image/png;base64,'+base64.b64encode(open('/tmp/net.png','rb').read()).decode()})
  vue=lambda n:A.screenshot(path=f'/tmp/n/lt{W}_{n}.png'); noms=lambda:A.locator('.afx .fil button').evaluate_all("L=>L.map(e=>e.getAttribute('aria-label'))")
  A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c}))",c); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(2500); A.locator('[data-testid=fiche-composer]').click(); A.wait_for_selector('.afx .fil button'); A.wait_for_timeout(6000); vue('1'); L=noms(); print(L); T={'Le contraste','Le monument','La ceinture',"L'élan",'Le tome'}; ok('les cinq tomes, image entière',T<=set(L))
  ok('rien ne dépasse',A.evaluate("()=>[...document.querySelectorAll('.afx .source *,.afx header *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length")==0)
  A.locator('[data-testid=affiche-detouree]').click(); A.wait_for_timeout(7000); ok('et détourée',noms()[:5]==['Le contraste','La ceinture',"L'élan",'Le monument','Le tome']); vue('2')
  def logo(b,f): A.locator(b).click(); A.wait_for_selector('[data-testid=choisir-image]'); ok('le sélecteur dit « Le logo du titre »',A.locator('.chx h2').inner_text()=='Le logo du titre'); A.locator('[data-testid=choisir-fichier]').set_input_files(f)
  logo('[data-testid=affiche-logo]','/tmp/logo.png'); A.wait_for_timeout(8000); vue('3'); ok('Le refrain ne se propose plus','Le refrain' not in noms())
  A.locator('.afx .fil button').nth(2).click(); A.wait_for_timeout(1800); A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(5000); A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(3000); A.locator('[data-testid=affiche-modifier]').click(); A.wait_for_timeout(1200)
  A.locator('.afx [data-k=tome]').fill('01'); A.wait_for_timeout(1000); vue('4'); ok('ses couleurs d’abord',A.locator('[data-testid=logo-couleur-0]').get_attribute('aria-pressed')=='true'); A.locator('[data-testid=logo-couleur-1]').click(); A.wait_for_timeout(1000); vue('5'); A.locator('.afx [data-k=logoT]').evaluate("e=>{e.value=1.5;e.dispatchEvent(new Event('input'))}"); A.wait_for_timeout(600); A.locator('[data-testid=logo-couleur-0]').click(); A.wait_for_timeout(800)
  A.locator('.afx .onglets [data-k=image]').click(); A.wait_for_timeout(500); ok('le logo n’est pas une image du décor',A.locator('.afx .images button').count()==1); A.locator('[data-testid=affiche-ok]').click(); A.wait_for_timeout(2500); vue('6'); A.locator('[data-testid=affiche-garder]').click()
  for _ in range(60):
    A.wait_for_timeout(1000)
    if not A.locator('[data-testid=affiche-studio]').count(): break
  s=api('brichel','','GET',f'/creations/{c}/affiche'); R=s['reglages']; print({k:v for k,v in R.items() if k!='_o'},len(s['sources'])); ok('gardé avec son logo et son numéro',isinstance(R.get('logo'),int) and R['logo']<len(s['sources']) and R['logo']!=R['img'] and R['tome']=='01' and R['logoT']==1.5)
  A.wait_for_timeout(2500); vue('7'); A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(4500); vue('8'); A.locator('[data-testid=affiche-modifier]').click(); A.wait_for_timeout(1500); ok('rouvert avec son logo',A.locator('[data-testid=affiche-logo-oter]').count()==1); A.locator('[data-testid=affiche-logo-oter]').click(); A.wait_for_timeout(1500); ok('revenir au titre écrit',A.locator('[data-testid=affiche-logo-oter]').count()==0); vue('9')
  logo('[data-testid=affiche-logo-texte]','/tmp/logonoir.png'); A.wait_for_timeout(2500); ok('un logo noir prend la couleur du titre',A.locator('[data-testid=logo-couleur-1]').get_attribute('aria-pressed')=='true'); vue('10'); print(ERR)
