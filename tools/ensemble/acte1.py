from base import *
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); A=page(b,'Ada','ada'); L=page(b,'Lina',tel=True)
  os_(A,'ada-okonkwo'); T(A,'nxos-dock-geste-promouvoir'); T(A,'geste-gens'); A.wait_for_timeout(700); shot(A,'a1'); T(A,'geste-visa'); A.wait_for_timeout(700); shot(A,'a2'); T(A,'iv-sans'); A.fill('[data-testid=iv-nom]','Lina'); T(A,'iv-suite'); A.wait_for_timeout(500); shot(A,'a3'); T(A,'iv-tout'); A.wait_for_timeout(400); T(A,'iv-sonne'); A.wait_for_timeout(500); shot(A,'a4'); T(A,'iv-delivrer'); A.wait_for_selector('[data-testid=iv-copier]'); A.wait_for_timeout(900); shot(A,'a5')
  lien=A.get_attribute('[data-testid=iv-copier]','data-lien'); print(lien[:70]); open('/tmp/lien','w').write(lien); A.get_by_text('Terminer').click(); A.keyboard.press('Escape'); A.wait_for_timeout(800)
  L.goto(lien); L.wait_for_selector('[data-testid=vv-papier]',timeout=40000); L.wait_for_timeout(1500); shot(L,'l1'); T(L,'vv-tamponner'); L.wait_for_timeout(900); shot(L,'l2'); T(L,'vv-entrer'); L.wait_for_selector('[data-testid=vt-sonner]'); L.wait_for_timeout(3500); shot(L,'l3'); T(L,'vt-sonner'); L.wait_for_timeout(1500); shot(L,'l4')
  t=time.time(); A.wait_for_selector('[data-testid=cp-sonne]',timeout=30000); print('sonnette en',round(time.time()-t,1),'s'); A.wait_for_timeout(700); shot(A,'a6'); T(A,'cp-ouvrir-ecran')
  L.wait_for_selector('[data-testid=vt-direct]'); L.wait_for_selector('[data-testid=vt-regarder]',timeout=30000); L.wait_for_timeout(1200); shot(L,'l5'); A.wait_for_timeout(500); shot(A,'a7'); t=time.time(); T(L,'vt-regarder'); L.wait_for_selector('.cp-rep:not(.attend) iframe',timeout=30000); print('écran en',round(time.time()-t,1),'s'); L.wait_for_timeout(4000); shot(L,'l6')
  # en direct : Ada ouvre Créer, Lina le voit
  T(A,'nxos-dock-geste-creer'); L.wait_for_timeout(1800); vu=L.evaluate("()=>[...document.querySelectorAll('.cp-rep iframe')].pop().contentDocument.body.innerText"); ok('Lina voit la page Créer s\'ouvrir','Que veux-tu créer' in vu or 'Écrire' in vu); ok('aucun jeton chez Lina','eyJ' not in L.evaluate("()=>[...document.querySelectorAll('.cp-rep iframe')].pop().contentDocument.documentElement.outerHTML")); shot(L,'l7'); shot(A,'a8')
  b.close()
print(len(ERR),'erreurs')
