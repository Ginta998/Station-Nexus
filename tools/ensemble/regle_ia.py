# la règle se lit là où l'on classe une œuvre, et dans la liste des signalements
from base import *
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); c=(api('brichel','','GET','/creations') or [{}])
  c=(c if isinstance(c,list) else c.get('items',[]))[0]
  for n,W in (('t',(360,780)),('p',(1440,900))):
    g=page(b,n,'brichel',tel=n=='t',W=W); g.goto(U+'/'); g.wait_for_timeout(3000)
    g.evaluate("(id)=>dispatchEvent(new CustomEvent('nx-report',{detail:{target_type:'oeuvre',target_id:id,label:'Essai'}}))",c['id']); g.wait_for_timeout(1200); ok(n+' : le motif est proposé',g.locator('text=Fait par IA générative').count()>0); g.screenshot(path=f'/tmp/n/ri_{n}1.png'); g.keyboard.press('Escape')
    g.evaluate("(id)=>{sessionStorage.setItem('nx-fiche',JSON.stringify({at:1,cid:id,k:'credits'}))}",c['id']); g.goto(U+'/atelier'); g.wait_for_selector('[data-testid=nxos-dock]'); g.wait_for_timeout(6000)
    if not g.locator('[data-testid=oeuvre-fiche]').count(): g.evaluate("()=>window.__nxos.ouvrirApp('creations')"); g.wait_for_selector('.gs-t[data-testid^=pub-o-]'); g.evaluate("()=>document.querySelector('.gs-t[data-testid^=pub-o-]').click()"); g.wait_for_selector('[data-testid=oeuvre-fiche]')
    g.wait_for_timeout(1500)
    if not g.locator('.cl-rule').count(): g.locator('[data-testid=oeuvre-fiche] button',has_text='classification').first.evaluate('e=>e.click()') if g.locator('[data-testid=oeuvre-fiche] button',has_text='classification').count() else g.locator('[data-testid=oeuvre-fiche] button',has_text='Classer').first.evaluate('e=>e.click()')
    g.wait_for_timeout(2500); g.locator('.cl-rule').first.scroll_into_view_if_needed(); g.wait_for_timeout(500); ok(n+' : la règle se lit en classant','IA générative' in g.locator('.cl-rule').first.inner_text()); g.screenshot(path=f'/tmp/n/ri_{n}2.png')
    g.goto(U+'/legal/communaute'); g.wait_for_timeout(1500); ok(n+' : règles de la communauté','IA générative' in g.inner_text('body'))
  print('JS',[e for e in ERR if e[1]=='JS'][:3]); b.close()
