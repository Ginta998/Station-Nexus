# Le bureau comme un vrai doigt : supprimer laisse un trou, déplacer de la dernière page à la première, lâcher sur un numéro, la page des widgets par artefact
from base import *
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(n,v,x=''):
  print(('OK   ' if v else 'FAIL ')+n,x if not v else ''); 
  if not v: F.append(n)
ETAT="()=>[...document.querySelectorAll('.nxo-page')].map(p=>[...p.querySelectorAll('.wg')].map(w=>[w.dataset.id,w.dataset.t,w.style.gridColumn,w.style.gridRow]))"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for W,tel in (((412,915),True),((360,740),True),((1440,900),False)):
    g=page(b,'W','brichel',tel=tel,W=W); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(5000); print('---',W)
    E=lambda: g.evaluate(ETAT); s=g.context.new_cdp_session(g)
    vue=lambda: g.evaluate("()=>{const p=document.querySelector('.nxo-pages');return Math.round(p.scrollLeft/p.clientWidth)}")
    boite=lambda i: g.evaluate("i=>{const r=document.querySelector(`.wg[data-id='${i}']`).getBoundingClientRect();return [r.left+r.width/2,r.top+Math.min(r.height*.62,r.height-14)]}",i)
    va=lambda n: (g.evaluate("n=>{const p=document.querySelector('.nxo-pages');p.scrollTo({left:n*p.clientWidth,behavior:'instant'})}",n),g.wait_for_timeout(500))
    if tel:
      P=lambda t,a: s.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':a[0],'y':a[1]}] if a else []}); bas=lambda x,y:P('touchStart',(x,y)); mv=lambda x,y:P('touchMove',(x,y)); haut=lambda:P('touchEnd',None)
    else: bas=lambda x,y:(g.mouse.move(x,y),g.mouse.down()); mv=lambda x,y:g.mouse.move(x,y); haut=lambda:g.mouse.up()
    e0=E(); print([len(p) for p in e0]); ck('des pages',len(e0)>=2,e0)
    # 1. supprimer : les autres ne bougent pas
    g.evaluate("()=>document.querySelector('[data-testid=nxos-modifier]').click()"); g.wait_for_timeout(600)
    x0=e0[0][1]; g.evaluate("i=>document.querySelector(`.wg[data-id='${i}'] .w-ed button[aria-label=Retirer]`).click()",x0[0]); g.wait_for_timeout(700)
    e1=E(); ck('supprimer : le trou reste, personne ne bouge',[p for p in e1]==[[w for w in p if w[0]!=x0[0]] for p in e0],(e0,e1))
    # 2. du dernier écran au premier, en restant au bord
    n=len(e1); va(n-1); d=e1[n-1][0]; x,y=boite(d[0]); bas(x,y); g.wait_for_timeout(60); mv(x-14,y); g.wait_for_timeout(60)
    for k in range(6): mv(x-14-(x-24)*k/5,y); g.wait_for_timeout(30)
    t=0
    while vue()>0 and t<12000: g.wait_for_timeout(100); t+=100
    ck('le bord fait tourner les pages jusqu’à la première',vue()==0,(vue(),t)); g.screenshot(path=f'/tmp/n/wp_{W[0]}_tenu.png')
    r=g.evaluate("()=>{const r=document.querySelector('.nxo-page .nxo-bureau-g').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}")
    for k in range(5): mv(24+(r[0]+r[2]*.5-24)*k/4,y); g.wait_for_timeout(60)
    g.wait_for_timeout(300); haut(); g.wait_for_timeout(900); e2=E()
    ck('il est posé sur la première page',any(w[0]==d[0] for w in e2[0]),e2); tous=lambda e:sorted(w[0] for p in e for w in p); ck('aucun widget perdu',tous(e2)==tous(e1),(len(tous(e1)),len(tous(e2))))
    bouge=[w for pi,p in enumerate(e1) for w in p if w[0]!=d[0] and w not in [z for q in e2 for z in q]]; ck('au plus deux voisins poussés',len(bouge)<=2,bouge); print('   poussés',[w[1] for w in bouge])
    # 3. lâcher sur le numéro d'une page
    va(0); c=[w for w in e2[0] if w[0]!=d[0]][0]; x,y=boite(c[0]); bas(x,y); g.wait_for_timeout(60); mv(x+12,y+4); g.wait_for_timeout(80); mv(x+20,y+30); g.wait_for_timeout(120)
    q=g.evaluate("()=>[...document.querySelectorAll('.nxo-points button[data-pt]')].map(b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]})"); ck('numéros visibles et assez grands',all(z[2]>=24 for z in q),q); g.screenshot(path=f'/tmp/n/wp_{W[0]}_num.png')
    z=q[-1]; mv(z[0],z[1]); g.wait_for_timeout(700); ck('la page visée s’affiche',vue()==len(q)-1,vue()); haut(); g.wait_for_timeout(900); e3=E(); ck('lâché sur le numéro : il y est',any(w[0]==c[0] for w in e3[-1]) or any(w[0]==c[0] for w in e3[min(len(e3),len(q))-1]),e3); ck('rien de perdu',tous(e3)==tous(e2))
    # 4. rien ne se chevauche, rien ne dépasse ; tout revient après rechargement
    ch=g.evaluate("()=>[...document.querySelectorAll('.nxo-page')].flatMap(p=>{const W=[...p.querySelectorAll('.wg')].map(w=>w.getBoundingClientRect()),P=p.getBoundingClientRect(),o=[];W.forEach((a,i)=>{if(a.bottom>P.bottom+2)o.push('dépasse');W.slice(i+1).forEach(b=>{if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)o.push('chevauche')})});return o})"); ck('rien ne se chevauche ni ne dépasse',not ch,ch)
    g.evaluate("()=>document.querySelector('[data-testid=nxos-modifier]').click()"); g.wait_for_timeout(2500); e4=E(); g.reload(); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(5000); ck('pareil après rechargement',E()==e4,(e4,E()))
    # 5. la page des widgets
    g.evaluate("()=>document.querySelector('[data-testid=nxos-modifier]').click()"); g.wait_for_timeout(400); g.click(I('nxos-ajout-widget')); g.wait_for_selector(I('nxos-galerie')); g.wait_for_timeout(900); print('   groupes',g.evaluate("()=>[...document.querySelectorAll('.gx-grp h3')].map(x=>x.textContent)")); g.screenshot(path=f'/tmp/n/wp_{W[0]}_gal.png')
    for mot in ('Nexus Drive','monde','nexus drve'):
      g.fill('.gx-q input',mot); g.wait_for_timeout(700); print('  ',mot,'→',g.evaluate("()=>[...document.querySelectorAll('.gx-grp')].map(x=>x.dataset.art+': '+[...x.querySelectorAll('.gx-i b')].map(y=>y.textContent).join(', '))"))
      if mot=='Nexus Drive': ck('« Nexus Drive » : seulement ses widgets',g.evaluate("()=>[...document.querySelectorAll('.gx-grp')].map(x=>x.dataset.art).join()")=='universes'); g.screenshot(path=f'/tmp/n/wp_{W[0]}_drive.png')
    g.context.close()
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
