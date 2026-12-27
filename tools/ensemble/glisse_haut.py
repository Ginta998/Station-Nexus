# de vrais glissés du doigt, au téléphone : ouvrir toutes les applis depuis le bureau et la barre, sans gêner le reste
from base import *
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for W in ((412,915),(360,640)):
    g=page(b,'Tel','brichel',tel=True,W=W); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(7000); s=g.context.new_cdp_session(g); H=W[1]
    def doigt(x,y,x2,y2,n=14,dt=14,avant=0):
      P=lambda t,a: s.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':a}); P('touchStart',[{'x':x,'y':y}]); g.wait_for_timeout(avant or 1)
      for i in range(1,n+1): P('touchMove',[{'x':x+(x2-x)*i/n,'y':y+(y2-y)*i/n}]); g.wait_for_timeout(dt)
      P('touchEnd',[]); g.wait_for_timeout(900)
    ouv=lambda: g.evaluate("()=>document.querySelector('.nxo-tout').classList.contains('on')")
    ferme=lambda: (g.evaluate("()=>document.querySelector('.tout-voile').click()"),g.wait_for_timeout(700)) if ouv() else None
    autre=lambda: g.evaluate("()=>[!!document.querySelector('.nxo-plein'),document.querySelector('.nxos').classList.contains('geste'),document.querySelectorAll('.at-ctx-wrap').length]")
    q=g.locator(I('nxos-dock')).bounding_box(); info=g.evaluate("()=>{const p=document.querySelector('.nxo-page');return [p.scrollHeight,p.clientHeight]}"); print(W,'page',info)
    for nom,y in (('sur la barre',q['y']+q['height']/2),('juste au-dessus de la barre',q['y']-12),('100 px au-dessus',q['y']-100),('milieu de l’écran',H*.5)):
      doigt(W[0]*.62,y,W[0]*.62+8,y-170); r=ouv(); defile=g.evaluate("()=>document.querySelector('.nxo-page').scrollTop"); ok(f'{nom} : ouvre les applis' if r or not (nom.startswith('milieu') and info[0]>info[1]+2) else f'{nom} : la page défile ({defile:.0f}px)',(r or defile>0) and autre()==[False,False,0]); ferme(); g.evaluate("()=>{document.querySelector('.nxo-page').scrollTop=0}")
    doigt(W[0]*.6,q['y']+30,W[0]*.6+4,q['y']-26,n=5); ok('un petit coup rapide suffit',ouv()); g.screenshot(path=f'/tmp/n/gh_{W[0]}.png'); doigt(W[0]*.5,H*.25,W[0]*.5,H*.75); ok('on redescend : fermé',not ouv())
    doigt(W[0]*.9,H*.5,W[0]*.15,H*.5-20); ok('glisser de côté ne l’ouvre pas',not ouv()); g.wait_for_timeout(500)
    doigt(W[0]*.6,H*.4,W[0]*.6,H*.6); ok('vers le bas ne l’ouvre pas',not ouv())
    P0=lambda t,a: s.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':a}); P0('touchStart',[{'x':200,'y':H*.6}]); [ (P0('touchMove',[{'x':200,'y':H*.6-i*14}]),g.wait_for_timeout(20)) for i in range(1,9)]; [ (P0('touchMove',[{'x':200,'y':H*.6-112+i*14}]),g.wait_for_timeout(20)) for i in range(1,8)]; P0('touchEnd',[]); g.wait_for_timeout(900); ok('on se ravise en redescendant : rien',not ouv())
    g.touchscreen.tap(q['x']+q['width']*.42,q['y']+q['height']/2); g.wait_for_timeout(900); ok('toucher « Applis » ouvre toujours',ouv() or autre()!=[False,False,0])
    print('ERR',[e for e in ERR if e[1]=='JS']); g.context.close()
