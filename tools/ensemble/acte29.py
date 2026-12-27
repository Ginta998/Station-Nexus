"""L'Équipe guide pour de vrai : Rei ouvre l'endroit exact, Élise donne un seul conseil, Inès une seule chose à faire ; celle du lieu passe devant ; cinq visages au plus, avec leurs portraits."""
from base import *
import os,re
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def rep(g,t):
    g.wait_for_selector('.eq-choices button',timeout=20000); g.wait_for_timeout(500)
    if not g.locator('.eq-choices button',has_text=t).count(): g.locator('.eq-choices button',has_text='Autre chose…').first.click(); g.wait_for_timeout(500)
    l=g.locator('.eq-choices button',has_text=t).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(); g.wait_for_timeout(1600)
def dit(g):
    a=''
    for _ in range(30):
        g.wait_for_timeout(400); n=g.locator('.eq-bulle').last.inner_text()
        if n==a and g.locator('.eq-choices button').count(): break
        a=n
    return re.sub(r'\s+',' ',a.split('▸')[0].split('+')[-1]).strip()
def ouvrir(g,k):
    g.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); g.wait_for_selector(f'[data-testid=ch-{k}]'); g.wait_for_timeout(500); g.locator(f'[data-testid=ch-{k}]').click()
def calme(g): g.evaluate("()=>{window.dispatchEvent(new Event('nx-bulle-ranger'));window.__nxos&&window.__nxos.toutFermer()}"); g.keyboard.press('Escape'); g.wait_for_timeout(500); g.keyboard.press('Escape'); g.wait_for_timeout(500)
AS="localStorage.setItem('nx-bulle-mode','equipe');localStorage.removeItem('sx_eq_mem');Math.random=()=>0.97"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.add_init_script(AS); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(7000)
  A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.wait_for_timeout(900); A.screenshot(path=f'/tmp/n/{W}_at_liste.png'); A.locator('[data-testid=ch-rei]').click(); dit(A); A.screenshot(path=f'/tmp/n/{W}_at_rei.png')
  chef=lambda: A.locator('[data-testid=nxos-dock-rei] img').first.get_attribute('src') or ''
  ok('au bureau, Rei devant','rei' in chef())
  for g_,k in (('publier','rei'),('promouvoir','ines'),('comptes','ines'),('voyage','mina'),('creer','rei')):
    A.evaluate("g=>window.dispatchEvent(new CustomEvent('nx-etape',{detail:{g}}))",g_); A.wait_for_timeout(1500); c=chef(); ok(f'{g_} : {k} devant',k in c)
    A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.wait_for_timeout(700); p=A.locator('[data-testid=equipe-choix] button.chef').get_attribute('data-testid'); ok(f'   et première de la liste ({p})',p=='ch-'+k)
    if g_=='comptes': A.screenshot(path=f'/tmp/n/{W}_csc.png')
    A.evaluate("()=>window.dispatchEvent(new Event('nx-bulle-ranger'))"); A.wait_for_timeout(300); A.keyboard.press('Escape'); A.wait_for_timeout(800)
  for via,sel,n in ((['Nexus OS','changer de tête','habille'],'[data-testid=nxos-habiller],.hb,[class*=habiller]','Habiller'),(['Nexus OS','Les widgets','ajoute'],'[data-testid*=galerie],.nxo-gal,[class*=gal]','galerie de widgets'),(['Nexus OS','barre du bas','règle la barre'],'text=/dock/i','la barre'),(['Où est','Un artefact','ontre'],'text=/Toutes les applis/i','toutes les applis'),(['Où est','Un texte','recherche'],'input:visible','la recherche'),(['Où est','Un réglage','Les sons'],'text=/son/i','les réglages du son'),(['Où est','Mes ventes'],'h1:has-text("Comptes")','C.S.C')):
    A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000); ouvrir(A,'rei')
    for v in via: dit(A); rep(A,v)
    A.wait_for_timeout(1800); ok(f'Rei ouvre : {n}',A.locator(sel).first.is_visible() and not A.locator('.eq-bulle').count()); A.screenshot(path=f'/tmp/n/{W}_rei_{re.sub("[^a-z]","",n)}.png')
  A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000); ouvrir(A,'elise'); dit(A); rep(A,'Quel artefact'); dit(A); rep(A,'Je dessine'); dit(A); rep(A,'pose'); t=dit(A); print('    ',t); ok('Élise : un conseil et sa raison','Mannequin' in t and 'Parce que' in t); A.screenshot(path=f'/tmp/n/{W}_elise.png')
  A.locator('.eq-choices button').first.click(); A.wait_for_timeout(5000); A.screenshot(path=f'/tmp/n/{W}_elise2.png'); ok('Élise mène à l’artefact',A.locator('[data-testid=nexus-shop],[class*=at-view],iframe').count()>0)
  for st,u in (('Atelier','/atelier'),('Station','/')):
    A.goto(U+u); A.wait_for_timeout(8000); ouvrir(A,'ines'); dit(A); rep(A,"aujourd'hui"); t=dit(A); print('     Inès,',st,':',t); ok('Inès : une chose, courte',20<len(t)<230); A.screenshot(path=f'/tmp/n/{W}_ines_{st}.png')
    if A.locator('.eq-choices button',has_text='Et à part ça').count(): rep(A,'Et à part ça'); print('     puis',dit(A))
  A.locator('.eq-choices button').first.click(); A.wait_for_timeout(7000); ok('elle y emmène : '+' / '.join(A.locator('h1:visible').all_inner_texts())[:60],A.locator('h1:visible',has_text=re.compile('ublier|uvres|montrer|envoyer|BORN|Born|ervices|outien|hiffres|ommandes')).count()>0); A.screenshot(path=f'/tmp/n/{W}_ines_va.png')
  A.evaluate("()=>localStorage.setItem('nx-bulle-mode','messages')")
  A.goto(U+'/'); A.wait_for_timeout(8000); A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.wait_for_timeout(700); A.locator('[data-testid=bm-messages]').click(); A.wait_for_timeout(2500); n=A.locator('[data-testid=gens] button').count(); ok(f'visages : {n-1} au plus 5, puis Tous',n<=6 and A.locator('[data-testid=gn-tous]').count()==1); A.screenshot(path=f'/tmp/n/{W}_gens.png'); print('     portraits :',A.evaluate("()=>[...document.querySelectorAll('[data-testid=gens] .cp-tete')].map(e=>e.style.backgroundImage.slice(0,60))"))
  A.locator('[data-testid=gn-tous]').click(); A.wait_for_timeout(1500); ok('Tous : la liste entière',A.locator('.cp-liste').count()==1); A.screenshot(path=f'/tmp/n/{W}_tous.png')
  print(len([e for e in ERR if e[1]=='JS']),'erreurs',ERR[:4])
