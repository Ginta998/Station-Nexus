# le bureau de l'Atelier ne reste jamais caché après le splash : entrées répétées, téléphone lent, splash passé à tous les moments
from base import *
import sys
ET="()=>{const n=document.querySelector('.nxos');if(!n)return 'pas de bureau';const d=document.querySelector('.nxo-dockz');return n.className.includes('attente')||!d||getComputedStyle(d).opacity<.9?'CACHE '+n.className.slice(0,60):'visible'}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); R={}
  def un(nom,avant,lent,dep):
    g=page(b,'z','brichel',tel=True,W=(386,858)); 
    if lent: g.context.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':lent})
    if dep=='station': g.goto(U+'/'); g.wait_for_timeout(2500); g.evaluate("()=>{history.pushState({},'','/atelier');dispatchEvent(new PopStateEvent('popstate'))}")
    else: g.goto(U+'/atelier',wait_until='commit')
    if avant is not None:
      try: g.wait_for_selector('[data-testid=nxos-splash]',timeout=15000); g.wait_for_timeout(avant); g.evaluate("()=>document.querySelector('[data-testid=nxos-splash]')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
      except Exception: pass
    try: g.wait_for_selector('.nxos',timeout=30000)
    except Exception: pass
    g.wait_for_timeout(5500 if lent else 4500); e=g.evaluate(ET); R[nom]=e; print(nom,e); 
    if e!='visible': g.screenshot(path='/tmp/n/cache.png')
    g.close()
  # la panne exacte : le signal de fin du splash n'arrive jamais au bureau (oublié, ou l'attribut resté posé)
  for nom,code in (('signal perdu',"const M=window.MutationObserver;window.MutationObserver=class extends M{observe(e,o){if(o&&o.attributeFilter&&o.attributeFilter.includes('data-splash'))return;super.observe(e,o)}}"),('attribut resté',"document.addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{if(!document.documentElement.dataset.splash&&window.__vu)document.documentElement.dataset.splash='1';if(document.documentElement.dataset.splash)window.__vu=1}).observe(document.documentElement,{attributes:true,attributeFilter:['data-splash','class']}))")):
    g=page(b,'p','brichel',tel=True,W=(386,858)); g.add_init_script(code); g.goto(U+'/atelier'); g.wait_for_selector('.nxos',timeout=40000); g.wait_for_timeout(17000); e=g.evaluate(ET); R[nom]=e; print(nom,e); g.screenshot(path=f'/tmp/n/panne_{len(R)}.png'); g.close()
  if len(sys.argv)>1: b.close(); sys.exit()
  for dep in ('direct','station'):
    for lent in (0,6):
      for av in (None,0,250,900,2200): un(f'{dep} lent{lent} passe{av}',av,lent,dep)
  ok(f"le bureau se montre à chaque fois ({sum(v=='visible' for v in R.values())}/{len(R)})",all(v=='visible' for v in R.values())); b.close()
