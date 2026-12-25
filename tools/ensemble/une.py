from neu import *
import io,base64; from PIL import Image, ImageDraw
def af():
    im=Image.new('RGB',(800,1200),(40,60,110)); d=ImageDraw.Draw(im); d.ellipse((200,180,600,580),fill=(240,190,140)); d.rectangle((120,640,680,1200),fill=(235,235,230)); d.rectangle((360,640,440,1100),fill=(230,140,20)); o=io.BytesIO(); im.save(o,'JPEG'); return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); C=api('ada','ada-okonkwo','POST','/creations',{"title":"S.A.M : Service après mort","category":"series","launch_type":"episodes","poster":af(),"tagline":"Une série verticale sur l'au-delà administratif."}); print(C.get('id'),C.get('d'))
  s=api('ada','ada-okonkwo','GET','/settings'); s['featured_ids']=[C['id']]; s['une']={**(s.get('une') or {}),'forme':'affiche'}; r=api('ada','ada-okonkwo','PUT','/settings',s); print('forme gardée',r.get('d'),(r.get('une') or {}).get('forme'))
  import re; src=open('/home/claude/station-nexus/frontend/src/lib/themeStore.js').read()
  import subprocess; old=subprocess.run(['git','-C','/home/claude/station-nexus','show','HEAD:frontend/src/lib/themeStore.js'],capture_output=True,text=True).stdout
  K=[]
  for bl in re.split(r'(?=\{ key: ")',old):
    m=re.match(r'\{ key: "([^"]+)"',bl)
    if m and ('pos: "cote"' in bl or 'une: "affiche"' in bl): K.append(m[1])
  print(len(K),K)
  for w,h,tel in ((390,844,True),(1440,900,False)):
    for k in K:
      A=humain(b,k,'ada' if k==K[0] else None,w,h,tel); A.add_init_script(f"localStorage.setItem('sx_theme','{k}')"); A.goto(U+'/ada-okonkwo/'); A.wait_for_timeout(4500); th=A.evaluate("()=>[document.documentElement.dataset.menuPos||'-',document.documentElement.dataset.theme,!!document.querySelector('.hb-affiche,.nx-rail'),!!document.querySelector('.sx-exp .hero'),getComputedStyle(document.body).paddingLeft]"); ok(f'{w} {k} {th}',th[0]!='cote' and not th[2] and th[3] and th[4]=='0px'); d=A.evaluate(DEB); d and print('   ',d); A.screenshot(path=f'/tmp/n/une_{w}_{k}.png'); A.context.close()
  b.close()
print(len(ERR),'erreurs')
