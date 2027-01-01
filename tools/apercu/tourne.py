# tourne.py <sortie> : la fiche Objet et la fiche Vitrine, à l'arrivée, tournées au doigt, sur leur dos, en plein écran
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for (w,h,aa,th,ro) in ((386,790,'max','os-seance','r:g_livres'),(386,790,'normal','os-stx-creme','r:g_films'),(1440,900,'normal','os-tengoku','r:g_series')):
        t=w<500; g=b.new_context(viewport={'width':w,'height':h},has_touch=t,is_mobile=t).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.add_init_script(f"localStorage.setItem('sx_theme','{th}');localStorage.setItem('sx_textscale_mobile','{aa}')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3500)
        T=lambda s:g.locator(f'[data-testid="{s}"]').first; S=lambda:P.append(Image.open(io.BytesIO(g.screenshot())).resize((w*790//h,790)))
        g.locator(f'[data-bloc="{ro}"]').locator('.xp-c,.pr-o').first.click(); g.wait_for_timeout(1500)
        for k in ('objet','vitrine'):
            T('po-style').click(); g.wait_for_timeout(400); T('po-type-'+k).click(); g.wait_for_timeout(300); T('po-style').click(); g.wait_for_timeout(3600); S()
            R=lambda:g.evaluate("getComputedStyle(document.querySelector('.po-tour .xp-ob')).getPropertyValue('--ry')"); a=R(); g.wait_for_timeout(1800); print(k,'seul',a,R(),'texte',g.evaluate("Math.round(document.querySelector('.po-pans').getBoundingClientRect().height)"))
            q=T('po-tour').bounding_box(); z=w/g.evaluate("innerWidth"); X,Y=(q['x']+q['width']/2),(q['y']+q['height']/2)
            for d in (200,):
                g.mouse.move(X-60,Y); g.mouse.down(); [g.mouse.move(X-60+i*d/20,Y+i) for i in range(21)]; g.wait_for_timeout(150); g.mouse.up(); g.wait_for_timeout(200); print('doigt',R()); S()
            print('fiche ouverte',g.locator('.po').count())
        T('po-agrandir').click(); g.wait_for_timeout(1500); S()
w=sum(p.width+6 for p in P[:10]); M=Image.new('RGB',(w,796),'#0c6'); x=0
for p in P[:10]: M.paste(p,(x,0)); x+=p.width+6
M.save(sys.argv[1]); x=0; N=Image.new('RGB',(sum(p.width+6 for p in P[10:]),796),'#0c6')
for p in P[10:]: N.paste(p,(x,0)); x+=p.width+6
N.save(sys.argv[1].replace('.png','b.png'))
