# l'intérieur d'un livre se change en lisant (le crayon) et dans « L'objet » ; le Manuscrit suit ; un lecteur voit le résultat ; rien n'est caché ni serré
from base import *
exec('import base64,io,glob\n'+'\n'.join(l for l in open('beau.py').read().split('\n') if l.startswith(('from PIL','im='))))
I=lambda i:f'[data-testid={i}]'; TX=''.join(f'<p>À la sortie du magasin, avec un sac rempli de cochonneries pour mon oncle, j’entends de nombreuses voix au parc. Paragraphe {i}.</p>' for i in range(30))
CH="()=>{const e=[...document.querySelectorAll('button')].find(x=>/^(?:[0-9]+ |les )?chapitres/im.test(x.innerText)&&!x.closest('.nw-crumbs'));e&&e.click()}"
FOND="()=>{const e=document.querySelector('.ax-reader');return [getComputedStyle(e).getPropertyValue('--paper').trim(),e.className]}"
def serre(g,sel,n):
  r=g.evaluate("""s=>{const L=[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!='hidden').map(e=>[e.getBoundingClientRect(),e.getAttribute('aria-label')||e.title||e.innerText]);const o=[];for(const [r,t] of L)if(r.left<-1||r.right>innerWidth+1)o.push('dehors '+t);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][0],b=L[j][0];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)o.push(L[i][1]+' sur '+L[j][1])}return o}""",sel); ok(n,not r); r and print('   ',r[:6])
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  c=api('brichel','','POST','/creations',{"title":"La Cité des cieux","category":"livres","launch_type":"chapters","world_style":"trait","rating":"tp","brouillon":False,"poster":P,"chapters":[{"id":f"c{i}","title":f"Épisode {i+1} : l'été de la fin du monde","content":TX,"rich":True} for i in range(16)]}); cid=c['id']
  for n,W in (('t',(393,852)),('s',(320,640)),('p',(1440,900))):
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.add_init_script(f"localStorage.setItem('sx_progress_{cid}',JSON.stringify({{chapter:1,ratio:.2,t:Date.now()}}))"); g.goto(U+f'/oeuvre/{cid}'); g.wait_for_timeout(5000)
    if n!='s' or 1:
      g.evaluate(CH); g.wait_for_timeout(1500); g.screenshot(path=f'/tmp/n/pl_{n}0.png')
      serre(g,'.nw-tools button,.nw-back',n+' : la barre du monde tient, rien ne se touche')
      if g.locator('.nw-units').count(): serre(g,'.nw-u:nth-child(2) :is(.nw-u-ab,.nw-mk,.nw-more),.nw-ubands button:nth-child(-n+3)',n+' : crayon, corbeille et « en cours » séparés'); ok(n+' : les tranches se lisent',g.locator('.nw-ubands button').first.bounding_box()['height']>=40)
      else: print('   pas de liste',g.evaluate("()=>[...document.querySelectorAll('button')].map(x=>x.innerText).filter(Boolean).slice(0,14)"))
    if g.locator('.nw-u').count(): g.locator('.nw-u').nth(1).click(position={'x':60,'y':60})
    g.wait_for_selector('.ax-reader',timeout=15000); g.wait_for_timeout(3500); g.screenshot(path=f'/tmp/n/pl_{n}1.png'); serre(g,'.ax-rbar>.ax-rb,.ax-aa-b,.lb-tt b',n+' : la barre de lecture tient')
    a=g.evaluate(FOND)[0]; T(g,'alex-fix'); g.wait_for_selector(I('alex-crayon')); g.wait_for_timeout(300); g.screenshot(path=f'/tmp/n/pl_{n}2.png'); T(g,'alex-pages'); g.wait_for_selector(I('les-pages')); g.wait_for_timeout(500)
    T(g,'lp-tone-'+{'t':'kraft','s':'rose','p':'nuit'}[n]); g.wait_for_timeout(1500); d=g.evaluate(FOND)[0]; ok(n+f' : le livre change tout de suite {a} → {d}',a!=d); g.screenshot(path=f'/tmp/n/pl_{n}3.png')
    T(g,'lp-texture'); T(g,'lp-tex-canvas'); g.wait_for_timeout(1300); g.screenshot(path=f'/tmp/n/pl_{n}4.png'); T(g,'lp-style'); g.wait_for_timeout(700); g.screenshot(path=f'/tmp/n/pl_{n}5.png')
    if n=='s': T(g,'lp-fermer'); g.wait_for_timeout(1500); ok('s : fermer remet le livre',g.evaluate(FOND)[0]==a)
    else: T(g,'lp-garder'); g.wait_for_selector(I('les-pages'),state='detached'); g.wait_for_timeout(2500); ok(n+' : gardé',g.evaluate(FOND)[0]==d and 'canvas' in json.dumps(api('brichel','','GET',f'/creations/{cid}').get('reader_interieur')))
    T(g,'alex-fix'); T(g,'alex-texte'); g.wait_for_timeout(1200); ok(n+' : le texte se modifie sur la page',g.locator(I('alex-fixbar')).count()==1); g.close()
  v=page(b,'lect',None,tel=True,W=(393,852)); v.goto(U+f'/oeuvre/{cid}'); v.wait_for_timeout(5000); v.evaluate(CH); v.wait_for_timeout(1300)
  if v.locator('.nw-u').count(): v.locator('.nw-u').nth(0).click(position={'x':60,'y':60})
  v.wait_for_selector('.ax-reader'); v.wait_for_timeout(2500); ok('le lecteur voit les nouvelles pages, sans crayon '+v.evaluate(FOND)[0],v.evaluate(FOND)[0].lower()=='#16130f' and v.locator(I('alex-fix')).count()==0); v.close()
  r=api('ada','','PUT',f'/creations/{cid}/pages',{"look":{"theme":"washi","over":{}}}); ok('un autre compte ne peut pas les changer '+str(r.get('_')),r.get('_') in (401,403))
  r=api('brichel','','PUT',f'/creations/{cid}/pages',{"look":{"theme":"\"><script>","over":{"p":"red;}body{display:none","tex":"plain"}}}); ok('rien de bizarre ne passe',r['reader_interieur']['look']=={'over':{'tex':'plain'}})
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
