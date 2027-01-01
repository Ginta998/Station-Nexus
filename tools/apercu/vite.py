from playwright.sync_api import sync_playwright
# vite.py : ouvrir une page avant la fin du chargement, recharger au milieu d'une œuvre, revenir
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); g=c.new_page(); g.set_default_timeout(15000); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.on('framenavigated',lambda f:print('page',f.url))
    n=c.new_cdp_session(g); n.send('Network.enable'); n.send('Network.emulateNetworkConditions',{'offline':False,'latency':60,'downloadThroughput':3e6,'uploadThroughput':1e6})
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=reprendre-vite]',timeout=60000); g.locator('[data-testid=reprendre-vite]').first.click(); g.wait_for_timeout(9000); print('lecture',g.evaluate("[__L.pathname,document.body.innerText.length]"))
    g.reload(); g.wait_for_selector('.hero',timeout=60000); print('rechargé',g.evaluate("__L.pathname")); g.wait_for_timeout(9000)
    g.evaluate("window.__W.history&&document.querySelector('[data-testid^=\"xp-\"]')"); 
    for h in ('/atelier','/planning','/parametres'):
        g.evaluate("h=>__L.assign(h)",h); g.wait_for_timeout(3500); print(h,g.evaluate("[__L.pathname,document.body.innerText.slice(0,60)]")); g.go_back(); g.wait_for_timeout(1800); print('retour',g.evaluate("__L.pathname"))
    print('mémoire',g.evaluate("Math.round(performance.memory.usedJSHeapSize/1e6)"),'Mo')
