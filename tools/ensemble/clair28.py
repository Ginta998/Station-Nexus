# thèmes clairs + image en fond, au téléphone : cartes de soutien, widgets, bibliothèque de widgets ; et le glissé vers le haut
import os,sys
from base import *
TH=os.environ.get('TH','os-hiver-neige').split(',')
I=lambda i:f'[data-testid={i}]'
MES="""()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return cv.getImageData(0,0,1,1).data};const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const out=[];for(const z of document.querySelectorAll(SEL)){const w=document.createTreeWalker(z,4);let n;while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement,r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility=='hidden')continue;let b=null,p=e;while(p&&p!==document.body){const s=getComputedStyle(p);if(s.backgroundImage!='none'){b='image';break}const c=rgb(s.backgroundColor);if(c[3]>120){b=c;break}p=p.parentElement}if(!b||b==='image')continue;const c=rgb(getComputedStyle(e).color);const A=lum(c),B=lum(b);const k=(Math.max(A,B)+.05)/(Math.min(A,B)+.05);if(k<2.6)out.push([n.textContent.trim().slice(0,22),+k.toFixed(1),e.className||e.tagName,(e.closest('[data-testid^=nxos-gadd]')||e.closest('.wg'))?.dataset?.testid||''])}}return out}"""
with sync_playwright() as pw:
  api('brichel',None,'PUT','/admin/soutien',{'mois':True}); b=pw.chromium.launch(args=ARGS)
  for th in TH:
    c=b.new_context(viewport={'width':412,'height':915},device_scale_factor=2,is_mobile=True,has_touch=True)
    c.add_init_script(INIT%f"localStorage.setItem('sx_token','{J['brichel']}');"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.set_default_timeout(30000)
    g.goto(U+'/'); g.wait_for_timeout(2500); g.evaluate("t=>{localStorage.setItem('sx_theme',t);localStorage.setItem('sx_at_theme','')}",th)
    g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(5000)
    g.evaluate("""()=>{const c=document.createElement('canvas');c.width=60;c.height=130;const x=c.getContext('2d');x.fillStyle='#8899aa';x.fillRect(0,0,60,130);const s=JSON.parse(localStorage.getItem('nx-os-1')||'{}');s.img=c.toDataURL();s.maj=Date.now()+9e6;localStorage.setItem('nx-os-1',JSON.stringify(s))}""")
    g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(4000)
    print('==',th,g.evaluate("()=>[document.querySelector('.nxos').dataset.t,localStorage.sx_theme,getComputedStyle(document.querySelector('.nxos')).getPropertyValue('--text-primary')]"))
    g.screenshot(path=f'/tmp/n/c28_{th}_a.png'); m=g.evaluate(MES.replace('SEL',"'.nxo-pages .wg,.nxo-dock,.nxo-haut'")); print('  bureau',m[:12]); ok('bureau lisible',not m)
    g.evaluate("()=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'os:modifier'}))"); g.wait_for_timeout(1000)
    if g.locator(I('nxos-ajout-widget')).count(): g.evaluate("()=>document.querySelector('[data-testid=nxos-ajout-widget]').click()"); g.wait_for_timeout(2500); g.screenshot(path=f'/tmp/n/c28_{th}_b.png'); m=g.evaluate(MES.replace('SEL',"'.gx'")); print('  biblio',len(m),m[:14]); ok('bibliothèque lisible',not m)
    else: print('  pas de bouton + Widget')
    g.goto(U+'/atelier?etape=comptes/soutien'); g.wait_for_selector('.pal-g .crt'); g.wait_for_timeout(2500); g.evaluate("()=>document.querySelector('.pal-g').scrollIntoView()"); g.wait_for_timeout(600); g.screenshot(path=f'/tmp/n/c28_{th}_c.png')
    k=g.evaluate("()=>[...document.querySelectorAll('.crt b,.crt small')].map(x=>getComputedStyle(x).color)"); ok('cartes en blanc',set(k)=={'rgb(255, 255, 255)'}); print('  ',set(k))
    if os.environ.get('REGLE'):
      s=c.new_cdp_session(g); s.send('DOM.enable'); s.send('CSS.enable'); d=s.send('DOM.getDocument')['root']['nodeId']; n=s.send('DOM.querySelector',{'nodeId':d,'selector':'.crt b'})['nodeId']
      for x in s.send('CSS.getMatchedStylesForNode',{'nodeId':n})['matchedCSSRules']:
        for p in x['rule']['style']['cssProperties']:
          if p['name']=='color': print('   règle',x['rule']['selectorList']['text'][:200],p['value'],p.get('important'))
    print('  JS',er); c.close()
