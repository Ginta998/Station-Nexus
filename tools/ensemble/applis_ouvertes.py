# Les applis ouvertes au téléphone, avec TOUTES les feuilles de style chargées (messages compris)
from base import *
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x); 
  if not o: F.append(m)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for nom,W,cl in (('t',(386,858),''),('p',(320,640),''),('c',(386,858),'os-hiver-neige')):
    g=page(b,nom,'brichel',tel=True,W=W)
    if cl: g.goto(U+'/'); g.wait_for_timeout(1200); g.evaluate("t=>{localStorage.setItem('sx_theme',t);localStorage.setItem('sx_at_theme','')}",cl)
    g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(2500)
    g.locator(I('nxos-dock-rei')).tap(); g.wait_for_timeout(2500); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(2500)
    # la feuille des messages, mise en dernier : le cas de son téléphone
    g.add_style_tag(content=open('/home/claude/station-nexus/frontend/src/components/compagnie/liaison.css').read())
    for a in ('arcade','radio','settings','alexandrie'): g.evaluate("a=>window.__nxos.ouvrirApp(a)",a); g.wait_for_timeout(1600)
    g.locator(I('nxos-ouvertes')).tap(); g.wait_for_timeout(800); g.screenshot(path=f'/tmp/n/ao_{nom}.png')
    r=g.evaluate("""()=>{const E=[...document.querySelectorAll('.ouv-h b,.ouv-h button,.ouv-go b,.ouv-go small,.ouv-ic,.ouv-x')].map(e=>[e.className||e.tagName+':'+e.textContent,e.getBoundingClientRect()]);const o=[];E.forEach(([a,p],i)=>{if(p.left<0||p.right>innerWidth)o.push('dehors '+a);E.slice(i+1).forEach(([b,q])=>{if(p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1)o.push(a+' / '+b)})});return [document.querySelectorAll('.ouv-c').length,o]}""")
    ck(r[0]>=4,f'{nom} : toutes les applis',r[0]); ck(not r[1],f'{nom} : rien ne se chevauche',r[1][:4])
    n=r[0]; g.locator(I('nxos-fermer-arcade')).tap(); g.wait_for_timeout(500); ck(g.locator('.ouv-c').count()==n-1,f'{nom} : la croix ferme cette appli, et elle seule')
    g.locator(I('nxos-aller-radio')).tap(); g.wait_for_timeout(1500); ck('Radio' in g.locator('.nxo-titre>b').inner_text(),f'{nom} : toucher une carte y va',g.locator('.nxo-titre>b').inner_text())
    g.locator(I('nxos-ouvertes')).tap(); g.wait_for_timeout(500); g.locator(I('nxos-tout-fermer')).tap(); g.wait_for_timeout(800); ck(not g.locator('.nxo-plein').count(),f'{nom} : tout fermer rend le bureau')
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:3])
