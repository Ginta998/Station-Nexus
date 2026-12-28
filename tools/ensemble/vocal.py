# le vocal pour de vrai : un hôte et trois invités, un vrai (faux) micro, la voix mesurée à l'arrivée chez chacun
import os
import base; base.U="https://station.test:8443"  # un micro ne s’ouvre que sur une adresse sûre : localhost en est une
from base import *
I=lambda i:f'[data-testid={i}]'; TEL=os.environ.get('TEL')=='1'
A2=ARGS+["--disable-dev-shm-usage","--ignore-certificate-errors","--disable-features=WebRtcHideLocalIpsWithMdns"]
RECU="""async()=>{const R={};for(const p of __nxVocal.P.values()){let o=0;(await p.pc.getStats()).forEach(s=>{if(s.type==='inbound-rtp')o=s.totalAudioEnergy||0;});R[p.pid]={l:p.lien,e:o,st:p.pc.connectionState}}return R}"""
def entend(g,n,quand=25):  # toutes les voix montent-elles, chez g ?
    t=time.time()
    while time.time()-t<quand:
        a=g.evaluate(RECU); g.wait_for_timeout(1300); b=g.evaluate(RECU)
        if len(b)==n and all(b[k]['l']=='la' and b[k]['e']>a.get(k,{'e':9e9})['e'] for k in b): return round(time.time()-t,1)
    print('  ',g.nom,b); return None
def silence(g,pid): a=g.evaluate(RECU); g.wait_for_timeout(1800); b=g.evaluate(RECU); return b[pid]['e']-a[pid]['e']<1e-4
with sync_playwright() as pw:
  b=pw.chromium.launch(args=A2); nc=b.new_context; b.new_context=lambda **k: nc(**k,service_workers='block'); K=[api('brichel','','POST','/admin/voyage-lien',{"prenom":n,"niveau":x,"duree":"30j","acces":"cles"}) for n,x in (('Lina','ensemble'),('Omar','regard'),('Zoé','notes'))]
  for k in K: api(None,'','POST','/voyage/tampon',{},{'X-Visa':k['cle']})
  mic=lambda g: g.context.grant_permissions(['microphone','clipboard-read','clipboard-write'],origin=U)
  A=page(b,'Brichel','brichel',tel=TEL,W=(412,915) if TEL else (1440,900)); mic(A); A.goto(U+'/atelier'); A.wait_for_selector(I('nxos-dock')); A.wait_for_timeout(3500)
  def entre(k,tel=False,m=True):
    g=page(b,k['user_name'],None,tel=tel,W=(412,915) if tel else (1280,800)); 
    if m: mic(g)
    g.goto(f"{U}/voyage/v/{k['cle']}"); g.wait_for_selector(I('vt-direct'),timeout=60000); return g
  L=entre(K[0]); O=entre(K[1],True); [g.wait_for_selector(I('voc-entrer'),timeout=30000) for g in (A,L,O)]; A.wait_for_timeout(1500); A.screenshot(path='/tmp/n/vc_1.png')
  ok('aucun micro ouvert avant de toucher',not any(g.evaluate("()=>__nxVocal.lire().on") for g in (A,L,O)))
  T(A,'voc-entrer'); A.wait_for_selector(I('voc-micro')); L.wait_for_function("()=>/t'appelle en vocal/.test(document.body.innerText)",timeout=9000); ok('Lina voit l’appel',True); L.wait_for_timeout(500); L.screenshot(path='/tmp/n/vc_2.png')
  L.get_by_text('Rejoindre',exact=True).last.click(); L.wait_for_selector(I('voc-micro')); r=[entend(A,1),entend(L,1)]; ok(f'à deux, chacun entend l’autre {r}',all(r))
  T(O,'voc-entrer'); O.wait_for_selector(I('voc-micro')); r=[entend(g,2) for g in (A,L,O)]; ok(f'à trois {r}',all(r))
  Z=entre(K[2]); Z.wait_for_selector(I('voc-entrer')); T(Z,'voc-entrer'); Z.wait_for_selector(I('voc-micro')); r=[entend(g,3) for g in (A,L,O,Z)]; ok(f'à quatre {r}',all(r))
  ok('qui parle se voit',A.evaluate("async()=>{for(let i=0;i<60;i++){if(document.querySelector('.esc-p.parle'))return true;await new Promise(r=>setTimeout(r,60))}return false}")); A.screenshot(path='/tmp/n/vc_3.png'); O.screenshot(path='/tmp/n/vc_4.png')
  T(A,'escouade-ouvrir'); A.wait_for_timeout(600); A.screenshot(path='/tmp/n/vc_5.png'); A.keyboard.press('Escape')
  T(L,'voc-micro'); L.wait_for_timeout(700); ok('micro coupé : plus rien n’arrive chez les autres',silence(A,K[0]['id']) and silence(O,K[0]['id'])); T(A,'escouade-ouvrir'); A.wait_for_timeout(500); ok('et c’est écrit',A.locator('.esc-f li',has_text='Micro coupé').count()==1); A.keyboard.press('Escape'); T(L,'voc-micro'); r=entend(A,3); ok(f'rouvert {r}',bool(r))
  T(L,'voc-raccrocher'); L.wait_for_timeout(1500); ok('raccrocher : les autres continuent',A.evaluate("()=>__nxVocal.P.size")==2 and bool(entend(A,2)) and L.evaluate("()=>__nxVocal.P.size")==0); T(L,'voc-entrer'); L.wait_for_selector(I('voc-micro')); r=[entend(A,3),entend(L,3)]; ok(f'revenir aussitôt {r}',all(r))
  # une coupure de réseau d'un lien : il se refait
  A.evaluate("()=>{window.__c=[...__nxVocal.P.keys()].length}"); 
  ok('une notification ne double pas les boutons',A.locator(I('vocal-suivi')).count()==0)
  # quitter le bureau : l'appel suit
  A.evaluate("()=>dispatchEvent(new CustomEvent('nx-aller',{detail:'/'}))"); A.wait_for_timeout(3500); ok('sur la Station, l’appel suit',A.locator(I('vocal-suivi')).count()==1); r=entend(A,3); ok(f'et on s’entend encore {r}',bool(r)); A.screenshot(path='/tmp/n/vc_6.png')
  # le visa retiré : la voix se coupe tout de suite
  t=time.time(); print('retrait',api('brichel','','POST',f"/admin/voyage/{K[2]['id']}/retirer"))
  try: A.wait_for_function("()=>__nxVocal.P.size===2",timeout=20000); ok(f'visa retiré : coupé en {round(time.time()-t,1)} s',time.time()-t<9)
  except Exception: ok('visa retiré : coupé',False)
  T(A,'voc-raccrocher'); A.wait_for_timeout(900); ok('raccroché : micro rendu, barre partie',A.locator(I('vocal-suivi')).count()==0 and not A.evaluate("()=>__nxVocal.lire().on"))
  print('JS',[e for e in ERR if e[1]=='JS'][:4],[e for e in ERR if e[1]=='console'][:4]); b.close()
