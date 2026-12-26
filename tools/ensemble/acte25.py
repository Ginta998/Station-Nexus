"""La une en éventail : l'artiste la choisit, un visiteur passe d'une carte à l'autre (doigt, flèches, carte derrière) et ouvre."""
from base import *
import os,io,base64
from PIL import Image, ImageDraw
W=int(os.environ.get('W','390')); TEL=W<700
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def shot(g,n): g.screenshot(path=f'/tmp/n/{W}_{n}.png')
def tape(g,s): l=g.locator(s).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(timeout=9000); g.wait_for_timeout(700)
def deb():
    im=Image.new('RGB',(800,1200),(40,60,110)); d=ImageDraw.Draw(im); d.ellipse((200,120,600,520),fill=(240,190,140)); d.rectangle((120,560,680,1200),fill=(235,235,230)); d.rectangle((360,560,440,1100),fill=(230,140,20)); o=io.BytesIO(); im.save(o,'JPEG'); return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
def large(n):
    im=Image.open(f'/home/claude/station-nexus/frontend/src/assets/decors/{n}/full.webp').convert('RGB'); im.thumbnail((1600,1600)); o=io.BytesIO(); im.save(o,'JPEG',quality=85); return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
def va(g,n): tape(g,f'[data-testid=une-point] >> nth={n-1}')
DEV="()=>document.querySelector('.evt-c.devant')?.getAttribute('aria-label')||''"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); H=844 if TEL else 900
  c=[api('brichel',None,'POST','/creations',{"title":t,"category":"series","launch_type":"episodes","tagline":g,**x})['id'] for t,g,x in (
    ("S.A.M : Service après mort","Une série verticale sur l'au-delà administratif.",{"poster":deb()}),("Les Falaises","Un court métrage au bord du monde.",{"bg_image":large('hiver-006')}),("Le Pic noir","Un album à écouter dehors.",{"bg_image":large("hiver-001"),"category":"musique","launch_type":"tracks"}),("Sans image","Rien qu'un titre.",{}))]
  s=api('brichel',None,'GET','/settings'); s['featured_ids']=c; s['une']={'forme':'affiche','defaut':60,'slides':{},'annonces':[]}; api('brichel',None,'PUT','/settings',s)
  A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); V=page(b,'Marie','marie',tel=TEL,W=(W,H)); E=[]; V.on('pageerror',lambda e:E.append(str(e))); V.on('console',lambda m:m.type=='error' and 'nest' in m.text and E.append(m.text[:300]))
  A.goto(U+'/'); A.wait_for_selector('.evt',timeout=60000); A.wait_for_timeout(2500); ok('l ancienne Affiche devient l éventail',A.locator('.evt').count()==1); A.locator('.evt').scroll_into_view_if_needed(); shot(A,'a1')
  tape(A,'[data-testid=une-regler]'); A.wait_for_timeout(600); print('   ',A.locator('[data-testid=une-reglages]').inner_text()[-420:].replace('\n',' | ')); A.evaluate("()=>document.querySelector('.une-g').scrollIntoView()"); A.wait_for_timeout(300); shot(A,'a2')
  tape(A,'.une-g button:has-text("Écran")'); A.wait_for_timeout(900); ok('Écran revient',A.locator('.evt').count()==0); tape(A,'.une-g button:has-text("Éventail")'); A.wait_for_timeout(1200); ok('trois présentations',A.locator('.une-g .une-seg').first.locator('button').count()==4)
  ok('gardé par le serveur',api('brichel',None,'GET','/settings')['une'].get('forme')=='eventail')
  V.goto(U+'/'); V.wait_for_selector('.evt',timeout=60000); V.wait_for_timeout(2500); V.locator('.evt').scroll_into_view_if_needed(); V.evaluate("()=>{const y=document.querySelector('.evt').getBoundingClientRect().top;scrollBy(0,y-90)}"); V.wait_for_timeout(500); shot(V,'b1'); ok('un point par création',V.locator('[data-testid=une-point]').count()==4); ok('S.A.M devant','S.A.M' in V.evaluate(DEV))
  r=V.evaluate("()=>{const b=document.querySelector('.evt-c.devant b'),c=b.closest('.evt-c').getBoundingClientRect(),r=b.getBoundingClientRect(),i=b.closest('.evt-c').querySelector('img')?.getBoundingClientRect();return [r.top>c.top&&r.bottom<c.bottom&&b.scrollWidth<=b.clientWidth+1,!i||r.right<=i.left+1,document.documentElement.scrollWidth<=innerWidth+1,[...document.querySelectorAll('.evt-c:not(.loin)')].every(e=>{const q=e.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth})]}"); ok(f'titre entier, à côté de l image, rien ne dépasse {r}',all(r))
  va(V,2); ok('suivante','Falaises' in V.evaluate(DEV)); shot(V,'b2')
  (V.locator('[data-testid=une-point]').nth(2).tap() if TEL else V.locator('[data-testid=une-apres]').click()); V.wait_for_timeout(130); shot(V,'b3'); V.wait_for_timeout(700); ok('troisième','Pic noir' in V.evaluate(DEV)); shot(V,'b4'); va(V,4); shot(V,'b4b'); va(V,3)
  q=V.evaluate("()=>{const r=document.querySelector('.evt-c.avant').getBoundingClientRect();return [r.left+4,r.top+r.height/2]}"); (V.touchscreen.tap if TEL else V.mouse.click)(*q); V.wait_for_timeout(700); ok('toucher la carte derrière y revient','Falaises' in V.evaluate(DEV))
  if TEL:
    V.evaluate("()=>{const e=document.querySelector('.evt-c.devant'),T=(x)=>new Touch({identifier:1,target:e,clientX:x,clientY:300});e.dispatchEvent(new TouchEvent('touchstart',{touches:[T(280)],changedTouches:[T(280)],bubbles:true}));e.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T(120)],bubbles:true}))}"); V.wait_for_timeout(700); ok('au doigt','Pic noir' in V.evaluate(DEV)); V.wait_for_timeout(500); va(V,2)
  V.evaluate("()=>{document.documentElement.classList.toggle('x')}"); a=V.url; tape(V,'.evt-c.devant'); V.wait_for_timeout(3500); ok('la carte ouvre sa page',V.url!=a or V.locator('.nx-start,[class*=lance]').count()>0); print('   ',V.url); shot(V,'b5')
  # la bande-annonce, une annonce, douze créations, et un thème clair
  s=api('brichel',None,'GET','/settings'); s['featured_ids']=c; s['une']={'forme':'eventail','defaut':60,'slides':{c[1]:{'yt':'https://youtu.be/aqz-KE-bpKQ','mode':'extrait'}},'annonces':[{'id':'an-essai1','sur':'Nouvel épisode','titre':'Épisode 3, demain à 20 h','message':'Le guichet ferme plus tôt que prévu.'}],'rang':['an-essai1',*c]}; api('brichel',None,'PUT','/settings',s)
  C=page(b,'Clair','marie',tel=TEL,W=(W,H)); C.add_init_script("localStorage.setItem('sx_theme','albatre')"); C.on('pageerror',lambda e:'localStorage' in str(e) or E.append(str(e))); C.goto(U+'/'); C.wait_for_selector('.evt',timeout=60000); C.wait_for_timeout(2500); C.evaluate("()=>{const y=document.querySelector('.evt').getBoundingClientRect().top;scrollBy(0,y-90)}"); C.wait_for_timeout(500); ok('une annonce devant','Épisode 3' in C.evaluate(DEV)); shot(C,'c1')
  va(C,3); C.wait_for_timeout(900); ok('la bande-annonce est dans la carte',C.locator('.evt-c.devant iframe').count()==1); shot(C,'c2'); ok('un seul lecteur',C.locator('.evt iframe').count()==1); va(C,2); shot(C,'c3')
  print(len(E),'erreurs',E[:3])
