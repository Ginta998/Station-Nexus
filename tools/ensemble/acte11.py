# ma porte : l'image, la forme, la lumière, la plaque, la phrase ; puis ce que voit l'invitée
from base import *
import io; from PIL import Image,ImageDraw
def im(w,h,alpha=False):
  o=Image.new('RGBA' if alpha else 'RGB',(w,h),(0,0,0,0) if alpha else '#123'); d=ImageDraw.Draw(o)
  if alpha: d.polygon([(w//2,10),(w-10,h-10),(10,h-10)],fill='#ffffff')
  else:
    for i in range(40): d.rectangle((i*w//40,0,(i+1)*w//40,h),fill=(30+i*5,20+i*3,90-i))
    d.ellipse((w*.3,h*.2,w*.7,h*.6),fill='#ff5533')
  b=io.BytesIO(); o.save(b,'PNG'); return b.getvalue()
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); M=page(b,'AdaTel','ada',tel=True); L=page(b,'Lina',tel=True)
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"sonne"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
  os_(A,'ada-okonkwo'); T(A,'nxos-dock-geste-publier'); T(A,'pub-ti-partager'); T(A,'geste-gens'); A.wait_for_timeout(700); shot(A,'p0'); T(A,'geste-porte'); A.wait_for_selector('[data-testid=mp-image]'); A.wait_for_timeout(900); shot(A,'p1')
  T(A,'mp-forme'); A.wait_for_timeout(700); shot(A,'p2'); T(A,'mp-f-leve'); T(A,'mp-retour'); T(A,'mp-lumiere'); T(A,'mp-l-2'); A.wait_for_timeout(400); shot(A,'p3'); T(A,'mp-retour')
  T(A,'mp-plaque'); T(A,'mp-p-image'); A.locator('[data-testid=mp-logo]').set_input_files({'name':'logo.png','mimeType':'image/png','buffer':im(400,400,True)}); A.wait_for_timeout(500); T(A,'mp-retour'); T(A,'mp-mot'); A.fill('[data-testid=mp-mot]','Entre, le thé est chaud'); T(A,'mp-retour')
  T(A,'mp-image'); A.wait_for_timeout(900); shot(A,'p4'); T(A,'mp-d-nocturne-063'); A.wait_for_timeout(900); x0=A.evaluate("()=>getComputedStyle(document.querySelector('.mp-vue .pte-f')).backgroundPosition"); A.mouse.move(400,300); A.mouse.down(); A.mouse.move(250,300,steps=5); A.mouse.up(); x1=A.evaluate("()=>getComputedStyle(document.querySelector('.mp-vue .pte-f')).backgroundPosition"); print(x0,x1); ok('glisser cadre l image',x0!=x1); T(A,'mp-retour'); T(A,'mp-essayer'); A.wait_for_timeout(2600); shot(A,'p5'); A.wait_for_timeout(1800); T(A,'mp-garder'); A.wait_for_selector('[data-testid=mp]',state='detached',timeout=15000)
  L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('.pte',timeout=30000); L.wait_for_timeout(2000); shot(L,'p6'); t=L.inner_text('.pte-t'); ok('Lina voit la phrase d Ada','le thé est chaud' in t); ok('et la forme choisie','f-leve' in L.evaluate("()=>document.querySelector('.pte').className"))
  # sur téléphone, avec sa propre image
  os_(M,'ada-okonkwo'); M.evaluate("()=>document.querySelector('[data-testid=nxos-dock-geste-publier]').click()"); T(M,'pub-ti-partager'); T(M,'geste-gens'); T(M,'geste-porte'); M.wait_for_selector('[data-testid=mp-image]'); M.wait_for_timeout(800); shot(M,'p7'); T(M,'mp-image'); M.locator('[data-testid=mp-fichier]').set_input_files({'name':'porte.png','mimeType':'image/png','buffer':im(1400,1800)}); M.wait_for_timeout(900); shot(M,'p8'); T(M,'mp-retour'); T(M,'mp-forme'); M.wait_for_timeout(500); shot(M,'p9'); T(M,'mp-f-diagonale'); T(M,'mp-garder'); M.wait_for_selector('[data-testid=mp]',state='detached',timeout=15000)
  L.reload(); L.wait_for_selector('.pte',timeout=30000); L.wait_for_timeout(2000); shot(L,'q0'); ok('son image à elle','porte-image/ada-okonkwo/img' in L.evaluate("()=>getComputedStyle(document.querySelector('.pte-f')).backgroundImage")); L.goto(f"{U}/ada-okonkwo/"); L.wait_for_selector('[data-testid=chez-porte]',timeout=40000); L.wait_for_timeout(5000); shot(L,'q1')
  b.close()
print(len(ERR),'erreurs')
