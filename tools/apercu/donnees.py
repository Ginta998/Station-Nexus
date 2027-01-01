# les données du banc : œuvres, réglages, affiches
import sys,json,base64,io,urllib.request; sys.path.insert(0,'/home/claude/reel'); sys.argv=['x']
from base import api,J,L0
from PIL import Image
D={}
def G(p):
    try: return api("brichel","","GET",p)
    except Exception: return {"_":1}
for p in "/site/live /settings /creations /categories /themes /music/status /ambiences /offres /journal /announcements /profiles /membership/plan /me/entitlements /journal/categories /sorties /roadmap /credits/ici /voyage/amies /legal-info /finances/commissions /auth/me /admin/themes /atelier/config /notifications /admin/calendrier /admin/tour /admin/soutien /problemes/miens /voyage/passeport /admin/voyage-porte /salle/fils /salon/fils /voyage/destinations /garde/defi /subscribers /comments /shop /atelier/universes /atelier/items /admin/demandes /services".split():
    d=G(p); 
    if not(isinstance(d,dict) and d.get('_')): D[p]=d
IM={}
for o in D['/creations']:
    f=G('/creations/'+o['id']); f.update(poster='',bg_image=''); D['/creations/'+o['id']]=f
    for k in ('poster','bg','une'):
        try: r=urllib.request.urlopen(f"{L0}/api/creations/{o['id']}/{k}"+('?w=900' if k=='poster' else ''))
        except Exception: continue
        b=r.read()
        try: m=Image.open(io.BytesIO(b)).convert('RGB')
        except Exception: continue
        m.thumbnail((1600,1350)); x=io.BytesIO(); m.save(x,'WEBP',quality=84); IM[f"{o['id']}/{k}"]=base64.b64encode(x.getvalue()).decode()
print(len(D),[o['title'] for o in D['/creations']],len(IM),sum(map(len,IM.values()))//1000, D['/auth/me'])
json.dump({'d':D},open('sortie_d.json','w'),ensure_ascii=False); json.dump(IM,open('im.json','w'))
