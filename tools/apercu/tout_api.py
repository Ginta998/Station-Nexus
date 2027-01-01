import re,os,json,sys; sys.path.insert(0,'/home/claude/reel'); sys.argv=['x']
from base import api
P=set()
for r,_,f in os.walk('/home/claude/station-nexus/frontend/src'):
    for n in f:
        if n.endswith('.js') and 'essai' not in r: P|=set(re.findall(r'(?:api\.get\(|get\(API ?\+ ?)["`](/[a-z0-9/_-]+)(?:\?[^"`]*)?["`]',open(r+'/'+n).read()))
D={}
for p in sorted(P):
    if re.search(r'search|sgdb|pinterest|embed|autour|export|defense|journal/devices|secours|2fa|licences',p): continue
    try: d=api('brichel','','GET',p)
    except Exception: continue
    if not(isinstance(d,dict) and d.get('_')): D[p]=d
json.dump([[],D],open('v3_o3.json','w')); print(len(P),len(D),sum(len(json.dumps(v)) for v in D.values())); print(sorted(((len(json.dumps(v)),k) for k,v in D.items()),reverse=True)[:8])
