from base import *
import base64,io,glob
src=open('beau.py').read(); exec('\n'.join(l for l in src.split('\n') if l.startswith(('from PIL','im='))))
I=lambda i:f'[data-testid={i}]'
SYN="Dans le monde des morts existe une immense ville de transit où les âmes arrivent après leur dernier souffle. Certaines sont paisibles, d'autres débordent encore de rage. Pour éviter cela, un district particulier accueille les nouveaux arrivants avec de la musique. À la tête de cette troupe se trouve Alina, une jeune chanteuse. "*3
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); ids=[]
  for t in ('Requiem District','Born X Burn'): ids.append(api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","rating":"tp","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":False,"poster":P,"tagline":"Un monde où la musique apaise les âmes","synopsis":SYN})['id'])
  for n,W,cl in (('ct',(393,852),1),('cs',(393,852),0),('cp',(1440,900),1)):
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.goto(U+'/'); g.wait_for_selector('.nx-toolbar'); g.wait_for_timeout(3000)
    if cl: g.evaluate("()=>{const h=document.documentElement;h.dataset.clair='1';const r=h.style;for(const [k,v] of Object.entries({'--bg-secondary':'#fbf8fc','--text-primary':'#2a2333','--text-secondary':'#6b6275','--bg-primary':'#f3eef6','--brand':'#8f63a8','--border-c':'#d8cfe0'}))r.setProperty(k,v)}")
    for v,sel in (('Carte','.nx-mapres'),('Vitrine','.nx-arc-stage')):
      g.evaluate("v=>[...document.querySelectorAll('.nx-toolbar button')].find(x=>x.innerText.includes(v)).click()",v); g.wait_for_selector(sel); g.wait_for_timeout(700)
      if v=='Carte':
        g.locator(f"[data-testid=nx-gc-{ids[0]}]").click(); g.wait_for_selector(I('nx-sheet')); g.wait_for_timeout(700); g.locator(I('nx-sheet')).evaluate("e=>e.scrollIntoView({block:'center'})")
        print(n,g.evaluate("()=>{const e=document.querySelector('[data-testid=nx-sheet]'),c=getComputedStyle(e);return [e.getBoundingClientRect().height,e.scrollHeight,c.display,c.gridTemplateRows,c.gridTemplateColumns,c.overflow]}"))
      else: g.locator(sel).evaluate("e=>e.scrollIntoView({block:'center'})")
      g.wait_for_timeout(600); g.screenshot(path=f'/tmp/n/{n}_{v}.png')
    g.close()
