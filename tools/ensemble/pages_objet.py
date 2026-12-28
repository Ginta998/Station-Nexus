# les pages se règlent aussi dans « L'objet » ; le Manuscrit relié suit dans les deux cas
from base import *
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  cid=api('brichel','','POST','/creations',{"title":"La Cité des cieux","category":"livres","launch_type":"chapters","rating":"tp","brouillon":False,"chapters":[{"id":"c0","title":"Un","content":"<p>Bonjour</p>","rich":True}]})['id']
  ms=api('brichel','','POST','/atelier/items',{"kind":"document","title":"La Cité des cieux","fields":{"manuscrit":{"v":2,"plan":[],"creation_id":cid,"look":"washi","paper":{"age":2,"tone":"creme"}}}}); print('ms',ms.get('id') or ms)
  g=page(b,'o','brichel',tel=True,W=(393,852)); g.goto(U+f'/oeuvre/{cid}'); g.wait_for_timeout(4500)
  g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4500); g.evaluate("()=>window.__nxos.ouvrirApp('creations')"); g.wait_for_selector('.gs-t[data-testid^=pub-o-]'); g.wait_for_timeout(900); g.evaluate("()=>[...document.querySelectorAll('.gs-t[data-testid^=pub-o-]')].find(x=>x.innerText.includes('Cité')).click()"); g.wait_for_selector(I('oeuvre-fiche')); g.wait_for_timeout(1500)
  # par « La vitrine », puis l'onglet Objet en bas : le chemin de sa capture
  g.evaluate("()=>[...document.querySelectorAll('.of-t')].find(x=>/vitrine/i.test(x.innerText)).click()"); g.wait_for_timeout(2500)
  g.evaluate("()=>{const L=[...document.querySelectorAll('button')].filter(x=>/^objet$/i.test(x.innerText.trim())&&x.offsetWidth);L[L.length-1].click()}"); g.wait_for_timeout(2500); print('objet:',g.locator(I('editor-pages')).count(),'atelier du livre',g.locator('.msb').count()); g.screenshot(path='/tmp/n/po0.png')
  g.locator(I('editor-pages')).evaluate("e=>e.scrollIntoView({block:'start'})"); T(g,'lp-tone-rose'); g.wait_for_timeout(500); g.screenshot(path='/tmp/n/po1.png'); T(g,'editor-save'); g.wait_for_timeout(3500)
  x=api('brichel','','GET',f'/creations/{cid}')['reader_interieur']; ok('gardé sur l’œuvre '+str(x['look']['over'].get('p')),x['look']['over'].get('p')=='#f1e2dc')
  import urllib.request
  D=api('brichel','','GET','/atelier/bootstrap'); D=D if 'items' in D else api('brichel','','GET','/atelier'); m=[i for i in D['items'] if i['id']==ms['id']][0]['fields']['manuscrit']; ok('le Manuscrit suit '+str(m['paper']),m['paper'].get('tone')=='rose' and m['paper'].get('age')==2)
  api('brichel','','DELETE',f"/atelier/items/{ms['id']}"); g.goto(U+'/'); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4500)
  if not g.locator(I('oeuvre-fiche')).count(): g.evaluate("()=>window.__nxos.ouvrirApp('creations')"); g.wait_for_selector('.gs-t[data-testid^=pub-o-]'); g.wait_for_timeout(900); g.evaluate("()=>[...document.querySelectorAll('.gs-t[data-testid^=pub-o-]')].find(x=>x.innerText.includes('Cité')).click()"); g.wait_for_selector(I('oeuvre-fiche')); g.wait_for_timeout(1500)
  T(g,'fiche-objet'); g.wait_for_timeout(2500); ok('sans Manuscrit, les pages sont là aussi',g.locator(I('editor-pages')).count()==1)
  g.locator('.jq-seg').last.evaluate("e=>e.scrollIntoView({block:'center'})"); g.wait_for_timeout(400); g.screenshot(path='/tmp/n/po2.png')
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
