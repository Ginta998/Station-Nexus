import sys,json; from playwright.sync_api import sync_playwright
# crible.py <t|o> <aA> <partie> <thèmes,> : toucher tous les réglages, et relever ce qui dépasse, se coupe, se chevauche ou casse
A,Z,PART,TH=sys.argv[1:5]; tel=A=='t'; W=(386,790) if tel else (1440,900); VU=set(); N=[0]
JS='''(zone)=>{const R=[],W=innerWidth,z=document.querySelector(zone);if(!z)return ['absent '+zone];
const sc=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)return true;if(p.matches('.mi-r,.mi-x,.mi-g,.mi-e,.mb,.cpo-fi,.cpo-d,.ax-cover,.nx-box,.xp-d,[inert],.xp-rf'))return true}return false};
const nom=e=>(e.dataset&&e.dataset.testid||e.className&&String(e.className).slice(0,34)||e.tagName)+' « '+(e.textContent||'').trim().slice(0,26)+' »';
z.querySelectorAll('h1,h2,h3,h4,b,p,small,button,span,em,i,input,a').forEach(e=>{const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05||!e.offsetWidth)return;const q=e.getBoundingClientRect();if(!q.width||sc(e))return;const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
if((txt||e.tagName==='BUTTON')&&(q.right>W+1.5||q.left<-1.5))R.push('hors écran '+nom(e)+' '+Math.round(q.left)+'→'+Math.round(q.right));
if(txt&&/hidden|clip/.test(s.overflow+s.overflowX)&&(e.scrollWidth>e.clientWidth+1&&s.display!=='inline'))R.push('coupé '+nom(e));
if(txt){const f=parseFloat(s.fontSize)*q.width/(e.offsetWidth||1);if(f<11.4&&!e.closest('[aria-hidden=true],svg'))R.push('petit '+f.toFixed(1)+' '+nom(e))}});
z.querySelectorAll('button').forEach(b=>{const q=b.getBoundingClientRect(),s=getComputedStyle(b);if(!q.width||s.visibility==='hidden'||sc(b))return;const x=q.left+q.width/2,y=q.top+q.height/2;if(x<0||x>W||y<70||y>innerHeight-4)return;const t=document.elementFromPoint(x,y);if(t&&!b.contains(t)&&!t.contains(b))R.push('caché '+nom(b)+' par '+nom(t))});return [...new Set(R)]}'''
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for th in TH.split(','):
        c=b.new_context(viewport={'width':W[0],'height':W[1]},has_touch=tel,is_mobile=tel); c.add_init_script(f"try{{localStorage.setItem('sx_theme','{th}');if(!sessionStorage.z){{localStorage.setItem('sx_textscale_mobile','{Z}');sessionStorage.z=1}}}}catch(e){{}}"); g=c.new_page(); g.set_default_timeout(5000)
        def dit(ou,m):
            k=(ou.split('/')[0],m[:60]); 
            if k not in VU: VU.add(k); print(f'[{th} {ou}] {m}')
        ou=['départ']; g.on('pageerror',lambda e:dit(ou[0],'JS '+str(e)[:220])); g.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and 'fetching the script' not in m.text and dit(ou[0],'CONSOLE '+m.text[:220]))
        g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(4500)
        def voir(o,z): ou[0]=o; [dit(o,m) for m in g.evaluate(JS,z)]
        T=lambda s:g.locator(f'[data-testid="{s}"]').first
        if 'p' in PART:
            H=g.evaluate('document.body.scrollHeight'); y=0
            while y<H: g.evaluate(f'scrollTo(0,{y})'); g.wait_for_timeout(350); voir('page','.sx-exp'); y+=600
        def tout(nomr):
            for et in range(4):
                if not g.locator(f'[data-testid=compo-etape-{et}]').count(): continue
                T(f'compo-etape-{et}').click(); g.wait_for_timeout(350); voir(nomr+f'/{et}','.cpo')
                pages=g.locator('[data-testid^=compo-style-page-]').count() or 1
                for p in range(pages):
                    if pages>1: T(f'compo-style-page-{p}').click(); g.wait_for_timeout(200); voir(nomr+f'/{et}.{p}','.cpo')
                    L=g.evaluate("[...document.querySelectorAll('.cpo-c .cpo-t,.cpo-c .cpo-s:not(.cpo-sn) button')].filter(e=>!e.disabled).map(e=>e.dataset.testid).filter(x=>x&&!/une-|banniere/.test(x))")
                    for t in L:
                        q=T(t)
                        if not q.count(): continue
                        ou[0]=nomr+'/'+t; N[0]+=1
                        try: q.click(); g.wait_for_timeout(90)
                        except Exception as e: dit(ou[0],'CLIC '+str(e).split('\n')[0][:90]); continue
                        if g.evaluate("t=>{const e=document.querySelector(`[data-testid='${t}']`);return e&&e.getAttribute('aria-pressed')}",t)=='false': dit(ou[0],'le choix ne tient pas '+t)
                        v=g.evaluate("k=>{const e=document.querySelector(`[data-item='${k}']`)?.nextElementSibling||document.querySelector(`[data-bloc='${k}']`);if(!e)return 'bloc absent';const q=e.getBoundingClientRect();return q.height<40?'bloc vide '+Math.round(q.height):document.documentElement.scrollWidth>innerWidth+1?'page élargie':''}",nomr)
                        if v: dit(ou[0],v+' '+t)
        try:
            if 'r' in PART:
                for r in ('p_reprendre','g_films'):
                    T('rangee-crayon-'+r).click(); g.wait_for_timeout(700); tout('r:'+r); g.locator('.cpo-x').first.click(); T('compo-terminer').click(); g.wait_for_timeout(300)
            if 'b' in PART:
                for k in ('univers','journal','vision','embarquement','soutien'):
                    T('bloc-crayon-'+k).click(); g.wait_for_timeout(600); tout(k); g.locator('.cpo-x').first.click(); T('compo-terminer').click(); g.wait_for_timeout(300)
                g.evaluate('scrollTo(0,0)'); g.locator('[data-testid=une-regler]').first.click(); g.wait_for_timeout(600); tout('une'); g.locator('.cpo-x').first.click(); T('compo-terminer').click()
                g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(300); T('home-banniere-edit').click(); g.wait_for_timeout(600); tout('entete'); g.locator('.cpo-x').first.click(); T('compo-terminer').click()
            if 'f' in PART:
                g.evaluate("document.querySelector('[data-bloc=\"r:p_reprendre\"]').scrollIntoView()"); g.locator('[data-bloc="r:p_reprendre"] [data-testid^=xp-]').first.click(); g.wait_for_timeout(1500); voir('fiche','.po-p')
                for m in ('page','plein'):
                    T('po-style').click(); T('po-mode-'+m).click()
                    for k in ('origine','cinema','affiche','image','sobre','objet','kanji','papier'):
                        T('po-type-'+k).click(); g.wait_for_timeout(300); voir(f'fiche/{m}-{k}','.po-sty'); 
                        g.locator('.po-sm .fin').click(); g.wait_for_timeout(350); voir(f'fiche/{m}-{k}','.po-p'); 
                        for o in ('fiche','mots','apropos'): T('po-'+o).click(); g.wait_for_timeout(250); voir(f'fiche/{m}-{k}-{o}','.po-p')
                        h=g.evaluate("(()=>{const c=document.querySelector('.po-pans').getBoundingClientRect();return Math.round(c.height)})()"); h<120 and dit(f'fiche/{m}-{k}',f'texte trop court {h}px')
                        T('po-style').click()
                    g.locator('.po-sm .fin').click()
        except Exception as e: dit(ou[0],'ARRÊT '+str(e)[:260])
        c.close()
print('fini',A,Z,PART,N[0],'réglages')
