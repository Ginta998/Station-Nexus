# la barre d'appel hors du bureau : elle ne couvre aucun bouton (téléphone et ordinateur), et suit dans une appli en plein écran
import base; base.U="https://station.test:8443"
from base import *
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS+["--ignore-certificate-errors","--disable-dev-shm-usage"]); nc=b.new_context; b.new_context=lambda **k: nc(**k,service_workers='block')
  k=api('brichel','','POST','/admin/voyage-lien',{"prenom":'Lina',"niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'','POST','/voyage/tampon',{},{'X-Visa':k['cle']})
  L=page(b,'Lina',None); L.goto(f"{U}/voyage/v/{k['cle']}"); L.wait_for_selector(I('vt-direct'),timeout=60000)
  for n,W in (('t',(360,780)),('p',(1440,900))):
    A=page(b,n,'brichel',tel=n=='t',W=W); A.context.grant_permissions(['microphone'],origin=U); A.goto(U+'/atelier'); A.wait_for_selector(I('voc-entrer'),timeout=60000); A.wait_for_timeout(3000); T(A,'voc-entrer'); A.wait_for_selector(I('voc-micro'))
    if n=='t':
      A.evaluate("()=>[...document.querySelectorAll('.nxo-dock button')].find(e=>/Applis/.test(e.textContent)).click()"); A.wait_for_timeout(1300); A.evaluate("()=>{const w=document.querySelector(`.nxo-tout [data-k='carnet']`);(w.matches('button')?w:w.querySelector('button')||w).click()}"); A.wait_for_timeout(3500); print('appli plein écran : barre',A.locator(I('vocal-suivi')).count(),'| en haut',A.evaluate("()=>{const x=document.querySelector('.nxo-haut [data-testid=vocal]')?.getBoundingClientRect();return x&&x.top}")); A.screenshot(path='/tmp/n/ve_app.png')
    A.evaluate("()=>dispatchEvent(new CustomEvent('nx-aller',{detail:'/'}))"); A.wait_for_timeout(4000)
    r=A.evaluate("""()=>{const v=document.querySelector('.voc-suivi');if(!v)return 'absente';const R=v.getBoundingClientRect();return [...document.querySelectorAll('button,a')].filter(e=>{if(v.contains(e))return false;let p=e,fx=false;while(p&&p!==document.body){if(/fixed|sticky/.test(getComputedStyle(p).position)){fx=true;break}p=p.parentElement}if(!fx)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&s.visibility!=='hidden'&&s.pointerEvents!=='none'&&r.left<R.right&&r.right>R.left&&r.top<R.bottom&&r.bottom>R.top}).map(e=>e.getAttribute('aria-label')||e.textContent.slice(0,30))}"""); ok(f'{n} : la barre ne couvre aucun bouton fixe {r}',r==[]); A.screenshot(path=f'/tmp/n/ve_{n}.png'); T(A,'voc-raccrocher'); A.wait_for_timeout(600); A.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
