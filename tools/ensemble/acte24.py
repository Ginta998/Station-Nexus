"""Les paliers, le coupon, la carte : l'artiste règle, Marie donne une fois, prend une carte, l'arrête et la reprend. De vrais touchers."""
from base import *
import os
W=int(os.environ.get('W','390')); TEL=W<700
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
def shot(g,n): g.screenshot(path=f'/tmp/n/{W}_{n}.png')
os.makedirs('/tmp/n',exist_ok=True)
def tape(g,s): l=g.locator(s).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(timeout=9000); g.wait_for_timeout(500)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); H=844 if TEL else 900
  A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); M=page(b,'Marie','marie',tel=TEL,W=(W,H)); I=lambda i:f'[data-testid={i}]'
  api('brichel',None,'PUT','/admin/soutien',{"mois":True})
  A.goto(U+'/atelier?etape=comptes/soutien'); A.wait_for_selector('.pal-g .crt',timeout=60000); A.wait_for_timeout(2500); shot(A,'a1'); ok('trois paliers en cartes',A.locator('.pal-g .crt').count()==3)
  tape(A,'.pal-g .crt >> nth=1'); A.wait_for_selector(I('palier')); A.wait_for_timeout(700); shot(A,'a2')
  A.fill(I('mc-nom'),'Le Dojo'); tape(A,'[aria-label="Vert"]'); ok('la couleur se voit sur la carte','47, 158, 111' in A.evaluate("()=>{const d=document.createElement('i');d.style.color=getComputedStyle(document.querySelector('.ed-v .crt')).getPropertyValue('--brand');document.body.append(d);const c=getComputedStyle(d).color;d.remove();return c}"))
  tape(A,'.pal-i button >> nth=0'); A.fill(I('pa-neuf'),'Un cours en direct chaque mois'); tape(A,I('pa-plus')); A.fill(I('pa-neuf'),'Oublié mais écrit'); shot(A,'a3')
  tape(A,I('pal-u-Espace')); tape(A,I('pal-m-feony-galaxie')); A.wait_for_timeout(700); shot(A,'a3b'); ok('un modèle change image et couleur','galaxie' in A.evaluate("()=>document.querySelector('.ed-v .crt-img').style.backgroundImage") or '122, 92, 255' in A.evaluate("()=>getComputedStyle(document.querySelector('.pal-c [aria-pressed=true]')).backgroundColor")); tape(A,'[aria-label="Vert"]')
  tape(A,I('pa-image')); A.wait_for_timeout(2500); shot(A,'a4'); fi=A.locator('input[type=file]'); print('   fichiers',fi.count())
  if fi.count():
    fi.last.set_input_files('/home/claude/station-nexus/frontend/src/assets/decors/hiver-006/full.webp'); A.wait_for_timeout(3500); shot(A,'a5')
  ok('l image est sur la carte','/api/' in (A.evaluate("()=>document.querySelector('.ed-v .crt-img')?.style.backgroundImage||''")))
  tape(A,I('mc-garder')); A.wait_for_timeout(1500); shot(A,'a6'); F=api('brichel',None,'GET','/admin/soutien')['formules'][1]; print('  ',F); ok('gardé, avantages compris',F['name']=='Le Dojo' and len(F['perks'])==3 and F['couleur']=='#2f9e6f' and F['image'].startswith('/api/'))
  # une fois
  M.goto(U+'/soutien'); M.wait_for_selector(I('st-fois'),timeout=60000); M.wait_for_timeout(2500); shot(M,'b1')
  tape(M,I('sf-autre')); M.fill(I('sf-libre'),'25'); M.fill(I('sf-mot'),"Continue, j'attends la suite avec impatience, vraiment"); M.wait_for_timeout(400); shot(M,'b2')
  r=M.evaluate("()=>{const a=document.querySelector('.cpn .stn-mot'),b=document.querySelector('.cpn-g').getBoundingClientRect(),c=a.getBoundingClientRect();return c.bottom<b.bottom&&a.scrollHeight<=a.clientHeight+2&&a.textContent.length>40}"); ok('le mot tient entier sur le coupon',r); ok('le montant libre suit','25€' in M.inner_text('.cpn-d'))
  def paye():
    tape(M,I('sf-go')); M.wait_for_selector(I('checkout-confirm')); 
    for c in M.locator('.ck-wrap input[type=checkbox]').all(): c.check(force=True)
    M.wait_for_timeout(300); M.locator('[data-testid=ck-pay]').click()
  paye(); M.wait_for_timeout(700); shot(M,'b3'); M.wait_for_url('**/payment/success**',timeout=20000); M.wait_for_timeout(6000); shot(M,'b4'); ok('le coupon est rendu',M.locator('.cpn.garde').count()>=1)
  # chaque mois
  M.goto(U+'/soutien'); M.wait_for_selector(I('st-mois')); M.wait_for_timeout(1500); tape(M,I('st-mois')); tape(M,'.stn-m button >> nth=1'); M.wait_for_timeout(900); shot(M,'c1'); ok('les avantages du palier se lisent','cours en direct' in M.inner_text('.stn-av'))
  paye(); M.wait_for_url('**/payment/success**',timeout=20000); M.wait_for_timeout(6000); shot(M,'c2'); ok('la carte arrive',M.locator('.crt').count()>=1)
  M.goto(U+'/bibliotheque#cartes'); M.wait_for_selector(I('ma-carte'),timeout=30000); M.wait_for_timeout(2500); shot(M,'d1'); ok('le coupon est dans la collection',M.locator('.cln-cs .cpn').count()==1)
  tape(M,'.rtn .crt'); M.wait_for_timeout(900); shot(M,'d2'); ok('la date du prochain paiement','Prochain paiement le' in M.inner_text('.rtn-d')); tape(M,I('carte-arreter')); shot(M,'d3'); tape(M,I('carte-arreter-oui')); M.wait_for_timeout(1800); shot(M,'d4'); ok('arrêtée, avec sa date',"Jusqu'au" in M.inner_text('.rtn-d')); ok('un mail',any('Résiliation' in m['sujet'] for m in json.load(urllib.request.urlopen(L0+'/_mails'))))
  M.goto(U+'/resiliation'); M.wait_for_selector(I('resil-deja')); M.wait_for_timeout(800); shot(M,'d5'); M.goto(U+'/bibliotheque#cartes'); M.wait_for_selector(I('ma-carte')); M.wait_for_timeout(2000); ok('sur la face aussi',"Jusqu'au" in M.inner_text('.rtn .crt')); tape(M,'.rtn .crt'); M.wait_for_timeout(800); tape(M,I('carte-reprendre')); M.wait_for_timeout(1500); ok('reprise','Prochain paiement' in M.inner_text('.rtn-d'))
  M.goto(U+'/soutien'); M.wait_for_selector(I('tier-current')); ok('la page sait que c est sa carte',True); M.wait_for_timeout(1000); shot(M,'e1'); M.goto(U+'/parametres'); M.wait_for_timeout(3500)
  ok('pas de débordement',M.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
  b.close()
print(len([e for e in ERR if 'passeport' not in str(e)]),'erreurs',[e for e in ERR if 'passeport' not in str(e)][:5])
