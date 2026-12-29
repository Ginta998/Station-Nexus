from base import *
import os
W=int(os.environ.get('W','386')); H=858 if W<700 else 900
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=W<900,W=(W,H)); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; f=api('brichel','','GET',f'/creations/{c}?full=1')
  r=api('brichel','','PUT',f'/creations/{c}',{**f,'title':'S.A.M : Service Après Mort','rating':'12'}); print(r.get('title'),r.get('_'),r.get('d'))
  A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c}))",c); A.wait_for_selector('[data-testid=fiche-affiche]'); A.wait_for_timeout(2500); A.screenshot(path=f'/tmp/n/at{W}_1.png')
  A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(5000)
  A.wait_for_timeout(1000); A.locator('[data-testid=affiche-suite]').count() and A.locator('.afx .e-image').count() and (A.locator('[data-testid=affiche-suite]').click(), A.wait_for_timeout(6000))
  for _ in range(4):
    if A.locator('[data-testid=affiche-garder]').count() or A.locator('[data-testid=affiche-modifier]').count(): break
    A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(4000); A.locator('[data-testid=etape-fini]').click(); A.wait_for_timeout(1500)
  A.locator('[data-testid=affiche-garder]').click()
  for _ in range(90):
    A.wait_for_timeout(1000)
    if not A.locator('[data-testid=affiche-studio]').count(): break
  A.wait_for_timeout(3000); A.screenshot(path=f'/tmp/n/at{W}_2.png'); print(A.locator('.of-afs-d').inner_text())
  # changer de titre dans l'identité : l'affiche dit qu'elle date
  if not A.locator('[data-testid=fiche-identite-titre]').count(): A.locator('[data-testid=fiche-identite-pli]').click()
  A.locator('[data-testid=fiche-identite-titre]').fill('S.A.M : Le Service Après Mort'); A.locator('[data-testid=fiche-identite-ok]').click(); A.wait_for_timeout(2500); A.screenshot(path=f'/tmp/n/at{W}_3.png'); print(A.locator('.of-afs-d').inner_text())
  A.evaluate("()=>{document.querySelector('.of').classList.add('of-clair');document.querySelector('.of-corps').scrollTo(0,0)}"); A.wait_for_timeout(600); A.screenshot(path=f'/tmp/n/at{W}_4.png'); print(ERR)
