# Paramètres › Crédits : la galerie, une page d'artiste, le retour, un son ; et plus rien au bas d'Apparence ni de Son
import sys,os; sys.path.insert(0,'/home/claude/reel')
from base import *
W=int(os.environ.get('W','390')); Q=os.environ.get('Q','brichel'); TH=os.environ.get('TH','')
def ok(n,c): print('  OK' if c else '  FAIL',n)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'A',Q if Q!='public' else None,tel=W<700,W=(W,844 if W<700 else 1000))
  if TH: A.add_init_script("localStorage.setItem('sx_atelier_mode','%s')"%TH)
  S=lambda n:(A.wait_for_timeout(900),A.screenshot(path=f'/tmp/n/{W}_cr_{n}{TH}{"" if Q=="brichel" else Q}.png'))
  A.goto(U+'/parametres'); A.wait_for_selector('[data-testid=settings-tab-credits]',timeout=60000); A.wait_for_timeout(2500)
  for t in ('apparence','son'):
    A.locator(f'[data-testid=settings-tab-{t}]').click(); A.wait_for_timeout(1500); ok(f'plus de crédits dans {t}',A.locator('[data-testid^=credits]').count()==0)
  A.locator('[data-testid=settings-tab-credits]').click(); A.wait_for_selector('[data-testid=credits]'); A.wait_for_timeout(2500); S('1'); ok('sans IA, pour les décors, les portraits et les sons',A.locator('text=chaque son a été fait par un artiste, sans intelligence artificielle').count()==1)
  M="(()=>{let x=document.querySelector('.cr');while(x&&!(x.scrollHeight>x.clientHeight+4&&/auto|scroll/.test(getComputedStyle(x).overflowY)))x=x.parentElement;return x||document.scrollingElement})()"
  print('hauteur',A.evaluate(f"()=>{M}.scrollHeight"),'tuiles',A.locator('.cr-t').count(),'lignes',A.locator('.cr-l li').count())
  for i in range(1,5): A.evaluate(f"i=>{{{M}.scrollTop=i*({M}.clientHeight-60)}}",i); S(f'1{i}')
  ok('rien ne dépasse',A.evaluate(f"()=>{M}.scrollWidth<={M}.clientWidth+2 && document.documentElement.scrollWidth<=innerWidth+2"))
  A.evaluate(f"()=>{{{M}.scrollTop=1e6}}"); S('fin')
  A.locator('[data-testid="cr-Caz"]').scroll_into_view_if_needed(); S('jeux')
  ok('la Station ne se crédite pas elle-même',A.locator('[data-testid="cr-Station Nexus"]').count()==0)
  bad=A.evaluate("()=>[...document.querySelectorAll('.cr img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)"); ok(f'toutes les images existent {bad[:5]}',not bad)
  petit=A.evaluate("()=>[...document.querySelectorAll('.cr *')].filter(x=>x.children.length==0&&x.textContent.trim()&&parseFloat(getComputedStyle(x).fontSize)<12).length"); ok('aucun texte sous 12 px',petit==0)
  n=A.evaluate("()=>[...document.querySelectorAll('.cr-t,.cr-l button,.cr-une')].map(x=>x.dataset.testid).filter(x=>x&&x!='cr-une'&&!x.startsWith('cr-play'))"); vides=[]
  for x in n:
    A.locator(f'[data-testid="{x}"]').first.click(); A.wait_for_selector('[data-testid=cr-artiste]'); A.wait_for_timeout(250)
    if A.locator('.cr-det li').count()==0 or A.evaluate("()=>[...document.querySelectorAll('.cr img')].some(i=>i.complete&&!i.naturalWidth)"): vides.append(x)
    if x in ('cr-CraftPix','cr-Les maîtres de la peinture','cr-Atelier Magicae','cr-AlkaKrab','cr-Out of Tokens Studio','cr-Fritzenko','cr-Caz','cr-Wenrexa','cr-Limofeus'): S(x[3:].split()[0]+x[-3:])
    A.locator('[data-testid=cr-retour]').click(); A.wait_for_timeout(120)
  ok(f'les {len(n)} artistes s’ouvrent {vides}',not vides)
  y=A.evaluate(f"()=>{M}.scrollTop"); ok(f'le retour garde la place ({round(y)})',y>200)
  p=A.locator('[data-testid="cr-play-Nathan Gibson"]'); p.scroll_into_view_if_needed(); p.click(); A.wait_for_timeout(800); ok('le bouton Écouter reste dans la liste',A.locator('[data-testid=cr-artiste]').count()==0)
  print('JS',ERR)
