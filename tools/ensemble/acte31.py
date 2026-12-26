"""Les problèmes restent dans la tour ; la recherche trouve tout ; Inès ouvre l'œuvre et ne se répète pas."""
from base import *
import os,re
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
F=lambda: [x['nom'] for x in api('brichel','','GET','/salle/fils')['fils'] if x['fil']!='tous']
N=lambda: sum(x['neufs'] for x in api('brichel','','GET','/salle/fils')['fils'])
av=F(); a=api(None,'','POST','/problemes',{"texte":"Un souci","nom":"Lina"}); m=api('mila','','POST','/problemes',{"texte":"Le son saute"})
ok(f'deux problèmes : rien dans les Messages {F()}',F()==av and N()==0)
P=api('brichel','','GET','/admin/problemes'); ok('les deux sont dans la tour',len(P)==2)
api('brichel','',"POST",f"/admin/problemes/{a['id']}/repondre",{"texte":"Merci Lina"}); ok('je réponds : toujours rien',F()==av)
h={"X-Visa":a['cle']}
r=api(None,'','GET','/salle/fils',None,h); print('    ',str(r)[:160]); ok('Lina a sa discussion et ma réponse, non lue',any(x['neufs']>=1 for x in r.get('fils',[])))
r=api(None,'','POST','/salle/messages',{"fil":r['fils'][0]['fil'],"texte":"Ça remarche, merci !"},h); print('    ',str(r)[:90]); ok(f'elle répond : elle arrive dans les Messages {F()}, {N()} non lu',len(F())==len(av)+1 and N()==1)
ok('et la tour voit sa réponse','remarche' in str(api('brichel','','GET','/admin/problemes')))
def rep(g,t):
    g.wait_for_selector('.eq-choices button',timeout=20000); g.wait_for_timeout(700)
    if not g.locator('.eq-choices button',has_text=t).count(): g.locator('.eq-choices button',has_text='Autre chose…').first.click(); g.wait_for_timeout(500)
    l=g.locator('.eq-choices button',has_text=t).first; l.scroll_into_view_if_needed(); (l.tap if TEL else l.click)(); g.wait_for_timeout(1700)
def dit(g):
    a=''
    for _ in range(30):
        g.wait_for_timeout(400); n=g.locator('.eq-bulle').last.inner_text()
        if n==a and g.locator('.eq-choices button').count(): break
        a=n
    return re.sub(r'\s+',' ',a.split('▸')[0].split('+')[-1]).strip()
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'Brichel','brichel',tel=TEL,W=(W,H)); A.add_init_script("localStorage.setItem('nx-bulle-mode','equipe');localStorage.removeItem('sx_eq_mem');Math.random=()=>0.97"); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(7000)
  def cherche(q):
    A.evaluate("()=>window.dispatchEvent(new Event('nx-recherche'))"); A.wait_for_selector('[data-testid=atelier-palette-input]'); A.fill('[data-testid=atelier-palette-input]',q); A.wait_for_timeout(700); return [x.replace('\n',' ') for x in A.locator('.ai-row').all_inner_texts()][:4]
  for q,v in (('mannequin','Mannequin'),('Méteo','widget'),('son','Le son'),('katana','Katana Kid'),('urssaf','Urssaf'),('fond','fond'),('internet','Navigateur'),('dessin','Carnet')):
    L=cherche(q); ok(f'« {q} » → {[re.sub(chr(8594),"",x)[:26] for x in L[:3]]}',any(v.lower() in x.lower() for x in L[:3])); A.screenshot(path=f'/tmp/n/{W}_ch_{q[:3]}.png'); A.keyboard.press('Escape'); A.wait_for_timeout(300)
  for q,sel,n in (('katana','.of-aff,[class^=of-]','la page de l’œuvre'),('barre','text=/Le dock/','la barre'),('mannequin','text=/Mannequin/','le Mannequin')):
    cherche(q); l=A.locator('.ai-row').first; (l.tap if TEL else l.click)(); A.wait_for_timeout(3000); ok(f'toucher « {q} » ouvre {n}',A.locator(sel).first.is_visible() and A.locator('.ai-wrap').count()==0); A.screenshot(path=f'/tmp/n/{W}_cho_{q[:3]}.png'); A.keyboard.press('Escape'); A.wait_for_timeout(900); A.goto(U+'/'); A.wait_for_timeout(900); A.evaluate("()=>['nx-at-view','nx-fiche','nx-fiche-reprise'].forEach(k=>sessionStorage.removeItem(k))"); A.goto(U+'/atelier'); A.wait_for_selector('[data-testid=nxos-dock]',timeout=60000); A.wait_for_timeout(6000)
  def ines(): A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.locator('[data-testid=ch-ines]').click(); dit(A); rep(A,"aujourd'hui"); return dit(A)
  vus=[]
  for i in range(5):
    t=ines(); vus.append(t); print('     ',t[:130]); rep(A,"C'est noté"); A.evaluate("()=>window.dispatchEvent(new Event('nx-bulle-ranger'))"); A.wait_for_timeout(600)
  ok('elle ne redit jamais la même chose',len(set(vus))==len(vus)); ok('public et ventes, pas les affiches',not any('affiche' in x for x in vus))
  A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.locator('[data-testid=ch-mina]').click(); dit(A); rep(A,'trop compliqué'); dit(A); rep(A,'une seule chose'); t=dit(A); print('      Mina :',t); ok('Mina : l’affiche, et rien d’autre','affiche' in t); rep(A,"y vais"); A.wait_for_timeout(4500); T0=A.locator('body').inner_text(); ok('elle ouvre l’œuvre','Born X Burn' in T0 and A.locator('[class^=of-],[class*=" of-"]').count()>0); A.screenshot(path=f'/tmp/n/{W}_ines_aff.png')
  print(len([e for e in ERR if e[1]=='JS']),'erreurs',ERR[:4])
