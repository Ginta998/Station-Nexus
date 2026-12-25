# Discussion et portes des proches : widgets sur le bureau, écrire et recevoir, poser depuis Voyage, clair et sombre
from base import *
POSE="(L)=>{L.forEach(x=>window.__nxos.bureauAjout(x))}"
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True}); api('sacha','sacha-levy','PUT','/admin/voyage-essai',{"ouvert":True})
    print(api('sacha','sacha-levy','POST','/admin/voyage/inviter',{"email":"ada@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"}))
    v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
    A=page(b,'Ada','ada'); S=page(b,'Sacha','sacha'); M=page(b,'AdaTel','ada',tel=True)
    os_(A,'ada-okonkwo'); os_(S,'sacha-levy')
    T(A,'nxos-dock-geste-voyage'); A.wait_for_timeout(1500); shot(A,'w_voy'); ok('Sacha est proche',A.locator('[data-testid=vg-sacha-levy]').count()==1); print(A.inner_text('.vo-p') if A.locator('.vo-p').count() else '-')
    A.keyboard.press('Escape'); A.wait_for_timeout(600); T(A,'nxos-retour') if A.locator('.nxo-geste').count() and A.locator('[data-testid=nxos-retour]').count() else None
    A.evaluate(POSE,[{'t':'chez','s':'m'},{'t':'discussion','s':'l'},{'t':'discussion','s':'s'},{'t':'cart','k':'@voyage','s':'s'}]); A.wait_for_timeout(2500); shot(A,'w1')
    d=A.locator('.wcp.fil').first
    ok('fil dans le widget',d.count()==1)
    if d.count():
        z=d.locator('textarea:visible,input:visible').first; z.fill('On se retrouve à 21 h ?'); z.press('Enter'); A.wait_for_timeout(1500); shot(A,'w2'); ok('message affiché','21 h' in d.inner_text())
    S.wait_for_timeout(22000); print('Sacha neufs', S.locator('.cp-n').all_inner_texts())
    A.evaluate("()=>document.documentElement.scrollTop"); os_(M,'ada-okonkwo'); M.evaluate(POSE,[{'t':'discussion','s':'l'},{'t':'chez','s':'m'},{'t':'discussion','s':'s'},{'t':'chez','s':'s'}]); M.wait_for_timeout(2500); shot(M,'w3')
    T(M,'nxos-dock-geste-voyage'); M.wait_for_timeout(1500); shot(M,'w4'); 
    g=M; T(g,'geste-retour'); g.wait_for_timeout(400); T(g,'nxos-dock-tout'); g.wait_for_timeout(900); shot(g,'w5')
    T(A,'nxos-dock-tout'); A.wait_for_timeout(1200); shot(A,'w6')
    b.close(); print('ERR',ERR[:10])
