from base import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); S=page(b,'Sacha','sacha'); L=page(b,'Lina',tel=True)
  api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True}); api('sacha','sacha-levy','PUT','/admin/voyage-essai',{"ouvert":True})
  it=api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Le phare","kind":"document","content":"<h2>Scène 1</h2><p>La mer monte.</p><p>Ilé allume la lampe.</p>","tags":[]}); print('fiche',it.get('id'))
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
  # Ada invite Sacha par son compte, depuis l'écran
  os_(A,'ada-okonkwo'); A.evaluate("document.querySelector('[data-testid=cp-bouton]').click()"); A.wait_for_timeout(1500); T(A,'cp-inviter')
  T(A,'iv-avec'); A.fill('[data-testid=iv-nom]','sacha@x.fr'); T(A,'iv-suite'); T(A,'iv-tout'); T(A,'iv-cles'); T(A,'iv-delivrer'); A.wait_for_selector('text=Terminer'); A.wait_for_timeout(800); shot(A,'s0'); A.get_by_text('Terminer').click()
  # Sacha voyage depuis son terminal, par l'accès rapide
  S.goto(U+'/sacha-levy/voyage'); S.wait_for_selector('[data-testid=vt-rapide-ada-okonkwo]',timeout=40000); S.wait_for_timeout(1200); shot(S,'s1'); T(S,'vt-rapide-ada-okonkwo'); S.wait_for_selector('[data-testid=vt-direct]'); S.wait_for_timeout(2000); shot(S,'s2')
  L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); L.wait_for_timeout(1500); ok('Lina voit Ada et Sacha','Sacha' in L.inner_text('[data-testid=vt-direct]') and 'Ada' in L.inner_text('[data-testid=vt-direct]'))
  # écrire à plusieurs : la même page de l'Atelier d'Ada
  for g in (S,L): T(g,'vt-og-ensemble'); g.wait_for_timeout(1200); T(g,'pg-item-'+it['id']); g.wait_for_selector('[data-testid=pg] .pg-bloc')
  S.wait_for_timeout(600); bl=S.locator('.pg-bloc [contenteditable]'); bl.nth(1).click(); S.keyboard.press('End'); S.keyboard.type(' Le vent se lève.',delay=40); S.wait_for_timeout(300); mi=L.inner_text('.pg-corps'); shot(L,'s3'); shot(S,'s4')
  ok('Lina lit Sacha en direct','Le vent se lève' in mi); ok('et voit que Sacha écrit','Sacha Levy écrit' in mi)
  L.locator('.pg-bloc [contenteditable]').last.click(); L.keyboard.press('End'); L.keyboard.type(' Une ombre passe.',delay=40); L.keyboard.press('Enter'); L.wait_for_timeout(700); L.keyboard.type('Elle connaît ce pas.',delay=30); L.wait_for_timeout(1200); mi=S.inner_text('.pg-corps'); ok('Sacha lit Lina, et son nouveau passage','Une ombre passe' in mi and 'Elle connaît ce pas' in mi)
  c=next(x for x in api('ada','ada-okonkwo','GET','/atelier/bootstrap')['items'] if x['id']==it['id'])['content']; print(c); ok("l'Atelier d'Ada a tout",all(x in c for x in ('<h2>Scène 1</h2>','Le vent se lève','Une ombre passe','Elle connaît ce pas')))
  T(S,'pg-fermer'); T(L,'pg-fermer'); A.wait_for_timeout(500); shot(A,'s5')
  # les mots
  T(L,'vt-og-ecrire'); L.wait_for_selector('[data-testid=mot-ecrire]'); L.get_by_text('Dessiner',exact=True).click(); bx=L.locator('[data-testid=mot-dessin]').bounding_box(); L.locator('[data-testid=mot-dessin]').scroll_into_view_if_needed(); bx=L.locator('[data-testid=mot-dessin]').bounding_box()
  L.mouse.move(bx['x']+40,bx['y']+60); L.mouse.down(); [L.mouse.move(bx['x']+40+i*5,bx['y']+60+30*((i%8)/8)) for i in range(30)]; L.mouse.up(); L.fill('[data-testid=mot-texte]','Ne lâche rien, bon courage'); shot(L,'s6'); T(L,'mot-poser'); L.wait_for_selector('.mot-fait'); L.wait_for_timeout(700); shot(L,'s7')
  T(S,'vt-og-ecrire'); T(S,'mot-m-holo'); S.fill('[data-testid=mot-texte]','Ta planche 12 est folle'); S.wait_for_timeout(300); shot(S,'s8'); T(S,'mot-poser'); S.wait_for_selector('.mot-fait')
  # la discussion, à trois
  T(S,'vt-discuter'); S.wait_for_timeout(1500); shot(S,'s9'); T(S,'cp-fil-tous') if S.locator('[data-testid=cp-fil-tous]').count() else None; S.fill('[data-testid=cp-texte]','Salut vous deux !'); T(S,'cp-envoyer'); S.wait_for_timeout(500)
  t=time.time(); A.wait_for_selector('text=Salut vous deux',timeout=15000); print('message chez Ada en',round(time.time()-t,2)); shot(A,'s10'); T(L,'vt-discuter'); L.wait_for_timeout(1500); T(L,'cp-fil-tous'); L.wait_for_timeout(900); L.fill('[data-testid=cp-texte]','Coucou Sacha, ta maquette ?'); T(L,'cp-envoyer'); S.wait_for_selector('text=ta maquette ?'); ok('la discussion à trois',True); L.wait_for_timeout(500); shot(L,'s11'); T(L,'cp-fermer'); T(S,'cp-fermer')
  b.close()
print(len(ERR),'erreurs')
