from base import *
from PIL import Image
F='/mnt/user-data/outputs/images-alexandrie.json'; I=lambda i:f'[data-testid={i}]'
VUE="()=>{const o=[];document.querySelectorAll('.ax-reader figure img').forEach(i=>{if(!i.src.includes('journal-files'))return;const r=i.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width>20&&x>0&&x<innerWidth&&y>0&&y<innerHeight){const e=document.elementFromPoint(x,y);if(e&&(e===i||e.closest('figure')===i.closest('figure')))o.push(i.src.slice(-36))}});return o}"
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for n,W in (('t',(393,852)),('p',(1440,900))):
    g=page(b,n,'brichel',tel=W[0]<600,W=W)
    def alex(k=None):
      g.goto(U+'/atelier'); g.wait_for_selector(I('nxos-dock'),timeout=60000); g.wait_for_timeout(4500); g.evaluate("k=>window.__nxos.ouvrirApp('alexandrie',k?{name:'alexandrie',book:k}:{name:'alexandrie'})",k); g.wait_for_timeout(3500)
    if n=='t':
      alex(); g.set_input_files(I('alex-images-fichier'),F); T(g,'lab-dialog-ok'); g.wait_for_timeout(9000); g.screenshot(path='/tmp/n/ip_fin.png')
      S=[x['fields']['alexandrie']['src'].count('@img') for x in api('brichel','','GET','/atelier/bootstrap').get('items',[]) if (x.get('fields')or{}).get('alexandrie')]; print(S)
    for k in ('bloodborne','elden-ring','dark-souls'):
      alex(k); g.wait_for_selector('.ax-reader'); L=[]; vu=set()
      for p in range(130):
        g.keyboard.press('ArrowRight'); g.wait_for_timeout(750)
        o=set(g.evaluate(VUE))-vu
        if o: vu|=o; g.wait_for_timeout(500); g.screenshot(path='/tmp/n/ipx.png'); L.append(Image.open('/tmp/n/ipx.png').convert('RGB'))
        if len(vu)>={'bloodborne':5,'elden-ring':11,'dark-souls':1}[k]: break
      print(n,k,len(vu)); 
      if L:
        w=300 if n=='t' else 620; L=[i.resize((w,int(i.height*w/i.width))) for i in L]; c=6 if n=='t' else 4; h=L[0].height; o=Image.new('RGB',(c*(w+8),((len(L)-1)//c+1)*(h+8))); [o.paste(i,((j%c)*(w+8),(j//c)*(h+8))) for j,i in enumerate(L)]; o.save(f'/tmp/n/ip_{n}_{k}.png')
    g.close()
  b.close()
