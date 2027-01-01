import io; from playwright.sync_api import sync_playwright; from PIL import Image
# cadre.py : l'artefact dans un cadre, comme dans l'appli du téléphone ; aA à chaque taille
P=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},screen={'width':386,'height':860},has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:200])); g.goto('http://localhost:8771/cadre.html'); f=g.frames[1]; f.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(4500)
    for t in ('petit','grand','xl','max','ultra'):
        f.locator('[data-testid=text-size-btn]').first.click(); f.locator(f'[data-testid=text-size-{t}]').first.click(); g.wait_for_timeout(1800)
        print(t,f.evaluate("()=>[innerWidth,getComputedStyle(document.documentElement).zoom,document.documentElement.scrollWidth,Math.round(document.querySelector('.ct-title').getBoundingClientRect().width)]"))
        P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')); f.evaluate("scrollTo({top:900,behavior:'instant'})"); g.wait_for_timeout(1200); P.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')); f.evaluate("scrollTo({top:0,behavior:'instant'})"); g.wait_for_timeout(500)
w,h=P[0].size; M=Image.new('RGB',(5*(w+4),2*(h+4)),'#0f0'); [M.paste(p,(i//2*(w+4),i%2*(h+4))) for i,p in enumerate(P)]; M.save('/tmp/a.png')
