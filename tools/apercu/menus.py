import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
# menus.py <t|o> <aA> <theme> <sortie> : les présentoirs, grand écran, ajouter (3 sections), modèle, style
A,Z,TH,OUT=sys.argv[1:5]; tel=A=='t'; W=(386,790) if tel else (1440,900); P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_textscale_mobile','{Z}');localStorage.setItem('sx_theme','{TH}')}}catch(e){{}}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.set_default_timeout(9000)
    def S(t=900): g.wait_for_timeout(t); P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    def va(s,d=90): g.evaluate("([s,d])=>{const e=document.querySelector(`[data-testid='${s}']`);scrollTo({top:e.getBoundingClientRect().top+scrollY-d,behavior:'instant'})}",[s,d]); g.wait_for_timeout(700)
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=rangee-reprendre]',timeout=40000); g.wait_for_timeout(5000)
    for r in ('reprendre','coeurs','nouveautes'): va('rangee-'+r); S(2200)
    va('rangee-crayon-g_livres'); T('rangee-crayon-g_livres').click(); g.wait_for_timeout(900); T('compo-etape-1').click(); S(1800); T('compo-dispo-o-grand').click(); g.locator('.cpo-x').click(); S(1500)
    va('compo-regler-r:g_livres'); T('compo-regler-r:g_livres').click(); g.wait_for_timeout(400); T('compo-etape-1').click(); g.wait_for_timeout(500); T('compo-dispo-c-grand').click(); g.locator('.cpo-x').click(); S(1500)
    va('compo-regler-r:g_films'); T('compo-regler-r:g_films').click(); g.wait_for_timeout(300); T('compo-etape-2').click(); S(1800); T('compo-effets').click(); g.evaluate("document.querySelector('.cpo-c').scrollTo(0,99999)"); S(700); g.locator('.cpo-x').click()
    va('compo-ajouter-7'); T('compo-ajouter-7').click(); S(2200); g.evaluate("document.querySelector('.cpo-c').scrollTo(0,600)"); S(1500); T('compo-section-1').click(); S(2200); T('compo-section-2').click(); S(1500); g.evaluate("document.querySelector('.cpo-c').scrollTo(0,900)"); S(1200); T('compo-met-vision-citation').click(); S(1500)
    print(g.evaluate("()=>[...document.querySelectorAll('.cbr b')].map(e=>e.textContent)"), g.evaluate("document.documentElement.scrollWidth-innerWidth"))
n=5; w,h=P[0].size; M=Image.new('RGB',(n*(w+4),-(-len(P)//n)*(h+4)),'#0f0'); [M.paste(p,(i%n*(w+4),i//n*(h+4))) for i,p in enumerate(P)]; M=M if tel else M.resize((M.width//2,M.height//2)); M.save(OUT)
