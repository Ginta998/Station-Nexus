# qui est passé pendant l'absence : dans la cloche, rien ne se pose sur le bureau
from base import *
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada')
    api("ada","ada-okonkwo","PUT","/admin/voyage-essai",{"ouvert":True})
    v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
    os_(A,'ada-okonkwo'); A.wait_for_timeout(9000); ok('aucun panneau sur le bureau',A.locator('[data-testid=cp-passages]').count()==0)
    A.locator('.h-cloche').first.click(); A.wait_for_timeout(1200); shot(A,'y1'); ok('Lina est dans la cloche',any('Lina' in x for x in A.locator('.nxos').all_inner_texts()))
    b.close()
print(len(ERR),'erreurs')
