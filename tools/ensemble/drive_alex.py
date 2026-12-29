# widgets Nexus Drive avec de vrais mondes, à la une, étagère ; Alexandrie : rien de coupé (Hall, couverture du lecteur)
from base import *
import base64,io
from PIL import Image,ImageDraw
I=lambda i:f'[data-testid={i}]'; D='/home/claude/station-nexus/frontend/src/assets/decors/'
ids=[]
for n,(nom,kj,im) in enumerate((('Cité des Cieux','天','estampe-006'),('Requiem District','鎮','ville-nuit'),('Cosmic','宙','feony-galaxie'),('Cher Père','父','nocturne-003'),('Horizon','界','estampe-020'),('Katana Kid','刀','estampe-008'))):
  u=api('brichel','','POST','/atelier/universes',{'name':nom,'kanji':kj,'cover':f'/static-decor/{im}'}); ids.append(u.get('id'))
  for k in range(3): api('brichel','','POST','/atelier/items',{'kind':'document','title':f'{nom} · {"œuvre" if not k else "document "+str(k)}','universe_id':u.get('id'),'image':f'/static-decor/{im}','fields':{'oeuvre':True} if not k else {}})
print(ids[:2])
import glob
def img(r):
  k=r.request.url.split('/static-decor/')[1].split('?')[0]; r.fulfill(body=open(D+k+'/full.webp','rb').read(),content_type='image/webp')
W0=[[{'id':'a','t':'drive','s':'m'},{'id':'b','t':'univers','s':'m'},{'id':'c','t':'lecture','v':'etagere','s':'m'}],[{'id':'d','t':'drive','s':'l'},{'id':'e','t':'univers','v':'mosaique','s':'m'}],[{'id':'f','t':'une','s':'m'},{'id':'g','t':'oeuvresd','s':'m'},{'id':'h','t':'univers','v':'seul','s':'s'},{'id':'i','t':'univers','s':'s'}],[{'id':'j','t':'lecture','v':'etagere','s':'l'},{'id':'k','t':'univers','v':'pellicule','s':'m'}]]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  g=page(b,'D','brichel',tel=True,W=(412,915)); g.route('**/static-decor/**',img); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4000)
  g.evaluate("""p=>window.dispatchEvent(new CustomEvent('nx-os-set',{detail:{pages:p}}))""",W0); g.wait_for_timeout(2500)
  n=g.locator('.nxo-page').count(); print('pages',n)
  g.wait_for_timeout(100)
  for k in range(min(n,5)): g.evaluate("n=>{const p=document.querySelector('.nxo-pages');p.scrollTo({left:n*p.clientWidth,behavior:'instant'})}",k); g.wait_for_timeout(1500); g.screenshot(path=f'/tmp/n/da_{k}.png')
  g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie'})"); g.wait_for_timeout(5000); g.screenshot(path='/tmp/n/da_hall.png')
  r=g.evaluate("()=>{const s=document.querySelector('.ax-cr-scene').getBoundingClientRect(),o=document.querySelector('.ax-cr-it.on .ax-cover').getBoundingClientRect(),n=document.querySelector('.ax-nav,.ax-tabs')?.getBoundingClientRect();const B=[...document.querySelectorAll('.ax-cr-acts button')].map(b=>{const q=b.getBoundingClientRect();return [Math.round(q.left),Math.round(q.top),Math.round(q.right)]});return [s.top,o.top,B]}"); print('hall',r,'OK' if r[1]>=r[0]-2 else 'FAIL coupé')
  g.evaluate("()=>document.querySelector('[data-testid=alex-rg-salles]').scrollIntoView({block:'center'})"); g.wait_for_timeout(1200); g.screenshot(path='/tmp/n/da_hall2.png')
  SAL="()=>[...document.querySelectorAll('button,a')].find(x=>/^館?\\s*Salles$/.test(x.innerText.trim().replace(/\\n+/g,' '))).click()"
  g.evaluate(SAL); g.wait_for_timeout(2500); g.screenshot(path='/tmp/n/da_salles.png'); print('salles',g.evaluate("()=>[...document.querySelectorAll('.axs-t')].map(x=>x.querySelector(':scope>b').textContent)"))
  for k in ('bloodborne','elden-ring','dune','dark-souls','annihilation','silent-hill-2'):
    g.evaluate("k=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',book:k})",k); g.wait_for_timeout(3800)
    r=g.evaluate("()=>{const c=[...document.querySelectorAll('.lb-cov')].find(x=>x.getBoundingClientRect().width>50);if(!c)return null;const a=c.getBoundingClientRect(),q=c.firstElementChild.getBoundingClientRect();return [a.top-q.top,q.bottom-a.bottom,a.left-q.left,q.right-a.right].map(Math.round)}"); print(k,'débord',r,'OK' if r and max(r)<=2 else 'FAIL'); g.screenshot(path=f'/tmp/n/da_c_{k}.png')
  g.context.close()
  g=page(b,'P','brichel',tel=False,W=(1440,900)); g.route('**/static-decor/**',img); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(3000); g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie'})"); g.wait_for_timeout(4500); g.evaluate(SAL); g.wait_for_timeout(2000); g.screenshot(path='/tmp/n/da_salles_pc.png'); b.close()
print([e for e in ERR if e[1]=='JS'][:4])
