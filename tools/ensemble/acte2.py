from base import *
import math
def dedans(g,js): return g.evaluate("(js)=>{const f=[...document.querySelectorAll('.cp-rep:not(.attend) iframe')].pop();return new Function('d','w',js)(f.contentDocument,f.contentWindow)}",js)
def fr(g,mod): return next(f for f in g.frames if f'/modules/{mod}/' in f.url)
ENC="const c=[...I.contentDocument.querySelectorAll('.stage canvas')];let n=0;for(const k of c){try{const x=k.getContext('2d').getImageData(0,0,k.width,k.height).data;for(let i=3;i<x.length;i+=4)if(x[i]>40&&x[i-3]+x[i-2]+x[i-1]<300)n++}catch(e){}}return n"
def encre_chez(g):
  # ce qui se VOIT : on photographie la page rejouée, et on compte le sombre sur le papier clair
  import io; from PIL import Image; im=Image.open(io.BytesIO(g.screenshot())).convert('L').crop((480,130,830,420)); px=list(im.getdata()); return sum(1 for v in px if v<110) if sum(1 for v in px if v>180)>len(px)*.6 else -1
def encre_ici(C): return C.evaluate("()=>{const I={contentDocument:document};"+ENC+"}")
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); L=page(b,'Lina',W=(1280,800))
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']}); pid=v['id']
  os_(A,'ada-okonkwo'); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); A.wait_for_selector('.rei-b.gens .la',timeout=30000); T(A,'cp-bouton'); T(A,'cp-montrer'); A.wait_for_timeout(500); T(A,'cp-fermer')
  T(L,'vt-regarder'); L.wait_for_selector('.cp-rep:not(.attend) iframe',timeout=30000)
  A.evaluate("window.dispatchEvent(new CustomEvent('nx-cote',{detail:'carnet'}))"); A.wait_for_timeout(4000); C=fr(A,'carnet')
  C.get_by_text('Ton premier carnet').click(); C.wait_for_timeout(1200); C.get_by_role('button',name='Créer',exact=True).click(); C.wait_for_timeout(3500); shot(A,'c1')
  if not C.evaluate("()=>!!document.querySelector('.stage')?.offsetParent"):
    print(C.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>(e.innerText||e.title||'').trim().slice(0,24)).slice(-26)"))
    for t in ('Ouvrir','Dessiner','Continuer'):
      l=C.locator('button:visible',has_text=t)
      if l.count(): l.first.click(); C.wait_for_timeout(3000); break
  st=C.evaluate("()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); fb=A.evaluate("()=>{const r=[...document.querySelectorAll('iframe')].find(i=>i.src.includes('/modules/carnet/')).getBoundingClientRect();return [r.left,r.top]}"); X0,Y0=fb[0]+st[0],fb[1]+st[1]; print('page',st)
  C.evaluate("()=>{try{E.tool='dessin'}catch(e){}}")
  def pt(i,ox=0): return X0+st[2]*(.25+.5*i/40)+ox, min(860,Y0+st[3]*.25+40*math.sin(i/4))
  C.evaluate("()=>{window.__mv=0;document.querySelector('.stage').parentElement.addEventListener('pointermove',e=>{window.__mv+=(e.getCoalescedEvents?.().length||1)},true)}")
  n0=encre_chez(L); a0=encre_ici(C); A.mouse.move(*pt(0)); A.mouse.down(); vus=[]
  for i in range(41): A.mouse.move(*pt(i)); A.wait_for_timeout(45); 
  pend=encre_chez(L); A.mouse.up(); A.wait_for_timeout(1200); fin=encre_chez(L); mv=C.evaluate("()=>window.__mv||0"); print('gestes reçus par le carnet',mv); print('encre: avant',n0,'pendant',pend,'après',fin,'chez Ada',a0,encre_ici(C)); ok('Lina voit le trait se dessiner pendant le geste',pend>40); ok('et le trait fini',fin>60); shot(L,'c2'); shot(A,'c2A')
  # la main
  T(L,'cp-demander'); A.wait_for_timeout(800); shot(A,'c3'); T(A,'cp-bouton'); T(A,f'cp-passer-{pid}'); T(A,'cp-fermer'); L.wait_for_selector('.cp-ecran.main'); A.wait_for_timeout(500)
  s=L.evaluate("()=>{const c=document.querySelector('.cp-scene').getBoundingClientRect(),k=c.width/1440;return [c.left,c.top,k]}"); 
  def lp(i): x,y=pt(i); return s[0]+x*s[2], s[1]+(y+90)*s[2]
  a1=encre_ici(C); L.mouse.move(*lp(0)); L.mouse.down()
  for i in range(41): L.mouse.move(*lp(i)); L.wait_for_timeout(30)
  L.mouse.up(); L.wait_for_timeout(1500); a2=encre_ici(C); print('chez Ada',a1,'->',a2); ok("Lina dessine dans le carnet d'Ada",a2>a1+80); shot(A,'c4'); shot(L,'c4L')
  # hors de l'artefact, la main ne fait rien
  L.mouse.click(s[0]+118*s[2],s[1]+850*s[2]); A.wait_for_timeout(700); ok("la main n'atteint pas le bureau",A.locator('.nxo-geste').count()==0)
  T(A,'cp-reprendre'); L.wait_for_timeout(700); ok('Ada reprend la main',L.locator('.cp-ecran.main').count()==0)
  # échecs
  A.evaluate("window.dispatchEvent(new CustomEvent('nx-cote',{detail:'arcade'}))"); A.wait_for_timeout(3500); shot(A,'e0'); print([x for x in A.evaluate("[...document.querySelectorAll('[data-testid^=arcade-]')].map(e=>e.dataset.testid)")][:30])
  C.locator('button:visible').first.click(); A.wait_for_timeout(1500); A.evaluate("document.querySelectorAll('.nxo-fen .x,.nxo-fen [aria-label=Fermer]').forEach(e=>e.closest('.nxo-fen')?.querySelector('iframe[src*=carnet]')&&e.click())"); A.wait_for_timeout(900); T(A,'arcade-jeu-echecs'); A.wait_for_timeout(6000); G=fr(A,'jeux'); shot(A,'e1'); print(G.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>(e.dataset.k||'')+':'+e.innerText.replace(/\\n/g,' ').slice(0,30))"))
  G.locator('[data-k=duel]').click(); A.wait_for_timeout(1500); shot(A,'e2'); print(G.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.innerText.replace(/\\n/g,' ').slice(0,30))"))
  G.locator('button',has_text='À deux').first.click(); A.wait_for_timeout(300); G.locator('button',has_text='Commencer').click(); A.wait_for_timeout(4500); shot(A,'e3')
  def cases(): return G.evaluate("()=>[...document.querySelectorAll('.ep-c')].map(e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})")
  def ja(c): # chez Ada, avec la souris
    f=A.evaluate("()=>{const r=[...document.querySelectorAll('iframe')].find(i=>i.src.includes('/modules/jeux/')).getBoundingClientRect();return [r.left,r.top]}"); x,y=cases()[(8-int(c[1]))*8+'abcdefgh'.index(c[0])]; return f[0]+x,f[1]+y
  def pos(): return G.evaluate("()=>[...document.querySelectorAll('.ep-c')].length+'|'+[...document.querySelectorAll('.ep *')].map(e=>e.className+(e.getAttribute('style')||'')).join('').length+'|'+document.querySelector('.ep').innerHTML.length") 
  def joueA(d,v): A.mouse.click(*ja(d)); A.wait_for_timeout(250); A.mouse.click(*ja(v)); A.wait_for_timeout(1300)
  def joueL(d,v):
    s=L.evaluate("()=>{const c=document.querySelector('.cp-scene').getBoundingClientRect();return [c.left,c.top,c.width/1440]}")
    for k in (d,v): x,y=ja(k); L.mouse.click(s[0]+x*s[2],s[1]+y*s[2]); L.wait_for_timeout(500)
    L.wait_for_timeout(1300)
  T(A,'cp-bouton'); T(A,f'cp-passer-{pid}'); T(A,'cp-fermer'); L.wait_for_selector('.cp-ecran.main')
  coups=[('A','e2','e4'),('L','e7','e5'),('A','g1','f3'),('L','b8','c6'),('A','f1','c4'),('L','g8','f6')]
  for q,d,v in coups: (joueA if q=='A' else joueL)(d,v)
  shot(A,'e4'); L.wait_for_timeout(600); shot(L,'e4L'); print(G.evaluate("()=>document.body.innerText.slice(0,400)").replace('\n',' | '))
  b.close()
print(len(ERR),'erreurs')
