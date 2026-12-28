# l'escouade : un hôte et cinq invités, ce que chacun fait, la main donnée et reprise, deux souris
import os
from base import *
I=lambda i:f'[data-testid={i}]'; TEL=os.environ.get('TEL')=='1'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); K=[api('brichel','','POST','/admin/voyage-lien',{"prenom":n,"niveau":"ensemble","duree":"30j","acces":"cles"}) for n in ('Lina','Omar','Zoé','Sacha','Ines-Marie')]
  for k in K: api(None,'','POST','/voyage/tampon',{},{'X-Visa':k['cle']})
  A=page(b,'Brichel','brichel',tel=TEL,W=(412,915) if TEL else (1440,900)); A.goto(U+'/atelier'); A.wait_for_selector(I('nxos-dock')); A.wait_for_timeout(4000); ok('seul : aucune rangée',A.locator(I('escouade')).count()==0)
  G=[]
  def entre(k,tel=False):
    g=page(b,k['user_name'],None,tel=tel,W=(412,915) if tel else (1280,800)); g.goto(f"{U}/voyage/v/{k['cle']}"); g.wait_for_selector(I('vt-direct'),timeout=60000); G.append(g); return g
  L=entre(K[0]); O=entre(K[1],True); A.wait_for_selector(I('escouade'),timeout=30000); A.wait_for_timeout(2500); print(A.get_attribute(I('escouade-ouvrir'),'aria-label')); A.screenshot(path='/tmp/n/es_1.png'); L.screenshot(path='/tmp/n/es_l.png'); O.screenshot(path='/tmp/n/es_o.png')
  t=time.time(); T(O,'vt-video') if O.locator(I('vt-video')).count() else None; A.wait_for_function("()=>/Omar, regarde la vidéo/.test(document.querySelector('[data-testid=escouade-ouvrir]').getAttribute('aria-label'))",timeout=15000); print('état vu en',round(time.time()-t,1),'s'); ok('ce que fait Omar se voit',True)
  A.evaluate("()=>document.querySelector('[data-testid=escouade-ouvrir]').click()"); A.wait_for_timeout(500); A.screenshot(path='/tmp/n/es_2.png')
  T(A,f"esc-main-{K[0]['id']}"); L.wait_for_selector(I('vt-regarder'),timeout=30000); T(L,'vt-regarder'); L.wait_for_selector('.cp-ecran.main',timeout=30000); ok('donner la main montre l’écran et la passe',True); A.wait_for_timeout(1500); A.screenshot(path='/tmp/n/es_3.png'); print(A.get_attribute(I('escouade-ouvrir'),'aria-label'))
  L.mouse.move(500,400); L.mouse.move(520,420); L.wait_for_timeout(700); ok('la souris de Lina se voit chez moi',A.locator('.cp-cur').count()==1); L.screenshot(path='/tmp/n/es_4.png')
  T(A,f"esc-main-{K[0]['id']}") if A.locator(I('escouade-panneau')).count() else (T(A,'escouade-ouvrir'),T(A,f"esc-main-{K[0]['id']}")); L.wait_for_function("()=>!document.querySelector('.cp-ecran.main')",timeout=9000); ok('la main se reprend',True)
  coul=lambda: A.evaluate("()=>[...document.querySelectorAll('.esc-p')].map(x=>x.querySelector('.esc-t b').textContent+x.style.getPropertyValue('--c'))"); c0=coul(); A.keyboard.press('Escape'); [entre(k) for k in K[2:]]; A.wait_for_timeout(3000); A.screenshot(path='/tmp/n/es_5.png'); c1=coul(); ok('chacun garde sa couleur, et elles sont différentes',set(c0)<=set(c1) and len({x[x.index('#'):] for x in c1})==5); r=A.evaluate("()=>{const h=document.querySelector('.nxo-haut'),R=[...h.children].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());let c=0;for(let i=1;i<R.length;i++)if(R[i].left<R[i-1].right-1)c++;return [c,h.scrollWidth-h.clientWidth]}"); ok(f'la barre du haut tient à six {r}',r[0]==0 and r[1]<=0)
  T(A,'escouade-ouvrir'); A.wait_for_timeout(500); A.screenshot(path='/tmp/n/es_6.png'); ok('six personnes listées',A.locator('.esc-f li').count()==6)
  T(A,'esc-inviter'); A.wait_for_timeout(900); ok('Inviter ouvre l’invitation',A.locator('[data-testid^=iv-]').count()>0); 
  c=api('brichel','','GET','/settings'); print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
