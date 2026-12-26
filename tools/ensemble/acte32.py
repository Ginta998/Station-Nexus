"""Rei aide à créer et à ne pas rester seul ; Mina rassure et fait simple ; le public n'a que « J'ai un problème »."""
from base import *
import os,re
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def dit(g):
    a=''
    for _ in range(30):
        g.wait_for_timeout(400); n=g.locator('.eq-bulle').last.inner_text()
        if n==a and g.locator('.eq-choices button').count(): break
        a=n
    return re.sub(r'\s+',' ',a.split('▸')[0].split('+')[-1]).strip()
def rep(g,t):
    g.wait_for_selector('.eq-choices button',timeout=20000); g.wait_for_timeout(600)
    if not g.locator('.eq-choices button',has_text=t).count(): g.locator('.eq-choices button',has_text='Autre chose…').first.click(); g.wait_for_timeout(500)
    l=g.locator('.eq-choices button',has_text=t).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(); g.wait_for_timeout(1500)
def ouvrir(g,k): g.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); g.wait_for_selector(f'[data-testid=ch-{k}]'); g.wait_for_timeout(500); g.locator(f'[data-testid=ch-{k}]').click(); return dit(g)
AS="localStorage.setItem('nx-bulle-mode','equipe');localStorage.removeItem('sx_eq_mem');Math.random=()=>0.97"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'Ada','ada',tel=TEL,W=(W,H)); A.add_init_script(AS)
  def neuf(): A.evaluate("()=>{try{sessionStorage.removeItem('nx-at-view')}catch(e){}}"); os_(A,'ada-okonkwo')
  os_(A,'ada-okonkwo'); ouvrir(A,'rei'); ok('« Je bloque » se voit sans déplier',A.locator('.eq-choices button',has_text='Je bloque').count()==1); A.screenshot(path=f'/tmp/n/{W}_r1.png')
  for q,m in (('page est vide','Huit minutes'),('trop de projets','Un grand'),('personne avec','à deux'),("n'avance plus",'par jour'),("arrive pas",'en tout petit')):
    A.evaluate("()=>window.dispatchEvent(new Event('nx-bulle-ranger'))"); A.wait_for_timeout(400); ouvrir(A,'rei'); rep(A,'Je bloque'); dit(A); rep(A,q); t=dit(A); print('      ',t); ok(q,m in t and len(t)<230)
    if q[:4]=='pers': A.screenshot(path=f'/tmp/n/{W}_r2.png')
  A.evaluate("()=>window.dispatchEvent(new Event('nx-bulle-ranger'))"); ouvrir(A,'rei'); rep(A,'Je bloque'); dit(A); rep(A,'personne avec'); dit(A); rep(A,"écris à quelqu'un"); A.wait_for_timeout(2500); ok('elle mène à quelqu’un : '+A.locator('h1:visible').first.inner_text(),'envoyer' in A.locator('h1:visible').first.inner_text())
  neuf(); ouvrir(A,'mina'); ok('Mina : rassurer se voit',A.locator('.eq-choices button',has_text='assez bien').count()==1); rep(A,'assez bien'); t=dit(A); print('      ',t); A.screenshot(path=f'/tmp/n/{W}_r3.png'); rep(A,'Par quoi'); t=dit(A); print('      ',t); ok('une seule chose','seule chose' in t or 'Rien ne manque' in t)
  neuf(); ouvrir(A,'mina'); rep(A,'trop compliqué'); t=dit(A); print('      ',t); ok('deux boutons suffisent','Deux boutons' in t); A.screenshot(path=f'/tmp/n/{W}_r4.png'); rep(A,'Créer'); A.wait_for_timeout(2500); ok('Créer s’ouvre',A.locator('[data-testid=nxos-geste-creer]').count()==1)
  V=page(b,'Visiteur',None,tel=TEL,W=(W,H)); V.add_init_script(AS); V.goto(U+'/'); V.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); V.wait_for_timeout(3000); V.locator('.eq-bulle').count() or V.locator('[data-testid=eqh-btn]').click(); dit(V); x=V.locator('.eq-choices').inner_text(); V.locator('.eq-autre').count() and V.locator('.eq-autre').click(); x+=V.locator('.eq-choices').inner_text(); ok('le public : un problème, rien pour les artistes','problème' in x and 'assez bien' not in x)
  print(len([e for e in ERR if e[1]=='JS']),'erreurs',ERR[:3])
