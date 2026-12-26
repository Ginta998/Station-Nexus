from base import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); L=page(b,'Lina',W=(820,1180))
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
  mq=api('ada','ada-okonkwo','POST','/maquettes',{"titre":"Essai"})
  for g in (A,L): g.context.add_init_script("try{localStorage.setItem('sx_theme','%s')}catch(e){}"%(sys.argv[1] if len(sys.argv)>1 else 'cozy'))
  A.evaluate if 0 else None; n=[0,0]
  A.on('request',lambda r:n.__setitem__(0,n[0]+len(r.post_data_buffer or b'')) if '/salle/ecran' in r.url and r.method=='POST' else None)
  os_(A,'ada-okonkwo'); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); L.wait_for_timeout(1500); shot(L,'k1'); A.wait_for_selector('.rei-b.gens .la',timeout=30000); T(A,'cp-bouton'); A.wait_for_timeout(900); shot(A,'k2'); T(A,'cp-montrer'); T(A,'cp-fermer'); T(L,'vt-regarder'); L.wait_for_selector('.cp-rep:not(.attend) iframe',timeout=30000); L.wait_for_timeout(2500); shot(L,'k3'); print('premier écran',n[0]//1024,'Ko')
  a=n[0]; A.wait_for_timeout(10000); print('au repos',round((n[0]-a)/10240,1),'Ko/s')
  # latence : Ada écrit une classe sur sa page, quand Lina la voit-elle ?
  D=[]
  for i in range(6):
    A.evaluate(f"()=>{{document.body.setAttribute('data-ping','{i}');}}"); t=time.time()
    while L.evaluate("()=>[...document.querySelectorAll('.cp-rep:not(.attend) iframe')].pop()?.contentDocument.body.getAttribute('data-ping')")!=str(i) and time.time()-t<5: pass
    D.append(round((time.time()-t)*1000)); A.wait_for_timeout(300)
  print('retard (ms)',D); T(L,'cp-ecran-fermer')
  A.evaluate("window.dispatchEvent(new CustomEvent('nx-cote',{detail:'maquettes'}))"); A.wait_for_timeout(1500); T(A,'mq-'+mq['id']); A.wait_for_timeout(900); shot(A,'k4'); T(A,'nxos-dock-geste-publier'); T(A,'pub-ti-partager'); T(A,'geste-gens'); T(A,'geste-visa'); T(A,'iv-sans'); A.fill('[data-testid=iv-nom]','Omar'); T(A,'iv-suite'); T(A,'iv-tout'); T(A,'iv-cles'); A.wait_for_timeout(700); shot(A,'k5')
  T(L,'vt-og-ensemble'); T(L,'pg-neuve'); L.wait_for_selector('[data-testid=pg] [contenteditable]'); L.locator('[data-testid=pg] [contenteditable]').first.click(); L.keyboard.type('Une page neuve, à deux.'); L.wait_for_timeout(800); shot(L,'k6')
  b.close()
print(len(ERR),'erreurs')
