# l'invitée sur son téléphone, écran par écran
from base import *
TH=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); L=page(b,'Lina',tel=True)
  if TH: L.context.add_init_script("try{localStorage.setItem('sx_theme','%s')}catch(e){}"%TH)
  mq=api('ada','ada-okonkwo','POST','/maquettes',{"titre":"Marée basse"}); v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"sonne"}); os_(A,'ada-okonkwo'); n=[0]
  def s(t): n[0]+=1; shot(L,f'g{n[0]:02d}'); print(n[0],t, L.evaluate("()=>document.elementsFromPoint(26,776).slice(0,2).map(x=>x.tagName+'.'+x.className)"))
  L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vv-papier]',timeout=40000); L.wait_for_timeout(900); s('papier')
  T(L,'vv-tamponner'); L.wait_for_timeout(900); s('tampon'); T(L,'vv-entrer'); L.wait_for_timeout(1200); s('embarquement'); L.wait_for_selector('[data-testid=vt-sonner]',timeout=30000); L.wait_for_timeout(3500); s('porte'); T(L,'vt-sonner'); L.wait_for_timeout(1200); s('sonne'); A.wait_for_selector('[data-testid=cp-sonne]',timeout=30000); T(A,'cp-ouvrir'); L.wait_for_selector('[data-testid=vt-direct]',timeout=20000); L.wait_for_timeout(1500); s('dedans')
  for k in ('ecrire','ensemble'): L.wait_for_selector('[data-testid=vt-og-'+k+']'); T(L,'vt-og-'+k); L.wait_for_timeout(900); s(k); T(L,'vt-accueil'); L.wait_for_timeout(300) 
  L.evaluate("scrollTo(0,9999)"); L.wait_for_timeout(300); s('ensemble bas'); T(L,'vt-discuter'); L.wait_for_timeout(900); s('discussion'); T(L,'cp-fermer')
  A.wait_for_selector('.h-cp.monde',timeout=30000); T(A,'cp-bouton'); T(A,'cp-montrer'); T(A,'cp-fermer'); L.wait_for_selector('[data-testid=vt-regarder]',timeout=20000); L.evaluate("scrollTo(0,0)"); L.wait_for_timeout(800); s('ecran propose'); T(L,'vt-regarder'); L.wait_for_selector('.cp-rep:not(.attend) iframe',timeout=30000); L.wait_for_timeout(1500); s('ecran')
  L.reload(); L.wait_for_selector('[data-testid=vt-direct]',timeout=40000); L.wait_for_timeout(1200); s('retour')
  b.close()
print(len(ERR),'erreurs')
