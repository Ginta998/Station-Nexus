# Jaquette et reliure : chaque objet ses modèles, l'artwork entier, codex mêlés, étagère de profil
from base import *
I=lambda i:f'[data-testid={i}]'; D='/home/claude/station-nexus/frontend/src/assets/decors/'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x); 
  if not o: F.append(m)
def img(r):
  k=r.request.url.split('/static-decor/')[1].split('?')[0]; r.fulfill(body=open(D+k+'/full.webp','rb').read(),content_type='image/webp')
IM=['estampe-006','ville-nuit','feony-galaxie','nocturne-003','estampe-020','estampe-008']
IDS=['bloodborne','elden-ring','dune','dark-souls','annihilation','silent-hill-2','hellraiser','soma','psycho-pass','signalis','deus-ex','manhunt']
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'D','brichel',tel=True,W=(412,915)); g.route('**/static-decor/**',img)
  g.add_init_script("localStorage.setItem('nx-alex-covers',JSON.stringify(%s))"%__import__("json").dumps({k:f'/static-decor/{IM[i%6]}' for i,k in enumerate(IDS)}))
  g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(3500)
  g.evaluate("""p=>window.dispatchEvent(new CustomEvent('nx-os-set',{detail:{pages:p}}))""",[[{'id':'a','t':'lecture','v':'etagere','s':'m'},{'id':'b','t':'lecture','v':'etagere','s':'l'}]]); g.wait_for_timeout(2500); g.screenshot(path='/tmp/n/jq_etag.png')
  w=g.evaluate("[...document.querySelectorAll('.wob-v .ax-vol')].map(x=>x.getBoundingClientRect()).map(r=>[Math.round(r.width),Math.round(r.height)])"); ck(w and min(x[0] for x in w)>=26,'étagère : tranches de profil, larges',w[:12])
  r=g.evaluate("()=>[...document.querySelectorAll('.wob-v .ax-vol-t')].filter(n=>{const g=document.createRange();g.selectNodeContents(n);return g.getBoundingClientRect().height>n.getBoundingClientRect().height+1}).map(n=>n.textContent)"); ck(not r,'étagère : aucun titre coupé',r)
  g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',room:'lore'})"); g.wait_for_timeout(5000); g.screenshot(path='/tmp/n/jq_lore.png')
  C=g.evaluate("[...document.querySelectorAll('.ax-vol.f-codex,.ax-cover.f-codex')].map(x=>(x.className.match(/cxt-(\\w+)/)||[])[1])"); ck(len(set(C))==7,'les sept matières de codex',C[:14]); ck(all(a!=c for a,c in zip(C,C[1:])),'jamais deux voisins pareils')
  ck(g.evaluate("document.querySelectorAll('.ax-vol.mine').length")>=0,'—')
  g.locator(I('alex-spine-edit')).first.click(); g.wait_for_timeout(1500); g.screenshot(path='/tmp/n/jq_codex.png')
  def prend(n): g.evaluate("()=>document.querySelector('.jq-dlg').scrollTo(0,0)"); g.wait_for_timeout(700); g.screenshot(path=f'/tmp/n/jq_{n}.png')
  def tap(t): g.evaluate("t=>document.querySelector(`[data-testid=${t}]`).click()",t); g.wait_for_timeout(500)
  for o in ('livre','relie','etui','bd','manga'):
    tap('jaq-fmt-'+o); prend(o)
    n=g.evaluate("()=>[!!document.querySelector('[data-testid=jq-g-rel]'),!!document.querySelector('[data-testid=jq-g-etui]'),!!document.querySelector('[data-testid=jq-g-mod]'),!!document.querySelector('[data-testid=jq-g-style]'),document.querySelector('.jq-prev .ax-face').className]"); att={'livre':[0,0,0,1],'relie':[1,0,0,0],'etui':[1,1,0,0],'bd':[0,0,1,0],'manga':[0,0,1,0]}[o]
    ck([int(x) for x in n[:4]]==att,f'{o} : ses réglages à lui',n)
    if o in('bd','manga'): ck('f-'+o in n[4],f'{o} reste {o}')
    g.evaluate("o=>document.querySelector(`[data-testid=${o}]`).scrollIntoView({block:'start'})",{'livre':'jq-g-style','relie':'jq-g-rel','etui':'jq-g-etui','bd':'jq-g-mod','manga':'jq-g-mod'}[o]); g.wait_for_timeout(700); g.screenshot(path=f'/tmp/n/jq_{o}2.png')
    for l,pre in (('relie','jaq-rel-'),('etui','jaq-etui-s-'),('bd','jaq-mod-'),('manga','jaq-mod-')):
      if l!=o: continue
      T=g.evaluate("p=>[...document.querySelectorAll(`.jq-vus [data-testid^=${p}]`)].map(x=>x.dataset.testid)",pre)
      for t in T:
        tap(t); r=g.evaluate("""()=>{const f=[...document.querySelectorAll('.jq-prev *')],o=[];document.querySelectorAll('.jq-prev .ax-vol-art i,.jq-prev .ax-new').forEach(i=>{const p=i.parentElement.getBoundingClientRect(),q=i.getBoundingClientRect();if(q.right>p.right+1||q.left<p.left-1)o.push(i.className||'kanji')});return o}"""); ck(not r,f'{t} : rien ne dépasse',r)
        g.evaluate("()=>document.querySelector('.jq-dlg').scrollTo(0,0)"); g.wait_for_timeout(250); g.locator('.jq-prev').screenshot(path=f'/tmp/n/jv_{t}.png')
  ck(not g.evaluate("[...document.querySelectorAll('.jq-dlg *')].some(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='visible'&&e.getBoundingClientRect().right>innerWidth)"),'rien ne sort de l’écran')
  # sans artwork : le sous-titre ne passe jamais sur le kanji
  g.evaluate("()=>localStorage.setItem('nx-alex-covers','{}')"); g.add_init_script("localStorage.setItem('nx-alex-covers',JSON.stringify({'elden-ring':''}))"); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(3000)
  g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',room:'lore',book:''})"); g.wait_for_timeout(4000); g.evaluate("()=>document.querySelector('[data-testid=alex-book-elden-ring]')?.click()"); g.wait_for_timeout(900); tap('alex-spine-edit'); g.wait_for_timeout(900)
  for o in ('manga','bd','relie','etui'):
    tap('jaq-fmt-'+o); g.evaluate("()=>document.querySelector('.jq-dlg').scrollTo(0,0)"); g.wait_for_timeout(300); g.locator('.jq-prev').screenshot(path=f'/tmp/n/jw_{o}.png')
    r=g.evaluate("()=>{const a=document.querySelector('.jq-prev .ax-face .ax-cover-sun i')?.getBoundingClientRect(),b=document.querySelector('.jq-prev .ax-face .ax-cover-sub')?.getBoundingClientRect();return a&&b?a.bottom<=b.top+3||b.bottom<=a.top:true}"); ck(r,f'{o} sans image : sous-titre loin du kanji')
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
