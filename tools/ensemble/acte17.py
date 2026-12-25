# Au téléphone, en clair, avec ce qui casse : retour arrière, réseau coupé, reprise d'une livraison, applis récentes, bulle partout
from base import *
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); M=page(b,'AdaTel','ada',tel=True); S=page(b,'Sacha','sacha'); L=page(b,'Lina',tel=True); M.set_default_timeout(12000)
    M.add_init_script("localStorage.setItem('theme','light');localStorage.setItem('sx_theme','light')")
    api('ada','ada-okonkwo','PUT','/admin/voyage-essai',{"ouvert":True})
    api('sacha','sacha-levy','POST','/admin/voyage/inviter',{"email":"ada@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"})
    v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); H={'X-Visa':v['cle']}; api(None,'ada-okonkwo','POST','/voyage/tampon',{},H); lid=v['id']
    for t in ('Coucou Ada','Tu as une minute ?'): api(None,'ada-okonkwo','POST','/salle/messages',{"fil":"","texte":t},H)
    os_(M,'ada-okonkwo'); ok('le portrait de Lina devant, deux messages','2' in M.inner_text('[data-testid=nxos-dock-rei]'))
    for x in M.locator('[data-testid=cp-passages] .cp-ic').all(): x.click()
    M.wait_for_timeout(400); shot(M,'c01'); T(M,'nxos-dock-rei'); M.wait_for_selector('[data-testid=bulle-chat]'); M.wait_for_timeout(900); shot(M,'c02'); T(M,'bm-equipe'); M.wait_for_selector('[data-testid=equipe-choix]'); M.wait_for_timeout(900); shot(M,'c03'); ok('on revient à l Équipe d un toucher',M.locator('[data-testid=bulle-chat]').count()==0); T(M,'gn-contacter'); M.wait_for_selector('[data-testid=contacter]'); M.wait_for_timeout(600); shot(M,'c04'); T(M,'bm-messages'); M.wait_for_selector('[data-testid=bulle-chat]')
    T(M,'bl-grand'); M.wait_for_selector('[data-testid=liaison]'); M.wait_for_timeout(900); shot(M,'c05')
    T(M,'lz-liste'); M.wait_for_timeout(500); shot(M,'c06'); M.locator('.cp-liste button:has-text("Lina")').click(); M.wait_for_timeout(500)
    # le réseau tombe au moment d'envoyer
    M.route('**/salle/messages*',lambda r:r.abort() if r.request.method=='POST' else r.continue_()); M.fill('[data-testid=cp-texte]','Oui, je suis là'); T(M,'cp-envoyer'); M.wait_for_timeout(1500); shot(M,'c07'); ok('le message non parti revient dans le champ',M.input_value('[data-testid=cp-texte]')=='Oui, je suis là'); M.unroute('**/salle/messages*'); T(M,'cp-envoyer'); M.wait_for_selector('.cp-m.moi:not(.part) p:has-text("je suis là")'); ok('puis part',True)
    # fermer sans perdre un brouillon
    M.fill('[data-testid=cp-texte]','À moitié écrit'); M.go_back(); M.wait_for_timeout(700); ok('le retour du téléphone ferme la discussion, pas l Atelier',M.locator('[data-testid=liaison]').count()==0 and '/atelier' in M.url); T(M,'nxos-dock-rei'); M.wait_for_timeout(700)
    if not M.locator('[data-testid=bulle-chat]').count(): T(M,'bm-messages'); M.wait_for_selector('[data-testid=bulle-chat]')
    M.locator('.gn button:has-text("Lina")').click() if 'Lina' not in M.inner_text('.bl-h') else None; M.wait_for_timeout(500); ok('le brouillon est gardé',M.input_value('[data-testid=cp-texte]')=='À moitié écrit'); M.fill('[data-testid=cp-texte]','')
    # livrer un texte écrit sur place, puis le reprendre
    T(M,'cp-livrer'); M.wait_for_selector('[data-testid=livrer]'); M.wait_for_timeout(400); shot(M,'c08'); M.locator('[data-testid=li-fichier]').set_input_files({'name':'Une idée.txt','mimeType':'text/plain','buffer':'Première ligne <script>alert(1)</script>\nDeuxième ligne'.encode()}); M.wait_for_selector('[data-testid=li-long]'); M.go_back(); M.wait_for_timeout(400); ok('retour : une étape, pas tout',M.locator('[data-testid=fichiers]').count()==1); M.locator('[data-testid=li-fichier]').set_input_files({'name':'Une idée.txt','mimeType':'text/plain','buffer':'Première ligne <script>alert(1)</script>\nDeuxième ligne'.encode()}); M.wait_for_selector('[data-testid=li-long]'); M.wait_for_timeout(300); shot(M,'c09'); T(M,'li-partir'); M.wait_for_selector('.cp-m.colis .lv.texte'); M.wait_for_timeout(600); shot(M,'c10')
    e=api(None,'ada-okonkwo','GET','/salle/envois',h=H)[0]; d=api(None,'ada-okonkwo','GET','/salle/envois/'+e['id'],h=H); ok('deux paragraphes, le code reste du texte',len(d['blocs'])==2 and '<script' not in str(d['blocs'])); api(None,'ada-okonkwo','POST',f"/salle/envois/{e['id']}/retours",{"texte":"J'aime la chute","bloc":1},H)
    M.locator('.lv.texte').last.click(); M.wait_for_selector('.li-n:has-text("la chute")'); M.wait_for_timeout(500); shot(M,'c11'); T(M,'li-reprendre'); M.wait_for_selector('[data-testid=li-oui]'); M.wait_for_timeout(300); shot(M,'c12'); M.locator('[data-testid=li-oui]').click(); M.wait_for_selector('[data-testid=livraison]',state='detached'); ok('la livraison est reprise',api(None,'ada-okonkwo','GET','/salle/envois',h=H)==[])
    M.wait_for_timeout(500); [T(M,'cp-fermer') for _ in range(1) if M.locator('[data-testid=cp-fermer]').count()]
    # les applis récentes d'abord
    for k in ('manuscrit','radio','alexandrie'): M.evaluate("k=>window.__nxos.ouvrirApp(k)",k); M.wait_for_timeout(1200)
    M.evaluate("()=>window.__nxos.toutFermer?.()"); M.wait_for_timeout(500); T(M,'nxos-dock-tout'); M.wait_for_timeout(3500); shot(M,'c13'); ok('les récentes d abord, la dernière en tête','récemment' in M.locator('.ray').first.inner_text() and M.locator('.ray').first.locator('.nx-wrap').first.get_attribute('data-k')=='alexandrie')
    # sur la Station publique, la même bulle
    M.evaluate("()=>localStorage.removeItem('sx_cb_hidden')"); api(None,'ada-okonkwo','POST','/salle/messages',{"fil":"","texte":"Encore moi"},H); M.goto(f"{U}/ada-okonkwo/"); M.wait_for_selector('[data-testid=eqh-btn]',timeout=30000); M.wait_for_timeout(5000); shot(M,'c14'); T(M,'eqh-btn'); M.wait_for_timeout(900); shot(M,'c15'); ok('la bulle marche aussi sur la Station',M.locator('[data-testid=bulle-chat]').count()==1)
    # Lina, sans Station, en grand
    L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); L.wait_for_selector('[data-testid=vt-direct]',timeout=60000); T(L,'vt-discuter'); L.wait_for_selector('[data-testid=bulle-chat]'); T(L,'bl-grand'); L.wait_for_selector('[data-testid=liaison]'); L.wait_for_timeout(1000); shot(L,'c16'); T(L,'cp-livrer'); T(L,'li-texte'); L.wait_for_timeout(500); shot(L,'c17'); ok('Lina peut livrer elle aussi',L.locator('[data-testid=li-ecrire]').count()==1)
    b.close()
print(len(ERR),'erreurs',ERR[:6])
