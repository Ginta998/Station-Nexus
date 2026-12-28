# un Codex se règle avec ses propres choix (cœur des pages, liseré), en lisant ; le Manuscrit relié suit, dans les deux sens
from base import *
I=lambda i:f'[data-testid={i}]'; TX=''.join(f'<p>À la sortie du magasin, j’entends de nombreuses voix au parc. Paragraphe {i}.</p>' for i in range(30))
CH="()=>{const e=[...document.querySelectorAll('button')].find(x=>/^(?:[0-9]+ |les )?chapitres/im.test(x.innerText)&&!x.closest('.nw-crumbs'));e&&e.click()}"
ST="()=>{const e=document.querySelector('.ax-reader'),s=e.getAttribute('style')||'';return [e.className,s.slice(0,600)]}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for m,(n,W) in zip(('cristal','lames'),(('t',(393,852)),('p',(1440,900)))):
    cid=api('brichel','','POST','/creations',{"title":"La Cité de verre "+m,"category":"livres","launch_type":"chapters","world_style":"trait","rating":"tp","brouillon":False,"object_format":"codex","reader_format":"codex","jaquette":{"format":"codex","codex":m},"chapters":[{"id":f"c{i}","title":f"Épisode {i+1}","content":TX,"rich":True} for i in range(3)]})['id']
    ms=api('brichel','','POST','/atelier/items',{"kind":"document","title":"La Cité de verre "+m,"fields":{"manuscrit":{"v":2,"plan":[],"creation_id":cid,"jaq":{"format":"codex","codex":m},"look":"","paper":{"age":2}}}})
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.add_init_script(f"localStorage.setItem('sx_progress_{cid}',JSON.stringify({{chapter:1,ratio:.2,t:Date.now()}}))"); g.goto(U+f'/oeuvre/{cid}'); g.wait_for_timeout(5000); g.evaluate(CH); g.wait_for_timeout(1500)
    if g.locator('.nw-u').count(): g.locator('.nw-u').first.click(position={'x':60,'y':60})
    g.wait_for_timeout(1500); g.screenshot(path=f'/tmp/n/cx_{n}x.png'); print(g.locator('.nw-u').count())
    g.wait_for_selector('.ax-reader',timeout=15000); g.wait_for_timeout(4000); a=g.evaluate(ST); print(a[0][:160]); ok(n+' '+m+' : c’est bien un codex','cx-r' in a[0]); g.screenshot(path=f'/tmp/n/cx_{n}0.png')
    T(g,'alex-fix'); T(g,'alex-pages'); g.wait_for_selector(I('les-pages')); g.wait_for_timeout(500); ong=g.locator('.lp-f [role=tab]').all_inner_texts(); ok(n+' : ses réglages à lui '+str(ong),ong==['Pages','Liseré'])
    g.locator(I('lp-cxPage-Bordeaux')).click(); g.wait_for_timeout(1200); T(g,'lp-lisere'); g.locator(I('lp-cxTint-Or')).click(); g.wait_for_timeout(1500); d=g.evaluate(ST); ok(n+' : il change tout de suite',d!=a); g.screenshot(path=f'/tmp/n/cx_{n}1.png')
    T(g,'lp-garder'); g.wait_for_selector(I('les-pages'),state='detached'); g.wait_for_timeout(2500); g.screenshot(path=f'/tmp/n/cx_{n}2.png')
    x=api('brichel','','GET',f'/creations/{cid}')['reader_interieur']; ok(n+' : gardé '+str(x),x.get('cxInt')=={'cxPage':'#2a1218','cxTint':'#d8b45a'})
    D=api('brichel','','GET','/atelier/bootstrap'); D=D if 'items' in D else api('brichel','','GET','/atelier'); p=[i for i in D['items'] if i['id']==ms['id']][0]['fields']['manuscrit']; ok(n+' : le Manuscrit suit '+str(p['paper']),p['paper'].get('cxPage')=='#2a1218' and p['paper'].get('age')==2 and p['jaq']['codex']==m); g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
