# Tourner les pages d'un livre d'Alexandrie avec de vrais glissements du pouce : une page par geste, d'où que parte le doigt
from base import *
import sys
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x)
  if not o: F.append(m)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'t','brichel',tel=True,W=(386,858)); cdp=g.context.new_cdp_session(g)
  def glisse(x0,x1,ms=180,y=450,dy=0,n=9):
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
    for k in range(1,n+1): g.wait_for_timeout(ms/n); cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*k/n,'y':y+dy*k/n}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  P="()=>{const p=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/alex/i.test(k)&&/prog/i.test(k))||'')||'{}');return p[window.__liv]?.page??0}"
  liv='oda-nobunaga'; g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(2500); g.evaluate("id=>{window.__liv=id;window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',book:id})}",liv); g.wait_for_selector('.ax-reader',timeout=20000); g.wait_for_timeout(4500)
  print('clés',g.evaluate("Object.keys(localStorage).filter(k=>/alex/i.test(k))")); g.screenshot(path='/tmp/n/gl_0.png')
  for _ in range(3): glisse(330,60); g.wait_for_timeout(1100)
  def essai(nom,att,*a,**k):
    p=g.evaluate(P); glisse(*a,**k); g.wait_for_timeout(1500); q=g.evaluate(P); ck(q-p==att,nom,[p,q])
  essai('grand geste depuis la droite',1,330,80); essai('depuis la gauche de la page',1,150,20); essai('depuis le milieu',1,193,90); essai('petit geste lent',1,250,190,420); essai('en biais, au pouce',1,300,190,220,450,70)
  essai('revenir en arrière, depuis la gauche',-1,60,300); essai('revenir en arrière, depuis la droite',-1,250,350); essai('un geste vers le haut ne tourne pas',0,200,205,250,600,-200)
  p=g.evaluate(P)
  for _ in range(6): glisse(300,120,110,n=6); g.wait_for_timeout(130)
  g.wait_for_timeout(1500); q=g.evaluate(P); ck(q-p==6,'six gestes rapides, six pages',[p,q]); g.screenshot(path='/tmp/n/gl_1.png')
  p=g.evaluate(P); g.touchscreen.tap(350,450); g.wait_for_timeout(1300); ck(g.evaluate(P)==p+1,'toucher le bord droit'); g.touchscreen.tap(30,450); g.wait_for_timeout(1300); ck(g.evaluate(P)==p,'toucher le bord gauche'); b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
