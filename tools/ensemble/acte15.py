# l'annonce d'un ami attend que « Pendant ton absence » soit fermée
from base import *
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); S=page(b,'Sacha','sacha')
    api('sacha','sacha-levy','POST','/admin/voyage/inviter',{"email":"ada@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"})
    v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']})
    os_(S,'sacha-levy'); os_(A,'ada-okonkwo'); A.wait_for_selector('[data-testid=cp-passages]'); A.wait_for_timeout(5000); shot(A,'y1')
    t=A.locator('[data-sonner-toast]:has-text("est dans son Atelier")'); ok('rien ne recouvre la carte',t.count()==0)
    A.locator('[data-testid=cp-passages] .cp-ic').click(); A.wait_for_timeout(5000); shot(A,'y2'); ok("puis l'annonce arrive",t.count()==1)
    b.close()
