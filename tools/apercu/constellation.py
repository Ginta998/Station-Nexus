import io; from playwright.sync_api import sync_playwright; from PIL import Image
P=[]
J="""s=>{const R=[...document.querySelectorAll(s+' .xp-cs button')].map(e=>{const a=[...e.querySelectorAll('i,b,small,.pr-af,.xp-ob')].filter(x=>!x.closest('.xp-ob')||x.matches('.xp-ob')).map(x=>x.getBoundingClientRect()).filter(r=>r.width);return [Math.min(...a.map(r=>r.left)),Math.min(...a.map(r=>r.top)),Math.max(...a.map(r=>r.right)),Math.max(...a.map(r=>r.bottom))]}),T=[];R.forEach((a,i)=>R.forEach((b,j)=>{if(j>i&&a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3])T.push([i,j])}));return [R.length,'se touchent',T,'hors',R.filter(r=>r[0]<0||r[2]>innerWidth).length]}"""
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,aa in ((386,'max'),(386,'petit'),(1440,'normal')):
        t=w<500; g=b.new_context(viewport={'width':w,'height':900},has_touch=t,is_mobile=t).new_page(); g.add_init_script(f"localStorage.setItem('sx_theme','os-orbite');localStorage.setItem('sx_textscale_mobile','{aa}')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3000)
        T=lambda s:g.locator(f'[data-testid="{s}"]').first; T('rangee-crayon-g_films').click(); g.wait_for_timeout(700)
        for src,o in (('tout','cartes'),('w','cartes'),('w','objets'),('d','cartes')):
            T('compo-etape-0').click(); T('compo-src-'+src).click()
            if src=='w':
                e=g.locator('[data-testid^=compo-oeuvre-][aria-pressed=false]')
                while e.count(): e.first.click(); g.wait_for_timeout(60)
            T('compo-etape-1').click(); T('compo-genre-'+o).click(); T(f'compo-dispo-{o[0]}-constellation').click(); g.wait_for_timeout(1600)
            if src=='tout': g.locator('[data-bloc="r:g_films"] .xp-cs button').nth(2).evaluate("e=>e.click()"); g.wait_for_timeout(1200)
            print(w,aa,src,o,g.evaluate(J,'[data-bloc="r:g_films"]')); g.evaluate("(()=>{document.querySelector('.cpo').style.visibility='hidden';const r=document.querySelector('[data-bloc=\"r:g_films\"]').getBoundingClientRect();scrollTo(0,scrollY+r.top-90)})()"); g.wait_for_timeout(900); P.append(Image.open(io.BytesIO(g.screenshot()))); g.evaluate("document.querySelector('.cpo').style.visibility=''")
M=Image.new('RGB',(sum(p.width+6 for p in P[:8]),900),'#0c6'); x=0
for p in P[:8]: M.paste(p,(x,0)); x+=p.width+6
M.save('/tmp/co.png'); M=Image.new('RGB',(4*1446,900)); [M.paste(p,(i*1446,0)) for i,p in enumerate(P[8:])]; M.resize((2892,450)).save('/tmp/co2.png')
