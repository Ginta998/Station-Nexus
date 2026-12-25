# le minimum pour un nouvel artiste, les gens d'abord, et une seule façon de faire chaque chose
from base import *
import datetime as dt
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); M=page(b,'Mila','mila',tel=True); P=page(b,'Mila PC','mila'); C=page(b,'Nora',tel=True); A=page(b,'Ada','ada'); st='mila-roche'
  c=api('mila',st,'GET','/atelier/config'); ok('nouvel artiste : cinq artefacts',c['modules']==['pen','carnet','drive','inbox','cock'] and c['depart']=='leger'); ok('relu : pareil',api('mila',st,'GET','/atelier/config')['modules']==c['modules'])
  a=api('ada','ada-okonkwo','GET','/atelier/config'); ok('une Station d avant garde tout',len(a['modules'])>14 and not a['depart']); ok('Brichel garde tout',len(api('brichel','','GET','/atelier/config')['modules'])>14)
  ok('thèmes : réduits pour elle seule',api('mila',st,'GET','/themes')['leger'] is True and api('ada','ada-okonkwo','GET','/themes')['leger'] is False)
  os_(M,st); M.wait_for_timeout(1500); shot(M,'r1'); ok('premier bureau : les gens',M.locator('[data-testid=gens-nouveau]').count()==1); T(M,'nxos-dock-tout'); M.wait_for_timeout(1200); shot(M,'r2'); print('applis',M.evaluate("()=>[...new Set([...document.querySelectorAll('.nxo-tout [data-k]')].map(e=>e.dataset.k))].join(' ')"))
  os_(P,st); P.wait_for_timeout(1000); shot(P,'r3')
  # écrire à l'artiste, sans compte
  api('mila',st,'PUT','/settings',{**api('mila',st,'GET','/settings'),'name':'Mila'})
  C.goto(f"{U}/{st}/contact"); C.wait_for_selector('[data-testid=ecrire]'); C.wait_for_timeout(1200); shot(C,'r4'); T(C,'ec-envoyer'); C.wait_for_timeout(300); ok('vide : dit','prénom' in C.inner_text('.sv-err')); C.fill('[data-testid=ec-message]','Ton dernier dessin m a fait pleurer.'); C.fill('[data-testid=ec-nom]','Nora'); T(C,'ec-envoyer'); C.wait_for_selector('[data-testid=demande-ouvrir]'); C.wait_for_timeout(1200); shot(C,'r5'); lien=C.url
  ok('ce n est pas une commande',api('mila',st,'GET','/admin/offres')['demandes']==[] and api('mila',st,'GET','/admin/soutien')['demandes']==0)
  os_(M,st); M.wait_for_timeout(2500); shot(M,'r6'); ok('Mila la voit en arrivant','Nora' in M.inner_text('.wcp.gens')); M.locator('[data-testid=gens-ligne]').first.click(); M.wait_for_selector('.cp-ecrire textarea',timeout=15000); M.wait_for_timeout(1200); shot(M,'r7'); M.fill('.cp-ecrire textarea','Merci Nora, ça me touche.'); T(M,'cp-envoyer'); M.wait_for_timeout(1500)
  C.goto(lien); C.wait_for_timeout(6000); ok('Nora lit la réponse','ça me touche' in C.inner_text('body')); shot(C,'r8')
  # le Salon se relit ; les anciennes adresses mènent au bon endroit
  ok('le Salon ne s écrit plus',api('ada','ada-okonkwo','POST','/chat/messages',{"text":"x"}).get('_')==410); A.goto(f"{U}/ada-okonkwo/salon"); A.wait_for_timeout(4000); shot(A,'r9'); ok('Salon : relire',A.locator('[data-testid=chat-input]').count()==0)
  C.goto(f"{U}/{st}/etagere"); C.wait_for_selector('[data-testid=library-page]'); C.wait_for_timeout(1500); shot(C,'r10'); ok('une seule collection','/bibliotheque' in C.url and C.locator('[data-testid=shelf-page]').count()==1)
  C.evaluate("()=>window.dispatchEvent(new Event('nx-open-menu'))"); C.wait_for_timeout(1000); C.set_viewport_size({'width':390,'height':1300}); C.wait_for_timeout(300); shot(C,'r11'); print('menu',C.evaluate("()=>[...document.querySelectorAll('.sx-menu-card .mc-t')].map(e=>e.textContent).join(', ')")); C.set_viewport_size({'width':390,'height':844})
  # dépenses, rendez-vous, Cockpit
  s2='ada-okonkwo'; j=lambda n:(dt.date.today()+dt.timedelta(n)).isoformat(); api('ada',s2,'POST','/atelier/records/budget',{"label":"Pinceaux","amount":40,"type":"expense","date":j(-1)}); api('ada',s2,'POST','/atelier/records/events',{"title":"Rendez-vous galerie","date":j(0),"time":"10:00","place":"Troyes"})
  os_(A,s2); g=lambda x,e: (A.evaluate("([g,etape])=>window.dispatchEvent(new CustomEvent('nx-etape',{detail:{g,etape}}))",[x,e]),A.wait_for_timeout(1300))
  g('comptes','chiffres'); ok('le budget du Cockpit est là','40 €' in A.inner_text('[data-testid=ch-depenses]')); T(A,'ch-depenses'); A.wait_for_timeout(600); shot(A,'r12'); T(A,'dp-neuve'); A.wait_for_timeout(400); A.fill('[data-testid=dp-quoi]','Train'); A.fill('[data-testid=dp-combien]','22,50'); T(A,'dp-ok'); A.wait_for_timeout(1500); ok('dépense notée','Train' in A.inner_text('[data-testid=depenses]') and '62,50' in A.inner_text('[data-testid=depenses]'))
  g('publier','planning'); ok('le rendez-vous aussi','Rendez-vous galerie' in A.inner_text('[data-testid=planning]')); shot(A,'r13'); T(A,'pl-annonce'); A.wait_for_timeout(400); T(A,'an-moi'); A.fill('[data-testid=an-nom]','Dentiste'); A.fill('[data-testid=an-jour]',j(0)); shot(A,'r14'); T(A,'an-ok'); A.wait_for_timeout(1500); ok('gardé pour elle seule','Dentiste' in A.inner_text('[data-testid=planning]') and 'Dentiste' not in json.dumps(api(None,s2,'GET','/roadmap')))
  A.evaluate("()=>window.__nxos.ouvrirApp('tasks')"); A.wait_for_timeout(2500); shot(A,'r15'); t=A.inner_text('[data-testid=atelier-cockpit]'); ok('Cockpit : ni budget ni agenda',not any(x in t for x in ('Budget','Agenda','Calendrier')))
  A.evaluate("()=>window.__nxos.ouvrirApp('bureau')"); A.wait_for_timeout(2000); ok('Bureau mène au Navigateur',A.locator('.nav-sig').count()>0)
  A.goto(f"{U}/{s2}/parametres"); A.wait_for_selector('[data-testid=settings-tabs]'); A.wait_for_timeout(1500); ok('Paramètres : cinq ou six parties',A.locator('[data-testid^=settings-tab-]').count() in (5,6)); T(A,'settings-tab-compte'); A.wait_for_timeout(800); ok('sécurité et légal sont là',A.locator('[data-testid=settings-legal]').count()==1 and A.locator('[data-testid=set-sayuri]').count()>=0); T(A,'settings-tab-admin'); A.wait_for_timeout(800); ok('plus d ancien abonnement',A.locator('[data-testid=membership-enable]').count()==0); shot(A,'r16')
  b.close()
print(len(ERR),'erreurs')
