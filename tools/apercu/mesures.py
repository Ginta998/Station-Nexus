# mesures.py <t|o> <sortie> : taille et espaces, au plus petit et au plus grand, dans chaque présentoir ; puis un thème changé à 12 Mbit/s
import sys,io,time; from playwright.sync_api import sync_playwright; from PIL import Image
q,out=sys.argv[1:3]; t=q=='t'; W,H=(386,790) if t else (1440,900); R=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':W,'height':H},has_touch=t,is_mobile=t).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.add_init_script("localStorage.sx_theme||localStorage.setItem('sx_theme','os-nord')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=60000); g.wait_for_timeout(3000)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first; T('rangee-crayon-g_series').click(); g.wait_for_timeout(600); M=[]
    def met(c,v): T('compo-mesure-'+c).evaluate("(e,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}))}",str(v)); g.wait_for_timeout(250)
    for v,o in (('face','c'),('numeros','c'),('comptoir','o'),('vitrine','o'),('constellation','c'),('eventail','c'),('paysage','c'),('grand','c'),('liste','c'),('tranche','o')):
        T('compo-genre-'+('objets' if o=='o' else 'cartes')).click(); T(f'compo-dispo-{o}-{v}').click()
        for tz,ec,hv in ((60,0,0),(150,250,60)):
            met('tz',tz); met('ec',ec); met('hv',hv); g.wait_for_timeout(1000); g.evaluate("(()=>{document.querySelector('.cpo').style.visibility='hidden';scrollTo(0,scrollY+document.querySelector('[data-bloc=\"r:g_series\"]').getBoundingClientRect().top-60)})()"); g.wait_for_timeout(600); R.append(Image.open(io.BytesIO(g.screenshot()))); g.evaluate("document.querySelector('.cpo').style.visibility=''"); M.append(g.evaluate("[document.querySelector('[data-bloc=\"r:g_series\"]').offsetHeight,document.documentElement.scrollWidth-innerWidth]"))
        print(v,M[-2:])
    T('compo-mesure-tz').scroll_into_view_if_needed(); g.wait_for_timeout(500); R.append(Image.open(io.BytesIO(g.screenshot()))); T('compo-mesure-origine').click(); g.wait_for_timeout(300); print('remis',T('compo-mesure-origine').count())
    c=10 if t else 5; w,h=R[0].size; X=Image.new('RGB',(c*(w+6),-(-len(R)//c)*(h+6)),'#0c6'); [X.paste(p,(i%c*(w+6),i//c*(h+6))) for i,p in enumerate(R)]; z=min(1,2900/X.width); X.resize((int(X.width*z),int(X.height*z))).save(out)
print('fini')
