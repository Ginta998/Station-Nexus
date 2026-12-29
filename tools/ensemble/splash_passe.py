# Passer un splash coupe aussi son son ; n'importe quel son se cale ; l'entrée d'une Station part avec l'image
from base import *
import random,re
F=[]; 
def ck(n,v,x=''):
  print(('OK   ' if v else 'FAIL ')+n,x)
  if not v: F.append(n)
INI="""window.__nxCale=[];window.__m=[];addEventListener("message",e=>{const d=e.data||{};if(d.nx==="demarrage-son")__m.push([performance.now(),d.id,d.dans])});try{localStorage.setItem('sx_intro_off','0');sessionStorage.setItem('sx_start_done','1')}catch(e){};
(()=>{const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!(this instanceof AnalyserNode)){const c=this.context;if(!c.__an){c.__an=c.createAnalyser();c.__an.fftSize=2048;(window.__ans=window.__ans||[]).push(c.__an)}C.call(this,c.__an)}return C.call(this,d,...a)};
window.__rms=()=>Math.max(0,...(window.__ans||[]).map(n=>{const b=new Float32Array(2048);n.getFloatTimeDomainData(b);let s=0;b.forEach(v=>s+=v*v);return Math.sqrt(s/2048)}))})()"""
st0=api('brichel','','GET','/settings')
def regle(dm): s=dict(st0); s['demarrage']=dm; api('brichel','','PUT','/settings',s)
sons=[x['id'] for x in json.load(open('/home/claude/station-nexus/frontend/public/sons/sons.json'))]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  def ouvrir(): g=page(b,'p','brichel',tel=True,W=(386,858)); g.add_init_script(INI); return g
  mx=lambda g,ms:max((g.wait_for_timeout(60),g.evaluate('__rms()'))[1] for _ in range(ms//60))
  for tile,son,ms in (('saut','c16',1500),('nxneb','c54',2300),('nuancier','s127',1500),('velours','c03',1500)):
    regle({'splash':tile,'splash_son':son}); g=ouvrir(); g.goto(U+'/'); g.wait_for_selector('[data-testid=boot-porte],[data-testid=boot-dem]',timeout=15000)
    if g.query_selector('[data-testid=boot-porte]'): g.click('[data-testid=boot-porte]')
    g.wait_for_selector('[data-testid=boot-dem]'); g.wait_for_timeout(600+ms); av=mx(g,300); g.click('[data-testid=boot-skip]'); g.wait_for_timeout(1300); ap=mx(g,600); ck(f'Station · {tile} : passer coupe le son',av>.002 and ap<av*.06 and ap<.004,(round(av,4),round(ap,5))); g.context.close()
  for tile,son in (('sas','c11'),('goutte','s130'),('reflet','s127'),('nexusos',''),('antre','c84'),('trait','c74')):
    regle({'atelier':tile,'atelier_son':son}); g=ouvrir(); g.goto(U+'/planning'); g.wait_for_timeout(2000); g.mouse.click(5,5); g.evaluate("history.pushState({},'','/atelier');dispatchEvent(new PopStateEvent('popstate'))"); g.wait_for_timeout(300)
    av=0
    for _ in range(70):
      g.wait_for_timeout(60); av=max(av,g.evaluate('__rms()'))
      if av>.004: break
    g.evaluate("()=>{const x=document.querySelector('[data-testid=atelier-dem-passer],.nxs2-passer,.sp-passer,[data-testid=atelier-skip]');x&&x.click()}"); g.wait_for_timeout(1300); ap=mx(g,600); ck(f'Atelier · {tile} : passer coupe le son',av>.002 and ap<max(.0015,av*.08),(round(av,4),round(ap,5))); g.context.close()
  # n'importe quel son : programmé pile (écart entre l'instant voulu et l'instant joué)
  g=ouvrir(); regle({}); g.goto(U+'/planning'); g.wait_for_timeout(2500); g.mouse.click(5,5); random.seed(4); pire=[]
  g.close(); g=ouvrir()
  for tile,ids in (('nxneb',random.sample(sons,6)),('velours',random.sample(sons,5)),('feu',random.sample(sons,4))):
    for s in ids:
      regle({'splash':tile,'splash_son':s}); q=ouvrir(); q.goto(U+'/'); q.wait_for_selector('[data-testid=boot-porte],[data-testid=boot-dem]',timeout=15000)
      if q.query_selector('[data-testid=boot-porte]'): q.click('[data-testid=boot-porte]')
      q.wait_for_timeout(5200)
      r=q.evaluate("s=>{const m=__m.find(x=>x[1]===s),c=__nxCale.find(x=>x.id===s);return m&&c?[c.vise-(m[0]+m[2]*1000),c.pic,c.de]:null}",s); pire.append((s,tile,r)); q.context.close()
  ko=[x for x in pire if not x[2] or abs(x[2][0])>35]; ck('15 sons pris au hasard tombent sur l’image à 35 ms près',not ko,ko or [(x[0],round(x[2][0])) for x in pire])
  # l'entrée d'une Station : son et image partent ensemble
  g=ouvrir(); regle({'univ_futur':'c27'}); g.goto(U+'/planning'); g.wait_for_timeout(2500); g.mouse.click(5,5); g.evaluate("()=>{sessionStorage.setItem('nx_entree',JSON.stringify({style:'futur',title:'Test'}));history.pushState({},'','/');dispatchEvent(new PopStateEvent('popstate'))}"); g.wait_for_timeout(5000)
  print('entrée',g.evaluate("()=>[__nxCale.map(c=>[c.id,c.pic,c.de]),!!document.querySelector('#nxmat')]"))
  g.context.close(); b.close()
regle(st0.get('demarrage') or {}); print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:3])
