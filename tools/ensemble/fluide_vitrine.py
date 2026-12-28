# la vitrine : dix changements d'œuvre, processeur ralenti six fois (un téléphone moyen) ; et la page ne saute pas
from base import *
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'v','brichel',tel=True,W=(393,852)); g.goto(U+'/'); g.wait_for_selector('.nx-toolbar'); g.wait_for_timeout(4000)
  print('couche NX',g.evaluate("()=>{const e=document.querySelector('.nx-box');return [document.documentElement.hasAttribute('data-nx-touche'),e&&getComputedStyle(e,'::before').content,e&&getComputedStyle(e).filter]}"))
  g.evaluate("()=>[...document.querySelectorAll('.nx-toolbar button')].find(x=>x.innerText.includes('Vitrine')).click()"); g.wait_for_selector('.nx-arc-tile'); g.locator('.nx-arc-stage').evaluate("e=>e.scrollIntoView({block:'center'})"); g.wait_for_timeout(1200)
  c=g.context.new_cdp_session(g); c.send('Emulation.setCPUThrottlingRate',{'rate':6})
  r=g.evaluate("""async()=>{const T=[...document.querySelectorAll('.nx-arc-tile')].slice(0,8),D=[],H=new Set();let l=performance.now(),on=true;const f=t=>{D.push(t-l);l=t;on&&requestAnimationFrame(f)};requestAnimationFrame(f);for(const x of [...T.slice(1),T[0],T[3]]){x.click();await new Promise(r=>setTimeout(r,520));H.add(Math.round(document.querySelector('.nx-arc-stage').getBoundingClientRect().height))}on=false;D.sort((a,b)=>a-b);return {images:D.length,mediane:D[D.length>>1],p95:D[Math.floor(D.length*.95)],pire:D[D.length-1],lentes:D.filter(x=>x>34).length,hauteurs:[...H]}}"""); print(r); b.close()
