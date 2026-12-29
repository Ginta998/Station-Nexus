from base import *
import os; W=int(os.environ.get('W','390'))
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=W<700,W=(W,844)); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c+':id'}))",c); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(1500); A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(4000); A.screenshot(path=f'/tmp/n/{W}_ta1.png')
  print([x.replace('\n',' ')[:40] for x in A.locator('.ast button:visible, [class*=ast] button:visible').all_inner_texts()][:20])
  A.wait_for_timeout(1000); A.locator('[data-testid=affiche-suite]').count() and A.locator('.afx .e-image').count() and (A.locator('[data-testid=affiche-suite]').click(), A.wait_for_timeout(6000))
  for _ in range(4):
    if A.locator('[data-testid=affiche-sortir]').count(): break
    A.locator('[data-testid=affiche-prendre]').click(); A.wait_for_timeout(4500); A.locator('[data-testid=etape-fini]').click(); A.wait_for_timeout(1500)
  A.wait_for_timeout(3000); A.screenshot(path=f'/tmp/n/{W}_ta2.png'); print(A.evaluate("()=>[...document.querySelectorAll('.afx .bas button')].map(e=>[e.innerText,e.scrollWidth>e.clientWidth+1,Math.round(e.getBoundingClientRect().right),Math.round(e.getBoundingClientRect().height),innerWidth])")); A.locator('[data-testid=affiche-sortir]').click(); A.wait_for_timeout(1200); A.screenshot(path=f'/tmp/n/{W}_ta3.png')
  with A.expect_download(timeout=60000) as d:
    A.locator('[data-testid=sortie-debout]').click(); A.locator('[data-testid=sortie-garder]').click(timeout=60000)
  print('téléchargé :',d.value.suggested_filename,os.path.getsize(d.value.path())); print(ERR[:3])
