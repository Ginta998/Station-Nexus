import json,os,re,glob,base64,shutil
E='/home/claude/essai/'; B=E+'app/build/'; O=E+'page/'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'m')
T=set(json.load(open(E+'medias.json'))); vt,vo=(json.load(open(E+f'vu_{a}.json')) for a in 'to'); V=vt+[x for x in vo if x not in vt]
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode(); M=B+'static/media/'; T={n for n in T if os.path.exists(M+n) and not n.endswith('mp3')}
img=[n for n in T if not n.endswith('woff2')]; gros=[n for n in img if os.path.getsize(M+n)>150e3]
P={n:b64(M+n) for n in img if n not in gros}; [shutil.copy(M+n,O+'m/'+n) for n in gros]
for d in ('portraits','marque','navigation','equipe','cosmic-bunny'):
    for r,_,f in os.walk(B+d):
        for n in f:
            if n.endswith(('png','webp','jpg','svg')) and os.path.getsize(r+'/'+n)<150e3: P[os.path.relpath(r+'/'+n,B)]=b64(r+'/'+n)
TS={n for n in os.listdir(M) if n.endswith(('webp','png','jpg','svg')) and n not in T}
g2=[n for n in TS if os.path.getsize(M+n)>150e3]; json.dump({n:b64(M+n) for n in TS if n not in g2},open(O+'images2.json','w')); [shutil.copy(M+n,O+'m/'+n) for n in g2]; gros+=g2; TT=set(T)|TS; T|=TS
PUB=B
for d in ('nexus-shop','marketplace','modules','demarrage','equipe','vitrine','alexandrie','essai'):
    for r,_,f in os.walk(PUB+d):
        for n in f:
            if n.split('.')[-1] in ('gb','txt','mp3') or (n.endswith('woff2') and ('livret' in r or 'prototypes' in r)): continue
            q=O+os.path.relpath(r+'/'+n,PUB); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copy(r+'/'+n,q)
            if n.endswith('.html'):
                h=open(q,errors='surrogateescape').read(); pont=open(E+'pont.html').read()
                h=re.sub(r'url\((fonts/[a-z0-9-]+\.woff2)\)',lambda m:f'url(data:font/woff2;base64,{b64(r+"/"+m[1])})' if 'modules/' in r else m[0],h); i=h.lower().find('<head>'); h=h[:i+6]+pont+h[i+6:] if i>=0 else pont+h; open(q,'w',errors='surrogateescape').write(h)
P.update({k+'.webp':v for k,v in json.load(open(E+'im.json')).items()})
for i,x in (json.load(open(E+'affiches.json')) if os.path.exists(E+'affiches.json') else {}).items(): P[i+'/poster.webp']=x['poster']; P[i+'/une.webp']=x['une']
def der(x): # le même morceau, dans la construction du jour
    d,n=os.path.split(x); g=glob.glob(f"{B}{d[1:]}/{n.split('.')[0]}.*"+('.js' if '/js/' in x else '.css')); return g[0] if g else print('disparu',x)
J=[der(x) for x in V if x.startswith('/static/js/') and x.endswith('.js')]; C=[der(x) for x in V if x.startswith('/static/css/')]
J=[j for j in J if j]; C=[c for c in C if c]; main=[j for j in J if '/main.' in j]; J=[j for j in dict.fromkeys(J) if j and j not in main]; cm=[c for c in C if '/main.' in c]; C=cm[:1]+[c for c in dict.fromkeys(C) if c and c not in cm]
lis=lambda p:re.sub(r'\b[\w$]+\.p\+"static/media/([^"]+)"',r'__M("\1")',open(p).read())
ACC=json.load(open(E+'accueil.json')) if os.path.exists(E+'accueil.json') and not os.environ.get('NX_MESURE') else []
toutJ=sorted(glob.glob(B+'static/js/*.chunk.js')); num=lambda j:os.path.basename(j).split('.')[0]
J=[j for j in toutJ if num(j) in ACC]; open(O+'station.js','w').write('\n;'.join(lis(j) for j in J+main[:1]))
reste=[j for j in toutJ if j not in J]; LOIN=[j for j in reste if os.path.getsize(j)>90e3]; PRES_=[j for j in reste if j not in LOIN]
open(O+'suite.js','w').write('\n;'.join(lis(j) for j in PRES_)); CK={}
for j in LOIN: n='s'+num(j)+'.js'; open(O+n,'w').write(lis(j)); CK[num(j)]=n
print('à la demande',[(v,os.path.getsize(O+v)//1000) for v in CK.values()],'suite',os.path.getsize(O+'suite.js')//1000,'station',os.path.getsize(O+'station.js')//1000)
css='\n'.join(open(c).read() for c in C)
POL={}
def u(m):
    n=m[1]
    if n.endswith('woff2') and n in T: POL[n]=b64(M+n); return f'url(M:{n})'
    return f'url(M:{n})' if n in T else 'url(data:,)'
RX=r'url\(["\']?/static/media/([^)"\']+)["\']?\)'
LT={}
def loin(n): # les lettrages des pages ouvertes plus tard (l'atelier d'affiches…) : rangés avec les images qui arrivent après
    if n.endswith('woff2') and os.path.exists(M+n): LT[n]=b64(M+n); return f'url(M:{n})'
    return f'url(M:{n})' if n in T else 'url(data:,)'
json.dump({os.path.basename(c):re.sub(RX,lambda m:loin(m[1]),open(c).read()) for c in glob.glob(B+'static/css/*.css') if c not in C},open(O+'suite.json','w'))
css=re.sub(r'url\(["\']?/static/media/([^)"\']+)["\']?\)',u,css); open(O+'station.css','w').write(css)
FAM={}
for bl in re.findall(r'@font-face\s*{[^}]*}',css):
    f=re.search(r'font-family:\s*["\']?([^;"\'}]+)',bl); ns=re.findall(r'url\(M:([^)]+\.woff2)\)',bl)
    for n in ns: FAM.setdefault(f[1].strip(),[]).append(n)
FAM={k:sorted(set(v)) for k,v in FAM.items()}; FAM={k.replace('\\',''):v for k,v in FAM.items()}; json.dump(POL,open(O+'polices.json','w')); POLF=[]
for i,(k,v) in enumerate(FAM.items()): json.dump({n:POL[n] for n in v},open(O+f'f{i}.json','w')); POLF.append(f'f{i}')
FAM={k:f'f{i}' for i,k in enumerate(FAM)}
print('polices',len(POL),sum(len(v) for v in POL.values())*3//4000,'familles',len(FAM))
DD={}
for n in '0123': DD.update(json.load(open(E+f'v3_o{n}.json'))[1])
DD={k:v for k,v in DD.items() if not k.startswith('/creations')}; DD.update(json.load(open(E+'sortie_d.json'))['d']); DD['/admin/themes']=[]
# la vitrine : quatre œuvres à la une, des chapitres à lire, des goûts déjà dits, et les affiches faites avec l'atelier d'affiches
DD['/membership/plan']['enabled']=True
DD['/settings']['featured_ids']=['a19096de-7bf8-4710-8ac6-93c586863754','1d36d842-3b20-48fb-a204-bcabc40ee900','4a017a42-28e7-4c7a-ab4d-dba98ea88daf','33de734b-5ba8-4870-8f0e-d5ef3d1677aa']; DD['/auth/me']['user']['favorites']=['f323f5f9-5b64-4659-9c1d-50bc92b29a4b','1d36d842-3b20-48fb-a204-bcabc40ee900']
IMS=json.load(open(E+'im.json')); CH=DD['/creations/d6feb459-4a35-4b8f-926b-16d0b30afe68']['chapters']; AFF=json.load(open(E+'affiches.json')) if os.path.exists(E+'affiches.json') else {}
for o in DD['/creations']+[DD[k] for k in DD if k.startswith('/creations/')]:
    if o['id'] in ('28d5fefc-58f0-4a61-8fc2-b022f6537689','a19096de-7bf8-4710-8ac6-93c586863754'): n=3 if o['id']=='28d5fefc-58f0-4a61-8fc2-b022f6537689' else 6; o['chapters_count']=n; (o.update(chapters=[dict(CH[i%len(CH)],id=f'c{i}',title=f'Chapitre {i+1}') for i in range(n)]) if 'chapters' in o else 0)
    o['has_bg']=bool(o.get('has_bg')) and o['id']+'/bg' in IMS
    if o['id'] in AFF: o['affiche']={'v':'1','titre':o['title'],'fond':AFF[o['id']]['fond'],'une':True,'fond_im':False}; o['has_poster']=True
# leurs réglages, pour que « Retoucher son affiche » reparte de la bonne image
IMG=json.load(open(E+'im.json')); REG={'a19096de-7bf8-4710-8ac6-93c586863754':dict(modele='cinema',fond='#101116',vif='#c8872e',police='league'),'4a017a42-28e7-4c7a-ab4d-dba98ea88daf':dict(modele='bandeau',fond='#efe8da',vif='#c8872e',police='bodoni'),'33de734b-5ba8-4870-8f0e-d5ef3d1677aa':dict(modele='relief',fond='#f2ede3',vif='#c8872e',police='cormorant')}
for i,r in REG.items():
    if i in AFF: DD[f'/creations/{i}/affiche']={'creation_id':i,'v':'1','reglages':{**r,'decor':'','entier':1,'fixe':1},'sources':['data:image/webp;base64,'+IMG[i+'/bg']]}
[DD.pop(k,0) for k in ('/admin/backup','/admin/journal')]
DD=json.loads(json.dumps(DD,ensure_ascii=False).replace(' Tesla',' Kurogane'))
D2={k:DD.pop(k) for k in list(DD) if k.startswith('/admin/vision') or k.endswith('/affiche')}
BB='d6feb459-4a35-4b8f-926b-16d0b30afe68'; CR=[{'name':'Brichel Louzala','role':'Histoire'},{'name':'Camila Ramos','role':'Illustrations'}]; DD['/creations/'+BB]['credits']=CR  # pour voir les crédits défiler
for x in DD['/creations']:
    if x['id']==BB: x['credits']=CR
json.dump(DD,open(O+'donnees.json','w'),ensure_ascii=False); json.dump(D2,open(O+'donnees2.json','w'),ensure_ascii=False); 
VU=set(json.load(open(E+'vus.json'))) if os.path.exists(E+'vus.json') else None
if VU:
    I2=json.load(open(O+'images2.json')); tard={k:v for k,v in P.items() if k in TT and k not in VU}; I2.update(tard); json.dump(I2,open(O+'images2.json','w')); P={k:v for k,v in P.items() if k not in tard}
I2=json.load(open(O+'images2.json')); I2.update(LT); json.dump(I2,open(O+'images2.json','w')); json.dump(P,open(O+'images.json','w'))
S={x[1:]:b64(B+x[1:]) for x in V if x.startswith('/sons/') and x.endswith('mp3') and os.path.exists(B+x[1:])}; S.update({n:b64(M+n) for n in os.listdir(M) if n.endswith('mp3')}); json.dump(S,open(O+'sons.json','w'))
# les petites images (icônes des thèmes) arrivent avec la page ; les grands décors sont des fichiers à part, demandés seulement quand on les montre
I2=json.load(open(O+'images2.json')); I1=json.load(open(O+'images.json'))
APRES=[k for k in I1 if k.startswith(('portraits/','cosmic-bunny/','equipe/'))]
for k in APRES: I2[k]=I1.pop(k)
# les décors : de petits paquets de 300 Ko, demandés quand on en montre un ; les vignettes des décors ont leur paquet, qui part tout de suite
DP={}; VG={}; LD=[]; enCss=css+open(O+'suite.json').read()
for k,v in list(I2.items()):
    n=len(v)*3//4
    if k.startswith('thumb'): VG[k]=I2.pop(k); DP[k]='vignettes'
    elif n<7000: I1[k]=I2.pop(k)
    elif n>7000 and not k.endswith('woff2') and '/' not in k and k not in enCss: LD.append((n,k))
json.dump(VG,open(O+'vignettes.json','w')); NP=44; PP=[{} for _ in range(NP)]
for n,k in sorted(LD,reverse=True): i=min(range(NP),key=lambda j:sum(map(len,PP[j].values()))); PP[i][k]=I2.pop(k); DP[k]=f'p{i}'
for i,d in enumerate(PP): json.dump(d,open(O+f'p{i}.json','w'))
json.dump(I2,open(O+'images2.json','w')); json.dump(I1,open(O+'images.json','w')); print('à part',len(os.listdir(O+'m')))
import struct
for f in ['images','images2','polices','sons']+POLF+['vignettes']+[f'p{i}' for i in range(NP)]: # un seul fichier par paquet : sommaire, puis les octets
    d=json.load(open(O+f+'.json')); s={}; c=[]; o=0
    for k,v in d.items(): x=base64.b64decode(v); s[k]=[o,len(x)]; c.append(x); o+=len(x)
    t=json.dumps(s,separators=(',',':')).encode(); open(O+f+'.bin','wb').write(struct.pack('<I',len(t))+t+b''.join(c)); os.remove(O+f+'.json')
W=sum(os.path.getsize(O+f) for f in ('images.bin','donnees.json','station.css'))
liens=''.join(f'<link rel="stylesheet" data-href="/static/css/{os.path.basename(c)}"><link rel="stylesheet" data-href="__R/static/css/{os.path.basename(c)}">' for c in C[1:])
open(O+'index.html','w').write(f'''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Station Nexus</title><link rel="preload" as="script" href="station.js">
<meta name="claude:search" content="Station Nexus, la Station d'un artiste : ses œuvres, ses thèmes, son Atelier, le Nexus Shop et Alexandrie. On visite, on compose l'accueil, on change de thème et on crée ; tout reste dans ce navigateur.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{{background:#04060d}}</style></head><body>
<div id="nx-pre" style="position:fixed;inset:0;z-index:2147483000;display:grid;place-content:center;justify-items:center;gap:22px;background:#04060d;color:#eef2f8;font:600 20px/1.3 system-ui,sans-serif;text-align:center;transition:opacity .45s"><span>La Station arrive</span><i style="display:block;width:200px;height:3px;background:rgba(238,242,248,.18)"><i id="barre" style="display:block;height:100%;background:#eef2f8;transform:scaleX(0);transform-origin:left"></i></i></div>
<div id="root"></div>
<script>window.__FAM={json.dumps(FAM)};window.__APRES={json.dumps(APRES)};window.__CK={json.dumps(CK)};window.__DP={json.dumps(DP)};window.__GROS={json.dumps(gros)};window.__SEC={open(E+'secours.json').read()};window.__POIDS={W};</script>{open(E+'depart.html').read()}</body></html>''')
t=open(E+'tete.js').read().replace('window.__NX_BACKEND = S;','window.__NX_BACKEND = S; '+f'''{json.dumps([os.path.basename(c) for c in C[1:]])}.forEach((n) => {{ const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-href", R + "static/css/" + n); document.head.append(l); }});'''); open(O+'tete.js','w').write(t)
for f in sorted(os.listdir(O)): print(f,os.path.getsize(O+f) if os.path.isfile(O+f) else len(os.listdir(O+f)))
print(len(J),len(C),len(set(re.findall(r'__M\("([^"]+)"\)',open(O+'station.js').read()))-T))
