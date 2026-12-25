# ce que pèse le premier écran, morceau par morceau (avant compression)
from base import *
import gzip,collections
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS); A=page(b,'Ada','ada')
  v=api('ada','ada-okonkwo','POST','/admin/voyage-lien',{"prenom":"Lina","niveau":"ensemble","duree":"30j","acces":"cles"}); api(None,'ada-okonkwo','POST','/voyage/tampon',{},{'X-Visa':v['cle']}); pid=v['id']
  L=page(b,'Lina'); R=[]
  A.on('request',lambda r:R.append(r.post_data_buffer or b'') if '/salle/ecran' in r.url and r.method=='POST' else None)
  os_(A,'ada-okonkwo'); L.goto(f"{U}/ada-okonkwo/voyage/v/{v['cle']}"); A.wait_for_selector('.h-cp.monde',timeout=40000); T(A,'cp-bouton'); T(A,'cp-montrer'); T(A,'cp-fermer'); A.wait_for_timeout(5000)
  print('envois',[len(x)//1024 for x in R]); 
  for x in R[:4]:
    ev=json.loads(gzip.decompress(x) if x[:2]==b'\x1f\x8b' else x); c=collections.Counter(); big=[]
    def marche(n,ch):
      if n.get('type')==2:
        for k,val in n.get('attributes',{}).items():
          if isinstance(val,str) and len(val)>2000: c[n['tagName']+'.'+k]+=len(val); big.append((len(val),n['tagName'],k,val[:60]))
      if n.get('type')==3: c['texte'+('.style' if n.get('isStyle') else '')]+=len(n.get('textContent',''))
      for m in n.get('childNodes',[]): marche(m,ch)
    for e in ev:
      if e.get('type')==2: marche(e['data']['node'],0)
      elif 'cv' in e: c['toile']+=len(e['d'])
      else: c['autre']+=len(json.dumps(e))
    print(c.most_common(12)); 
    import re
    for n,t,k,val in sorted(big,reverse=True)[:8]: print('  ',n,t,k,val)
    for e in ev:
      if e.get('type')==2:
        s=json.dumps(e); D=re.findall(r'data:([\w/+.-]+)[^,]*,([A-Za-z0-9+/=%.\-_~!\'()* ]+)',s); q=collections.Counter()
        for ty,d in D: q[ty]+=len(d)
        print('  data:',q.most_common(),len(s),'uniques',len(set(d for _,d in D)),'/',len(D))
  b.close()
