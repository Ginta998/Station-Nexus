import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
# gestes.py <t|o> <aA> : toucher une œuvre, agrandir, lancer, revenir, défiler ; composer, ajouter entre deux rangées
A,Z=sys.argv[1:3]; TH=(sys.argv+['os-terres'])[3]; tel=A=='t'; W=(386,790) if tel else (1440,900); P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_textscale_mobile','{Z}');localStorage.setItem('sx_theme','{TH}')}}catch(e){{}}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.set_default_timeout(9000)
    S=lambda t=900:(g.wait_for_timeout(t),P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')))
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    def va(s): g.evaluate("s=>{const e=document.querySelector(`[data-testid='${s}']`);scrollTo({top:e.getBoundingClientRect().top+scrollY-200,behavior:'instant'})}",s); g.wait_for_timeout(900)
    libre=lambda q:print(q,g.evaluate("()=>{const a=scrollY;scrollTo({top:a+300,behavior:'instant'});const o=getComputedStyle(document.documentElement).overflow+'/'+document.body.style.overflow;return [o,scrollY-a]}"))
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=explorer]',timeout=40000); g.wait_for_timeout(5000)
    va('rangee-reprendre'); S()
    g.locator('[data-testid=rangee-reprendre] .xp-c').first.click(position={'x':40,'y':60}); S(1300); T('po-agrandir').click(); S(900); T('po-fermer').click(); g.wait_for_timeout(800); libre('fiche')
    va('rangee-reprendre'); T('reprendre-vite').click(); S(6000); print(g.evaluate("location.pathname"))
    g.mouse.click(30,30); S(2500); print(g.evaluate("[location.pathname,scrollY,document.documentElement.scrollHeight,document.body.className]")); g.wait_for_timeout(1500); libre('retour'); libre('encore'); print([g.locator('[data-testid=nx-sheet]').count()])
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=explorer]',timeout=40000); g.wait_for_timeout(4000)
    k=g.locator('[data-testid^=rangee-crayon-]'); ids=[k.nth(i).get_attribute('data-testid') for i in range(k.count())]; print(ids)
    va(ids[3]); T(ids[3]).click(); S(1600); T("compo-etape-1").click(); S(); T('compo-etape-2').click(); S(); g.locator('.cpo-x').click(); g.wait_for_timeout(500); S()
    noms="()=>[...document.querySelectorAll('.cbr b')].map(e=>e.textContent)"; print(g.evaluate(noms))
    va('compo-ajouter-6'); S(300); T('compo-ajouter-6').click(); S(); T('compo-met-sommaire').click() if T('compo-met-sommaire').count() else g.locator('.cpo-aj>button').last.click(); S(1200); print(g.evaluate(noms))
    va('compo-ajouter-5'); T('compo-ajouter-5').click(); g.wait_for_timeout(500); T('compo-met-choix').click(); S(1200); print(g.evaluate(noms)); g.locator('.cpo-o button').nth(1).click(); g.locator('.cpo-o button').nth(2).click(); S(900)
n=5; w,h=P[0].size; M=Image.new('RGB',(n*(w+4),-(-len(P)//n)*(h+4)),'#0f0'); [M.paste(p,(i%n*(w+4),i//n*(h+4))) for i,p in enumerate(P)]; M=M if tel else M.resize((M.width//2,M.height//2)); M.save((sys.argv+['','/tmp/g.png'])[4] if len(sys.argv)>4 else '/tmp/g.png')
