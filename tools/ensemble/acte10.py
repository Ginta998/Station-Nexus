# la Station est ouverte à tous ; l'Atelier a une porte. Se voir, s'inviter, se remercier, savoir qui est passé
from base import *
HOME='[data-testid=chez-porte]'
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); L=page(b,'Lina',tel=True); S=page(b,'Sacha','sacha'); L.hall=False
  api('ada','ada-okonkwo','POST','/maquettes',{"titre":"Marée basse"}); 
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"sonne"}); pid=v['id']
  os_(A,'ada-okonkwo')
  L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vv-papier]',timeout=40000); T(L,'vv-tamponner'); L.wait_for_timeout(700); T(L,'vv-entrer'); L.wait_for_selector('[data-testid=hall]'); L.wait_for_timeout(1500); shot(L,'h1'); ok('le hall propose la Station et l Atelier',L.locator('.hall>button').count()==2)
  T(L,'hall-station'); L.wait_for_selector(HOME,timeout=40000); L.wait_for_timeout(6000); L.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center'})",HOME); L.wait_for_timeout(900); shot(L,'h2'); ok('dans la Station, sans sonner','voyage' not in L.url); print(L.inner_text(HOME))
  A.wait_for_selector('text=Lina visite ta Station',timeout=40000); shot(A,'h3'); ok('Ada voit que Lina visite sa Station',True)
  T(A,'cp-bouton'); A.wait_for_timeout(700); shot(A,'h4'); T(A,f'cp-appeler-{pid}'); T(A,'cp-fermer'); L.wait_for_selector('[data-testid=chez-appel]',timeout=25000); L.wait_for_timeout(600); shot(L,'h5'); ok('Lina est invitée à entrer, sans sonner',True)
  T(L,'chez-entrer'); L.wait_for_selector('.pte.ouvre',timeout=15000); L.wait_for_selector('.pte',state='detached',timeout=8000); L.wait_for_selector('[data-testid=vt-direct]'); ok('la porte s ouvre devant elle',True)
  T(L,'vt-og-ecrire'); L.fill('[data-testid=mot-texte]','Ta dernière page m a bouleversée'); T(L,'mot-poser'); A.wait_for_selector('.mb',timeout=12000); A.wait_for_timeout(1500); A.locator('.mb').first.click(); T(A,'mot-merci'); A.wait_for_timeout(500); shot(A,'h6'); A.locator('.mf-x').click()
  L.wait_for_timeout(1500); L.goto(f"{U}/ada-okonkwo/"); L.wait_for_selector('text=te dit merci',timeout=40000); L.wait_for_timeout(500); shot(L,'h7'); ok('le merci revient à Lina',True)
  L.wait_for_selector(HOME); T(L,'chez-porte'); L.wait_for_selector('[data-testid=vh-mots]',timeout=30000); L.wait_for_timeout(3000); L.screenshot(path='/tmp/v_h8.png',full_page=True)
  # un compte, depuis son propre terminal
  api('ada','ada-okonkwo','POST','/admin/voyage/inviter',{"email":"sacha@x.fr","niveau":"notes","duree":"30j","acces":"sonne"}); S.goto(U+'/sacha-levy/voyage'); S.wait_for_selector('[data-testid=vt-rapide-ada-okonkwo]',timeout=40000); S.wait_for_timeout(1500); shot(S,'h9'); S.evaluate("document.querySelector('[data-testid=vt-rapide-ada-okonkwo]').click()"); S.wait_for_selector(HOME,timeout=60000); ok('Sacha arrive dans la Station d Ada (guichet fermé, invité)','/ada-okonkwo' in S.url and 'voyage' not in S.url); S.wait_for_timeout(6000); S.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center'})",HOME); S.wait_for_timeout(900); shot(S,'i1'); S.evaluate("s=>document.querySelector(s).click()",HOME); S.wait_for_selector('[data-testid=vt-sonner]',timeout=20000); ok('la sonnette est à la porte de l Atelier',True)
  # Ada s'absente ; on sonne, on laisse un mot ; elle rentre
  A.goto('about:blank'); A.wait_for_timeout(1000); api(None,'ada-okonkwo','POST','/salle/partir',{},{'X-Visa':v['cle']}); time.sleep(22); T(S,'vt-sonner'); S.wait_for_timeout(1500); api(None,'ada-okonkwo','POST','/voyage/notes',{"texte":"Je suis passée","style":"kraft"},{'X-Visa':v['cle']}); os_(A,'ada-okonkwo'); A.wait_for_selector('[data-testid=cp-sonne]',timeout=30000); A.get_by_role('button',name='Pas maintenant').click(); A.wait_for_selector('[data-testid=cp-passages]',timeout=15000); A.wait_for_timeout(700); shot(A,'i2'); x=A.inner_text('[data-testid=cp-passages]'); print(x.replace('\n',' | ')); ok('Ada voit qui est passé','Sacha' in x and 'a sonné' in x and 'Lina' in x)
  A.reload(); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000); ok('une seule fois',A.locator('[data-testid=cp-passages]').count()==0)
  # une créatrice sans visa découvre une Station : elle peut demander
  api('sacha','sacha-levy','PUT','/admin/voyage-essai',{"ouvert":True}); D=page(b,'Ada2','ada'); D.goto(U+'/sacha-levy/'); D.wait_for_selector(HOME,timeout=40000); print(D.inner_text(HOME)); D.evaluate("s=>document.querySelector(s).click()",HOME); D.wait_for_selector('[data-testid=chez-demander]'); D.fill('.ch-dem textarea','Ta musique me porte quand je dessine'); D.wait_for_timeout(500); shot(D,'i3'); T(D,'chez-demander'); D.wait_for_function("()=>document.querySelector('[data-testid=chez-porte]')?.innerText.includes('attend')",timeout=20000); q=api('sacha','sacha-levy','GET','/admin/voyage')['visas']; ok('la demande arrive chez Sacha',any(z['statut']=='demande' and 'dessine' in z['message'] for z in q))
  # un ami au travail
  os_(A,'ada-okonkwo'); S.goto(U+'/sacha-levy/atelier'); S.wait_for_selector('text=Ada Okonkwo est dans son Atelier',timeout=60000); shot(S,'i4'); ok('Sacha voit qu Ada travaille',True); S.get_by_role('button',name='Aller à sa porte').first.click(); S.wait_for_selector('.pte',timeout=60000); ok('et va droit à sa porte',True)
  # un inconnu
  N=page(b,'Inconnu',tel=True); N.goto(U+'/ada-okonkwo/'); N.wait_for_timeout(7000); ok('le public ne voit pas de porte',N.locator(HOME).count()==0); N.goto(U+'/ada-okonkwo/voyage/chez'); N.wait_for_selector('[data-testid=vv-fini]'); ok('et ne passe pas',True)
  b.close()
print(len(ERR),'erreurs')
