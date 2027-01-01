import io; from playwright.sync_api import sync_playwright; from PIL import Image
# theme2.py : les sept onglets de l'éditeur de thème ; les étiquettes sur les cartes Nexus
P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); c.add_init_script("try{localStorage.setItem('sx_textscale_mobile','max');localStorage.setItem('sx_theme','os-tengoku')}catch(e){}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.set_default_timeout(9000)
    def S(t=900): g.wait_for_timeout(t); P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(5000)
    T('rangee-crayon-g_films').click(); g.wait_for_timeout(900); T('compo-etape-3').click(); g.wait_for_timeout(600); T('compo-sous-rien').click(); S(); T('compo-sous-etiq').click(); S(); g.locator('.cpo-x').first.click(); S(); T('compo-terminer').click()
    try:
        g.evaluate("window.dispatchEvent(new Event('nx-studio'))"); g.wait_for_timeout(2500); S(); print(g.evaluate("[...document.querySelectorAll('.ts-panel button,.ts-panel [data-testid]')].map(e=>(e.dataset.testid||'')+':'+e.textContent.slice(0,16)).slice(0,14)"))
        T('theme-edit-os-ciel').click(); S(1500)
        for k in ('type',): T('theme-tab-'+k).click(); S(700)
    except Exception as e: print(str(e)[:300]); S()
w,h=P[0].size; n=6; M=Image.new('RGB',(n*(w+4),-(-len(P)//n)*(h+4)),'#0f0'); [M.paste(p,(i%n*(w+4),i//n*(h+4))) for i,p in enumerate(P)]; M.save('/tmp/th.png')
