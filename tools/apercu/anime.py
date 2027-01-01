# anime.py <sortie> : tout le côté anime, au téléphone
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.add_init_script("localStorage.sx_theme||localStorage.setItem('sx_theme','os-terres')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=60000); g.wait_for_timeout(3500)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first; S=lambda:P.append(Image.open(io.BytesIO(g.screenshot())))
    print('générique caché au départ',g.locator('[data-testid=generique]').count())
    T('une-regler').click(); g.wait_for_timeout(700); T('compo-modele-deborde').click(); g.wait_for_timeout(900); S(); g.locator('.cpo-x').first.click(); g.evaluate('scrollTo(0,120)'); g.wait_for_timeout(900); S()
    T('compo-ajouter-2').click(); g.wait_for_timeout(500); T('compo-section-3').click(); T('compo-met-texte-deborde').click(); g.wait_for_timeout(500); T('ecrire-titre').fill('Bienvenue'); T('ecrire-texte').fill('Ici, tu trouves mes films, mes séries et mes livres.'); T('ecrire-image').click(); g.wait_for_timeout(1500); T('choisir-station').click(); g.wait_for_timeout(2500); g.locator('[data-testid=choisir-une]').nth(1).click(); g.wait_for_timeout(900); T('choisir-prendre').click(); g.wait_for_timeout(3000); g.locator('.cpo-x').first.click()
    V=lambda s:(g.evaluate("s=>scrollTo(0,scrollY+document.querySelector(s).getBoundingClientRect().top-70)",s),g.wait_for_timeout(1100),S())
    V('[data-bloc^="t:"]'); T('compo-ajouter-3').click(); g.wait_for_timeout(500); T('compo-section-2').click(); g.wait_for_timeout(600); T('compo-met-generique-defile').click(); g.wait_for_timeout(600); g.locator('.cpo-x').first.click(); V('[data-bloc=generique]'); g.wait_for_timeout(9000); S()
    T('compo-regler-r:g_series').click(); g.wait_for_timeout(500)
    for o in ('cartes','objets'):
        T('compo-etape-1').click(); T('compo-genre-'+o).click(); T('compo-etape-2').click()
        for s in ('nuit95','chapitre','ete'):
            T('compo-style-'+s).click(); g.evaluate("document.querySelector('.cpo').style.visibility='hidden'"); V('[data-bloc="r:g_series"]'); g.evaluate("document.querySelector('.cpo').style.visibility=''")
    g.locator('.cpo-x').first.click(); T('compo-terminer').click(); g.wait_for_timeout(600)
    T('proto-90').click(); g.wait_for_timeout(1500); S()
    c=7; M=Image.new('RGB',(c*392,-(-len(P)//c)*796),'#0c6'); [M.paste(p,(i%c*392,i//c*796)) for i,p in enumerate(P)]; M.save(sys.argv[1])
