# Un profil ou un thème choisi dans l'Atelier n'habille que l'Atelier ; la Station garde le sien
from base import *
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x)
  if not o: F.append(m)
def th(g): return g.evaluate("[['--brand','--bg-primary'].map(k=>getComputedStyle(document.querySelector('.at-main,main')||document.body).getPropertyValue(k).trim()).join(),localStorage.getItem('sx_theme'),localStorage.getItem('nx-at-theme')]")
PROF="()=>{const c=document.createElement('canvas');c.width=900;c.height=500;const x=c.getContext('2d');x.fillStyle='#a33';x.fillRect(0,0,900,500);const u=c.toDataURL('image/jpeg');const p=(id,t)=>({id,nom:id,sous:'',theme:t,mur:{nom:id,imgs:[u]},S:{img:u,pages:[[]]}});window.dispatchEvent(new CustomEvent('nx-os-set',{detail:{profils:[p('pa','os-seance'),p('pb','os-hiver-neige')]}}))}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for tel in(True,False):
    n='tel' if tel else 'pc'; g=page(b,n,'brichel',tel=tel,W=(386,858) if tel else (1440,900)); api('brichel','','PUT','/atelier/config',{'at_theme':''})
    g.goto(U+'/'); g.evaluate("localStorage.setItem('sx_theme','akira');localStorage.removeItem('nx-at-theme');window.dispatchEvent(new Event('nx-prefs-maj'))"); g.wait_for_timeout(2500); g.goto(U+'/'); g.wait_for_timeout(3500); s0=th(g); print(n,'Station',s0)
    def atelier(): g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(3000)
    atelier(); ck(th(g)[0]==s0[0],n+' : au départ, l’Atelier est comme la Station'); g.evaluate(PROF); g.wait_for_timeout(400)
    g.evaluate("()=>window.dispatchEvent(new Event('nx-os-habiller'))"); g.wait_for_timeout(500)
    g.wait_for_timeout(600); g.evaluate("()=>[...document.querySelectorAll('.hb-ong button')].find(x=>x.textContent==='Profils')?.click()"); g.wait_for_timeout(600); print('   profils',g.locator('[data-testid^=hb-profil-p]').count())
    for k in(1,2):
      if g.locator(I('hb-profil-pa')).count(): g.evaluate("()=>document.querySelector('[data-testid=hb-profil-pa]').click()"); g.wait_for_timeout(900)
    a=th(g); ck(a[0]!=s0[0] and a[1]=='akira' and a[2]=='os-seance',n+' : le profil habille l’Atelier seul',a); g.screenshot(path=f'/tmp/n/ts_{n}_a.png')
    g.goto(U+'/'); g.wait_for_timeout(3500); ck(th(g)[:2]==s0[:2],n+' : la Station n’a pas bougé',th(g)); g.screenshot(path=f'/tmp/n/ts_{n}_s.png')
    g.evaluate("localStorage.removeItem('nx-at-theme')"); atelier(); g.wait_for_timeout(1500); ck(th(g)[0]==a[0],n+' : l’Atelier garde son thème, même sur un autre appareil',th(g))
    g.goto(U+'/'); g.wait_for_timeout(3000); g.evaluate("()=>document.querySelector('[data-testid=theme-btn],[aria-label*=\"hème\"]')?.click()"); g.wait_for_timeout(700)
    if g.locator('[data-testid=theme-pick-os-brume]').count(): g.evaluate("()=>document.querySelector('[data-testid=theme-pick-os-brume]').click()"); g.wait_for_timeout(900); ck(th(g)[1]=='os-brume',n+' : sur la Station, on change toujours la Station',th(g)); atelier(); ck(th(g)[0]==a[0],n+' : et l’Atelier ne bouge pas')
    else: ck(False,n+' : menu des thèmes introuvable')
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
