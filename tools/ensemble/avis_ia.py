# « Tu penses quoi de l'IA ? » : les cinq répondent, chacune la sienne
import os
from base import *
TEL=os.environ.get('TEL')=='1'
MOT={'ines':'Je suis contre','sayuri':'Je suis pour','rei':"Je n'aime pas ça",'elise':"Je m'en méfie",'mina':"s'arrête devant une œuvre"}; EUX={'ines':"n'entre pas ici",'sayuri':'affaire à moi','rei':'moche ensemble','elise':'la faire soi-même','mina':'je ne négocie pas'}
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'A','brichel',tel=TEL,W=(360,780) if TEL else (1440,900)); g.goto(U+'/atelier'); g.wait_for_selector('[data-testid=nxos-dock]'); g.wait_for_timeout(5000); g.evaluate("()=>localStorage.setItem('nx-bulle-mode','equipe')")
  bul=lambda: g.locator('.eq-bulle').inner_text()
  def att(): 
    for _ in range(60):
      if g.locator('.eq-choices button').count(): break
      g.wait_for_timeout(300)
    g.wait_for_timeout(450)
  def rep(t):
    att()
    for _ in range(4):
      l=g.locator('.eq-choices button',has_text=t)
      if l.count(): l.first.scroll_into_view_if_needed(); l.first.click(); g.wait_for_timeout(500); return True
      m=g.locator('.eq-choices button',has_text='Autre chose…')
      if not m.count(): break
      m.first.click(); g.wait_for_timeout(500)
    print('   pas trouvé',t,'|',g.locator('.eq-choices button').all_inner_texts()); return False
  def lire(jusqua):  # tout ce qu'elle dit jusqu'aux réponses
    vu=''
    for _ in range(140):
      x=bul(); vu+=('' if x in vu else '\n'+x)
      if g.locator('.eq-choices button',has_text=jusqua).count(): return vu
      g.wait_for_timeout(250)
    return vu
  for w in MOT:
    g.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); g.wait_for_selector('[data-testid=equipe-choix]'); g.wait_for_timeout(700); g.locator(f'[data-testid=ch-{w}]').click(); g.wait_for_timeout(1500)
    r=rep("quoi de l'IA"); v=lire('Et ceux qui'); ok(f'{w} : son avis',r and MOT[w] in v); g.screenshot(path=f'/tmp/n/av_{w}.png'); d=g.evaluate("()=>{const r=document.querySelector('.eq-bulle').getBoundingClientRect();return r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<0}"); ok(f'{w} : la bulle tient',not d)
    if w=='ines': rep('Sayuri est pour'); v=lire('Et ceux qui'); ok('ines : la pique','à table' in v)
    if w=='mina': rep('Non.'); v=lire('Et ceux qui'); ok('mina : sa question a une réponse','Cherchez son nom' in v)
    rep('Et ceux qui'); v=lire('Merci. Une autre'); ok(f'{w} : ceux qui l’utilisent',EUX[w] in v); rep('Merci. Une autre'); att(); g.screenshot(path=f'/tmp/n/avm_{w}.png')
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
