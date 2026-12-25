from neu import *
import urllib.request
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); W=TAILLE; tel=W<900; h=780 if tel else 900
  urllib.request.urlopen(L0+'/_anciens'); api('marie','ada-okonkwo','POST','/profiles',{"id":"pmarie","name":"Marie Duval","account_id":"uz"})
  # Ada, par le menu de sa Station : Messages
  A=humain(b,'Ada','ada',W,h,tel); A.goto(U+'/ada-okonkwo/salon'); A.wait_for_selector('[data-testid=liaison]',timeout=60000); A.wait_for_timeout(1800); voir(A,'a-liste')
  L=[x.strip() for x in A.locator('.cp-liste').inner_text().split('\n')]; print(L); ok('le Salon et Marie dans la même liste','Le Salon' in L and 'Marie Duval' in L)
  tap(A,'cp-fil-general'); A.wait_for_timeout(900); voir(A,'a-salon'); X=A.inner_text('.cp-msgs'); ok('les anciens messages sont là','Bienvenue au Salon' in X and 'La suite, en couleur' in X and '2' in A.inner_text('[data-testid="rc-s1-❤️"]'))
  tap(A,'rc-plus-s2'); A.wait_for_timeout(300); voir(A,'a-choix'); tap(A,'rc-choix-🔥'); A.wait_for_timeout(700); voir(A,'a-reagi'); ok('ma réaction est posée',A.get_attribute('[data-testid="rc-s2-🔥"]','aria-pressed')=='true')
  # Marie, membre, au téléphone
  M=humain(b,'Marie','marie',390,780,True); M.goto(U+'/ada-okonkwo/salon'); M.wait_for_selector('[data-testid=liaison]',timeout=60000); M.wait_for_timeout(2500); voir(M,'m-liste'); Z=M.inner_text('.cp-liste'); print(Z.replace('\n',' | '))
  tap(M,'cp-fil-general'); M.wait_for_timeout(900); M.locator('.cp-so button').nth(1).tap(); M.wait_for_timeout(600); ok('elle répond au sondage','ton choix' in M.inner_text('.cp-so'))
  M.fill('[data-testid=cp-texte]','Moi le noir et blanc 🖤'); tap(M,'cp-envoyer'); M.wait_for_timeout(900); voir(M,'m-salon')
  A.wait_for_timeout(4500); ok('Ada voit son message au Salon','noir et blanc 🖤' in A.inner_text('.cp-msgs')); i=[x for x in api('ada','ada-okonkwo','GET','/salon/messages?fil=general')['messages'] if '🖤' in x['texte']][0]['id']
  tap(A,'rc-plus-'+i); A.wait_for_timeout(300); voir(A,'a-artiste'); tap(A,'rc-muet-'+i); A.wait_for_timeout(700); ok('en sourdine',api('marie','ada-okonkwo','POST','/salon/messages',{"texte":"x"}).get('_')==403); M.wait_for_timeout(4500); voir(M,'m-muet'); ok('Marie le lit','en sourdine' in M.inner_text('.cp-fil')); 
  api('ada','ada-okonkwo','PUT','/salon/sourdine/uz',{"oui":False})
  # la discussion à deux : l'ancien message privé y est, et elle réagit
  if tel: tap(A,'lz-liste')
  A.locator('.cp-liste button:has(b:text-is("Marie Duval"))').first.click(); A.wait_for_timeout(1200); voir(A,'a-marie'); ok('l ancien message privé est dans la discussion','fait pleurer' in A.inner_text('.cp-msgs'))
  M.goto(U+'/ada-okonkwo/salon'); M.wait_for_selector('[data-testid=liaison]'); M.wait_for_timeout(5000); voir(M,'m-liste2'); print(M.inner_text('.cp-liste').replace('\n',' | '))
  M.locator('.cp-liste button:has(b:text-is("Ada Okonkwo"))').first.tap(); M.wait_for_timeout(1000); M.locator('.cp-m:has-text("Ça me touche") p').tap(); M.wait_for_timeout(300); voir(M,'m-choix'); tap(M,'rc-choix-❤️'); A.wait_for_timeout(4800); voir(A,'a-coeur'); ok('Ada voit le coeur de Marie','❤️' in A.inner_text('.cp-msgs'))
  if tel: tap(M,'lz-liste')
  else: M.locator('[data-testid=lz-liste]').tap()
  M.wait_for_timeout(400); M.locator('.cp-liste button:has(b:text-is("Sacha Levy"))').first.tap(); M.wait_for_timeout(800); voir(M,'m-ancien'); ok('un ancien message entre membres se relit','samedi' in M.inner_text('.cp-msgs') and 'se relit' in M.inner_text('.cp-fil'))
  # fermer ramène à la Station ; sans compte, la porte du Salon ; le menu
  tap(M,'lz-liste'); M.wait_for_timeout(300); tap(M,'cp-fermer'); M.wait_for_timeout(1500); ok('fermer ramène à la Station',M.evaluate("()=>location.pathname").rstrip('/')=='/ada-okonkwo')
  V=humain(b,'Visiteur',None,W,h,tel); V.goto(U+'/ada-okonkwo/salon'); V.wait_for_selector('[data-testid=salon-porte]'); voir(V,'v-porte')
  # dans la bulle, à l'Atelier : tout est là aussi
  os_(A,'ada-okonkwo'); tap(A,'nxos-dock-rei'); A.wait_for_timeout(900); 
  if A.locator('[data-testid=bm-messages]').count() and not A.locator('[data-testid=bulle-chat]').count(): tap(A,'bm-messages')
  A.wait_for_timeout(1000); voir(A,'a-bulle'); ok('le Salon dans la bulle',A.locator('[data-testid=gn-general]').count()==1); tap(A,'gn-general'); A.wait_for_timeout(1000); voir(A,'a-bulle-salon')
  if not tel: tap(A,'cp-emojis'); A.wait_for_timeout(300); voir(A,'a-emojis'); A.locator('.cp-emo button').nth(3).click(); ok('emoji posé',A.input_value('[data-testid=cp-texte]')!='')
  b.close()
print(len(ERR),'erreurs')
