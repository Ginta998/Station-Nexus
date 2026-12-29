# le planning avec dix sorties, et la sortie cachée du 31
from base import *
import datetime as D,base64,glob,io,os
from PIL import Image
I=lambda i:f'[data-testid={i}]'
iso=lambda n,h=17:(D.datetime.utcnow()+D.timedelta(days=n)).replace(hour=h,minute=0,second=0,microsecond=0).isoformat()+'Z'
F=sorted(glob.glob("/home/claude/station-nexus/frontend/src/assets/decors-prives/cha-*/*")+glob.glob("/home/claude/station-nexus/frontend/src/assets/decors-prives/esp-*/*")); F=[f for f in F if f.endswith((".webp",".png",".jpg"))]
def af(k):
  im=Image.open(F[(k*17+3)%len(F)]).convert('RGB'); w,h=im.size; t=min(w,h*2//3); im=im.crop(((w-t)//2,0,(w+t)//2,min(h,t*3//2))).resize((400,600)); b=io.BytesIO(); im.save(b,'JPEG'); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); N=[("Liberty's Chroma : Andgi",2,False),('Katana Kid, le film',9,True),('S.A.M, saison 1',14,True),('La Cité des Cieux II',14,True),('Blue Flower',21,True),('Le Silence des loups',27,True),('Tengoku, tome 1',34,True),('Station Zéro',41,False),('Nuit blanche',52,True)]
  for k,(t,j,an) in enumerate(N):
    c=api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True,"poster":af(k),"tagline":"Une histoire de Brichel"})['id']; api('brichel','','PUT',f'/creations/{c}/engagement',{'porno':False,'ia':False}); api('brichel','','PUT',f'/creations/{c}/sortie',{"le":iso(j),"annonce":an,"age":"tp"})
  api('brichel','','POST','/roadmap',{"title":"Japan Expo","description":"Je t'attends au stand, avec les planches originales.","date_type":"exact","release_date":iso(18,8)})
  S=lambda p,n,full=False:p.screenshot(path=f'/tmp/n/{n}.png',full_page=full)
  for n,q,w,h,th in (('dx1','brichel',386,858,None),('dx2','brichel',386,858,'os-hiver-neige'),('dx3',None,320,640,None),('dx4','brichel',1440,900,None)):
    p=page(b,n,q,tel=w<900,W=(w,h))
    if th: p.goto(U+'/'); p.wait_for_timeout(1500); p.evaluate("t=>localStorage.setItem('sx_theme',t)",th)
    p.goto(U+'/planning'); p.wait_for_selector(I('planning-next')); p.wait_for_timeout(2500); S(p,n+'f',True); S(p,n); t=p.inner_text(I('planning-page')); print(n,"Andgi" in p.inner_text(I('planning-next')),p.locator('.plp-l li').count(),p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'))
    if n in('dx1','dx4'):
      p.locator(I('planning-regler')).click(); p.wait_for_selector(I('rgs-mot')); p.fill(I('rgs-mot'),"Une femme raconte ce qu'elle n'avait jamais dit. Trente minutes, le 31, ensemble."); p.wait_for_timeout(700); S(p,n+'r'); p.locator('.rgs-c').evaluate('e=>e.scrollTop=420'); p.wait_for_timeout(300); S(p,n+'s'); p.keyboard.press('Escape')
    p.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
