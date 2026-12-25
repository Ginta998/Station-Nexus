# un mot à Sacha depuis le widget d'Ada, reçu chez Sacha ; thème clair ; la bibliothèque et le Shop retrouvent leurs livres
from base import *
import re
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada'); S=page(b,'Sacha','sacha')
    api('sacha','sacha-levy','POST','/admin/voyage/inviter',{"email":"ada@x.fr","niveau":"ensemble","duree":"30j","acces":"sonne"})
    os_(A,'ada-okonkwo'); os_(S,'sacha-levy')
    for g in (A,S): g.evaluate("()=>window.__nxos.bureauAjout({t:'discussion',s:'l'})"); g.wait_for_timeout(1500)
    f=A.locator('.wcp.fil').last; f.locator('button[title*="Sacha"]').first.click(); A.wait_for_timeout(800)
    z=f.locator('textarea:visible,input:visible').first; z.fill('Je passe te voir ?'); z.press('Enter'); S.wait_for_timeout(26000); shot(S,'x1'); ok('Sacha le reçoit dans son widget','Je passe te voir' in S.locator('.wcp').last.inner_text()); print(S.locator('.wcp').last.inner_text()[:200])
    A.evaluate("()=>{localStorage.setItem('sx_mode','light')}"); m=A.locator('[aria-label*="clair" i],[aria-label*="jour" i]').first
    if m.count(): m.click(); A.wait_for_timeout(1200)
    shot(A,'x2'); T(A,'nxos-dock-geste-voyage'); A.wait_for_timeout(1200); shot(A,'x3'); T(A,'geste-retour'); T(A,'nxos-dock-tout'); A.wait_for_timeout(1000); shot(A,'x4')
    A.evaluate("()=>window.__nxos.ouvrirApp('alexandrie')"); A.wait_for_timeout(9000); shot(A,'x5')
    A.evaluate("()=>window.__nxos.ouvrirApp('@shop')"); A.wait_for_timeout(12000); shot(A,'x6')
    b.close(); print('ERR',ERR[:10])
