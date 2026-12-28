# on retrouve sa page : rouvrir un livre sans toucher « Reprendre » ne la perd pas ; et si la mise en page a changé, on revient au même endroit du texte
from base import *
import re
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for n,W in (('p',(1440,900)),('t',(393,852))):
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.on('dialog',lambda d:d.accept())
    P=lambda:json.loads(g.evaluate("()=>localStorage['nx-alex-progress']||'{}'")).get('art-de-la-guerre')
    def lire(mod=None):
      g.goto(U+'/')
      if mod: g.evaluate("([a,b])=>{const o=JSON.parse(localStorage['nx-alex-progress']);o['art-de-la-guerre']={...o['art-de-la-guerre'],page:a,pages:b};localStorage['nx-alex-progress']=JSON.stringify(o)}",mod)
      g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(4000)
      if not g.locator('.ax-reader').count(): g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',book:'art-de-la-guerre'})")
      g.wait_for_selector('.ax-reader'); g.wait_for_timeout(4500)
    lire(); g.keyboard.press('ArrowRight'); g.wait_for_timeout(1500); g.screenshot(path=f'/tmp/n/rp_{n}.png')
    for _ in range(6): g.keyboard.press('ArrowRight'); g.wait_for_timeout(1300)
    a=P(); print(a); lire(); c=P(); ok(f'{n} : rouvrir sans reprendre garde la page {a["page"]} → {c["page"]}',c['page']==a['page']); lire(); c=P(); ok(f'{n} : même deux fois de suite',c['page']==a['page'])
    x=g.locator('.lb-resume:visible'); ok(f'{n} : « {x.first.inner_text() if x.count() else "rien"} »',x.count()==1)
    N=a['pages']; lire([20,N//2]); x=g.locator('.lb-resume:visible'); t=x.first.inner_text() if x.count() else ''; v=int((re.findall(r'\d+',t) or ['0'])[0]); ok(f'{n} : mise en page changée, page 21 sur {N//2} → « {t} » (attendu vers {round(20*N/(N//2))+1})',abs(v-1-20*N/(N//2))<=2)
    if x.count(): x.first.click(); g.wait_for_timeout(2500); ok(f'{n} : et ça y va {P()["page"]}',abs(P()['page']-(v-1))<=1)
    g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:2]); b.close()
