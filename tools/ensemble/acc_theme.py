# l'accordéon des thèmes (Paramètres › Apparence) : il s'ouvre, il choisit, et il reste fluide
import sys
from base import *
nom=sys.argv[1] if len(sys.argv)>1 else 'apres'
MES="""async()=>{const r=[...document.querySelectorAll('[data-testid^=theme-fam-]')].filter(x=>x.tagName==='SECTION')[1];r.scrollIntoView({block:'center'});await new Promise(f=>setTimeout(f,900));
const P=[...r.querySelectorAll('.tha-p,.acc-b')].slice(0,7);const T=[];let on=true,d=performance.now();(function b(t){T.push(t-d);d=t;on&&requestAnimationFrame(b)})(d);
for(const i of [1,3,2,4,1]){P[i].click();await new Promise(f=>setTimeout(f,700))}on=false;const t=T.slice(2).sort((a,b)=>a-b);return {images:t.length,mediane:+t[t.length>>1].toFixed(1),p95:+t[Math.floor(t.length*.95)].toFixed(1),pire:+t.at(-1).toFixed(1),lentes:t.filter(x=>x>34).length}}"""
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  g=page(b,'Tel','brichel',tel=True); g.goto(U+'/parametres'); g.wait_for_timeout(5000)
  if not g.locator('[data-testid=theme-grid]').count():
    print([x for x in g.evaluate("()=>[...document.querySelectorAll('[data-testid]')].map(x=>x.dataset.testid)") if 'ap' in x or 'set' in x][:40])
    g.evaluate("()=>[...document.querySelectorAll('button,a')].find(x=>x.dataset.testid==='settings-tab-apparence')?.click()"); g.wait_for_timeout(2500)
  c=g.context.new_cdp_session(g); c.send('Performance.enable'); c.send('Emulation.setCPUThrottlingRate',{'rate':4})
  m=lambda:{x['name']:x['value'] for x in c.send('Performance.getMetrics')['metrics']}
  a=m(); r=g.evaluate(MES); z=m(); print(nom,r,{k:round((z[k]-a[k])*(1000 if 'Duration' in k else 1)) for k in ('LayoutCount','LayoutDuration','RecalcStyleDuration','ScriptDuration','TaskDuration')})
  c.send('Emulation.setCPUThrottlingRate',{'rate':1}); g.wait_for_timeout(800); g.screenshot(path=f'/tmp/n/at_{nom}.png')
