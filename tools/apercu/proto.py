# proto.py <sortie> <aA> [t|o] : l'interrupteur Normal / 90 et les écrans dans les deux modes
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
P=[]; tel=(sys.argv[3:] or ['t'])[0]=='t'; W,HH=(386,790) if tel else (1440,810)
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':W,'height':HH},has_touch=tel,is_mobile=tel).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.add_init_script("localStorage.sx_theme||localStorage.setItem('sx_theme','os-terres');localStorage.setItem('sx_textscale_mobile','%s')"%sys.argv[2]); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('#sw90',timeout=60000); g.wait_for_timeout(5000)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first; S=lambda:P.append(Image.open(io.BytesIO(g.screenshot())))
    et=lambda:g.evaluate("[[...document.querySelectorAll('[data-bloc]')].map(e=>e.dataset.bloc).join(' '),[...document.documentElement.attributes].filter(a=>/ombre|trame|cadence|carton|ecrans/.test(a.name)).length,document.documentElement.scrollWidth-innerWidth]")
    V=lambda s:(g.evaluate("s=>{const e=document.querySelector(s);e&&scrollTo(0,scrollY+e.getBoundingClientRect().top-70)}",s),g.wait_for_timeout(1000),S())
    n0=et(); print('normal',n0); S(); T('proto-90').click(); g.wait_for_timeout(1800); print('90',et()); S(); T('proto-regler').click(); g.wait_for_timeout(300); S(); g.evaluate("document.querySelector('#sw90').classList.remove('ou')")
    R=g.evaluate("[...document.querySelectorAll('.xp[data-sc]')].map(e=>e.closest('[data-bloc]').dataset.bloc)"); print(R)
    for r in R[:3]: V(f'[data-bloc="{r}"]')
    V('[data-bloc=generique]'); g.wait_for_timeout(7000); S()
    T('proto-normal').click(); g.wait_for_timeout(1500); n1=et(); print('retour identique',n0==n1); T('proto-90').click(); g.wait_for_timeout(900)
    for u in ['menu','/oeuvre/a19096de-7bf8-4710-8ac6-93c586863754','/journal','/a-propos','/soutien','/planning','/collection','/messages']:
        if u=='menu':
            g.evaluate('scrollTo(0,0)'); m=T('mobile-menu-btn')
            if m.is_visible(): m.click(); g.wait_for_timeout(1100); S(); T('mobile-menu-close').click(); g.wait_for_timeout(500)
            continue
        g.evaluate("u=>window.__L.assign(u)",u); g.wait_for_timeout(2600); S()
    c=8 if tel else 4; k=1 if tel else .5; w,h=int(W*k),int(HH*k); M=Image.new('RGB',(c*(w+6),-(-len(P)//c)*(h+6)),'#0c6'); [M.paste(p.resize((w,h)),(i%c*(w+6),i//c*(h+6))) for i,p in enumerate(P)]; M.save(sys.argv[1])
