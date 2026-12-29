# cas durs : texte agrandi, titre très long, trois sorties le même jour, rien de prévu, compte sans notifications, serveur sans mail
from base import *
import datetime as D
I=lambda i:f'[data-testid={i}]'; iso=lambda n:(D.datetime.utcnow()+D.timedelta(days=n)).isoformat()+'Z'
def f(t,n,mot=''):
  c=api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True})['id']; api('brichel','','PUT',f'/creations/{c}/engagement',{'porno':False,'ia':False}); api('brichel','','PUT',f'/creations/{c}/sortie',{"le":iso(n),"annonce":True,"age":"tp","mot":mot,"rappels":["veille"]}); return c
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  v=page(b,'0',None,tel=True,W=(386,858)); v.goto(U+'/planning'); v.wait_for_selector(I('planning-page')); v.wait_for_timeout(2000); v.screenshot(path='/tmp/n/du0.png'); v.close()
  L='x '*0+"Une femme raconte ce qu'elle n'avait jamais dit à personne, et la ville entière s'arrête pour l'écouter. "*2
  A=f("L'extraordinaire et interminable voyage intergalactique du capitaine Anticonstitutionnellement",3,L[:290]); f('Second',3); f('Troisième du même jour',3)
  for n,w,z in(('du1',(320,640),None),('du2',(386,858),'1.3')):
    v=page(b,n,None,tel=True,W=w)
    if z: v.goto(U+'/'); v.wait_for_timeout(1500); print([k for k in v.evaluate("()=>Object.keys(localStorage)") if 'pz' in k or 'zoom' in k or 'taille' in k or 'texte' in k]); 
    v.goto(U+'/planning'); v.wait_for_selector(I('planning-next')); v.wait_for_timeout(1500)
    if z: v.evaluate("z=>{document.documentElement.style.setProperty('--pz',z);document.documentElement.style.zoom=z}",z); v.wait_for_timeout(500)
    v.screenshot(path=f'/tmp/n/{n}.png',full_page=True); print(n,v.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'))
    if not z: v.locator('.plc-g .a').first.click(); v.wait_for_timeout(700); v.screenshot(path='/tmp/n/du3.png',full_page=True)
    v.close()
  # après la sortie : suit-on encore l'œuvre ?
  qui=[k for k in J if k!='brichel'][0]; api(qui,'','POST',f'/creations/{A}/watch',{"email":""}); api('brichel','','PUT',f'/creations/{A}/brouillon',{'brouillon':False,'sortie':True}); print('après la sortie, toujours suivie :',api(qui,'','GET',f'/creations/{A}/watch'))
  print('sans clé de mail, une adresse est acceptée :',api(None,'','POST',f'/creations/{A}/watch',{"email":"x@y.fr"}))
  b.close()
