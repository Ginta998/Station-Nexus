import sys; from playwright.sync_api import sync_playwright
# aa.py : toucher aA, mesurer la vraie taille des textes ; puis la place des repères de la une d'une image à l'autre
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},screen={'width':386,'height':860},has_touch=True,is_mobile=True); g=c.new_page(); g.set_default_timeout(9000)
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(5000)
    M="()=>{const v=visualViewport.scale,t=(s)=>{const e=document.querySelector(s);return e?[s,Math.round(parseFloat(getComputedStyle(e).fontSize)*v*10)/10,Math.round(e.getBoundingClientRect().width*v)]:0};return [document.documentElement.dataset.textscale,localStorage.sx_textscale_mobile,innerWidth,v,getComputedStyle(document.documentElement).getPropertyValue('--zp'),t('.ct-title'),t('.hero h1'),t('.hero p'),t('.xp-r h3'),t('.et-so b'),t('.nb-vision p')]}"
    print(g.evaluate("[...document.querySelectorAll('button')].filter(b=>/taille|aA|texte/i.test((b.getAttribute('aria-label')||'')+b.title+b.textContent)).map(b=>[b.dataset.testid,b.getAttribute('aria-label'),b.offsetWidth])"))
    print(g.evaluate(M))
    for t in ('petit','normal','grand','xl','max','ultra'):
        g.evaluate("t=>localStorage.setItem('sx_textscale_mobile',t)",t); g.reload(); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3500); print(g.evaluate(M))
