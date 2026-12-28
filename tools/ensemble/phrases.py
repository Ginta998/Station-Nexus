# aucun résumé ne s'arrête au milieu d'une phrase : la page de titre des livres, et les pages d'une œuvre au résumé long, dans chaque monde
from base import *
import re
I=lambda i:f'[data-testid={i}]'
SYN="Dans une ville qui ne dort plus, une jeune fille retrouve la clé d'un cinéma fermé depuis vingt ans. Elle y découvre des bobines que personne n'a jamais projetées, et sur chacune d'elles, son propre visage. M. Orsel, l'ancien projectionniste, prétend ne rien savoir. Chaque nuit, une nouvelle séance commence sans spectateurs. Elle décide de rester jusqu'à la dernière image. Ce qu'elle voit alors change tout ce qu'elle croyait savoir de sa mère. Et la salle, peu à peu, se remplit."
FIN=re.compile(r'[.!?…]["»”)\s\u00a0]*$')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for n,W in (('t',(393,852)),('p',(1440,900))):
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.on('dialog',lambda d:d.accept()); mal=[]
    for k in () if '-m' in sys.argv else ('art-de-la-guerre','miyazaki','nietzsche','bach','dark-souls','tarkovski'):
      g.goto(U+'/'); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(3500); g.evaluate("k=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',book:k})",k)
      try: g.wait_for_selector('.ax-reader',timeout=9000)
      except Exception: print('  absent',k); continue
      g.wait_for_timeout(3500); g.keyboard.press('ArrowRight'); g.wait_for_timeout(1600)
      x=g.evaluate("()=>[...document.querySelectorAll('.lb-face .ax-tp-about')].filter(e=>e.getBoundingClientRect().width>20).map(e=>[e.textContent,e.scrollHeight-e.clientHeight])"); t=x[0][0] if x else ''; g.screenshot(path=f'/tmp/n/ph_{n}_{k}.png')
      if not x or not FIN.search(t) or x[0][1]>2: mal.append((k,t[-50:],x and x[0][1]))
    ok(f'{n} : les pages de titre finissent sur une phrase {mal}',not mal); g.close()
  st=[a for a in sys.argv[1:] if a!='-m'] or ['trait','vitrail','cinema','dossier','dock','boussole','archives','escadre']
  for s in st:
    c=api('brichel','','POST','/creations',{"title":"La dernière séance "+s,"category":"livres","launch_type":"chapters","world_style":s,"rating":"tp","brouillon":False,"synopsis":SYN,"tagline":"Une salle, une clé, une image","chapters":[{"id":f"c{i}","title":f"Épisode {i+1}","content":"<p>Bonjour.</p>","rich":True} for i in range(4)]})['id']
    for n,W in (('t',(393,852)),('p',(1440,900))):
      g=page(b,n,None,tel=W[0]<600,W=W); g.goto(U+f'/oeuvre/{c}'); g.wait_for_timeout(5500)
      x=g.evaluate("""()=>{const o=[];const w=document.createTreeWalker(document.body,4);let q;while(q=w.nextNode()){if(!/Dans une ville qui/.test(q.data))continue;const e=q.parentElement,r=e.getBoundingClientRect();if(r.width<20||r.height<4)continue;o.push([e.className,q.data.length,q.data.slice(-22),Math.max(0,e.scrollHeight-e.clientHeight)])}return o}"""); bon=all(FIN.search(a[2]) and a[3]<=3 for a in x); ok(f'{s} {n} : {x}',bon); g.screenshot(path=f'/tmp/n/ph_{s}_{n}.png')
      z=g.locator('.nx-suite:visible')
      if z.count(): z.first.click(); g.wait_for_timeout(500); ok(f'   {s} {n} : « Lire la suite » montre tout',g.get_by_text('se remplit.').count()>0); g.screenshot(path=f'/tmp/n/ph_{s}_{n}s.png')
      g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
