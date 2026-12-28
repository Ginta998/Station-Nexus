# la couche NX ne s'allume jamais dans la vraie Station : ni équerres dorées, ni trait bleu, ni lueur, sur aucun objet ; et la date du compte à rebours
from base import *
import datetime as D
src=open('beau.py').read(); exec('import base64,io,glob\n'+'\n'.join(l for l in src.split('\n') if l.startswith(('from PIL','im='))))
I=lambda i:f'[data-testid={i}]'
NX="()=>{const h=document.documentElement;return {sig:h.dataset.nx,touche:h.hasAttribute('data-nx-touche'),objets:document.querySelectorAll('.nx-box').length,mauvais:[...document.querySelectorAll('.nx-box,.nxo-fen,.nx-shelf,.ax-vol')].filter(e=>/laiton|201, 163, 91|127, 220, 255/.test(getComputedStyle(e,'::before').backgroundImage+getComputedStyle(e,'::after').backgroundImage+getComputedStyle(e).filter+getComputedStyle(e).boxShadow)).length}}"
cl=lambda n,x: ok(n+' '+str(x),x['sig'] and not x['touche'] and not x['mauvais'])
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  lv=api('brichel','','POST','/creations',{"title":"Grimoire","category":"livres","launch_type":"chapters","rating":"tp","brouillon":False,"poster":P,"chapters":[{"id":"a","title":"Un","content":"texte"}]})['id']
  g=page(b,'nx','brichel',tel=True,W=(393,852)); g.goto(U+'/'); g.wait_for_selector('.nx-toolbar'); g.wait_for_timeout(3500); cl('accueil',g.evaluate(NX))
  g.goto(U+f'/oeuvre/{lv}'); g.wait_for_timeout(5000); cl('monde',g.evaluate(NX)); g.screenshot(path='/tmp/n/nx_monde.png')
  g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4500); g.evaluate("()=>window.__nxos.ouvrirApp('creations')"); g.wait_for_selector('.gs-t[data-testid^=pub-o-]'); cl('atelier',g.evaluate(NX))
  g.evaluate("()=>[...document.querySelectorAll('.gs-t[data-testid^=pub-o-]')].find(x=>x.innerText.includes('Grimoire')).click()"); g.wait_for_selector(I('oeuvre-fiche')); g.wait_for_timeout(2000); cl("page de l'oeuvre",g.evaluate(NX)); g.close()
  # le compte à rebours
  for c in api('brichel','','GET','/creations'):
    if c['category']=='avenir': print('avenir',c['title'],c.get('coming_soon'),c.get('sort_le'))
  c=api('brichel','','POST','/creations',{"title":"Born X Burn III","category":"livres","launch_type":"film","rating":"tp","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True,"poster":P,"tagline":"Le retour des flammes"})['id']
  g=page(b,'cd','brichel',tel=True,W=(393,852)); g.goto(U+'/'); g.wait_for_selector('.sx-drop'); g.wait_for_timeout(3000); g.locator('.sx-drop').evaluate("e=>e.scrollIntoView({block:'center'})"); g.wait_for_timeout(500); g.screenshot(path='/tmp/n/cd1.png'); t=g.inner_text('.sx-drop'); print(repr(t)); ok('plus de dimanche 20 h inventé','20H' not in t and ':' not in t)
  g.close(); b.close(); sys.exit() # la suite est dans planning.py
  T(g,'drop-regler'); g.wait_for_selector(I('pub-quand')); g.wait_for_timeout(1300); g.screenshot(path='/tmp/n/cd2.png'); v=g.evaluate("()=>{const r=document.querySelector('[data-testid=pub-quand]').getBoundingClientRect();return r.top>60&&r.bottom<innerHeight}"); ok('le choix de la date est sous les yeux',v)
  d=(D.datetime.now()+D.timedelta(days=9)).replace(hour=18,minute=30); g.fill(I('pub-quand'),d.strftime('%Y-%m-%dT%H:%M')); T(g,'pub-annonce'); T(g,'pub-dater'); g.wait_for_timeout(300); ok('sans âge : on le demande sur place',g.locator('.of-date .manque').count()==1); T(g,'pub-age-tp'); T(g,'pub-dater'); g.wait_for_timeout(700)
  if not g.locator(I('engagement')).count(): print('avant engagement:',g.inner_text('body')[-300:]); g.screenshot(path='/tmp/n/cd2b.png')
  else:
    [g.locator('.eng-c').nth(i).click() for i in (0,1)]; T(g,'eng-publier'); g.wait_for_timeout(1800); T(g,'fiche-close'); g.wait_for_timeout(1500)
  g.locator('.sx-drop').evaluate("e=>e.scrollIntoView({block:'center'})"); g.wait_for_timeout(500); g.screenshot(path='/tmp/n/cd3.png'); t=g.inner_text('.sx-drop'); print(repr(t)); ok('la vraie date, et le compte',('18 h 30' in t) and ('8' in t)); g.close()
  v=page(b,'pub',None,tel=True,W=(393,852)); v.goto(U+'/'); v.wait_for_selector('.sx-drop'); v.wait_for_timeout(2500); v.locator('.sx-drop').evaluate("e=>e.scrollIntoView({block:'center'})"); v.wait_for_timeout(400); v.screenshot(path='/tmp/n/cd4.png'); t=v.inner_text('.sx-drop'); ok('le public voit la même date','18 h 30' in t and v.locator(I('drop-regler')).count()==0); print(repr(t)); v.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
