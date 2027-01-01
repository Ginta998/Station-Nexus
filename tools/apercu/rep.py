import sys; from playwright.sync_api import sync_playwright
# rep.py <t|o> theme… : la place des repères et la hauteur de la une, d'une œuvre à l'autre
A=sys.argv[1]; tel=A=='t'
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for th in sys.argv[2:]:
        c=b.new_context(viewport={'width':386,'height':790} if tel else {'width':1440,'height':900},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_theme','{th}')}}catch(e){{}}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3500)
        vus={}
        for _ in range(40):
            r=g.evaluate("()=>{const h=document.querySelector('.hero'),H=h.getBoundingClientRect();return [[...document.querySelectorAll('.hero .une-pts,.hero .hdots,.hero .idx')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!='none').map(e=>{const r=e.getBoundingClientRect();return e.className+' '+Math.round(r.left-H.left)+','+Math.round(r.top-H.top)}).join(' | '),Math.round(H.height),h.className]}")
            k=[i for i,x in enumerate(g.evaluate("[...document.querySelectorAll('.hero .une-pts button,.hero .hdots-yt i')].map(x=>x.className)")) if x=='on']; vus[(k[0] if k else -1)]=r
            if len(vus)>3: break
            g.wait_for_timeout(700)
        print(th); [print('  ',k,v) for k,v in sorted(vus.items())]; c.close()
