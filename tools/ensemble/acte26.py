"""Le « ! » suit Mina au bord ; Contact et la rétractation se lisent dans tous les thèmes ; un visiteur ne parle qu'à Mina."""
from base import *
import os,io
from PIL import Image
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def L(c): 
    f=lambda v:(v/255/12.92) if v/255<=.03928 else ((v/255+.055)/1.055)**2.4
    return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])
# le contraste vrai : la couleur du texte contre les pixels du fond autour de lui, texte caché
JS="""(sel)=>[...document.querySelectorAll(sel)].filter(e=>e.offsetWidth&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),c=getComputedStyle(e).color.match(/[\\d.]+/g).map(Number);const s=getComputedStyle(e).color.startsWith('color(')?255:1;return {t:e.textContent.trim().slice(0,26),x:q.x,y:q.y,w:q.width,h:q.height,c:c.slice(0,3).map(v=>v*s),px:parseFloat(getComputedStyle(e).fontSize)}}).filter(q=>q.y>=0&&q.y+q.h<=innerHeight)"""
def contraste(g,sel):
    T=g.evaluate(JS,sel); g.evaluate("()=>{const s=document.createElement('style');s.id='ct';s.textContent='main *,[data-testid] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}.eqh,[data-testid=sound-btn]{visibility:hidden!important}';document.head.append(s)}"); g.wait_for_timeout(500)
    im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); k=im.width/g.evaluate('()=>innerWidth'); g.evaluate("()=>document.getElementById('ct').remove()"); pire=(99,'')
    for t in T:
        z=im.crop([int(v*k) for v in (t['x'],t['y'],t['x']+max(2,t['w']),t['y']+max(2,t['h']))]).resize((16,4)); a=L(t['c'])
        for p in z.getdata(): b=L(p); r=(max(a,b)+.05)/(min(a,b)+.05); pire=min(pire,(round(r,2),t['t']))
    return pire
def theme(g,k): g.add_init_script(f"localStorage.setItem('sx_theme','{k}');localStorage.setItem('sx_theme_srv',JSON.stringify({{key:'{k}',theme:'{k}'}}))")
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); s0=api('brichel',None,'GET','/settings'); s=dict(s0)
  A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.add_init_script("localStorage.setItem('nx-bulle-mode','equipe');localStorage.setItem('sx_eq_mem',JSON.stringify({q:{'vitrine':0}}))"); A.goto(U+'/'); A.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); A.wait_for_timeout(3000)
  POS="()=>{const q=document.querySelector('.eq-quest-out'),p=document.querySelector('.eqh-btn');if(!q)return null;const a=q.getBoundingClientRect(),b=p.getBoundingClientRect();return [Math.round(a.left-b.left),b.right>innerWidth]}"
  p0=A.evaluate(POS); print('   ',p0); ok('un ! est là',bool(p0))
  if TEL and p0:
    for _ in range(4): A.evaluate("()=>scrollBy(0,240)"); A.wait_for_timeout(150)
    A.wait_for_timeout(800); p1=A.evaluate(POS); print('   ',p1); ok('Mina se range et le ! la suit',p1[1] and abs(p1[0]-p0[0])<=1); A.screenshot(path=f'/tmp/n/{W}_a1.png')
    for _ in range(3): A.evaluate("()=>scrollBy(0,-240)"); A.wait_for_timeout(150)
    A.wait_for_timeout(800); p2=A.evaluate(POS); ok('elle revient, le ! aussi',not p2[1] and abs(p2[0]-p0[0])<=1)
  A.screenshot(path=f'/tmp/n/{W}_a2.png'); A.locator('[data-testid=eqh-btn]').click(); A.wait_for_timeout(900); ok('le ! disparaît quand la bulle s ouvre',A.locator('.eq-quest-out').count()==0); ok('toi : les cinq',A.locator('[data-testid=equipe-choix] [data-testid^=ch-]').count()==5)
  for qui,nom in ((None,'visiteur sans compte'),('marie','visiteur avec compte')):
    V=page(b,nom,qui,tel=TEL,W=(W,H)); V.add_init_script("localStorage.setItem('nx-bulle-mode','equipe')"); V.goto(U+'/'); V.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); V.wait_for_timeout(2500)
    if not V.locator('[data-testid=eqh-bulle]').count(): V.locator('[data-testid=eqh-btn]').click(); V.wait_for_timeout(900)
    if V.locator('[data-testid=bm-equipe]').count() and not V.locator('[data-testid=eqh-bulle]').count(): V.locator('[data-testid=bm-equipe]').click(); V.wait_for_timeout(900)
    ok(f'{nom} : Mina seule, pas de liste',V.locator('[data-testid=eqh-bulle]').count()==1 and V.locator('[data-testid=equipe-choix],[data-testid=filles]').count()==0); V.screenshot(path=f'/tmp/n/{W}_v{qui}.png')
  for k in ('os-cozy','albatre','nexus','lavande','abysses'):
    s['theme']=k; api('brichel',None,'PUT','/settings',s); g=page(b,k,'marie',tel=TEL,W=(W,H)); theme(g,k)
    g.goto(U+'/contact'); g.wait_for_selector('[data-testid=contact-name]'); g.wait_for_timeout(3000); g.screenshot(path=f'/tmp/n/{W}_c_{k}.png'); r=contraste(g,'[data-testid=contact-page] :is(h1,h2,p,label,small)'); ok(f'contact {k} {g.evaluate("()=>document.documentElement.dataset.theme")} {r}',r[0]>=4.5)
    g.goto(U+'/retractation'); g.wait_for_timeout(2000); g.screenshot(path=f'/tmp/n/{W}_r_{k}.png'); g.context.close()
  api('brichel',None,'PUT','/settings',s0); print(len(ERR),'erreurs',[e for e in ERR if e[1]!=401][:4])
