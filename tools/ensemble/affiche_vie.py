# Le constructeur d'affiches : toutes les animations de l'air et du signe, dans l'onglet Vie ; gardées avec l'affiche.
from base import *
import os; W=int(os.environ.get('W','390')); TEL=W<700
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'B','brichel',tel=TEL,W=(W,844)); A.on('pageerror',lambda e:print('ERREUR',str(e)[:200])); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000)
  c=[x for x in api('brichel','','GET','/creations') if 'Katana' in x['title']][0]['id']; A.evaluate("c=>window.dispatchEvent(new CustomEvent('nx-os-faire',{detail:'oeuvre:'+c+':id'}))",c); A.wait_for_selector('[data-testid=fiche-composer]'); A.wait_for_timeout(1500); A.locator('[data-testid=fiche-composer]').click(); A.wait_for_timeout(4000)
  import json; from PIL import Image
  json.dump({"nx":"affiche","version":1,"oeuvre":{"titre":"Katana Kid","sous":"","accroche":"","genre":"","credits":"","signe":"龍"},"reglages":{"modele":"signe","police":"dela","fond":"#a8402c","vif":"#ffc928","signe":"龍"},"sources":[]},open('/tmp/a.json','w'))
  with A.expect_file_chooser() as f: A.locator('[data-testid=affiche-ouvrir]').click()
  f.value.set_files('/tmp/a.json'); A.wait_for_selector('[data-testid=affiche-modifier]'); A.wait_for_timeout(1500); A.locator('[data-testid=affiche-modifier]').click(); A.wait_for_timeout(1200)
  A.locator('.afx .onglets [data-k=vie]').click(); A.wait_for_timeout(3000)
  T=A.locator('.afx .bloc .mots button').all_inner_texts(); print(T); ok('dans l’air : onze choix, sept pour le signe',len(T)==18)
  A.screenshot(path=f'/tmp/n/{W}_v1.png'); A.locator('.afx .bloc').evaluate("e=>e.scrollTo(0,e.scrollHeight)"); 
  dep=A.evaluate("()=>[...document.querySelectorAll('.afx .bloc button')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1}).length"); ok('rien ne dépasse',dep==0)
  toile=A.locator('.afx .toile canvas').first
  def planche(noms,attr):
    I=[]
    for v in noms:
      A.locator(f'.afx .bloc .mots [data-v="{v}"]').last.click() if v else 0
      for d in (900,900,900,900,900,900): 
        A.wait_for_timeout(d); I.append(toile.screenshot(path=None))
    import io
    P=[Image.open(io.BytesIO(x)).convert('RGB') for x in I]; w=220; h=int(P[0].height*w/P[0].width); o=Image.new('RGB',(w*12,h*((len(P)+11)//12)))
    for i,p in enumerate(P): o.paste(p.resize((w,h)),((i%12)*w,(i//12)*h))
    o.save(f'/tmp/v/pl_{attr}.png')
    return P
  planche(['lueur','flamme','balaye','trainee','eclair','coupe'],'signe')
  A.locator('.afx .bloc .mots [data-v=lueur]').click()
  planche(['pluie','feuilles','cendres','etincelles'],'air')
  A.locator('.afx .bloc .mots [data-v=coupe]').click(); A.locator('[data-testid=affiche-retour]').click(); A.wait_for_timeout(1500)
  A.locator('[data-testid=affiche-garder]').click(); A.wait_for_timeout(9000); r=[x for x in api('brichel','','GET','/creations') if x['id']==c][0].get('affiche') or {}; print({k:(v if len(str(v))<300 else '…') for k,v in r.items()}); print('JS',ERR[:3])
