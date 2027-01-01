# fond.py <débit Mo/s> <thèmes,> : quand voit-on l'image de fond, à l'ouverture
import sys,time; from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for th in sys.argv[2].split(','):
        c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); g=c.new_page(); g.set_default_timeout(60000); g.add_init_script("localStorage.sx_theme||localStorage.setItem('sx_theme','%s')"%th)
        n=c.new_cdp_session(g); n.send('Network.enable'); n.send('Network.emulateNetworkConditions',{'offline':False,'latency':60,'downloadThroughput':float(sys.argv[1])*1e6,'uploadThroughput':1e6})
        for tour in ('première','retour'):
            t=time.time(); g.goto('http://localhost:8771/_f/x/index.html',wait_until='commit'); g.wait_for_selector('#nx-pre',state='detached'); a=time.time()-t
            try:
                g.wait_for_function("(window.__FD=performance.getEntriesByType('resource').filter(r=>/\\/p\\d+\\.bin|\\/m\\//.test(r.name)&&r.responseEnd).map(r=>[r.name.split('/').pop(),Math.round(r.startTime/100)/10,Math.round(r.responseEnd/100)/10])).length",timeout=20000); print(th,tour,'accueil',round(a,1),'fond',g.evaluate('window.__FD'))
            except Exception: print(th,tour,'accueil',round(a,1),'aucun paquet de décor')
        c.close()
