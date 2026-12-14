import cv2,numpy as np,sys,os
A="/home/claude/station-nexus/frontend/src/assets/"
OUT="/home/claude/carnet/img/"
def load(rel,w):
    im=cv2.imread(A+rel+"/full.webp",cv2.IMREAD_COLOR);h=int(im.shape[0]*w/im.shape[1]);return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
def sketch(im):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
    inv=255-g;b=cv2.GaussianBlur(inv,(0,0),6)
    d=np.clip(g*255/(256-b),0,255)
    d=0.85*d+0.15*g; d=255-(255-d)*1.3
    rng=np.random.default_rng(1);d=d+(rng.random(d.shape)-.5)*16*(d<245)
    a=np.clip((255-d)*1.6,0,255).astype(np.uint8)
    out=np.zeros((*g.shape,4),np.uint8);out[...,0]=30;out[...,1]=34;out[...,2]=38;out[...,3]=a
    return out
def aquarelle(im):
    # simplification + bords foncés + couleurs lavées + bords irréguliers transparents
    s=cv2.edgePreservingFilter(im,flags=1,sigma_s=40,sigma_r=0.35)
    s=cv2.stylization(s,sigma_s=30,sigma_r=0.25) if False else s
    hsv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV).astype(np.float32);hsv[...,1]*=0.8;hsv[...,2]=hsv[...,2]*0.85+38
    s=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    g=cv2.cvtColor(s.astype(np.uint8),cv2.COLOR_BGR2GRAY)
    e=cv2.Canny(g,40,110).astype(np.float32);e=cv2.GaussianBlur(e,(0,0),1.2)
    s=s*(1-np.clip(e/255*0.35,0,.35))[...,None]
    h,w=g.shape;rng=np.random.default_rng(3)
    n=cv2.resize(rng.random((h//45+2,w//45+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    n2=cv2.resize(rng.random((h//6+2,w//6+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    s=s*(0.97+0.04*n2[...,None])  # pigment qui granule
    yy,xx=np.mgrid[0:h,0:w];dx=np.minimum(xx,w-1-xx)/w;dy=np.minimum(yy,h-1-yy)/h
    n3=cv2.resize(rng.random((h//14+2,w//14+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    m=np.minimum(dx*w,dy*h)/(0.05*min(w,h))+ (n-0.5)*1.6 + (n3-.5)*.45
    a=np.clip(m,0,1)
    edge=np.clip(1-np.abs(m-1)*4,0,1)*0.18   # le pigment s'accumule au bord de la flaque
    s=s*(1-edge[...,None])
    out=np.dstack([np.clip(s,0,255).astype(np.uint8),(a*235).astype(np.uint8)])
    return out
def save(img,name,q=82):
    cv2.imwrite(OUT+name+".webp",img,[cv2.IMWRITE_WEBP_QUALITY,q]);print(name,img.shape)
for k in ["ch-bleue-matin","ch-verte-jour"]: save(sketch(load("decors-prives/"+k,1000)),k+"-sk")
for k in ["ch-bleue-jour","ch-bleue-soir","ch-bleue-nuit","ch-verte-soir","ch-verte-matin"]: save(load("decors-prives/"+k,800),k)
save(load("decors/konett-dortoir-lampe",800),"ca-dortoir-lampe")
for k,n in [("nostalgie-132","aq-capri"),("nostalgie-045","aq-lac"),("nocturne-120","aq-homer"),("nostalgie-007","aq-or"),]: save(aquarelle(load("decors/"+k,900)),n)
