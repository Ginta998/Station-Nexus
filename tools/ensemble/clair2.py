from neu import *
import urllib.request
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); urllib.request.urlopen(L0+'/_anciens')
  for W in (390,1440):
    A=humain(b,'Ada','ada',W,780,W<900); A.add_init_script("localStorage.setItem('sx_theme','albatre');localStorage.setItem('sx_theme_srv',JSON.stringify({key:'albatre',theme:'albatre'}))")
    A.goto(U+'/ada-okonkwo/salon'); A.wait_for_selector('[data-testid=liaison]'); A.wait_for_timeout(1500); voir(A,'clair-liste%d'%W); tap(A,'cp-fil-general'); A.wait_for_timeout(900); tap(A,'rc-plus-s2'); A.wait_for_timeout(400); voir(A,'clair%d'%W)
  V=humain(b,'V',None,390,780,True); V.add_init_script("localStorage.setItem('sx_theme','albatre')"); V.goto(U+'/ada-okonkwo/salon'); V.wait_for_selector('[data-testid=salon-porte]'); V.wait_for_timeout(1000); voir(V,'porte')
  b.close()
print(len(ERR),'erreurs')
