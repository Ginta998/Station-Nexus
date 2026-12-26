from neu import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); W=TAILLE; tel=W<900; h=780 if tel else 900
  for q,s in (('ada','ada-okonkwo'),('sacha','sacha-levy')): api(q,s,'PUT','/admin/voyage-essai',{"ouvert":True})
  print(api('ada','ada-okonkwo','PUT','/admin/voyage-arrivee',{"style":"pinceau"}).get('arrivee')); api('ada','ada-okonkwo','POST','/admin/voyage/inviter',{"email":"sacha@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"})
  S=humain(b,'Sacha','sacha',W,h,tel)
  def part(nom,ou):
    t=time.time(); S.wait_for_selector('.arr-fx',timeout=9000); S.wait_for_timeout(1100); S.screenshot(path=f'/tmp/n/{W}_{nom}.png'); ok(f'{nom} : l arrivée se joue','arr-pinceau' in S.locator('.arr-fx').get_attribute('class')); S.wait_for_function("o=>location.pathname.replace(/\\/$/,'')===o",arg=ou,timeout=20000); print('   ',round(time.time()-t,1),'s'); S.wait_for_timeout(2500); S.screenshot(path=f'/tmp/n/{W}_{nom}-b.png'); ok(f'{nom} : arrivé, rien ne reste devant',S.locator('.arr-fx').count()==0)
  def voyage(): os_(S,'sacha-levy'); T(S,'nxos-dock-geste-voyage'); S.wait_for_selector('[data-testid=vg-ada-okonkwo]'); S.wait_for_timeout(900)
  voyage(); tap(S,'vg-ada-okonkwo'); S.wait_for_selector('.controle',timeout=8000); ok('première fois : l embarquement en entier',True); part('1-premiere','/ada-okonkwo/voyage/chez')
  voyage(); tap(S,'vg-ada-okonkwo'); part('2-rapide','/ada-okonkwo/voyage/chez')
  voyage(); tap(S,'vg-ada-okonkwo'); S.wait_for_selector('.arr-fx'); S.wait_for_timeout(300); t=time.time(); S.locator('.arr-fx').click(); S.wait_for_function("()=>location.pathname.endsWith('/voyage/chez')"); ok(f'un toucher passe la cinématique ({time.time()-t:.1f}s)',time.time()-t<2)
  S.go_back(); S.wait_for_timeout(3000); ok('revenir en arrière : rien ne bloque',S.locator('.arr-fx').count()==0)
  # depuis la discussion
  api('ada','ada-okonkwo','POST','/salle/messages',{"fil":api('ada','ada-okonkwo','GET','/salle/fils')['fils'][1]['fil'],"texte":"Tu passes ?"}); S.goto(U+'/sacha-levy/salon'); S.wait_for_selector('[data-testid=liaison]'); S.wait_for_timeout(3000); S.locator('.cp-liste button:has(b:text-is("Ada Okonkwo"))').first.click(); S.wait_for_timeout(700); S.locator('[title="Aller à sa porte"]').click(); part('3-discussion','/ada-okonkwo/voyage/chez')
  # depuis une Station amie, sur l'accueil
  print(api('sacha','sacha-levy','PUT','/voyage/ma-station',{"amies":["ada-okonkwo"]}).get('d')); V=S; S.goto(U+'/sacha-levy/'); S.wait_for_timeout(4000)
  if S.locator('.sam-c').count(): S.locator('.sam-c').first.scroll_into_view_if_needed(); S.locator('.sam-c').first.click(); part('4-amie','/ada-okonkwo')
  else: print('pas de Station amie affichée')
  b.close()
print(len(ERR),'erreurs')
