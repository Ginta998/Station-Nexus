from neu import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=humain(b,'Ada','ada',390,800)
  A.add_init_script("localStorage.setItem('sx_theme','albatre');localStorage.setItem('sx_theme_srv',JSON.stringify({key:'albatre',theme:'albatre'}))")
  api('ada','ada-okonkwo','PUT','/admin/settings',{'theme':'albatre'}) if False else None
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
  api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Le phare","kind":"document","content":"<p>La mer monte.</p>","tags":[]})
  os_(A,'ada-okonkwo'); print(A.evaluate("()=>document.documentElement.dataset.theme")); voir(A,'bureau')
  tap(A,'nxos-dock-geste-publier'); tap(A,'pub-ti-partager'); voir(A,'pp'); tap(A,'geste-gens'); voir(A,'qui'); tap(A,'env-autre'); voir(A,'nouveau'); tap(A,'nv-retour'); tap(A,'env-lina'); A.wait_for_selector('.fg button'); voir(A,'envoyer'); tap(A,'.fg button'); voir(A,'texte'); tap(A,'li-partir'); A.wait_for_timeout(1500); voir(A,'parti')
  tap(A,'bm-equipe'); voir(A,'equipe'); tap(A,'ch-mina'); A.wait_for_timeout(2000); voir(A,'mina')
  A.reload(); A.wait_for_selector('[data-testid=nxos-dock]'); A.wait_for_timeout(5000); tap(A,'nxos-dock-geste-voyage'); A.wait_for_timeout(1500); voir(A,'voyage'); tap(A,'vo-visiteurs'); voir(A,'visiteurs'); tap(A,'vo-passeport'); voir(A,'passeport')
  b.close()
print(len(ERR),'erreurs')
