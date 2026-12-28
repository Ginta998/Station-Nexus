# les modèles d'Alexandrie : la fenêtre (Livre, Codex, Vinyle, Lot), lue sans erreur, son aperçu ; et les modèles de jaquette ; thème sombre et thème clair
from base import *
I=lambda i:f'[data-testid={i}]'
MES="""s=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return cv.getImageData(0,0,1,1).data};const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const out=[];
for(const z of document.querySelectorAll(s)){const w=document.createTreeWalker(z,4);let n;while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(e.closest('option,.nx-face,.ax-pd-cv,.jq-pre i,.msb-fz,.nx-box,[aria-hidden=true]'))continue;const r=e.getBoundingClientRect();if(!r.width||r.height<4)continue;const L=[];let p=e;while(p){const b=getComputedStyle(p).backgroundColor;const k=rgb(b);if(k[3]>0)L.push([k[0],k[1],k[2],k[3]/255]);if(k[3]==255)break;p=p.parentElement}let f=[8,10,18];for(const k of L.reverse())f=[0,1,2].map(i=>k[i]*k[3]+f[i]*(1-k[3]));const c0=rgb(getComputedStyle(e).color);let op=1;for(let x=e;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;const a=op*c0[3]/255,c=[0,1,2].map(i=>c0[i]*a+f[i]*(1-a));const x=lum(c),y=lum(f),t=(Math.max(x,y)+.05)/(Math.min(x,y)+.05),fs=parseFloat(getComputedStyle(e).fontSize);if(t<4.3)out.push(n.textContent.trim().slice(0,28)+' '+t.toFixed(1));if(fs<11.9)out.push(n.textContent.trim().slice(0,28)+' '+fs+'px')}}
return [...new Set(out)]}"""
DEP="s=>[...document.querySelectorAll(s+' *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('textarea')}).length"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for n,W,th in (('t',(393,852),''),('tc',(393,852),'os-hiver-neige'),('p',(1440,900),''),('pc',(1440,900),'os-hiver-neige')):
    g=page(b,n,'brichel',tel=W[0]<600,W=W); g.on('dialog',lambda d:d.accept()); g.goto(U+'/'); g.wait_for_timeout(2000)
    if th: g.evaluate("t=>{localStorage.setItem('sx_theme',t);localStorage.setItem('sx_at_theme','')}",th)
    g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(4500); g.evaluate("()=>window.__nxos.ouvrirApp('alexandrie')"); g.wait_for_timeout(6000); g.screenshot(path=f'/tmp/n/mo_{n}0.png')
    try:
      if not g.locator(I('alex-paste-open')).count(): g.locator(I('alex-outils')).click(); g.wait_for_timeout(600)
      g.locator(I('alex-paste-open')).first.evaluate("e=>e.click()"); g.wait_for_selector(I('alex-paste')); g.wait_for_timeout(700)
    except Exception as e: print('pas ouvert',str(e)[:100]); continue
    for k in ('livre','codex','vinyle'):
      if g.locator('.ax-pd textarea').input_value().strip(): g.locator('.ax-pd textarea').fill('')
      g.locator(I('alex-tpl-'+k)).click(); g.wait_for_timeout(900); m=[x for x in g.evaluate(MES,'.ax-pd') if not x.startswith('Ajouter à la bib')]; ok(f'{n} modèle {k} : sans erreur',g.locator('.ax-pd-err').count()==0 and g.locator(I('alex-paste-card')).count()==1); ok(f'{n} modèle {k} : tout se lit {m[:8]}',not m); g.screenshot(path=f'/tmp/n/mo_{n}_{k}.png')
      g.locator(I('alex-paste-preview')).click(); g.wait_for_selector('.ax-reader'); g.wait_for_timeout(3500); g.screenshot(path=f'/tmp/n/mo_{n}_{k}v.png'); ok(f'{n} modèle {k} : l’aperçu s’ouvre',True); g.keyboard.press('Escape'); g.wait_for_timeout(900)
      if g.locator('.ax-reader').count(): g.locator('.ax-reader .ax-rbar button').first.click(); g.wait_for_timeout(900)
      if not g.locator(I('alex-paste')).count(): print('  la fenêtre s’est fermée'); g.locator(I('alex-outils')).click(); g.wait_for_timeout(500); g.locator(I('alex-paste-open')).first.click(); g.wait_for_timeout(700)
    ok(n+' : rien ne dépasse',g.evaluate(DEP,'.ax-pd')==0)
    g.locator('.ax-pd textarea').fill(''); g.locator(I('alex-tpl-lot')).click(); g.wait_for_timeout(800); m=g.evaluate(MES,'.ax-pd'); print('  lot',m[:8]); g.screenshot(path=f'/tmp/n/mo_{n}_lot.png'); g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
