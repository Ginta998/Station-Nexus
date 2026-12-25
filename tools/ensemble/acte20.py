# Mes comptes : tout au même endroit, une chose par écran
from base import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada',tel=True); st='ada-okonkwo'; g=lambda: api('ada',st,'GET','/admin/soutien')
  os_(A,st); A.evaluate("()=>window.__nxos.ouvrirApp('@comptes')"); A.wait_for_selector('[data-testid=mc-soutien]'); A.wait_for_timeout(1200); shot(A,'x1')
  ok('commandes pas installé : la porte est là',A.locator('[data-testid=mc-services]').count()==1)
  T(A,'mc-services'); A.wait_for_selector('[data-testid=offres]'); A.wait_for_timeout(800); shot(A,'x2'); T(A,'geste-retour'); A.wait_for_timeout(400)
  T(A,'mc-chiffres'); A.wait_for_timeout(900); T(A,'mc-argent'); A.wait_for_timeout(600); shot(A,'x3'); ok('argent : à faire, dit simplement','Ouvre ton compte' in A.inner_text('.gs-in')); T(A,'geste-retour'); A.wait_for_timeout(300); T(A,'geste-retour'); A.wait_for_timeout(400)
  av=api('ada',st,'GET','/settings'); T(A,'mc-soutien'); A.wait_for_timeout(600); T(A,'mc-mois'); A.wait_for_timeout(1200); shot(A,'x4'); ok('chaque mois ouvert',g()['mois'] is True)
  ap=api('ada',st,'GET','/settings'); ok('rien d autre n a bougé',{k for k in av if av[k]!=ap.get(k)}<={'membership_enabled','membership_tiers'})
  T(A,'mc-f-0'); A.wait_for_timeout(500); shot(A,'x5'); A.fill('[data-testid=mc-prix]',''); T(A,'mc-garder'); A.wait_for_timeout(300); ok('prix vide : dit','prix' in A.inner_text('.mc-err')); A.fill('[data-testid=mc-prix]','7,5'); T(A,'mc-garder'); A.wait_for_timeout(1200); ok('prix gardé',g()['formules'][0]['price_eur']==7.5)
  n=len(g()['formules']); T(A,'mc-f-plus'); A.wait_for_timeout(400); A.fill('[data-testid=mc-nom]','Équipage'); A.fill('[data-testid=mc-prix]','12'); T(A,'mc-garder'); A.wait_for_timeout(1200); ok('formule ajoutée',len(g()['formules'])==n+1)
  T(A,f'mc-f-{n}'); A.wait_for_timeout(400); T(A,'mc-retirer'); T(A,'mc-retirer'); A.wait_for_timeout(1200); ok('formule retirée',len(g()['formules'])==n)
  T(A,'mc-une'); A.wait_for_timeout(1000); ok('une fois fermé',g()['une_fois'] is False); A.go_back(); A.wait_for_timeout(700); ok('retour du téléphone : les portes',A.locator('[data-testid=mc-services]').count()==1)
  T(A,'mc-chiffres'); A.wait_for_timeout(700); T(A,'mc-simuler'); A.wait_for_timeout(900); shot(A,'x6'); A.locator('[data-testid^=es-f-]').first.fill('40'); A.wait_for_timeout(400); shot(A,'x7'); ok('et si : ça compte',int(''.join(c for c in A.inner_text('.es aside > b') if c.isdigit()))>50); T(A,'es-calcul'); A.wait_for_timeout(6000); shot(A,'x8'); ok('son propre calcul s ouvre',any('/simulateur/' in f.url for f in A.frames)); T(A,'geste-retour'); A.wait_for_timeout(500); T(A,'geste-retour'); A.wait_for_timeout(500)
  # le crayon de la page Soutien ouvre ce réglage-là
  A.goto(f"{U}/{st}/soutien"); A.wait_for_selector('[data-testid=support-edit]',timeout=30000); A.wait_for_timeout(1500); T(A,'support-edit'); A.wait_for_selector('[data-testid=mc-une]',timeout=60000); ok('« Régler » mène au bon écran',True)
  A.goto(f"{U}/{st}/parametres"); A.wait_for_timeout(6000); ok('Paramètres s ouvre',len(A.inner_text('body'))>200)
  b.close()
print(len(ERR),'erreurs')
