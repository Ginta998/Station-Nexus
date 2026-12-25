from base import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); S=page(b,'Sacha','sacha'); L=page(b,'Lina',tel=True); Z=page(b,'Zoé',tel=True)
  for q,s in (('ada','ada-okonkwo'),('sacha','sacha-levy')): api(q,s,'PUT','/admin/voyage-essai',{"ouvert":True})
  os_(S,'sacha-levy'); T(S,'nxos-dock-geste-creer'); S.wait_for_timeout(500); T(S,'geste-musique'); S.wait_for_timeout(500); shot(S,'m1'); S.wait_for_selector('[data-testid=maquettes]'); T(S,'mq-neuve'); S.wait_for_selector('.mq-titre'); S.fill('.mq-titre','Marée basse'); S.locator('[data-testid=mq-fichier]').set_input_files('/tmp/demo.wav'); S.wait_for_selector('[data-testid=mq-onde]',timeout=30000); S.wait_for_timeout(1500); shot(S,'m2')
  mq=api('sacha','sacha-levy','GET','/maquettes')[0]; print(mq['titre'],mq['versions'][0]['nom'],mq['versions'][0]['duree'],len(mq['versions'][0]['pics'])); ok('titre gardé',mq['titre']=='Marée basse')
  v=api('sacha','sacha-levy','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api('sacha','sacha-levy','POST','/admin/voyage/inviter',{"email":"ada@x.fr","niveau":"ensemble","duree":"30j","acces":"cles"})
  z=api('sacha','sacha-levy','POST','/admin/voyage-lien',{"prenom":"Zoé","niveau":"notes","duree":"7j","acces":"cles","oeuvre":"mq:"+mq['id']})
  for x in (v,z): api(None,'sacha-levy','POST','/voyage/tampon',{},{'X-Visa':x['cle']})
  A.goto(U+'/ada-okonkwo/voyage'); T(A,'vt-rapide-sacha-levy'); A.wait_for_selector('[data-testid=vt-direct]'); T(A,'vt-og-maquettes'); T(A,'mq-'+mq['id']); A.wait_for_selector('[data-testid=mq-onde]:not(.charge)'); 
  L.goto(f"{U}/sacha-levy/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); T(L,'vt-og-maquettes'); T(L,'mq-'+mq['id']); L.wait_for_selector('[data-testid=mq-onde]:not(.charge)')
  # écouter ensemble : Ada lance, Lina et Sacha suivent
  S.wait_for_selector('[data-testid=mq-ensemble]',timeout=40000); T(A,'mq-ensemble'); T(A,'mq-joue'); A.wait_for_timeout(2500); tps=lambda g:g.evaluate("()=>{const a=document.querySelector('.mq audio');return [+a.currentTime.toFixed(2),!a.paused]}"); x=[tps(g) for g in (A,L,S)]; print('ensemble',x); ok('tout le monde écoute au même endroit',all(y[1] for y in x) and max(y[0] for y in x)-min(y[0] for y in x)<.8)
  T(L,'mq-joue'); L.wait_for_timeout(700); x=[tps(g) for g in (A,L,S)]; ok('Lina met en pause pour tous',not any(y[1] for y in x)); shot(A,'m3'); shot(L,'m4')
  L.fill('[data-testid=mq-retour]','La basse arrive trop tôt'); T(L,'mq-deposer'); S.wait_for_selector('text=La basse arrive trop tôt',timeout=15000); shot(S,'m5'); ok('le retour arrive chez Sacha',True)
  # une seule œuvre
  Z.goto(f"{U}/sacha-levy/voyage/v/{z['cle']}"); Z.wait_for_selector('[data-testid=mq-onde]',timeout=40000); Z.wait_for_timeout(2500); shot(Z,'m6'); ok('Zoé ne voit que la maquette',Z.locator('.onglets').count()==0 and Z.locator('[data-testid=vt-regarder]').count()==0)
  # Sacha montre son écran : Ada regarde, Zoé non
  S.evaluate("document.querySelector('[data-testid=cp-bouton]').click()"); T(S,'cp-montrer'); T(S,'cp-fermer'); A.wait_for_selector('[data-testid=vt-regarder]'); T(A,'vt-regarder'); A.wait_for_selector('.cp-rep:not(.attend) iframe'); A.wait_for_timeout(2500); shot(A,'m7'); ok("Zoé n'a pas l'écran",Z.locator('[data-testid=vt-regarder]').count()==0)
  # Sacha recharge sa page : l'écran d'Ada se ferme proprement, puis tout revient
  S.reload(); A.wait_for_selector('[data-testid=cp-ecran]',state='detached',timeout=60000); ok("l'écran se ferme chez Ada quand Sacha recharge",True); S.wait_for_selector('.h-cp.monde',timeout=60000); ok('Sacha retrouve ses visiteurs après rechargement',True)
  # le réseau de Lina coupe, puis revient
  L.context.set_offline(True); L.wait_for_timeout(4000); L.context.set_offline(False); S.evaluate("window.__nxSalle.v.post('/salle/messages',{fil:'tous',texte:'tu es revenue ?'})"); L.wait_for_selector('text=tu es revenue ?',timeout=30000); ok('Lina revient après une coupure',True)
  # le visa retiré en pleine visite
  T(L,'vt-og-ensemble'); api('sacha','sacha-levy','POST',f"/admin/voyage/{v['id']}/retirer"); L.wait_for_selector('text=Ton visa ne permet plus',timeout=70000); L.wait_for_timeout(500); shot(L,'m8'); ok('visa retiré : Lina est dehors',True)
  L.reload(); L.wait_for_selector('[data-testid=vv-fini]',timeout=30000); shot(L,'m9')
  b.close()
print(len(ERR),'erreurs')
