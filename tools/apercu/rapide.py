# rapide.py : à 12 Mbit/s, quand voit-on l'accueil, et quand « Ajouter » répond-il ?
import time; from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for d in ('x',):
        c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.set_default_timeout(60000)
        n=c.new_cdp_session(g); n.send('Network.enable'); n.send('Network.emulateNetworkConditions',{'offline':False,'latency':60,'downloadThroughput':1.5e6,'uploadThroughput':1e6})
        t=time.time(); g.goto(f'http://localhost:8771/_f/{d}/index.html',wait_until='commit'); g.wait_for_selector('.hero'); g.wait_for_selector('#nx-pre',state='detached'); print('accueil visible',round(time.time()-t,1),'s')
        T=lambda s:g.locator(f'[data-testid="{s}"]').first; T('modifier-btn').tap(); g.get_by_text('Composer la page').first.tap(); T('compo-ajouter-1').tap(); g.wait_for_selector('[data-testid=compo-src-tout]'); print('ajouter ouvert',round(time.time()-t,1),'s')
        g.wait_for_timeout(1000); print('poids',g.evaluate("performance.getEntriesByType('resource').map(r=>r.name.split('/').pop()+' '+Math.round(r.startTime/100)/10+'→'+Math.round(r.responseEnd/100)/10)"))
