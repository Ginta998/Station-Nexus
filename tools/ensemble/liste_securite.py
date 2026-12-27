import sys; sys.path.insert(0,'/home/claude/reel')
from base import *
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for nom,url in (('brichel','/atelier'),)+tuple(tuple(x.split('=')) for x in sys.argv[1:]):
    A=page(b,nom,nom,tel=True,W=(390,844)); A.goto(U+url); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000)
    A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.wait_for_timeout(2000); A.locator('[data-testid=ch-sayuri]').click(); A.wait_for_timeout(2500)
    A.wait_for_selector('.eq-choices button',timeout=30000)
    for q in ('Ma Station est protégée','liste complète'):
      A.wait_for_selector('.eq-choices button',timeout=30000); A.wait_for_timeout(700)
      for _ in range(3):
        if A.locator('.eq-choices button',has_text=q).count(): break
        A.locator('.eq-choices button',has_text='Autre chose…').first.click(); A.wait_for_timeout(600)
      A.locator('.eq-choices button',has_text=q).first.click(); A.wait_for_timeout(5000)
    print(nom,'page ouverte',A.locator('[data-testid=securite-overlay]').count(),'défenses',A.locator('.sec-def.on').count(),'sur',A.locator('.sec-def').count()); A.screenshot(path=f'/tmp/n/390_liste_{nom}.png')
    if A.locator('#sec-defenses').count(): print(A.evaluate("()=>document.querySelector('#sec-defenses').getBoundingClientRect().top"))
  print(ERR)
