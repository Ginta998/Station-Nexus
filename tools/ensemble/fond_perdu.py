# le téléphone coupe l'animation du fond : jamais d'écran blanc
from base import *
from PIL import Image
ESP="([['os-nebuleuse','esp-05'],['os-astre','esp-01']])"
def clair(p): i=Image.open(p).convert('L').resize((40,80)); d=list(i.getdata()); return sum(x>225 for x in d)/len(d)
NU='*{visibility:hidden!important}.scx,.scx *{visibility:visible!important}'
PERD="()=>{const c=document.querySelector('.scx-vie');if(!c)return 'pas de toile';c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext();return c.width+'x'+c.height}"
ET="()=>{const c=[...document.querySelectorAll('.scx-vie')];return {toiles:c.length,vivante:c.map(x=>x.classList.contains('la')),mortes:c.filter(x=>x.getContext('webgl').isContextLost()).length,taille:c.map(x=>x.width+'x'+x.height),fond:getComputedStyle(document.querySelector('.scx-flat')).backgroundImage.includes('/hd.')?'4K':'petite'}}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS+['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  for nom,W,tel,dpr in (('tel',(412,915),True,2.8),('pc',(1440,900),False,1)):
    c=b.new_context(viewport={'width':W[0],'height':W[1]},device_scale_factor=dpr,is_mobile=tel,has_touch=tel); c.add_init_script("window.__NX_ESSAI_FOND=true;"+INIT%"localStorage.setItem('sx_theme','os-nebuleuse');")
    g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+'/'); g.wait_for_timeout(9000); g.add_style_tag(content=NU); g.wait_for_timeout(1500)
    e=g.evaluate(ET); print(nom,e); g.screenshot(path=f'/tmp/n/fp_{nom}0.png'); ok('elle vit',e['vivante']==[True])
    g.evaluate(PERD); g.wait_for_timeout(250); g.screenshot(path=f'/tmp/n/fp_{nom}1.png'); g.wait_for_timeout(1000); ok('coupée une fois : pas de blanc, pas de toile morte',clair(f'/tmp/n/fp_{nom}1.png')<.2 and g.evaluate(ET)['mortes']==0)
    g.wait_for_timeout(5000); e=g.evaluate(ET); print('  ',e); ok('elle revient, plus légère',e['vivante']==[True] and e['fond']=='petite')
    g.evaluate(PERD); g.wait_for_timeout(5000); e=g.evaluate(ET); print('  ',e); g.screenshot(path=f'/tmp/n/fp_{nom}2.png'); ok('coupée deux fois : l’image fixe, en 4K',e['toiles']==0 and e['fond']=='4K' and clair(f'/tmp/n/fp_{nom}2.png')<.2)
    if tel: g.set_viewport_size({'width':915,'height':412}); g.wait_for_timeout(800)
    print('JS',er); c.close()
  c=b.new_context(viewport={'width':412,'height':915},device_scale_factor=2,is_mobile=True,has_touch=True); c.add_init_script("window.__NX_ESSAI_FOND=true;"+INIT%"localStorage.setItem('sx_theme','os-astre');"); g=c.new_page(); g.goto(U+'/'); g.wait_for_timeout(8000); g.set_viewport_size({'width':915,'height':412}); g.wait_for_timeout(4000); g.add_style_tag(content=NU); g.wait_for_timeout(1500); g.screenshot(path='/tmp/n/fp_tourne.png'); e=g.evaluate(ET); print('tourné',e); ok('téléphone tourné : le fond suit',e['vivante']==[True] and clair('/tmp/n/fp_tourne.png')<.3)
