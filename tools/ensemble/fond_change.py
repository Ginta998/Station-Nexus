# changer de décor et de thème sans arrêt, comme en vrai : aucune toile morte ne reste
from base import *
M="()=>({toiles:document.querySelectorAll('.scx-vie').length,mortes:[...document.querySelectorAll('.scx-vie')].filter(x=>x.getContext('webgl')?.isContextLost()).length,theme:localStorage.sx_theme})"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS+['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  c=b.new_context(viewport={'width':412,'height':915},device_scale_factor=2,is_mobile=True,has_touch=True); c.add_init_script("window.__NX_ESSAI_FOND=true;"+INIT%""); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.set_default_timeout(20000)
  g.goto(U+'/'); g.wait_for_timeout(5000); pire=0; tot=0; n=0
  def va():
    global pire,tot,n
    e=g.evaluate(M); pire=max(pire,e['toiles']); tot+=e['mortes']; n+=1
  if not g.locator('.sx-theme-menu').count(): g.evaluate("()=>document.querySelector('[data-testid=theme-btn]').click()"); g.wait_for_timeout(800)
  for t in ('os-nebuleuse','os-astre','os-apogee','os-nebuleuse','os-samhain','os-veilleurs','os-nebuleuse'):
    g.evaluate("t=>document.querySelector(`[data-testid='theme-pick-${t}']`).click()",t); g.wait_for_timeout(1500); va()
    if not g.locator('.sx-theme-menu').count(): g.evaluate("()=>document.querySelector('[data-testid=theme-btn]').click()"); g.wait_for_timeout(500)
    k=g.evaluate("()=>document.querySelectorAll('.sx-theme-menu .stm-dec button,.sx-theme-menu [data-testid^=decor]').length") or 0
    for i in range(min(k,6)): g.evaluate("i=>document.querySelectorAll('.sx-theme-menu .stm-dec button,.sx-theme-menu [data-testid^=decor]')[i].click()",i); g.wait_for_timeout(700); va()
  print('changements',n,'toiles au plus',pire,'mortes',tot); ok('jamais plus d’une toile, jamais une morte',pire==1 and tot==0); print('JS',er)
