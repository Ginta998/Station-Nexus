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
def der(x): # le même morceau, dans la construction du jour
    d,n=os.path.split(x); g=glob.glob(f"{B}{d[1:]}/{n.split('.')[0]}.*"+('.js' if '/js/' in x else '.css')); return g[0] if g else None
J=[der(x) for x in V if x.startswith('/static/js/') and x.endswith('.js')]; C=[der(x) for x in V if x.startswith('/static/css/')]
main=[j for j in J if '/main.' in j]; J=[j for j in dict.fromkeys(J) if j and j not in main]; cm=[c for c in C if '/main.' in c]; C=cm[:1]+[c for c in dict.fromkeys(C) if c and c not in cm]
lis=lambda p:re.sub(r'\b[\w$]+\.p\+"static/media/([^"]+)"',r'__M("\1")',open(p).read())
open(O+'station.js','w').write('\n;'.join(lis(j) for j in J+main[:1]))
tous=[j for j in glob.glob(B+'static/js/*.chunk.js') if j not in J and 1]; open(O+'suite.js','w').write('\n;'.join(lis(j) for j in tous))
css='\n'.join(open(c).read() for c in C)
def u(m):
    n=m[1]; return f'url(data:font/woff2;base64,{b64(M+n)})' if n.endswith('woff2') and n in T else f'url(M:{n})' if n in T else 'url(data:,)'
RX=r'url\(["\']?/static/media/([^)"\']+)["\']?\)'
json.dump({os.path.basename(c):re.sub(RX,lambda m:f'url(M:{m[1]})' if m[1] in T and not m[1].endswith('woff2') else 'url(data:,)',open(c).read()) for c in glob.glob(B+'static/css/*.css') if c not in C},open(O+'suite.json','w'))
css=re.sub(r'url\(["\']?/static/media/([^)"\']+)["\']?\)',u,css); open(O+'station.css','w').write(css)
DD={}
for n in '0123': DD.update(json.load(open(E+f'v3_o{n}.json'))[1])
DD={k:v for k,v in DD.items() if not k.startswith('/creations')}; DD.update(json.load(open(E+'sortie_d.json'))['d']); DD['/admin/themes']=[]
[DD.pop(k,0) for k in ('/admin/backup','/admin/journal')]
json.dump(DD,open(O+'donnees.json','w'),ensure_ascii=False); 
VU=set(json.load(open(E+'vus.json'))) if os.path.exists(E+'vus.json') else None
if VU:
    I2=json.load(open(O+'images2.json')); tard={k:v for k,v in P.items() if k in TT and k not in VU}; I2.update(tard); json.dump(I2,open(O+'images2.json','w')); P={k:v for k,v in P.items() if k not in tard}
json.dump(P,open(O+'images.json','w'))
S={x[1:]:b64(B+x[1:]) for x in V if x.startswith('/sons/') and x.endswith('mp3') and os.path.exists(B+x[1:])}; S.update({n:b64(M+n) for n in os.listdir(M) if n.endswith('mp3')}); json.dump(S,open(O+'sons.json','w'))
W=sum(os.path.getsize(O+f) for f in ('images.json','donnees.json','station.css'))
liens=''.join(f'<link rel="stylesheet" data-href="/static/css/{os.path.basename(c)}"><link rel="stylesheet" data-href="__R/static/css/{os.path.basename(c)}">' for c in C[1:])
open(O+'index.html','w').write(f'''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Station Nexus</title>
<meta name="claude:search" content="Station Nexus, la Station d'un artiste : ses œuvres, ses thèmes, son Atelier, le Nexus Shop et Alexandrie. On visite, on compose l'accueil, on change de thème et on crée ; tout reste dans ce navigateur.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{{background:#04060d}}</style></head><body>
<div id="nx-pre" style="position:fixed;inset:0;z-index:2147483000;display:grid;place-content:center;justify-items:center;gap:22px;background:#04060d;color:#eef2f8;font:600 20px/1.3 system-ui,sans-serif;text-align:center;transition:opacity .45s"><span>La Station arrive</span><i style="display:block;width:200px;height:3px;background:rgba(238,242,248,.18)"><i id="barre" style="display:block;height:100%;background:#eef2f8;transform:scaleX(0);transform-origin:left"></i></i></div>
<div id="root"></div>
<script>window.__GROS={json.dumps(gros)};window.__SEC={open(E+'secours.json').read()};window.__POIDS={W};</script><script src="tete.js"></script></body></html>''')
t=open(E+'tete.js').read().replace('window.__NX_BACKEND = S;','window.__NX_BACKEND = S; '+f'''{json.dumps([os.path.basename(c) for c in C[1:]])}.forEach((n) => {{ const l = document.createElement("link"); l.rel = "stylesheet"; l.setAttribute("data-href", R + "static/css/" + n); document.head.append(l); }});'''); open(O+'tete.js','w').write(t)
for f in sorted(os.listdir(O)): print(f,os.path.getsize(O+f) if os.path.isfile(O+f) else len(os.listdir(O+f)))
print(len(J),len(C),len(set(re.findall(r'__M\("([^"]+)"\)',open(O+'station.js').read()))-T))
