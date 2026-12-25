from base import *
def theme(g,t): g.context.add_init_script("try{localStorage.setItem('sx_theme','%s')}catch(e){}"%t)
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada tél','ada',tel=True); L=page(b,'Lina',W=(1440,900)); O=page(b,'Omar',tel=True)
  api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True})
  sc=api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Scène","kind":"note","content":"<p>Il pleuvait sur le port.</p>","fields":{"scene":True}})
  ms=api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Le roman d'Ada","kind":"document","content":"","fields":{"manuscrit":{"kind":"livre","plan":[{"id":"c1","type":"chapter","title":"Chapitre un"},{"id":sc['id'],"type":"scene","title":"S1"}]}}})
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"sonne"}); o=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Omar","niveau":"notes","duree":"7j","acces":"cles","oeuvre":ms['id']})
  for x in (v,o): api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':x['cle']})
  O.goto(f"{U}/ada-okonkwo/voyage/v/{o['cle']}"); O.wait_for_selector('[data-testid=vt-oeuvre]',timeout=40000); O.wait_for_timeout(1000); shot(O,'n1'); ok('Omar lit le manuscrit, et lui seul','Il pleuvait sur le port' in O.inner_text('[data-testid=vt-oeuvre]'))
  os_(A,'ada-okonkwo'); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-sonner]',timeout=40000)
  # personne ne répond tout de suite : un mot sur la porte
  T(L,'vt-mot-porte'); L.fill('[data-testid=mot-texte]','Je repasse ce soir'); T(L,'mot-poser'); L.wait_for_selector('.mot-fait'); T(L,'vt-sonner'); A.wait_for_selector('[data-testid=cp-sonne]',timeout=30000); A.wait_for_timeout(700); shot(A,'n2'); A.get_by_text('Pas maintenant').click(); L.wait_for_selector('.p-non',timeout=20000); shot(L,'n3'); ok('« Pas maintenant » arrive chez Lina',True)
  api('ada','ada-okonkwo','POST',f"/admin/voyage/{v['id']}/porte",{"ouvrir":True}); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000)
  # Ada, au téléphone, montre son écran à Lina sur ordinateur
  A.wait_for_selector('.h-cp.monde',timeout=30000); A.locator('.h-cp').click(); A.wait_for_timeout(900); shot(A,'n4'); T(A,'cp-montrer'); A.wait_for_timeout(400); T(A,'cp-fermer'); T(L,'vt-regarder'); L.wait_for_selector('.cp-rep:not(.attend) iframe',timeout=30000); L.wait_for_timeout(3000); shot(L,'n5'); shot(A,'n6'); T(A,'cp-arreter'); L.wait_for_selector('[data-testid=cp-ecran]',state='detached'); ok("Ada arrête : l'écran se ferme chez Lina",True)
  # le mot, du courrier au bureau
  A.goto(U+'/ada-okonkwo/voyage'); A.get_by_text('Arrivées').first.click(); A.wait_for_selector('.guichet-etat'); A.wait_for_timeout(900); A.screenshot(path='/tmp/v_n7.png',full_page=True); n=api('ada','ada-okonkwo','GET','/admin/voyage')['notes'][0]; A.evaluate("document.querySelectorAll('details.repli').forEach(d=>d.open=true)"); A.wait_for_timeout(500); A.locator('.mots-boite').scroll_into_view_if_needed(); shot(A,'n8'); T(A,'mot-bureau-'+n['id']); A.wait_for_timeout(800); os_(A,'ada-okonkwo'); A.wait_for_timeout(1500); W=A.locator('.mb'); ok('le mot est sur le bureau',W.count()>0); (W.first.scroll_into_view_if_needed() if W.count() else None); A.wait_for_timeout(700); shot(A,'n9')
  # thème clair
  theme(A,'hana'); theme(L,'hana'); b.close()
print(len(ERR),'erreurs')
