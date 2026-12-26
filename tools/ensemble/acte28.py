"""« J'ai un problème » : un visiteur et une artiste l'écrivent à Mina, Brichel le lit dans la tour et répond, la réponse arrive dans leurs Messages."""
from base import *
import os,re
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def bulle(g):
    if not g.locator('.eq-bulle').count(): g.locator('[data-testid=eqh-btn]').click()
    g.wait_for_selector('.eq-choices button',timeout=20000)
def rep(g,t):
    g.wait_for_selector('.eq-choices button',timeout=20000); g.wait_for_timeout(500)
    if not g.locator('.eq-choices button',has_text=t).count(): g.locator('.eq-choices button',has_text='Autre chose…').first.click(); g.wait_for_timeout(500)
    l=g.locator('.eq-choices button',has_text=t).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(); g.wait_for_timeout(1800)
def petit(g): return g.evaluate("()=>[...document.querySelectorAll('.pb *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12).length")
AS="localStorage.setItem('nx-bulle-mode','equipe');localStorage.removeItem('sx_eq_mem');Math.random=()=>0.97"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  V=page(b,'Visiteur',None,tel=TEL,W=(W,H)); V.add_init_script(AS); V.goto(U+'/'); V.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); V.wait_for_timeout(3000)
  bulle(V); rep(V,"J'ai un problème"); V.screenshot(path=f'/tmp/n/{W}_mina_pb.png'); rep(V,"Je l'écris")
  V.wait_for_selector('[data-testid=probleme]'); V.wait_for_timeout(700); V.screenshot(path=f'/tmp/n/{W}_pb.png',full_page=False); ok('aucun texte sous 12 px',petit(V)==0)
  V.locator('[data-testid=pb-envoyer]').click(); V.wait_for_timeout(300); ok('vide : elle le dit',V.locator('.pb-err').count()==1)
  V.fill('[data-testid=pb-texte]',"Je touche Lancer sur Katana Kid et rien ne se passe."); V.fill('[data-testid=pb-nom]','Lina'); V.set_input_files('[data-testid=pb-image]',f'/tmp/n/{W}_pb.png'); V.wait_for_timeout(700); V.screenshot(path=f'/tmp/n/{W}_pb2.png')
  V.locator('[data-testid=pb-envoyer]').click(); V.wait_for_selector('.pb-ok',timeout=15000); V.wait_for_timeout(500); V.screenshot(path=f'/tmp/n/{W}_pb3.png'); ok('transmis','Messages' in V.locator('.pb-ok').inner_text()); V.locator('[data-testid=pb-fini]').click()
  D=page(b,'Ada','ada',tel=TEL,W=(W,H)); D.add_init_script(AS); D.goto(U+'/ada-okonkwo/'); D.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); D.wait_for_timeout(2500)
  D.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); D.locator('[data-testid=ch-mina]').click(); rep(D,"J'ai un problème"); rep(D,"Je l'écris"); D.wait_for_selector('[data-testid=probleme]'); ok('Ada : pas de prénom à écrire',D.locator('[data-testid=pb-nom]').count()==0)
  D.fill('[data-testid=pb-texte]',"Mon affiche ne s'enregistre pas."); D.locator('[data-testid=pb-envoyer]').click(); D.wait_for_selector('.pb-ok',timeout=15000); ok('Ada : transmis',True); D.locator('[data-testid=pb-fini]').click()
  A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.goto(U+'/tour?onglet=vue'); A.wait_for_timeout(6000); A.screenshot(path=f'/tmp/n/{W}_tour0.png'); A.goto(U+'/tour?onglet=problemes'); A.wait_for_timeout(5000); A.screenshot(path=f'/tmp/n/{W}_tour.png')
  t=A.locator('body').inner_text(); ok('la tour : les deux y sont','Lina' in t and "ne s'enregistre pas" in t); ok('avec la page et la version','version' in t)
  for q,m in (('Lina','Merci Lina, je regarde.'),("s'enregistre",'Ada, recharge une fois.')):
    c=A.locator('.tpb',has_text=q).first; c.locator('[data-testid=tpb-repondre]').click(); c.locator('[data-testid=tpb-reponse]').fill(m); c.locator('[data-testid=tpb-envoyer]').click(); A.wait_for_timeout(2000)
  A.locator('[data-testid=tpb-o-encours]').click(); A.wait_for_timeout(600); ok('répondu : en cours',A.locator('.tpb').count()>=2); A.screenshot(path=f'/tmp/n/{W}_tour2.png'); A.locator('[data-testid=tpb-regle]').first.click(); A.wait_for_timeout(1500); A.locator('[data-testid=tpb-o-regle]').click(); A.wait_for_timeout(500); ok('réglé',A.locator('.tpb').count()>=1)
  for g,m,n in ((V,'Merci Lina','le visiteur'),(D,'recharge une fois','Ada, chez elle')):
    g.reload(); g.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); g.wait_for_timeout(6000); ok(f'{n} : un message l’attend',g.locator('.eqh-n').count()==1)
    g.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); g.wait_for_timeout(1500)
    if g.locator('[data-testid=bm-messages]').count(): g.locator('[data-testid=bm-messages]').click(); g.wait_for_timeout(3500)
    ok(f'{n} : la réponse est dans ses Messages',m in g.locator('body').inner_text()); g.screenshot(path=f"/tmp/n/{W}_rep_{'v' if g is V else 'a'}.png")
  print(len([e for e in ERR if e[1]=='JS']),'erreurs',[e for e in ERR][:4])
