# de l'idée au public : Ada écrit, prépare la page, choisit une date, l'œuvre sort seule, Lina la voit ; puis promouvoir, retirer. Sur téléphone et ordinateur.
from base import *
from datetime import datetime,timedelta,timezone
G="nxos-dock-geste-"
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); M=page(b,'AdaTel','ada',tel=True); L=page(b,'Lina',tel=True)
  ms=api('ada','ada-okonkwo','POST','/atelier/items',{"kind":"document","title":"Les heures bleues","fields":{"manuscrit":{"v":2,"kind":"livre","plan":[],"goal":0,"daily":0,"stats":{}}}}); print(ms.get('id'),ms.get('_'),ms.get('d'))
  sc=api('ada','ada-okonkwo','POST','/atelier/items',{"kind":"scene","title":"Scène 1","content":"<p>La nuit tombait sur Lagos.</p>","fields":{"ms":ms['id']}})
  ms['fields']['manuscrit']['plan']=[{"id":"c1","type":"chapter","title":"Chapitre 1"},{"id":sc['id'],"type":"scene","title":"Scène 1","status":"fini"}]; api('ada','ada-okonkwo','PUT','/atelier/items/'+ms['id'],{k:ms.get(k) for k in ('kind','title','content','fields','universe_id')})
  def tuile(g,t): g.wait_for_selector(f'.pb-g .gs-t:has-text("{t}")'); g.evaluate("t=>[...document.querySelectorAll('.pb-g .gs-t')].find(x=>x.innerText.includes(t)).click()",t); g.wait_for_selector('.pb-o'); g.wait_for_timeout(600)
  tx=lambda g:g.inner_text('.nxo-geste')
  os_(M,'ada-okonkwo'); T(M,G+'publier'); M.wait_for_timeout(1500); shot(M,'x1'); tuile(M,'Les heures bleues'); ok('chapitre écrit reconnu','Écrire le premier' not in tx(M)); T(M,'pub-r-page'); M.wait_for_selector('[data-testid=pub-publier]'); M.wait_for_timeout(800); shot(M,'x2'); ok('reste : y mettre le chapitre','Y mettre le premier chapitre' in tx(M))
  cid=[x for x in api('ada','ada-okonkwo','GET','/creations') if x['title']=='Les heures bleues']; ok('une seule page, en brouillon',len(cid)==1 and cid[0]['brouillon']); cid=cid[0]['id']
  T(M,'pub-r-chapitre'); M.wait_for_timeout(2500); shot(M,'x3'); d=M.locator('[data-testid=publish-go],[data-testid=pub-go],[data-testid=pd-go]'); print('fenêtre',M.evaluate("()=>[...document.querySelectorAll('[role=dialog] button')].filter(x=>x.offsetParent).map(x=>x.dataset.testid+':'+x.innerText.slice(0,30))"))
  T(M,'rating-tp'); M.locator('[role=dialog] input[type=checkbox]').first.check(); M.wait_for_timeout(300); T(M,'publish-go'); M.wait_for_timeout(3500); shot(M,'x4')
  x=[x for x in api('ada','ada-okonkwo','GET','/creations') if x['id']==cid][0]; ok('le chapitre est dans l œuvre',x['units_count']==1)
  M.fill('.pb-o [data-testid=geste-tache]','Relire une dernière fois'); M.keyboard.press('Enter'); M.wait_for_timeout(900); ok('tâche reliée','Relire une dernière fois' in tx(M))
  T(M,'pub-choisir'); T(M,'pub-dater'); M.wait_for_timeout(1500); shot(M,'x5'); ok('la date tient',"Sort " in tx(M)); ok('Lina ne voit rien',not [x for x in api(None,'ada-okonkwo','GET','/creations') if x['id']==cid] and api(None,'ada-okonkwo','GET','/creations/'+cid).get('_')==404)
  t0=datetime.now(timezone.utc)+timedelta(seconds=6); api('ada','ada-okonkwo','PUT',f'/creations/{cid}/sortie',{"le":t0.isoformat()}); time.sleep(27)
  R=api(None,'ada-okonkwo','GET','/creations'); ok('elle est sortie seule',bool([x for x in R if x['id']==cid])); ok('et compte comme une sortie',bool([x for x in api(None,'ada-okonkwo','GET','/sorties')['recent'] if x['id']==cid and x['unit']=='oeuvre']))
  L.goto(f"{U}/ada-okonkwo/oeuvre/{cid}"); L.wait_for_timeout(6000); shot(L,'x6'); ok('Lina la lit','heures bleues' in L.inner_text('body').lower())
  os_(A,'ada-okonkwo'); T(A,G+'publier'); A.wait_for_timeout(1500); shot(A,'x7'); tuile(A,'Les heures bleues'); shot(A,'x8'); ok('sur la Station','Sur ta Station' in tx(A)); T(A,'pub-connaitre'); A.wait_for_selector('[data-testid=geste-lien]'); A.wait_for_timeout(1500); shot(A,'x9'); T(A,'geste-une-c'); A.wait_for_timeout(5000); shot(A,'xa'); ok('annonce ouverte',A.locator('[data-testid=une-fermer]').count()==1)
  U_=api(None,'ada-okonkwo','GET','/settings').get('une',{}); ok('annonce gardée',any(a.get('oeuvre')==cid for a in U_.get('annonces',[])))
  os_(A,'ada-okonkwo'); T(A,G+'publier'); A.wait_for_timeout(1200); tuile(A,'Les heures bleues'); T(A,'pub-retirer'); T(A,'pub-retirer-oui'); A.wait_for_timeout(1500); ok('retirée',not [x for x in api(None,'ada-okonkwo','GET','/creations') if x['id']==cid]); shot(A,'xb')
  b.close()
print(len(ERR),'erreurs')
