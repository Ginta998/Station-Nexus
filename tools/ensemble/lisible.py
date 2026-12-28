# la lisibilité, mesurée sur l'écran : chaque texte de la page comparé à ce qui est vraiment derrière lui
from base import *
import io,itertools,collections; from PIL import Image
I=lambda i:f'[data-testid={i}]'; W=(1000,1000)
EL="""()=>{const o=[];const R=document.querySelector('.ax-stage').getBoundingClientRect();const w=document.createTreeWalker(document.querySelector('.ax-stage'),NodeFilter.SHOW_TEXT);const vus=new Set();let n;while(n=w.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(vus.has(e))continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getClientRects()[0];if(!b||b.width<6||b.height<6||b.top<R.top||b.bottom>R.bottom||b.left<0||b.right>innerWidth)continue;const top=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(!top||!(top===e||e.contains(top)||top.contains(e)))continue;const c=getComputedStyle(e);let op=1;for(let x=e;x&&x!==document.body;x=x.parentElement)op*=+getComputedStyle(x).opacity;if(op<.05||c.visibility=='hidden')continue;if(e.closest('.k-cover,.ax-fig,[aria-hidden=true] .lb-face.k-cover'))continue;vus.add(e);o.push({t:n.data.trim().slice(0,24),k:e.tagName+'.'+String(e.className).split(' ')[0]+'<'+e.parentElement.tagName,c:c.color,fs:parseFloat(c.fontSize),fw:+c.fontWeight,op,clip:c.webkitTextFillColor,b:[b.left,b.top,b.right,b.bottom]});if(e.matches('p.first')){o[o.length-1].saute=1;const f=getComputedStyle(e,'::first-letter');o.push({t:'lettrine',k:'lettrine',c:f.color,fs:parseFloat(f.fontSize),fw:600,op,b:[b.left,b.top,b.right,b.bottom]})}}return o}"""
def lum(c):
  f=lambda v:(v/255)/12.92 if v/255<=.03928 else ((v/255+.055)/1.055)**2.4
  return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])
def ctr(a,b):
  x,y=lum(a),lum(b); return (max(x,y)+.05)/(min(x,y)+.05)
def mesurer(g,nom,faux):
  im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); n=0
  for e in g.evaluate(EL):
    x0,y0,x1,y1=[int(v) for v in e['b']]; x0=min(x0+110,x1-40) if e.get('saute') else x0; z=im.crop((max(0,x0-3),max(0,y0-3),x1+3,y1+3)); z=z.quantize(12).convert('RGB') if z.width>2 and z.height>2 else z
    cs=[float(v) for v in e['c'].replace('rgba(','').replace('rgb(','').replace('color(srgb ','').rstrip(')').replace('/',' ').replace(',',' ').split()]
    if e['c'].startswith('color('): cs=[v*255 for v in cs[:3]]+cs[3:]
    if len(cs)>3 and cs[3]==0: continue
    R=im.crop((max(0,x0-14),max(0,y0-10),min(im.width,x0+min(x1-x0,220)+14),y1+10)); R=R.quantize(24).convert('RGB'); L=collections.Counter(R.getdata()).most_common(24); n_=sum(v for _,v in L); loin=[(p,v) for p,v in L if sum(abs(p[i]-cs[i]) for i in range(3))>60] or L; fond=loin[0][0]; a=e['op']*(cs[3] if len(cs)>3 else 1); c=[cs[i]*a+fond[i]*(1-a) for i in range(3)]
    gros=e['fs']>=24 or (e['fs']>=18.6 and e['fw']>=700); r=ctr(c,fond); n+=1
    if r<(3 if gros else 4.35): faux.append((nom,e['k'],e['t'],round(r,1)))
    if e['fs']<12: faux.append((nom,e['k'],e['t'],f"{e['fs']}px"))
  return n
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'lis','brichel',tel=False,W=W); g.on('dialog',lambda d:d.accept()); F=[]; tot=0; cas=0
  conf=json.dumps
  def lire(k,cf={}):
    g.goto(U+'/'); g.evaluate("c=>localStorage.setItem('nx-alex-cf',JSON.stringify(c))",{"lh":"m",**cf}); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(3500); g.evaluate("k=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',book:k})",k); g.wait_for_selector('.ax-reader',timeout=30000); g.wait_for_timeout(3500)
    for _ in range(2): g.keyboard.press('ArrowRight'); g.wait_for_timeout(1300)
  # 1. un livre : tous les styles, puis tous les papiers et toutes les textures
  lire('art-de-la-guerre'); T(g,'alex-fix'); T(g,'alex-pages'); g.wait_for_selector(I('les-pages')); T(g,'lp-style'); g.wait_for_timeout(800)
  st=[x.replace('lp-style-','') for x in g.locator('[data-testid^=lp-style-]').evaluate_all("L=>L.map(e=>e.dataset.testid)")]
  pap=['blanc','kraft','sepia','ardoise','nuit'] if '-v' not in sys.argv else ['kraft']
  for s in st:
    T(g,'lp-style'); g.locator(I('lp-style-'+s)).evaluate("e=>e.click()"); g.wait_for_timeout(600); tot+=mesurer(g,s,F); cas+=1; T(g,'lp-couleur')
    for p in pap: g.locator(I('lp-tone-'+p)).evaluate("e=>e.click()"); g.wait_for_timeout(450); tot+=mesurer(g,s+'+'+p,F); cas+=1
  T(g,'lp-couleur'); g.locator(I('lp-tone-kraft')).evaluate("e=>e.click()"); T(g,'lp-texture'); g.locator(I('lp-tex-scan')).evaluate("e=>e.click()"); g.wait_for_timeout(700); g.screenshot(path='/tmp/n/li_scan.png'); g.locator(I('lp-tex-sand')).evaluate("e=>e.click()"); T(g,'lp-texture'); tx=g.locator('[data-testid^=lp-tex-]').evaluate_all("L=>L.map(e=>e.dataset.testid)")
  for p in ('creme','kraft','nuit'):
    T(g,'lp-couleur'); g.locator(I('lp-tone-'+p)).evaluate("e=>e.click()"); T(g,'lp-texture')
    for t in tx: g.locator(I(t)).evaluate("e=>e.click()"); g.wait_for_timeout(450); tot+=mesurer(g,p+'+'+t[7:],F); cas+=1
  print('livre',cas,'cas',tot,'textes',len(F),'à revoir')
  # 2. le Codex : chaque matière, chaque cœur
  n0=len(F)
  for m in ('lames','fume','cristal','strates','ceram','holo','circuit'):
    c=api('brichel','','GET','/atelier/config'); al=(c.get('alexandrie') or {}) if isinstance(c,dict) else {}
    r=api('brichel','','PUT','/atelier/config',{"alexandrie":{**al,"spines":{"dark-souls":{"format":"codex","codex":m}}}}); lire('dark-souls')
    if f'cxt-{m}' not in g.locator('.ax-reader').get_attribute('class'): print('matière pas posée',m,g.locator('.ax-reader').get_attribute('class')[:200])
    tot+=mesurer(g,'codex '+m,F); cas+=1; T(g,'alex-fix'); T(g,'alex-pages'); g.wait_for_timeout(500)
    for co in g.locator('[data-testid^=lp-cxPage-]').evaluate_all("L=>L.map(e=>e.dataset.testid)")[1:]:
      g.locator(f'[data-testid="{co}"]').evaluate("e=>e.click()"); g.wait_for_timeout(300); tot+=mesurer(g,f'codex {m}+{co[10:]}',F); cas+=1
    g.screenshot(path=f'/tmp/n/li_{m}.png')
  print('codex',len(F)-n0)
  # 3. le confort du lecteur
  n0=len(F)
  for bg in ('clair','sepia','nuit'):
    for k in ('art-de-la-guerre','dark-souls','miyazaki','bloodborne'): lire(k,{"bg":bg}); tot+=mesurer(g,f'Aa {bg} {k}',F); cas+=1; g.screenshot(path=f'/tmp/n/li_{bg}_{k}.png')
  print('confort',len(F)-n0); print(cas,'cas,',tot,'textes mesurés,',len(F),'à revoir')
  G=collections.defaultdict(list); [G[(k,t if isinstance(r,str) else '')].append((nom,r)) for nom,k,t,r in F]
  for k,v in sorted(G.items(),key=lambda x:-len(x[1]))[:20]: print(len(v),k,v[:7])
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
