from base import *
import os,mimetypes
EJ='/home/claude/reel/ejs/emulatorjs-emulatorjs-4.2.3/package/data/'; CO='/home/claude/reel/ejs/emulatorjs-core-fceumm-4.2.3/package/'
def ejs(r):
  q=r.request.url.split('/stable/data/')[1].split('?')[0]; f=EJ+q
  if q.startswith('cores/') and not os.path.isfile(f): f=CO+q[6:]
  if os.path.isfile(f): r.fulfill(status=200,body=open(f,'rb').read(),content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream',headers={'Access-Control-Allow-Origin':'*'})
  else: r.fulfill(status=404,body='')
def dedans(g,js): return g.evaluate("(js)=>{const f=[...document.querySelectorAll('.cp-rep:not(.attend) iframe')].pop();return new Function('d','w',js)(f.contentDocument,f.contentWindow)}",js)
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS+['--use-gl=swiftshader','--enable-unsafe-swiftshader']); A=page(b,'Ada','ada'); A.route('https://cdn.emulatorjs.org/**',ejs); L=page(b,'Lina',W=(1280,800))
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']}); pid=v['id']
  os_(A,'ada-okonkwo'); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); A.wait_for_selector('.h-cp.monde',timeout=30000)
  A.evaluate("window.dispatchEvent(new CustomEvent('nx-cote',{detail:'arcade'}))"); A.wait_for_timeout(2500); T(A,'arcade-add'); A.wait_for_timeout(1200); shot(A,'g0')
  A.locator('[data-testid=arcade-add-panel] input[type=file]:not([accept*="image"])').last.set_input_files('/home/claude/reel/deux.nes'); A.wait_for_timeout(1200); T(A,'arcade-files-send'); A.wait_for_timeout(4000); shot(A,'g1')
  I=[x for x in A.evaluate("[...document.querySelectorAll('[data-testid^=arcade-]')].map(e=>e.dataset.testid)") if 'jeu' not in x]; print(I)
  c=[x for x in I if x.startswith('arcade-game') or x.startswith('arcade-play')]
  if c: T(A,c[0]); A.wait_for_timeout(2500); shot(A,'g2'); print([x for x in A.evaluate("[...document.querySelectorAll('[data-testid^=arcade-]')].map(e=>e.dataset.testid)") if 'jeu' not in x])
  A.wait_for_function("()=>document.querySelector('iframe.ar-frame')?.contentWindow?.EJS_emulator?.gameManager",timeout=60000); A.wait_for_timeout(4000); shot(A,'g3')
  import io; from PIL import Image
  def ou(g,box=None):
    im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); w,h=im.size; R=[[],[]]; P=im.load()
    for y in range(60,h,3):
      for x in range(0,w,3):
        r,gg,bb=P[x,y]
        if r>140 and gg<90 and bb<80: R[0].append((x,y))
        if gg>130 and r<120 and bb<90: R[1].append((x,y))
    return [(round(sum(a for a,_ in k)/len(k)),round(sum(c for _,c in k)/len(k)),len(k)) if k else None for k in R]
  A.evaluate("()=>window.__nxSalle.e.la"); T(A,'cp-bouton') if False else A.evaluate("document.querySelector('[data-testid=cp-bouton]').click()"); T(A,'cp-montrer'); T(A,f'cp-passer-{pid}'); T(A,'cp-fermer')
  T(L,'vt-regarder'); L.wait_for_selector('.cp-ecran.main',timeout=30000); L.wait_for_timeout(5000); shot(L,'g4'); a0,l0=ou(A),ou(L); print('Ada voit',a0,'Lina voit',l0)
  A.mouse.click(700,600); A.wait_for_timeout(300); A.keyboard.down('ArrowRight'); L.locator('.cp-boite').focus(); L.keyboard.down('ArrowLeft'); t=time.time(); A.wait_for_timeout(700); A.keyboard.up('ArrowRight'); L.keyboard.up('ArrowLeft'); A.wait_for_timeout(1500); a1,l1=ou(A),ou(L); print('Ada voit',a1,'Lina voit',l1); shot(A,'g5'); shot(L,'g6')
  ok('manette 1 : Ada bouge le rouge',a1[0] and a0[0] and a1[0][0]>a0[0][0]+15); ok('manette 2 : Lina bouge le vert',a1[1] and a0[1] and a1[1][0]<a0[1][0]-15); ok('Lina voit les deux bouger',l1[0] and l0[0] and l1[0][0]>l0[0][0]+8 and l1[1][0]<l0[1][0]-8)
  b.close()
print(len(ERR),'erreurs')
