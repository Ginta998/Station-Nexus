import sys; from playwright.sync_api import sync_playwright
# gestes2.py : les gestes de bout en bout (garder, annuler, recharger, remettre, partout, nom, vision, images de la une), puis l'œil d'un visiteur
ok=lambda n,v,x='':print('ok ' if v else 'NON',n,'' if v else x)
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); c.add_init_script("try{if(!sessionStorage.z){localStorage.setItem('sx_textscale_mobile','max');localStorage.setItem('sx_theme','os-tengoku');sessionStorage.z=1}}catch(e){}"); g=c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:print('JS',str(e)[:300]))
    T=lambda s:g.locator(f'[data-testid="{s}"]').first; w=g.wait_for_timeout
    def va(): g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); w(4500)
    doc=lambda:g.evaluate("JSON.parse(localStorage.nx_apercu_v2||'{}').themes?.accueil||null"); page=lambda:g.evaluate("[...document.querySelectorAll('.sx-exp [data-bloc]')].map(e=>e.dataset.bloc)")
    att=lambda k:g.evaluate("k=>{const e=document.querySelector(`[data-bloc='${k}'] .xp`);return e&&{...e.dataset}}",k)
    def essai(n,f):
        try: f()
        except Exception as e: print('NON',n,str(e)[:260])
    va(); p0=page()
    def un():
        T('rangee-crayon-g_films').click(); w(600); T('compo-genre-objets').click(); w(300); T('compo-dispo-o-vitrine').click(); w(400); T('compo-annuler').click() if T('compo-annuler').is_visible() else (g.locator('.cpo-x').first.click(),w(200),T('compo-annuler').click()); w(600)
        ok('annuler rend la rangée d\'avant',not g.locator('[data-bloc="r:g_films"] [data-pr=vitrine]').count())
    essai('annuler',un)
    def deux():
        T('rangee-crayon-g_films').click(); w(600); T('compo-genre-objets').click(); w(300); T('compo-dispo-o-vitrine').click(); w(300); T('compo-etape-3').click(); T('compo-sous-deux').click(); T('compo-fond-rien').click(); g.locator('.cpo-x').first.click(); T('compo-terminer').click(); w(1200); va()
        ok('gardé après rechargement',g.locator('[data-bloc="r:g_films"] [data-pr=vitrine]').count()==1); ok('sans fond gardé',g.evaluate("document.querySelector('[data-bloc=\"r:g_films\"]').classList.contains('nb-nu')")); ok('titres dessous',g.locator('[data-bloc="r:g_films"] .et-so b').count()>0)
    essai('garder',deux)
    def trois():
        T('rangee-crayon-g_series').click(); w(600); T('compo-etape-2').click(); T('compo-style-musee').click(); w(300); ok('style posé',att('r:g_series').get('sc')=='musee',att('r:g_series')); a=att('r:g_livres')['ds']; T('compo-style-partout').click(); w(400); ok('style partout',att('r:g_livres').get('sc')=='musee',(a,att('r:g_livres')))
        T('compo-style-theme').click(); w(300); ok('comme le thème, pour celle-ci',att('r:g_series').get('sc')!='musee',att('r:g_series')); T('compo-etape-3').click(); T('compo-air-large').click(); T('compo-bloc-partout').click(); w(300); g.locator('.cpo-x').first.click(); n=page(); T('compo-oter-journal').click(); w(400); ok('retirer','journal' not in page()); g.locator('button:has-text("Remettre")').first.click(); w(500); ok('remettre',page()==n,page()); i=n.index('vision'); T('compo-bloc-vision').locator('button').first.click(); w(500); ok('monter',page().index('vision')==i-1,page()); T('compo-terminer').click()
    essai('partout',trois)
    def quatre():
        g.evaluate('scrollTo(0,0)'); w(300); T('home-banniere-edit').click(); w(800); T('home-banniere-titre').fill('Essai Nexus'); w(200); ok('le nom se voit en direct','ESSAI' in g.locator('.ct-title').inner_text().upper()); T('home-banniere-save').click(); w(900); ok('le nom est gardé','ESSAI' in g.locator('.ct-title').inner_text().upper(),g.locator('.ct-title').inner_text()); g.locator('.cpo-x').first.click(); T('compo-terminer').click()
        T('bloc-crayon-vision').click(); w(700); T('compo-etape-1').click(); w(300); T('home-vision-title-input').fill('Mon rêve'); w(200); T('home-vision-save').click(); w(900); ok('la vision est gardée',g.locator('[data-testid=home-vision-title]').inner_text()=='Mon rêve',g.locator('[data-testid=home-vision-title]').inner_text()); g.locator('.cpo-x').first.click(); T('compo-terminer').click()
    essai('textes',quatre)
    def cinq():
        g.evaluate('scrollTo(0,0)'); w(300); T('une-regler').click(); w(800); T('compo-etape-1').click(); w(500); T('une-ajouter').click(); w(400); g.locator('[data-testid^=une-prend-][aria-pressed=false]').first.click(); T('une-ajout-ok').click(); w(400); ok('cinq à la une',g.locator('[data-testid^=une-it-]').count()==5,g.locator('[data-testid^=une-it-]').count()); g.locator('[data-testid^=une-ouvre-]').last.click(); w(400); T('une-retirer').click(); w(400); ok('retirée',g.locator('[data-testid^=une-it-]').count()==4); g.locator('[data-testid^=une-ouvre-]').first.click(); w(300); T('une-composer').click(); w(2500); ok('l\'atelier d\'affiche s\'ouvre par-dessus',g.evaluate("(()=>{const e=document.elementFromPoint(190,300);return !e.closest('.cpo')&&!e.closest('.sx-exp')})()"),g.evaluate("document.elementFromPoint(190,300).className")); g.keyboard.press('Escape'); w(700); ok('Échap ne ferme que l\'atelier',g.locator('.cpo').count()==1)
        for _ in range(3):
            if g.locator('.cpo-x').count(): g.keyboard.press('Escape'); w(500)
        ok('Échap ferme le panneau',g.locator('.cpo').count()==0); T('compo-terminer').click() if g.locator('[data-testid=compo-terminer]').count() else None
    essai('la une',cinq)
    def six():
        g.evaluate("window.dispatchEvent(new Event('nx-modifier'))"); w(700); n=g.evaluate("[...document.querySelectorAll('[data-testid^=mdf-]')].map(e=>e.dataset.testid)"); 
        for t in n:
            if t in('mdf-composer',): continue
            if not g.locator('[data-testid=modifier]').count(): g.evaluate("window.dispatchEvent(new Event('nx-modifier'))"); w(700)
            T(t).click(); w(1500); ou=g.evaluate("['.cpo','.ts-panel','.ts-wrap','[data-testid=theme-studio-close]','.rgs','[role=dialog]','.of'].filter(s=>document.querySelector(s))"); ok(t+' ouvre '+str(ou),bool(ou)); 
            va() if t in('mdf-theme','mdf-sortie','mdf-brouillons') else [g.locator('.cpo-x').first.click() if g.locator('.cpo-x').count() else None,w(200),T('compo-terminer').click() if g.locator('[data-testid=compo-terminer]').count() else None,w(300)]
    essai('modifier',six)
print('fini')
