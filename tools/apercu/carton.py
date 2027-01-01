# carton.py <sortie> : le carton de chapitre, « À suivre », les particules
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.add_init_script("localStorage.sx_theme||localStorage.setItem('sx_theme','os-terres')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('#sw90',timeout=60000); g.wait_for_timeout(4000)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first; S=lambda:P.append(Image.open(io.BytesIO(g.screenshot())))
    T('proto-90').click(); g.wait_for_timeout(1000)
    for k in ('+fireflies','+embers','+particles'):
        T('proto-regler').click(); g.locator(f'[data-k="{k}"]').click(); T('proto-regler').click(); g.evaluate("window.__L.assign('/planning')"); g.wait_for_timeout(4500); S(); g.evaluate("window.__L.assign('/')"); g.wait_for_timeout(1500); T('proto-regler').click(); g.locator(f'[data-k="{k}"]').click(); T('proto-regler').click()
    for id in ('d6feb459-4a35-4b8f-926b-16d0b30afe68','a19096de-7bf8-4710-8ac6-93c586863754'):
        g.evaluate("u=>window.__L.assign(u)",'/oeuvre/'+id); g.wait_for_timeout(3000); S()
        B=''#.evaluate("[...document.querySelectorAll('.po button,.po a')].map(b=>(b.dataset.testid||'')+':'+b.innerText.slice(0,24).replace(/\\n/g,' '))"); print(B[:40])
        x=g.locator('text=Continuer >> visible=true').last
        if 1:
            try:
                x.click(timeout=14000); S(); g.wait_for_selector('.crt-ep',timeout=9000); g.wait_for_timeout(500); S(); g.wait_for_timeout(2500); S()
            except Exception as e: print('pas de carton',str(e)[:200]); S()
            for n in range(40):
                if g.locator('.crt-ep').count(): break
                g.mouse.click(313,762); g.wait_for_timeout(430)
            print('tours',n); g.wait_for_timeout(400); S(); g.wait_for_timeout(1900); S(); break
    c=8; M=Image.new('RGB',(c*392,-(-len(P)//c)*796),'#0c6'); [M.paste(p,(i%c*392,i//c*796)) for i,p in enumerate(P)]; M.save(sys.argv[1])
