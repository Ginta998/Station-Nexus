import sys,io,json; from playwright.sync_api import sync_playwright; from PIL import Image
# formes.py <x|v> <t|o> <thème> <aA> <sortie> : la une dans ses formes, deux œuvres chacune (v : la vraie Station d'avant) ; puis ses images et son nom dans le panneau
V,A,TH,Z,OUT=sys.argv[1:6]; tel=A=='t'; W=(386,790) if tel else (1440,900); P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for f in ('plein','ecran','cadre','eventail') if V=='x' else ('ecran','cadre','eventail'):
        c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); g=c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:print('JS',str(e)[:300]))
        st=json.dumps({'settings':{'une':{'forme':f,'defaut':60,'slides':{}},'demarrage':{'une_forme':f}}})
        c.add_init_script(f"try{{localStorage.setItem('sx_textscale_mobile','{Z}');localStorage.setItem('sx_theme','{TH}');if(!localStorage.nx_apercu_v2)localStorage.setItem('nx_apercu_v2',{json.dumps(st)})}}catch(e){{}}")
        S=lambda t=900:(g.wait_for_timeout(t),P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')))
        g.goto(f'http://localhost:8771/_f/{V}/index.html'); g.wait_for_selector('.hero',timeout=40000); S(5000)
        g.evaluate("()=>{const q=[...document.querySelectorAll('.une-pts button,.evt-d button,.hdots i')].filter(e=>e.offsetParent)[1];q&&q.click()}"); S(1800)
        if V=='x':
            g.evaluate("scrollTo(0,240)"); S(700) if f=='plein' else 0
            if f=='ecran':
                g.locator('[data-testid=une-regler]').first.click(); S(1500); g.locator('[data-testid=compo-etape-1]').click(); S(1200); g.locator('[data-testid^=une-ouvre]').nth(1).click(); S(1200); g.locator('[data-testid=une-retour]').click(); g.locator('.cpo-x').first.click(); g.locator('[data-testid=compo-terminer]').click(); g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(400); g.locator('[data-testid=home-banniere-edit]').click(); S(1500)
        c.close()
n=5; w,h=P[0].size; M=Image.new('RGB',(n*(w+4),-(-len(P)//n)*(h+4)),'#0f0'); [M.paste(p,(i%n*(w+4),i//n*(h+4))) for i,p in enumerate(P)]; M=M if tel else M.resize((M.width//3,M.height//3)); M.save(OUT)
