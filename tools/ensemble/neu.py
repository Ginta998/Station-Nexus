from base import *
import os
TAILLE=int(os.environ.get('W','360')); SOMBRE=os.environ.get('S')
DEB="""()=>{const r=[],W=innerWidth;if(document.documentElement.scrollWidth>W+1)r.push('page '+document.documentElement.scrollWidth);
document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+2&&/auto|scroll/.test(s.overflowX)&&e.clientWidth>W*.6&&e.scrollHeight>e.clientHeight+2)r.push('défile '+(e.className||e.tagName)+' '+e.scrollWidth+'>'+e.clientWidth);
const b=e.getBoundingClientRect();if(b.width&&b.height&&(b.right>W+2||b.left<-2)&&e.matches('button,a,h1,h2,p,input,b,small,textarea')&&s.visibility!=='hidden'&&+s.opacity>0){let p=e.parentElement,ok=1;while(p&&p!==document.body){const q=getComputedStyle(p),z=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(q.overflowX)&&z.right<=W+2&&z.left>=-2){ok=0;break}p=p.parentElement}if(ok)r.push('sort '+e.tagName+' '+(e.innerText||'').slice(0,30)+' '+Math.round(b.left)+'-'+Math.round(b.right))}});return [...new Set(r)].slice(0,8)}"""
k=[0]
def voir(g,n):
    g.wait_for_timeout(900); k[0]+=1; g.screenshot(path=f'/tmp/n/{TAILLE}{"s" if SOMBRE else ""}_{k[0]:02d}_{n}.png'); d=g.evaluate(DEB); ok(f'{n} tient dans {g.viewport_size["width"]}',not d); d and print('    ',d)
def tap(g,s,**kw):
    s=s if s[0] in '.[#' or ' ' in s or 'text=' in s else f"[data-testid='{s}']"; l=g.locator(s).first; l.wait_for(state='visible',timeout=15000); (l.tap if g.ctx else l.click)(timeout=8000); g.wait_for_timeout(500)
def humain(b,nom,qui=None,w=360,h=780,tel=True):
    g=page(b,nom,qui,tel,W=(w,h)); g.ctx=tel; return g
