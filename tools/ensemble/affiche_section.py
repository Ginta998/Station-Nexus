# La section « L'affiche » de la page d'une œuvre : visible sans défiler, créer, mettre une image, garder, annuler. Téléphone, petit, tablette, PC.
from base import *
import os
from PIL import Image, ImageDraw
W=int(os.environ.get('W','386')); H=858 if W<700 else 900; TEL=W<900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
p=Image.new('RGB',(600,900),'#c03050'); ImageDraw.Draw(p).ellipse((150,200,450,500),fill='#f0d080'); p.save('/tmp/aff.png')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=TEL,W=(W,H)); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000)
  L=api('brichel','','GET','/creations'); c=[x for x in L if 'S.A.M' in x['title'] or 'Katana' in x['title']][0]; print(c['title'],len(c['title']))
  vue=lambda n:A.screenshot(path=f'/tmp/n/as{W}_{n}.png')
  A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c+':affiche'}))",c['id']); A.wait_for_selector('[data-testid=fiche-affiche]'); A.wait_for_timeout(2500); vue('1')
  for t in ('fiche-composer','fiche-image'):
    r=A.locator(f'[data-testid={t}]').bounding_box(); ok(t+' visible sans défiler',r and r['y']+r['height']<H and r['height']>=44 and r['x']+r['width']<=A.evaluate('innerWidth'))
  ok('rien ne dépasse',A.evaluate("()=>[...document.querySelectorAll('.of-corps *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('.of-fond,.of-vis,.of-aff')}).map(e=>e.className)")==[])
  A.locator('.of-tuiles').scroll_into_view_if_needed(); A.wait_for_timeout(500); vue('2'); A.evaluate("()=>document.querySelector('.of-corps').scrollTo(0,0)")
  # une image : on la voit, on annule, puis on garde
  av=api('brichel','','GET','/creations/'+c['id'])
  def mettre(): A.locator('[data-testid=fiche-image]').click(); A.wait_for_selector('[data-testid=choisir-image]'); A.wait_for_timeout(600); A.locator('[data-testid=choisir-fichier]').set_input_files('/tmp/aff.png'); A.wait_for_selector('[data-testid=fiche-affiche-garder]'); A.wait_for_timeout(600)
  mettre(); vue('3'); A.get_by_role('button',name='Annuler').click(); ok('annuler rend les deux choix',A.locator('[data-testid=fiche-composer]').count()==1)
  mettre(); A.locator('[data-testid=fiche-affiche-garder]').click(); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(1500); ap=api('brichel','','GET','/creations/'+c['id']); ok('gardée sur le serveur',ap['updated_at']!=av['updated_at'] and ap['has_poster'] and ap['title']==av['title']); vue('4')
  # toucher l'affiche ouvre l'éditeur
  A.locator('[data-testid=fiche-identite-affiche]').click(); A.wait_for_selector('[data-testid=affiche-studio]'); A.wait_for_timeout(4000); vue('5'); ok('toucher l’affiche ouvre l’éditeur',True)
  A.locator('[data-testid=affiche-studio] button[aria-label*="ermer"],[data-testid=affiche-studio] button[aria-label*="etour"]').first.click(); A.wait_for_timeout(1200)
  if A.locator('[data-testid=fiche-objet]').count():
    A.locator('[data-testid=fiche-objet]').click(); A.wait_for_timeout(3000); vue('6'); print('depuis l’objet :',A.locator('[data-testid=editor-objet-affiche]').count(),A.locator('[data-testid=editor-objet-livre]').count(),A.locator('[data-testid=fiche-objet-q]').count())
  print('erreurs',ERR)
