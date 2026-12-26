"""Sept personnes ont écrit : cinq visages au plus, le portrait de chacun s'il en a mis un, sa lettre sinon. La bulle tient dans l'écran, partout."""
from base import *
import os
W=int(os.environ.get('W','390')); TEL=W<700; H=844 if TEL else 900
def ok(n,c): print(('  OK ' if c else '  FAIL '),n,flush=True)
from PIL import Image,ImageDraw; import io,base64
def img(c): i=Image.new('RGB',(96,96),c); ImageDraw.Draw(i).ellipse((26,18,70,62),fill='#f2d0b0'); o=io.BytesIO(); i.save(o,'JPEG'); return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
def uid(q): m=api(q,"","GET","/auth/me"); return (m.get("user") or m)["id"]
for q,st,c in (('mila','', '#a33'),('ada','ada-okonkwo','#383'),('brichel','','#338')): print('  portrait',q,str(api(q,st,'POST','/profiles',{"id":"pf-"+q,"account_id":uid(q),"name":q.capitalize(),"avatar":img(c)}))[:70])
for q in ('mila','ada','sacha','marie'): r=api(q,'','POST','/problemes',{"texte":f"Un souci, dit par {q}"}); h={"X-Visa":r['cle']}; f=api(None,'','GET','/salle/fils',None,h)['fils'][0]['fil']; api(None,'','POST','/salle/messages',{"fil":f,"texte":f"Un mot de {q}"},h); print('  ',q,str(r)[:60])
for i,n in enumerate(('Noé','Lina','Théo','Inaya')): print(str(api(None,'','POST','/ecrire',{"message":f"Bonjour {i}","nom":n}))[:60])
CH="()=>{const e=document.querySelector('.eqh:has(>.bm)');if(!e)return 'rien';const k=[...e.children].filter(x=>!x.matches('.eqh-btn')&&x.offsetWidth).map(x=>x.getBoundingClientRect());return [Math.min(...k.map(r=>r.left)),Math.max(...k.map(r=>r.right)),Math.max(...k.map(r=>r.width))-Math.min(...k.map(r=>r.width)),innerWidth,Math.min(...k.map(r=>r.top)),Math.max(...k.map(r=>r.bottom)),innerHeight].map(Math.round)}"
def cadre(g,n): x=g.evaluate(CH); ok(f'{n} : dans l’écran, un seul bloc {x}',x!='rien' and x[0]>=0 and x[1]<=x[3]+1 and x[2]<=2 and x[4]>=0 and x[5]<=x[6]+1)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); A=page(b,'Brichel','brichel',tel=TEL,W=(W,H))
  for u in ('/','/atelier'):
    A.goto(U+u); A.wait_for_timeout(8500); N='st' if u=='/' else 'at'
    A.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); A.wait_for_timeout(900); cadre(A,N+' liste'); A.locator('[data-testid=ch-ines]').click(); A.wait_for_timeout(4500); cadre(A,N+' Inès'); A.screenshot(path=f'/tmp/n/{W}_g_{N}1.png')
    A.locator('[data-testid=bm-messages]').click(); A.wait_for_timeout(3000); cadre(A,N+' messages'); n=A.locator('[data-testid=gens] button').count(); ok(f'{N} : {n} boutons, cinq visages et Tous',n==6)
    p=A.evaluate("()=>[...document.querySelectorAll('[data-testid=gens] button')].map(e=>[e.innerText.replace(/\\s+/g,' '),(e.querySelector('.cp-tete').style.backgroundImage||'').length])"); print('    ',p); A.screenshot(path=f'/tmp/n/{W}_g_{N}2.png')
  A.locator('[data-testid=gn-tous]').click(); A.wait_for_timeout(1500); ok('Tous : la liste se voit',A.locator('.cp-liste').is_visible()); A.screenshot(path=f'/tmp/n/{W}_g_tous.png'); l=A.evaluate("()=>[...document.querySelectorAll('.cp-liste .cp-tete')].map(e=>e.style.backgroundImage.length)"); ok(f'Tous : {len(l)} conversations, {sum(1 for x in l if x)} portraits',len(l)>=8 and sum(1 for x in l if x)>=2)
  M=page(b,'Mila','mila',tel=TEL,W=(W,H)); M.goto(U+'/'); M.wait_for_timeout(8000); M.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); M.wait_for_timeout(600); M.locator('[data-testid=bm-messages]').click(); M.wait_for_timeout(2500); ok('Mila voit le portrait de Brichel',M.evaluate("()=>(document.querySelector('[data-testid=gens] .cp-tete')||{style:{}}).style.backgroundImage||''")!=''); M.screenshot(path=f'/tmp/n/{W}_g_mila.png')
  Q=page(b,'Brichel2','brichel',tel=TEL,W=(W,H)); Q.add_init_script("localStorage.setItem('nx-bulle-mode','equipe');localStorage.setItem('sx_theme','albatre');localStorage.setItem('sx_eq_mem',JSON.stringify({q:{vitrine:0}}))"); Q.goto(U+'/'); Q.wait_for_timeout(8000); Q.evaluate("()=>window.dispatchEvent(new Event('nx-equipe-choix'))"); Q.wait_for_timeout(900); ok('la quête d’Inès se voit au-dessus d’elle',Q.locator('[data-testid=ch-ines] .fi-q').count()==1); Q.screenshot(path=f'/tmp/n/{W}_q1.png'); Q.locator('[data-testid=ch-rei]').click(); Q.wait_for_timeout(3500); x=Q.evaluate("()=>{const e=document.querySelector('[data-testid=fi-ines] .fi-q');if(!e)return null;const r=e.getBoundingClientRect(),n=e.closest('nav').getBoundingClientRect();return r.top>=n.top-1&&r.right<=n.right+1}"); ok('et dans la rangée, sans être coupée',x is True); Q.screenshot(path=f'/tmp/n/{W}_q2.png')
  Q.evaluate("()=>window.dispatchEvent(new Event('nx-probleme'))"); Q.wait_for_timeout(1200); Q.screenshot(path=f'/tmp/n/{W}_q3.png')
  print(len([e for e in ERR if e[1]=='JS']),'erreurs',ERR[:5])
