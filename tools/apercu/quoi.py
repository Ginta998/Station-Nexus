# quoi.py <t|o> <aA> <thème> <sortie> : n'importe quelles œuvres dans n'importe quel présentoir, en cartes et en objets
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image
q,aa,th,out=sys.argv[1:5]; t=q=='t'; W,H=(386,790) if t else (1440,900); P=[]; R=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':W,'height':H},has_touch=t,is_mobile=t).new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.add_init_script(f"localStorage.setItem('sx_theme','{th}');localStorage.setItem('sx_textscale_mobile','{aa}')"); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(3500)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first; S=lambda:P.append(Image.open(io.BytesIO(g.screenshot())))
    T('modifier-btn').click(); g.wait_for_timeout(600); g.get_by_text('Composer la page').first.click(); g.wait_for_timeout(700); T('compo-ajouter-1').click(); g.wait_for_timeout(900); S()
    for s in ('g','w','d','reprendre'): T('compo-src-'+s).click(); g.wait_for_timeout(300)
    S(); T('compo-src-g').click(); T('compo-genre-objets').click(); g.evaluate("document.querySelector('.cpo-c').scrollTo(0,520)"); g.wait_for_timeout(900); S(); T('compo-src-tout').click(); T('compo-genre-cartes').click(); T('compo-met-c-numeros').click(); g.wait_for_timeout(1200)
    k=g.evaluate("document.querySelector('.cpo input').placeholder"); print('nom',k); id=g.locator('.xp-bl.cu').first.evaluate("e=>e.closest('[data-item],[data-bloc]').dataset.bloc"); S()
    for o in ('c','o'):
        T('compo-genre-'+('objets' if o=='o' else 'cartes')).click(); g.wait_for_timeout(200)
        for v in ('face','numeros','comptoir','vitrine','constellation','eventail','paysage','grand','liste')+(('tranche',) if o=='o' else ()):
            for s in (('tout','d') if v in('constellation','numeros') else (['w','g','reprendre','coeurs','d'][len(R)%5],)):
                T('compo-etape-0').click(); T('compo-src-'+s).click(); T('compo-etape-1').click(); d=T(f'compo-dispo-{o}-{v}')
                if d.is_disabled(): print('pas assez',o,v,s); continue
                d.click(); g.wait_for_timeout(1500); g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();scrollTo(0,scrollY+r.top-50)}",f'[data-bloc="{id}"]'); g.wait_for_timeout(900)
                n=g.evaluate("s=>{const e=document.querySelector(s);return [e.offsetHeight,e.querySelectorAll('.xp-c,.pr-o,.pr-n,.pr-li-o,.xp-cs button,.xp-gi,.xp-go').length]}",f'[data-bloc="{id}"]'); print(o,v,s,n,'' if n[1] else 'VIDE')
                g.evaluate("document.querySelector('.cpo').style.visibility='hidden'"); R.append(Image.open(io.BytesIO(g.screenshot()))); g.evaluate("document.querySelector('.cpo').style.visibility=''")
    A=P+R; c=9 if t else 5; w,h=A[0].size; M=Image.new('RGB',(c*(w+6),-(-len(A)//c)*(h+6)),'#0c6'); [M.paste(p,(i%c*(w+6),i//c*(h+6))) for i,p in enumerate(A)]; z=min(1,2900/M.width); M.resize((int(M.width*z),int(M.height*z))).save(out)
print('fini')
