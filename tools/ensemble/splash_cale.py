# Chaque splash, filmé en vrai : le son tombe-t-il sur l'image ? La fin est-elle un fondu sans clignement ?
from base import *
import sys,io,json,base64,re,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
src=open('/home/claude/station-nexus/frontend/src/data/demarrage.js').read()
def liste(nom):
  i=src.index('export const '+nom); b=src[i:src.index('];',i)]; return [(m[0],re.findall(r'"([^"]+)"',m[1])) for m in re.findall(r'\{ id: "(\w+)".*?sons: \[([^\]]*)\]',b)]
SPL=liste('SPLASHS'); ATE=liste('ATELIERS'); quoi=sys.argv[1] if len(sys.argv)>1 else 'splash'; seul=sys.argv[2].split(',') if len(sys.argv)>2 else None; tous=len(sys.argv)>3
L=[(t,s) for t,ss in (SPL if quoi=='splash' else ATE) if not seul or t in seul for s in ((ss or ['']) if tous else (ss or [''])[:1])]
st0=api('brichel','','GET','/settings'); st0=st0[1] if isinstance(st0,tuple) else st0
def regle(dm):
  s=dict(st0); s['demarrage']=dm; r=api('brichel','','PUT','/settings',s); return r
F=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS+['--autoplay-policy=no-user-gesture-required'])
  for tile,son in L:
    regle({quoi:tile,quoi+'_son':son} if quoi=='splash' else {'atelier':tile,'atelier_son':son})
    g=page(b,'p','brichel',tel=True,W=(386,858)); g.add_init_script("window.__nxCale=[];try{localStorage.setItem('sx_intro_off','0');sessionStorage.setItem('sx_start_done','1')}catch(e){};window.addEventListener('message',e=>{const d=e.data||{};if(d.nx&&String(d.nx).startsWith('demarrage'))(window.__msg=window.__msg||[]).push([performance.timeOrigin+performance.now(),d.nx,d.dans])});new MutationObserver(()=>{if(!window.__out&&document.querySelector('.intro-out,.at-dem.out,.nxs2.fin,.nxos-splash.fin,.lb-root.leaving'))window.__out=performance.timeOrigin+performance.now();if(window.__out&&!window.__fin&&!document.querySelector('.intro-root,.at-dem,.nxs2,.nxos-splash,.lb-root'))window.__fin=performance.timeOrigin+performance.now()}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})")
    if quoi=='splash':
      g.goto(U+'/'); 
      try: g.wait_for_selector('[data-testid=boot-porte],[data-testid=boot-dem]',timeout=15000)
      except Exception: print(tile,'pas de splash'); F.append(tile); g.close(); continue
      cd=g.context.new_cdp_session(g); fr=[]
      cd.on('Page.screencastFrame',lambda e:(fr.append((e['metadata']['timestamp'],e['data'])),cd.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})))
      if g.query_selector('[data-testid=boot-porte]'): g.click('[data-testid=boot-porte]')
      cd.send('Page.startScreencast',{'format':'jpeg','quality':60,'maxWidth':200,'maxHeight':440})
    else:
      g.goto(U+'/planning'); g.wait_for_timeout(2500); g.mouse.click(5,5); cd=g.context.new_cdp_session(g); fr=[]
      cd.on('Page.screencastFrame',lambda e:(fr.append((e['metadata']['timestamp'],e['data'])),cd.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})))
      cd.send('Page.startScreencast',{'format':'jpeg','quality':60,'maxWidth':200,'maxHeight':440}); g.evaluate("history.pushState({},'','/atelier');dispatchEvent(new PopStateEvent('popstate'))")
    for _ in range(80):
      g.wait_for_timeout(250)
      if g.evaluate("!!window.__fin"): break
    g.wait_for_timeout(900); cd.send('Page.stopScreencast')
    r=g.evaluate("({c:(window.__nxCale||[]).map(x=>({...x,vise:x.vise+performance.timeOrigin})),out:window.__out,fin:window.__fin,m:window.__msg||[]})")
    A=[(t*1000,np.asarray(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB').resize((100,220)),float)) for t,d in fr]
    T=np.array([a[0] for a in A]); Y=np.array([a[1].mean() for a in A]); D=np.array([0]+[abs(A[i][1]-A[i-1][1]).mean()/max(.016,(T[i]-T[i-1])/1000)/60 for i in range(1,len(A))])
    out=r['out'] or T[-1]; fin=r['fin'] or T[-1]; pr=[c for c in r['c'] if c['id']!='s017' and c['id'] not in('s038','s099')]; t0=(next((m[0] for m in r['m'] if m[1]=='demarrage-son'),None) or T[0])
    # la fin : la lumière va de la dernière image du splash à la Station sans dépasser ni replonger ; aucun grand trou entre deux images
    e=(T>=out-250)&(T<=fin+500); te,ye=T[e],Y[e]; depart=ye[0] if len(ye) else 0; arrive=ye[-1] if len(ye) else 0; dep=max(0,ye.max()-max(depart,arrive)) if len(ye) else 0; creux=max(0,min(depart,arrive)-ye.min()) if len(ye) else 0
    tf=T[(T>=out)&(T<=fin-60)]; trou=max(np.diff(tf)) if len(tf)>2 else 999
    for c in pr[:1]:
      w=(T>=c['vise']-900)&(T<=c['vise']+900); 
      k=int(np.argmax(np.where(w,D,0))); ec=T[k]-c['vise']
      print(f"{tile:10} {son:5} pic à {(c['vise']-t0)/1000:4.2f}s  image la plus vive {ec:+5.0f} ms  entré {c['de']:.2f}  | fin : éclat {dep:4.1f} creux {creux:4.1f} trou {trou:4.0f} ms  fondu {fin-out:4.0f}  img {len(A)}",flush=True)
    if not pr: print(f"{tile:10} {son:5} SANS SON | fin : éclat {dep:4.1f} creux {creux:4.1f} trou {trou:4.0f} fondu {fin-out:4.0f} sons {[c['id'] for c in r['c']]}",flush=True)
    if dep>4 or creux>4: F.append(tile+' clignement')
    np.savez(f'/tmp/n/cale_{quoi}_{tile}_{son}.npz',T=T-t0,Y=Y,D=D,v=(pr[0]['vise']-t0 if pr else 0),out=out-t0,fin=fin-t0)
    J_=[a for a in A if out-300<=a[0]<=fin+300]; 
    if J_: 
      ix=np.linspace(0,len(J_)-1,8).astype(int); im=Image.new('RGB',(808,220)); [im.paste(Image.fromarray(J_[i][1].astype('uint8')),(n*101,0)) for n,i in enumerate(ix)]; im.save(f'/tmp/n/fin_{quoi}_{tile}.png')
    g.close()
  b.close()
regle(st0.get('demarrage') or {}); print('FAUTES',F)
