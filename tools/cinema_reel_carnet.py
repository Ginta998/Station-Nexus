# Bobine de film à la main, style « carnet » (Hand Drawn Icon Pack) : un trait d'encre tremblé, sans aplat.
import math, random
from PIL import Image, ImageDraw
random.seed(11); S=512; W=19
im=Image.new("L",(S,S),0); d=ImageDraw.Draw(im)
def wob(pts,amp=4): return [(x+random.uniform(-amp,amp),y+random.uniform(-amp,amp)) for x,y in pts]
def circ(cx,cy,r,n=44,amp=3.5,a0=.2,turn=1.0): return wob([(cx+r*math.cos(2*math.pi*turn*i/n+a0),cy+r*math.sin(2*math.pi*turn*i/n+a0)) for i in range(n+1)],amp)
def line(p,w=W): d.line(p,fill=255,width=w,joint="curve")
cx,cy,R=225,228,180
line(circ(cx,cy,R,turn=1.03))                     # le flasque, refermé un peu de travers
line(circ(cx,cy,R-22,40,3,1.0,.55),9)            # la tranche intérieure, en trait fin
for k in range(5):
    a=2*math.pi*k/5-math.pi/2
    line(circ(cx+R*.52*math.cos(a),cy+R*.52*math.sin(a),37,20,2.5))
line(circ(cx,cy,20,14,1.5))
# la pellicule qui se déroule
top=wob([(cx+R*.9,cy+R*.5),(330,372),(470,410)],3); bot=wob([(cx+R*.62,cy+R*.82),(318,425),(462,462)],3)
line(top); line(bot); line([top[-1],bot[-1]])
for t in (.25,.5,.75):
    x=top[1][0]+(top[2][0]-top[1][0])*t; y=top[1][1]+(top[2][1]-top[1][1])*t+16
    d.rectangle([x-7,y,x+7,y+14],fill=255)
im.save("reel2.png")
m=Image.merge("RGBA",(Image.new("L",im.size,255),)*3+(im,))
bb=im.getbbox(); m=m.crop(bb); s=max(m.size); p=int(s*.06); c=Image.new("RGBA",(s+2*p,)*2,(255,255,255,0)); c.alpha_composite(m,((s-m.width)//2+p,(s-m.height)//2+p))
c.resize((112,112),Image.LANCZOS).save("at-cinema.webp","WEBP",quality=82,method=6)
names=['at-radio','at-salon','at-arcade','at-alexandrie']
srcs=[f'/home/claude/station-nexus/frontend/src/assets/iconpacks/carnet/{n}.webp' for n in names]+['at-cinema.webp']
out=Image.new('RGB',(5*140,140),(20,26,36))
for i,f in enumerate(srcs):
  mk=Image.open(f).convert('RGBA').split()[3]; out.paste(Image.new('RGB',mk.size,(201,162,77)),(i*140+14,14),mk)
out.resize((1050,210)).save('cmp.png')
