# l'invitée sur son téléphone, écran par écran
from base import *
TH=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); L=page(b,'Lina',tel=True)
  if TH: L.context.add_init_script("try{localStorage.setItem('sx_theme','%s')}catch(e){}"%TH)
  mq=api('ada','ada-okonkwo','POST','/maquettes',{"titre":"Marée basse"}); v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"sonne"}); os_(A,'ada-okonkwo'); n=[0]
  def s(t): n[0]+=1; shot(L,f'g{n[0]:02d}'); print(n[0],t, L.evaluate("()=>document.elementsFromPoint(26,776).slice(0,2).map(x=>x.tagName+'.'+x.className)"))
  L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vv-papier]',timeout=40000); L.wait_for_timeout(900); s('papier')
  T(L,'vv-tamponner'); L.wait_for_timeout(900); s('tampon'); T(L,'vv-entrer'); L.wait_for_selector('[data-testid=vt-sonner]',timeout=30000); L.wait_for_timeout(1200); s('porte'); T(L,'vt-sonner'); L.wait_for_timeout(1500); s('sonne'); A.wait_for_selector('[data-testid=cp-sonne]',timeout=30000); T(A,'cp-ouvrir'); L.wait_for_selector('.pte.ouvre',timeout=20000); L.wait_for_timeout(480); s('ouvre'); L.wait_for_selector('.pte',state='detached',timeout=8000); L.wait_for_selector('[data-testid=vt-discuter]'); L.wait_for_timeout(500); s('dedans')
  for k in ('ecrire','ensemble'): L.wait_for_selector('[data-testid=vt-og-'+k+']'); T(L,'vt-og-'+k); L.wait_for_timeout(900); s(k); T(L,'vt-accueil'); L.wait_for_timeout(300) 
  L.evaluate("scrollTo(0,9999)"); L.wait_for_timeout(300); s('ensemble bas'); T(L,'vt-discuter'); L.wait_for_timeout(900); s('discussion'); T(L,'cp-fermer')
  A.wait_for_selector('.rei-b.gens .la',timeout=30000); T(A,'cp-bouton'); T(A,'cp-montrer'); T(A,'cp-fermer'); L.wait_for_selector('[data-testid=vt-regarder]',timeout=20000); L.evaluate("scrollTo(0,0)"); L.wait_for_timeout(800); s('ecran propose'); T(L,'vt-regarder'); L.wait_for_selector('.cp-rep:not(.attend) iframe',timeout=30000); L.wait_for_timeout(1500); s('ecran')
  L.reload(); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); L.wait_for_timeout(1200); s('retour')
  # les autres états, et le grand écran
  for i,(g,w) in enumerate((('non',(390,844)),('fermee',(1440,900)),('fermee',(844,390)))):
    x=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Zoé","niveau":"ensemble","duree":"30j","acces":"sonne"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':x['cle']}); Z=page(b,'Zoé',W=w)
    if g=='non': api(None,'ada-okonkwo','POST','/voyage/sonner',{},{'X-Visa':x['cle']}); api('ada','ada-okonkwo','POST',f"/admin/voyage/{x['id']}/porte",{"ouvrir":False})
    Z.goto(f"{U}/ada-okonkwo/voyage/v/{x['cle']}"); Z.wait_for_selector('.pte'); Z.wait_for_timeout(1500); shot(Z,f'z{i}')
  y=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Omar","niveau":"ensemble","duree":"30j","acces":"cles"}); Z.goto(f"{U}/ada-okonkwo/voyage/v/{y['cle']}"); Z.wait_for_selector('[data-testid=vv-tamponner]'); T(Z,'vv-tamponner'); T(Z,'vv-entrer'); Z.wait_for_selector('.pte.ouvre',timeout=8000); Z.wait_for_selector('.pte',state='detached',timeout=5000); ok('avec les clés, la porte s ouvre seule',True)
  b.close()
print(len(ERR),'erreurs')
