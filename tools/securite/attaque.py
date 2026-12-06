# Passe d attaque du backend : base simulée (mongomock), aucune donnée réelle touchée.
# Lancer : pip install mongomock-motor ; python3 tools/securite/attaque.py
import os,sys,asyncio
os.environ.update(MONGO_URL="mongodb://x",DB_NAME="t",JWT_SECRET="s"*32,ADMIN_PIN="9999")
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient=mongomock_motor.AsyncMongoMockClient
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","backend"))
import server
from fastapi.testclient import TestClient
c=TestClient(server.app)
res=[]
def chk(name,cond):res.append((name,cond));print(("OK  " if cond else "FAIL"),name)
db=server.db
async def seed():
    await db.creations.insert_one({"id":"film1","title":"Film","is_paid":True,"category":"film","order":0})
    await db.film_media.insert_one({"creation_id":"film1","kind":"film","storage_path":"x","content_type":"video/mp4"})
    await db.creations.insert_one({"id":"free1","title":"Libre","is_paid":False,"order":1})
asyncio.get_event_loop().run_until_complete(seed()) if False else None
import anyio
anyio.run(seed)
# 1 envois de fichiers sans être admin
for path in ["/api/creations/free1/audio","/api/creations/free1/video","/api/creations/free1/reading-audio","/api/creations/free1/assets","/api/intro/video","/api/ambiences/a1/audio"]:
    r=c.post(path,files={"file":("x.mp3",b"abc","audio/mpeg")})
    chk(f"envoi refusé sans admin {path} ({r.status_code})",r.status_code in (401,403))
# 2 film payant
async def fake_get(p): return (b"VIDEO",'video/mp4')
server._storage_get=fake_get
r=c.get("/api/creations/film1/video?kind=film");chk(f"film payant refusé sans compte ({r.status_code})",r.status_code==403)
r=c.post("/api/auth/register",json={"email":"a@b.fr","password":"12345678","birthdate":"1990-01-01"},headers={"x-forwarded-for":"1.1.1.1, 10.0.0.1"});tok=r.json().get("token")
r=c.get(f"/api/creations/film1/video?kind=film&t={tok}");chk(f"film payant refusé à un compte qui ne l'a pas ({r.status_code})",r.status_code==403)
r=c.get("/api/creations/film1/video?kind=trailer");chk(f"bande-annonce reste publique ou absente ({r.status_code})",r.status_code in (200,206,404))
# 3 mot de passe faible
r=c.post("/api/auth/register",json={"email":"w@b.fr","password":"123","birthdate":"1990-01-01"},headers={"x-forwarded-for":"9.9.9.9, 10.0.0.2"});chk(f"mot de passe trop court refusé ({r.status_code})",r.status_code==400)
# 4 l'en-tête X-Forwarded-For falsifié ne contourne plus la limite
codes=[]
for i in range(12):
    r=c.post("/api/auth/login",json={"email":"a@b.fr","password":"faux"},headers={"x-forwarded-for":f"5.5.5.{i}, 10.0.0.9"});codes.append(r.status_code)
chk(f"force brute bloquée malgré l'IP falsifiée ({codes[-2:]})",429 in codes)
# 5 commentaires en rafale
codes=[]
for i in range(9):
    r=c.post("/api/comments",json={"creation_id":"free1","name":"x","text":"spam"},headers={"x-forwarded-for":"7.7.7.7, 10.0.0.3"});codes.append(r.status_code)
chk(f"spam de commentaires bloqué ({codes})",429 in codes)
r=c.post("/api/comments",json={"creation_id":"nope","name":"x","text":"y"},headers={"x-forwarded-for":"8.8.8.1, 10.0.0.4"});chk(f"commentaire sur une œuvre inexistante refusé ({r.status_code})",r.status_code==404)
# 6 recherche YouTube
async def fake_yt(q): return [{"q":q}]
server.yt_search_core=fake_yt
codes=[c.get("/api/yt-search?q=a",headers={"x-forwarded-for":"6.6.6.6, 10.0.0.5"}).status_code for _ in range(22)]
chk(f"recherche YouTube limitée ({codes[-1]})",codes[-1]==429)
# 7 le jeton de vérification ne fuit pas
r=c.get("/api/auth/me",headers={"Authorization":f"Bearer {tok}"});j=r.json();u=j.get("user",j)
chk("le jeton de vérification n'est pas renvoyé","verify_token" not in str(j) and "password_hash" not in str(j))
# 8 routes admin sans jeton
for m,p in [("put","/api/settings"),("post","/api/creations"),("delete","/api/creations/free1")]:
    r=getattr(c,m)(p,json={}) if m!="delete" else c.delete(p);chk(f"{m.upper()} {p} refusé sans admin ({r.status_code})",r.status_code in (401,403,422))
# 9 carnets : une page privée ne sort jamais, une page soutiens ne sort pas sans soutien, l'Atelier est fermé
async def seed_carnet():
    await db.carnets.insert_one({"id":"cpub1","title":"Public","pages":["pa1","pa2","pa3"],"pub":{"on":True}})
    await db.carnets.insert_one({"id":"cpriv1","title":"Privé","pages":["pb1"],"pub":{"on":False}})
    await db.carnet_pages.insert_many([{"id":"pa1","vis":"public","layers":[{"items":[{"type":"text","text":"bonjour"}]}]},
        {"id":"pa2","vis":"prive","layers":[{"items":[{"type":"text","text":"SECRETPRIVE"}]}]},
        {"id":"pa3","vis":"soutien","layers":[{"items":[{"type":"text","text":"SECRETSOUTIEN"}]}]},
        {"id":"pb1","vis":"public","layers":[{"items":[{"type":"text","text":"BROUILLON"}]}]}])
anyio.run(seed_carnet)
r=c.get("/api/carnets/cpub1");t=r.text
chk(f"carnet publié lisible ({r.status_code})",r.status_code==200 and "bonjour" in t)
chk("page privée jamais envoyée","SECRETPRIVE" not in t and "pa2" not in t)
chk("page soutiens verrouillée sans soutien","SECRETSOUTIEN" not in t and '"locked":true' in t.replace(" ",""))
r=c.get("/api/carnets/cpub1",headers={"Authorization":f"Bearer {tok}"});chk("page soutiens verrouillée pour un compte sans abonnement","SECRETSOUTIEN" not in r.text)
r=c.get("/api/carnets/cpriv1");chk(f"carnet non publié introuvable ({r.status_code})",r.status_code==404 and "BROUILLON" not in r.text)
r=c.get("/api/carnets");chk("la liste publique ne montre pas les carnets privés","cpriv1" not in r.text and "BROUILLON" not in r.text)
for m,p in [("get","/api/atelier-carnets"),("get","/api/atelier-carnets/cpub1/pages"),("put","/api/atelier-carnets/cx1"),("put","/api/atelier-carnet-pages/px1"),("delete","/api/atelier-carnets/cpub1")]:
    r=getattr(c,m)(p,json={}) if m=="put" else getattr(c,m)(p);chk(f"{m.upper()} {p} refusé sans admin ({r.status_code})",r.status_code in (401,403))
    r=getattr(c,m)(p,json={},headers={"Authorization":f"Bearer {tok}"}) if m=="put" else getattr(c,m)(p,headers={"Authorization":f"Bearer {tok}"});chk(f"{m.upper()} {p} refusé à un compte non admin ({r.status_code})",r.status_code==403)
r=c.get("/api/carnets/..%2F..%2Fx");chk(f"identifiant de carnet piégé refusé ({r.status_code})",r.status_code in (400,404))
# 10 Nexus Shop : installer un module ou changer un prix est réservé à l'admin ; un prix piégé est refusé
r=c.put("/api/atelier/config",json={"modules":["carnet"]});chk(f"installer un module sans compte refusé ({r.status_code})",r.status_code in (401,403))
r=c.put("/api/atelier/config",json={"shop_prices":{"carnet":0}},headers={"Authorization":f"Bearer {tok}"});chk(f"changer un prix sans être admin refusé ({r.status_code})",r.status_code==403)
r=c.get("/api/atelier/config",headers={"Authorization":f"Bearer {tok}"});chk(f"la config de l'Atelier (code compris) reste fermée ({r.status_code})",r.status_code==403)
async def mkadm(): await db.users.insert_one({"id":"adm1","email":"adm@b.fr","is_admin":True})
anyio.run(mkadm)
atok=server._mint_token("adm1","adm@b.fr")
if atok:
    A={"Authorization":f"Bearer {atok}"}
    r=c.put("/api/atelier/config",json={"shop_prices":{"carnet":-5}},headers=A);chk(f"prix négatif refusé ({r.status_code})",r.status_code==400)
    r=c.put("/api/atelier/config",json={"shop_prices":{"../x":3}},headers=A);chk(f"identifiant de prix piégé refusé ({r.status_code})",r.status_code==400)
    r=c.put("/api/atelier/config",json={"modules":["carnet","<script>","carnet"]},headers=A);chk("modules nettoyés (pas de doublon ni de code)",r.status_code==200 and r.json().get("modules")==["carnet"])
print("\n",sum(1 for _,x in res if x),"/",len(res))
