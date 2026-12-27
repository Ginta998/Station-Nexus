# Le thème de chacun reste à lui : Brichel, deux visiteurs avec compte, un visiteur sans compte ; et il suit le compte d'un appareil à l'autre
import sys,os; sys.path.insert(0,'/home/claude/reel')
from base import *
def ok(n,c,d=''): print('  OK' if c else '  FAIL',n,'' if c else d,flush=True)
TH=lambda g:g.evaluate("()=>{const c=getComputedStyle(document.documentElement);return ['--brand','--bg-primary','--bg-secondary','--text-primary','--font-display'].map(k=>c.getPropertyValue(k).trim()).join('|').slice(0,90)}")  # les vraies couleurs à l'écran
V={}  # thème -> ses couleurs
DEF=lambda:api(None,None,'GET','/settings').get('default_theme')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  def app(n,q): g=page(b,n,q,tel=False,W=(1280,850)); va(g); return g
  def va(g,u='/'): g.goto(U+u); g.wait_for_timeout(4500)
  def choisir(g,k):
    va(g,'/parametres'); l=g.locator('[data-testid=settings-tab-apparence]'); l.wait_for(timeout=40000); l.click(); g.wait_for_timeout(1200)
    p=g.locator(f'[data-testid=theme-{k}]'); p.wait_for(state='attached',timeout=20000); p.evaluate("e=>e.closest('.tha-fam').scrollIntoView({block:'center'})"); g.wait_for_timeout(500)
    if p.get_attribute('aria-expanded')!='true': p.evaluate('e=>e.click()'); g.wait_for_timeout(1300)  # le panneau s'ouvre, puis on choisit à la souris
    c=p.locator('em').bounding_box(); g.mouse.move(c['x']+c['width']/2,c['y']+c['height']/2); g.wait_for_timeout(700); g.mouse.down(); g.mouse.up(); g.wait_for_timeout(900)
    ok(f'{g.nom} choisit {k}',g.evaluate("()=>localStorage.getItem('sx_theme')")==k); V[k]=TH(g) if g.evaluate("()=>localStorage.getItem('sx_theme')")==k else 'pas choisi'
  A=app('Brichel','brichel'); M=app('Marie','marie'); S=app('Sacha','sacha'); I=app('Inconnu',None)
  d0=DEF(); t0={g.nom:TH(g) for g in (A,M,S,I)}; print('   au départ',t0,'défaut',d0)
  va(M,'/parametres'); M.locator('[data-testid=settings-tab-apparence]').click(); M.wait_for_timeout(1500)
  K=M.evaluate("()=>[...document.querySelectorAll('.tha .acc-b')].map(x=>x.dataset.testid.slice(6))"); print('   thèmes offerts au public',len(K)); K=[k for k in ('os-hiver-neige','os-tokyo','os-terres','os-labo') if k in K]; print('  ',K)
  choisir(M,K[0]); ok('Marie voit son choix',TH(M)==V[K[0]],TH(M))
  M.wait_for_timeout(8000)
  for g in (A,S,I): va(g)
  ok('Brichel, Sacha et l’inconnu gardent le leur',all(TH(g)==t0[g.nom] for g in (A,S,I)),str([TH(g) for g in (A,S,I)]))
  choisir(I,K[1]); ok('un visiteur sans compte choisit aussi',TH(I)==V[K[1]]); choisir(A,K[2]); ok('Brichel choisit le sien',TH(A)==V[K[2]],TH(A)); A.wait_for_timeout(8000)
  for g in (M,S,I): va(g)
  ok('chacun le sien',[TH(M),TH(S),TH(I)]==[V[K[0]],t0['Sacha'],V[K[1]]],str([TH(M),TH(S),TH(I)])); N=app('Nouveau',None); ok('un nouveau visiteur voit le thème de la Station',TH(N)==t0['Inconnu'],TH(N)); ok('le thème de la Station n’a pas bougé',DEF()==d0)
  r=api('marie',None,'PUT','/settings',{'default_theme':K[3]}); ok(f"Marie ne peut pas changer le thème de tous ({r.get('_')})",r.get('_')==403)
  M2=app('Marie, autre appareil','marie'); va(M2); ok('le choix de Marie la suit sur un autre appareil',TH(M2)==V[K[0]],TH(M2))
  choisir(M2,K[3]); M2.context.close(); va(M); M.wait_for_timeout(2500)
  M3=app('Marie, troisième appareil','marie'); va(M3); ok('choisi puis fermé tout de suite : gardé dans le compte',TH(M3)==V[K[3]],TH(M3)); va(M); ok('et le premier appareil suit',TH(M)==V[K[3]],TH(M))
  M.wait_for_timeout(7000); va(M3); ok('aucun appareil ne remet l’ancien',TH(M3)==V[K[3]],TH(M3))
  # les favoris : un vieil appareil n'efface pas ceux ajoutés ailleurs
  FAV=lambda g:sorted(g.evaluate("()=>JSON.parse(localStorage.getItem('sx_favorites')||'[]')")); srv=lambda:(lambda d:d.get('user',d))(api('marie',None,'GET','/auth/me'))
  c=[x['id'] for x in M3.evaluate("()=>fetch('/api/creations').then(r=>r.json())")][:2]
  M3.evaluate("c=>{localStorage.setItem('sx_favorites',JSON.stringify([c]))}",c[0]); M3.wait_for_timeout(8000); va(M); M.wait_for_timeout(7000); ok('les favoris suivent aussi',c[0] in FAV(M) and c[0] in srv().get('favorites',[]),str(FAV(M)))
  # se déconnecter : l'appareil oublie, la personne d'après a le thème de la Station
  va(M,'/parametres'); M.locator('[data-testid=settings-tab-compte]').click(); M.wait_for_timeout(1500); M.add_init_script("localStorage.removeItem('sx_token')"); M.locator('[data-testid=account-logout]').click(); M.wait_for_timeout(6000); va(M)
  ok('après la déconnexion, le thème de la Station',TH(M)==t0['Inconnu'],TH(M)); ok('ni thème ni favoris laissés',M.evaluate("()=>!localStorage.getItem('sx_theme')&&!JSON.parse(localStorage.getItem('sx_favorites')||'[]').length"))
  ok('le compte, lui, a tout gardé',srv()['preferences'].get('sx_theme')==K[3] and c[0] in srv()['favorites'],str(srv()['preferences'].get('sx_theme')))
  va(A); ok('Brichel a toujours le sien',TH(A)==V[K[2]],TH(A)); ok('et la Station aussi',DEF()==d0)
  print('JS',ERR)
