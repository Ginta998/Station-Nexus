# de l'idée au public : Ada écrit, prépare la page, choisit une date, l'œuvre sort seule, Lina la voit ; puis promouvoir, retirer. Sur téléphone et ordinateur.
from base import *
from datetime import datetime,timedelta,timezone
G="nxos-dock-geste-"
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); M=page(b,'AdaTel','ada',tel=True); L=page(b,'Lina',tel=True)
  ms=api('ada','ada-okonkwo','POST','/atelier/items',{"kind":"document","title":"Les heures bleues","fields":{"manuscrit":{"v":2,"kind":"livre","plan":[],"goal":0,"daily":0,"stats":{}}}}); print(ms.get('id'),ms.get('_'),ms.get('d'))
  sc=api('ada','ada-okonkwo','POST','/atelier/items',{"kind":"scene","title":"Scène 1","content":"<p>La nuit tombait sur Lagos.</p>","fields":{"ms":ms['id']}})
  ms['fields']['manuscrit']['plan']=[{"id":"c1","type":"chapter","title":"Chapitre 1"},{"id":sc['id'],"type":"scene","title":"Scène 1","status":"fini"}]; api('ada','ada-okonkwo','PUT','/atelier/items/'+ms['id'],{k:ms.get(k) for k in ('kind','title','content','fields','universe_id')})
  def tuile(g,t): g.wait_for_selector(f'.gs-t[data-testid^=pub-o-]:has-text("{t}")'); g.evaluate("t=>[...document.querySelectorAll('.gs-t[data-testid^=pub-o-]')].find(x=>x.innerText.includes(t)).click()",t); g.wait_for_selector('[data-testid=oeuvre-fiche]'); g.wait_for_timeout(1200)
  tx=lambda g:g.inner_text('[data-testid=oeuvre-fiche]')
  os_(M,'ada-okonkwo'); T(M,G+'publier'); M.wait_for_timeout(1500); shot(M,'x1'); tuile(M,'Les heures bleues'); shot(M,'x2'); ok('reste : y mettre le chapitre','Y mettre le premier chapitre' in tx(M))
  cid=[x for x in api('ada','ada-okonkwo','GET','/creations') if x['title']=='Les heures bleues']; ok('une seule page, en brouillon',len(cid)==1 and cid[0]['brouillon']); cid=cid[0]['id']
  T(M,'fiche-brouillon'); M.wait_for_timeout(1500); ok('rien ne sort sans classification',[x for x in api('ada','ada-okonkwo','GET','/creations') if x['id']==cid][0]['brouillon']); shot(M,'x3'); M.go_back(); M.wait_for_timeout(1200); ok('retour : la page de l œuvre',M.locator('[data-testid=oeuvre-fiche]').count()==1)
  x=[x for x in api('ada','ada-okonkwo','GET','/creations') if x['id']==cid][0]; f=api('ada','ada-okonkwo','GET','/creations/'+cid); f['rating']='tp'; f['chapters']=[{'id':'k1','title':'Chapitre 1','content':'<p>La nuit tombait sur Lagos.</p>','rich':True}]; api('ada','ada-okonkwo','PUT','/creations/'+cid,f)
  T(M,'fiche-close'); M.wait_for_timeout(900); ok('fermer : Publier est resté dessous',M.locator('[data-testid=nxos-geste-publier]').count()==1)
  os_(M,'ada-okonkwo'); T(M,G+'publier'); M.wait_for_timeout(1500); tuile(M,'Les heures bleues')
  M.fill('.of [data-testid=geste-tache]','Relire une dernière fois'); M.keyboard.press('Enter'); M.wait_for_timeout(900); ok('tâche reliée','Relire une dernière fois' in tx(M)); shot(M,'x4')
  T(M,'pub-choisir'); M.wait_for_timeout(300); shot(M,'x5'); T(M,'pub-dater'); M.wait_for_timeout(1500); ok('la date tient',"sort toute seule" in tx(M)); ok('Lina ne voit rien',not [x for x in api(None,'ada-okonkwo','GET','/creations') if x['id']==cid] and api(None,'ada-okonkwo','GET','/creations/'+cid).get('_')==404)
  T(M,'pub-choisir'); M.wait_for_timeout(300); T(M,'pub-annonce'); M.wait_for_timeout(200); shot(M,'x5'); T(M,'pub-dater'); M.wait_for_timeout(1500); shot(M,'x6'); ok('annoncée','Bientôt' in tx(M)); v=api(None,'ada-okonkwo','GET','/creations/'+cid); ok('Lina voit la page, pas le texte',v.get('coming_soon') and not v.get('chapters') and 'Lagos' not in json.dumps(v) and v['next_release']['unit']=='oeuvre')
  L.goto(f"{U}/ada-okonkwo/oeuvre/{cid}"); L.wait_for_timeout(6000); shot(L,'xl'); ok('compte à rebours',L.locator('[data-testid=nw-next]').count()==1)
  t0=datetime.now(timezone.utc)+timedelta(seconds=6); api('ada','ada-okonkwo','PUT',f'/creations/{cid}/sortie',{"le":t0.isoformat(),"annonce":True}); time.sleep(27)
  R=api(None,'ada-okonkwo','GET','/creations'); ok('elle est sortie seule',bool([x for x in R if x['id']==cid])); ok('et compte comme une sortie',bool([x for x in api(None,'ada-okonkwo','GET','/sorties')['recent'] if x['id']==cid and x['unit']=='oeuvre']))
  os_(A,'ada-okonkwo'); A.wait_for_timeout(1500); ok('Rei prévient',  'comme prévu' in A.evaluate("()=>localStorage.getItem('nx-os-notifs')||JSON.stringify({...localStorage})")); T(A,G+'publier'); A.wait_for_timeout(1500); shot(A,'x7'); tuile(A,'Les heures bleues'); shot(A,'x8'); T(A,'pub-connaitre'); A.wait_for_selector('[data-testid=geste-lien]'); A.wait_for_timeout(1500); shot(A,'x9'); T(A,'geste-une-c'); A.wait_for_timeout(5000); ok('annonce ouverte',A.locator('[data-testid=une-fermer]').count()==1)
  ok('annonce gardée',any(a.get('oeuvre')==cid for a in api(None,'ada-okonkwo','GET','/settings').get('une',{}).get('annonces',[])))
  os_(A,'ada-okonkwo'); A.evaluate("()=>window.__nxos.ouvrirApp('creations')"); A.wait_for_timeout(1200); ok('la cartouche mène à Publier',A.locator('[data-testid=nxos-geste-publier]').count()==1); tuile(A,'Les heures bleues'); T(A,'fiche-brouillon'); A.wait_for_timeout(600); ok('retirer demande confirmation',bool([x for x in api(None,'ada-okonkwo','GET','/creations') if x['id']==cid])); shot(A,'xc'); T(A,'fiche-retirer-oui'); A.wait_for_timeout(1500); ok('retirée',not [x for x in api(None,'ada-okonkwo','GET','/creations') if x['id']==cid]); T(A,'fiche-close'); A.wait_for_timeout(900)
  T(A,'pub-v-detail'); A.wait_for_timeout(2500); shot(A,'xa'); ok('le détail s ouvre',A.locator('[data-testid=atelier-publish]').count()==1)
  b.close()
print(len(ERR),'erreurs')
