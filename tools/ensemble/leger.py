from neu import *
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); W=TAILLE; tel=W<900; h=780 if tel else 900
  c=api('ada','ada-okonkwo','POST','/creations',{"title":"Marée haute","category":"livres","launch_type":"chapters","tagline":"La mer revient","chapters":[{"title":"Un","content":"<p>La mer monte, et personne ne le voit.</p>","rich":True}]}); print('oeuvre',c.get('id') or c)
  V=humain(b,'Visiteur',None,W,h,tel); P=[]; V.on('response',lambda r:P.append(r) if '/static/js/' in r.url else None)
  V.goto(U+'/ada-okonkwo/'); V.wait_for_selector('[data-testid=eqh-btn]',timeout=60000); print('code avant l oeuvre',len(P),sum(len(r.body()) for r in P)//1024,'Ko non compressés'); V.wait_for_timeout(3500); voir(V,'accueil')
  V.evaluate("i=>window.dispatchEvent(new CustomEvent('nx-start',{detail:{id:i}}))",c['id']); V.wait_for_timeout(700); voir(V,'lancement'); V.wait_for_function("()=>location.pathname.includes('/oeuvre/')",timeout=20000); V.wait_for_timeout(3500); voir(V,'oeuvre'); ok('l oeuvre s ouvre','Marée haute' in V.inner_text('body'))
  D=humain(b,'Direct',None,W,h,tel); D.goto(U+'/ada-okonkwo/oeuvre/'+c['id']); D.wait_for_timeout(6000); voir(D,'direct'); ok('arrivée directe sur l oeuvre','Marée haute' in D.inner_text('body'))
  V.goto(U+'/ada-okonkwo/'); V.wait_for_selector('[data-testid=eqh-btn]'); V.wait_for_timeout(2000); tap(V,'eqh-btn'); V.wait_for_timeout(1500); voir(V,'mina'); ok('Mina parle','Mina' in V.inner_text('[data-testid=equipe-host]'))
  A=humain(b,'Ada','ada',W,h,tel); A.goto(U+'/ada-okonkwo/oeuvre/'+c['id']); A.wait_for_timeout(6000); voir(A,'ada-oeuvre')
  A.goto(U+'/ada-okonkwo/journal/nouveau'); A.wait_for_timeout(4000); voir(A,'journal')
  os_(A,'ada-okonkwo'); voir(A,'atelier'); A.evaluate("()=>window.dispatchEvent(new CustomEvent('nx-atelier-go',{detail:'radio'}))"); A.wait_for_timeout(1500); voir(A,'radio')
  A.goto(U+'/ada-okonkwo/soutien'); A.wait_for_timeout(3500); voir(A,'soutien')
  b.close()
print(len(ERR),'erreurs')
