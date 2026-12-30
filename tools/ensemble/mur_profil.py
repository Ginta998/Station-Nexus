# Changer de profil : le mur montre tout de suite les images du nouveau, dans ses trois mouvements
from base import *
I=lambda i:f'[data-testid={i}]'; F=[]
def ck(o,m,x=''):
  print('OK  ' if o else 'FAIL',m,x)
  if not o: F.append(m)
POSE="""([mv,A])=>{const im=(c,n)=>{const k=document.createElement('canvas');k.width=300;k.height=420;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,300,420);x.fillStyle='#fff';x.font='90px sans-serif';x.fillText(n,90,240);return k.toDataURL('image/png')};
 const L=n=>Array.from({length:10},(_,i)=>im(n=='rouge'?`rgb(${200+i},0,0)`:`rgb(0,0,${200+i})`,i));const murs=[{id:'mur-a',nom:'rouge',imgs:L('rouge')},{id:'mur-b',nom:'bleu',imgs:L('bleu').slice(0,A=='mur-b'?8:10)}];
 window.dispatchEvent(new CustomEvent('nx-os-set',{detail:{murs,pages:[[{id:'mm',t:'photo',v:'mur',s:'l',mur:A,...(mv?{mv}:{})}]]}}));setTimeout(()=>window.dispatchEvent(new Event('nx-galerie-maj')),60)}"""
COUL="""async()=>{const S=[...document.querySelectorAll('.wp-mur [style*=background-image],.wp-mur img')].filter(e=>e.getClientRects().length&&!e.closest('.mr span')?.querySelector('.vient')||e.classList.contains('vient'));const o={};for(const e of S){const u=e.src||(e.style.backgroundImage.match(/url\\("?(.*?)"?\\)/)||[])[1];if(!u)continue;const i=new Image();i.src=u;await i.decode().catch(()=>{});const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(i,0,0,8,8);const d=x.getImageData(1,1,1,1).data;const k=d[0]>d[2]?'rouge':'bleu';o[k]=(o[k]||0)+1}return [o,document.querySelector('.wp-nom')?.textContent]}"""
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS); g=page(b,'t','brichel',tel=True,W=(386,858)); g.goto(U+'/atelier?direct'); g.wait_for_selector(I('nxos-dock')); g.wait_for_timeout(2500)
  for mv in('relais','defile','fixe'):
    g.evaluate(POSE,[mv,'mur-a']); g.wait_for_timeout(3500); a=g.evaluate(COUL); g.evaluate(POSE,[mv,'mur-b']); g.wait_for_timeout(2000); z=g.evaluate(COUL)
    ck('rouge' in a[0] and 'bleu' not in a[0],mv+' : premier profil',a); ck('bleu' in z[0] and 'rouge' not in z[0] and z[1]=='bleu',mv+' : le second remplace tout',z); g.screenshot(path=f'/tmp/n/mp_{mv}.png')
  b.close()
print('FAUTES',F,[e for e in ERR if e[1]=='JS'][:4])
