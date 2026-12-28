# au téléphone, rien du monde d'une œuvre ne sort de l'écran à droite (sauf une rangée qui défile)
from base import *
SYN="Dans une ville qui ne dort plus, une jeune fille retrouve la clé d'un cinéma fermé depuis vingt ans."
JS="""()=>{const o=[];const W=innerWidth;for(const e of document.querySelectorAll('.nw *')){if(!e.innerText&&!e.matches('button'))continue;const c=getComputedStyle(e);if(c.position=='fixed'||c.visibility=='hidden'||+c.opacity===0||e.closest('[aria-hidden=true]'))continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.right<=W+1||r.left>=W)continue;let p=e.parentElement,def=false;while(p&&p!==document.body){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+1&&p.getBoundingClientRect().right<=W+1){def=true;break}if(/marq/.test(p.className))def=true;p=p.parentElement}if(!def)o.push(e.tagName.toLowerCase()+'.'+String(e.className).split(' ').slice(0,2).join('.')+' '+Math.round(r.right-W))}return o.slice(0,7)}"""
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for s in sys.argv[1:]:
    c=api('brichel','','POST','/creations',{"title":"La dernière séance "+s,"category":"livres","launch_type":"chapters","world_style":s,"rating":"tp","brouillon":False,"synopsis":SYN,"tagline":"Une salle, une clé, une image","chapters":[{"id":f"c{i}","title":f"Épisode {i+1}","content":"<p>Bonjour.</p>","rich":True} for i in range(5)]})['id']
    g=page(b,s,None,tel=True,W=(393,852)); g.goto(U+f'/oeuvre/{c}'); g.wait_for_timeout(5000); m=g.evaluate(JS); ok(f'{s} {m}',not m); g.screenshot(path=f'/tmp/n/la_{s}.png'); g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
