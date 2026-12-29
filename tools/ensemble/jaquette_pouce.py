# Jaquette et reliure au pouce : aperçu et bouton toujours là, menu long, codex lisibles, thème clair, images difficiles
import sys,json,io
from base import *
from PIL import Image,ImageDraw
import random
D='/home/claude/station-nexus/frontend/src/assets/decors/'; I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x); 
  if not o: F.append(m)
def fab(k):
  im=Image.new('RGB',(600,900),(3,3,5) if k=='noir' else (240,238,232))
  if k=='charge':
    d=ImageDraw.Draw(im); random.seed(3)
    for _ in range(900): x,y=random.randrange(600),random.randrange(900); d.ellipse((x,y,x+random.randrange(10,90),y+random.randrange(10,90)),fill=tuple(random.randrange(256) for _ in 'rgb'))
  b=io.BytesIO(); im.save(b,'PNG'); return b.getvalue()
def img(r):
  k=r.request.url.split('/static-decor/')[1].split('?')[0]
  if k in('noir','blanc','charge'): return r.fulfill(body=fab(k),content_type='image/png')
  r.fulfill(body=open(D+k+'/full.webp','rb').read(),content_type='image/webp')
CV=json.dumps({'bloodborne':'/static-decor/estampe-006','elden-ring':'/static-decor/noir','dune':'/static-decor/charge','soma':'/static-decor/blanc'})
LUM="""()=>{const L=c=>{const m=c.match(/[\\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*m[0]+.7152*m[1]+.0722*m[2]};return [...document.querySelectorAll('.ax-gc .ax-cover.f-codex')].map(c=>{const t=c.querySelector('.cxc-plate b,.cxc-ttl b');return [t.textContent,+L(getComputedStyle(t).color).toFixed(2)]}).filter(x=>x[1]<.35)}"""
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for nom,W,cl in (('t',(386,858),''),('p',(320,640),''),('c',(386,858),'os-hiver-neige')):
    g=page(b,nom,'brichel',tel=True,W=W); g.route('**/static-decor/**',img); g.add_init_script("localStorage.setItem('nx-alex-covers',%s)"%json.dumps(CV))
    if cl: g.goto(U+'/'); g.wait_for_timeout(1200); g.evaluate("t=>{localStorage.setItem('sx_theme',t);localStorage.setItem('sx_at_theme','')}",cl)
    g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(3000)
    g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',room:'lore'})"); g.wait_for_timeout(4500)
    g.evaluate("()=>[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Grille')?.click()"); g.wait_for_timeout(1800); r=g.evaluate(LUM); ck(not r,f'{nom} : titres des codex clairs sur sombre',r[:4]); g.evaluate("()=>document.querySelector('.ax-gc')?.scrollIntoView({block:'start'})"); g.wait_for_timeout(700); g.screenshot(path=f'/tmp/n/po_{nom}_grille.png')
    g.evaluate("()=>[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Le rayon')?.click()"); g.wait_for_timeout(1200); g.evaluate("()=>document.querySelector('[data-testid=alex-spine-edit]')?.click()"); g.wait_for_timeout(900)
    g.locator(I('jaq-fmt-relie')).tap(); g.wait_for_timeout(600); g.screenshot(path=f'/tmp/n/po_{nom}_haut.png')
    ic=g.evaluate("[...document.querySelectorAll('.jq-fmt .fmt-ic')].map(e=>e.offsetHeight)"); ck(min(ic)>=24,f'{nom} : icônes entières',ic)
    for t in ('jaq-rel-doscuir','jaq-rel-tissu','jaq-rel-grimoire'):
      g.locator(I(t)).scroll_into_view_if_needed(); g.wait_for_timeout(300); g.locator(I(t)).tap(); g.wait_for_timeout(500)
      v=g.evaluate("""()=>{const d=document.querySelector('.jq-dlg').getBoundingClientRect(),q=s=>document.querySelector(s).getBoundingClientRect(),c=q('.jq-prev .ax-face .ax-cover'),s=q('[data-testid=alex-spine-save]');const vu=(r)=>{const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&!!e};return [vu(c)&&!!document.elementFromPoint(c.left+c.width/2,c.top+c.height/2).closest('.jq-prev'),vu(s)&&!!document.elementFromPoint(s.left+s.width/2,s.top+s.height/2).closest('[data-testid=alex-spine-save]')]}""")
      ck(v==[True,True],f'{nom} · {t} : aperçu et Enregistrer à l’écran',v)
    g.screenshot(path=f'/tmp/n/po_{nom}_bas.png')
    ck(g.evaluate("document.querySelector('.jq-dlg').scrollWidth<=document.querySelector('.jq-dlg').clientWidth"),f'{nom} : rien ne déborde')
    if nom=='t':
      g.locator(I('alex-spine-save')).tap(); g.wait_for_timeout(2000); ck(g.evaluate("!!document.querySelector('.ax-cover.ed-grimoire')"),'enregistré : la reliure est posée')
      for k,n in (('elden-ring','noir'),('dune','charge'),('soma','blanc')):
        g.evaluate("k=>document.querySelector(`[data-testid=alex-book-${k}]`)?.click()",k); g.wait_for_timeout(1200); g.screenshot(path='/tmp/n/po_dbg.png'); g.wait_for_selector(I('alex-spine-edit'),timeout=6000); g.evaluate("()=>document.querySelector('[data-testid=alex-spine-edit]').click()"); g.wait_for_timeout(700); g.evaluate("()=>document.querySelector('[data-testid=jaq-fmt-relie]').click()"); g.wait_for_timeout(300)
        for z in ('plein','dostoile','tissu'): g.evaluate("z=>document.querySelector(`[data-testid=jaq-rel-${z}]`).click()",z); g.wait_for_timeout(450); g.locator('.jq-prev').screenshot(path=f'/tmp/n/pi_{n}_{z}.png')
        g.keyboard.press('Escape'); g.evaluate("()=>[...document.querySelectorAll('.jq-dlg button')].find(x=>x.textContent==='Annuler')?.click()"); g.wait_for_timeout(500)
  g=page(b,'pc','brichel',tel=False,W=(1440,900)); g.route('**/static-decor/**',img); g.add_init_script("localStorage.setItem('nx-alex-covers',%s)"%json.dumps(CV)); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(3000); g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',room:'lore'})"); g.wait_for_timeout(4500)
  g.locator('.ax-vol').nth(5).click(button='right'); g.wait_for_timeout(700); m=g.get_by_text("L'objet",exact=True).first; m.hover(); g.wait_for_timeout(300); m.click(); g.wait_for_timeout(600); g.screenshot(path='/tmp/n/po_menu.png')
  t=g.evaluate("document.body.innerText"); ck('Livre relié' in t and 'Livre en étui' in t,'menu long : les mêmes objets')
  g.get_by_text('Livre en étui',exact=True).first.click(); g.wait_for_timeout(2000); ck(g.evaluate("!!document.querySelector('.in-etui')"),'menu long : le livre est dans son étui')
  g.locator(I('alex-spine-edit')).first.click(); g.wait_for_timeout(1500)
  print('temps',g.evaluate("async()=>{const o=[];for(const k of ['relie','etui','bd','manga','relie','etui']){const a=performance.now();document.querySelector(`[data-testid=jaq-fmt-${k}]`).click();const j=performance.now()-a;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));o.push([k,Math.round(j),Math.round(performance.now()-a)]);await new Promise(r=>setTimeout(r,900))}return o}")); g.screenshot(path='/tmp/n/po_pc.png')
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
