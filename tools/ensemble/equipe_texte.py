# la bulle de l'Équipe : taille réelle du texte sur l'écran, A+ ne grossit que le texte, tout reste atteignable
from base import *
M="()=>{const v=visualViewport.scale,b=document.querySelector('.eq-bulle'),R=b.getBoundingClientRect(),f=s=>{const e=b.querySelector(s);return e?+(parseFloat(getComputedStyle(e).fontSize)*v).toFixed(1):0},c=b.querySelector('.eq-choices'),L=[...document.querySelectorAll('.eq-choices button')].at(-1)?.getBoundingClientRect(),h=document.querySelector('.eqh').getBoundingClientRect();return {echelle:+v.toFixed(2),dit:f('.eq-say'),choix:f('.eq-choices button'),petit:f('.eq-id small'),larg:Math.round(R.width),haut:Math.round(h.top),deborde:b.scrollWidth-b.clientWidth,choixDefile:c?c.scrollHeight-c.clientHeight:0,ecran:innerHeight}}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for nom,W,tel in (('412',(412,915),True),('360',(360,640),True),('pc',(1440,900),False)):
    g=page(b,nom,'brichel',tel=tel,W=W); g.goto(U+'/'); g.wait_for_timeout(5000); g.evaluate("t=>localStorage.setItem('sx_theme',t)",'os-edo'); g.goto(U+'/'); g.wait_for_timeout(5500)
    g.evaluate("()=>document.querySelector('[data-testid=eqh-btn]').click()"); g.wait_for_timeout(1500)
    g.wait_for_timeout(1500)
    g.screenshot(path=f'/tmp/n/et_{nom}0.png')
    for i in ('bm-equipe','ch-ines','fi-ines'):
      if g.locator(f'[data-testid={i}]').count(): g.evaluate("i=>document.querySelector(`[data-testid=${i}]`).click()",i); g.wait_for_timeout(1500)
    g.wait_for_timeout(3500); a=g.evaluate(M); g.screenshot(path=f'/tmp/n/et_{nom}a.png'); print(nom,a); g.locator('.eq-bulle').first.screenshot(path=f'/tmp/n/eb_{nom}.png')
    for i in range(4): g.evaluate("()=>document.querySelector('[data-testid=eq-taille]').click()"); g.wait_for_timeout(120)
    g.wait_for_timeout(400); z=g.evaluate(M); g.screenshot(path=f'/tmp/n/et_{nom}b.png'); print('   A+ ×4',z)
    ok('texte ≥ 15 px réels',min(a['dit'],a['choix'])>=15); ok('A+ grossit le texte seulement',z['dit']>a['dit']*1.3 and z['larg']==a['larg'] and z['petit']==a['petit']); ok('tient dans l’écran',z['haut']>=0 and z['deborde']<=0)
    print('  JS',[e for e in ERR if e[1]=='JS']); g.context.close()
