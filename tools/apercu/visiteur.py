from playwright.sync_api import sync_playwright
# visiteur.py : aucun outil de l'artiste quand on regarde la Station en visiteur
J="[document.querySelectorAll('.nb-cr,.unp-cr,.po-cr,.bn-crayon,[data-testid^=rangee-crayon],[data-testid=modifier-btn],[data-testid$=-edit]').length,[...document.querySelectorAll('[data-bloc]')].map(e=>e.dataset.bloc+':'+e.offsetHeight).join(' ')]"
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,t in ((386,True),(820,True),(1440,False)):
        g=b.new_context(viewport={'width':w,'height':860},has_touch=t,is_mobile=t).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.add_init_script("sessionStorage.setItem('sx_spectator','1');localStorage.setItem('sx_theme','os-terres')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(5000)
        print(w,g.evaluate(J),'déborde',g.evaluate("document.documentElement.scrollWidth-innerWidth"))
        g.locator('.xp-c,.pr-o').first.click(); g.wait_for_timeout(1500); print('fiche',g.locator('.po').count(),'crayon',g.locator('.po-cr').count())
print('fini')
