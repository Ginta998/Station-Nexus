from neu import *
mails=lambda:json.load(urllib.request.urlopen(L0+'/_mails'))
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); W=TAILLE; tel=W<900; h=780 if tel else 900
  api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True}); api('sacha','sacha-levy','PUT','/admin/voyage-essai',{"ouvert":True})
  r=api('marie','ada-okonkwo','POST','/profiles',{"id":"pmarie","name":"Marie Duval","account_id":"uz"}); print('profil',r.get('d')); api(None,'ada-okonkwo','POST','/profiles',{"id":"psans","name":"Paul"})
  api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Le phare","kind":"document","content":"<p>La mer monte.</p>","tags":[]})
  # 1. la page Membres : Écrire
  A=humain(b,'Ada','ada',W,h,tel); A.goto(U+'/ada-okonkwo/membres'); A.wait_for_selector('[data-testid=member-ecrire-pmarie]'); voir(A,'membres'); ok('Écrire seulement à qui a un compte',A.locator('.mb-ecrire').count()==1); tap(A,'member-ecrire-pmarie'); A.wait_for_selector('.cp-fil'); voir(A,'membre-fil'); A.fill('[data-testid=cp-texte]','Bonjour Marie, merci de me suivre'); A.locator('.cp-ecrire button[type=submit],.cp-ecrire .go').last.click(); A.wait_for_timeout(1500); voir(A,'membre-ecrit')
  M=[m for m in mails() if m['to']=='marie@x.fr']; ok(f'Marie a un mail ({len(M)})',len(M)==1 and 'Bonjour Marie' in M[0]['html']); print(M and M[0]['sujet'])
  import re; lien=re.search(r'/demande/[0-9a-f]+',M[0]['html'])[0]
  # Marie revient, connectée : la discussion l'attend dans la bulle
  Z=humain(b,'Marie','marie',W,h,tel); Z.goto(U+'/ada-okonkwo/'); Z.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); Z.wait_for_timeout(5000); print('pastille',Z.evaluate("()=>[...document.querySelectorAll('.cp-n')].map(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [e.innerText,r.x,r.y,r.width,t===e||e.contains(t),getComputedStyle(e).backgroundColor]})")); voir(Z,'marie-revient'); tap(Z,'eqh-btn'); Z.wait_for_timeout(900); 
  if Z.locator('[data-testid=bm-messages]').count() and not Z.locator('.cp-fil').count(): tap(Z,'bm-messages')
  voir(Z,'marie-lit'); ok('Marie lit','merci de me suivre' in Z.inner_text('.cp-fil')); Z.fill('[data-testid=cp-texte]','Avec plaisir !'); Z.locator('.cp-ecrire button[type=submit],.cp-ecrire .go').last.click(); Z.wait_for_timeout(1000)
  # par le lien du mail, et ne plus en recevoir
  Y=humain(b,'MarieMail',None,W,h,tel); Y.goto(U+'/ada-okonkwo'+lien+'?mail=non'); Y.wait_for_timeout(4000); voir(Y,'mail-non'); ok('plus de mail : dit','ne recevras plus' in Y.inner_text('body'))
  # 2. Envoyer : quelqu'un d'autre, un prénom
  os_(A,'ada-okonkwo'); tap(A,'nxos-dock-geste-publier'); tap(A,'pub-ti-partager'); tap(A,'geste-gens'); voir(A,'env-choisir'); ok('personne choisi d office',A.locator('.env-m').count()==0); tap(A,'env-autre'); voir(A,'nouveau'); A.fill('[data-testid=nv-prenom]','Omar'); tap(A,'nv-suite'); A.wait_for_selector('.env-m',timeout=15000); voir(A,'env-omar'); ok('Omar',A.inner_text('.env h1')=='Envoyer à Omar' and 'Envoyer son lien à Omar' in A.inner_text('.env')); tap(A,'.fg button:has-text("Le phare")'); tap(A,'li-partir'); A.wait_for_timeout(1800); voir(A,'omar-discussion'); ok('le fil dit d envoyer le lien',A.locator('[data-testid=cp-son-lien]').count()==1); tap(A,'cp-son-lien'); A.wait_for_timeout(500); ok('lien copié ou partagé','Copié' in A.inner_text('body')); cl=U+'/ada-okonkwo'+[f['lien'] for f in api('ada','ada-okonkwo','GET','/salle/fils')['fils'] if f.get('nom')=='Omar'][0]; print(cl)
  O=humain(b,'Omar',None,W,h,tel); O.goto(re.search(r'https?://\S+',cl)[0].replace('https://station.test',U)); O.wait_for_timeout(5000); voir(O,'omar-arrive'); ok('Omar voit le fichier','Le phare' in O.inner_text('body'))
  A.wait_for_timeout(13000); ok('la bande du lien a disparu',A.locator('[data-testid=cp-son-lien]').count()==0)
  # 3. le voyage : embarquement la première fois, la porte ensuite
  api('ada','ada-okonkwo','POST','/admin/voyage/inviter',{"email":"sacha@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"}); time.sleep(.6); SM=[m['sujet'] for m in mails() if m['to']=='sacha@x.fr']; print(SM); ok('Sacha est prévenu de l invitation',len(SM)==1)
  S=humain(b,'Sacha','sacha',W,h,tel); os_(S,'sacha-levy'); tap(S,'nxos-dock-geste-voyage'); S.wait_for_selector('[data-testid=vg-ada-okonkwo]'); S.wait_for_timeout(1000); voir(S,'voyage'); tap(S,'vg-visa-ada-okonkwo'); voir(S,'mon-visa'); tap(S,'nxos-retour') if S.locator('[data-testid=nxos-retour]').count() else tap(S,'geste-retour'); tap(S,'vg-ada-okonkwo'); S.wait_for_selector('.trip',timeout=8000); voir(S,'embarquement'); S.wait_for_function("()=>location.pathname.startsWith('/ada-okonkwo')",timeout=60000); S.wait_for_timeout(2500); voir(S,'porte1'); ok('droit devant la porte','/voyage/chez' in S.url)
  tap(S,'vt-sonner'); time.sleep(.8); AM=[m['sujet'] for m in mails() if m['to']=='ada@x.fr']; print(AM); ok('Ada est prévenue',len(AM)>=1)
  os_(S,'sacha-levy'); tap(S,'nxos-dock-geste-voyage'); S.wait_for_selector('[data-testid=vg-ada-okonkwo]'); S.wait_for_timeout(1000); t=time.time(); tap(S,'vg-ada-okonkwo'); S.wait_for_function("()=>location.pathname.startsWith('/ada-okonkwo/voyage/chez')",timeout=15000); print('deuxième fois',round(time.time()-t,1),'s'); ok('la deuxième fois, sans embarquement',time.time()-t<6)
  # 4. plus d'appli Livraisons
  tap(A,'cp-fermer') if A.locator('[data-testid=cp-fermer]').count() else A.keyboard.press('Escape'); A.reload(); A.wait_for_selector('[data-testid=nxos-dock]'); A.wait_for_timeout(5000); tap(A,'nxos-dock-tout'); A.wait_for_timeout(900); ok('Livraisons n est plus une appli','Livraisons' not in A.inner_text('[data-testid=nxos-tout]')); voir(A,'applis')
  b.close()
print(len(ERR),'erreurs')
