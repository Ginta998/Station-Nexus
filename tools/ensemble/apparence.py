from base import *
from playwright.sync_api import sync_playwright
F=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for th,W in (('megapole',(386,858)),('os-tengoku',(320,700)),('os-holo',(386,858)),('nexus',(1440,900))):
    g=page(b,'p','brichel',tel=W[0]<800,W=W); g.goto(U+'/planning'); g.wait_for_timeout(1500); g.evaluate("t=>localStorage.setItem('sx_theme',t)",th); g.goto(U+'/parametres'); g.wait_for_timeout(4500)
    for t in ('apparence','son','bunny','compte','admin','maj'):
      if g.locator(f'[data-testid=settings-tab-{t}]').count(): g.evaluate("t=>document.querySelector(`[data-testid=settings-tab-${t}]`).click()",t); g.wait_for_timeout(700)
      r=g.evaluate("()=>[...document.querySelectorAll('.rs-titre>span')].map(x=>{const r=document.createRange();r.selectNodeContents(x);return [x.textContent,new Set([...r.getClientRects()].map(q=>Math.round(q.top))).size,x.getBoundingClientRect().right>innerWidth]}).filter(x=>x[1]>1||x[2])"); 
      if r: print(th,W[0],t,r); F+=r
      if t=='apparence': g.screenshot(path=f'/tmp/n/ap_{th}.png'); print(th,'entête',g.evaluate("document.querySelector('.rl-top')?.getBoundingClientRect().height"))
    g.close()
  b.close()
print('FAUTES',len(F))
