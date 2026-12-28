# publier : deux cases obligatoires, en rouge si on les oublie ; fermer ne publie rien ; toutes les portes les demandent
from base import *
I=lambda i:f'[data-testid={i}]'
def cr(t,**k): return api('brichel','','POST','/creations',{"title":t,"category":"livres","launch_type":"film","rating":"tp","film_url":"https://youtu.be/aaaaaaaaaaa","brouillon":True,**k})['id']
vis=lambda cid: api(None,'','GET',f'/creations/{cid}',h={'User-Agent':'Mozilla/5.0 Chrome'}).get('id')==cid  # un robot serait ralenti par le bouclier
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for n,W in (('t',(360,780)),('p',(1440,900))):
    cid=cr('Essai '+n); g=page(b,n,'brichel',tel=n=='t',W=W); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4000)
    def fiche(t):
      g.evaluate("()=>window.__nxos.ouvrirApp('creations')"); g.wait_for_selector('.gs-t[data-testid^=pub-o-]'); g.wait_for_timeout(900); g.evaluate("t=>[...document.querySelectorAll('.gs-t[data-testid^=pub-o-]')].find(x=>x.innerText.includes(t)).click()",t); g.wait_for_selector(I('oeuvre-fiche')); g.wait_for_timeout(1300)
    fiche('Essai '+n); T(g,'fiche-brouillon'); g.wait_for_selector(I('engagement')); g.wait_for_timeout(400); g.screenshot(path=f'/tmp/n/en_{n}1.png')
    T(g,'eng-publier'); g.wait_for_timeout(400); ok(n+' : rien de coché, les deux en rouge, rien ne sort',g.locator('.eng-c.non').count()==2 and not vis(cid)); g.screenshot(path=f'/tmp/n/en_{n}2.png')
    g.locator('.eng-c').nth(0).click(); T(g,'eng-publier'); g.wait_for_timeout(300); ok(n+' : une seule cochée ne suffit pas',g.locator('.eng-c.non').count()==1 and not vis(cid)); g.screenshot(path=f'/tmp/n/en_{n}3.png')
    d=g.evaluate("()=>{const e=document.querySelector('.eng').getBoundingClientRect(),b=document.querySelector('[data-testid=eng-publier]').getBoundingClientRect();return e.left<0||e.right>innerWidth+1||b.bottom>innerHeight+1||e.top<0}"); ok(n+' : tout tient à l’écran',not d)
    g.keyboard.press('Escape'); g.wait_for_timeout(500); ok(n+' : fermer ne publie rien, et la page de l’œuvre reste',g.locator(I('engagement')).count()==0 and g.locator(I('oeuvre-fiche')).count()==1 and not vis(cid))
    T(g,'fiche-brouillon'); g.wait_for_selector(I('engagement')); [g.locator('.eng-c').nth(i).click() for i in (0,1)]; T(g,'eng-publier'); g.wait_for_timeout(1800); ok(n+' : les deux cochées, elle est en ligne',vis(cid) and g.locator(I('engagement')).count()==0 and g.locator(I('oeuvre-fiche')).count()==1)
    c2=cr('Datée '+n); g.reload(); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4500); g.keyboard.press('Escape'); fiche('Datée '+n) if not g.locator(I('oeuvre-fiche')).count() else None
    if g.locator(I('oeuvre-fiche')).count() and 'Datée' not in g.inner_text(I('oeuvre-fiche')): T(g,'fiche-close'); g.wait_for_timeout(900); fiche('Datée '+n)
    T(g,'pub-choisir'); T(g,'pub-dater'); g.wait_for_selector(I('engagement')); ok(n+' : programmer demande aussi','Confirmer' in g.inner_text(I('eng-publier'))); [g.locator('.eng-c').nth(i).click() for i in (0,1)]; T(g,'eng-publier'); g.wait_for_selector(I('pub-datee')); ok(n+' : programmée',True); g.close()
    api('brichel','','DELETE',f'/creations/{c2}')
  # l'accueil : « tout mettre en ligne »
  c3,c4=cr('Lot A'),cr('Lot B'); g=page(b,'accueil','brichel'); g.goto(U+'/'); g.wait_for_selector(I('home-brouillons')); g.wait_for_timeout(1500); g.locator(I('home-brouillons')+' button').first.click(); g.wait_for_selector(I('engagement')); [g.locator('.eng-c').nth(i).click() for i in (0,1)]; T(g,'eng-publier'); g.wait_for_timeout(5000); ok('accueil : un accord pour le lot',vis(c3) and vis(c4))

  print('JS',[e for e in ERR if e[1]=='JS'][:4],[e for e in ERR if isinstance(e[1],int) and e[1]!=404][:4]); b.close()
