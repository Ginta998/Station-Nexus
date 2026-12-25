# le dock du téléphone, dans toutes les largeurs, tous les thèmes, avec le texte agrandi
from playwright.sync_api import sync_playwright
import sys
J="""()=>{const d=document.querySelector('.nxo-dock.gestes');const B=[...d.querySelectorAll('button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width);const R=[];const T=B.map(b=>{const n=document.createTreeWalker(b,4);let t,r=null;while(t=n.nextNode()){if(!t.textContent.trim()||t.parentElement.closest('.nxo-bulle,.cp-tete,.cp-n,.rei-q')||getComputedStyle(t.parentElement).display=='none')continue;const x=document.createRange();x.selectNodeContents(t);const q=x.getBoundingClientRect();if(q.width>1&&getComputedStyle(t.parentElement).visibility!='hidden')r=q}return [b.textContent.slice(0,14),r,b.getBoundingClientRect()]});const D=d.getBoundingClientRect();
T.forEach((a,i)=>{const n=T[i+1];if(a[2].right>D.right+1||a[2].left<D.left-1)R.push('sort:'+a[0]);if(n&&a[2].right>n[2].left+1)R.push('boutons:'+a[0]);if(a[1]&&n&&n[1]&&a[1].right>n[1].left-3)R.push(a[0]+'|'+n[0]);if(a[1]&&(a[1].right>innerWidth||a[1].left<0))R.push('ecran:'+a[0])});if(D.right>innerWidth||D.left<0)R.push('dock hors écran');return [d.className,R,Math.round(B[2]?.getBoundingClientRect().width)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(); n=0; bad=0
    c=b.new_context(viewport={'width':412,'height':860},has_touch=True,is_mobile=True,device_scale_factor=2); c.add_init_script("try{localStorage.setItem('nx-os-astuces','1');localStorage.setItem('nx-os-calme-q','vivant');localStorage.setItem('sx_tour_done','1');sessionStorage.setItem('nx-eq-hello','1');localStorage.setItem('sx_eq_auto','off')}catch(e){}")
    g=c.new_page(); g.goto('http://localhost:8770/index.html#atelier'); g.wait_for_selector('[data-testid=nxos-dock]',timeout=90000); g.wait_for_timeout(9000); g.add_style_tag(content='[data-testid=alerte-rouge],.cp-pass{display:none!important}')
    g.evaluate("()=>{const m=document.querySelector('meta[name=viewport]');m.content='width=device-width, initial-scale=1, viewport-fit=cover'}")
    print('police',g.evaluate("()=>{const e=document.querySelector('.nxo-gs');const s=getComputedStyle(e);return [s.fontFamily,s.fontSize,innerWidth]}"))
    for f in ('','Inter,Roboto,Arial,sans-serif','"DejaVu Sans",Verdana,sans-serif','"DejaVu Sans Mono",monospace'):
        for z in (1,1.15,1.3):
            for w in (320,360,390,412,430,600,760):
                g.set_viewport_size({'width':w,'height':800})
                g.evaluate("([f,z])=>{let s=document.getElementById('tdk');if(!s){s=document.createElement('style');s.id='tdk';document.head.append(s)}s.textContent=(f?`.nxo-dock *{font-family:${f}!important}`:'')+(z>1?`.nxo-dock :is(.nxo-gs,.gs-nom,.tout-b,.rei-b){font-size:${11*z}px!important}`:'')}",[f,z]); g.wait_for_timeout(260)
                r=g.evaluate(J); n+=1
                if r[1]: bad+=1; print('FAIL',w,z,f[:14],r) if bad<9 else None
                if (w,z) in ((390,1),(412,1.15),(320,1.3)) : g.screenshot(path=f'/tmp/dk_{w}_{len(f)}.png',clip={'x':0,'y':680,'width':w,'height':120})
    print(n,'cas,',bad,'mauvais'); b.close()
