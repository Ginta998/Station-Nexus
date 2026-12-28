# le crayon du titre, sur l'accueil : la taille du titre et du sous-titre, en direct, gardée, vue par les visiteurs, avec tous les thèmes
from base import *
I=lambda i:f'[data-testid={i}]'
F="()=>{const f=s=>{const e=document.querySelector(s);return e?+(parseFloat(getComputedStyle(e).fontSize)*visualViewport.scale).toFixed(1):0};return [f('.bn .ct-title'),f('.bn .ctag')]}"
def glisse(g,i,v): g.evaluate("([i,v])=>{const e=document.querySelector(`[data-testid=${i}]`);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}))}",[i,str(v)]); g.wait_for_timeout(300)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  s=api('brichel','','GET','/settings'); s['featured_ids']=[c['id'] for c in api('brichel','','GET','/creations')[:2]]; api('brichel','','PUT','/settings',s)
  for nom,W,tel in (('412',(412,915),True),('320',(320,640),True),('pc',(1440,900),False)):
    g=page(b,nom,'brichel',tel=tel,W=W); g.goto(U+'/'); g.wait_for_timeout(2500); g.evaluate("()=>localStorage.setItem('sx_theme','os-brume')"); g.goto(U+'/'); g.wait_for_selector(I('home-banniere-edit')); g.wait_for_timeout(3500)
    print(nom,'idx',g.evaluate("()=>{const e=document.querySelector('.viewport .idx');return e&&getComputedStyle(e).color}"))
    g.evaluate("()=>document.querySelector('[data-testid=home-banniere-edit]').click()"); g.wait_for_timeout(500); g.fill(I('home-banniere-soustitre'),'Des histoires qui restent'); g.wait_for_timeout(300)
    if g.locator(I('home-banniere-titre-taille-normale')).is_enabled(): g.click(I('home-banniere-titre-taille-normale'))
    if g.locator(I('home-banniere-sous-taille-normale')).is_enabled(): g.click(I('home-banniere-sous-taille-normale'))
    a=g.evaluate(F); glisse(g,'home-banniere-titre-taille',150); glisse(g,'home-banniere-sous-taille',140); z=g.evaluate(F); print('  ',a,z); g.screenshot(path=f'/tmp/n/tt_{nom}.png')
    mots=g.evaluate("()=>{const p=document.querySelector('.bn').getBoundingClientRect();return [...document.querySelectorAll('.ct-mot')].every(m=>{const r=m.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1})}"); ok('le titre grossit en direct, chaque mot entier',z[0]>a[0]*1.15 and z[0]<=a[0]*1.51 and mots); ok('le sous-titre aussi, et il se lit',abs(z[1]/a[1]-1.4)<.03 and a[1]>=12.5); ok('rien ne dépasse',g.evaluate("()=>document.documentElement.scrollWidth-innerWidth")<=0)
    g.click(I('home-banniere-save')); g.wait_for_timeout(2500); ok('gardé après enregistrement',g.evaluate(F)[0]==z[0]); g.screenshot(path=f'/tmp/n/tt_{nom}b.png')
    v=page(b,'Visiteur',None,tel=tel,W=W); v.goto(U+'/'); v.wait_for_timeout(4500); t=v.evaluate(F); v.evaluate("()=>localStorage.setItem('sx_theme','os-brume')"); v.goto(U+'/'); v.wait_for_timeout(4500); t2=v.evaluate(F); print('   visiteur',t,t2); ok('le visiteur voit la même taille, quel que soit le thème',t[1]>=18 and t2[1]==z[1] and t2[0]==z[0]); v.context.close()
    print('  JS',[e for e in ERR if e[1]=='JS']); g.context.close()
  s=api('brichel','','GET','/settings'); r=api('brichel','','PUT','/settings',{**s,'banniere_titre_t':9999,'banniere_sous_t':-4}); ok('le serveur borne les tailles',(r.get('banniere_titre_t'),r.get('banniere_sous_t'))==(200,50)); r=api('marie','','PUT','/settings',{**s,'banniere_titre_t':60}); ok('un membre ne peut pas',r.get('_')==403)
  api('brichel','','PUT','/settings',{**s,'banniere_titre_t':0,'banniere_sous_t':0,'banniere_sous':''})
