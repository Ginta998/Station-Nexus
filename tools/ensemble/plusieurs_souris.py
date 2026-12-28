# plusieurs mains à la fois : Lina, Omar et l'hôte dessinent en même temps sur la même feuille ; aucun trait mélangé, aucun perdu
from base import *
I=lambda i:f'[data-testid={i}]'
def fr(g,mod): return next(f for f in g.frames if f'/modules/{mod}/' in f.url)
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); S='ada-okonkwo'; K=[api('ada',S,'POST','/admin/voyage-lien',{"prenom":n,"niveau":v,"duree":"30j","acces":"cles"}) for n,v in (('Lina','ensemble'),('Omar','ensemble'),('Zoé','coulisses'))]
  for k in K: api(None,S,'POST','/voyage/tampon',{},{'X-Visa':k['cle']})
  os_(A,S); G=[]
  for k in K:
    g=page(b,k['user_name'],None,W=(1280,800)); g.goto(f"{U}/{S}/voyage/v/{k['cle']}"); g.wait_for_selector(I('vt-direct'),timeout=60000); G.append(g)
  L,O,Z=G; A.wait_for_function("()=>document.querySelectorAll('.esc-p').length===3",timeout=30000); T(A,'escouade-ouvrir'); A.wait_for_timeout(500); A.screenshot(path='/tmp/n/ps_1.png')
  z=A.locator(I('esc-'+K[2]['id'])); ok('Zoé, « Confident » : pas de main possible, son visa est écrit','Visa Confident' in z.inner_text() and z.locator('[data-testid^=esc-main]').count()==0)
  T(A,'esc-tous'); [ (g.wait_for_selector(I('vt-regarder'),timeout=30000),T(g,'vt-regarder')) for g in G]; [g.wait_for_selector('.cp-ecran.main',timeout=30000) for g in (L,O)]; ok('La main à tous : Lina et Omar l’ont, pas Zoé',Z.locator('.cp-ecran.main').count()==0); A.wait_for_timeout(600); A.screenshot(path='/tmp/n/ps_2.png'); A.keyboard.press('Escape')
  A.evaluate("window.dispatchEvent(new CustomEvent('nx-cote',{detail:'carnet'}))"); A.wait_for_timeout(4000); C=fr(A,'carnet'); C.get_by_text('Ton premier carnet').click(); C.wait_for_timeout(1200); C.get_by_role('button',name='Créer',exact=True).click(); C.wait_for_timeout(3500)
  if not C.evaluate("()=>!!document.querySelector('.stage')?.offsetParent"):
    for t in ('Ouvrir','Dessiner','Continuer'):
      l=C.locator('button:visible',has_text=t)
      if l.count(): l.first.click(); C.wait_for_timeout(3000); break
  C.evaluate("()=>{try{E.tool='dessin'}catch(e){}}"); st=C.evaluate("()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); fb=A.evaluate("()=>{const r=[...document.querySelectorAll('iframe')].find(i=>i.src.includes('/modules/carnet/')).getBoundingClientRect();return [r.left,r.top]}")
  C.evaluate("()=>{window.__ev=[];const n=document.querySelector('.stage').parentElement;['pointerdown','pointermove','pointerup'].forEach(k=>n.addEventListener(k,e=>{if(k!=='pointermove'||e.buttons)window.__ev.push([k[7],Math.round(e.clientY)])},true))}")
  bande=lambda q:.18+.14*q
  def pt(q,i): return fb[0]+st[0]+st[2]*(.2+.6*i/40), min(860,fb[1]+st[1]+st[3]*bande(q))
  sc={g:g.evaluate("()=>{const c=document.querySelector('.cp-scene').getBoundingClientRect();return [c.left,c.top,c.width/1440]}") for g in (L,O)}
  def m(g,q,i): x,y=pt(q,i); s=sc.get(g); g.mouse.move(*((s[0]+x*s[2],s[1]+y*s[2]) if s else (x,y)))
  L.wait_for_timeout(2500); m(L,0,0); m(O,1,0); m(A,2,0); L.mouse.down(); O.mouse.down()
  for i in range(1,41):
    m(L,0,i); m(O,1,i)
    if i==12: A.mouse.down()
    if 12<i<=30: m(A,2,i)
    if i==30: A.mouse.up()
  A.wait_for_timeout(500); O.screenshot(path='/tmp/n/ps_3.png'); L.mouse.up(); O.mouse.up(); A.wait_for_timeout(2500); ev=C.evaluate("()=>window.__ev"); Y=[fb[1]*0+st[1]+st[3]*bande(q) for q in (0,1,2)]
  qui=lambda y:min(range(3),key=lambda q:abs(Y[q]-y)); traits=[]; cur=None; mel=0
  for k,y in ev:
    if k=='d': mel+=cur is not None; cur=[qui(y),0]
    elif k=='m' and cur: mel+=qui(y)!=cur[0]; cur[1]+=1
    elif k=='u' and cur: traits.append(tuple(cur)); cur=None
  print('traits (qui, points) :',traits,'mélanges',mel); ok('aucun trait mélangé',mel==0 and cur is None); ok('chacun a dessiné',{t[0] for t in traits}=={0,1,2}); n=[sum(t[1] for t in traits if t[0]==q) for q in (0,1,2)]; print('points par personne',n); ok('rien de perdu chez les invités',n[0]>=30 and n[1]>=30); ok('l’hôte n’attend pas : un seul trait, entier',[t for t in traits if t[0]==2]!=[] and len([t for t in traits if t[0]==2])==1)
  A.screenshot(path='/tmp/n/ps_4.png'); O.screenshot(path='/tmp/n/ps_5.png')
  T(A,'escouade-ouvrir'); T(A,'esc-tous'); L.wait_for_timeout(1200); ok('Reprendre à tous',L.locator('.cp-ecran.main').count()+O.locator('.cp-ecran.main').count()==0); n0=len(C.evaluate("()=>window.__ev")); m(L,0,3); L.mouse.down(); m(L,0,20); L.mouse.up(); L.wait_for_timeout(900); ok('sans la main, plus rien ne se dessine',len(C.evaluate("()=>window.__ev"))==n0)
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
