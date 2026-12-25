# Trois artistes travaillent : Ada dessine et écrit, Sacha compose, Lina (sans Station) lit. On s'invite, on s'écrit, on se livre, on se répond.
from base import *
import io
from PIL import Image,ImageDraw
import os
def planche(n,c):
    im=Image.new('RGB',(900,1270),(250,247,240)); d=ImageDraw.Draw(im)
    for k,b in enumerate(((40,40,860,420),(40,460,440,1230),(480,460,860,820),(480,860,860,1230))):
        d.rectangle(b,fill=c[k%len(c)]); x,y,X,Y=b; d.ellipse((x+(X-x)*.3,y+(Y-y)*.25,x+(X-x)*.7,y+(Y-y)*.75),fill=(250,240,220)); d.rectangle(b,outline=(20,18,24),width=7)
    b=io.BytesIO(); im.save(b,'PNG'); return {'name':f'planche-{n}.png','mimeType':'image/png','buffer':b.getvalue()}
if not os.path.exists('/tmp/demo.wav'): os.system('python3 son.py >/dev/null')
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); S=page(b,'Sacha','sacha'); L=page(b,'Lina',tel=True)
    # ce que chacun a créé
    api('ada','ada-okonkwo','POST','/atelier/items',{"title":"Le phare, scène 1","kind":"document","content":"<h2>Scène 1</h2><p>La mer monte. Ilé allume la lampe, et personne ne répond.</p><p>Sur le quai, un homme attend le dernier bateau. Il n'y a plus de bateau.</p><p>Elle descend quand même.</p>","tags":[]})
    os_(S,'sacha-levy'); S.evaluate("()=>window.__nxos.ouvrirApp('maquettes')"); T(S,'mq-neuve'); S.wait_for_selector('[data-testid=mq-fichier]',state='attached'); S.fill('.mq-titre','Marée basse') if S.locator('input.mq-titre').count() else None; S.locator('[data-testid=mq-fichier]').set_input_files('/tmp/demo.wav'); S.wait_for_selector('[data-testid=mq-livrer]',timeout=30000); S.wait_for_timeout(1200); ok('Sacha a sa maquette',True)
    # on s'invite
    api('sacha','sacha-levy','POST','/admin/voyage/inviter',{"email":"ada@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"})
    v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']}); lid=v['id']
    os_(A,'ada-okonkwo'); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=60000); A.wait_for_timeout(2500)
    for x in A.locator('[data-testid=cp-passages] .cp-ic').all(): x.click()
    # Rei porte le mot
    T(A,'nxos-dock-rei'); A.wait_for_timeout(1200); T(A,'bm-equipe'); T(A,'ch-rei'); A.wait_for_selector('[data-testid=eqa-bulle]'); A.wait_for_timeout(6500); shot(A,'a01'); ok('en mode Équipe, les cinq filles et personne d autre',A.locator('.gn button').count()==5)
    T(A,'gn-contacter'); A.wait_for_selector('[data-testid=contacter]'); A.fill('[data-testid=ct-texte]',"Écris à Lina que j'ai fini la planche"); A.wait_for_timeout(300); shot(A,'a02'); ok('Rei comprend à qui, et quoi',"J'ai fini la planche" in A.inner_text('.ct-dit')); n=len(api('ada','ada-okonkwo','GET','/salle/messages?fil='+lid)['messages']); ok('rien ne part avant Envoyer',n==0)
    T(A,'ct-envoyer'); A.wait_for_selector('[data-testid=bulle-chat]'); A.wait_for_timeout(900); shot(A,'a03'); ok('puis la bulle passe à Lina','Lina' in A.inner_text('.bl-h') and "J'ai fini la planche" in A.inner_text('.cp-msgs'))
    # Lina reçoit, répond ; Ada la voit écrire
    L.wait_for_selector('[data-sonner-toast]:has-text("fini la planche")',timeout=9000); shot(L,'a04'); ok('Lina le reçoit aussitôt',True); L.evaluate("()=>[...document.querySelectorAll('[data-sonner-toast] button')].find(x=>x.textContent=='Répondre').click()"); L.wait_for_selector('[data-testid=bulle-chat]'); L.wait_for_timeout(800); shot(L,'a05')
    L.locator('[data-testid=cp-texte]').press_sequentially('Montre !',delay=60); A.wait_for_timeout(500); shot(A,'a06'); ok('Ada la voit écrire',A.locator('.cp-ecrit').count()==1); T(L,'cp-envoyer'); A.wait_for_selector('.cp-m p:has-text("Montre !")',timeout=6000); ok('et reçoit sa réponse',True)
    # Ada livre ses planches, en grand
    T(A,'bl-grand'); A.wait_for_selector('[data-testid=liaison]'); A.wait_for_timeout(900); shot(A,'a07'); T(A,'cp-livrer'); A.wait_for_selector('[data-testid=livrer]'); A.wait_for_timeout(500); shot(A,'a08'); A.locator('[data-testid=li-fichier]').set_input_files([planche(1,[(60,80,120),(160,90,60)]),planche(2,[(40,110,100),(190,140,60)])]); A.wait_for_selector('[data-testid=li-titre]'); A.fill('[data-testid=li-titre]','Le phare, planches 1 et 2'); A.fill('[data-testid=li-mot]','Dis-moi si on comprend la case 3'); A.wait_for_timeout(500); shot(A,'a09'); T(A,'li-partir'); A.wait_for_timeout(4000); shot(A,'a10'); A.wait_for_selector('.cp-m.colis',timeout=9000); A.wait_for_timeout(1500); shot(A,'a10'); ok('les planches sont dans le fil',True)
    # Lina les regarde et pose un retour sur un point
    L.wait_for_selector('.cp-m.colis .lv',timeout=8000); L.wait_for_timeout(1500); shot(L,'a11'); L.locator('.cp-m.colis .lv').first.click(); L.wait_for_selector('[data-testid=livraison]'); L.wait_for_selector('.li-i img',timeout=10000); L.wait_for_timeout(900); shot(L,'a12'); L.locator('[data-testid=li-img-0]').click(position={'x':250,'y':220}); L.locator('[data-testid=li-retour]').first.fill('Ici je me perds : qui parle ?'); shot(L,'a13'); L.locator('[data-testid=li-poser]').first.click(); L.wait_for_selector('.li-n:has-text("qui parle")'); L.wait_for_timeout(500); shot(L,'a14'); ok('Lina pose un retour sur la planche',True)
    A.wait_for_selector('[data-sonner-toast]:has-text("qui parle")',timeout=8000); shot(A,'a15'); ok('Ada en est prévenue',True); A.locator('.cp-m.colis .lv').first.click(); A.wait_for_selector('.li-n:has-text("qui parle")'); A.wait_for_selector('.li-i img'); A.wait_for_timeout(900); shot(A,'a16'); ok('elle le retrouve au même endroit',A.locator('.li-pt').count()==1 and 'Vu le' in A.inner_text('.li-de')); A.get_by_role('button',name="C'est fait").first.click(); A.wait_for_selector('.li-n.fait'); T(A,'li-fermer')
    # Ada livre un texte à Sacha, chez lui
    A.wait_for_selector('[data-testid=liaison]'); A.locator('.cp-liste button:has-text("Sacha")').first.click(); A.wait_for_timeout(600); T(A,'cp-livrer'); T(A,'li-texte'); A.wait_for_selector('.fg button'); A.wait_for_timeout(300); shot(A,'a17'); A.locator('.fg button:has-text("Le phare")').first.click(); A.wait_for_selector('[data-testid=li-partir]'); T(A,'li-partir'); A.wait_for_selector('.cp-m.colis .lv.texte',timeout=9000); A.wait_for_timeout(700); shot(A,'a18'); ok('le texte part chez Sacha',True)
    # Sacha : le portrait d'Ada prend la place de Rei
    S.wait_for_selector('.rei-b.gens .rei-n',timeout=45000); shot(S,'b01'); ok('chez Sacha, le portrait d Ada passe devant',S.inner_text('[data-testid=nxos-dock-rei]').strip().startswith('A') and 'Messages' in S.inner_text('[data-testid=nxos-dock-rei]')); T(S,'nxos-dock-rei'); S.wait_for_selector('[data-testid=bulle-chat] .lv',timeout=9000); S.wait_for_timeout(900); shot(S,'b02'); S.locator('[data-testid=bulle-chat] .lv').first.click(); S.wait_for_selector('[data-testid=li-bloc-2]'); T(S,'li-bloc-2'); S.fill('[data-testid=li-bloc-2] [data-testid=li-retour]','Je garderais un silence ici'); S.wait_for_timeout(300); shot(S,'b03'); S.locator('[data-testid=li-bloc-2] [data-testid=li-poser]').click(); S.wait_for_selector('.li-n:has-text("silence")'); ok('Sacha annote un passage',True); T(S,'li-fermer')
    # Sacha livre sa maquette depuis la maquette
    S.wait_for_timeout(500); 
    if S.locator('[data-testid=cp-fermer]').count(): T(S,'cp-fermer')
    T(S,'mq-livrer'); S.wait_for_selector('.li-gens button'); S.wait_for_timeout(300); shot(S,'b04'); S.locator('.li-gens button:has-text("Ada")').first.click(); S.wait_for_selector('[data-testid=li-partir]:not([disabled])'); S.wait_for_timeout(400); shot(S,'b05'); T(S,'li-partir'); S.wait_for_selector('.cp-m.colis .lv.son',timeout=15000); ok('la maquette part chez Ada',True)
    A.wait_for_selector('.cp-m.colis .lv.son',timeout=20000); A.wait_for_timeout(700); shot(A,'b06'); A.locator('.lv.son').last.click(); A.wait_for_selector('[data-testid=mq-joue]:not([disabled])',timeout=15000); T(A,'mq-joue'); A.wait_for_timeout(1500); A.fill('[data-testid=mq-retour]','La basse entre trop tôt'); T(A,'mq-deposer'); A.wait_for_selector('.mq-ret li:has-text("trop tôt")'); A.wait_for_timeout(300); shot(A,'b07'); ok('Ada écoute et annote à la seconde',True); T(A,'li-fermer')
    # la page des livraisons
    A.wait_for_selector('[data-testid=lz-livraisons]'); T(A,'lz-livraisons'); A.wait_for_selector('.lz-lg .lv',timeout=9000); A.wait_for_timeout(1500); shot(A,'b08'); t=A.inner_text('.lz-livs'); ok('reçues et envoyées','Reçues' in t and 'Envoyées' in t and 'Marée basse' in t)
    T(A,'cp-fermer'); A.wait_for_timeout(500); T(A,'nxos-dock-tout'); A.wait_for_timeout(3500); shot(A,'b09')
    # ce qui ne doit pas passer
    e=api('ada','ada-okonkwo','GET','/salle/envois')[0]['id']; o=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Omar","niveau":"ensemble","duree":"7j","acces":"cles"}); r=api(None,'ada-okonkwo','GET','/salle/envois/'+e,h={'X-Visa':o['cle']}); ok('un autre invité ne voit pas la livraison de Lina',r.get('_')==404)
    b.close()
print(len(ERR),'erreurs',ERR[:6])
