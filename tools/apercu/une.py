import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
# une.py <t|o> <theme,theme> <aA> <sortie> : la une, chaque œuvre, dans chaque thème
A,TH,Z,OUT=sys.argv[1:5]; tel=A=='t'; W=(386,790) if tel else (1440,900); P=[]; TH=TH.split(',')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for th in TH:
        c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_theme','{th}');localStorage.setItem('sx_textscale_mobile','{Z}')}}catch(e){{}}"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(4500)
        for i in range(4):
            g.evaluate("i=>{const q=[...document.querySelectorAll('.une-pts button,.hdots i')][i];q&&q.click()}",i); g.wait_for_timeout(1700); P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        c.close()
w,h=P[0].size; S=Image.new('RGB',(4*(w+4),len(TH)*(h+4)),'#0f0'); [S.paste(p,(i%4*(w+4),i//4*(h+4))) for i,p in enumerate(P)]; S=S if tel else S.resize((S.width//2,S.height//2)); S.save(OUT)
