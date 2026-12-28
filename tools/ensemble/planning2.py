# planning : thème clair, variantes du bloc, suite d'une œuvre, évènement avec une heure dans l'Atelier, sortie dite sur la page de l'œuvre
from base import *
import datetime as D
src=open('beau.py').read(); exec('import base64,io,glob\n'+'\n'.join(l for l in src.split('\n') if l.startswith(('from PIL','im='))))
I=lambda i:f'[data-testid={i}]'
j=lambda n:(D.datetime.now()+D.timedelta(days=n)).strftime('%Y-%m-%d')
iso=lambda n:(D.datetime.utcnow()+D.timedelta(days=n)).replace(microsecond=0).isoformat()+'Z'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  lv=api('brichel','','POST','/creations',{"title":"Grimoire","category":"livres","launch_type":"chapters","rating":"tp","brouillon":False,"poster":P,"chapters":[{"id":"a","title":"Un","content":"texte"},{"id":"b","title":"La nuit","content":"secret","release_at":iso(5)}]})['id']
  g=page(b,'a','brichel',tel=True,W=(386,840)); g.goto(U+'/planning'); g.wait_for_selector(I('planning-next')); g.wait_for_timeout(1200); t=g.inner_text(I('planning-next')); ok('le chapitre à venir est là','Grimoire' in t and 'La nuit' in t); print(repr(t))
  T(g,'planning-regler'); g.wait_for_selector(I('rgs-jour')); g.fill(I('rgs-jour'),j(9)); g.fill(I('rgs-heure'),'19:15'); g.wait_for_timeout(400); g.screenshot(path='/tmp/n/pm1.png'); T(g,'rgs-garder'); g.wait_for_selector(I('regler-sortie'),state='detached'); g.wait_for_timeout(1500)
  c=api('brichel','','GET',f'/creations/{lv}?media=1'); ch=c['chapters']; print([(x['title'],x.get('release_at')) for x in ch]); ok('sa date a changé, le reste est intact',ch[1]['release_at'][:10]==j(9) and ch[0]['content']=='texte' and ch[1]['content']=='secret' and '19 h 15' in g.inner_text(I('planning-next')))
  # l'Atelier : un évènement public avec une heure
  g.close(); g=page(b,'at','brichel',tel=True,W=(386,840)); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4500); T(g,'nxos-dock-geste-publier'); g.wait_for_selector(I('pub-planning')); T(g,'pub-planning'); g.wait_for_selector(I('pl-annonce')); T(g,'pl-annonce'); g.wait_for_selector(I('an-nom')); g.fill(I('an-nom'),'Concert'); g.fill(I('an-jour'),j(4)); g.fill(I('an-heure'),'20:00'); g.wait_for_timeout(300); g.screenshot(path='/tmp/n/pm2.png'); T(g,'an-ok'); g.wait_for_timeout(1500)
  e=[x for x in api('brichel','','GET','/roadmap') if x['title']=='Concert'][0]; print(e['release_date']); ok("l'heure de l'évènement est gardée",'T' in e['release_date']); g.close()
  for th in ('os-hiver-neige',):
    g=page(b,'cl','brichel',tel=True,W=(386,840)); g.goto(U+'/'); g.wait_for_timeout(1500); g.evaluate("t=>localStorage.setItem('sx_theme',t)",th); g.goto(U+'/planning'); g.wait_for_selector(I('planning-next')); g.wait_for_timeout(1800); g.screenshot(path='/tmp/n/pm3.png')
    T(g,'planning-regler'); g.wait_for_selector(I('regler-sortie')); g.wait_for_timeout(700); g.screenshot(path='/tmp/n/pm4.png'); g.goto(U+'/'); g.wait_for_selector('.sx-drop'); g.wait_for_timeout(2500)
    for n,v in (('pm5','geant'),('pm6','bandeau')):
      g.evaluate("v=>{const e=document.querySelector('.nb-sortie');e.className=e.className.replace(/nb-v-\\w+/,'nb-v-'+v);e.scrollIntoView({block:'center'})}",v); g.wait_for_timeout(500); g.screenshot(path=f'/tmp/n/{n}.png')
    g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
