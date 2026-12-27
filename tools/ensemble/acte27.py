"""Le bonjour reste une petite phrase ; si on demande, chacune dit toujours ce qu'elle fait ; Inès aide à se faire connaître et emmène au bon endroit."""
from base import *
import os,re
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
NOM={'mina':'votre guide','rei':'ingénieure de bord','ines':'directrice commerciale','sayuri':'occupe de la sécurité','elise':'je fabrique les artefacts'}
DIT={'mina':'je vous dis quoi faire en premier','rei':'aide à publier','ines':'annoncer','sayuri':'arrête les robots','elise':'quoi sert chaque artefact'}
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def lire(g,t=12000):
    a=''
    for _ in range(int(t/400)):
        g.wait_for_timeout(400); n=g.locator('.eq-bulle').last.inner_text()
        if n==a and g.locator('.eq-choices button').count(): return re.sub(r'\s+',' ',n)
        a=n
    return re.sub(r'\s+',' ',a)
def rep(g,t):
  if not g.locator('.eq-choices button',has_text=t).count(): g.locator('.eq-choices button',has_text='Autre chose…').first.click(); g.wait_for_timeout(500)
  l=g.locator('.eq-choices button',has_text=t).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(); g.wait_for_timeout(1500)
def ouvrir(g,sel): g.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); g.wait_for_selector(sel); g.wait_for_timeout(400)
def tour(g,ou,nom):
    for k,d in DIT.items():
        ouvrir(g,f'[data-testid=ch-{k}]'); g.locator(f'[data-testid=ch-{k}]').click(); t=lire(g); d0=t.split('▸')[0].split('+')[-1]; print('     ',d0[:150]); ok(f'{nom} · {k} : une petite phrase, pas de pavé',d not in d0 and len(d0)<190)
        rep(g,'à quoi, exactement'); t=lire(g); r=g.evaluate("()=>{const b=document.querySelector('.eq-bulle').getBoundingClientRect();return b.top>=0&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1}"); ok(f'{nom} · {k} détaille, bulle entière',r and d in t); g.screenshot(path=f'/tmp/n/{W}_{ou}_{k}.png')
        ok(f'{nom} · {k} : son rôle et sa mission d’abord','Je suis' in t and 'Ma mission' in t and t.index('Ma mission')<t.index('– '))
        ok(f'{nom} · {k} : une seule fois « qui »',len(re.findall('ui êtes-vous|tu es qui|ui es-tu',t))==1)
        rep(g,re.compile('qui')); q=lire(g); ok(f'{nom} · {k} dit qui elle est',NOM[k] in q)
        if k!='mina': ok(f'{nom} · {k} : « Capitaine » pour toi seul',('Capitaine' not in t) or ou[0]=='b')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); AS="localStorage.setItem('nx-bulle-mode','equipe');localStorage.removeItem('sx_eq_mem');Math.random=()=>0.97"
  A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.add_init_script(AS); A.goto(U+'/'); A.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); A.wait_for_timeout(2500)
  ouvrir(A,'[data-testid=equipe-choix]'); print('   ',A.locator('[data-testid=equipe-choix]').inner_text().replace('\n',' | ')); A.screenshot(path=f'/tmp/n/{W}_liste.png'); tour(A,'bs','Station')
  A.goto(U+'/'); A.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); A.wait_for_timeout(2500); ouvrir(A,'[data-testid=ch-ines]'); A.locator('[data-testid=ch-ines]').click(); lire(A); rep(A,'êtes-vous'); t=lire(A); ok('« Qui êtes-vous ? » : Inès répond, dès la première fois','Faire connaître, vendre, compter' in t and 'à peine' not in t); rep(A,'au fond'); ok('sa vie privée, elle, attend','à peine' in lire(A))
  for via,cible,sel in ((['Faire connaître','où partager'],'montrer','.gs h1,h1'),(['Annoncer une création','Fixer la date'],'planning','h1'),(['Gagner ma vie','Ouvrir le soutien','-moi'],'soutien','h1')):
    A.goto(U+'/'); A.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); A.wait_for_timeout(2500); ouvrir(A,'[data-testid=ch-ines]'); A.locator('[data-testid=ch-ines]').click(); lire(A)
    for v in via: rep(A,v); (v!=via[-1]) and lire(A)
    A.wait_for_timeout(9000); h=' / '.join(A.locator('h1:visible').all_inner_texts()); ok(f'Inès emmène : {h[:60]} {A.url[len(U):]}','etape' in A.url or '/atelier' in A.url); A.screenshot(path=f'/tmp/n/{W}_va_{cible}.png')
  D=page(b,'Ada','ada',tel=TEL,W=(W,H)); D.add_init_script(AS); os_(D,'ada-okonkwo'); tour(D,'aa','Atelier d Ada')
  ouvrir(D,'[data-testid=ch-ines]'); D.locator('[data-testid=ch-ines]').click(); lire(D); rep(D,'Faire connaître'); lire(D); rep(D,'où partager'); D.wait_for_timeout(1500); ok('dans l Atelier, la page s ouvre sans quitter',D.locator('h1:visible',has_text='montrer').count()==1); D.screenshot(path=f'/tmp/n/{W}_va_atelier.png')
  V=page(b,'Visiteur',None,tel=TEL,W=(W,H)); V.add_init_script(AS); V.goto(U+'/'); V.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); V.wait_for_timeout(2500)
  if not V.locator('.eq-bulle').count(): V.locator('[data-testid=eqh-btn]').click()
  t=lire(V); ok('le visiteur : rien ne change','exactement' not in t); print(len([e for e in ERR if e[1]=='JS']),'erreurs')
