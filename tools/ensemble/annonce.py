# régler les mots et le rappel, partout où une date se choisit ; et ce qu'un visiteur en voit
from base import *
import datetime as D
I=lambda i:f'[data-testid={i}]'
j=lambda n:(D.datetime.now()+D.timedelta(days=n)).strftime('%Y-%m-%d'); iso=lambda n:(D.datetime.utcnow()+D.timedelta(days=n)).isoformat()+'Z'
def f(t,sort=None,vu=False):
  c=api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True,"rating":"tp"})['id']; api('brichel','','PUT',f'/creations/{c}/engagement',{'porno':False,'ia':False})
  if sort: api('brichel','','PUT',f'/creations/{c}/sortie',{"le":sort,"annonce":vu,"age":"tp"})
  return c
lire=lambda c:[x for x in api('brichel','','GET','/creations') if x['id']==c][0]
def eng(g):
  g.wait_for_selector(I('engagement')); g.wait_for_timeout(500); [g.locator('.eng-c').nth(i).click() for i in (0,1)]; T(g,'eng-publier')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=f('Andgi',iso(2.3)); B=f('Deuxième'); C=f('Troisième')
  g=page(b,'a','brichel',tel=True,W=(386,858)); g.goto(U+'/planning'); g.wait_for_selector(I('planning-next')); g.wait_for_timeout(1200)
  T(g,'planning-regler'); g.wait_for_selector(I('rgs-mot')); ok('la montrer : le rappel est déjà coché',g.locator(I('rappel-veille')).get_attribute('aria-checked')=='true'); ok('un moment passé ne se choisit pas',g.locator(I('rappel-semaine')).is_disabled())
  g.fill(I('rgs-mot'),"Trente minutes qu'on n'oublie pas."); T(g,'rappel-heure'); g.locator(I('rappel-apercu')).scroll_into_view_if_needed(); g.wait_for_timeout(400); g.screenshot(path='/tmp/n/an1.png'); ok("l'aperçu",'Andgi, c\'est demain' in g.inner_text(I('rappel-apercu')) and "n'oublie pas" in g.inner_text(I('rappel-apercu'))); print(g.inner_text(I('rgs-rappel')).split('\n')[-1])
  T(g,'rgs-garder'); g.wait_for_selector(f"{I('engagement')},{I('planning-mot')}"); 
  if g.locator(I('engagement')).count(): eng(g)
  g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1200); c=lire(A); print(c['sortie_mot'],c['rappels'],c['coming_soon']); ok('gardé',c['rappels']==['veille','heure','sortie'] and c['coming_soon'] and "n'oublie" in g.inner_text(I('planning-mot')))
  T(g,'planning-regler'); g.wait_for_selector(I('rgs-mot')); ok('retrouvé en rouvrant',g.input_value(I('rgs-mot')).startswith('Trente') and g.locator(I('rappel-heure')).get_attribute('aria-checked')=='true'); T(g,'rappel-non'); T(g,'rgs-garder'); g.wait_for_timeout(500)
  if g.locator(I('engagement')).count(): eng(g)
  g.wait_for_selector(I('regler-sortie'),state='detached'); ok('« Non » est gardé',lire(A)['rappels']==[])
  # un jour vide du calendrier
  d=(D.datetime.now()+D.timedelta(days=12)); 
  while not g.locator(I('jour-'+d.strftime('%Y%m%d'))).count(): T(g,'mois-apres'); g.wait_for_timeout(200)
  T(g,'jour-'+d.strftime('%Y%m%d')); g.wait_for_selector(I(f'rgs-o-{B}')); T(g,f'rgs-o-{B}'); g.wait_for_selector(I('rgs-jour')); ok('le jour touché est déjà choisi',g.input_value(I('rgs-jour'))==d.strftime('%Y-%m-%d')); T(g,'rgs-garder'); g.wait_for_timeout(600)
  if g.locator(I('engagement')).count(): eng(g)
  g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1200); ok('par défaut : la veille et la sortie',lire(B)['rappels']==['veille','sortie'])
  T(g,'jour-'+d.strftime('%Y%m%d')); g.wait_for_timeout(700); ok('toucher son jour la montre en grand','Deuxième' in g.inner_text(I('planning-next-title'))); g.screenshot(path='/tmp/n/an2.png'); g.close()
  # un chapitre
  L=api('brichel','','POST','/creations',{"title":"Grimoire","category":"livres","launch_type":"chapters","rating":"tp","brouillon":False,"chapters":[{"id":"a","title":"Un","content":"texte"},{"id":"b","title":"La nuit","content":"secret","release_at":iso(1.5)}]})['id']
  g=page(b,'c','brichel',tel=True,W=(386,858)); g.goto(U+'/planning'); g.wait_for_selector(I('planning-next')); g.wait_for_timeout(1200); T(g,'planning-regler'); g.wait_for_selector(I('rgs-mot')); g.fill(I('rgs-mot'),"La porte s'ouvre."); T(g,'rappel-oui'); T(g,'rgs-garder'); g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1500); n=lire(L)['next_release']; print(n); ok('un chapitre a ses mots et son rappel',n['mot']=="La porte s'ouvre." and n['rappels']==['veille','sortie'] and "La porte" in g.inner_text(I('planning-next'))); g.close()
  # le visiteur
  v=page(b,'v',None,tel=True,W=(320,640)); v.goto(U+'/planning'); v.wait_for_selector(I('planning-next')); v.wait_for_timeout(1500); t=v.inner_text(I('planning-page')); ok('le visiteur lit les mots, du chapitre et de l\'œuvre',"La porte s'ouvre" in t and "n'oublie pas" in t); ok('rien de l\'artiste','Modifier' not in t and v.locator(I('planning-programmer')).count()==0); v.locator(I('planning-prevenir')).scroll_into_view_if_needed(); T(v,'planning-prevenir'); v.wait_for_timeout(1000); v.screenshot(path='/tmp/n/an3.png'); v.close()
  # l'Atelier
  g=page(b,'at','brichel',tel=True,W=(386,858)); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4500); T(g,'nxos-dock-geste-publier'); g.wait_for_selector(I('pub-planning')); T(g,'pub-planning'); g.wait_for_timeout(1200); print(g.evaluate("()=>[...document.querySelectorAll('[data-testid^=pl-]')].map(e=>e.dataset.testid).slice(0,12)")); T(g,'pl-programmer') if g.locator(I('pl-programmer')).count() else g.get_by_text('Programmer une sortie').first.click(); g.wait_for_selector(I('pg-mot')); g.fill(I('pg-mot'),'Depuis l\'Atelier.'); g.wait_for_timeout(500); g.screenshot(path='/tmp/n/an4.png'); g.locator(I('rappel-veille')).scroll_into_view_if_needed(); g.wait_for_timeout(200); g.screenshot(path='/tmp/n/an5.png'); g.get_by_text('Troisième').first.click(); g.wait_for_timeout(700)
  if g.locator(I('engagement')).count(): eng(g)
  g.wait_for_timeout(1500); c=lire(C); print(c['sort_le'],c['sortie_mot'],c['rappels']); ok("depuis l'Atelier",c['sortie_mot']=="Depuis l'Atelier." and c['rappels']==['veille','sortie'])
  g.goto(U+'/planning'); g.wait_for_selector(I('planning-page')); g.wait_for_timeout(1200); g.locator(I(f'modifier-o{C}')).click(); g.wait_for_selector(I('rgs-page')); g.locator(I('rgs-page')).click(); g.wait_for_selector(I('pub-choisir')+','+I('pub-mot')); g.wait_for_timeout(1500); (T(g,'pub-choisir') if not g.locator(I('pub-mot')).count() else 0); g.wait_for_selector(I('pub-mot')); g.locator(I('pub-mot')).evaluate("e=>e.scrollIntoView({block:'start'})"); g.wait_for_timeout(500); g.screenshot(path='/tmp/n/an6.png'); ok('la page de l\'œuvre a les mêmes choix',g.input_value(I('pub-mot'))=="Depuis l'Atelier."); g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
