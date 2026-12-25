import json,time,urllib.request,sys
from playwright.sync_api import sync_playwright
L0="http://localhost:8790"; U="http://station.test:8790"; J=json.load(urllib.request.urlopen(L0+"/_jetons")); ARGS=["--autoplay-policy=no-user-gesture-required","--host-resolver-rules=MAP station.test 127.0.0.1","--unsafely-treat-insecure-origin-as-secure="+U,"--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]; ERR=[]
def api(qui,st,m,p,b=None,h=None):
    r=urllib.request.Request(L0+(f"/api/~{st}" if st else "/api")+p,method=m,data=json.dumps(b).encode() if b is not None else None,headers={"Content-Type":"application/json",**({"Authorization":"Bearer "+J[qui]} if qui else {}),**(h or {})})
    try: return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e: return {"_":e.code,"d":e.read().decode()[:200]}
INIT="try{localStorage.setItem('sx_tour_done','1');sessionStorage.setItem('sx_entered','1');localStorage.setItem('sx_intro_off','1');localStorage.setItem('nx-os-astuces','1');localStorage.setItem('nx-os-calme-q','vivant');sessionStorage.setItem('nx-eq-hello','1');localStorage.getItem('nx-bulle-mode')||localStorage.setItem('nx-bulle-mode','messages');localStorage.setItem('sx_eq_auto','off');%s}catch(e){};document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='[data-testid=alerte-rouge]{display:none!important}';document.head.append(s)})"
def page(b,nom,qui=None,tel=False,W=None):
    w,h=W or ((390,844) if tel else (1440,900))
    c=b.new_context(viewport={'width':w,'height':h},has_touch=tel,is_mobile=tel,permissions=[]); c.grant_permissions(['clipboard-read','clipboard-write'],origin=U)
    c.add_init_script(INIT%(f"localStorage.setItem('sx_token','{J[qui]}');" if qui else "")); g=c.new_page(); g.set_default_timeout(20000)
    g.on('pageerror',lambda e:(ERR.append((nom,'JS',str(e)[:260])),print('  !! JS',nom,str(e)[:260])))
    g.on('console',lambda m:(ERR.append((nom,'console',m.text[:220])),print('  !! console',nom,m.text[:220])) if m.type=='error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text and 'CORS' not in m.text and 'Blocked script' not in m.text else None)
    g.on('response',lambda r:(ERR.append((nom,r.status,r.url)),print('  !! http',nom,r.status,r.request.method,r.url[len(U):][:110])) if r.status>=400 and U in r.url and r.status not in (423,) and 'marque/police' not in r.url else None)
    g.route('**/*',lambda r:r.continue_() if r.request.url.startswith((U,'data:','blob:')) else r.abort()); g.nom=nom; brut=g.goto
    def va(url,**k):
        r=brut(url,**k)
        if '/voyage/v/' in url and g.hall:
            try: g.wait_for_selector('[data-testid=hall-atelier],[data-testid=vv-papier],[data-testid=vv-fini]',timeout=40000)
            except Exception: return r
            if g.locator('[data-testid=hall-atelier]').count(): T(g,'hall-atelier')
        return r
    g.hall=True; g.goto=va; return g
def T(g,i):
    if i.startswith('vt-rapide-') or i.startswith('vg-aller-'): _voy(g,i.replace('vg-aller-','vt-rapide-')[10:]); g.wait_for_selector('[data-testid=chez-porte]',timeout=60000); _T(g,'chez-porte'); return
    _T(g,i)
    if i=='vv-entrer' and g.hall: g.wait_for_selector('[data-testid=hall-atelier]'); _T(g,'hall-atelier')
def _voy(g,s):  # partir : la porte d'un proche (ou le tableau des départs), le guichet, l'embarquement
    g.wait_for_selector(f"[data-testid='vg-visa-{s}'],[data-testid='vt-dep-{s}']",timeout=60000); g.evaluate("s=>(document.querySelector(`[data-testid='vg-visa-${s}']`)||document.querySelector(`[data-testid='vt-dep-${s}']`)).click()",s); _T(g,'vt-embarquer')
def _T(g,i):
    if i=='geste-visa': _T(g,'nxos-dock-geste-voyage'); return _T(g,'vo-inviter')
    if i=='geste-porte': _T(g,'nxos-dock-geste-voyage'); _T(g,'vo-visiteurs'); return _T(g,'vt-ma-porte')
    if i=='gn-contacter': g.evaluate("()=>dispatchEvent(new Event('nx-contacter'))"); g.wait_for_timeout(400); return
    if i=='li-texte': g.wait_for_selector('[data-testid=livrer]'); return
    if i=='cp-bouton' and not g.locator('[data-testid=cp-bouton]').count():  # la bulle : par le visage du dock (ou du bas), puis la personne, puis en grand
        if not g.locator('[data-testid=bulle-chat]').count():
            g.evaluate("()=>(document.querySelector('[data-testid=nxos-dock-rei]')||document.querySelector('[data-testid=eqh-btn]')).click()"); g.wait_for_timeout(700)
            if not g.locator('[data-testid=bulle-chat]').count(): g.wait_for_selector('[data-testid=bm-messages]'); g.evaluate("()=>document.querySelector('[data-testid=bm-messages]').click()"); g.wait_for_timeout(500)
        if g.locator('[data-testid=bl-grand]').count(): g.evaluate("()=>document.querySelector('[data-testid=bl-grand]').click()"); g.wait_for_selector('[data-testid=liaison]')
        return
    if i=='cp-bouton': g.evaluate("()=>document.querySelector('[data-testid=cp-bouton]').click()"); g.wait_for_timeout(500); g.locator('[data-testid=bl-grand]').count() and g.evaluate("()=>document.querySelector('[data-testid=bl-grand]').click()"); return
    if i.startswith('vt-og-') and g.locator('[data-testid=vt-accueil]').count(): g.evaluate("()=>document.querySelector('[data-testid=vt-accueil]').click()"); g.wait_for_timeout(200)
    g.wait_for_selector(f"[data-testid='{i}']",state='attached'); g.evaluate("i=>document.querySelector(`[data-testid='${i}']`).click()",i)
def shot(g,n): g.screenshot(path=f'/tmp/v_{n}.png')
def ok(n,c): print(('OK  ' if c else 'FAIL'),n); 
def os_(g,st): g.goto(f"{U}/{st}/atelier"); g.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); g.wait_for_timeout(8000)
