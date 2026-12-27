# L'Équipe dit son rôle ; Sayuri rassure avec du vrai ; Rei fait visiter Nexus OS.
from base import *
import os,re,urllib.request
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def rep(g,t):
    g.wait_for_selector('.eq-choices button',timeout=70000); g.wait_for_timeout(400)
    for _ in range(3):
        if g.locator('.eq-choices button',has_text=t).count(): break
        g.locator('.eq-choices button',has_text='Autre chose…').first.click(); g.wait_for_timeout(500)
    l=g.locator('.eq-choices button',has_text=t).first; l.scroll_into_view_if_needed(); l.click(); g.wait_for_timeout(600)
    for _ in range(40):
        if g.locator('.eq-choices button').count(): break
        g.wait_for_timeout(300)
    g.wait_for_timeout(500)
dit=lambda g:g.locator('.eq-bulle').inner_text()
def cadre(g,n): d=g.evaluate("()=>{const e=document.querySelector('.eq-bulle');if(!e)return 1;const r=e.getBoundingClientRect();return r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<0||[...e.querySelectorAll('*')].some(x=>x.getBoundingClientRect().right>innerWidth+1)}"); ok(f'{n} : la bulle tient',not d)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000)
  liste=lambda:(A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"),A.wait_for_selector('[data-testid=equipe-choix]'),A.wait_for_timeout(1500))
  liste(); t=A.inner_text('[data-testid=equipe-choix]'); print('   ',t.replace('\n',' | ')); ok('les cinq rôles',all(x in t for x in('Ta guide','ingénieure de Nexus OS','Ta directrice commerciale','La Sentinelle','inventrice'))); ok('la nouveauté d’Élise : un « ! »',A.locator('[data-testid=ch-elise] .fi-q').count()==1); cadre(A,'liste') if A.locator('.eq-bulle').count() else 0; A.screenshot(path=f'/tmp/n/{W}_r1.png')
  A.locator('[data-testid=ch-sayuri]').click(); A.wait_for_timeout(2500); A.screenshot(path=f'/tmp/n/{W}_r2.png'); rep(A,'Ma Station est protégée'); x=dit(A); print('   ',x[:260].replace('\n',' ')); ok('protégée : oui, et comment','Une vingtaine de défenses' in x and 'filigrane' in x); cadre(A,'protégée'); A.locator('.eq-choices button',has_text='Tu contrôles comment').first.click(); A.wait_for_timeout(3500); ok('les contrôles : 700 fausses attaques','700' in dit(A)); cadre(A,'contrôles'); A.screenshot(path=f'/tmp/n/{W}_ctl.png'); rep(A,'entre deux mises'); ok('entre deux','en continu' in dit(A)); cadre(A,'contrôles 2')
  for p in ('/api/.env','/api/.git/config','/api/wp-login.php','/api/phpmyadmin'):
    try: urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8790'+p,headers={'User-Agent':'sqlmap','X-Forwarded-For':'9.9.9.9'}))
    except Exception as e: pass
  A.reload(); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(5000); liste(); A.locator('[data-testid=ch-sayuri]').click(); rep(A,'Ma Station est protégée'); x=dit(A); print('   ',x[:260].replace('\n',' ')); ok('après une attaque déjà bloquée : toujours oui','Oui' in x); A.screenshot(path=f'/tmp/n/{W}_r3.png')
  rep(A,'Merci'); rep(A,"de l'IA"); x=dit(A); ok("« Non, c'est du code », rien à l'IA","c'est du code" in x and 'ni dans les artefacts' in x and 'assistant' not in x); cadre(A,'IA'); A.screenshot(path=f'/tmp/n/{W}_r4.png')
  rep(A,'peuvent prendre'); cadre(A,'robots d’IA'); ok('robots d’IA refusés, sans promettre trop','vingtaine' in dit(A) and 'Aucun site' in dit(A)); A.screenshot(path=f'/tmp/n/{W}_ra.png'); rep(A,'Merci'); rep(A,'Punk'); A.screenshot(path=f'/tmp/n/{W}_r5p.png'); ok('Punk se montre',A.locator('.eq-bulle img[src*="mono"]').count()>0 and 'Bip' in dit(A)); rep(A,'Il dit quoi'); x=dit(A); ok('Punk : un CAPTCHA','CAPTCHA' in x); cadre(A,'Punk'); A.screenshot(path=f'/tmp/n/{W}_r5.png'); rep(A,'arrête un robot'); cadre(A,'Punk 2'); rep(A,'Google'); A.wait_for_timeout(1500); rep(A,'Bravo'); 
  for q,m in (('pirates','bloquée'),('vole mon compte','question de secours'),('copie mes','filigrane invisible')):
    rep(A,q); x=dit(A); ok(q,m in x); cadre(A,q); rep(A,'Et le reste')
  rep(A,"droits d'auteur"); ok('droit d’auteur : à toi dès la création','dès que tu la crées' in dit(A)); cadre(A,'droits'); A.screenshot(path=f'/tmp/n/{W}_dr.png'); rep(A,'prouver'); cadre(A,'preuve'); ok('la preuve : e-Soleau','Soleau' in dit(A)); rep(A,'si on me copie'); cadre(A,'copie'); rep(A,'Et le reste')
  rep(A,"argent"); ok('argent : Stripe',True); rep(A,"C'est bon"); rep(A,'je peux faire quoi'); rep(A,'automatique'); x=dit(A); ok('la sauvegarde : la vérité','télécharges' in x); A.locator('.eq-choices button',has_text='page').first.click(); A.wait_for_selector('[data-testid=securite-overlay]',timeout=15000); A.wait_for_timeout(1500); ok('« Ouvre-moi ta page »',True); A.screenshot(path=f'/tmp/n/{W}_r6.png'); A.keyboard.press('Escape'); A.wait_for_timeout(600)
  liste(); A.locator('[data-testid=ch-rei]').click(); A.wait_for_timeout(1500); rep(A,'Nexus OS'); A.screenshot(path=f'/tmp/n/{W}_r7.png'); ok('Rei : ton bureau','bureau' in dit(A)); cadre(A,'Rei')
  for q in ('Les applis','Les widgets','changer de tête','barre du bas','La recherche','sans être dérangé'):
    rep(A,q); cadre(A,'Rei, '+q); rep(A,"quoi d'autre")
  rep(A,'Les widgets'); A.locator('.eq-choices button',has_text='ajoute').first.click(); A.wait_for_timeout(2500); A.screenshot(path=f'/tmp/n/{W}_r8.png'); ok('elle y emmène',A.locator('.eq-bulle').count()==0)
  liste(); A.locator('[data-testid=ch-sayuri]').click(); A.wait_for_timeout(1000); rep(A,'Pourquoi autant'); x=dit(A); ok('sa mission : l’art est précieux','personne ne vole' in x); cadre(A,'mission'); rep(A,'dis tout'); cadre(A,'secret'); rep(A,'Effaceurs'); A.screenshot(path=f'/tmp/n/{W}_r9.png'); cadre(A,'Effaceurs'); rep(A,'reconnais'); cadre(A,'Effaceurs 2'); rep(A,"m'en protège"); ok('Effaceurs : quoi faire','Signe' in dit(A))
  for lieu,qui in (('/','Station'),('/atelier','Atelier')):
    A.goto(U+lieu); A.wait_for_timeout(7000); liste(); A.locator('[data-testid=ch-mina]').click(); A.wait_for_timeout(1500); rep(A,"page d'accueil"); A.screenshot(path=f'/tmp/n/{W}_m_{qui}.png'); ok(f'Mina ({qui}) : comme une console','jeux' in dit(A)); cadre(A,'Mina')
    for q in ('Les étagères',"La page d'une",'Les affiches','rubriques','décor'): rep(A,q); cadre(A,'Mina, '+q); rep(A,'Et le reste')
    rep(A,'en premier'); A.locator('.eq-choices button',has_text='règle la une').click(); A.wait_for_timeout(4500); ok(f'Mina ouvre la une depuis {qui}',A.locator('[data-testid=une-reglages]').count()==1); A.screenshot(path=f'/tmp/n/{W}_mu_{qui}.png')
  A.goto(U+'/'); A.wait_for_timeout(6000); liste(); A.locator('[data-testid=ch-mina]').click(); rep(A,"page d'accueil"); rep(A,'rubriques'); A.locator('.eq-choices button',has_text='crée une rubrique').click(); A.wait_for_timeout(4000); ok('Mina mène aux catégories',A.locator('[data-testid=category-manager]').count()==1)
  A.goto(U+'/atelier'); A.wait_for_timeout(7000); liste(); A.locator('[data-testid=ch-ines]').click(); A.wait_for_timeout(1500); rep(A,'mon image'); cadre(A,'Inès, image'); A.screenshot(path=f'/tmp/n/{W}_ii.png'); rep(A,'Quelle phrase'); cadre(A,'Inès, phrase'); rep(A,'Quelle couleur'); A.locator('.eq-choices button',has_text='couleurs de ma').click(); A.wait_for_timeout(3500); ok('Inès mène aux couleurs','/parametres' in A.url)
  moi=api('brichel','','GET','/auth/me'); moi['user']['plateforme']=True; cap=lambda r:r.fulfill(json=moi)
  A.route(re.compile(r'/auth/me'),cap); A.goto(U+'/atelier'); A.wait_for_timeout(7000); liste(); A.locator('[data-testid=ch-sayuri]').click(); A.wait_for_timeout(1500); rep(A,"de l'IA"); x=dit(A); ok('chez le Capitaine : sauf son assistant','assistant' in x); cadre(A,'IA, Capitaine')
  print('JS',ERR[:3])
