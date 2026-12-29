# le planning et le compte à rebours : régler, voir, supprimer, sans passer par l'Atelier
from base import *
import datetime as D
src=open('beau.py').read(); exec('import base64,io,glob\n'+'\n'.join(l for l in src.split('\n') if l.startswith(('from PIL','im='))))
I=lambda i:f'[data-testid={i}]'
j=lambda n:(D.datetime.now()+D.timedelta(days=n)).strftime('%Y-%m-%d')
def vue(g,n,sel='.sx-drop'):
  g.locator(sel).first.evaluate("e=>e.scrollIntoView({block:'center'})"); g.wait_for_timeout(500); g.screenshot(path=f'/tmp/n/{n}.png')
LARGE="()=>document.documentElement.scrollWidth<=innerWidth+1"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for e in api('brichel','','GET','/roadmap'):
    if not e.get('auto'): api('brichel','','DELETE','/roadmap/'+e['id'])
  # comme chez lui : un évènement écrit à la main, le 31, sans heure ; et deux vieux
  api('brichel','','POST','/roadmap',{"title":"LC II","date_type":"exact","release_date":j(3)})
  for n,t in ((40,'Vieux salon'),(90,'Vieux concert')): api('brichel','','POST','/roadmap',{"title":t,"date_type":"exact","release_date":j(-n)})
  im=lambda t:api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True,"poster":P,"tagline":"Le retour des flammes"})['id']
  cid=im('La Cité des Cieux II'); c2=im('Born X Burn III')
  g=page(b,'a','brichel',tel=True,W=(386,840)); g.goto(U+'/'); g.wait_for_selector('.sx-drop'); g.wait_for_timeout(3000); vue(g,'pl1'); t=g.inner_text('.sx-drop'); ok("l'évènement du 31 a son compte à rebours",'LC II' in t and g.locator(I('drop-compte')).count()==1)
  T(g,'drop-regler'); g.wait_for_selector(I('rgs-heure')); g.wait_for_timeout(500); g.fill(I('rgs-heure'),'20:30'); g.screenshot(path='/tmp/n/pl2.png'); T(g,'rgs-garder'); g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1200); t=g.inner_text('.sx-drop'); ok("l'heure est réglée depuis l'accueil",'20 h 30' in t); print(repr(t))
  T(g,'drop-regler'); g.wait_for_selector(I('rgs-enlever')); T(g,'rgs-enlever'); g.wait_for_timeout(200); T(g,'rgs-enlever'); g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1200); ok('supprimé depuis l\'accueil',not any(x['title']=='LC II' for x in api('brichel','','GET','/roadmap')))
  # une œuvre, programmée depuis le planning
  g.goto(U+'/planning'); g.wait_for_selector(I('planning-programmer')); g.wait_for_timeout(1200); g.screenshot(path='/tmp/n/pl3.png'); T(g,'planning-programmer'); g.wait_for_selector(I(f'rgs-o-{cid}')); g.wait_for_timeout(900); g.screenshot(path='/tmp/n/pl4.png')
  T(g,f'rgs-o-{cid}'); g.wait_for_selector(I('rgs-jour')); g.fill(I('rgs-jour'),j(3)); g.fill(I('rgs-heure'),'21:00'); T(g,'rgs-garder'); g.wait_for_timeout(300); ok("sans âge : on le demande",g.locator('.rgs-e').count()==1); T(g,'rgs-age-tp'); g.wait_for_timeout(200); g.screenshot(path='/tmp/n/pl5.png'); T(g,'rgs-garder'); g.wait_for_selector(I('engagement')); g.wait_for_timeout(700); g.screenshot(path='/tmp/n/pl6.png')
  [g.locator('.eng-c').nth(i).click() for i in (0,1)]; T(g,'eng-publier'); g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1500); t=g.inner_text(I('planning-page')); ok('la prochaine, en grand','Cité des Cieux' in t and '21 h' in t); g.screenshot(path='/tmp/n/pl7.png')
  T(g,'planning-programmer'); g.wait_for_selector(I('rgs-autre')); T(g,'rgs-autre'); g.wait_for_selector(I('rgs-nom')); g.fill(I('rgs-nom'),'Japan Expo'); g.fill(I('rgs-jour'),j(20)); g.fill(I('rgs-heure'),''); T(g,'rgs-garder'); g.wait_for_selector(I('regler-sortie'),state='detached')
  # une œuvre programmée que le public ne voit pas
  api('brichel','','PUT',f'/creations/{c2}/engagement',{'porno':False,'ia':False}); api('brichel','','PUT',f'/creations/{c2}/sortie',{"le":(D.datetime.utcnow()+D.timedelta(days=30)).isoformat()+'Z',"annonce":False,"age":"tp"}); print(api('brichel','','GET',f'/creations/{c2}').get('sort_le'))
  g.reload(); g.wait_for_selector(I('planning-next')); g.wait_for_timeout(1500); g.screenshot(path='/tmp/n/pl8.png',full_page=True); t=g.inner_text(I('planning-page')); ok('le bouton est un vrai bouton',g.evaluate("()=>getComputedStyle(document.querySelector('[data-testid=planning-programmer]')).backgroundColor")!='rgba(0, 0, 0, 0)'); ok('la cachée est dite','Toi seul la vois' in t); ok('sans déborder',g.evaluate(LARGE))
  v=page(b,'v',None,tel=True,W=(320,640)); v.goto(U+'/planning'); v.wait_for_selector(I('planning-next')); v.wait_for_timeout(1500); v.screenshot(path='/tmp/n/pl9.png',full_page=True); t=v.inner_text(I('planning-page')); ok('le public : ni cachée, ni passées, ni réglage','Burn III' not in t and 'Passées' not in t and v.locator(I('planning-regler')).count()==0 and 'Japan Expo' in t); ok('320 sans déborder',v.evaluate(LARGE))
  v.goto(U+'/'); v.wait_for_selector('.sx-drop'); v.wait_for_timeout(2500); vue(v,'pl10'); t=v.inner_text('.sx-drop'); ok('le public voit le compte à rebours','Cité des Cieux' in t and '21 h' in t and v.locator(I('drop-regler')).count()==0); v.close()
  # les passées
  T(g,'passees-pli'); g.wait_for_timeout(300); T(g,'passees-tout'); g.wait_for_timeout(200); g.locator(I('planning-passees')).scroll_into_view_if_needed(); g.screenshot(path='/tmp/n/pl11.png'); T(g,'passees-tout'); g.wait_for_selector(I('planning-passees'),state='detached'); ok('les passées sont supprimées',not any('Vieux' in x['title'] for x in api('brichel','','GET','/roadmap'))); g.close()
  for n,w in (('pl12',(1440,900)),('pl13',(820,1180)),('pl14',(2560,1080))):
    p=page(b,n,'brichel',W=w); p.goto(U+'/planning'); p.wait_for_selector(I('planning-next')); p.wait_for_timeout(1500); p.screenshot(path=f'/tmp/n/{n}.png'); ok(f'{w} sans déborder',p.evaluate(LARGE)); p.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
