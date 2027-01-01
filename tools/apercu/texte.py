# texte.py <t|o> <aA> <thème> <sortie> : le bloc Texte et image dans ses six modèles, le soutien dans les sept siens
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
q,aa,th,out=sys.argv[1:5]; t=q=='t'; W,H=(386,790) if t else (1440,900)
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':W,'height':H},has_touch=t,is_mobile=t).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300]))
    g.add_init_script(f"localStorage.setItem('sx_theme','{th}');localStorage.setItem('sx_textscale_mobile','{aa}')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3500)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    T('modifier-btn').click(); g.wait_for_timeout(600); g.get_by_text('Composer la page').first.click(); g.wait_for_timeout(700)
    T('compo-ajouter-1').click(); g.wait_for_timeout(500); T('compo-section-3').click(); g.wait_for_timeout(900); P=[Image.open(io.BytesIO(g.screenshot()))]
    T('compo-met-texte-cote').click(); g.wait_for_timeout(800); k=g.locator('[data-bloc^="t:"]').first.get_attribute('data-bloc')
    T('ecrire-titre').fill('Bienvenue chez moi'); T('ecrire-texte').fill("Ici, tu trouves mes films, mes séries et mes livres.\n\nPrends ton temps, regarde ce qui t'appelle, et reviens quand tu veux.")
    T('ecrire-lien-journal').click(); T('ecrire-image').click(); g.wait_for_timeout(2500); P.append(Image.open(io.BytesIO(g.screenshot())))
    T('choisir-station').click(); g.wait_for_timeout(2500); P.append(Image.open(io.BytesIO(g.screenshot()))); g.locator('[data-testid=choisir-une]').nth(2).click(); g.wait_for_timeout(1500)
    T('choisir-prendre').click(); g.wait_for_timeout(5000)
    print('image',g.locator('.txb-i img').count(), g.locator('.chx').count()); P.append(Image.open(io.BytesIO(g.screenshot())))
    R=[]
    def vue(sel):
        g.evaluate("s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();scrollTo(0,scrollY+r.top-60)}",sel); g.wait_for_timeout(700); h=g.locator(sel).first.bounding_box()
        print(sel,{k:round(v) for k,v in h.items()},g.evaluate("s=>{const e=document.querySelector(s),b=[];e.querySelectorAll('h2,p,button,.s-cta,img').forEach(x=>{const r=x.getBoundingClientRect();if(r.width&&!x.closest('.stc-c,.cpn')&&(r.left<-1||r.right>innerWidth+1))b.push(x.className+x.tagName)});return b}",sel)); g.evaluate("document.querySelector('.cpo').style.visibility='hidden'"); R.append(Image.open(io.BytesIO(g.screenshot()))); g.evaluate("document.querySelector('.cpo').style.visibility=''")
    for v in ('cote','droite','dessus','fond','mot','papier'):
        T('compo-etape-0').click(); T('compo-modele-'+v).click(); g.wait_for_timeout(900); vue(f'[data-bloc="{k}"]')
    g.locator('.cpo-x').first.click(); T('compo-regler-soutien').click(); g.wait_for_timeout(700); P.append(Image.open(io.BytesIO(g.screenshot())))
    for v in ('cartes','main','seule','coupon','appel','lettre','bandeau'):
        T('compo-modele-'+v).click(); g.wait_for_timeout(900); vue('[data-bloc="soutien"]')
    T('compo-etape-1').click(); g.wait_for_timeout(400); T('ecrire-titre').fill('Aide-moi à continuer'); g.wait_for_timeout(300); print('titre',g.locator('.sx-soutien h2').first.inner_text()); P.append(Image.open(io.BytesIO(g.screenshot()))); T('ecrire-origine').click(); print('origine',g.locator('.sx-soutien h2').first.inner_text())
    g.locator('.cpo-x').first.click(); g.wait_for_timeout(300); T('compo-terminer').click(); g.wait_for_timeout(1500); g.reload(); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3000); print('gardé',g.locator('.txb h2').all_inner_texts())
    c=7 if t else 4; A=R+P; w,h=A[0].size; M=Image.new('RGB',(c*(w+6),-(-len(A)//c)*(h+6)),'#0c6'); [M.paste(p,(i%c*(w+6),i//c*(h+6))) for i,p in enumerate(A)]; z=min(1,2700/M.width); M.resize((int(M.width*z),int(M.height*z))).save(out)
