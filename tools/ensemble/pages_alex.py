# un livre d'Alexandrie se change en lisant : le crayon, « Les pages » ; gardé, repris, remis comme avant ; livre et Codex
from base import *
I=lambda i:f'[data-testid={i}]'
ET="()=>{const e=document.querySelector('.ax-reader');return [getComputedStyle(e).getPropertyValue('--paper').trim(),getComputedStyle(e).getPropertyValue('--acc').trim(),e.className.replace(/\\s+/g,' '),e.getAttribute('style')||'']}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  def lire(g,k):
    g.goto(U+'/'); g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(5000); g.evaluate("k=>window.__nxos.ouvrirApp('alexandrie',{name:'alexandrie',book:k})",k); g.wait_for_selector('.ax-reader',timeout=30000); g.wait_for_timeout(5000)
  for n,W in (('t',(393,852)),('p',(1440,900))):
    for k in ('sekiro','miyazaki') if n=='t' else ('dark-souls','art-de-la-guerre'):
      g=page(b,n+k,'brichel',tel=W[0]<600,W=W); g.on('dialog',lambda d:d.accept()); g.on('pageerror',lambda e:print('ERREUR',str(e)[:200]))
      try: lire(g,k)
      except Exception as e: print(k,'pas ouvert',str(e)[:80]); g.screenshot(path=f'/tmp/n/al_{n}{k}x.png'); g.close(); continue
      a=g.evaluate(ET); cx='cx-r' in a[2]; print(k,'codex' if cx else 'livre',a[0],a[1]); g.screenshot(path=f'/tmp/n/al_{n}{"c" if cx else "l"}0.png')
      T(g,'alex-fix'); g.wait_for_selector(I('alex-crayon')); g.wait_for_timeout(300); g.screenshot(path=f'/tmp/n/al_{n}{"c" if cx else "l"}1.png'); T(g,'alex-pages'); g.wait_for_selector(I('les-pages')); g.wait_for_timeout(600); m=g.evaluate(ET); ok(f'{n} {k} : ouvrir ne change rien',m==a) 
      ok(f'{n} {k} : pas encore de « Pages d’origine »',g.locator(I('lp-origine')).count()==0)
      if cx: g.locator(I('lp-cxPage-Bordeaux')).click(); g.wait_for_timeout(600); T(g,'lp-lisere'); g.locator(I('lp-cxTint-Or')).click()
      else: T(g,'lp-tone-kraft'); T(g,'lp-texture'); T(g,'lp-tex-canvas')
      g.wait_for_timeout(1500); d=g.evaluate(ET); ok(f'{n} {k} : il change tout de suite {d[0]} {d[1]}',d!=a and not (d[0]==a[0] and not cx)); g.screenshot(path=f'/tmp/n/al_{n}{"c" if cx else "l"}2.png')
      T(g,'lp-garder'); g.wait_for_selector(I('les-pages'),state='detached'); g.wait_for_timeout(1500); lire(g,k); r=g.evaluate(ET); ok(f'{n} {k} : gardé après rechargement',r[0]==d[0] and r[2]==d[2] and sorted(r[3].split(';'))==sorted(d[3].split(';')))
      T(g,'alex-fix'); T(g,'alex-pages'); g.wait_for_timeout(500); g.screenshot(path=f'/tmp/n/al_{n}{"c" if cx else "l"}3.png'); T(g,'lp-origine'); g.wait_for_selector(I('les-pages'),state='detached'); g.wait_for_timeout(1500); r=g.evaluate(ET); ok(f'{n} {k} : revenu à l’origine',r[:3]==a[:3] and sorted(r[3].split(';'))==sorted(a[3].split(';')))
      T(g,'alex-fix'); T(g,'alex-texte'); g.wait_for_timeout(1000); ok(f'{n} {k} : le texte aussi se corrige',g.locator(I('alex-fixbar')).count()==1);
      lire(g,k); ok(f'{n} {k} : un seul crayon',g.locator('.ax-rbar '+I('alex-modify')).count()==0); T(g,'alex-fix'); g.wait_for_timeout(300); T(g,'alex-modify'); g.wait_for_timeout(1500); ok(f'{n} {k} : « Tout le livre » ouvre son texte',g.locator('textarea').count()>=1); g.screenshot(path=f'/tmp/n/al_{n}{"c" if cx else "l"}4.png'); g.close()
  print('JS',[e for e in ERR if e[1]=='JS'][:4]); b.close()
