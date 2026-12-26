from neu import *
import re
S='http://station.localhost:8790' # adresse sûre : le navigateur y accepte le service worker, comme en ligne
F="http://127.0.0.1:8791"; tout=lambda:json.load(urllib.request.urlopen(F+"/tout"))
def attend(f,s=6):
    for _ in range(int(s*5)):
        x=f()
        if x: return x
        time.sleep(.2)
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS,channel='chromium')
  api('marie','ada-okonkwo','POST','/profiles',{"id":"pmarie","name":"Marie Duval","account_id":"uz"})
  for q,st in (('ada','ada-okonkwo'),('marie','ada-okonkwo')): r=api(q,st,'POST','/push/subscribe',{"subscription":json.load(urllib.request.urlopen(F+'/abonne/'+q)),"pref":"all"}); ok(f'{q} abonné',r.get('ok'))
  # Ada écrit à Marie, absente
  fil=api('ada','ada-okonkwo','POST','/admin/membres/pmarie/ecrire',{})['fil']; api('ada','ada-okonkwo','POST','/salle/messages',{"fil":fil,"texte":"Bonjour Marie, j'ai fini le tome 3. Tu veux le lire avant tout le monde ?"})
  n=attend(lambda:[x for x in tout()['push'] if x['a']=='marie']); print(n); ok('notification vraiment chiffrée, signée, reçue',bool(n) and n[0]['vapid'] and 'tome 3' in n[0]['body'])
  m=attend(lambda:[x for x in tout()['mails'] if 'marie@x.fr' in x['to']]); ok('mail vraiment parti',bool(m)); print(m and {k:m[0][k] for k in m[0] if k!='html'})
  open('/tmp/mail.html','w').write('<meta name=viewport content="width=device-width">'+m[0]['html'])
  # le mail, ouvert sur un téléphone
  for W in (360,700):
    c=b.new_context(viewport={'width':W,'height':640},is_mobile=W<500,has_touch=True); g=c.new_page(); g.goto('file:///tmp/mail.html'); g.screenshot(path=f'/tmp/n/v_mail{W}.png'); ok(f'le mail tient dans {W}',g.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
  # la notification sur l'appareil de Marie : le vrai service worker l'affiche, la toucher ouvre la discussion
  c=b.new_context(viewport={'width':360,'height':740},is_mobile=True,has_touch=True); c.grant_permissions(['notifications'],origin=S); c.add_init_script(INIT%f"localStorage.setItem('sx_token','{J['marie']}');"); Z=c.new_page(); Z.goto(S+'/ada-okonkwo/'); Z.wait_for_timeout(6000)
  s=c.new_cdp_session(Z); R=[]; s.on('ServiceWorker.workerRegistrationUpdated',lambda e:R.extend(e['registrations'])); s.send('ServiceWorker.enable'); Z.wait_for_timeout(1500); print('sw',[(r['registrationId'],r['scopeURL']) for r in R])
  O=c.new_page(); O.goto('about:blank'); O.bring_to_front()
  s.send('ServiceWorker.deliverPushMessage',{"origin":S,"registrationId":R[0]['registrationId'],"data":json.dumps(n[0])}); Z.wait_for_timeout(2000)
  N=Z.evaluate("async()=>(await (await navigator.serviceWorker.ready).getNotifications()).map(n=>({t:n.title,b:n.body,u:n.data.url}))"); print(N); ok('le téléphone affiche la notification',len(N)==1 and 'tome 3' in N[0]['b'])
  # la Station est déjà ouverte derrière : toucher la notification y emmène (le message du service worker)
  Z.bring_to_front(); Z.evaluate("u=>navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{type:'navigate',url:u}}))",N[0]['u']); Z.wait_for_timeout(4000); Z.screenshot(path='/tmp/n/360_z-touche.png'); print(Z.url); ok('la toucher ouvre la discussion','tome 3' in Z.inner_text('body'))
  # le lien du mail, sur un appareil où Marie n'est pas connectée
  l=re.search(r'href="([^"]*/demande/[^"?]+)"',m[0]['html'])[1]; print(l); X=humain(b,'MarieMail',None,360,740,True); X.goto(re.sub(r'^https?://[^/]+',U,l)); X.wait_for_timeout(4500); voir(X,'mail-ouvre'); ok('le lien du mail ouvre la discussion','tome 3' in X.inner_text('body'))
  X.locator('textarea').first.tap(); X.keyboard.type('Oh oui !'); X.set_viewport_size({'width':360,'height':400}); X.wait_for_timeout(500); X.screenshot(path='/tmp/n/360_clavier.png'); ok('clavier ouvert : le champ reste visible',X.evaluate("()=>{const r=document.querySelector('textarea').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0}")); X.set_viewport_size({'width':360,'height':740}); X.locator('.cp-ecrire .go').last.tap(); X.wait_for_timeout(1000); ok('le message est parti','Oh oui' in X.inner_text('.cp-msgs'))
  a=attend(lambda:[x for x in tout()['push'] if x['a']=='ada']); ok('Ada est prévenue sur son téléphone',bool(a) and 'Oh oui' in a[-1]['body']); print(a)
  # Ada, Station ouverte sur l'accueil, touche SA notification : la discussion s'ouvre là
  if a:
    c2=b.new_context(viewport={'width':360,'height':740},is_mobile=True,has_touch=True); c2.add_init_script(INIT%f"localStorage.setItem('sx_token','{J['ada']}');"); Q=c2.new_page(); Q.goto(S+'/ada-okonkwo/'); Q.wait_for_timeout(6000); Q.evaluate("u=>navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{type:'navigate',url:u}}))",a[-1]['url']); Q.wait_for_selector('[data-testid=liaison]'); Q.wait_for_timeout(1500); Q.screenshot(path='/tmp/n/360_ada-touche.png'); ok('Ada touche la notification : la discussion','Oh oui' in Q.inner_text('body'))
    # elle répond, et range son téléphone aussitôt ; Marie répond dans les cinq secondes : Ada doit être prévenue
    n0=len([x for x in tout()['push'] if x['a']=='ada']); Q.fill('[data-testid=cp-texte]','Je te l envoie'); Q.locator('[data-testid=cp-envoyer]').tap(); Q.wait_for_timeout(700)
    Q.evaluate("()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); Q.wait_for_timeout(600)
    X.locator('textarea').first.fill('Merci !!'); X.locator('.cp-ecrire .go').last.tap(); ok('réponse immédiate, téléphone rangé : prévenue quand même',bool(attend(lambda:len([x for x in tout()['push'] if x['a']=='ada'])>n0)))
    # le réseau coupe au milieu d'un message : rien n'est perdu
    X.context.set_offline(True); X.locator('textarea').first.fill('Dans le métro'); X.locator('.cp-ecrire .go').last.tap(); X.wait_for_timeout(2500); X.screenshot(path='/tmp/n/360_coupe.png'); ok('réseau coupé : le texte est gardé',X.locator('textarea').first.input_value()=='Dans le métro'); X.context.set_offline(False); X.locator('.cp-ecrire .go').last.tap(); X.wait_for_timeout(1500); ok('réseau revenu : il part','Dans le métro' in X.inner_text('.cp-msgs'))
  # l'essai, dans les réglages : ça marche, puis Resend refuse
  A=c.new_page(); A.add_init_script(f"localStorage.setItem('sx_token','{J['ada']}')"); A.goto(S+'/ada-okonkwo/parametres'); A.wait_for_timeout(3500)
  for k in range(A.locator('nav button, [role=tab]').count()):
    if A.locator('[data-testid=notif-test]').count(): break
    A.evaluate("k=>document.querySelectorAll('nav button, [role=tab]')[k].click()",k); A.wait_for_timeout(500)
  A.locator('[data-testid=notif-test]').scroll_into_view_if_needed(); A.locator('[data-testid=notif-test]').tap(); A.wait_for_selector('[data-testid=notif-essai]'); A.wait_for_timeout(400); A.screenshot(path='/tmp/n/360_essai1.png'); x=A.inner_text('[data-testid=notif-essai]'); print(x); ok('l essai dit que tout est parti','Notification : partie' in x and 'Mail : parti' in x)
  urllib.request.urlopen(F+'/panne/1'); A.locator('[data-testid=notif-test]').tap(); A.wait_for_timeout(2500); A.screenshot(path='/tmp/n/360_essai2.png'); x=A.inner_text('[data-testid=notif-essai]'); print(x); ok('en panne, il dit pourquoi','pas parti' in x and 'domaine' in x); urllib.request.urlopen(F+'/panne/0')
  if A.locator('[data-testid=notif-enable]').count(): t=time.time(); A.locator('[data-testid=notif-enable]').tap(); A.wait_for_timeout(800); A.wait_for_function("()=>!document.querySelector('[data-testid=notif-enable]')||!document.querySelector('[data-testid=notif-enable]').disabled",timeout=20000); print('activer répond en',round(time.time()-t,1),'s :',[e.inner_text()[:90] for e in A.locator('[data-sonner-toast]').all()]); ok('Activer ne tourne plus sans fin',True)
  b.close()
print(len(ERR),'erreurs')
