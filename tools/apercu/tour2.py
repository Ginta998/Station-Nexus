import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
# tour2.py <t|o> <aA> <theme> <sortie> : l'accueil, composer, les quatre onglets d'une rangée, la une, la fiche
A,Z,TH,OUT=sys.argv[1:5]; tel=A=='t'; W=(386,790) if tel else (1440,900); P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_textscale_mobile','{Z}');localStorage.setItem('sx_theme','{TH}')}}catch(e){{}}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.set_default_timeout(9000)
    def S(t=900): g.wait_for_timeout(t); P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    va=lambda q,d=70:(g.evaluate("([s,d])=>{const e=document.querySelector(s);scrollTo({top:e.getBoundingClientRect().top+scrollY-d,behavior:'instant'})}",[q,d]),g.wait_for_timeout(500))
    try:
        g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); S(5000)
        for q in ('[data-bloc="r:p_reprendre"]','[data-bloc="r:p_nouveautes"]','[data-bloc="r:g_films"]','[data-bloc=embarquement]','[data-bloc=soutien]'): va(q); S(2600)
        va('[data-bloc="r:g_films"]'); T('rangee-crayon-g_films').click(); S(1500)
        for i in (1,2,3): T(f'compo-etape-{i}').click(); S(1300)
        T('compo-sous-deux').click(); T('compo-prem-non').click(); g.evaluate("document.querySelector('.cpo-c').scrollTo(0,420)"); S(1000); T('compo-fond-rien').click(); g.locator('.cpo-x').first.click(); S(1300)
        T('compo-ajouter-5').click(); S(1800); T('compo-section-1').click(); S(1500); T('compo-met-p_reprendre-o-vitrine').click(); S(1700); g.locator('.cpo-x').first.click(); T('compo-terminer').click(); g.wait_for_timeout(500)
        g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(600); g.locator('[data-testid=une-regler]').first.click(); S(1600); T('compo-modele-cadre').click(); S(1400); g.locator('.cpo-x').first.click(); T('compo-terminer').click(); g.evaluate("__W.dispatchEvent||0"); 
        g.evaluate("window.dispatchEvent(new Event('nx-modifier'))"); g.wait_for_timeout(700); T('mdf-fiche').click(); S(1700)
        for k in ('image','sobre','objet','kanji'): 
            T('compo-ftype-'+k).click(); T('compo-voir-fiche').click(); S(1900); T('po-fermer').click(); g.wait_for_timeout(700); g.evaluate("window.dispatchEvent(new Event('nx-modifier'))"); g.wait_for_timeout(700); T('mdf-fiche').click(); g.wait_for_timeout(700)
    except Exception as e: print('ARRÊT',str(e)[:400]); S(100)
    print('largeur',g.evaluate("document.documentElement.scrollWidth-innerWidth"))
n=6 if tel else 4; w,h=P[0].size; M=Image.new('RGB',(n*(w+4),-(-len(P)//n)*(h+4)),'#0f0'); [M.paste(p,(i%n*(w+4),i//n*(h+4))) for i,p in enumerate(P)]; M=M if tel else M.resize((M.width//2,M.height//2)); M.save(OUT)
