from base import *
import base64,io,glob
from PIL import Image
im=Image.open(sorted(glob.glob('/home/claude/station-nexus/frontend/public/demarrage/**/*.webp',recursive=True)+glob.glob('/home/claude/station-nexus/frontend/public/portraits/illustre/*.webp'))[-1]).convert('RGB'); w,h=im.size; k=min(w,h*2/3); im=im.crop((int((w-k)/2),0,int((w+k)/2),int(k*1.5))).resize((600,900)); o=io.BytesIO(); im.save(o,'JPEG'); P='data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for n,W,cl in (('bt',(360,780),0),('bp',(1440,900),0),('bc',(390,844),1)):
   for sans in (0,1):
    t='Les Falaises' if not sans else 'Une œuvre au titre vraiment très long pour voir comment il se range'
    c=api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","rating":"tp","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True,**({} if sans else {"poster":P})})
    g=page(b,n,'brichel',tel=W[0]<600,W=W)
    if cl: g.add_init_script("localStorage.setItem('nx-os-mode','clair')")
    g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4000)
    g.evaluate("()=>window.__nxos.ouvrirApp('creations')"); g.wait_for_selector('.gs-t[data-testid^=pub-o-]'); g.wait_for_timeout(900); g.evaluate("t=>[...document.querySelectorAll('.gs-t[data-testid^=pub-o-]')].find(x=>x.innerText.includes(t)).click()",t[:12]); g.wait_for_selector(I('oeuvre-fiche')); g.wait_for_timeout(1300)
    if cl: g.evaluate("()=>{const r=document.documentElement.style;r.setProperty('--bg-secondary','#f3efe6');r.setProperty('--text-primary','#1a1712');r.setProperty('--bg-primary','#fff')}")
    T(g,'fiche-brouillon'); g.wait_for_selector(I('engagement')); g.wait_for_timeout(1500); s=n+str(sans); g.screenshot(path=f'/tmp/n/{s}a.png')
    if not sans: g.locator('.eng-c').nth(0).click(); g.wait_for_timeout(500); g.screenshot(path=f'/tmp/n/{s}b.png'); T(g,'eng-publier'); g.wait_for_timeout(400); g.screenshot(path=f'/tmp/n/{s}c.png'); g.locator('.eng-c').nth(1).click(); g.wait_for_timeout(600); g.screenshot(path=f'/tmp/n/{s}d.png')
    g.close(); api('brichel','','DELETE',f"/creations/{c['id']}")
