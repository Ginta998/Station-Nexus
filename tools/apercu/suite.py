import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
# suite.py <t|o> <aA> <theme> <sortie> : cartes ou objets, les effets, les chiffres, crayons de blocs, la fiche et ses types
A,Z,TH,OUT=sys.argv[1:5]; tel=A=='t'; W=(386,790) if tel else (1440,900); P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_theme','{TH}');if(!sessionStorage.z){{localStorage.setItem('sx_textscale_mobile','{Z}');sessionStorage.z=1}}}}catch(e){{}}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.set_default_timeout(7000)
    def S(t=900): g.wait_for_timeout(t); P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    va=lambda q,d=80:(g.evaluate("([s,d])=>{const e=document.querySelector(s);scrollTo({top:e.getBoundingClientRect().top+scrollY-d,behavior:'instant'})}",[q,d]),g.wait_for_timeout(500))
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(5000)
    va('[data-bloc="r:p_nouveautes"]'); S(2500)
    try:
        T('rangee-crayon-p_nouveautes').click(); S(1800); T('compo-genre-objets').click(); S(1500); T('compo-genre-cartes').click(); T('compo-dispo-c-face').click(); T('compo-etape-2').click()
        for i in range(1,5): T(f'compo-style-page-{i}').click(); S(1500)
        T('compo-etape-3').click(); S(900); T('tailles').click(); S(500); T('tailles').click()
        g.locator('.cpo-x').first.click(); T('compo-terminer').click()
        for k in ('journal','vision'):
            va(f'[data-bloc={k}]'); S(900); T('bloc-crayon-'+k).click(); S(1400)
            if k=='vision': T('compo-etape-1').click(); S(900)
            g.locator('.cpo-x').first.click(); T('compo-terminer').click()
        va('[data-bloc="r:g_films"]'); g.locator('[data-bloc="r:g_films"] .xp-c').first.click(); S(1800); T('tailles').click(); S(500); T('tailles').click(); T('po-style').click(); S(700)
        for k in ('cinema','image','affiche','objet','kanji','papier'): T('po-type-'+k).click(); S(800)
        T('po-mode-plein').click(); S(900)
    except Exception as e: print('ARRÊT',str(e)[:300]); S(100)
n=6 if tel else 5; w,h=P[0].size; M=Image.new('RGB',(n*(w+4),-(-len(P)//n)*(h+4)),'#0f0'); [M.paste(p,(i%n*(w+4),i//n*(h+4))) for i,p in enumerate(P)]; M=M if tel else M.resize((M.width//3,M.height//3)); M.save(OUT); M.crop((0,0,M.width,2*(h+4))).save(OUT.replace('.png','a.png')); M.crop((0,2*(h+4),M.width,M.height)).save(OUT.replace('.png','b.png'))
