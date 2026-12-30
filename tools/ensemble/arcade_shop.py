# L'Arcade : onglets, reprise en haut ; le Shop avec les vraies fiches de Homebrew Hub, sa première adresse en panne puis les deux
from base import *
import subprocess,json as js,random,re
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x)
  if not o: F.append(m)
RP={'GB':('/tmp/r_database','gbdev/database','database-gb'),'GBA':('/tmp/r_games','gbadev-org/games','database-gba'),'NES':('/tmp/r_homebrew-db','nesdev-org/homebrew-db','database-nes')}
import os,urllib.request
def curl(u): return subprocess.run(['curl','-sS','-m','25',u],capture_output=True).stdout
CAT={}
for k,(d,r,base) in RP.items():
  f=f'/tmp/cat_{k}.json'
  if os.path.exists(f): CAT[k]=js.load(open(f)); continue
  S=[x.split('/')[1] for x in subprocess.run(['git','-C',d,'ls-tree','--name-only','HEAD','entries/'],capture_output=True,text=True).stdout.split() if '/' in x]; random.seed(5); S=random.sample(S,min(24,len(S)))+(['shock-lobster'] if k=='GB' else [])
  L=[]
  for s in S:
    try: x=js.loads(curl(f'https://raw.githubusercontent.com/{r}/master/entries/{s}/game.json')); x['basepath']=base; x['slug']=s; L.append(x)
    except Exception: pass
  CAT[k]=L; js.dump(L,open(f,'w'))
print({k:len(v) for k,v in CAT.items()})
MEM={}
def raw(r):
  u=r.request.url
  if u not in MEM: MEM[u]=curl(u)
  r.fulfill(body=MEM[u],headers={'content-type':'image/png','access-control-allow-origin':'*'})
def cat(r):
  from urllib.parse import urlparse,parse_qs
  q={k:v[0] for k,v in parse_qs(urlparse(r.request.url).query).items()}; L=CAT.get(q.get('platform',''),sum(CAT.values(),[]) if not q.get('platform') else []); t=q.get('title','').lower(); L=[x for x in L if t in x['title'].lower()]; p=int(q.get('page',1)); n=10
  r.fulfill(json={'results':len(L),'page_total':max(1,-(-len(L)//n)),'page_current':p,'entries':L[(p-1)*n:p*n]},headers={'access-control-allow-origin':'*','access-control-allow-credentials':'true'})
import base64
SHOT='data:image/jpeg;base64,'+base64.b64encode(__import__('io').BytesIO((lambda im,b:(im.save(b,'JPEG'),b.getvalue())[1])(__import__('PIL.Image',fromlist=['x']).new('RGB',(240,160),(70,130,80)),__import__('io').BytesIO())).getvalue()).decode()
for n,t in enumerate(('Tobu Tobu Girl','Deadeus','R O W E - The Mega Update')):
  r=api('brichel','','POST','/arcade/games',{'title':t,'platform':'gba' if n==2 else 'gb','file_name':'a.gb','file_size':1000}); api('brichel','','POST',f"/arcade/games/{r['id']}/complete",{'chunks':0,'size':1000}); api('brichel','','POST',f"/arcade/games/{r['id']}/session",{'duration':900})
api('brichel','','PUT',f"/arcade/games/{r['id']}",{'prefs':{'shots':{'auto':{'img':SHOT,'at':'2026-12-04T20:00:00Z'}}}})
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for nom,W,tel,cl,panne in (('t',(386,858),True,'','une'),('p',(320,640),True,'','deux'),('c',(386,858),True,'os-hiver-neige','une'),('pc',(1440,900),False,'','une')):
    g=page(b,nom,'brichel',tel=tel,W=W); g.route('**/arcade/catalog**',cat); g.route('https://hh3.gbdev.io/**',lambda r:r.abort()); g.route('https://raw.githubusercontent.com/**',raw if panne=='une' else (lambda r:r.abort()))
    if cl: g.goto(U+'/'); g.wait_for_timeout(1200); g.evaluate("t=>{localStorage.setItem('sx_theme',t);localStorage.setItem('sx_at_theme','')}",cl)
    g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(2500); g.evaluate("()=>window.__nxos.ouvrirApp('arcade')"); g.wait_for_timeout(3000); g.screenshot(path=f'/tmp/n/ar_{nom}_acc.png')
    y=g.evaluate("()=>{const r=document.querySelector('[data-testid=sw-reprendre]').getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),innerHeight]}"); ck(y[1]<y[2]-(60 if tel else 0),f'{nom} : Reprendre visible sans descendre',y)
    r=g.evaluate("()=>{const s=document.querySelector('.sw-row'),R=s.getBoundingClientRect(),b=Math.max(...[...s.querySelectorAll('.sw-tile.bx')].map(x=>x.getBoundingClientRect().bottom));const h=document.querySelector('.sw-tile.bx').offsetHeight;return [Math.round(R.bottom-b),Math.round(h*.3+6)]}"); ck(r[0]>=r[1]-6,f'{nom} : le reflet a sa place',r)
    for k in ('ludo','shop','consoles','album','accueil'):
      g.locator(I('sw-ico-'+k)).click(); g.wait_for_timeout(700 if k!='shop' else 6000)
      on=g.evaluate("()=>[...document.querySelectorAll('.sw-ong .on')].map(x=>x.dataset.testid)"); top=g.evaluate("()=>{const r=document.querySelector('.sw-ong').getBoundingClientRect();return Math.round(r.top)}")
      if on!=['sw-ico-'+k]: ck(False,f'{nom} : seul {k} est allumé',on)
      g.screenshot(path=f'/tmp/n/ar_{nom}_{k}.png')
      if k in('ludo','shop'):
        g.evaluate("()=>{const c=document.querySelector('.sw-ong').closest('.nxo-corps')||document.querySelector('.sw-ong').closest('.at-main');c.scrollTo(0,900)}"); g.wait_for_timeout(500); t2=g.evaluate("()=>{const r=document.querySelector('.sw-ong').getBoundingClientRect(),c=document.querySelector('.sw-ong').closest('.nxo-corps,.at-main').getBoundingClientRect();return [Math.round(r.top-c.top),Math.round(r.top)]}"); ck(0<=t2[0]<=26,f'{nom} · {k} : les onglets restent en haut',t2); g.screenshot(path=f'/tmp/n/ar_{nom}_{k}2.png')
      if k=='shop':
        s=g.evaluate("()=>{const S=[...document.querySelectorAll('.es-shot')];const im=S.filter(x=>x.style.backgroundImage.includes('url')).length,vides=S.filter(x=>!x.classList.contains('attend')&&!x.style.backgroundImage.includes('url')&&!x.querySelector('i')).length;return [S.length,im,vides,document.querySelector('.es-q input').placeholder]}")
        ck(s[2]==0,f'{nom} : aucune case vide',s); ck((s[1]>=5) if panne=='une' else s[1]==0,f'{nom} : {"images par la seconde adresse" if panne=="une" else "les deux en panne : jaquettes dessinées"}',s[1])
        ck(g.evaluate("()=>{const a=document.querySelector('.es-ban .es-get').getBoundingClientRect(),b=document.querySelector('.es-pts').getBoundingClientRect();return a.bottom<=b.top||a.right<=b.left}"),f'{nom} : les traits ne passent pas sur le bouton')
    ck(True,f'{nom} : onglets')
    # installer : la première adresse échoue, la seconde remplit la même fiche
    if nom=='t':
      IMP=[]; 
      def imp(r): IMP.append(js.loads(r.request.post_data)); r.fulfill(json={'job_id':'j%d'%len(IMP),'game_id':'gx'},headers={'access-control-allow-origin':'*','access-control-allow-credentials':'true'})
      g.route('**/arcade/import-url',lambda r: imp(r) if r.request.method=='POST' else r.continue_()); g.route('**/arcade/jobs/**',lambda r:r.fulfill(json={'status':'error' if r.request.url.endswith('j1') else 'done','error':'404','done':1,'total':1},headers={'access-control-allow-origin':'*','access-control-allow-credentials':'true'}))
      g.locator(I('sw-ico-shop')).click(); g.wait_for_timeout(1500); g.locator('.es-ban .es-get').click(); g.wait_for_timeout(4500)
      ck(len(IMP)==2 and '/static/database-' in IMP[0]['url'] and 'raw.githubusercontent.com' in IMP[1]['url'] and IMP[1].get('game_id')=='gx','installer : la seconde adresse prend le relais',[x['url'] for x in IMP]); print(curl(IMP[1]['url'])[:4] if len(IMP)>1 else '', len(curl(IMP[1]['url'])) if len(IMP)>1 else 0,'octets')
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
