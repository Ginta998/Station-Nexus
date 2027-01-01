import sys,io; from playwright.sync_api import sync_playwright
# ajout.py <theme> <aA> [lent] : ajouter, au doigt, un bloc de chaque sorte, à trois endroits
TH,Z=sys.argv[1:3]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); c.add_init_script(f"try{{localStorage.setItem('sx_theme','{TH}');localStorage.setItem('sx_textscale_mobile','{Z}')}}catch(e){{}}"); g=c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.on('console',lambda m:m.type=='error' and print('C',m.text[:160]))
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(5000)
    page=lambda:g.evaluate("[...document.querySelectorAll('[data-testid^=compo-bloc-]')].map(e=>e.dataset.testid.slice(11))")
    g.locator('[data-testid^=rangee-crayon]').first.tap(); g.wait_for_timeout(1500); g.locator('.cpo-x').first.tap(); g.wait_for_timeout(600); print(len(page()),page())
    for (i,sec,t) in [(2,0,'compo-met-o-vitrine'),(1,1,'compo-met-p_reprendre'),(4,2,'compo-met-soutien-'),(3,2,'compo-met-univers-'),(5,0,'compo-met-c-constellation')]:
        try:
            q=g.locator(f'[data-testid=compo-ajouter-{i}]'); q.scroll_into_view_if_needed(); q.tap(); g.wait_for_timeout(700); g.locator(f'[data-testid=compo-section-{sec}]').tap(); g.wait_for_timeout(600); sec<2 and (g.locator('[data-testid=compo-genre-'+('objets' if '-o-' in t else 'cartes')+']').tap(),g.wait_for_timeout(500)); g.locator(f'[data-testid^="{t}"]').first.tap(); g.wait_for_timeout(1300); print(t,len(page()),page()[max(0,i-1):i+2], g.evaluate("[scrollY,!!document.querySelector('.cpo')]")); g.screenshot(path=f'/tmp/aj{sec}{i}.png')
            x=g.locator('.cpo-x'); x.count() and x.first.tap(); g.wait_for_timeout(500)
        except Exception as e: print('RATÉ',t,str(e)[:500]); g.screenshot(path='/tmp/ajr.png'); break
