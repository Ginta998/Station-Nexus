from base import *
import datetime as D
I=lambda i:f'[data-testid={i}]'
le=(D.datetime.utcnow()+D.timedelta(days=2)).isoformat()+'Z'
def f(t):
  c=api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True})['id']
  api('brichel','','PUT',f'/creations/{c}/engagement',{'porno':False,'ia':False}); api('brichel','','PUT',f'/creations/{c}/sortie',{"le":le,"annonce":False,"age":"tp"}); return c
lire=lambda c:[x for x in api('brichel','','GET','/creations') if x['id']==c][0]
A=f('Programmée')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); p=page(b,'d','brichel',tel=True,W=(386,858))
  p.goto(U+'/'); p.wait_for_timeout(6000); L=p.locator(I('home-brouillons')); ok('« Tout publier » ne parle pas d\'une œuvre programmée',not L.count() or 'Programmée' not in L.inner_text())
  # l'état de la vraie Station : en ligne avec une vieille date (l'ancien serveur la laissait)
  FX=[{**c,'brouillon':False} if c['id']==A else c for c in api('brichel','','GET','/creations')]; p.route('**/api/creations',lambda r:r.fulfill(json=FX))
  p.goto(U+'/planning'); p.wait_for_selector(I('planning-next')); p.wait_for_timeout(1500)
  ok('elle est dans le planning, et la page dit qu\'elle est ouverte',p.locator(I('planning-deja')).count()==1); p.screenshot(path='/tmp/n/deja.png'); b.close()
api('brichel','','PUT',f'/creations/{A}/brouillon',{'brouillon':False}); ok('serveur : en ligne, plus de date en attente',lire(A)['sort_le']=='')
print([e for e in ERR if e[1]=='JS'][:3])
