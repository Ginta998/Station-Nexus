from neu import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); W=TAILLE; tel=W<900; h=780 if tel else 900
  api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True}); api('sacha','sacha-levy','PUT','/admin/voyage-essai',{"ouvert":True}); api('ada','ada-okonkwo','POST','/admin/voyage/inviter',{"email":"sacha@x.fr","niveau":"ensemble","duree":"30j","acces":"cles"})
  # --- visiteur : la bulle, Mina
  V=humain(b,'Visiteur',None,W,h,tel); V.goto(f"{U}/ada-okonkwo/"); V.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); V.wait_for_timeout(2500); voir(V,'station'); print('bouton',V.get_attribute('[data-testid=eqh-btn]','aria-label')); tap(V,'eqh-btn'); V.wait_for_timeout(1800); voir(V,'mina-bonjour'); T0=V.inner_text('[data-testid=eqh-bulle]'); print(T0[:500]); ok('Mina accueille','Mina' in T0 or 'MINA' in T0)
  l=V.locator('[data-testid=eqh-bulle] button',has_text='Qui êtes-vous')
  if not l.count(): l=V.locator('[data-testid=eqh-bulle] button',has_text='êtes')
  print('q',l.count()); (l.first.tap if tel else l.first.click)(); V.wait_for_timeout(3500); t=V.inner_text('[data-testid=eqh-bulle]'); print('QUI :',t[:400]); voir(V,'mina-qui')
  # --- Sacha voyage vers Ada
  S=humain(b,'Sacha','sacha',W,h,tel); os_(S,'sacha-levy'); tap(S,'nxos-dock-geste-voyage'); S.wait_for_timeout(1500); voir(S,'voyage')
  tap(S,'vo-passeport'); voir(S,'passeport'); tap(S,'vo-visiteurs'); voir(S,'visiteurs'); tap(S,'vo-inviter'); voir(S,'inviter'); S.keyboard.press('Escape'); S.wait_for_timeout(500)
  if S.locator('[aria-label=Fermer]:visible').count(): S.locator('[aria-label=Fermer]:visible').first.click(); S.wait_for_timeout(400)
  tap(S,'vo-partir'); S.wait_for_timeout(600); print('cartes',S.evaluate("()=>[...document.querySelectorAll('[data-testid^=vg-],[data-testid^=vt-]')].map(e=>e.dataset.testid)")[:20]); tap(S,'vg-ada-okonkwo'); S.wait_for_timeout(1200); voir(S,'guichet'); S.evaluate("()=>document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTo(0,9999)})"); voir(S,'guichet-bas'); print(S.evaluate("()=>[...document.querySelectorAll('.vue button')].map(e=>e.innerText.trim().slice(0,40)+'#'+(e.dataset.testid||''))"))
  # le menu de la Station : la même page
  S.goto(U+'/sacha-levy/voyage'); S.wait_for_selector('[data-testid=voyage-terminal] nav'); S.wait_for_timeout(1500); voir(S,'voyage-menu')
  # --- bulle du créateur
  A=humain(b,'Ada','ada',W,h,tel); os_(A,'ada-okonkwo'); tap(A,'nxos-dock-rei'); voir(A,'bulle1'); print('modes',A.locator('[data-testid=bulle-modes]').count(),A.locator('[data-testid=equipe-choix]').count())
  if A.locator('[data-testid=bm-equipe]').count(): tap(A,'bm-equipe'); voir(A,'bulle-equipe'); tap(A,'ch-ines'); A.wait_for_timeout(2500); voir(A,'ines'); tap(A,'fi-mina'); A.wait_for_timeout(2500); voir(A,'mina'); tap(A,'bm-messages'); voir(A,'bulle-messages')
  A.goto(U+'/ada-okonkwo/'); A.wait_for_selector('[data-testid=eqh-btn]'); A.wait_for_timeout(2500); tap(A,'eqh-btn'); voir(A,'station-bulle')
  b.close()
print(len(ERR),'erreurs')
