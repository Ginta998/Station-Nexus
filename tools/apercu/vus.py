from playwright.sync_api import sync_playwright; import json
V=set()
JS="()=>{const F={};for(const k in window.__FAITS)F[window.__FAITS[k]]=k;const r=new Set();const q=u=>{for(const m of String(u).matchAll(/blob:[^\"')\\s]+/g))F[m[0]]&&r.add(F[m[0]])};document.querySelectorAll('*').forEach(e=>{e.src&&q(e.src);for(const p of[null,'::before','::after']){const c=getComputedStyle(e,p);q(c.backgroundImage);q(c.maskImage);q(c.borderImageSource)}});return [...r]}"
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for W,t in (((390,844),True),((1440,900),False)):
        g=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=t,is_mobile=t).new_page(); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=explorer]',timeout=30000); g.wait_for_timeout(4000)
        for i in range(9): V|=set(g.evaluate(JS)); g.evaluate("i=>scrollTo(0,i*innerHeight*.9)",i); g.wait_for_timeout(500)
        g.evaluate("scrollTo(0,0)"); g.evaluate("()=>(document.querySelector('[data-testid=mobile-menu-btn]')||document.querySelector('[data-testid=menu-btn]'))?.click()"); g.wait_for_timeout(1500); V|=set(g.evaluate(JS))
V={v for v in V if '/' not in v}; json.dump(sorted(V),open('vus.json','w')); print(len(V))
