# le vocal quand ça se passe mal : micro refusé, réseau qui bloque, deux appareils, serveur redémarré, visa retiré ; et au téléphone
import base; base.U="https://station.test:8443"
from base import *
I=lambda i:f'[data-testid={i}]'; EN="async(pid)=>{const p=[...__nxVocal.P.values()].find(x=>x.pid===pid);if(!p)return -1;let o=0;(await p.pc.getStats()).forEach(s=>{if(s.type==='inbound-rtp')o=s.totalAudioEnergy||0});return o}"
def entend(g,pid,q=20):
    t=time.time()
    while time.time()-t<q:
        a=g.evaluate(EN,pid); g.wait_for_timeout(1200); b=g.evaluate(EN,pid)
        if b>a>=0: return round(time.time()-t,1)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS+["--ignore-certificate-errors","--disable-dev-shm-usage","--disable-features=WebRtcHideLocalIpsWithMdns"]); nc=b.new_context; b.new_context=lambda **k: nc(**k,service_workers='block')
  K=[api('brichel','','POST','/admin/voyage-lien',{"prenom":n,"niveau":"ensemble","duree":"30j","acces":"cles"}) for n in ('Lina','Omar')]
  for k in K: api(None,'','POST','/voyage/tampon',{},{'X-Visa':k['cle']})
  mic=lambda g: g.context.grant_permissions(['microphone'],origin=U)
  A=page(b,'Brichel','brichel',tel=True,W=(360,780)); mic(A); A.goto(U+'/atelier'); A.wait_for_selector(I('nxos-dock')); A.wait_for_timeout(3000)
  L=page(b,'Lina',None,tel=True,W=(412,915)); L.add_init_script("navigator.mediaDevices.getUserMedia=(f=>function(...a){return window.__non===false?f.apply(this,a):Promise.reject(new DOMException('non','NotAllowedError'))})(navigator.mediaDevices.getUserMedia)"); mic(L); L.goto(f"{U}/voyage/v/{K[0]['cle']}"); L.wait_for_selector(I('voc-entrer'),timeout=60000)
  A.wait_for_selector(I('voc-entrer'),timeout=30000); T(A,'voc-entrer'); A.wait_for_selector(I('voc-micro')); T(L,'voc-entrer'); L.wait_for_selector(I('voc-micro')); L.wait_for_timeout(1200); L.screenshot(path='/tmp/n/vd_1.png')
  ok('micro refusé : dit clairement',L.locator('text=Ton micro est bloqué').count()>0); ok('elle entend quand même',bool(entend(L,'hote'))); A.wait_for_timeout(500); A.screenshot(path='/tmp/n/vd_2.png')
  L.evaluate("()=>{window.__non=false}"); T(L,'voc-micro'); r=entend(A,K[0]['id']); ok(f'autorisé ensuite : on l’entend sans raccrocher {r}',bool(r))
  T(A,'escouade-ouvrir'); A.wait_for_timeout(600); A.screenshot(path='/tmp/n/vd_3.png'); A.keyboard.press('Escape')
  # un autre appareil de la même personne
  A2=page(b,'Brichel2','brichel',W=(1440,900)); mic(A2); A2.goto(U+'/atelier'); A2.wait_for_selector(I('voc-entrer'),timeout=40000); A2.wait_for_timeout(2500); A2.screenshot(path='/tmp/n/vd_4.png'); T(A2,'voc-entrer'); A2.wait_for_selector(I('voc-micro')); A.wait_for_timeout(5000)
  ok('le vocal passe sur l’autre appareil, le premier se tait',not A.evaluate("()=>__nxVocal.lire().on") and bool(entend(L,'hote')) and bool(entend(A2,K[0]['id'])) and L.evaluate("()=>__nxVocal.P.size")==1); A.close()
  # quelqu'un dont le réseau refuse le direct
  O=page(b,'Omar',None,W=(1280,800)); O.add_init_script("const R=RTCPeerConnection;window.RTCPeerConnection=function(c){return new R({...c,iceTransportPolicy:'relay'})}"); mic(O); O.goto(f"{U}/voyage/v/{K[1]['cle']}"); O.wait_for_selector(I('voc-entrer'),timeout=60000); T(O,'voc-entrer'); t=time.time()
  try: O.wait_for_function("()=>/ne passe pas/.test(document.body.innerText)",timeout=60000); ok(f'réseau bloqué : dit en {round(time.time()-t)} s',True); O.screenshot(path='/tmp/n/vd_5.png')
  except Exception: ok('réseau bloqué : dit',False)
  ok('les deux autres continuent',bool(entend(L,'hote')) and bool(entend(A2,K[0]['id'])))
  t=time.time(); api('brichel','','POST',f"/admin/voyage/{K[1]['id']}/retirer"); A2.wait_for_function("()=>__nxVocal.P.size===1",timeout=15000); ok(f'visa retiré : coupé en {round(time.time()-t,1)} s',time.time()-t<3)
  # l'accès retiré se voit chez lui aussi
  O.wait_for_timeout(1500); ok('chez lui, le micro est rendu',not O.evaluate("()=>window.__nxVocal?.lire().on")); O.close()
  urllib.request.urlopen(L0+'/_oublie_salles').read(); A2.wait_for_timeout(9000); V=A2.evaluate("()=>Object.keys(__nxSalle.e.vocal).length"); r=[entend(A2,K[0]['id']),entend(L,'hote')]; print('après redémarrage',V,r); ok('le serveur redémarre : l’appel tient',all(r))
  print('JS',[e for e in ERR if e[1]=='JS'][:4],[e for e in ERR if e[1]=='console'][:4]); b.close()
