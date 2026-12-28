# Alexandrie, écran par écran : ce qui se lit mal ou trop petit
# les modèles : la fenêtre (Livre, Codex, Vinyle, Lot), lue sans erreur, son aperçu ; et les modèles de jaquette ; thème sombre et thème clair
from base import *
I=lambda i:f'[data-testid={i}]'
MES="""s=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return cv.getImageData(0,0,1,1).data};const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const out=[];
for(const z of document.querySelectorAll(s)){const w=document.createTreeWalker(z,4);let n;while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(e.closest('option,.nx-face,.ax-pd-cv,.jq-pre i,.msb-fz,.nx-box,[aria-hidden=true]'))continue;const r=e.getBoundingClientRect();if(!r.width||r.height<4)continue;const L=[];let p=e;while(p){const b=getComputedStyle(p).backgroundColor;const k=rgb(b);if(k[3]>0)L.push([k[0],k[1],k[2],k[3]/255]);if(k[3]==255)break;p=p.parentElement}let f=[8,10,18];for(const k of L.reverse())f=[0,1,2].map(i=>k[i]*k[3]+f[i]*(1-k[3]));const c0=rgb(getComputedStyle(e).color);let op=1;for(let x=e;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;const a=op*c0[3]/255,c=[0,1,2].map(i=>c0[i]*a+f[i]*(1-a));const x=lum(c),y=lum(f),t=(Math.max(x,y)+.05)/(Math.min(x,y)+.05),fs=parseFloat(getComputedStyle(e).fontSize);if(t<4.3)out.push(n.textContent.trim().slice(0,28)+' '+t.toFixed(1));if(fs<11.9)out.push(n.textContent.trim().slice(0,28)+' '+fs+'px')}}
return [...new Set(out)]}"""
DEP="s=>[...document.querySelectorAll(s+' *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('textarea')}).length"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); import collections
  for n,W,th in (('t',(393,852),''),('tc',(393,852),'os-hiver-neige'),('p',(1440,900),''),('pc',(1440,900),'os-hiver-neige')):
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.on('dialog',lambda d:d.accept()); g.goto(U+'/'); g.wait_for_timeout(2000)
    if th: g.evaluate("t=>{localStorage.setItem('sx_theme',t);localStorage.setItem('sx_at_theme','')}",th)
    g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(4500); g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie')"); g.wait_for_timeout(6000)
    def voir(nom,sel):
      m=g.evaluate(MES,sel); g.screenshot(path=f'/tmp/n/ec_{n}_{nom}.png'); print(f'{n} {nom}',len(m),m[:26])
    A=I('alexandrie')
    voir('hall',A)
    for k in ('salles','commandes','mes'):
      if g.locator(I('alex-sec-'+k)).count(): g.locator(I('alex-sec-'+k)).evaluate("e=>e.click()"); g.wait_for_timeout(2500); voir(k,A)
    g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',room:'lore'})"); g.wait_for_timeout(3500); voir('salle',A)
    if g.locator('.ax-gc,.ax-vol,[data-testid^=alex-vol]').count():
      g.locator('.ax-gc,.ax-vol,[data-testid^=alex-vol]').first.click(button='right'); g.wait_for_timeout(900); g.screenshot(path=f'/tmp/n/ec_{n}_menu.png'); x=g.get_by_text('Jaquette et reliure…')
      if x.count(): x.first.click(); g.wait_for_timeout(1800); voir('jaquette','.jq-dlg')
      else: print('  pas de menu')
    else: print('  pas de volume')
    g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
