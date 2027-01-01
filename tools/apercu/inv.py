import re,json,os,glob,hashlib,collections
B='/home/claude/essai/app/build/static/media/'; S=set(json.load(open('/home/claude/essai/vu_t.json'))+json.load(open('/home/claude/essai/vu_o.json')))
v={os.path.basename(x) for x in S if '/media/' in x}; h=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()
src=collections.defaultdict(list)
for r,_,f in os.walk('/home/claude/station-nexus/frontend/src'):
    for n in f: src[h(r+'/'+n)].append(r)
M={n:src.get(h(B+n),['?'])[0] for n in os.listdir(B)}
dirs=collections.defaultdict(list); [dirs[d].append(n) for n,d in M.items()]
add=set()
for d in {M[n] for n in v if n in M}:
    im=[n for n in dirs[d] if n.endswith(('webp','jpg','png'))]; t=sum(os.path.getsize(B+n) for n in im)
    if '/iconpacks/' in d or (t<1.5e6 and len(im)<14): add|=set(im)
    elif set(im)-v: print(d[46:],len(im),len(set(im)-v),t//1000)
T=(v&set(M))|add; print(len(v),len(add-v),len(T),sum(os.path.getsize(B+n) for n in T)/1e6, [n for n in v if n not in M][:5])
big=[n for n in T if os.path.getsize(B+n)>150e3]; print('gros',len(big),sum(os.path.getsize(B+n) for n in big)/1e6); json.dump(sorted(T),open('/home/claude/essai/medias.json','w'))
print(collections.Counter(n.split('.')[-1] for n in T)); print([x for x in S if '/js/' in x].__len__(),[x for x in S if '/css/' in x].__len__(),sum('/sons/' in x for x in S))
v={}; 
for d,L in dirs.items():
    mini=sorted([n for n in L if n.endswith('webp')],key=lambda n:os.path.getsize(B+n)); th=[n for n in mini if re.match(r'(thumb|mini|vignette)',n)]
    if not th: continue
    T.add(th[0])
    for n in mini:
        if n not in T: v[n]=th[0]
json.dump(sorted(T),open('/home/claude/essai/medias.json','w')); json.dump(v,open('/home/claude/essai/secours.json','w')); print('secours',len(v),'total',len(T),sum(os.path.getsize(B+n) for n in T)/1e6)
