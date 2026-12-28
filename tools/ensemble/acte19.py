# travailler avec moi (client sans compte), crédits vivants, soutenir une fois, serveur lent ou en panne : un geste a toujours une réponse
from base import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); C=page(b,'Client',tel=True); S=page(b,'Sacha','sacha',tel=True)
  st='ada-okonkwo'; api('ada',st,'PUT','/settings',{**api('ada',st,'GET','/settings'),'name':'Ada'})
  C.goto(f"{U}/{st}/services"); C.wait_for_timeout(5000); ok('page fermée : le public le lit','ne prend pas de demandes' in C.inner_text('[data-testid=travailler-page]'))
  ok('demande refusée si fermée',api(None,st,'POST','/offres/demandes',{"nom":"X","message":"y"}).get('_')==409)
  api('ada',st,'PUT','/atelier/config',{"modules":["commandes","sorties","candid","stand","podcast","comptes"]}); os_(A,st)
  A.evaluate("()=>window.dispatchEvent(new CustomEvent('nx-etape',{detail:{g:'comptes',etape:'services'}}))"); A.wait_for_selector('[data-testid=nxos-geste-comptes] [data-testid=offres]'); A.wait_for_timeout(1500); shot(A,'w1')
  T(A,'sv-ajouter'); A.wait_for_timeout(700); shot(A,'w2'); T(A,'mt-dessin'); A.wait_for_timeout(400); T(A,'mt-x-2'); A.wait_for_timeout(700); ok('le nom vient du choix',A.input_value('[data-testid=ed-titre]')=='Une couverture')
  T(A,'ed-garder'); A.wait_for_timeout(300); ok('sans prix : dit','prix' in A.inner_text('.mc-err')); T(A,'ed-p-des'); A.fill('[data-testid=ed-montant]','200'); A.fill('[data-testid=ed-texte]','Une illustration peinte, en grand format, avec deux allers-retours.'); A.fill('[data-testid=ed-besoin]','Ton titre, ton histoire, la date de sortie')
  T(A,'ed-image'); A.wait_for_selector('[data-testid=choisir-fichier]',state='attached'); from PIL import Image as Im; Im.effect_noise((2400,1600),60).convert('RGB').save('/tmp/s.png'); A.set_input_files('[data-testid=choisir-fichier]','/tmp/s.png'); A.wait_for_timeout(3500); shot(A,'w3'); ok("l'image arrive",'journal-files' in (A.get_attribute('[data-testid=ed-carte] img','src') or '')); ok("elle s'affiche",A.evaluate("()=>document.querySelector('[data-testid=ed-carte] img').naturalWidth")==1800)
  T(A,'ed-garder'); A.wait_for_timeout(1500); ok('gardé, page encore fermée',not api('ada',st,'GET','/admin/offres')['page']['ouvert'] and A.locator('[data-testid=sv-mien-0]').count()==1); T(A,'sv-ouvert'); A.wait_for_timeout(1200); shot(A,'w3b'); ok('page ouverte',api(None,st,'GET','/offres')['ouvert'])
  C.goto(f"{U}/{st}/services"); C.wait_for_timeout(5000); shot(C,'w4'); ok('image vue par le public',C.evaluate("()=>document.querySelector('.sv-c img').naturalWidth")>0); C.click('.sv-c >> nth=0'); C.wait_for_timeout(900); shot(C,'w5'); T(C,'tv-envoyer'); C.wait_for_timeout(400); ok('vide : il le dit','prénom' in C.inner_text('.sv-err'))
  C.fill('[data-testid=tv-message]','Je sors mon premier roman en mars et je cherche une couverture.'); C.fill('[data-testid=tv-nom]','Nora'); C.fill('[data-testid=tv-mail]','nora@x.fr'); T(C,'tv-envoyer'); C.wait_for_selector('[data-testid=demande-ouvrir]'); C.wait_for_timeout(1500); shot(C,'w6'); lien=C.url; cle=lien.split('/')[-1]
  D=api('ada',st,'GET','/admin/offres')['demandes']; ok('demande reçue',len(D)==1 and D[0]['nom']=='Nora' and D[0]['neufs']==1 and D[0]['etat']=='nouvelle')
  n=api('ada',st,'GET','/notifications'); ok('Ada est prévenue','Nora' in json.dumps(n))
  def v(m,pth,b=None):
      r=urllib.request.Request(L0+f"/api/~{st}"+pth,method=m,data=json.dumps(b).encode() if b is not None else None,headers={"Content-Type":"application/json","X-Visa":cle})
      try: return json.load(urllib.request.urlopen(r))
      except urllib.error.HTTPError as e: return {"_":e.code}
  ok("le lien n'ouvre pas l'Atelier",all(v('GET',x).get('_') in (403,404,423) for x in ('/voyage/atelier','/voyage/porte','/salle/attendre','/salle/pages','/maquettes','/salle/messages?fil=tous')))
  ok("ni une autre discussion",v('GET','/salle/messages?fil=abc').get('_')==404); F=v('GET','/salle/fils'); ok('il ne voit que son fil',[x['fil'] for x in F['fils']]==[F['moi']])
  ok('absent des visas',not api('ada',st,'GET','/admin/voyage')['visas'])
  A.wait_for_timeout(1000); A.evaluate("()=>window.__nxos.ouvrirApp('commandes')"); A.wait_for_timeout(21000); shot(A,'w7'); T(A,'cm-'+D[0]['id']); A.wait_for_timeout(600); T(A,'cm-suite'); A.wait_for_timeout(2500); shot(A,'w8'); A.fill('.cp-ecrire textarea','Avec plaisir, raconte-moi ton histoire.'); T(A,'cp-envoyer'); A.wait_for_timeout(2000)
  ok('passée en discussion',api('ada',st,'GET','/admin/offres')['demandes'][0]['etat']=='parle')
  C.goto(lien); C.wait_for_timeout(8000); shot(C,'w9'); ok('Nora lit la réponse','raconte-moi ton histoire' in C.inner_text('body'))
  C.fill('.cp-ecrire textarea','Un phare, la nuit.'); T(C,'cp-envoyer'); C.wait_for_timeout(1500); ok('Ada la reçoit','Un phare' in json.dumps(api('ada',st,'GET','/salle/messages?fil='+D[0]['id'])))
  api('ada',st,'DELETE','/admin/offres/demandes/'+D[0]['id']); ok('retirée : le lien s éteint',v('GET','/salle/fils').get('_') in (403,404))
  # crédits
  w=api('ada',st,'POST','/creations',{"title":"Marée haute","category":"livre","brouillon":True,"rating":"tp","credits":[{"name":"Sacha","role":"Musique","station":"sacha-levy","ok":True,"adresse":"/volé"}]}); cid=w['id']
  ok('le navigateur ne décide pas du lien','ok' not in w['credits'][0]); ok('brouillon : rien ne part',api('sacha','sacha-levy','GET','/admin/credits')==[])
  api('ada','ada-okonkwo','PUT',f'/creations/{cid}/engagement',{"porno":False,"ia":False}); api('ada',st,'PUT',f'/creations/{cid}/brouillon',{"brouillon":False,"sortie":True}); R=api('sacha','sacha-levy','GET','/admin/credits'); ok('à la sortie, Sacha reçoit la demande',len(R)==1 and R[0]['titre']=='Marée haute'); ok('rien de public avant son accord',api(None,'sacha-levy','GET','/credits/ici')==[])
  ok('un autre ne répond pas à sa place',api('ada',st,'PUT','/admin/credits/'+R[0]['id'],{"oui":True}).get('_')==404)
  os_(S,'sacha-levy'); T(S,'nxos-dock-geste-publier'); S.wait_for_selector('[data-testid=credits-recus]'); S.wait_for_timeout(800); shot(S,'w10'); T(S,'credit-oui-'+R[0]['id']); S.wait_for_timeout(1500)
  ok("l'œuvre est chez Sacha",len(api(None,'sacha-levy','GET','/credits/ici'))==1); c=api(None,st,'GET','/creations/'+cid)['credits'][0]; ok('son nom mène chez lui',c.get('ok') and c['adresse'].endswith('/sacha-levy'))
  C.goto(f"{U}/sacha-levy/"); C.wait_for_selector('[data-testid=credits-ici]',timeout=30000); C.evaluate("()=>document.querySelector('[data-testid=credits-ici]').scrollIntoView({block:'center'})"); C.wait_for_timeout(900); shot(C,'w11')
  api('ada',st,'PUT',f'/creations/{cid}/brouillon',{"brouillon":True,"sortie":True}); ok('retirée : elle quitte aussi Sacha',api(None,'sacha-levy','GET','/credits/ici')==[])
  f=api('ada',st,'GET','/creations/'+cid+'?media=1'); f['credits']=[]; api('ada',st,'PUT','/creations/'+cid,f); ok('décrédité : oublié',api('sacha','sacha-levy','GET','/admin/credits')==[])
  # soutien
  C.goto(f"{U}/{st}/soutien"); C.wait_for_timeout(5000); shot(C,'w12'); ok('sans paiements : dit clairement',"pas encore ouvert" in C.inner_text('[data-testid=support-page]'))
  B=page(b,'VisiteurB','sacha',tel=True); B.goto(f"{U}/soutien"); B.wait_for_timeout(6000); shot(B,'w13')
  # la bibliothèque existe ; une adresse inconnue ramène à l'accueil
  B.goto(f"{U}/bibliotheque"); B.wait_for_timeout(4000); ok('bibliothèque',B.locator('[data-testid=ma-collection]').count()==1); B.goto(f"{U}/nimporte-quoi"); B.wait_for_timeout(4000); ok('adresse inconnue : dite','Station' in B.inner_text('body'))
  # serveur en panne puis lent
  A.route('**/admin/offres',lambda r: r.fulfill(status=502,body='x') if r.request.method=='PUT' else r.continue_()); os_(A,st); A.evaluate("()=>window.dispatchEvent(new CustomEvent('nx-etape',{detail:{g:'comptes',etape:'services'}}))"); A.wait_for_selector('[data-testid=sv-ouvert]'); A.click('[data-testid=sv-ouvert]'); A.wait_for_timeout(1500); ok('panne : dite',A.locator('[data-sonner-toast]').count()>0)
  H=[]; A.route('**/modules-data/candid',lambda r:H.append(r)); A.evaluate("()=>window.__nxos.ouvrirApp('candidatures')"); A.wait_for_timeout(2500); shot(A,'w14'); T(A,'nxos-dock-geste-publier'); A.wait_for_timeout(600); ok('page qui tarde : la Station reste vive',A.locator('[data-testid=nxos-geste-publier]').count()==1 and "s'ouvre" in A.inner_text('body')); T(A,'geste-retour'); [r.continue_() for r in H]; A.unroute('**/modules-data/candid'); A.wait_for_timeout(7000); shot(A,'w15')
  fr=[f for f in A.frames if '/candidatures/' in f.url]; ok('candidatures sans invention',bool(fr) and 'exemple' not in fr[0].inner_text('body').lower())
  for k in ('stand','podcasts','comptes'):
      A.evaluate("k=>window.__nxos.ouvrirApp(k)",k); A.wait_for_timeout(6000); shot(A,'w_'+k); fr=[f for f in A.frames if '/'+k+'/' in f.url]; t=fr[0].inner_text('body') if fr else ''; ok(k+' sans invention',bool(fr) and not any(x in t for x in ('Born X Burn','Angoulême','(exemple)','Phénix','Lucioles')))
  A.evaluate("()=>window.__nxos.ouvrirApp('sorties')"); A.wait_for_timeout(1500); ok('Sorties mène à Publier',A.locator('[data-testid=nxos-geste-publier]').count()==1)
  b.close()
print(len(ERR),'erreurs')
