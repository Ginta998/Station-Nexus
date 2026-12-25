from neu import *
LONG="https://une-adresse-vraiment-tres-longue-pour-un-lien-de-partage.stationexus.store/ada-okonkwo/beta/abcdefghijklmnopqrstuvwxyz0123456789"
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); W=TAILLE; tel=W<900; A=humain(b,'Ada','ada',W,780 if tel else 900,tel)
  api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True}); api('ada','ada-okonkwo','POST','/admin/voyage/inviter',{"email":"sacha@x.fr","niveau":"ensemble","duree":"30j","acces":"cles"})
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); H={'X-Visa':v['cle']}; api(None,'ada-okonkwo','POST','/voyage/tampon',{},H)
  api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Les heures bleues et la très longue histoire de la gardienne du phare","kind":"document","content":"<p>La mer monte.</p>","fields":{"manuscrit":{"v":2,"kind":"livre","plan":[],"goal":0,"daily":0,"stats":{}}}}); api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Le phare","kind":"document","content":"<p>La mer monte.</p>","tags":[]})
  import io; from PIL import Image, ImageDraw
  def png(i):
    im=Image.new('RGB',(900,1300),(30+i*20,70,140-i*12)); d=ImageDraw.Draw(im); d.rectangle((60,60,840,600),fill=(230,220,200)); d.rectangle((60,650,840,1240),fill=(200,120,60)); o=io.BytesIO(); im.save(o,'PNG'); return o.getvalue()
  C=api('ada','ada-okonkwo','POST','/creations',{"title":"La gardienne","category":"manga","launch_type":"chapters","brouillon":True,"sens_lecture":"rtl","chapters":[{"title":"Chapitre 1","content":""}]}); print('bd',C.get('id'),C.get('_'),C.get('d')); ch=C['chapters'][0]['id']
  r=A.request.post(f"{L0}/api/~ada-okonkwo/creations/{C['id']}/chapters/{ch}/planches",headers={"Authorization":"Bearer "+J['ada']},multipart={"mode":"ajouter","files":{"name":"p1.png","mimeType":"image/png","buffer":png(1)}}); print(r.status,r.text()[:120]); A.request.post(f"{L0}/api/~ada-okonkwo/creations/{C['id']}/chapters/{ch}/planches",headers={"Authorization":"Bearer "+J['ada']},multipart={"mode":"ajouter","files":{"name":"p2.png","mimeType":"image/png","buffer":png(4)}})
  api('ada','ada-okonkwo','POST','/creations',{"title":"Aube sur Lagos","category":"manga","launch_type":"info"})
  os_(A,'ada-okonkwo'); voir(A,'bureau'); print('dock',A.evaluate("()=>[...document.querySelectorAll('[data-testid=nxos-dock] button')].map(b=>b.innerText.trim()||b.getAttribute('aria-label'))"))
  # P.P
  tap(A,'nxos-dock-geste-promouvoir'); voir(A,'pp')
  for t in ('geste-envoyer','geste-envoyer-qui'):
    if A.locator(f'[data-testid={t}]').count(): tap(A,t); break
  else: A.get_by_text("Envoyer à quelqu'un").first.click()
  A.wait_for_selector('.fg button'); voir(A,'envoyer'); A.locator('.env').evaluate("e=>e.scrollIntoView({block:'end'})"); voir(A,'envoyer-bas'); A.locator('.env h1').scroll_into_view_if_needed(); ok('Lina ou Sacha dans le titre','Envoyer à' in A.inner_text('.env h1')); tap(A,'env-lina'); ok('Lina choisie',A.inner_text('.env h1')=='Envoyer à Lina'); print([x.replace(chr(10),' | ') for x in A.locator('.fg button').all_inner_texts()])
  tap(A,'.fg button:has-text("La gardienne")'); A.wait_for_selector('[data-testid=li-partir]',timeout=30000); ok('les deux planches sont là',A.locator('.li-im img').count()==2); voir(A,'planches'); A.fill('[data-testid=li-mot]','Dis-moi ce que tu en penses'); tap(A,'li-partir'); A.wait_for_timeout(2500); voir(A,'planches-parties'); ok('dans la discussion','La gardienne' in A.inner_text('.cp-fil')); ok('prévenir proposé','Prévenir Lina' in A.inner_text('body'))
  # chez Lina, qui n'a pas de Station : elle ouvre son lien
  L=humain(b,'Lina',None,W,780 if tel else 900,tel); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_timeout(3500); voir(L,'lina-arrive'); print('pastille',L.evaluate("()=>[...document.querySelectorAll('.cp-n')].map(e=>e.innerText)"))
  ok('Lina voit tout de suite ce qui est arrivé','La gardienne' in L.inner_text('[data-testid=vt-recu]')); tap(L,'vt-recu'); L.wait_for_timeout(1500); voir(L,'lina-planches')
  A.locator('.cp-fil').first.wait_for(); A.reload(); A.wait_for_selector('[data-testid=nxos-dock]'); A.wait_for_timeout(6000); tap(A,'nxos-dock-geste-promouvoir'); A.wait_for_timeout(800)
  if not A.locator('.env').count(): tap(A,'geste-gens')
  tap(A,'env-lina'); A.wait_for_timeout(1500); ok('Ada voit que Lina a ouvert','Vu' in A.inner_text('.env-d')); A.locator('.env').evaluate("e=>e.scrollIntoView({block:'end'})"); voir(A,'deja-envoye'); A.fill('[data-testid=env-message]','Coucou Lina'); tap(A,'env-dire'); A.wait_for_timeout(1200); voir(A,'message-parti')

  tap(A,'nxos-dock-geste-promouvoir') if False else None
  # quelqu'un de nouveau
  A.keyboard.press('Escape'); A.reload(); A.wait_for_selector('[data-testid=nxos-dock]'); A.wait_for_timeout(6000); tap(A,'nxos-dock-geste-promouvoir'); 
  for _ in range(6):
    if A.locator('[data-testid=geste-envoyer]').count() or A.locator('text=Annoncer à la une').count(): break
    tap(A,'geste-retour')
  if not A.locator('.env').count(): tap(A,'geste-gens')
  tap(A,'env-autre'); voir(A,'autre'); A.fill('[data-testid=env-prenom]','Marie-Antoinette de la Tour'); tap(A,'env-suite'); voir(A,'neuf-quoi'); tap(A,'[data-testid^=geste-r-]'); voir(A,'neuf-final'); tap(A,'env-envoyer'); A.wait_for_selector('.env-ok'); voir(A,'neuf-pret'); tap(A,'env-lien'); voir(A,'neuf-copie')
  # partager à tous
  A.reload(); A.wait_for_selector('[data-testid=nxos-dock]'); A.wait_for_timeout(6000); tap(A,'nxos-dock-geste-promouvoir'); A.wait_for_timeout(600)
  for _ in range(6):
    if A.locator('text=Partager à tous').count(): break
    tap(A,'geste-retour')
  A.locator('text=Partager à tous').first.click(); voir(A,'partager'); c=A.locator('.pl-c,.es,.gs-deux').count(); print('blocs',c); A.evaluate("()=>{const e=document.querySelector('.gs')||document.scrollingElement;e.scrollTo(0,9999)}"); voir(A,'partager-bas')
  # toutes les pages du dock
  for d in ('nxos-dock-geste-creer','nxos-dock-geste-publier','nxos-dock-tout','nxos-dock-geste-comptes','nxos-dock-geste-voyage','nxos-dock-rei'):
    if A.locator(f'[data-testid={d}]').count(): tap(A,d); A.wait_for_timeout(1200); voir(A,d[10:]); d=='nxos-dock-tout' and (tap(A,'nxos-tout-fermer') if A.locator('[data-testid=nxos-tout-fermer]:visible').count() else A.keyboard.press('Escape'),A.wait_for_timeout(600))
    else: print('absent',d)
  b.close()
print(len(ERR),'erreurs')
