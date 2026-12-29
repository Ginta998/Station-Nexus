# installer un fichier d'images dans Alexandrie : chacune à sa place, le texte intact, une deuxième fois sans doublon
from base import *
import sys,re
F=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/images-alexandrie.json'
I=lambda i:f'[data-testid={i}]'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'im','brichel',tel=True,W=(393,852)); g.on('pageerror',lambda e:print('ERREUR',str(e)[:200]))
  def alex(k=None):
    g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(5000); g.evaluate("k=>window.__nxos.ouvrirApp('alexandrie',k?{name:'alexandrie',book:k}:{name:'alexandrie'})",k); g.wait_for_timeout(4000)
  def mettre():
    T(g,'alex-outils'); g.wait_for_timeout(300); g.screenshot(path='/tmp/n/ia0.png'); g.set_input_files(I('alex-images-fichier'),F); g.wait_for_timeout(900); g.screenshot(path='/tmp/n/ia1.png'); T(g,'lab-dialog-ok'); g.wait_for_timeout(9000)
  tx=lambda:{x['title']:x['fields']['alexandrie']['src'] for x in api('brichel','','GET','/atelier/bootstrap').get('items',[]) if (x.get('fields')or{}).get('alexandrie')}
  alex(); mettre(); A=tx(); g.screenshot(path='/tmp/n/ia2.png'); print({k:v.count('@img') for k,v in A.items()}); ok('les trois livres ont leurs images',sorted(v.count('@img') for v in A.values())==[1,5,11])
  alex(); T(g,'alex-outils'); g.keyboard.press('Escape') if 0 else g.locator('.ax-filtre-voile').click(position={'x':5,'y':5}); mettre(); B=tx(); sans=lambda t:[l for l in t.split('\n') if not l.startswith('@img')]; ok('réinstallé : ni doublon, ni texte changé',all(B[k].count('@img')==A[k].count('@img') and sans(A[k])==sans(B[k]) for k in A))
  for k in ('bloodborne','elden-ring','dark-souls'):
    alex(k); g.wait_for_selector('.ax-reader',timeout=30000); g.wait_for_timeout(3000); g.screenshot(path=f'/tmp/n/ia_{k}.png')
    n=g.evaluate("async()=>{const L=[...document.querySelectorAll('.ax-reader figure img')].filter(i=>i.src.includes('journal-files'));for(const i of L){i.loading='eager'}await new Promise(r=>setTimeout(r,2500));return [L.length,L.filter(i=>i.naturalWidth>0).length]}"); print(k,n)
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
