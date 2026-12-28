from base import *
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'V',None,tel=True,W=(390,844)); g.goto(U+'/'); g.wait_for_timeout(5000); g.evaluate("()=>(document.querySelector('[data-testid=eqh-btn]')).click()"); g.wait_for_timeout(1500)
  if g.locator('[data-testid=ch-mina]').count(): g.locator('[data-testid=ch-mina]').click()
  vu=False
  for _ in range(60):
    l=g.locator('.eq-choices button',has_text="quoi de l'IA"); m=g.locator('.eq-choices button',has_text='Autre chose…')
    if l.count(): l.first.click(); vu=True; break
    if m.count(): m.first.click()
    g.wait_for_timeout(400)
  if not vu: print(g.locator('.eq-choices button').all_inner_texts())
  g.wait_for_timeout(1500); ok('un visiteur demande à Mina',vu); g.screenshot(path='/tmp/n/av_pub.png'); print('JS',[e for e in ERR if e[1]=='JS'][:3]); b.close()
