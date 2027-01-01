# chasse.py <t|o> <n> <thème> : on touche à tout, en mode 90, et on note la moindre erreur
import sys,random; from playwright.sync_api import sync_playwright
tel=sys.argv[1]=='t'; part=int(sys.argv[2]); th=sys.argv[3]; lent=len(sys.argv)>4
ER=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790} if tel else {'width':1440,'height':860},has_touch=tel,is_mobile=tel); g=c.new_page(); g.set_default_timeout(5000); ou=['ouverture']
    def note(t,x):
        x=str(x)[:330]
        if 'station.essai' in x or 'ERR_' in x or 'Failed to load resource' in x or 'preload' in x: return
        if (t,x) not in [(a,d) for a,_,d in ER]: ER.append((t,ou[0],x)); print(t,'|',ou[0],'|',x,flush=True)
    g.on('pageerror',lambda e:note('JS',e)); g.on('console',lambda m:m.type=='error' and note('console',m.text)); g.on('dialog',lambda d:d.dismiss())
    g.add_init_script("localStorage.sx_theme||localStorage.setItem('sx_theme','%s')"%th)
    if lent: n=c.new_cdp_session(g); n.send('Network.enable'); n.send('Network.emulateNetworkConditions',{'offline':False,'latency':60,'downloadThroughput':1.2e6,'uploadThroughput':1e6})
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('#nx-pre',state='detached',timeout=60000)
    T=lambda s:g.locator(f'[data-testid="{s}"]').first
    def fait(nom,f):
        ou[0]=nom
        try: f()
        except Exception as e: print('  geste raté',nom,str(e).split('\n')[0][:140],flush=True)
        if g.locator('[data-testid=garde]').count(): note('GARDE',g.locator('[data-testid=garde] code').inner_text())
    va=lambda u:(g.evaluate("u=>window.__L.assign(u)",u),g.wait_for_timeout(1700))
    if lent:
        for u in ('/journal','/planning','/soutien','/collection','/alexandrie','/parametres','/atelier'): fait('tout de suite '+u,lambda:va(u))
        g.wait_for_timeout(9000); fait('après',lambda:g.wait_for_timeout(10)); sys.exit()
    g.wait_for_timeout(3000); pass
    if part==0:
        for u in ['/journal','/a-propos','/soutien','/planning','/collection','/ma-collection','/alexandrie','/shop','/marketplace','/membres','/messages','/salon','/voyage','/parametres','/contact','/services','/travailler','/bibliotheque','/univers','/atelier','/recherche','/profil','/']: fait('page '+u,lambda:va(u))
    if part==1:
        g.evaluate("window.dispatchEvent(new CustomEvent('nx-studio',{detail:'editer'}))"); g.wait_for_timeout(2000)
        for t in ('habillage','type','bg','sound','colors','icones','fx'):
            fait('thème '+t,lambda:(T('theme-tab-'+t).click(),g.wait_for_timeout(400)))
            N=g.locator('.ts-scroll button:visible'); m=N.count()
            for i in random.Random(3).sample(range(m),min(m,14)): fait(f'thème {t} bouton {i}',lambda:(N.nth(i).click(timeout=1200),g.wait_for_timeout(120)))
            g.keyboard.press('Escape')
        fait('enregistrer',lambda:(T('theme-editor-save').click(),g.wait_for_timeout(900)))
    if part==2:
        for l in ('une','sortie'): fait('mon accueil '+l,lambda:(g.evaluate("document.querySelector('[data-testid=modifier-btn]').click()"),g.wait_for_timeout(700),T('mdf-'+l).click(),g.wait_for_timeout(1200),g.keyboard.press('Escape'),g.wait_for_timeout(400),g.keyboard.press('Escape'),g.wait_for_timeout(500)))
        fait('composer',lambda:(g.evaluate("document.querySelector('[data-testid=modifier-btn]').click()"),g.wait_for_timeout(600),g.get_by_text('Composer la page').first.click(),g.wait_for_timeout(900)))
        fait('toute la page',lambda:(T('compo-page').click(),g.wait_for_timeout(300),[T('compo-ombre-'+x).click() or g.wait_for_timeout(150) for x in ('oui','non','oui')],[T('compo-ftype-'+x).click() or g.wait_for_timeout(150) for x in ('cinema','affiche','image','sobre','objet','vitrine','kanji','origine')],g.locator('.cpo-x').first.click()))
        for k in g.evaluate("[...document.querySelectorAll('[data-testid^=compo-regler]')].map(e=>e.dataset.testid)"):
            fait('régler '+k,lambda:(T(k).click(),g.wait_for_timeout(400)))
            for e in range(4):
                if not T(f'compo-etape-{e}').count(): continue
                fait(f'{k} étape {e}',lambda:(T(f'compo-etape-{e}').click(),g.wait_for_timeout(250))); N=g.locator('.cpo button:visible'); m=N.count()
                for i in random.Random(e).sample(range(m),min(m,6)):
                    x=N.nth(i); 
                    try: cl=x.get_attribute('class') or ''; tid=x.get_attribute('data-testid') or ''
                    except Exception: continue
                    if 'cpo-x' in cl or tid.startswith('xp-') or 'image' in tid or 'mien' in tid or 'une-' in tid: continue
                    fait(f'{k} {tid}',lambda:(x.click(timeout=900),g.wait_for_timeout(90)))
            try: g.locator('.cpo-x').first.click(timeout=900)
            except Exception: pass
    if part==3:
        for i in ('a19096de-7bf8-4710-8ac6-93c586863754','d6feb459-4a35-4b8f-926b-16d0b30afe68','4a017a42-28e7-4c7a-ab4d-dba98ea88daf','28d5fefc-58f0-4a61-8fc2-b022f6537689'):
            fait('oeuvre '+i[:4],lambda:(va('/oeuvre/'+i),g.wait_for_timeout(5000)))
            fait('crédits',lambda:(T('nw-hud-credits').click(),g.wait_for_timeout(900),T('credits-defile').count() and T('credits-defile').click(),g.wait_for_timeout(700)))
            fait('retour',lambda:(va('/oeuvre/'+i),g.wait_for_timeout(4500)))
            fait('lecture',lambda:(g.locator('text=/^(continuer|lire|regarder|commencer)/i >> visible=true').last.click(),g.wait_for_timeout(5000),[g.mouse.click(313,762) or g.wait_for_timeout(700) for _ in range(14)]))
    print('fin',len(ER))
