# Le Shop à l'échelle réelle : ~1 400 fiches, dix par page, hh3 lent puis en panne ; ce qui est affiché ne disparaît jamais
from base import *
import sys,json as js,os,subprocess,time,threading
from urllib.parse import urlparse,parse_qs
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x)
  if not o: F.append(m)
CAT={}
for d,base in (('r_database','database-gb'),('r_games','database-gba'),('r_homebrew-db','database-nes')):
  for e in sorted(os.listdir(f'/tmp/{d}/entries')):
    x=js.load(open(f'/tmp/{d}/entries/{e}/game.json')); x['basepath']=base; x['slug']=e; CAT.setdefault(x.get('platform') or 'GB',[]).append(x)
print({k:len(v) for k,v in CAT.items()}); LOC='local' in sys.argv

if LOC:
  import base; U=base.U=L0
MEM={}; N={'raw':0,'hh':0,'cat':0}
LOG=[]
def raw(r):
  N['raw']+=1; u=r.request.url; t0=time.time()
  if u not in MEM: MEM[u]=subprocess.run(['curl','-sS','-m','25',u],capture_output=True).stdout
  LOG.append((u[-40:],len(MEM[u]),round(time.time()-t0,1)))
  r.fulfill(body=MEM[u],headers={'content-type':'application/octet-stream','access-control-allow-origin':'*'})
def hh(r): N['hh']+=1; r.abort()
def cat(r):
  N['cat']+=1; q={k:v[0] for k,v in parse_qs(urlparse(r.request.url).query).items()}; L=CAT.get(q.get('platform'),sum(CAT.values(),[])); t=q.get('title','').lower(); L=[x for x in L if t in x['title'].lower()]; p=int(q.get('page',1))
  r.fulfill(json={'results':len(L),'page_total':max(1,-(-len(L)//10)),'page_current':p,'entries':L[(p-1)*10:p*10]},headers={'access-control-allow-origin':'*','access-control-allow-credentials':'true'})
VOIR="""()=>{window.__perdu=[];window.__eu=new Map();window.__mort=0;const f=()=>{document.querySelectorAll('.es-shot').forEach(e=>{const a=e.style.backgroundImage.includes('url');if(__eu.get(e)&&!a)__perdu.push(e.nextSibling?.textContent);__eu.set(e,a)});__eu.forEach((v,e)=>{if(!e.isConnected){__mort++;__eu.delete(e)}});};setInterval(f,120)}"""
VIS="""()=>{const S=[...document.querySelectorAll('.es-shot')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>120&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&!e.closest('.es-dehors')});return [S.length,S.filter(e=>e.style.backgroundImage.includes('url')).length,S.filter(e=>!e.style.backgroundImage.includes('url')).map(e=>e.nextSibling.textContent)]}"""
DESC="y=>{const c=document.querySelector('.sw-ong').closest('.nxo-corps,.at-main');c.scrollTo(0,y);return c.scrollHeight}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS,**({'channel':'chromium'} if 'plein' in sys.argv else {}))
  g=page(b,'t','brichel',tel=True,W=(386,858)); g.route('**/arcade/catalog**',cat); g.route('https://hh3.gbdev.io/**',hh); g.route('https://raw.githubusercontent.com/**',raw)
  def ouvre():
    g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(2500); g.evaluate("()=>window.__nxos.ouvrirApp('arcade')"); g.wait_for_timeout(2000); g.locator(I('sw-ico-shop')).click(); g.wait_for_timeout(600); g.evaluate(VOIR)
  ouvre(); g.wait_for_timeout(8000); print('8 s',g.locator('.es-q input').get_attribute('placeholder'),N)
  g.evaluate(DESC,700); g.wait_for_timeout(2500); v=g.evaluate(VIS); ck(v[0]>0 and v[1]>=v[0]-1,'à l’écran, les images sont là',v); g.screenshot(path='/tmp/n/se_1.png')
  g.evaluate('()=>{__perdu=[];__mort=0}'); g.wait_for_timeout(16000); p,m=g.evaluate("[__perdu,__mort]"); ck(not p and m==0,'16 s, trois changements de bannière : rien ne clignote, aucune vignette recréée',[p[:5],m])
  ck(not g.evaluate("[...document.querySelectorAll('.es-rang')].filter(e=>e.scrollLeft>2).length"),'les rayons commencent au début')
  H=g.evaluate(DESC,700); y=700; bad=[]; tot=0
  while y<H-900:
    y+=1100; g.evaluate(DESC,y); g.wait_for_timeout(1500); v=g.evaluate(VIS); tot+=v[0]
    if v[2]: g.wait_for_timeout(5000); v=g.evaluate(VIS)
    if v[2]: print('  manque',y,v,LOG[-8:],g.evaluate("[...document.querySelectorAll('.es-shot')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>120&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&!e.style.backgroundImage.includes('url')}).map(e=>{const r=e.getBoundingClientRect();return [r.left|0,r.top|0,r.bottom|0,innerHeight]})"))
    bad+=v[2]
  sans={x['title'] for l in CAT.values() for x in l if not x.get('screenshots')}|{'Butano Fighter','Raven X','Arcade Mania'}
  ck(not [x for x in bad if x not in sans],f'toute la page : {tot} vignettes vues, toutes avec leur image',[x for x in bad if x not in sans][:8]); g.screenshot(path='/tmp/n/se_2.png'); print(N,g.locator('.es-q input').get_attribute('placeholder'))
  n=dict(N); g.evaluate("()=>[...document.querySelectorAll('.es-themes button')].find(x=>x.textContent.startsWith('Aventure')).click()"); g.wait_for_timeout(8000); v=g.evaluate(VIS); ck(v[1]>=v[0]-1,'« Tout voir » un thème',v); g.screenshot(path='/tmp/n/se_3.png'); print('demandées pour cette liste',N['raw']-n['raw'],'sur',g.locator('.es-grille .es-t').count())
  g.locator('.es-grille .es-t').nth(1).click(); g.wait_for_timeout(2500); g.screenshot(path='/tmp/n/se_4.png'); ck(g.evaluate("document.querySelector('.es-ph-art').style.backgroundImage.includes('url')"),'la page du jeu a son image')
  print('copies gardées',g.evaluate("async()=>window.caches?(await (await caches.open('nx-shop-captures-1')).keys()).length:'pas de coffre'"))
  n=dict(N); ouvre(); g.wait_for_timeout(2500); g.evaluate(DESC,700); g.wait_for_timeout(1500); v=g.evaluate(VIS); ck(v[1]>=v[0]-1,'deuxième visite',v); print('demandes à la 2e visite',{k:N[k]-n[k] for k in N})
  # les deux sources tombent
  g2=page(b,'x','brichel',tel=True,W=(386,858)); g2.route('**/arcade/catalog**',cat); g2.route('https://hh3.gbdev.io/**',hh); g2.route('https://raw.githubusercontent.com/**',lambda r:r.abort()); g=g2; ouvre(); g.wait_for_timeout(4000); g.evaluate(DESC,700); g.wait_for_timeout(1500); v=g.evaluate(VIS); ck(v[0]>0 and g.evaluate("[...document.querySelectorAll('.es-shot.sans-img')].every(e=>e.querySelector('i'))"),'tout en panne : jaquettes dessinées',v[:2])
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
