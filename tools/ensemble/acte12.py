# L'ouverture de l'Atelier sur un réseau lent, « Toutes les applis », Voyage dans le dock, widgets Discussion / Chez les autres
from base import *
import re
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for tel in (True,False):
        n='tel' if tel else 'pc'; g=page(b,'brichel-'+n,'brichel',tel); vus=[]
        g.on('response',lambda r:vus.append((r.url.split('/')[-1][:50],int(r.headers.get('content-length') or 0),r.headers.get('content-encoding'))) if '/static/js' in r.url or '/static/css' in r.url else None)
        g.unroute('**/*')
        def lent(r):
            u=r.request.url
            if not u.startswith((U,'data:','blob:')): return r.abort()
            if 'embleme' in u or 'icon-' in u or 'favicon' in u: return r.abort()
            if re.search(r'static/css/(?!main)',u): time.sleep(1.6)
            elif re.search(r'static/js/(?!main)',u): time.sleep(.25)
            r.continue_()
        g.route('**/*',lent); t0=time.time()
        g.goto(f"{U}/brichel/atelier",wait_until='commit')
        for i in range(9):
            g.wait_for_timeout(450); shot(g,f'o_{n}{i}')
            if tel and i==4: g.set_viewport_size({'width':844,'height':390})
            if tel and i==6: g.set_viewport_size({'width':390,'height':844})
        g.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); print(n,'dock',round(time.time()-t0,1),'s')
        g.wait_for_timeout(6000); ok('plus de pre',g.locator('#nx-pre').count()==0); ok('plus de splash',g.locator('.nxo-splash').count()==0)
        print('gros morceaux',[v for v in sorted(vus,key=lambda x:-x[1])[:5]])
        g.unroute('**/*'); g.route('**/*',lambda r:r.continue_() if r.request.url.startswith((U,'data:','blob:')) else r.abort())
        shot(g,f'bureau_{n}')
        T(g,'nxos-dock-tout'); g.wait_for_timeout(900); shot(g,f'tout_{n}')
        g.evaluate("()=>{const e=document.querySelector('.tout-g');e.scrollTop=e.scrollHeight}"); g.wait_for_timeout(300); shot(g,f'tout2_{n}')
        print('lignes',g.locator('.nx-wrap.ligne').count())
        g.fill('.tout-q','disc'); g.wait_for_timeout(400); shot(g,f'tout3_{n}'); g.fill('.tout-q','')
        g.evaluate("()=>document.querySelector('.nxo-tout [data-k=\"@discussion\"]').click()"); g.wait_for_timeout(1500); shot(g,f'disc_{n}'); ok('discussion ouverte',g.locator('.cp-disc,.cp-panneau,[data-testid^=cp-]').count()>0)
        g.keyboard.press('Escape'); g.wait_for_timeout(500)
        g.reload(); g.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); g.wait_for_timeout(6000)
        T(g,'nxos-dock-geste-voyage'); g.wait_for_timeout(1500); shot(g,f'voy_{n}')
        g.evaluate("()=>{const e=document.querySelector('.nxo-geste');e.scrollTop=e.scrollHeight}"); g.wait_for_timeout(300); shot(g,f'voy2_{n}')
    b.close(); print('ERR',ERR[:10])
