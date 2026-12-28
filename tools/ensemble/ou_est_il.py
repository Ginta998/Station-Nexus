# savoir ce que l'autre fait, sans que rien ne s'ouvre chez soi (28 déc.)
from base import *
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); k=api('brichel','','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'','POST','/voyage/tampon',{},{'X-Visa':k['cle']})
  A=page(b,'Brichel','brichel',W=(1440,900)); A.goto(U+'/atelier'); A.wait_for_selector(I('nxos-dock')); A.wait_for_timeout(4000)
  L=page(b,'Lina',None,W=(1280,800)); L.goto(f"{U}/voyage/v/{k['cle']}"); L.wait_for_selector(I('vt-direct'),timeout=60000); L.wait_for_selector(I('escouade'),timeout=30000); L.wait_for_timeout(1500)
  lit=lambda: L.get_attribute(I('escouade-ouvrir'),'aria-label'); url=L.url; nb=lambda: L.evaluate("()=>document.querySelectorAll('[role=dialog],.cp-ecran,.nxo-fen,iframe').length"); n0=nb(); print(lit())
  for app,mot in (('carnet','dans carnets'),('manuscrit','dans manuscrit'),('inbox',"dans l'atelier")):
    A.evaluate("()=>[...document.querySelectorAll('.nxo-dock button')].find(e=>/Applis/.test(e.textContent)).click()"); A.wait_for_timeout(1300)
    A.evaluate("(k)=>{const w=document.querySelector(`.nxo-tout [data-k='${k}']`);(w.matches('button')?w:w.querySelector('button')||w).click()}",app); A.wait_for_timeout(2500)
    if not A.locator('.nxo-fen').count(): print('fenêtres',A.locator('.nxo-fen').count())
    L.wait_for_timeout(3500); print(app,'→',lit()); ok(f'{app} : Lina lit « {mot} »',mot in lit().lower())
  ok('rien ne s’est ouvert chez Lina',nb()==n0 and L.url==url); L.screenshot(path='/tmp/n/ou_l.png'); A.screenshot(path='/tmp/n/ou_a.png'); print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
