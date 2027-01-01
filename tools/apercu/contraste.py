# contraste.py <t|o> <part 0..n> <n> : sur chaque thème, chaque texte de l'accueil se détache-t-il de ce qu'il y a derrière ?
import sys,io,re; from playwright.sync_api import sync_playwright; from PIL import Image
q,a,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); t=q=='t'
src=open('/home/claude/essai/coupe.py').read()
TH=sorted(set(re.findall(r'"((?:os|m|k)-[a-z-]+)"\s*:',open('/home/claude/station-nexus/frontend/src/lib/blocs.js').read())))[a::n]; TH=sys.argv[4].split(',') if len(sys.argv)>4 else TH
L=lambda c:sum(w*((v/255/12.92) if v/255<=.03928 else ((v/255+.055)/1.055)**2.4) for w,v in zip((.2126,.7152,.0722),c))
J="""()=>[...document.querySelectorAll('.nb :is(h2,h3,p,.s-cta,.vz-cta,.txb-b,.slead,small,.btc b,.jr-card b)')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return e.textContent.trim()&&r.width>20&&r.height>8&&r.left>=0&&r.right<=innerWidth&&s.visibility!='hidden'&&+s.opacity>.1&&!e.closest('.crt,.cpn,[aria-hidden=true]')}).map(e=>{const r=e.getBoundingClientRect(),x=document.createElement('canvas').getContext('2d');x.fillStyle=getComputedStyle(e).color;x.fillRect(0,0,1,1);return {b:e.closest('.nb').dataset.bloc,t:e.textContent.trim().slice(0,24),x:r.x,y:r.y+scrollY,w:r.width,h:r.height,c:[...x.getImageData(0,0,1,1).data].slice(0,3)}})"""
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for th in TH:
        c=b.new_context(viewport={'width':386,'height':790} if t else {'width':1440,'height':900},has_touch=t,is_mobile=t,reduced_motion='reduce'); g=c.new_page(); g.add_init_script(f"sessionStorage.setItem('sx_spectator','1');localStorage.setItem('sx_theme','{th}');localStorage.setItem('sx_textscale_mobile','max')")
        try:
            g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('.hero',timeout=40000); g.wait_for_timeout(2500)
            H=g.evaluate("document.documentElement.scrollHeight"); vh=g.evaluate("innerHeight"); z=(386 if t else 1440)/g.evaluate("innerWidth"); y=0; vus=set(); mal=[]
            while y<H:
                g.evaluate(f"scrollTo(0,{y})"); g.wait_for_timeout(450); im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); Y=g.evaluate("scrollY")
                for e in g.evaluate(J):
                    k=(e['b'],e['t']); top=e['y']-Y
                    if k in vus or top<80 or top+e['h']>vh-60: continue
                    vus.add(k); B=im.crop([int(v*z) for v in (e['x'],top,e['x']+e['w'],top+e['h'])])
                    if not B.width or not B.height: continue
                    P=sorted(L(p) for p in B.resize((min(160,B.width),min(80,B.height)),0).getdata()); m=L(e['c']); f=P[len(P)//2]; r=(max(m,f)+.05)/(min(m,f)+.05)
                    if r<2.6: mal.append(f"{e['b']} « {e['t']} » {r:.1f}")
                y+=vh-200
            print(th,mal or 'ok',flush=True)
        except Exception as x: print(th,'ARRÊT',str(x)[:80],flush=True)
        c.close()
print('fini')
