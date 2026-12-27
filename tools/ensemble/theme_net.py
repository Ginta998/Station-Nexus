# Le menu des thèmes dit lequel est actif, et le fond est net sur un téléphone (écran x3)
import sys; sys.path.insert(0,'/home/claude/reel')
from base import *
def ok(n,c,d=''): print('  OK' if c else '  FAIL',n,'' if c else d)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for th,nom in (('os-astre','Astre ardent'),('os-cozy','Cozy'),('os-holo','Holo'),('os-veilleurs','Les Veilleurs'),('abysse','')):
    c=b.new_context(viewport={'width':393,'height':852},device_scale_factor=3,is_mobile=True,has_touch=True)
    c.add_init_script(INIT%("localStorage.setItem('sx_theme','%s');"%th)); g=c.new_page(); g.goto(U+'/'); g.wait_for_timeout(7000)
    if th=='os-astre':
      g.add_style_tag(content='*{visibility:hidden!important}.scx,.scx *{visibility:visible!important}'); g.wait_for_timeout(1500); g.screenshot(path='/tmp/n/net_fond.png'); g.reload(); g.wait_for_timeout(7000)
      print('  ',g.evaluate("()=>{const f=document.querySelector('.scx-flat'),v=document.querySelector('.scx-vie');return [getComputedStyle(f).backgroundImage.match(/url/g).length,v&&v.width+'x'+v.height+' '+v.className]}"))
    g.locator('[data-testid=theme-btn]').first.tap(); g.wait_for_timeout(1200); g.screenshot(path=f'/tmp/n/net_{th}.png')
    r=g.evaluate("()=>{const L=[...document.querySelectorAll('.sx-tpk.on')],s=L[0]&&getComputedStyle(L[0]);return [document.querySelector('[data-testid=theme-actuel]').innerText,L.length,L[0]?.innerText,s?.backgroundColor,s?.color]}"); print('  ',th,r); ok(f'{th} : écrit en haut et une seule ligne pleine',nom in r[0] and (th=='abysse' or (r[1]==1 and 'rgba(0, 0, 0, 0)' not in r[3])),str(r)); c.close()
  print('JS',ERR[:3])
