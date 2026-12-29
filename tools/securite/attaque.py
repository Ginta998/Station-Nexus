# Passe d attaque du backend : base simulée (mongomock), aucune donnée réelle touchée.
# Lancer : pip install mongomock-motor ; python3 tools/securite/attaque.py
import os,sys,asyncio
os.environ.update(MONGO_URL="mongodb://x",DB_NAME="t",JWT_SECRET="s"*32,ADMIN_PIN="9999",GARDE="off")  # la garde anti-robot est testée à part (section 32)
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient=mongomock_motor.AsyncMongoMockClient
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","backend"))
import server
# la fausse base du banc ne sait pas calculer la longueur d'un texte ($strLenBytes) : la même liste légère, faite en Python
async def _liste_legere(q):
    D=await server.db.creations.find(q,{"_id":0}).to_list(1000);D.sort(key=lambda d:d.get("order",0));R=[]
    for d in D:
        n={"has_poster":bool(d.get("poster")),"has_bg":bool(d.get("bg_image")),"chapters_count":len(d.get("chapters") or [])}
        d={"title":"","category":"",**d,**n,"poster":"","bg_image":"","gallery":[],"chapters":[],"episodes":[],"tracks":[],"intention_images":[],"intention_text":""};R.append(server.Creation(**d))
    return R
server._light_creations=_liste_legere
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
async def fake_yt(q,qui=""): return [{"q":q,"qui":qui}]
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
r=c.get("/api/atelier/suivi",headers={"Authorization":f"Bearer {tok}"});chk(f"les réglages qui suivent le créateur restent fermés ({r.status_code})",r.status_code==403)
r=c.put("/api/atelier/suivi",json={"cles":{"sx_eq_mem":{"v":"{}","t":9e15}}});chk(f"écrire les réglages du créateur sans compte refusé ({r.status_code})",r.status_code in (401,403))
async def mkadm(): await db.users.insert_one({"id":"adm1","email":"adm@b.fr","is_admin":True})
anyio.run(mkadm)
atok=server._mint_token("adm1","adm@b.fr")
if atok:
    A={"Authorization":f"Bearer {atok}"}
    r=c.put("/api/atelier/config",json={"shop_prices":{"carnet":-5}},headers=A);chk(f"prix négatif refusé ({r.status_code})",r.status_code==400)
    r=c.put("/api/atelier/config",json={"shop_prices":{"../x":3}},headers=A);chk(f"identifiant de prix piégé refusé ({r.status_code})",r.status_code==400)
    r=c.put("/api/atelier/config",json={"modules":["carnet","<script>","carnet"]},headers=A);chk("modules nettoyés (pas de doublon ni de code)",r.status_code==200 and r.json().get("modules")==["carnet"])
# 11 Nexus Shop public : les codes promo ne sortent jamais en clair ; les avis demandent un compte, sans HTML ni e-mail affiché
if atok:
    r=c.put("/api/atelier/config",json={"shop":{"hidden":["news","<x>"],"featured":["carnet"],"promos":[{"code":"BIENVENUE","pct":20}],"items":[{"id":"pack-x","n":"<b>Pack</b>","url":"javascript:alert(1)","img":"http://x/<y>","pr":3}],"trial":{"radio":[{"title":"Ok","url":"https://www.youtube.com/watch?v=jfKfPfyJRdk"},{"title":"Piège","url":"javascript:alert(1)"}]}}},headers=A)
    chk(f"config du Shop enregistrée et nettoyée ({r.status_code})",r.status_code==200)
    r=c.get("/api/shop");t=r.text;j=r.json()
    chk("Shop public lisible sans compte",r.status_code==200)
    chk("code promo jamais en clair","BIENVENUE" not in t and len(j["promos"])==1 and len(j["promos"][0]["h"])==64)
    chk("article ajouté sans HTML ni lien piégé","<b>" not in t and "javascript" not in t and j["items"][0]["url"]=="" and j["items"][0]["img"]=="")
    chk("identifiants piégés retirés",j["hidden"]==["news"] and len(j["trial"]["radio"])==1)
# 12 un nom d'article laissé ouvert (« <img » sans « > ») ne doit pas pouvoir se refermer sur le HTML de la vitrine
if atok:
    r=c.put("/api/atelier/config",json={"shop":{"featured":["carnet"],"items":[{"id":"x-ouvert","n":"Tirage <img src=x onerror=alert(1) ","d":"<svg onload=alert(1)","url":"/atelier\"><x","pr":1}]}},headers=A)
    j=c.get("/api/shop").json();it=(j.get("items") or [{}])[0]
    chk("aucun chevron dans un article (nom, texte)","<" not in it.get("n","")+it.get("d","") and ">" not in it.get("n","")+it.get("d",""))
    chk("lien interne piégé refusé",it.get("url","")=="")
    r=c.put("/api/atelier/config",json={"shop":{"promos":[{"h":"z"*64,"pct":50},{"code":"A","pct":500}],"sale":{"carnet":150,"<x>":10}}},headers=A)
    j=c.get("/api/shop").json();chk("empreinte promo invalide et remise absurde refusées",j["promos"]==[] and j["sale"]=={})
# 13 la licence d'une œuvre : seule une licence connue passe, la précision sans HTML
if atok:
    r=c.post("/api/creations",json={"title":"Test licence","category":"films","license":"<script>","license_note":"<b>usage</b> <img src=x onerror=alert(1) libre"},headers=A)
    j=r.json() if r.status_code<300 else {}
    chk(f"licence inconnue refusée, précision nettoyée ({r.status_code})",r.status_code<300 and j.get("license")=="" and "<" not in (j.get("license_note") or "") and ">" not in (j.get("license_note") or ""))
    r=c.post("/api/creations",json={"title":"Test licence 2","category":"films","license":"cc-by-nc"},headers=A)
    chk("licence Creative Commons acceptée",r.status_code<300 and r.json().get("license")=="cc-by-nc")
r=c.post("/api/shop/reviews",json={"item":"carnet","rating":5,"text":"super"});chk(f"avis sans compte refusé ({r.status_code})",r.status_code==401)
r=c.post("/api/shop/reviews",json={"item":"carnet","rating":5,"text":"<script>x</script>Top"},headers={"Authorization":f"Bearer {tok}"});chk(f"avis avec compte accepté ({r.status_code})",r.status_code==201 and "<script>" not in r.text)
c.post("/api/shop/reviews",json={"item":"carnet","rating":3,"text":"bis"},headers={"Authorization":f"Bearer {tok}"})
r=c.get("/api/shop/reviews?item=carnet");j=r.json();chk("un seul avis par personne, sans e-mail ni identifiant",len(j)==1 and "@" not in r.text and "user_id" not in r.text)
r=c.post("/api/shop/reviews",json={"item":"../x","rating":9},headers={"Authorization":f"Bearer {tok}"});chk(f"avis piégé refusé ({r.status_code})",r.status_code in (400,422))
r=c.get("/api/shop/reviews/summary");chk("résumé des avis public sans e-mail ni identifiant",r.status_code==200 and "@" not in r.text and "user_id" not in r.text and "<script>" not in r.text)
rid=j[0]["id"] if j else "x"*10
r=c.delete(f"/api/shop/reviews/{rid}");chk(f"supprimer un avis sans compte refusé ({r.status_code})",r.status_code==401)
# 14 Cockpit : tâches (heure, sous-tâches, lien Google) et événements Google
r=c.post("/api/atelier/tasks",json={"title":"x"});chk(f"tâche sans compte refusée ({r.status_code})",r.status_code in (401,403))
if atok:
    r=c.post("/api/atelier/tasks",json={"title":"x","time":"25:99"},headers=A);chk(f"heure absurde refusée ({r.status_code})",r.status_code==422)
    r=c.post("/api/atelier/tasks",json={"title":"x","gcal":"../../calendars/primary"},headers=A);chk(f"lien Google piégé refusé ({r.status_code})",r.status_code==422)
    r=c.post("/api/atelier/tasks",json={"title":"x","subs":[{"t":"a"}]*41},headers=A);chk(f"trop de sous-tâches refusées ({r.status_code})",r.status_code==422)
    r=c.post("/api/atelier/tasks",json={"title":"x","dur":100000},headers=A);chk(f"durée absurde refusée ({r.status_code})",r.status_code==422)
    r=c.patch("/api/atelier/calendar/events/..%2F..%2Fx",json={"title":"x","start":"2026-01-01","end":"2026-01-02","allDay":True},headers=A);chk(f"événement Google piégé refusé ({r.status_code})",r.status_code in (400,404,409))
r=c.delete("/api/atelier/calendar/events/abc");chk(f"événement Google sans compte refusé ({r.status_code})",r.status_code in (401,403))
# 15 Bêta-lecture : un lien par lecteur, révocable ; le texte sort nettoyé ; le nom n'est jamais celui du lecteur
async def seed_ms():
    await db.atelier_items.insert_one({"id":"ms1","kind":"document","title":"Mon livre","fields":{"manuscrit":{"plan":[{"id":"c1","type":"chapter","title":"Un"},{"id":"s1","type":"scene"}],"vlabel":"V2"}}})
    await db.atelier_items.insert_one({"id":"s1","kind":"scene","content":'<p onclick="x()">Bonjour <script>alert(1)</script><img src="javascript:alert(1)"><img src=x onerror=alert(1)><a href="javascript:x">lien</a><iframe src="//evil"></iframe></p><p class="sh evil">INT.</p>'})
    await db.atelier_items.insert_one({"id":"doc2","kind":"document","title":"Pas un manuscrit","fields":{}})
anyio.run(seed_ms)
r=c.post("/api/atelier/beta/ms1",json={"name":"Étienne"});chk(f"inviter un bêta-lecteur sans compte refusé ({r.status_code})",r.status_code in (401,403))
r=c.get("/api/atelier/beta/ms1",headers={"Authorization":f"Bearer {tok}"});chk(f"liste des retours refusée à un compte non admin ({r.status_code})",r.status_code==403)
if atok:
    r=c.post("/api/atelier/beta/doc2",json={"name":"x"},headers=A);chk(f"inviter sur autre chose qu'un manuscrit refusé ({r.status_code})",r.status_code==404)
    r=c.post("/api/atelier/beta/ms1",json={"name":"<b>Étienne</b>"},headers=A);inv=r.json()
    chk("lien privé long et aléatoire",r.status_code==200 and len(inv.get("token",""))==32)
    T=inv.get("token","");r=c.get(f"/api/beta/{T}");t=r.text
    chk(f"le bêta-lecteur lit le manuscrit ({r.status_code})",r.status_code==200 and "Bonjour" in t)
    chk("texte nettoyé : ni script, ni événement, ni lien piégé, ni iframe","<script" not in t and "onclick" not in t and "onerror" not in t and "javascript" not in t and "iframe" not in t and "evil" not in t)
    import beta as _b; _p=_b._Strict(); _p.feed('<blockquote class="ms-box evil" onclick="x()"><p>À retenir</p></blockquote>'); _o="".join(_p.out)
    chk("l'encadré « À retenir » garde sa classe chez le bêta-lecteur, sans rien d'autre",'class="ms-box"' in _o and "evil" not in _o and "onclick" not in _o)
    chk("classes de scénario gardées, inventées retirées",'class=\\"sh\\"' in t or 'class="sh"' in r.json()["chapters"][0]["html"])
    r=c.post(f"/api/beta/{T}/retours",json={"text":"<img src=x onerror=alert(1)>Trop long ici","quote":"Bonjour","who":"Admin","kind":"<x>","ci":"9e99"})
    j=r.json() if r.status_code==200 else {}
    chk(f"retour accepté, nom imposé par l'invitation ({r.status_code})",r.status_code==200 and j.get("who")=="<b>Étienne</b>" and j.get("kind")=="note" and j.get("ci")==0)
    r=c.post(f"/api/beta/{T}/retours",json={"text":"encore"});chk(f"retours en rafale freinés ({r.status_code})",r.status_code==429)
    r=c.get("/api/beta/"+"0"*32);chk(f"lien inventé refusé ({r.status_code})",r.status_code==404)
    r=c.get("/api/beta/..%2F..%2Fatelier");chk(f"lien piégé refusé ({r.status_code})",r.status_code==404)
    c.delete(f"/api/atelier/beta/ms1/{inv.get('id')}",headers=A)
    r=c.get(f"/api/beta/{T}");chk(f"lien révoqué refusé ({r.status_code})",r.status_code==404)
    r=c.post(f"/api/beta/{T}/retours",json={"text":"x"});chk(f"retour sur lien révoqué refusé ({r.status_code})",r.status_code==404)
    r=c.put("/api/atelier/beta/ms1/retours/x",json={"status":"<x>"},headers=A);chk(f"statut de retour inventé refusé ({r.status_code})",r.status_code==400)
# 16 Classification et signalements
if atok:
    r=c.post("/api/creations",json={"title":"Classée","category":"films","rating":"<x>","rating_topics":["violence","<script>","violence"],"rating_blur":True},headers=A);j=r.json() if r.status_code<300 else {}
    chk(f"classement inventé refusé, thèmes nettoyés, pas de flou hors 18+ ({r.status_code})",r.status_code<300 and j.get("rating")=="" and j.get("rating_topics")==["violence"] and j.get("rating_blur") is False)
    r=c.post("/api/creations",json={"title":"Adulte","category":"films","rating":"18","rating_blur":True},headers=A);j=r.json() if r.status_code<300 else {}
    chk("18+ flouté sur demande",j.get("rating")=="18" and j.get("rating_blur") is True)
    rid_c=j.get("id","x")
    r=c.post("/api/reports",json={"target_type":"oeuvre","target_id":rid_c,"reason":"porno","details":"<script>alert(1)</script>contenu","email":"t@b.fr","good_faith":True},headers={"x-forwarded-for":"4.4.4.4, 10.0.0.7"})
    chk(f"signaler une œuvre (contenu pornographique) ({r.status_code})",r.status_code==200 and "ref" in r.json())
    r=c.post("/api/reports",json={"target_type":"oeuvre","target_id":rid_c,"reason":"ia","details":"","email":"t@b.fr","good_faith":True},headers={"x-forwarded-for":"4.4.4.5, 10.0.0.7"});chk(f"signaler une œuvre faite par IA générative ({r.status_code})",r.status_code==200 and "ref" in r.json())
    r=c.get("/api/reports",headers=A);chk("le signalement d'œuvre arrive à l'admin, avec le titre de l'œuvre",any(x.get("target_type")=="oeuvre" and "Adulte" in str(x.get("snapshot")) for x in r.json()))
# 17 une œuvre 18+ ne sort jamais vers un compte mineur (ni texte, ni film), même en appelant l'API directement
async def seed18():
    await db.creations.insert_one({"id":"adult1","title":"Adulte","category":"livres","rating":"18","is_paid":False,"order":9,"launch_type":"chapters","film_url":"https://x.y/film","chapters":[{"id":"c1","title":"Un","content":"texte adulte"}]})
    await db.film_media.insert_one({"creation_id":"adult1","kind":"film","storage_path":"y","content_type":"video/mp4"})
anyio.run(seed18)
r=c.post("/api/auth/register",json={"email":"mineur@b.fr","password":"Mot2passe!long","birthdate":"2010-01-01"},headers={"x-forwarded-for":"5.5.5.1, 10.0.0.9"});mt=r.json().get("token")
r=c.post("/api/auth/register",json={"email":"majeur@b.fr","password":"Mot2passe!long","birthdate":"1990-01-01"},headers={"x-forwarded-for":"5.5.5.2, 10.0.0.9"});mj=r.json().get("token")
if mt:
    j=c.get("/api/creations/adult1?media=1",headers={"Authorization":f"Bearer {mt}"}).json()
    chk("18+ : un compte mineur ne reçoit ni le texte ni le lien du film",all(not ch.get("content") for ch in j.get("chapters",[])) and not j.get("film_url"))
    r=c.get(f"/api/creations/adult1/video?kind=film&t={mt}");chk(f"18+ : le film est refusé à un compte mineur ({r.status_code})",r.status_code==403)
else: chk("compte mineur créé pour le test",False)
if mj:
    j=c.get("/api/creations/adult1?media=1",headers={"Authorization":f"Bearer {mj}"}).json()
    import re as _re
    chk("18+ : un compte majeur reçoit le texte",any(_re.sub("[\u200b\u200c\u2060]","",ch.get("content") or "")=="texte adulte" for ch in j.get("chapters",[])))
    chk("filigrane : le texte du lecteur porte une marque invisible",any("\u2060" in (ch.get("content") or "") for ch in j.get("chapters",[])))
else: chk("compte majeur créé pour le test",False)
# 18 Sentinelle : une adresse piège est notée avec un niveau, sans bloquer ; l'admin bloque, lève, classe ; il ne peut pas bloquer sa propre adresse
H={"x-forwarded-for":"6.6.6.6, 10.0.0.66"}
r=c.get("/api/internal/keys",headers=H);chk(f"adresse piège : rien à voir ({r.status_code})",r.status_code==404)
r=c.get("/api/creations/adult1",headers=H);chk(f"adresse piège : personne n'est bloqué sans décision ({r.status_code})",r.status_code==200)
c.get("/api/debug/env",headers={**H,"user-agent":"curl/8.4"})
if atok:
    j=c.get("/api/admin/defense",headers=A).json();s1=[x for x in j.get("suspects",[]) if x.get("ip")=="10.0.0.66"]
    chk("l'admin voit la fouille, au niveau Fouille (deux adresses dont un outil)",bool(s1) and s1[0].get("level")>=2)
    r=c.post("/api/admin/defense/blocks",json={"ip":"10.0.0.66","hours":6},headers=A);r=c.get("/api/creations/adult1",headers=H);chk(f"l'admin bloque sur décision ({r.status_code})",r.status_code==403)
    r=c.get("/api/creations/adult1",headers={"x-forwarded-for":"6.6.6.7, 10.0.0.67"});chk(f"un autre visiteur n'est pas touché ({r.status_code})",r.status_code==200)
    r=c.delete("/api/admin/defense/blocks/10.0.0.66",headers=A);r=c.get("/api/creations/adult1",headers=H);chk(f"l'admin lève le blocage ({r.status_code})",r.status_code==200)
    r=c.post("/api/admin/defense/blocks",json={"ip":"10.0.0.70","hours":0},headers=A);r2=c.get("/api/creations/adult1",headers={"x-forwarded-for":"6.6.6.70, 10.0.0.70"});j=c.get("/api/admin/defense",headers=A).json();chk(f"bloquer jusqu'à nouvel ordre ({r2.status_code})",r2.status_code==403 and any(b.get("forever") for b in j.get("blocks",[])))
    c.delete("/api/admin/defense/blocks/10.0.0.70",headers=A)
    r=c.post("/api/admin/defense/blocks",json={"ip":"testclient","hours":6},headers=A);chk(f"l'admin ne peut pas bloquer sa propre adresse ({r.status_code})",r.status_code==400)
    r=c.post("/api/admin/defense/blocks",json={"ip":"1.2.3.4","hours":99999},headers=A);chk(f"une durée de blocage absurde est refusée ({r.status_code})",r.status_code==422)
r=c.get("/api/admin/defense",headers={"x-forwarded-for":"6.6.6.8, 10.0.0.68"});chk(f"la sentinelle est fermée sans admin ({r.status_code})",r.status_code in (401,403))
r=c.post("/api/admin/defense/blocks",json={"ip":"1.2.3.4","hours":6},headers={"x-forwarded-for":"6.6.6.8, 10.0.0.68"});chk(f"bloquer est réservé à l'admin ({r.status_code})",r.status_code in (401,403))
# 19 les portraits de l'Équipe Nexus ne se prennent pas (personne ne peut se faire passer pour elles)
if tok:
    r=c.put("/api/auth/sync",json={"avatar":"/portraits/retro/s-sayuri-tesla.png"},headers={"Authorization":f"Bearer {tok}"});chk(f"portrait de l'Équipe refusé comme avatar ({r.status_code})",r.status_code==422)
    r=c.put("/api/auth/sync",json={"avatar":"/portraits/retro/h-01.png"},headers={"Authorization":f"Bearer {tok}"});chk(f"un portrait ordinaire passe ({r.status_code})",r.status_code==200)
r=c.post("/api/reports",json={"target_type":"<x>","target_id":"a","reason":"porno","email":"t@b.fr","good_faith":True},headers={"x-forwarded-for":"4.4.4.5, 10.0.0.8"});chk(f"type de signalement inventé refusé ({r.status_code})",r.status_code==400)
r=c.get("/api/reports");chk(f"liste des signalements fermée sans admin ({r.status_code})",r.status_code in (401,403))

# 20 le bouclier du navigateur : en-têtes sur les réponses de l'API
r=c.get("/api/creations/film1",headers={"x-forwarded-for":"3.3.3.1, 10.0.1.1"});h=r.headers
chk("en-têtes du bouclier (HSTS, permissions, CSP sur le JSON)","max-age" in h.get("strict-transport-security","") and "camera=()" in h.get("permissions-policy","") and "default-src 'none'" in h.get("content-security-policy",""))
# 21 l'aspiration : un outil qui enchaîne les pages est ralenti, puis signalé à la Sentinelle
codes=[c.get("/api/creations/film1",headers={"x-forwarded-for":"3.3.3.2, 10.0.1.2","user-agent":"python-requests/2.31"}).status_code for _ in range(45)]
chk(f"aspiration par un outil ralentie ({codes[-1]})",codes[-1]==429)
r=c.get("/api/creations/film1",headers={"x-forwarded-for":"3.3.3.3, 10.0.1.3"});chk(f"un lecteur ordinaire n'est pas touché ({r.status_code})",r.status_code==200)
if atok:
    j=c.get("/api/admin/defense",headers=A).json();chk("l'aspiration apparaît dans le rapport de la Sentinelle",any(x.get("ip")=="10.0.1.2" and any("aspiration" in p for p in x.get("paths",[])) for x in j.get("suspects",[])))
# 22 le journal : les actions de l'admin sont notées ; il est fermé aux autres
if atok:
    c.put("/api/atelier/config",json={"modules":["carnet"]},headers=A)
    j=c.get("/api/admin/journal",headers=A).json();chk("le journal note les modifications de l'admin",any(x.get("path")=="/api/atelier/config" and x.get("method")=="PUT" for x in j.get("items",[])))
r=c.get("/api/admin/journal",headers={"Authorization":f"Bearer {tok}"});chk(f"le journal est fermé à un compte non admin ({r.status_code})",r.status_code==403)
# 23 la double clé : sans le code, pas de jeton ; un code faux est refusé ; un code de secours ne sert qu'une fois
import remparts
async def mkadm2():
    await db.users.insert_one({"id":"adm2","email":"adm2@b.fr","is_admin":True,"password_hash":server.pwd.hash("Mot2passe!long")})
anyio.run(mkadm2)
r=c.post("/api/auth/login",json={"email":"adm2@b.fr","password":"Mot2passe!long"},headers={"x-forwarded-for":"3.3.4.1, 10.0.2.1"});a2=r.json().get("token")
A2={"Authorization":f"Bearer {a2}"}
r=c.post("/api/auth/2fa/setup",headers=A2);sec=r.json().get("secret","")
r=c.post("/api/auth/2fa/enable",json={"code":"000000" if remparts.totp_now(sec)!="000000" else "111111"},headers=A2);chk(f"activer la double clé avec un faux code refusé ({r.status_code})",r.status_code==400)
r=c.post("/api/auth/2fa/enable",json={"code":remparts.totp_now(sec)},headers=A2);bk=r.json().get("backup",[])
chk(f"double clé activée, dix codes de secours ({r.status_code})",r.status_code==200 and len(bk)==10)
r=c.post("/api/auth/login",json={"email":"adm2@b.fr","password":"Mot2passe!long"},headers={"x-forwarded-for":"3.3.4.2, 10.0.2.2"});j=r.json()
chk("avec la double clé, le mot de passe seul ne donne pas de jeton",j.get("need_2fa") is True and "token" not in j)
tk=j.get("ticket","")
r=c.post("/api/auth/2fa/verify",json={"ticket":tk,"code":"123456" if remparts.totp_now(sec)!="123456" else "654321"},headers={"x-forwarded-for":"3.3.4.3, 10.0.2.3"});chk(f"code faux refusé ({r.status_code})",r.status_code==401)
r=c.post("/api/auth/2fa/verify",json={"ticket":tk+"x","code":remparts.totp_now(sec)},headers={"x-forwarded-for":"3.3.4.4, 10.0.2.4"});chk(f"ticket falsifié refusé ({r.status_code})",r.status_code==401)
r=c.post("/api/auth/2fa/verify",json={"ticket":tk,"code":bk[0]},headers={"x-forwarded-for":"3.3.4.5, 10.0.2.5"});chk(f"un code de secours ouvre la porte ({r.status_code})",r.status_code==200 and r.json().get("token"))
r=c.post("/api/auth/2fa/verify",json={"ticket":tk,"code":bk[0]},headers={"x-forwarded-for":"3.3.4.6, 10.0.2.6"});chk(f"le même code de secours ne sert qu'une fois ({r.status_code})",r.status_code==401)
j=c.get("/api/admin/journal",headers=A2).json();chk("le journal note les connexions de l'admin",any(x.get("kind") in ("nouvel_appareil","connexion") for x in j.get("items",[])))
# 24 les liens éphémères : le film se lit par un lien signé ; falsifié ou expiré, il ne sert à rien
r=c.post("/api/creations/film1/video/link",headers={"x-forwarded-for":"3.3.5.1, 10.0.3.1"});chk(f"lien de film payant refusé sans compte ({r.status_code})",r.status_code==403)
r=c.post("/api/creations/film1/video/link",headers={**A2,"x-forwarded-for":"3.3.5.2, 10.0.3.2"});u=r.json().get("url","")
chk("lien éphémère sans jeton de compte dans l'adresse",r.status_code==200 and "&l=" in u and "t=" not in u.split("?")[1].replace("&l=","&"))
r=c.get(u,headers={"x-forwarded-for":"3.3.5.3, 10.0.3.3"});chk(f"le lien éphémère ouvre le film ({r.status_code})",r.status_code in (200,206))
r=c.get(u[:-3]+"abc",headers={"x-forwarded-for":"3.3.5.4, 10.0.3.4"});chk(f"lien falsifié refusé ({r.status_code})",r.status_code==403)
old=remparts.sign_link("film1","film","adm2",ttl=-10);r=c.get(f"/api/creations/film1/video?kind=film&l={old}",headers={"x-forwarded-for":"3.3.5.5, 10.0.3.5"});chk(f"lien expiré refusé ({r.status_code})",r.status_code==403)
r=c.get(u.replace("film1","free1"),headers={"x-forwarded-for":"3.3.5.6, 10.0.3.6"});chk(f"un lien ne sert que pour son film ({r.status_code})",r.status_code in (403,404))
# 25 le filigrane se retrouve : l'admin colle un texte, il sait à qui il a été servi
if mj and atok:
    j=c.get("/api/creations/adult1?media=1",headers={"Authorization":f"Bearer {mj}"}).json();txt=" ".join(ch.get("content") or "" for ch in j.get("chapters",[]))
    r=c.post("/api/admin/filigrane/decode",json={"text":"copié ailleurs : "+txt},headers=A);m=r.json().get("marks",[])
    chk("le filigrane désigne le lecteur à qui le texte a été servi",r.status_code==200 and len(m)==1 and m[0].get("cid")=="adult1" and not m[0].get("inconnu"))
r=c.post("/api/admin/filigrane/decode",json={"text":"x"},headers={"Authorization":f"Bearer {tok}"});chk(f"la recherche de filigrane est réservée à l'admin ({r.status_code})",r.status_code==403)
# 26 les nouveaux portraits de l'Équipe ne se prennent pas non plus
if tok:
    r=c.put("/api/auth/sync",json={"avatar":"/portraits/equipe/sayuri/neutre.png"},headers={"Authorization":f"Bearer {tok}"});chk(f"portrait détouré de l'Équipe refusé ({r.status_code})",r.status_code==422)
    # les visages 1-bit sont réservés aux Effaceurs et aux personnages : un compte ne peut pas en prendre un (il est retiré)
    r=c.put("/api/auth/sync",json={"avatar":"/portraits/mono/n02.webp"},headers={"Authorization":f"Bearer {tok}"});chk(f"visage 1-bit des Effaceurs non gardé ({r.status_code})",r.status_code in (200,422) and "mono/" not in str((r.json() if r.status_code==200 else {}).get("avatar","")))

# 27 la tour de contrôle : fermée aux autres ; la suppression totale exige le nom exact, se programme avec un délai et s'annule
r=c.get("/api/admin/tour",headers={"Authorization":f"Bearer {tok}"});chk(f"la tour de contrôle est fermée à un compte non admin ({r.status_code})",r.status_code==403)
r=c.get("/api/admin/tour/stockage",headers={"Authorization":f"Bearer {tok}"});chk(f"la pesée de la Station est fermée à un compte non admin ({r.status_code})",r.status_code==403)
r=c.get("/api/admin/tour/comptes");chk(f"la liste des comptes est fermée sans compte ({r.status_code})",r.status_code in (401,403))
r=c.get("/api/admin/vision/docs",headers={"Authorization":f"Bearer {tok}"});chk(f"les documents de la Vision sont fermés à un compte non admin ({r.status_code})",r.status_code==403)
r=c.get("/api/admin/vision/docs");chk(f"les documents de la Vision sont fermés sans compte ({r.status_code})",r.status_code in (401,403))
r=c.post("/api/equipe/retour",json={"k":"<script>"});chk(f"un retour de l'Équipe hors de la liste est refusé ({r.status_code})",r.status_code in (400,422))
r=c.post("/api/equipe/retour",json={"k":"site.lent","texte":"libre"});chk(f"un retour de l'Équipe ne garde aucun texte libre ({r.status_code})",r.status_code==200 and "texte" not in str(c.get("/api/admin/equipe/retours",headers={"Authorization":f"Bearer {tok}"}).text))
r=c.get("/api/admin/equipe/retours",headers={"Authorization":f"Bearer {tok}"});chk(f"ce qu'on nous dit (retours de l'Équipe) est fermé à un compte non admin ({r.status_code})",r.status_code==403)
r=c.put("/api/admin/vision/docs/bible",json={"texte":"x"},headers={"Authorization":f"Bearer {tok}"});chk(f"un document de la Vision ne se réécrit pas sans être admin ({r.status_code})",r.status_code==403)
if atok:
    j=c.get("/api/admin/equipe/retours",headers=A).json();chk("la tour compte les retours de l'Équipe, sans texte ni compte",isinstance(j,list) and any(x["k"]=="site.lent" and x["n"]>=1 for x in j) and "user" not in str(j))
    j=c.get("/api/admin/vision/docs",headers=A).json();chk("la tour donne les documents (au moins vingt-trois)",isinstance(j,list) and len(j)>=23 and all(d.get("texte") for d in j))
    r=c.put("/api/admin/vision/docs/..%2Fserver",json={"texte":"x"},headers=A);chk(f"un document inconnu (chemin piégé) est refusé ({r.status_code})",r.status_code==404)
    j=c.get("/api/admin/tour",headers=A).json();chk("la tour de contrôle donne le tableau de bord",j.get("comptes",0)>=1 and "oeuvres" in j)
    j=c.get("/api/admin/tour/comptes?q=majeur",headers=A).json();chk("recherche de comptes, sans mot de passe ni secret",j.get("total")==1 and "password" not in str(j) and "totp_secret" not in str(j))
    j=c.get("/api/admin/tour/stockage",headers=A).json();chk("la pesée de la Station donne un total et ne montre aucun contenu",j.get("total",0)>0 and all(set(l)=={"nom","cle","docs","octets"} for l in j.get("lignes",[])) and "users" not in [l["cle"] for l in j["lignes"]])
    r=c.post("/api/admin/station/nuke",json={"station":"Mauvais nom","phrase":"SUPPRIMER TOUT"},headers=A);chk(f"suppression totale refusée si le nom ne correspond pas ({r.status_code})",r.status_code==400)
    st=c.get("/api/admin/station/nuke",headers=A).json().get("station","")
    r=c.post("/api/admin/station/nuke",json={"station":st,"phrase":"oui"},headers=A);chk(f"suppression totale refusée sans la phrase ({r.status_code})",r.status_code==400)
    r=c.post("/api/admin/station/nuke",json={"station":st,"phrase":"SUPPRIMER TOUT"},headers=A);chk(f"suppression totale programmée avec délai de grâce ({r.status_code})",r.status_code==200)
    done=anyio.run(server.TOUR_RUN_DUE);n=anyio.run(lambda: db.creations.count_documents({}))
    chk("rien n'est supprimé pendant le délai de grâce",done is False and n>0)
    r=c.delete("/api/admin/station/nuke",headers=A);j=c.get("/api/admin/station/nuke",headers=A).json();chk("la suppression programmée s'annule",j.get("nuke") is None)
r=c.post("/api/admin/station/nuke",json={"station":"x","phrase":"SUPPRIMER TOUT"},headers={"Authorization":f"Bearer {tok}"});chk(f"suppression totale réservée à l'admin ({r.status_code})",r.status_code==403)

# 29 les textes de l'Équipe réécrits par l'admin : réservés à l'admin, sans HTML, clés piégées refusées
if atok:
    st=c.get("/api/settings").json();st["equipe_textes"]={"rei_atelier.bonjour":"Salut <script>x</script>|Hé","../x":"piège","sayuri_page.fin":"Va."}
    r=c.put("/api/settings",json=st,headers=A);j=c.get("/api/settings").json().get("equipe_textes",{})
    chk(f"textes de l'Équipe enregistrés et nettoyés ({r.status_code})",r.status_code==200 and "<" not in j.get("rei_atelier.bonjour","x") and "../x" not in j and j.get("sayuri_page.fin")=="Va.")
r=c.put("/api/settings",json={"equipe_textes":{"rei_atelier.bonjour":"pirate"}},headers={"Authorization":f"Bearer {tok}"});chk(f"réécrire l'Équipe est réservé à l'admin ({r.status_code})",r.status_code==403)

# 30 le Salon (salon.py) : un compte pour lire et écrire ; une réaction par personne ; effacer et mettre en sourdine, seulement l'artiste
if tok:
    H2={"Authorization":f"Bearer {tok}","x-forwarded-for":"3.3.6.1, 10.0.4.1"};S="/api/salon"
    async def _vieux():
        await db.chat_messages.insert_many([{"id":f"v{i}","text":f"msg{i}","channel_id":"general","author_id":"x","author_name":"X","created_at":f"2026-12-0{i+1}T10:00:00+00:00"} for i in range(3)])
        await db.chat_dms.insert_many([{"id":"secret1","from_id":"x","to_id":"y","from_name":"X","text":"secret-prive","created_at":"2026-12-01T10:00:00+00:00"}])
    anyio.run(_vieux)
    j=c.get(S+"/messages",headers=H2).json();chk("Salon : les messages, dans l'ordre",[m["texte"] for m in j["messages"]]==["msg0","msg1","msg2"] and "@" not in str(j))
    for m,u,b in (("get",S+"/fils",None),("get",S+"/messages",None),("post",S+"/messages",{"texte":"x"}),("post",S+"/messages/v1/reagir",{"emoji":"🔥"}),("delete",S+"/messages/v1",None),("put",S+"/sourdine/x",{"oui":True})):
        r=c.request(m.upper(),u,**({"json":b} if b else {}));chk(f"Salon : {m} {u[10:]} refusé sans compte ({r.status_code})",r.status_code in (401,403))
    r=c.delete(S+"/messages/v1",headers=H2);chk(f"Salon : un membre n'efface pas le message d'un autre ({r.status_code})",r.status_code==403)
    r=c.put(S+"/sourdine/x",json={"oui":True},headers=H2);chk(f"Salon : un membre ne fait taire personne ({r.status_code})",r.status_code==403)
    r=c.post(S+"/messages/v1/reagir",json={"emoji":"<script>"},headers=H2);chk(f"Salon : une réaction inventée est refusée ({r.status_code})",r.status_code==422)
    c.post(S+"/messages/v1/reagir",json={"emoji":"🔥"},headers=H2);R=c.post(S+"/messages/v1/reagir",json={"emoji":"👍"},headers=H2).json()["reactions"];chk("Salon : une réaction par personne, la nouvelle remplace",list(R)==["👍"] and len(R["👍"])==1)
    chk("Salon : la même réaction s'enlève",c.post(S+"/messages/v1/reagir",json={"emoji":"👍"},headers=H2).json()["reactions"]=={})
    chk("Salon : les messages privés des autres ne se lisent pas","secret-prive" not in c.get(S+"/messages?fil=mp:x",headers=H2).text+c.get(S+"/messages?fil=mp:y",headers=H2).text+c.get(S+"/fils",headers=H2).text)
    r=c.post(S+"/messages",json={"texte":"x","image":"data:image/svg+xml;base64,AAAA"},headers=H2);chk(f"Salon : une image piégée est refusée ({r.status_code})",r.status_code==422)
    r=c.get(S+"/messages?fil=nulle-part",headers=H2);chk(f"Salon : une discussion inconnue n'existe pas ({r.status_code})",r.status_code==404)
    r=c.post(S+"/messages",json={"texte":"Bonjour le Salon"},headers=H2);mid=r.json().get("id");chk(f"Salon : un membre écrit ({r.status_code})",r.status_code==200 and bool(mid))
    if atok:
        moi=c.get(S+"/fils",headers=H2).json()["moi"];A9={"Authorization":f"Bearer {atok}"}
        c.put(f"{S}/sourdine/{moi}",json={"oui":True},headers=A9);r=c.post(S+"/messages",json={"texte":"y"},headers=H2);chk(f"Salon : en sourdine, on n'écrit plus ({r.status_code})",r.status_code==403)
        c.put(f"{S}/sourdine/{moi}",json={"oui":False},headers=A9);r=c.delete(f"{S}/messages/{mid}",headers=A9);chk(f"Salon : l'artiste efface ({r.status_code})",r.status_code==200)
    chk("l'ancien chat est retiré",all(c.post(u,json={"text":"x"},headers=H2).status_code in (404,405) for u in ("/api/chat/messages","/api/chat/dm/x","/api/chat/moderate")))

# 31 le registre des licences : réservé à l'admin, liens en https, preuves limitées aux images et PDF, avec empreinte, et gardées après « retirer »
r=c.get("/api/admin/licences");chk(f"le registre des licences est fermé sans compte ({r.status_code})",r.status_code in (401,403))
if tok:
    r=c.get("/api/admin/licences",headers={"Authorization":f"Bearer {tok}"});chk(f"le registre des licences est réservé à l'admin ({r.status_code})",r.status_code in (401,403))
if atok:
    r=c.post("/api/admin/licences",json={"asset":"Pack","lien":"javascript:alert(1)"},headers=A);chk(f"lien piégé refusé dans le registre ({r.status_code})",r.status_code==400)
    r=c.post("/api/admin/licences",json={"asset":"Pack","lien":"https://x.itch.io/pack","termes":"Commercial use OK"},headers=A);lid=r.json().get("id")
    import base64 as _b
    r=c.post(f"/api/admin/licences/{lid}/preuves",json={"nom":"x.html","data":_b.b64encode(b"<html><script>x</script>").decode()},headers=A);chk(f"preuve qui n'est ni image ni PDF refusée ({r.status_code})",r.status_code==415)
    r=c.post(f"/api/admin/licences/{lid}/preuves",json={"nom":"cap.png","sorte":"capture","data":_b.b64encode(b"\x89PNG\r\n\x1a\n"+b"0"*40).decode()},headers=A);j=r.json()
    chk(f"preuve PNG gardée avec son empreinte ({r.status_code})",r.status_code==200 and len(j.get("sha256",""))==64 and "data" not in j)
    c.put(f"/api/admin/licences/{lid}",json={"asset":"Pack","lien":"https://x.itch.io/pack","termes":"Personal use only"},headers=A)
    c.delete(f"/api/admin/licences/{lid}",headers=A);ex=c.get("/api/admin/licences/export",headers=A).json()
    f=[x for x in ex.get("fiches",[]) if x.get("id")==lid]
    chk("fiche retirée gardée avec l'historique des termes d'origine et ses preuves",bool(f) and f[0].get("retire") is True and any(h.get("avant")=="Commercial use OK" for h in f[0].get("historique",[])) and len(f[0].get("preuves",[]))==1)

# 32 la garde anti-robot : sans preuve, trop rapide, preuve fausse, champ piège, preuve réutilisée → refusé ; preuve juste → accepté
import garde as _g, hashlib as _h, json as _j, base64 as _b64, time as _t
_g.ACTIF=True
def _sol(d,hp="",age=3):
    d=dict(d);d["at"]=d["at"]-age;d["sig"]=_g._sig(d["salt"],d["at"],d["diff"]);n=0
    while _g._zeros(_h.sha256(f"{d['salt']}{n}".encode()).digest())<d["diff"]: n+=1
    d["nonce"]=str(n);d["hp"]=hp;return _b64.b64encode(_j.dumps(d).encode()).decode()
H5={"x-forwarded-for":"5.5.5.5, 10.0.5.5"}
r=c.post("/api/subscribers",json={"email":"robot@x.fr"},headers=H5);chk(f"garde : sans preuve, refusé ({r.status_code})",r.status_code==403)
d=c.get("/api/garde/defi").json()
r=c.post("/api/subscribers",json={"email":"robot@x.fr"},headers={**H5,"x-garde":_sol(d,age=0)});chk(f"garde : trop rapide, refusé ({r.status_code})",r.status_code==403)
bad=_j.loads(_b64.b64decode(_sol(c.get("/api/garde/defi").json())));bad["nonce"]="0" if bad["nonce"]!="0" else "1"
r=c.post("/api/subscribers",json={"email":"robot@x.fr"},headers={**H5,"x-garde":_b64.b64encode(_j.dumps(bad).encode()).decode()});chk(f"garde : preuve fausse, refusée ({r.status_code})",r.status_code==403)
r=c.post("/api/subscribers",json={"email":"robot@x.fr"},headers={**H5,"x-garde":_sol(c.get("/api/garde/defi").json(),hp="http://spam")});chk(f"garde : champ piège rempli, refusé ({r.status_code})",r.status_code==403)
ok=_sol(c.get("/api/garde/defi").json())
r=c.post("/api/subscribers",json={"email":"humain@x.fr"},headers={**H5,"x-garde":ok});chk(f"garde : preuve juste, acceptée ({r.status_code})",r.status_code<300)
r=c.post("/api/subscribers",json={"email":"humain2@x.fr"},headers={"x-forwarded-for":"5.5.5.6, 10.0.5.6","x-garde":ok});chk(f"garde : une preuve ne sert qu'une fois ({r.status_code})",r.status_code==403)
_g.ACTIF=False

# 27b le Voyage : sans visa, rien ne sort de l'Atelier ; les endroits masqués restent cachés ; chaque niveau a ses portes
async def mkvoy():
    await db.users.insert_one({"id":"v1","email":"v@b.fr","name":"Visiteuse"})
    await db.stations.insert_one({"slug":"atelier-visiteuse","nom":"Atelier de la visiteuse","proprietaires":["v1"],"ouverte":False})  # une créatrice (sa Station n'est pas encore ouverte)
    await db.atelier_universes.insert_many([{"id":"uv1","name":"Monde ouvert"},{"id":"uv2","name":"Monde secret"}])
    await db.atelier_items.insert_many([{"id":"iv1","title":"Fiche ouverte","universe_id":"uv1","content":"<b>ok</b>","fields":{}},{"id":"iv2","title":"Fiche secrète","universe_id":"uv2","content":"x","fields":{}},{"id":"iv3","title":"Brouillon","universe_id":None,"content":"y","fields":{}}])
anyio.run(mkvoy)
vt=server._mint_token("v1","v@b.fr");V={"Authorization":f"Bearer {vt}"}
r=c.get("/api/voyage/atelier",headers=V);chk(f"Voyage : l'Atelier est fermé sans visa ({r.status_code})",r.status_code==403)
r=c.get("/api/admin/voyage",headers=V);chk(f"Voyage : le guichet de l'hôte est fermé aux autres ({r.status_code})",r.status_code==403)
r=c.post("/api/voyage/demande",json={"niveau":"regard","duree":"7j"},headers=V);chk(f"Voyage : guichet fermé tant que l'hôte ne l'a pas ouvert ({r.status_code})",r.status_code==403)
r=c.put("/api/admin/voyage-essai",json={"ouvert":True},headers=V);chk(f"Voyage : un invité n'ouvre pas le guichet ({r.status_code})",r.status_code==403)
if atok: c.put("/api/admin/voyage-essai",json={"ouvert":True},headers=A)
r=c.post("/api/voyage/demande",json={"niveau":"dieu","duree":"7j"},headers=V);chk(f"Voyage : un niveau inventé est refusé ({r.status_code})",r.status_code==422)
r=c.post("/api/voyage/demande",json={"niveau":"ensemble","duree":"30j","message":"Bonjour"},headers=V);vid=r.json().get("id");chk(f"Voyage : une demande de visa part ({r.status_code})",r.status_code==200 and r.json().get("statut")=="demande")
r=c.post("/api/voyage/demande",json={"niveau":"regard","duree":"7j"},headers=V);chk(f"Voyage : une seule demande en attente ({r.status_code})",r.status_code==409)
r=c.get("/api/voyage/atelier",headers=V);chk(f"Voyage : une demande n'ouvre rien ({r.status_code})",r.status_code==403)
if atok:
    r=c.post(f"/api/admin/voyage/{vid}/accepter",json={"niveau":"regard","duree":"7j","acces":"cles"},headers=A);chk("Voyage : l'hôte accepte, en baissant le niveau",r.status_code==200 and r.json().get("statut")=="actif" and r.json().get("niveau")=="regard")
    c.put("/api/admin/voyage-masques",json={"univers":["uv2"],"sections":["inbox","<x>"]},headers=A)
    j=c.get("/api/voyage/atelier",headers=V).json();ids=[f["id"] for f in j.get("fiches",[])];un=[u["id"] for u in j.get("univers",[])]
    chk("Voyage : le monde masqué et ses fiches restent cachés",("iv1" in ids) and ("iv2" not in ids) and ("uv2" not in un))
    chk("Voyage : au regard, ni brouillons ni manuscrits",("inbox" not in j) and ("manuscrits" not in j))
    chk("Voyage : le texte des fiches sort sans HTML","<b>" not in str(j))
    r=c.post("/api/voyage/notes",json={"texte":"Coucou"},headers=V);chk(f"Voyage : au regard, pas de note ({r.status_code})",r.status_code==403)
    r=c.get("/api/voyage/commun",headers=V);chk(f"Voyage : au regard, pas de table commune ({r.status_code})",r.status_code==403)
    c.put(f"/api/admin/voyage/{vid}",json={"niveau":"ensemble"},headers=A)
    r=c.post("/api/voyage/notes",json={"texte":"Coucou"},headers=V);chk(f"Voyage : avec le bon niveau, la note part ({r.status_code})",r.status_code==200)
    j=c.get("/api/voyage/atelier",headers=V).json();chk("Voyage : une section masquée reste cachée même en coulisses","inbox" not in j and "manuscrits" in j)
    r=c.post("/api/voyage/commun",json={"titre":"Ensemble","texte":"a"},headers=V);chk(f"Voyage : la table commune s'écrit à plusieurs ({r.status_code})",r.status_code==200)
    r=c.post("/api/admin/voyage/inviter",json={"email":"personne@x.fr","niveau":"regard","duree":"24h","acces":"cles"},headers=A);chk(f"Voyage : on n'invite qu'un compte qui existe ({r.status_code})",r.status_code==404)
    c.post(f"/api/admin/voyage/{vid}/retirer",headers=A)
    r=c.get("/api/voyage/atelier",headers=V);chk(f"Voyage : un visa retiré ferme l'Atelier aussitôt ({r.status_code})",r.status_code==403)
    j=c.post("/api/admin/voyage/inviter",json={"email":"v@b.fr","niveau":"regard","duree":"24h","acces":"cles"},headers=A).json()
    async def vieillir(): await db.visas.update_one({"id":j.get("id")},{"$set":{"fin":"2000-01-01T00:00:00+00:00"}})
    anyio.run(vieillir)
    r=c.get("/api/voyage/atelier",headers=V);chk(f"Voyage : un visa expiré ne sert plus ({r.status_code})",r.status_code==403)
    c.post("/api/admin/voyage/inviter",json={"email":"v@b.fr","niveau":"regard","duree":"30j","acces":"cles"},headers=A)
    r=c.post("/api/voyage/prolonger",json={"niveau":"regard","duree":"7j"},headers=V);chk(f"Voyage : on ne prolonge pas un visa loin de sa fin ({r.status_code})",r.status_code==409)
    j=c.post("/api/admin/voyage/inviter",json={"email":"v@b.fr","niveau":"notes","duree":"24h","acces":"cles"},headers=A).json()
    r=c.post("/api/voyage/prolonger",json={"niveau":"notes","duree":"7j"},headers=V);chk(f"Voyage : un visa qui expire se prolonge sur demande ({r.status_code})",r.status_code==200 and r.json().get("origine")=="prolongation")
    c.put("/api/admin/voyage-essai",json={"ouvert":False},headers=A)
    # 24 déc. : le guichet règle les demandes ; l'invitation donnée par l'hôte vaut jusqu'à ce qu'il la retire
    r=c.get("/api/voyage/atelier",headers=V);chk(f"Voyage : guichet refermé, l'invité de l'hôte entre encore ({r.status_code})",r.status_code==200)
    r=c.post("/api/voyage/demande",json={"niveau":"regard","duree":"7j"},headers=V);chk(f"Voyage : guichet refermé, plus de demande ({r.status_code})",r.status_code==403)
    c.post(f"/api/admin/voyage/{j['id']}/retirer",headers=A);r=c.get("/api/voyage/atelier",headers=V);chk(f"Voyage : invitation retirée, l'Atelier se ferme aussitôt ({r.status_code})",r.status_code==403)
# 27c le registre des Stations : public, sans rien de privé ; seuls l'admin inscrit et retire
r=c.post("/api/admin/stations/essais",headers=V);chk(f"Registre : un visiteur n'ajoute pas de Station ({r.status_code})",r.status_code==403)
if atok:
    c.post("/api/admin/stations/essais",headers=A)
    r=c.put("/api/admin/stations/ici",json={"slug":"../brichel","nom":"x"},headers=A);chk(f"Registre : identifiant de Station piégé refusé ({r.status_code})",r.status_code==422)
    r=c.put("/api/admin/stations/ici",json={"slug":"brichel","nom":"Station Brichel","couleurs":["#0a0609","javascript:x"],"email":"secret@x.fr"},headers=A);chk("Registre : couleurs piégées retirées",r.status_code==200 and r.json().get("couleurs")==["#0a0609"])
    j=c.get("/api/stations?q=sakura").json();chk("Registre : la recherche trouve une Station par son nom",len(j)==1 and j[0]["slug"]=="hana-sato")
    j=c.get("/api/stations").json();chk("Registre : rien de privé dans les fiches publiques","secret@x.fr" not in str(j) and "_id" not in str(j) and len(j)>=6)
    r=c.get("/api/stations?q=.*");chk(f"Registre : une recherche piégée ne casse rien ({r.status_code})",r.status_code==200 and r.json()==[])
    c.delete("/api/admin/stations/essais",headers=A);j=c.get("/api/stations").json();chk("Registre : les Stations d'essai se retirent d'un geste",len(j)==1)

# 27d la plateforme : chaque Station ne voit que ses données ; les rôles sont par Station ; la plateforme reste à son admin
MI={"host":"ada-okonkwo.stationexus.store"}
r=c.get("/api/creations/film1",headers={"host":"inconnue.stationexus.store"});chk(f"Plateforme : une Station inconnue ne répond pas ({r.status_code})",r.status_code==404)
if atok:
    r=c.post("/api/admin/stations",json={"slug":"ada-okonkwo","nom":"Station Okonkwo","proprietaires":["v@b.fr"]},headers={**A,**MI});chk(f"Plateforme : on n'ouvre pas une Station depuis une autre ({r.status_code})",r.status_code in (403,404))
    r=c.post("/api/admin/stations",json={"slug":"ada-okonkwo","nom":"Station Okonkwo","artiste":"Ada","proprietaires":["v@b.fr"]},headers=A);chk(f"Plateforme : l'admin ouvre une nouvelle Station ({r.status_code})",r.status_code==200 and "proprietaires" not in r.json())
    r=c.post("/api/admin/stations",json={"slug":"ada-okonkwo","nom":"Doublon"},headers=A);chk(f"Plateforme : une adresse de Station ne sert qu'une fois ({r.status_code})",r.status_code==409)
    j=c.get("/api/stations/ada-okonkwo").json();chk("Plateforme : la fiche publique ne montre pas les propriétaires","proprietaires" not in j)
    r=c.get("/api/creations/film1",headers=MI);chk(f"Plateforme : les œuvres de Brichel n'apparaissent pas chez Ada ({r.status_code})",r.status_code==404)
    r=c.get("/api/creations/film1");chk(f"Plateforme : chez Brichel, ses œuvres sont toujours là ({r.status_code})",r.status_code==200)
    r=c.post("/api/creations",json={"title":"Les Lanternes","category":"bd"},headers={**V,**MI});mid=r.json().get("id") if r.status_code<300 else None
    chk(f"Plateforme : Ada publie dans sa Station ({r.status_code})",bool(mid))
    r=c.get(f"/api/creations/{mid}",headers=MI);chk(f"Plateforme : Ada retrouve son œuvre chez elle ({r.status_code})",r.status_code==200)
    r=c.post("/api/creations",json={"title":"Intrus","category":"bd"},headers=V);chk(f"Plateforme : Ada n'est pas admin chez Brichel ({r.status_code})",r.status_code==403)
    # 27e la Station dans le chemin (stationexus.store/ada : l'app appelle /api/~ada/…), comme les pages des studios sur Steam
    r=c.get(f"/api/~ada-okonkwo/creations/{mid}");chk(f"Chemin : l'œuvre de Ada s'ouvre par son chemin ({r.status_code})",r.status_code==200)
    r=c.get("/api/~ada-okonkwo/creations/film1");chk(f"Chemin : les œuvres de Brichel n'apparaissent pas par le chemin de Ada ({r.status_code})",r.status_code==404)
    r=c.get(f"/api/creations/{mid}");chk(f"Chemin : sans chemin, l'œuvre de Ada n'est pas chez Brichel ({r.status_code})",r.status_code==404)
    r=c.get("/api/~inconnue/creations/film1");chk(f"Chemin : une Station inconnue ne répond pas ({r.status_code})",r.status_code==404)
    r=c.get("/api/~voyage/creations/film1");chk(f"Chemin : un mot réservé n'est pas une Station (on reste chez Brichel) ({r.status_code})",r.status_code==200)
    r=c.post("/api/~ada-okonkwo/creations",json={"title":"Par le chemin","category":"bd"},headers=V);chk(f"Chemin : Ada publie chez elle par son chemin ({r.status_code})",r.status_code<300)
    # 27f (27 déc.) les collections communes : un artiste n'y lit que ce qui est à lui
    async def filj():
        await db.filigranes.insert_one({"code":"chez-b","who":"lecteur-b","cid":"film1","day":"x","station":"brichel","ip":"8.8.8.8"})
        await db.admin_devices.insert_one({"fp":"fp-b","uid":"adm2","ua":"x","ip":"8.8.8.8","first":"2026","last":"2026"})
    anyio.run(filj)
    r=c.get("/api/~ada-okonkwo/admin/journal",headers=V);j=r.json();L=j.get("items",[])
    chk(f"Communes : Ada retrouve ses propres actions dans son journal ({r.status_code})",r.status_code==200 and any("creations" in x.get("path","") for x in L))
    chk("Communes : Ada ne lit ni les actions, ni les connexions, ni les appareils de Brichel",all(x.get("station")=="ada-okonkwo" or x.get("uid") not in (None,"adm","adm2") for x in L) and not any(d["fp"]=="fp-b" for d in j.get("devices",[])))
    c.delete("/api/~ada-okonkwo/admin/journal/devices/fp-b",headers=V);chk("Communes : Ada n'efface pas un appareil de Brichel",any(d["fp"]=="fp-b" for d in c.get("/api/admin/journal",headers=A).json().get("devices",[])))
    chk("Communes : Brichel ne lit pas les actions de Ada",not any(x.get("station")=="ada-okonkwo" and x.get("kind")=="action" for x in c.get("/api/admin/journal",headers=A).json()["items"]))
    r=c.get("/api/~ada-okonkwo/admin/backup",headers=V);chk(f"Communes : la sauvegarde de Ada ne contient aucun compte ({r.status_code})",r.status_code==200 and "users" not in r.json()["collections"] and "adm2@b.fr" not in r.text and "film1" not in r.text)
    r=c.get("/api/admin/backup",headers=A);chk(f"Communes : la sauvegarde de la plateforme garde les comptes ({r.status_code})",r.status_code==200 and len(r.json()["collections"].get("users",[]))>0)
    TT={"Authorization":f"Bearer {tok}"};moi=c.get("/api/salon/fils",headers=TT).json()["moi"]
    r=c.put(f"/api/~ada-okonkwo/salon/sourdine/{moi}",json={"oui":True},headers=V);r1=c.post("/api/~ada-okonkwo/salon/messages",json={"texte":"y"},headers=TT);r2=c.post("/api/salon/messages",json={"texte":"y"},headers=TT)
    chk(f"Communes : la sourdine de Ada vaut chez elle, pas chez Brichel ({r.status_code} {r1.status_code} {r2.status_code})",r1.status_code==403 and r2.status_code==200)
    c.put(f"/api/~ada-okonkwo/salon/sourdine/{moi}",json={"oui":False},headers=V);r1=c.post("/api/~ada-okonkwo/salon/messages",json={"texte":"y"},headers=TT);chk(f"Communes : Ada rend la parole ({r1.status_code})",r1.status_code==200)
    _fm=remparts.find_marks;remparts.find_marks=lambda t:["chez-b"]
    r=c.post("/api/~ada-okonkwo/admin/filigrane/decode",json={"text":"x"},headers=V);chk(f"Communes : Ada ne découvre pas un lecteur de Brichel ({r.status_code})",r.status_code==200 and "lecteur-b" not in r.text)
    r=c.post("/api/admin/filigrane/decode",json={"text":"x"},headers=A);chk(f"Communes : Brichel retrouve son lecteur ({r.status_code})","lecteur-b" in r.text);remparts.find_marks=_fm
    r=c.post("/api/~ada-okonkwo/creations",json={"title":"Intrus","category":"bd"},headers=A);chk(f"Chemin : l'admin de la plateforme n'écrit pas chez Ada par le chemin ({r.status_code})",r.status_code==403)
    r=c.get("/api/~ada-okonkwo/creations/film1",headers={"host":"ada-okonkwo.stationexus.store"});chk(f"Chemin : le sous-domaine et le chemin disent la même Station ({r.status_code})",r.status_code==404)
    r=c.post("/api/admin/stations",json={"slug":"voyage","nom":"Pirate"},headers=A);chk(f"Chemin : aucune Station ne prend le nom d'une page de la plateforme ({r.status_code})",r.status_code==422)
    r=c.post("/api/creations",json={"title":"Intrus","category":"bd"},headers={**A,**MI});chk(f"Plateforme : l'admin de la plateforme n'écrit pas chez Ada à sa place ({r.status_code})",r.status_code==403)
    r=c.get("/api/admin/tour",headers={**V,**MI});chk(f"Plateforme : la tour de contrôle reste fermée à une propriétaire ({r.status_code})",r.status_code==403)
    r=c.get(f"/api/creations/{mid}",headers={"host":"atelier-sauvage.stationexus.store"});chk(f"Plateforme : une Station fermée ou absente ne sert rien ({r.status_code})",r.status_code==404)
    r=c.get(f"/api/creations/{mid}");chk(f"Plateforme : l'œuvre de Ada introuvable depuis l'adresse de Brichel ({r.status_code})",r.status_code==404)
    c.put("/api/atelier/config",json={"modules":["carnet"]},headers={**V,**MI})
    mb=(c.get("/api/atelier/config",headers=A).json() or {}).get("modules") or []
    mm=(c.get("/api/atelier/config",headers={**V,**MI}).json() or {}).get("modules") or []
    chk("Plateforme : chaque Station a sa propre configuration d'Atelier",mm==["carnet"] or set(mm)!=set(mb))
    async def compte():
        return await server.db_brute.creations.count_documents({"station":{"$exists":False}})
    chk("Plateforme : toute donnée porte sa Station",anyio.run(compte)==0)

# 33 Planches : un manga envoyé en PDF ou en CBZ se lit page à page ; un chapitre payant ne laisse sortir aucune page
if atok:
    import io as _io,zipfile as _zf,pymupdf as _pm
    from PIL import Image as _Im
    async def mkpl():
        await db.creations.insert_one({"id":"manga1","title":"Manga","category":"manga","is_paid":True,"free_chapters":1,"order":20,"launch_type":"chapters","sens_lecture":"rtl",
            "chapters":[{"id":"m1","title":"Un","content":""},{"id":"m2","title":"Deux","content":""}]})
    anyio.run(mkpl)
    d=_pm.open();[d.new_page(width=400,height=600).insert_text((40,80),f"Page {i+1}",fontsize=30) for i in range(3)];pdf=d.tobytes()
    r=c.post("/api/creations/manga1/chapters/m1/planches",files=[("files",("tome1.pdf",pdf,"application/pdf"))],headers=A);chk(f"Planches : un PDF devient 3 pages ({r.status_code})",r.status_code==200 and r.json().get("pages")==3)
    zb=_io.BytesIO();z=_zf.ZipFile(zb,"w")
    for n in ("p10.png","p2.png","p1.png"):
        ib=_io.BytesIO();_Im.new("RGB",(300,450),(int(n[1:-4])*20,0,0)).save(ib,"PNG");z.writestr("chap/"+n,ib.getvalue())
    z.writestr("__MACOSX/._p1.png",b"x");z.writestr("lisez-moi.txt",b"x");z.close()
    r=c.post("/api/creations/manga1/chapters/m2/planches",files=[("files",("ch2.cbz",zb.getvalue(),"application/zip"))],headers=A);chk(f"Planches : une archive CBZ donne ses images seules, dans l'ordre naturel ({r.status_code})",r.status_code==200 and r.json().get("pages")==3)
    r=c.post("/api/creations/manga1/chapters/m2/planches",files=[("files",("x.exe",b"MZ\x90\x00","application/octet-stream"))],headers=A);chk(f"Planches : un fichier qui n'est ni PDF, ni archive, ni image est refusé ({r.status_code})",r.status_code==400)
    r=c.post("/api/creations/manga1/chapters/m1/planches",files=[("files",("t.pdf",pdf,"application/pdf"))],headers={"Authorization":f"Bearer {tok}"});chk(f"Planches : seul l'artiste envoie des pages ({r.status_code})",r.status_code==403)
    j=c.post("/api/creations/manga1/chapters/m1/planches/lien").json();chk("Planches : le chapitre gratuit se lit sans compte, dans son sens",j.get("sens")=="rtl" and len(j.get("pages",[]))==3)
    r=c.get(j["pages"][0]["url"]);chk(f"Planches : la page arrive en image légère ({r.status_code})",r.status_code==200 and r.headers.get("content-type")=="image/webp")
    r=c.post("/api/creations/manga1/chapters/m2/planches/lien");chk(f"Planches : le chapitre payant reste fermé sans achat ({r.status_code})",r.status_code==403)
    ja=c.post("/api/creations/manga1/chapters/m2/planches/lien",headers=A).json()
    pid=ja["pages"][0]["url"].split("/planches/")[1].split("?")[0]
    r=c.get(f"/api/creations/manga1/planches/{pid}");chk(f"Planches : une page payante sans lien signé est refusée ({r.status_code})",r.status_code==403)
    r=c.get(f"/api/creations/manga1/planches/{pid}?"+j["pages"][0]["url"].split("?")[1]);chk(f"Planches : le lien d'un chapitre gratuit n'ouvre pas un chapitre payant ({r.status_code})",r.status_code==403)
    g=c.get("/api/creations/manga1").json();chk("Planches : un chapitre verrouillé ne montre que son nombre de pages",g["chapters"][1]["planches"]==[] and g["chapters"][1]["pages"]==3)
    full=c.get("/api/creations/manga1",headers=A).json();full["chapters"][0]["planches"]=["piege"];full["chapters"][1]["planches"]=[]
    r=c.put("/api/creations/manga1",json=full,headers=A);g=c.get("/api/creations/manga1",headers=A).json()
    chk(f"Planches : enregistrer l'œuvre ne touche jamais aux pages ({r.status_code})",r.status_code==200 and len(g["chapters"][0]["planches"])==3 and "piege" not in g["chapters"][0]["planches"] and len(g["chapters"][1]["planches"])==3)

# 34 le Voyage entre Stations : le visa vise une Station précise, le passeport est à soi, l'hôte bloque, l'image piégée ne passe pas
async def mkvoy2():
    await db.users.insert_many([{"id":"w1","email":"w@b.fr","name":"Voyageur"},{"id":"nc1","email":"nc@b.fr","name":"Lecteur"}])
    await db.stations.insert_one({"slug":"atelier-voyageur","nom":"Atelier du voyageur","proprietaires":["w1"],"ouverte":False})
anyio.run(mkvoy2)
W={"Authorization":f"Bearer {server._mint_token('w1','w@b.fr')}"};VM={**V,**MI}
NC={"Authorization":f"Bearer {server._mint_token('nc1','nc@b.fr')}"}
r=c.get("/api/voyage/destinations",headers=NC);chk(f"Voyage+ : un lecteur sans Station ne voit pas les départs ({r.status_code})",r.status_code==403)
r=c.get("/api/voyage/passeport",headers=NC);chk(f"Voyage+ : un lecteur sans Station n'a pas de passeport ({r.status_code})",r.status_code==403)
r=c.post("/api/voyage/demande",json={"niveau":"regard","duree":"7j"},headers=NC);chk(f"Voyage+ : un lecteur sans Station ne demande pas de visa ({r.status_code})",r.status_code==403 and "créateurs" in r.json().get("detail",""))
import io as _io, base64 as _b64
from PIL import Image as _Im
_bf=_io.BytesIO();_Im.new("RGB",(900,600),(200,40,40)).save(_bf,"PNG");PNG="data:image/png;base64,"+_b64.b64encode(_bf.getvalue()).decode()
j=c.get("/api/voyage/passeport",headers=W).json();chk("Voyage+ : le passeport a son numéro et sa matière par défaut",j.get("numero","").startswith("NX-") and j.get("matiere")=="lames")
r=c.put("/api/voyage/passeport",json={"photo":"data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="},headers=W);chk(f"Voyage+ : une image SVG est refusée ({r.status_code})",r.status_code==422)
r=c.put("/api/voyage/passeport",json={"photo":"data:image/png;base64,PHNjcmlwdD4="},headers=W);chk(f"Voyage+ : un faux PNG est refusé ({r.status_code})",r.status_code==422)
r=c.put("/api/voyage/passeport",json={"matiere":"or-massif"},headers=W);chk(f"Voyage+ : une matière inventée est refusée ({r.status_code})",r.status_code==422)
r=c.put("/api/voyage/passeport",json={"photo":PNG,"matiere":"cristal"},headers=W);j=c.get("/api/voyage/passeport",headers=W).json()
chk(f"Voyage+ : la photo est réduite et réécrite en JPEG ({r.status_code})",r.status_code==200 and j["photo"].startswith("data:image/jpeg") and j["matiere"]=="cristal")
chk("Voyage+ : le passeport d'un autre ne montre pas ta photo",c.get("/api/voyage/passeport",headers=V).json().get("photo")=="")
r=c.post("/api/voyage/demande?station=nulle-part",json={"niveau":"regard","duree":"7j"},headers=W);chk(f"Voyage+ : une Station inconnue ne prend pas de demande ({r.status_code})",r.status_code==404)
r=c.post("/api/voyage/demande?station=../x",json={"niveau":"regard","duree":"7j"},headers=W);chk(f"Voyage+ : une adresse de Station piégée est refusée ({r.status_code})",r.status_code==422)
if atok:
    r=c.post("/api/voyage/demande?station=ada-okonkwo",json={"niveau":"notes","duree":"7j"},headers=W);chk(f"Voyage+ : guichet fermé chez Ada tant qu'elle ne l'ouvre pas ({r.status_code})",r.status_code==403)
    r=c.put("/api/admin/voyage-essai",json={"ouvert":True},headers=W|MI);chk(f"Voyage+ : un voyageur n'ouvre pas le guichet de Ada ({r.status_code})",r.status_code==403)
    c.put("/api/admin/voyage-essai",json={"ouvert":True},headers=VM)
    r=c.post("/api/voyage/demande?station=ada-okonkwo",json={"niveau":"notes","duree":"7j","message":"Salut"},headers=V);chk(f"Voyage+ : Ada ne demande pas de visa chez elle, même depuis ailleurs ({r.status_code})",r.status_code==400)
    r=c.post("/api/voyage/demande?station=ada-okonkwo",json={"niveau":"notes","duree":"7j","message":"Salut"},headers=W);wid=r.json().get("id");chk(f"Voyage+ : la demande part vers Ada depuis une autre Station ({r.status_code})",r.status_code==200)
    chk("Voyage+ : la demande arrive chez Ada",any(x["id"]==wid for x in c.get("/api/admin/voyage",headers=VM).json()["visas"]))
    chk("Voyage+ : la demande n'arrive pas chez Brichel",not any(x["id"]==wid for x in c.get("/api/admin/voyage",headers=A).json()["visas"]))
    r=c.post(f"/api/admin/voyage/{wid}/accepter",json={},headers=A);chk(f"Voyage+ : Brichel ne valide pas un visa de chez Ada ({r.status_code})",r.status_code==404)
    r=c.post(f"/api/admin/voyage/{wid}/accepter",json={"acces":"cles"},headers=VM);chk(f"Voyage+ : Ada valide chez elle ({r.status_code})",r.status_code==200)
    r=c.get("/api/voyage/atelier?station=ada-okonkwo",headers=W);chk(f"Voyage+ : avec le visa, l'Atelier de Ada s'ouvre ({r.status_code})",r.status_code==200)
    r=c.get("/api/voyage/atelier",headers=W);chk(f"Voyage+ : le visa de Ada n'ouvre pas l'Atelier de Brichel ({r.status_code})",r.status_code==403)
    j=c.get("/api/admin/voyage",headers=VM).json();chk("Voyage+ : Ada voit ce que le voyageur a consulté",any(x["user_id"]=="w1" and "Atelier" in x["t"] for x in j.get("journal",[])))
    chk("Voyage+ : Brichel ne voit pas le journal de Ada",not any(x.get("user_id")=="w1" for x in c.get("/api/admin/voyage",headers=A).json().get("journal",[])))
    j=c.get("/api/voyage/passeport",headers=W).json();chk("Voyage+ : le sceau de Ada est dans le passeport",any(x["station"]=="ada-okonkwo" for x in j["sceaux"]) and j["visas"].get("ada-okonkwo",{}).get("statut")=="actif")
    j=c.get("/api/voyage/destinations",headers=W).json();chk("Voyage+ : les départs montrent le guichet ouvert de Ada",any(x["slug"]=="ada-okonkwo" and x["guichet"] for x in j))
    chk("Voyage+ : les départs ne montrent jamais les propriétaires","proprietaires" not in str(j) and "v@b.fr" not in str(j))
    chk("Voyage+ : Ada voit sa Station marquée « chez toi »",any(x["slug"]=="ada-okonkwo" and x["chez_toi"] for x in c.get("/api/voyage/destinations",headers=V).json()))
    r=c.put("/api/admin/voyage-arrivee",json={"style":"<script>"},headers=VM);chk(f"Voyage+ : une animation inventée est refusée ({r.status_code})",r.status_code==422)
    r=c.put("/api/admin/voyage-arrivee",json={"style":"pinceau"},headers=W|MI);chk(f"Voyage+ : un voyageur ne change pas l'arrivée de Ada ({r.status_code})",r.status_code==403)
    c.put("/api/admin/voyage-arrivee",json={"style":"pinceau"},headers=VM);chk("Voyage+ : Ada choisit son animation d'arrivée",c.get("/api/voyage/ouvert?station=ada-okonkwo").json().get("arrivee")=="pinceau")
    r=c.post(f"/api/admin/voyage/{wid}/bloquer",headers=A);chk(f"Voyage+ : Brichel ne bloque pas chez Ada ({r.status_code})",r.status_code==404)
    c.post(f"/api/admin/voyage/{wid}/bloquer",headers=VM)
    r=c.get("/api/voyage/atelier?station=ada-okonkwo",headers=W);chk(f"Voyage+ : bloqué, l'Atelier se ferme aussitôt ({r.status_code})",r.status_code==403)
    r=c.post("/api/voyage/demande?station=ada-okonkwo",json={"niveau":"regard","duree":"24h"},headers=W);chk(f"Voyage+ : bloqué, ses demandes n'arrivent plus ({r.status_code})",r.status_code==403)
    c.delete("/api/admin/voyage-bloques/w1",headers=VM)
    r=c.post("/api/voyage/demande?station=ada-okonkwo",json={"niveau":"regard","duree":"24h"},headers=W);chk(f"Voyage+ : débloqué, il peut redemander ({r.status_code})",r.status_code==200)
    c.post("/api/voyage/annuler?station=ada-okonkwo",headers=W);j=c.get("/api/voyage/moi?station=ada-okonkwo",headers=W).json()
    chk("Voyage+ : le voyageur retire sa demande",j["visas"][0]["statut"]=="annule")
    r=c.post("/api/admin/voyage/inviter",json={"email":"nc@b.fr","niveau":"regard","duree":"24h","acces":"cles"},headers=VM);chk(f"Voyage+ : on n'invite qu'un créateur qui a sa Station ({r.status_code})",r.status_code==404)
    # 35 l'affiche, les amies, les suivies, le billet
    r=c.put("/api/voyage/ma-station",json={"accroche":"Un fleuve d'or <script>x</script>","genres":["BD"],"amies":["ada-okonkwo","nulle-part","../x"]},headers=VM)
    j=r.json();chk(f"Affiche : Ada règle son accroche, sans balise ({r.status_code})",r.status_code==200 and "<script>" not in j.get("accroche","") and j.get("accroche","").startswith("Un fleuve"))
    chk("Affiche : une Station ne s'ajoute pas à ses amies, et les inconnues sont ignorées",j.get("amies")==[])
    r=c.put("/api/voyage/ma-station",json={"accroche":"pirate"},headers=W|MI);chk(f"Affiche : un voyageur ne change pas l'affiche de Ada ({r.status_code})",r.status_code==403)
    r=c.put("/api/voyage/ma-station/banniere",json={"image":"data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="},headers=VM);chk(f"Affiche : une bannière SVG est refusée ({r.status_code})",r.status_code==422)
    r=c.put("/api/voyage/ma-station/banniere",json={"image":PNG},headers=VM);v=r.json().get("banniere")
    g=c.get("/api/voyage/banniere/ada-okonkwo");chk(f"Affiche : la bannière est réécrite en JPEG et servie à tous ({r.status_code}/{g.status_code})",bool(v) and g.status_code==200 and g.headers.get("content-type")=="image/jpeg" and g.content[:2]==b"\xff\xd8")
    r=c.get("/api/voyage/banniere/..%2Fx");chk(f"Affiche : un chemin de bannière piégé ne sort rien ({r.status_code})",r.status_code==404)
    chk("Affiche : les départs montrent la bannière de Ada",any(x["slug"]=="ada-okonkwo" and x.get("banniere")==v for x in c.get("/api/voyage/destinations",headers=W).json()))
    async def mkami(): await db.stations.insert_one({"slug":"hana-sato","nom":"Station Sakura","artiste":"Hana","ouverte":True,"proprietaires":["nc-hana"]})
    anyio.run(mkami)
    c.put("/api/voyage/ma-station",json={"amies":["hana-sato"]},headers=VM)
    j=c.get("/api/voyage/amies",headers=MI).json();chk("Amies : la Station de Ada montre Hana à ses lecteurs, sans ses propriétaires",len(j)==1 and j[0]["slug"]=="hana-sato" and "proprietaires" not in str(j) and j[0]["adresse"]=="/hana-sato")
    chk("Amies : la Station de Brichel n'a pas les amies de Ada",c.get("/api/voyage/amies").json()==[])
    c.put("/api/voyage/passeport",json={"suivies":["ada-okonkwo","../x","ada-okonkwo"]},headers=W)
    chk("Suivies : le passeport garde les Stations suivies, propres et sans doublon",c.get("/api/voyage/passeport",headers=W).json().get("suivies")==["ada-okonkwo"])
    r=c.post("/api/voyage/billet",json={"station":"ada-okonkwo"},headers=NC);chk(f"Billet : un lecteur sans Station n'en a pas ({r.status_code})",r.status_code==403)
    r=c.post("/api/voyage/billet",json={"station":"nulle-part"},headers=W);chk(f"Billet : pas de billet pour une Station inconnue ({r.status_code})",r.status_code==404)
    b=c.post("/api/voyage/billet",json={"station":"ada-okonkwo"},headers=W).json();bt=b.get("billet","")
    chk("Billet : il mène à l'adresse de la Station",b.get("url","").startswith("/ada-okonkwo?billet="))
    r=c.get("/api/auth/me",headers={"Authorization":f"Bearer {bt}"});chk(f"Billet : un billet n'est jamais une session ({r.status_code})",r.status_code==401)
    r=c.post("/api/voyage/billet/echange",json={"billet":bt});chk(f"Billet : il n'ouvre pas une autre Station que la sienne ({r.status_code})",r.status_code==401)
    r=c.post("/api/voyage/billet/echange",json={"billet":bt},headers=MI);tk=r.json().get("token","")
    me=c.get("/api/auth/me",headers={"Authorization":f"Bearer {tk}"});chk(f"Billet : à l'arrivée, il devient une session du voyageur ({r.status_code})",r.status_code==200 and me.status_code==200 and me.json()["user"]["id"]=="w1")
    r=c.post("/api/voyage/billet/echange",json={"billet":bt},headers=MI);chk(f"Billet : il ne sert qu'une fois ({r.status_code})",r.status_code==401)
    b2=c.post("/api/voyage/billet",json={"station":"ada-okonkwo"},headers=W).json()["billet"]
    async def vieux(): await db.brute.billets.update_many({"utilise":False},{"$set":{"fin":"2000-01-01T00:00:00+00:00"}}) if hasattr(db,"brute") else await db.billets.update_many({"utilise":False},{"$set":{"fin":"2000-01-01T00:00:00+00:00"}})
    anyio.run(vieux)
    r=c.post("/api/voyage/billet/echange",json={"billet":b2},headers=MI);chk(f"Billet : expiré, il ne vaut plus rien ({r.status_code})",r.status_code==401)
    r=c.post("/api/voyage/billet/echange",json={"billet":bt[:-4]+"AAAA"},headers=MI);chk(f"Billet : un billet falsifié est refusé ({r.status_code})",r.status_code==401)

# 36 les aperçus de liens (WhatsApp, Discord…) : chaque Station a son nom, son adresse et son image ; rien ne fuit d'une Station à l'autre
import re as _re
def og(h,k):
    m=_re.search(r'<meta property="og:'+k+r'" content="([^"]*)"',h);return m.group(1) if m else None
h=c.get("/api/s").text
chk("Aperçu : la première Station répond à la racine",og(h,"url")==server._site_url() and og(h,"site_name")=="Station Nexus")
async def fiche_ada(): await db.brute.stations.update_one({"slug":"ada-okonkwo"},{"$set":{"accroche":'BD "><script>alert(1)</script>'}})
anyio.run(fiche_ada)
r=c.get("/api/~ada-okonkwo/s");h=r.text
chk("Aperçu : la Station de Ada porte son nom et son adresse",r.status_code==200 and "Station Okonkwo" in og(h,"title") and og(h,"url").endswith("/ada-okonkwo"))
chk("Aperçu : son image vient de sa propre Station",(og(h,"image") or "").startswith(server._site_url()+"/api/~ada-okonkwo/s.jpg"))
chk("Aperçu : l'accroche est échappée (pas de balise injectée)","<script>alert" not in h)
r=c.get("/api/~ada-okonkwo/s.jpg");chk(f"Aperçu : la carte de la Station est une image ({r.status_code})",r.status_code==200 and r.content[:2]==b"\xff\xd8")
r=c.get("/api/~ada-okonkwo/s/film1",follow_redirects=False)
chk(f"Aperçu : une œuvre d'une autre Station ne s'affiche pas chez Ada ({r.status_code})",r.status_code in (302,307) and "Film" not in r.text and r.headers.get("location","").endswith("/ada-okonkwo"))
h=c.get("/api/s/free1").text
chk("Aperçu : une œuvre de la première Station mène à son adresse",og(h,"url")==server._site_url()+"/oeuvre/free1" and og(h,"title")=="Libre")
r=c.get("/api/~nulle-part/s");chk(f"Aperçu : une Station inconnue n'a pas d'aperçu ({r.status_code})",r.status_code==404)

# 37 les tâches automatiques passent dans chaque Station, et les annonces ne débordent jamais chez la voisine
from tenancy import STATION as _ST
from datetime import datetime as _dt, timedelta as _td, timezone as _tz
envois=[]
async def faux_push(sub,data): envois.append((sub.get("endpoint"),data.get("url"),_ST.get()))
_vrai_push=server._send_push_sub; server._send_push_sub=faux_push
async def prep37():
    await db.brute.push_subscriptions.insert_one({"id":"p-old","user_id":"lecteur-b","endpoint":"ancien-brichel","subscription":{},"pref":"all"})
    await db.brute.push_subscriptions.insert_one({"id":"p-ada","user_id":"lecteur-m","endpoint":"chez-ada","subscription":{},"pref":"all","stations":["ada-okonkwo"]})
    demain=(_dt.now(_tz.utc)+_td(days=1,minutes=-1)).isoformat()
    for st,rid in (("brichel","r-b"),("ada-okonkwo","r-m")):
        j=_ST.set(st)
        try: await db.roadmap.insert_one({"id":rid,"title":"Sortie "+st,"date_type":"exact","release_date":demain})
        finally: _ST.reset(j)
anyio.run(prep37)
anyio.run(server._dans_chaque_station,"test",server.rappels.passe)
chk("Tâches : le rappel J-1 de Brichel ne part qu'à ses abonnés",("ancien-brichel","/planning","brichel") in envois and not any(e[0]=="chez-ada" and e[2]=="brichel" for e in envois))
chk("Tâches : le rappel J-1 de Ada passe aussi, chez ses seuls abonnés",any(e[0]=="chez-ada" and e[2]=="ada-okonkwo" for e in envois) and not any(e[0]=="ancien-brichel" and e[2]=="ada-okonkwo" for e in envois))
envois.clear()
async def salon_ada():
    j=_ST.set("ada-okonkwo")
    try: await server._broadcast_chat_push({"author_id":"x","author_name":"Ada","text":"Coucou","channel_id":"general"})
    finally: _ST.reset(j)
anyio.run(salon_ada)
chk("Tâches : un message du salon de Ada n'arrive pas chez les lecteurs de Brichel",[e[0] for e in envois]==["chez-ada"])
server._send_push_sub=_vrai_push
pris=[]
async def capte(data): pris.append((_ST.get(),data.get("url")))
server._webpush_send=lambda sub,payload: pris.append((_ST.get(),__import__("json").loads(payload)["url"]))
server.VAPID_PRIVATE_KEY=server.VAPID_PRIVATE_KEY or "x"
async def lien_ada():
    j=_ST.set("ada-okonkwo")
    try: await server._send_push_sub({"id":"z","subscription":{}},{"url":"/oeuvre/abc"})
    finally: _ST.reset(j)
anyio.run(lien_ada)
chk("Tâches : une notification de Ada ouvre la page dans SA Station",pris and pris[-1][1]=="/ada-okonkwo/oeuvre/abc")
vus=[]
async def faux_notif(c,u,kind,i,early=False,tier=""): vus.append((_ST.get(),c["id"]))
server._notify_release=faux_notif
async def prep_sortie():
    t=(_dt.now(_tz.utc)-_td(minutes=1)).isoformat()
    for st,cid in (("brichel","sortie-b"),("ada-okonkwo","sortie-m")):
        j=_ST.set(st)
        try: await db.creations.insert_one({"id":cid,"title":cid,"launch_type":"chapters","chapters":[{"id":"ch-"+cid,"title":"Un","release_at":t}]})
        finally: _ST.reset(j)
anyio.run(prep_sortie)
anyio.run(server._dans_chaque_station,"test",server._release_pass)
chk("Tâches : les sorties programmées sont annoncées dans chaque Station, chacune chez elle",("brichel","sortie-b") in vus and ("ada-okonkwo","sortie-m") in vus and ("brichel","sortie-m") not in vus and ("ada-okonkwo","sortie-b") not in vus)
anyio.run(server._dans_chaque_station,"test",server._release_pass)
chk("Tâches : une sortie n'est annoncée qu'une fois",len(vus)==2)
async def abo_ada():
    r=c.post("/api/push/subscribe",json={"subscription":{"endpoint":"ancien-brichel"},"pref":"all"},headers={**MI,**{"Authorization":f"Bearer {tok}"}})
    d=await db.brute.push_subscriptions.find_one({"endpoint":"ancien-brichel"})
    return r.status_code,d
code,d=anyio.run(abo_ada)
chk(f"Tâches : un appareil abonné chez Brichel qui s'abonne chez Ada garde les deux ({code})",code==200 and set(d.get("stations",[]))=={"brichel","ada-okonkwo"})

# 38 signalements : sur une Station hébergée, le créateur ET Station Nexus (l'hébergeur) sont prévenus ; ailleurs, personne d'autre
mails=[]
_vk=server.RESEND_API_KEY; server.RESEND_API_KEY="test"
_vs=server.resend.Emails.send; server.resend.Emails.send=lambda p: mails.append(p["to"][0])
r=c.post("/api/reports",json={"target_type":"autre","target_id":"","reason":"spam","details":"x","url":"/ada-okonkwo","email":"temoin@b.fr","good_faith":True},headers=MI)
chk(f"Signalement chez Ada : Ada (créatrice) est prévenue ({r.status_code})",r.status_code==200 and "v@b.fr" in mails)
chk("Signalement chez Ada : Station Nexus (hébergeur) reçoit sa copie","adm@b.fr" in mails)
mails.clear()
r=c.post("/api/reports",json={"target_type":"autre","target_id":"","reason":"spam","details":"x","url":"/","email":"temoin@b.fr","good_faith":True})
chk("Signalement chez Brichel : la créatrice d'une autre Station n'en sait rien",r.status_code==200 and "v@b.fr" not in mails and "adm@b.fr" in mails)
r=c.get("/api/reports",headers=A).json() if 'A' in dir() else []
chk("Signalement : chaque Station voit les siens (celui de Ada n'est pas chez Brichel)",all(x.get("url")!="/ada-okonkwo" for x in r))
server.RESEND_API_KEY=_vk; server.resend.Emails.send=_vs

# 39 l'identité légale de la plateforme et la liste « À remplir » : lecture publique pour l'une, écriture réservée à la plateforme
r=c.put("/api/legal-info",json={"telephone":"0102030405"});chk(f"Légal : sans compte, on ne modifie pas l'identité légale ({r.status_code})",r.status_code in (401,403))
r=c.put("/api/legal-info",json={"telephone":"0102030405"},headers=V);chk(f"Légal : une créatrice ne modifie pas l'identité de la plateforme ({r.status_code})",r.status_code in (401,403))
r=c.put("/api/legal-info",json={"telephone":"01 02 03 04 05","editeur":"<script>x</script>Brichel","pirate":"x","tva_regime":"franchise"},headers=A)
j=c.get("/api/legal-info").json()
chk(f"Légal : la plateforme enregistre, la lecture est publique ({r.status_code})",r.status_code==200 and j.get("telephone")=="01 02 03 04 05")
chk("Légal : balises retirées, champ inconnu ignoré","<" not in j.get("editeur","") and "pirate" not in j)
r=c.put("/api/legal-info",json={"tva_regime":"n'importe"},headers=A);chk(f"Légal : un régime de TVA inconnu est refusé ({r.status_code})",r.status_code==422)
chk("Légal : la même identité sur toutes les Stations",c.get("/api/legal-info",headers=MI).json().get("telephone")=="01 02 03 04 05")
r=c.get("/api/admin/tour/checklist",headers=V);chk(f"À remplir : réservé à la plateforme ({r.status_code})",r.status_code in (401,403))
r=c.put("/api/admin/tour/checklist",json={"faits":{"relecture":"2026-12-09","../x":"1"}},headers=A)
chk(f"À remplir : la plateforme coche, les clés douteuses sont écartées ({r.status_code})",r.status_code==200 and r.json()["faits"]=={"relecture":"2026-12-09"})

# 40 l'argent : la commission sur les ventes des créateurs, le registre des revenus, les seuils
import finances as _fin
from datetime import date as _date
chk("Finances : la commission ne vaut jamais le prix entier",_fin.fee_de(1000,10)==100 and _fin.fee_de(100,100)==99 and _fin.fee_de(1,10)==0)
L=[{"annee":2026,"mois":3,"at":"2026-03-01T10:00:00+00:00","source":"commission_vente","montant":1_000_00,"brut":10_000_00,"station":"ada-okonkwo"},
   {"annee":2026,"mois":6,"at":"2026-06-01T10:00:00+00:00","source":"propre_vente","montant":36_000_00,"brut":36_000_00,"station":"brichel"},
   {"annee":2026,"mois":6,"at":"2026-06-02T10:00:00+00:00","source":"commission_abonnement","montant":1_000_00,"brut":10_000_00,"station":"ada-okonkwo","rembourse":500_00,"brut_rembourse":5_000_00},
   {"annee":2025,"mois":6,"at":"2025-06-02T10:00:00+00:00","source":"propre_vente","montant":99_000_00,"brut":99_000_00}]
B=_fin.bilan(L,_fin.config_propre({}),2026,_date(2026,7,1))
tva=next(x for x in B["seuils"] if x["k"]=="tva_services")
chk("Finances : un paiement d'essai se reconnaît, un vrai jamais écarté",server.fin.est_essai({"ref":"cs:cs_test_a"}) and server.fin.est_essai({"ref":"inv:in_1","essai":True}) and not server.fin.est_essai({"ref":"cs:cs_live_a"}) and not server.fin.est_essai({"ref":"inv:in_1"}))
chk("Finances : seuls les revenus de l'année comptent, remboursements déduits",B["total"]==37_500_00)
chk("Finances : la franchise de TVA est atteinte le jour où le cumul la touche",tva["etat"]=="depasse" and tva["depasse_le"]=="2026-06-02")
chk("Finances : le scénario prudent ajoute les ventes des créateurs",B["scenario_tva"]["total"]==36_000_00+10_000_00+5_000_00)
mic=next(x for x in B["seuils"] if x["k"]=="micro_services")
chk("Finances : la date prévue de dépassement est calculée au rythme de l'année",mic["prevu_le"] is None or mic["prevu_le"]>"2026-07-01")
r=c.get("/api/admin/finances",headers=V);chk(f"Finances : réservées à la plateforme ({r.status_code})",r.status_code in (401,403))
r=c.put("/api/admin/finances/config",json={"commission_vente":80},headers=A);chk(f"Finances : une commission absurde est refusée ({r.status_code})",r.status_code==422)
r=c.put("/api/admin/finances/config",json={"commission_vente":12,"commission_abonnement":8,"taux_cotisations":24.6,"seuils":{"tva_services":37500,"pirate":1}},headers=A)
chk(f"Finances : la plateforme règle ses commissions ({r.status_code})",r.status_code==200 and r.json()["commission_vente"]==12 and "pirate" not in r.json()["seuils"])
chk("Finances : les commissions en vigueur sont publiques (le créateur doit les connaître)",c.get("/api/finances/commissions").json()=={"commission_vente":12.0,"commission_abonnement":8.0})
async def prep40():
    j=_ST.set("ada-okonkwo")
    try: await db.creations.insert_one({"id":"bd-ada","title":"BD de Ada","is_paid":True,"price_eur":10})
    finally: _ST.reset(j)
    await db.brute.users.update_one({"id":"w1"},{"$set":{"birthdate":"1990-01-01"}})
anyio.run(prep40)
wt=server._mint_token("w1","w@b.fr") if True else None
W2={**MI,"Authorization":f"Bearer {wt}"}
CO={"kind":"creation","creation_id":"bd-ada","origin_url":"https://x","consents":{"cgv_accepted":True,"immediate_access_waiver":True}}
r=c.post("/api/payments/checkout",json=CO,headers=W2);chk(f"Paiement : une Station sans compte de paiement n'encaisse pas ({r.status_code})",r.status_code==400 and "encaisser" in r.text)
async def compte_ada(): await db.brute.stations.update_one({"slug":"ada-okonkwo"},{"$set":{"stripe_compte":{"id":"acct_ada123456","pret":True}}})
anyio.run(compte_ada)
vu={}
class _S: id="cs_test_mira"; url="https://checkout"
def faux_create(**kw): vu.update(kw); return _S()
_vc=server.stripe.checkout.Session.create; server.stripe.checkout.Session.create=faux_create
r=c.post("/api/payments/checkout",json=CO,headers=W2)
chk(f"Paiement : la vente part sur le compte de la créatrice ({r.status_code})",r.status_code==200 and vu.get("stripe_account")=="acct_ada123456")
chk("Paiement : la commission (12 %) est prélevée au passage",vu.get("payment_intent_data",{}).get("application_fee_amount")==120)
server.stripe.checkout.Session.create=_vc
anyio.run(server._evenement_connect,{"type":"checkout.session.completed","account":"acct_autre12345","data":{"object":{"id":"cs_test_mira","payment_status":"paid"}}})
async def achat():
    j=_ST.set("ada-okonkwo")
    try: return await db.purchases.find_one({"user_id":"w1","creation_id":"bd-ada"})
    finally: _ST.reset(j)
chk("Paiement : un autre compte ne peut pas valider la vente de Ada",anyio.run(achat) is None)
anyio.run(server._evenement_connect,{"type":"checkout.session.completed","account":"acct_ada123456","data":{"object":{"id":"cs_test_mira","payment_status":"paid","payment_intent":"pi_mira"}}})
chk("Paiement : payé chez Ada, l'accès s'ouvre chez Ada",anyio.run(achat) is not None)
async def lignes(ref): return [x async for x in db.revenus.find({"ref":ref},{"_id":0})]
L1=anyio.run(lignes,"cs:cs_test_mira")
chk("Registre : la commission est calculée à l'achat, d'après le prix de la Station",len(L1)==1 and L1[0]["source"]=="commission_vente" and L1[0]["montant"]==120 and L1[0]["brut"]==1000 and L1[0]["station"]=="ada-okonkwo")
_vr=server.stripe.Charge.retrieve; _vi=server.stripe.Invoice.retrieve
server.stripe.Charge.retrieve=lambda *a,**k: {"amount":1000,"invoice":None,"payment_intent":"pi_mira","amount_refunded":1000}
anyio.run(server._evenement_revenus,{"type":"application_fee.created","data":{"object":{"id":"fee_1","account":"acct_ada123456","amount":120,"charge":"ch_1"}}})
async def n(): return await db.revenus.count_documents({"station":"ada-okonkwo"})
chk("Registre : la notification de Stripe ne compte pas la vente une deuxième fois",anyio.run(n)==1)
anyio.run(server._evenement_revenus,{"type":"application_fee.refunded","data":{"object":{"id":"fee_1","account":"acct_ada123456","amount_refunded":120,"charge":"ch_1"}}})
chk("Registre : un remboursement est déduit",anyio.run(lignes,"cs:cs_test_mira")[0]["rembourse"]==120)
server.stripe.Charge.retrieve=lambda *a,**k: {"amount":500,"invoice":"in_1","payment_intent":"pi_r"}
server.stripe.Invoice.retrieve=lambda *a,**k: {"billing_reason":"subscription_cycle"}
ev={"type":"application_fee.created","data":{"object":{"id":"fee_r","account":"acct_ada123456","amount":40,"charge":"ch_r","created":1796000000}}}
anyio.run(server._evenement_revenus,ev); anyio.run(server._evenement_revenus,ev)
Lr=anyio.run(lignes,"fee:fee_r")
chk("Registre : le renouvellement mensuel d'un abonnement est compté, une seule fois",len(Lr)==1 and Lr[0]["source"]=="commission_abonnement" and Lr[0]["montant"]==40)
anyio.run(server._evenement_revenus,{"type":"application_fee.created","data":{"object":{"id":"fee_2","account":"acct_inconnu999","amount":50,"charge":"ch_2"}}})
chk("Registre : une commission d'un compte inconnu n'est pas inscrite",len(anyio.run(lignes,"fee:fee_2"))==0)
server.stripe.Charge.retrieve=_vr; server.stripe.Invoice.retrieve=_vi
r=c.get("/api/paiements/compte",headers={**MI,**V});j=r.json()
chk(f"Paiements : la créatrice voit son compte et la commission ({r.status_code})",r.status_code==200 and j.get("pret") is True and j.get("commission_vente")==12.0)
r=c.get("/api/paiements/compte",headers=W2);chk(f"Paiements : un lecteur n'y a pas accès ({r.status_code})",r.status_code in (401,403))
j=c.get("/api/admin/finances?annee=2026",headers=A).json()
chk("Tour : les finances montrent les ventes de Ada, avec son nom",any(p["station"]=="ada-okonkwo" and p["nom"]=="Station Okonkwo" for p in j.get("par_station",[])))

# 41 les notifications du créateur : un commentaire le prévient ; personne d'autre ne les lit
r=c.post("/api/comments",json={"creation_id":"free1","name":"Lou","text":"Magnifique chapitre"},headers={**W,"x-forwarded-for":"41.0.0.1, 10.0.0.41"})
j=c.get("/api/notifications",headers=A).json()
chk(f"Notif : un commentaire prévient le créateur ({r.status_code})",r.status_code==201 and j.get("non_lues",0)>=1 and any(i["kind"]=="comment" and "Lou" in i["title"] for i in j["items"]))
r=c.get("/api/notifications",headers=W);chk(f"Notif : un lecteur ne lit pas les notifications ({r.status_code})",r.status_code in (401,403))
r=c.get("/api/notifications");chk(f"Notif : sans compte, rien ({r.status_code})",r.status_code in (401,403))
n0=c.get("/api/notifications",headers=A).json()["non_lues"]
c.post("/api/comments",json={"creation_id":"free1","name":"Brichel","text":"Merci !"},headers={**A,"x-forwarded-for":"41.0.0.2, 10.0.0.42"})
chk("Notif : le créateur qui répond ne se notifie pas lui-même",c.get("/api/notifications",headers=A).json()["non_lues"]==n0)
j=c.get("/api/notifications",headers=VM)
chk(f"Notif : la créatrice d'une autre Station ne voit pas celles de Brichel ({j.status_code})",j.status_code==200 and not any("Lou" in i["title"] for i in j.json()["items"]))
c.post("/api/notifications/lues",json={},headers=A)
chk("Notif : tout marquer comme lu",c.get("/api/notifications",headers=A).json()["non_lues"]==0)
r=c.post("/api/notifications/lues",json={},headers=W);chk(f"Notif : un lecteur ne peut pas les marquer ({r.status_code})",r.status_code in (401,403))

# 41 les titres d'un album : le fichier entier ne sort jamais sans droit ; l'extrait n'est qu'un morceau ; un titre acheté seul s'ouvre seul
import base64 as _b64
MP3=bytes(range(256))*400  # 102 400 octets
async def seed_album():
    await db.creations.insert_one({"id":"alb1","title":"Album","is_paid":True,"price_eur":9,"category":"musique","launch_type":"album","order":9,
        "tracks":[{"id":"t1","title":"Un","audio_id":"au1","duration":100,"lyrics":"la la","price_eur":1},{"id":"t2","title":"Deux","audio_id":"au2","duration":100,"lyrics":"lo lo","price_eur":0}]})
    for a in ("au1","au2"): await db.media_assets.insert_one({"id":a,"creation_id":"alb1","kind":"track","name":"x.mp3","content_type":"audio/mpeg","data":_b64.b64encode(MP3).decode()})
anyio.run(seed_album)
H41={"x-forwarded-for":"4.1.4.1, 10.4.1.1"}
r=c.get("/api/assets/au1",headers=H41);chk(f"Album : le fichier d'un titre ne sort pas par /assets ({r.status_code})",r.status_code==404)
j=c.get("/api/creations/alb1",headers=H41).json();t=j["tracks"][0]
chk("Album : la fiche ne donne ni le fichier ni les paroles d'un titre verrouillé",t["audio_id"]=="" and t["lyrics"]=="" and t["locked"] and t["has_audio"])
r=c.get("/api/creations/alb1/tracks/t1/audio?m=entier",headers=H41);chk(f"Album : écoute sans lien refusée ({r.status_code})",r.status_code==403)
j=c.post("/api/creations/alb1/tracks/t1/link",headers=H41).json();u=j.get("url","")
chk("Album : sans achat, seulement l'extrait",j.get("entier") is False and "m=extrait" in u)
r=c.get(u,headers=H41);chk(f"Album : l'extrait n'est qu'un morceau ({len(r.content)} octets sur {len(MP3)})",r.status_code in (200,206) and 0<len(r.content)<=len(MP3)*0.31)
r=c.get(u.replace("m=extrait","m=entier"),headers=H41);chk(f"Album : un lien d'extrait ne sert pas le titre entier ({r.status_code})",r.status_code==403)
uid41=c.get("/api/auth/me",headers={"Authorization":f"Bearer {tok}"}).json();uid41=uid41.get("user",uid41).get("id")
async def achat_titre(): await db.purchases.insert_one({"user_id":uid41,"creation_id":"alb1#t1"})
anyio.run(achat_titre)
TK={"Authorization":f"Bearer {tok}",**H41}
j=c.get("/api/creations/alb1",headers=TK).json();T={x["id"]:x for x in j["tracks"]}
chk("Album : le titre acheté seul s'ouvre (paroles), l'autre reste fermé",T["t1"]["owned"] and not T["t1"]["locked"] and T["t1"]["lyrics"]=="la la" and T["t2"]["locked"] and T["t2"]["lyrics"]=="" and T["t1"]["audio_id"]=="")
j=c.post("/api/creations/alb1/tracks/t1/link",headers=TK).json();r=c.get(j.get("url",""),headers=H41)
chk(f"Album : le titre acheté s'écoute en entier ({len(r.content)} octets)",j.get("entier") is True and len(r.content)==len(MP3))
j=c.post("/api/creations/alb1/tracks/t2/link",headers=TK).json();chk("Album : un titre acheté n'ouvre pas les autres",j.get("entier") is False)
r=c.post("/api/payments/checkout",json={"kind":"track","creation_id":"alb1","track_id":"t2","origin_url":"http://x","consents":{"cgv_accepted":True,"immediate_access_waiver":True}},headers=TK)
chk(f"Album : un titre sans prix seul ne se vend pas seul ({r.status_code})",r.status_code==400)

# 41b télécharger un titre : seulement l'acheteur ; un lien d'écoute ne sert pas de téléchargement
r=c.post("/api/creations/alb1/tracks/t1/download",headers=H41);chk(f"Album : téléchargement refusé sans compte ({r.status_code})",r.status_code==401)
r=c.post("/api/creations/alb1/tracks/t2/download",headers=TK);chk(f"Album : téléchargement refusé pour un titre pas acheté ({r.status_code})",r.status_code==403)
j=c.post("/api/creations/alb1/tracks/t1/download",headers=TK).json();r=c.get(j.get("url",""),headers=H41)
chk("Album : le titre acheté se télécharge en entier","attachment" in r.headers.get("content-disposition","") and len(r.content)==len(MP3))
u=c.post("/api/creations/alb1/tracks/t1/link",headers=TK).json().get("url","")
r=c.get(u.replace("m=entier","m=dl"),headers=H41);chk(f"Album : un lien d'écoute ne devient pas un téléchargement ({r.status_code})",r.status_code==403)

# 42 les niveaux d'accès : achat seul, abonnés (palier minimum), les deux ; fiche ouverte ou fermée
async def seed_acces():
    chs=[{"id":f"c{i}","title":f"Ch {i}","content":f"texte {i}"} for i in range(4)]
    await db.creations.insert_many([
        {"id":"ach1","title":"Achat seul","is_paid":True,"acces":"achat","price_eur":5,"category":"livres","launch_type":"chapters","free_chapters":1,"chapters":chs,"order":20},
        {"id":"abo1","title":"Abonnés Mécène","is_paid":True,"acces":"abonnement","acces_palier":"mecene","price_eur":5,"category":"livres","launch_type":"chapters","chapters":chs,"order":21},
        {"id":"fer1","title":"Fermée","is_paid":True,"acces":"les_deux","fiche":"fermee","price_eur":5,"category":"livres","launch_type":"chapters","free_chapters":1,"chapters":chs,"order":22}])
    await db.memberships.insert_one({"user_id":uid41,"status":"active","tier_id":"soutien"})
anyio.run(seed_acces)
j=c.get("/api/creations/ach1",headers=TK).json();chk("Accès : une œuvre « à l'achat » ne s'ouvre pas avec l'abonnement",not j["acces_ok"] and j["chapters"][1]["content"]=="" and "texte 0" in j["chapters"][0]["content"])
j=c.get("/api/creations/abo1",headers=TK).json();chk("Accès : un abonné Soutien n'ouvre pas une œuvre réservée aux Mécènes",not j["acces_ok"] and j["chapters"][0]["content"]=="")
async def monte(): await db.memberships.update_one({"user_id":uid41},{"$set":{"tier_id":"legende"}})
anyio.run(monte)
j=c.get("/api/creations/abo1",headers=TK).json();chk("Accès : un abonné Légende ouvre l'œuvre des Mécènes",j["acces_ok"] and "texte 3" in j["chapters"][3]["content"])
r=c.post("/api/payments/checkout",json={"kind":"creation","creation_id":"abo1","origin_url":"http://x","consents":{"cgv_accepted":True,"immediate_access_waiver":True}},headers=TK)
chk(f"Accès : une œuvre réservée aux abonnés ne se vend pas à l'unité ({r.status_code})",r.status_code==400)
j=c.get("/api/creations/fer1",headers=H41).json()
chk(f"Accès : fiche fermée, le visiteur ne voit que l'aperçu ({len(j['chapters'])} chapitre, {j['caches']} cachés)",len(j["chapters"])==1 and j["caches"]==3 and "Ch 2" not in str(j))
j=c.get("/api/creations/fer1",headers=TK).json();chk("Accès : fiche fermée, l'abonné voit tout",j["acces_ok"] and len(j["chapters"])==4)
r=c.get("/api/creations/abo1/planches/c2/0",headers=H41) if False else None

# 43 YouTube : chaînes suivies, nouveautés, « dans le même esprit », abonnements Google (rien ne sort vers Internet : tout est simulé)
import youtube_api as YT
for m,p in [("get","/api/atelier/yt/etat"),("get","/api/atelier/yt/suivis"),("post","/api/atelier/yt/suivis"),("get","/api/atelier/yt/nouveautes"),("get","/api/atelier/yt/autour?v=aaaaaaaaaaa"),("get","/api/atelier/yt/brancher"),("post","/api/atelier/yt/finir"),("delete","/api/atelier/yt/compte")]:
    r=getattr(c,m)(p,json={}) if m=="post" else getattr(c,m)(p);chk(f"YouTube : {m.upper()} {p.split('?')[0]} fermé sans l'artiste ({r.status_code})",r.status_code in (401,403))
if atok:
    os.environ.update(YOUTUBE_API_KEY="YT-SECRET-CLE",GOOGLE_CLIENT_ID="gid",GOOGLE_CLIENT_SECRET="gsecret")
    CA,CB="UC"+"a"*22,"UC"+"b"*22; appels=[]
    def vid(i,ch,n,t):return {"id":i,"snippet":{"title":t,"channelTitle":n,"channelId":ch,"publishedAt":"2026-12-20T10:00:00Z","categoryId":"1","tags":["court metrage","lumiere"]},"contentDetails":{"duration":"PT1H2M3S"},"statistics":{"viewCount":"1250000"},"status":{"embeddable":True}}
    VS={"a"*11:vid("a"*11,CA,"Alice","Filmer la lumière du matin"),"b"*11:vid("b"*11,CB,"Bob","La lumière du matin au cinéma"),"c"*11:vid("c"*11,CA,"Alice","Mon matériel")}
    async def faux(chemin,params,jeton=""):
        appels.append(chemin)
        if chemin=="search":return {"items":[{"id":{"videoId":k}} for k in VS]}
        if chemin=="videos":return {"items":list(VS.values()) if "chart" in params else [VS[i] for i in params["id"].split(",") if i in VS]}
        if chemin=="playlistItems":return {"items":[{"contentDetails":{"videoId":k}} for k,v in VS.items() if v["snippet"]["channelId"][2:]==params["playlistId"][2:]]}
        if chemin=="subscriptions":return {"items":[{"snippet":{"title":"Bob","resourceId":{"channelId":CB}}}]} if jeton=="acces" else {}
        return {"items":[]}
    vrai,YT._api=YT._api,faux; vraihttp=YT.httpx.AsyncClient
    class R0:
        status_code=200;content=b"x";text=""
        def json(self):return {"access_token":"acces","refresh_token":"RT-TRES-SECRET"}
    class H0:
        def __init__(s,*a,**k):pass
        async def __aenter__(s):return s
        async def __aexit__(s,*a):return False
        async def get(s,*a,**k):return R0()
        async def post(s,*a,**k):return R0()
    YT.httpx.AsyncClient=H0
    r=c.get("/api/atelier/yt/etat",headers=A);chk("YouTube : l'état ne montre aucune clé",r.status_code==200 and r.json()["cle"] and "SECRET" not in r.text and "gsecret" not in r.text)
    j=c.get("/api/atelier/yt/autour?v="+"a"*11,headers=A).json();chk("YouTube : même chaîne d'un côté, autres créateurs de l'autre",[x["id"] for x in j["chaine"]]==["c"*11] and [x["id"] for x in j["esprit"]]==["b"*11] and j["chaine"][0]["length"]=="1:02:03" and j["chaine"][0]["views"]=="1,2 M de vues")
    n=len(appels);c.get("/api/atelier/yt/autour?v="+"a"*11,headers=A);chk("YouTube : une réponse déjà connue ne coûte rien",len(appels)==n)
    r=c.post("/api/atelier/yt/suivis",json={"ch":"../../x"},headers=A);chk(f"YouTube : chaîne piégée refusée ({r.status_code})",r.status_code==400)
    r=c.post("/api/atelier/yt/suivis",json={"ch":CA,"nom":"Alice"},headers=A);j=c.get("/api/atelier/yt/nouveautes",headers=A).json();chk("YouTube : suivre une chaîne remplit les nouveautés",r.status_code==200 and {x["id"] for x in j}=={"a"*11,"c"*11})
    n=appels.count("search");L=[c.get(f"/api/atelier/yt-search?q=sujet{i}",headers=A).status_code for i in range(32)];chk(f"YouTube : une Station ne vide pas le budget de recherches ({L.count(200)} passées)",L[-1]==429 and appels.count("search")-n<=30)
    # le branchement Google : le lien d'un artiste ouvert par quelqu'un d'autre ne branche rien
    u=c.get("/api/atelier/yt/brancher",headers=A).json()["url"];import urllib.parse as up;st=up.parse_qs(up.urlparse(u).query)["state"][0];chk("YouTube : lecture seule demandée à Google",up.parse_qs(up.urlparse(u).query)["scope"][0].endswith("youtube.readonly"))
    r=c.get("/api/yt/callback?code=x&state=faux",follow_redirects=False);chk("YouTube : un retour inconnu ne branche rien","yt=erreur" in r.headers["location"])
    r=c.get(f"/api/yt/callback?code=x&state={st}",follow_redirects=False);tk=r.headers["location"].split("yt=")[1]
    async def compte():return await db.yt_compte.find_one({"_id":"main"})
    chk("YouTube : le retour de Google seul ne branche rien",anyio.run(compte) is None)
    r=c.get(f"/api/yt/callback?code=x&state={st}",follow_redirects=False);chk("YouTube : le même retour ne sert pas deux fois","yt=erreur" in r.headers["location"])
    r=c.post("/api/atelier/yt/finir",json={"ticket":tk});chk(f"YouTube : un ticket ne vaut rien sans l'artiste ({r.status_code})",r.status_code in (401,403))
    r=c.post("/api/atelier/yt/finir",json={"ticket":tk},headers=A);chk("YouTube : l'artiste valide, ses abonnements arrivent",r.status_code==200 and r.json()["n"]==1)
    chk("YouTube : la clé Google dort chiffrée","RT-TRES-SECRET" not in str(anyio.run(compte)))
    r=c.post("/api/atelier/yt/finir",json={"ticket":tk},headers=A);chk(f"YouTube : un ticket ne sert qu'une fois ({r.status_code})",r.status_code==400)
    c.delete("/api/atelier/yt/compte",headers=A);j=c.get("/api/atelier/yt/suivis",headers=A).json();chk("YouTube : débrancher efface les abonnements Google, garde les chaînes suivies à la main",[x["ch"] for x in j]==[CA] and anyio.run(compte) is None)
    YT._api=vrai;YT.httpx.AsyncClient=vraihttp;[os.environ.pop(k,None) for k in ("YOUTUBE_API_KEY","GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET")]

# 44 les images réservées : un paquet .zip déposé par la plateforme seulement, vérifié fichier par fichier
import io as _io, zipfile as _zf
def paq(L):
    b=_io.BytesIO();z=_zf.ZipFile(b,"w",_zf.ZIP_DEFLATED);[z.writestr(n,d) for n,d in L];z.close();return b.getvalue()
W0=b"RIFF\x10\x00\x00\x00WEBPVP8 "+b"0"*20
r=c.post("/api/admin/prives",files={"file":("a.zip",paq([("x.webp",W0)]),"application/zip")});chk(f"Images réservées : dépôt refusé sans la plateforme ({r.status_code})",r.status_code in (401,403))
if atok:
    rang={}
    async def put0(p,d,ct):rang[p]=d;return p
    async def get0(p):return rang[p],"image/webp"
    import prives_api as PA
    app2=server.FastAPI();app2.include_router(PA.build_prives_router(server.db,lambda:{"ok":1},put0,get0),prefix="/api");c2=TestClient(app2)
    env=lambda L:c2.post("/api/admin/prives",files={"file":("a.zip",paq(L),"application/zip")})
    for nom,L in [("chemin piégé",[("../../server.py",W0)]),("page web",[("x.html",b"<script>")]),("fausse image",[("x.webp",b"<svg onload=1>")]),("archive qui gonfle",[("x.webp",b"\0"*5_000_000)]),("page web en .bin",[("x.bin",b"<html>")])]:
        r=env(L);chk(f"Images réservées : {nom} refusé ({r.status_code})",r.status_code==400)
    chk("Images réservées : rien n'est gardé d'un paquet refusé",not rang)
    r=env([("full.0a1b2c.webp",W0),("squelette.99.bin",b"\x01\x02")]);chk("Images réservées : un bon paquet passe",r.status_code==200 and r.json()=={"neufs":2,"n":2})
    r=env([("full.0a1b2c.webp",W0)]);chk("Images réservées : le même paquet ne double rien",r.json()=={"neufs":0,"n":2})
    r=c2.get("/api/prives/full.0a1b2c.webp");chk("Images réservées : servies au site, sans exécution possible",r.content==W0 and r.headers["x-content-type-options"]=="nosniff" and r.headers["content-type"]=="image/webp")
    r=c2.get("/api/prives/..%2f..%2fetc%2fpasswd");chk(f"Images réservées : lecture hors du rayon refusée ({r.status_code})",r.status_code==404)

import json, re
# 45 le journal de bord : un livret ou une présentation s'ouvre chez les visiteurs, rien d'actif ne passe
P0={"id":"l1","style":"neon","pages":[{"g":"affiche","src":"java\nscript:alert(1)","t":{"titre":"<img src=x onerror=alert(1)>","p":'a" onmouseover="b'},"im":{"a":"/api/journal-files/x","b":"data:text/html;base64,AAAA","c":"data:image/png;base64,AAAA"}}]}
r=c.post("/api/journal",json={"title":"L","format":"livret","doc":P0});chk(f"Journal : un livret refusé sans l'artiste ({r.status_code})",r.status_code in (401,403))
r=c.post("/api/journal",json={"title":"L","format":"livret","doc":P0,"published":True},headers=A);chk("Journal : l'artiste pose un livret",r.status_code==201);JL=r.json();TX=json.dumps(JL["doc"],ensure_ascii=False)
chk("Journal : ni balise, ni guillemet, ni script dans le document",not re.search(r"<|>|javascript:|text/html|onmouseover=\\\\\"",TX.replace("\\n","")) and JL["doc"]["pages"][0]["im"]["a"]=="/api/journal-files/x")
r=c.get("/api/journal");chk("Journal : la liste ne porte pas les documents",all("doc" not in x for x in r.json()))
r=c.get("/api/journal/"+JL["id"]);chk("Journal : un visiteur ouvre le livret publié",r.status_code==200 and len(r.json()["doc"]["pages"])==1)
r=c.post("/api/journal",json={"title":"P","format":"presentation","doc":{"slides":[{"t":"cover","btn":{"on":True,"u":" JavaScript:alert(1)"}}]},"published":False},headers=A);JP=r.json();chk("Journal : le lien piégé d'une présentation est vidé",r.status_code==201 and JP["doc"]["slides"][0]["btn"]["u"]=="")
r=c.get("/api/journal/"+JP["id"]);chk(f"Journal : une présentation en brouillon reste privée ({r.status_code})",r.status_code==404)
for nom,D,code in [("vide",{"pages":[]},400),("trop de pages",{"pages":[{}]*121},413),("trop lourd",{"pages":[{"t":{f"k{i}":"x"*12000 for i in range(80)}} for _ in range(5)]},413)]:
    r=c.post("/api/journal",json={"title":"L","format":"livret","doc":D},headers=A);chk(f"Journal : un livret {nom} est refusé ({r.status_code})",r.status_code==code)
r=c.post("/api/journal",json={"title":"X","format":"article<script>","doc":P0},headers=A);chk("Journal : un format inconnu ne garde aucun document",r.status_code==201 and r.json()["format"]=="" and r.json()["doc"] is None)
[c.delete("/api/journal/"+x["id"],headers=A) for x in (JL,JP,r.json())]

# 46 l'affiche composée : l'artiste seul compose, les images d'origine restent à lui, la une est publique, une vidéo ne se pose que sur sa version
JPG="data:image/jpeg;base64,"+__import__("base64").b64encode(b"\xff\xd8\xff\xe0abc").decode();AF={"poster":JPG,"une":JPG,"reglages":{"modele":"orbite","fond":"#101116"},"sources":[JPG]}
CA=c.post("/api/creations",json={"title":"Affiche","category":"livres","poster":JPG,"affiche":{"film":True,"v":"x"}},headers=A).json();ca="/api/creations/"+CA["id"]
chk("Affiche : le formulaire ne peut pas poser ses drapeaux",not (CA.get("affiche") or {}).get("film"))
r=c.put(ca+"/affiche",json=AF);chk(f"Affiche : composer refusé sans l'artiste ({r.status_code})",r.status_code in (401,403))
r=c.get(ca+"/affiche");chk(f"Affiche : les réglages et les images d'origine refusés au visiteur ({r.status_code})",r.status_code in (401,403))
r=c.get(ca+"/une");chk(f"Affiche : pas de une tant qu'il n'y a pas d'affiche ({r.status_code})",r.status_code==404)
for nom,D,code in [("en HTML",{**AF,"une":"data:text/html;base64,AAAA"},400),("en SVG",{**AF,"poster":"data:image/svg+xml;base64,AAAA"},400),("en lien",{**AF,"poster":"http://169.254.169.254/x"},400),("trop lourde",{**AF,"poster":"data:image/jpeg;base64,"+"A"*(4*1024*1024+8)},413),("aux réglages trop longs",{**AF,"reglages":{"a":"x"*7000}},413),("à neuf images",{**AF,"sources":[JPG]*9},413)]:
    r=c.put(ca+"/affiche",json=D,headers=A);chk(f"Affiche {nom} refusée ({r.status_code})",r.status_code==code)
r=c.put(ca+"/affiche",json=AF,headers=A);v=r.json()["affiche"]["v"];chk("Affiche : l'artiste compose",r.status_code==200)
r=c.get(ca+"/une");chk("Affiche : la une est publique, en image",r.status_code==200 and r.headers["content-type"]=="image/jpeg" and r.headers.get("x-content-type-options")=="nosniff")
chk("Affiche : aucun autre champ ne sort par la une",all(c.get(ca+"/une?f="+x).status_code==404 for x in ("sources","reglages","creation_id","$where")))
chk("Affiche : ni réglages ni images d'origine dans la fiche publique","reglages" not in c.get(ca).text and "sources" not in c.get(ca).text)
async def fake_put(p,d,t): return {"path":p}
_vp=server._storage_put;server._storage_put=fake_put
F={"file":("a.mp4",b"abc","video/mp4")}
r=c.post(ca+"/video",files=F,data={"kind":"affiche","v":v});chk(f"Affiche : la vidéo refusée sans l'artiste ({r.status_code})",r.status_code in (401,403))
r=c.post(ca+"/video",files=F,data={"kind":"affiche","v":"vieille"},headers=A);chk(f"Affiche : la vidéo d'une ancienne version refusée ({r.status_code})",r.status_code==409)
r=c.post(ca+"/video",files={"file":("a.html",b"<script>","text/html")},data={"kind":"une","v":v},headers=A);chk(f"Affiche : un faux film refusé ({r.status_code})",r.status_code==400)
r=c.post(ca+"/video",files=F,data={"kind":"affiche","v":v},headers=A);d=c.get(ca).json();chk("Affiche : sa vidéo se pose, le film et la bande-annonce ne bougent pas",r.status_code==200 and d["affiche"]["film"] and not d["affiche"]["film_une"] and not d["has_film"] and not d["has_trailer"])
fu=c.get(ca+"?media=1",headers=A).json();c.put(ca,json={**fu,"tagline":"x"},headers=A);chk("Affiche : un enregistrement ordinaire la garde",c.get(ca).json()["affiche"].get("film"))
c.put(ca,json={**fu,"poster":JPG[:-4]+"AAA="},headers=A);chk("Affiche : une autre image la retire, avec ses vidéos",not c.get(ca).json()["affiche"] and c.get(ca+"/video?kind=affiche").status_code==404 and c.get(ca+"/une").status_code==404)
c.delete(ca,headers=A);server._storage_put=_vp

# 47 la une : ses réglages se gardent, et rien d'actif n'y passe
# 24 déc. : les annonces de la une sont nettoyées, et les sorties ne disent rien d'un brouillon
st=c.get("/api/settings",headers=A).json();st["une"]={"annonces":[{"id":"an-abcd","titre":"<b>Concert</b>","message":"x"*900,"lien":"javascript:alert(1)","image":"modele:../../x\");url(//pirate.example","oeuvre":"../x"},{"id":"an-efgh","titre":"Ok","lien":"https://exemple.fr/a"},{"id":"an-ijkl","lien":"//pirate.example"},{"id":"<x>"}],"rang":["an-efgh","<script>"]}
c.put("/api/settings",json=st,headers=A);U=c.get("/api/settings").json()["une"];a1=U["annonces"][0]
chk("annonces : ni balise, ni lien piégé, ni image d'ailleurs",len(U["annonces"])==3 and a1["titre"]=="bConcert/b" and len(a1["message"])==240 and not {"lien","image","oeuvre"}&set(a1) and "lien" not in U["annonces"][2] and U["annonces"][1]["lien"]=="https://exemple.fr/a" and U["rang"]==["an-efgh"])
w=c.post("/api/creations",json={"title":"Sortie test","category":"series","launch_type":"episodes","episodes":[{"id":"e1","title":"Un"}]},headers=A).json();w["episodes"]=[{"id":"e1","title":"Un"},{"id":"e2","title":"Deux"}];c.put(f"/api/creations/{w['id']}",json=w,headers=A)
R=[x for x in c.get("/api/sorties").json()["recent"] if x["id"]==w["id"]];chk("sorties : l'épisode ajouté est daté, l'ancien non",any(x["uid"]=="e2" and x["index"]==2 for x in R) and not any(x["uid"]=="e1" for x in R))
c.put(f"/api/creations/{w['id']}/brouillon",json={"brouillon":True},headers=A);chk("sorties : un brouillon reste secret",not [x for x in c.get("/api/sorties").json()["recent"] if x["id"]==w["id"]]);c.delete(f"/api/creations/{w['id']}",headers=A)
# 24 déc. au soir : la date de sortie d'une œuvre (Publier). Rien ne se voit avant, elle sort seule après, et personne d'autre ne la règle
w=c.post("/api/creations",json={"title":"Datee","category":"series","launch_type":"episodes","brouillon":True,"episodes":[{"id":"e1","title":"Un","release_at":"2099-01-01T10:00:00Z"}]},headers=A).json()["id"];SO=f"/api/creations/{w}/sortie"
chk("date de sortie : réservée à l'artiste",c.put(SO,json={"le":"2099-01-01T10:00:00Z"}).status_code in (401,403) and c.put(SO,json={"le":"2099-01-01T10:00:00Z"},headers={"Authorization":f"Bearer {tok}"}).status_code in (401,403))
EN=f"/api/creations/{w}/engagement";chk("mise en ligne : sans les deux confirmations, rien ne sort",c.put(SO,json={"le":"2099-01-01T10:00:00Z"},headers=A).status_code==409 and c.put(f"/api/creations/{w}/brouillon",json={"brouillon":False,"sortie":True},headers=A).status_code==409 and c.put(f"/api/creations/{w}",json={**c.get(f"/api/creations/{w}",headers=A).json(),"brouillon":False},headers=A).status_code==409)
chk("mise en ligne : « il y en a » est refusé, et un visiteur ne confirme rien",c.put(EN,json={"porno":False,"ia":True},headers=A).status_code==422 and c.put(EN,json={"porno":True,"ia":False},headers=A).status_code==422 and c.put(EN,json={"porno":False},headers=A).status_code==422 and c.put(EN,json={"porno":False,"ia":False}).status_code in (401,403))
chk("mise en ligne : les deux confirmations ouvrent la porte",c.put(EN,json={"porno":False,"ia":False},headers=A).status_code==200)
chk("date de sortie : ni passée, ni illisible",c.put(SO,json={"le":"2001-01-01T10:00:00Z"},headers=A).status_code==422 and c.put(SO,json={"le":"demain"},headers=A).status_code==422 and c.put(SO,json={"le":{"$gt":""}},headers=A).status_code==422)
r=c.put(SO,json={"le":"2099-01-01T10:00:00+02:00"},headers=A);mien=[x for x in c.get("/api/creations",headers=A).json() if x["id"]==w][0]
chk("date de sortie : gardée, et l'artiste voit ce que l'œuvre contient",r.json().get("sort_le","").startswith("2099-01-01T08:00") and mien["units_count"]==1 and mien["next_release"]["title"]=="Un")
chk("date de sortie : le public n'en sait rien",not [x for x in c.get("/api/creations").json() if x["id"]==w] and c.get(f"/api/creations/{w}").status_code==404 and "Datee" not in c.get("/api/sorties").text)
# annoncée (« Bientôt ») : sa page se montre, son contenu ne part vers personne
f=c.get(f"/api/creations/{w}",headers=A).json();f.update(film_url="https://youtu.be/secretfilm1",episodes=[{"id":"e1","title":"EPSECRET","url":"https://youtu.be/secretep001"}],tagline="Bientot la");c.put(f"/api/creations/{w}",json=f,headers=A)
r=c.put(SO,json={"le":"2099-01-01T10:00:00Z","annonce":True,"mois":"<script>","annee":"20x9"},headers=A).json();chk("annonce : le mois et l'année sont nettoyés",r["release_month"]=="" and r["release_year"]=="" and r["coming_soon"] and not r["brouillon"])
v=c.get(f"/api/creations/{w}");L=c.get("/api/creations").text;chk("annonce : la page se voit, avec sa date",v.status_code==200 and v.json()["next_release"]["unit"]=="oeuvre" and v.json()["tagline"]=="Bientot la")
chk("annonce : ni épisode, ni film, ni lien ne partent","EPSECRET" not in v.text+L and "secretfilm1" not in v.text+L and "secretep001" not in v.text+L and not v.json()["episodes"])
chk("annonce : le film et son lien sont fermés",c.get(f"/api/creations/{w}/video").status_code==404 and c.post(f"/api/creations/{w}/video/link").status_code==404)
chk("annonce : elle ne compte pas comme une sortie","Datee" not in c.get("/api/sorties").text)
f=c.get(f"/api/creations/{w}",headers=A).json();c.put(f"/api/creations/{w}",json=f,headers=A);f=c.get(f"/api/creations/{w}",headers=A).json();chk("annonce : modifier sa page garde la date, et l'artiste voit tout",f["sort_le"].startswith("2099") and f["episodes"][0]["title"]=="EPSECRET")
chk("annonce : ne plus l'annoncer la recache",c.put(SO,json={"le":"","annonce":False},headers=A).json()["brouillon"] and c.get(f"/api/creations/{w}").status_code==404)
c.put(f"/api/creations/{w}/brouillon",json={"brouillon":False,"sortie":True},headers=A);chk("date de sortie : refusée si elle est déjà en ligne",c.put(SO,json={"le":"2099-01-01T10:00:00Z"},headers=A).status_code==409 and [x for x in c.get("/api/creations",headers=A).json() if x["id"]==w][0]["sort_le"]=="");c.delete(f"/api/creations/{w}",headers=A)
# 24 déc. : les albums privés (titres, fichiers) ne sortent que pour l'admin, et ses réglages les gardent
st=c.get("/api/settings",headers=A).json();st["albums_meta"]={"perso-abc":{"prive":True,"title":"Secret","pistes":[{"file":"perso-abc/x.mp3"}]},"cosmos":{"cover":"decor:desert"},"menus-consoles":{"cover":"decor:desert","pistes":[{"file":"perso-z/y.mp3"}]}}
c.put("/api/settings",json=st,headers=A);pub=c.get("/api/settings").json()["albums_meta"];mien=c.get("/api/settings",headers=A).json()["albums_meta"]
chk("un visiteur ne voit rien des albums privés",pub=={"cosmos":{"cover":"decor:desert"},"menus-consoles":{"cover":"decor:desert"}})
chk("un simple membre non plus","perso-abc" not in c.get("/api/settings",headers={"Authorization":f"Bearer {tok}"}).json()["albums_meta"])
chk("l'admin retrouve ses albums privés",len(mien)==3 and mien["menus-consoles"]["pistes"][0]["file"]=="perso-z/y.mp3")
st=c.get("/api/settings").json();st["une"]={"defaut":900,"passage":"glisse","ordre":"<x>","pirate":{"a":1},"slides":{"free1":{"d":15,"yt":"javascript:alert(1)","mode":"entier","phrase":"<img src=x>Bonjour","bouton":"B"*90,"au":"2026-12-31","du":"demain","$set":1},"../x":{"d":9},"o2":{"yt":"https://youtu.be/abcdefghijk","mode":"extrait","debut":12,"vue":"image","titre":"non"}}}
r=c.put("/api/settings",json=st,headers=A);U=c.get("/api/settings").json().get("une",{});s1=U.get("slides",{}).get("free1",{})
chk(f"Une : les réglages de l'artiste sont gardés ({r.status_code})",r.status_code==200 and U["passage"]=="glisse" and U["defaut"]==120 and s1["d"]==15 and s1["au"]=="2026-12-31" and U["slides"]["o2"]=={"yt":"https://youtu.be/abcdefghijk","mode":"extrait","debut":12,"vue":"image","titre":"non"})
chk("Une : ni script, ni balise, ni champ inconnu","ordre" not in U and "pirate" not in U and "../x" not in U["slides"] and "yt" not in s1 and "du" not in s1 and "$set" not in s1 and "<" not in s1["phrase"] and len(s1["bouton"])==32)

# 48 les images prises ailleurs et Pinterest : l'artiste seul, jamais le réseau interne, et seulement des pixels
import atelier as AT, io as _io, httpx as _hx
from PIL import Image as _Im
for m,u,k in (("post","/api/atelier/images/prendre",{"json":{"url":"https://example.com/x.png"}}),("get","/api/atelier/images/pinterest?u=https://pin.it/x",{})):
    r=getattr(c,m)(u,**k);chk(f"Images : {u[12:30]} refusé sans l'artiste ({r.status_code})",r.status_code in (401,403))
for u in ("http://127.0.0.1/x.png","http://169.254.169.254/latest/meta-data","file:///etc/passwd","http://localhost:8001/api"):
    r=c.post("/api/atelier/images/prendre",json={"url":u},headers=A);chk(f"Images : adresse interne refusée {u[:24]} ({r.status_code})",r.status_code==400)
for u in ("https://pinterest.com.pirate.fr/pin/1/","https://pirate.fr/pinterest.com/a/b","javascript:alert(1)","https://www.pinterest.fr/search/pins/?q=x"):
    r=c.get("/api/atelier/images/pinterest",params={"u":u},headers=A);chk(f"Pinterest : lien refusé {u[:34]} ({r.status_code})",r.status_code==400)
_b=_io.BytesIO();_Im.new("RGB",(3000,1500),"red").save(_b,"PNG");VU=[]
async def _faux(url,**k):
    VU.append(url);q=_hx.Request("GET",url)
    if "oembed" in url: return _hx.Response(200,json={"title":"<b>Lune</b>","thumbnail_url":"https://i.pinimg.com/236x/aa/bb/cc.jpg"},request=q)
    if "pidgets" in url: return _hx.Response(200,json={"data":{"pins":[{"description":"un","images":{"237x":{"url":"https://i.pinimg.com/237x/1/2/a.jpg","width":237},"564x":{"url":"https://i.pinimg.com/564x/1/2/a.jpg","width":564}}},{"images":{"237x":{"url":"https://pirate.fr/x.jpg","width":237}}}]}},request=q)
    if "pin.it" in url: return _hx.Response(200,text="",request=_hx.Request("GET","https://www.pinterest.fr/pin/123/sent/"))
    if "page" in url: return _hx.Response(200,content=b"<script>",request=q)
    return _hx.Response(200,content=_b.getvalue(),request=q)
_gp=AT._get_public;AT._get_public=_faux
r=c.get("/api/atelier/images/pinterest",params={"u":"Regarde https://pin.it/abc"},headers=A).json()["items"];chk("Pinterest : le lien court de l'application donne l'image en grand",len(r)==1 and r[0]["url"]=="https://i.pinimg.com/736x/aa/bb/cc.jpg")
r=c.get("/api/atelier/images/pinterest",params={"u":"https://www.pinterest.fr/lou/mes-idees/"},headers=A).json()["items"];chk("Pinterest : un tableau donne ses épingles, rien d'un autre site",[x["url"] for x in r]==["https://i.pinimg.com/736x/1/2/a.jpg"])
r=c.post("/api/atelier/images/prendre",json={"url":"https://ex.fr/page"},headers=A);chk(f"Images : une page web n'est pas une image ({r.status_code})",r.status_code==400)
d,e=AT._image_propre(_b.getvalue());chk("Images : l'image est réduite et réécrite",e=="jpeg" and _Im.open(_io.BytesIO(d)).size==(2000,1000))
AT._get_public=_gp

# 28 (en dernier : elle vide la base simulée) une suppression arrivée à échéance efface le contenu, garde les comptes et le journal
async def due():
    await db.station_nuke.insert_one({"at":"2000-01-01T00:00:00+00:00","asked":"x","ip":"t"})
    nu=await db.users.count_documents({});await db.passeports.insert_one({"user_id":"voisin"});await db.revenus.insert_one({"ref":"voisin","station":"ada-okonkwo"})
    ok=await server.TOUR_RUN_DUE();R28.append(await db.stations.count_documents({"slug":"ada-okonkwo"})==1 and await db.passeports.count_documents({"user_id":"voisin"})==1 and await db.revenus.count_documents({"ref":"voisin"})==1)
    return ok,nu,await db.users.count_documents({}),await db.creations.count_documents({}),await db.admin_journal.count_documents({"kind":"station_supprimee"})
R28=[];ok,nu,nu2,nc,nj=anyio.run(due);chk("suppression échue : l'annuaire, les passeports et l'argent des autres artistes restent",R28==[True])
chk("suppression échue : le contenu est effacé, les comptes et le journal restent",ok and nc==0 and nu==nu2 and nj==1)
# 44 le titre de séjour, la porte, la salle et les maquettes (24 déc.) : sans visa rien, avec un visa pas plus que ce qu'il dit
if atok:
    import copy as _cp
    async def seed_salle():
        await db.atelier_items.insert_many([{"id":"oe1","title":"Le phare","content":"<p style='color:red'>Rouge</p><h2>Titre</h2><p>Un <b>deux</b></p><img src=x onerror=alert(1)><script>alert(1)</script>","universe_id":None,"fields":{}},{"id":"oe2","title":"Secret","content":"<p>secret-oe2</p>","universe_id":None,"fields":{}}])
    anyio.run(seed_salle)
    c.put("/api/admin/voyage-masques",json={"univers":[],"sections":[]},headers=A)
    r=c.post("/api/admin/voyage-lien",json={"prenom":"Pirate","niveau":"ensemble","duree":"7j"},headers=V);chk(f"Visa par lien : un invité n'en délivre pas ({r.status_code})",r.status_code==403)
    j=c.post("/api/admin/voyage-lien",json={"prenom":"<b>Lina</b>","niveau":"ensemble","duree":"7j"},headers=A).json();cle=j.get("cle","");L={"X-Visa":cle};lid=j.get("id")
    chk("Visa par lien : la clé fait 36 signes et le prénom sort sans HTML",len(cle)==36 and "<" not in j.get("user_name",""))
    async def lire_visa(): return await db.visas.find_one({"id":lid},{"_id":0})
    chk("Visa par lien : la clé entière n'est pas dans la base",cle not in str(anyio.run(lire_visa)))
    faux=cle[:-1]+("0" if cle[-1]!="0" else "1")
    for k in (faux,"0"*36,"../x",cle.upper()+"Z"):
        r=c.get("/api/voyage/porte",headers={"X-Visa":k});chk(f"Visa par lien : une clé inventée n'ouvre rien ({r.status_code})",r.status_code==404)
    # la Station, les passages, l'appel et le merci
    for m,u in (("post",f"/api/admin/voyage/{lid}/appeler"),("get","/api/admin/voyage-passages"),("post","/api/admin/voyage-passages/vu"),("post","/api/admin/voyage-notes/x/merci")):
        for h,q in ((L,"un invité"),(V,"un autre compte"),({},"personne")):
            r=getattr(c,m)(u,headers=h);chk(f"Chez l'autre : {u.split('/')[-1]} refusé à {q} ({r.status_code})",r.status_code in (401,403))
    r=c.get("/api/voyage/porte?ou=station",headers=L);chk("Chez l'autre : se promener dans la Station n'ouvre pas l'Atelier",r.json()["porte"]=="fermee" and c.get("/api/voyage/atelier",headers=L).status_code==423)
    r=c.get("/api/admin/voyage-porte",headers=A).json();chk("Chez l'autre : l'hôte sait qui visite",[x["nom"] for x in r["dehors"]]==["Lina"] or any("Lina" in x["nom"] for x in r["dehors"]))
    # ma porte
    for h,q in ((L,"un invité"),(V,"un autre compte"),({},"personne")):
        r=c.put("/api/voyage/ma-porte",json={"forme":"droite"},headers=h);chk(f"Ma porte : {q} ne la change pas ({r.status_code})",r.status_code in (401,403))
    for b,q in (({"forme":"<x>"},"forme inconnue"),({"decor":"../../etc"},"décor inventé"),({"image":"data:text/html;base64,PGI+"},"image qui n'en est pas une"),({"image":"data:image/svg+xml;base64,PHN2Zz4="},"SVG")):
        r=c.put("/api/voyage/ma-porte",json=b,headers=A);chk(f"Ma porte : {q} refusé ({r.status_code})",r.status_code==422)
    r=c.put("/api/voyage/ma-porte",json={"forme":"leve","mot":"<img src=x onerror=alert(1)>Entre","signe":"<b>"},headers=A).json();chk("Ma porte : la phrase sort sans HTML","<" not in str(r["station"]["deco"]))
    r=c.get("/api/voyage/porte-image/brichel/..%2f..%2fetc");chk(f"Ma porte : seulement ses deux images ({r.status_code})",r.status_code==404)
    r=c.get("/api/~ada-okonkwo/settings");chk("Une autre Station ne porte ni le nom ni l'adresse de la première",r.status_code!=200 or not any(x in r.text for x in ("Louzala","louzala","@gmail")))
    r=c.get("/api/~ada/voyage/porte",headers=L);chk(f"Visa par lien : la clé ne sert que dans sa Station ({r.status_code})",r.status_code==404)
    r=c.get("/api/voyage/porte",headers=L);chk("Visa par lien : la page d'arrivée ne montre que l'utile",r.status_code==200 and r.json()["porte"]=="fermee" and "@" not in str(r.json()) and "cle" not in r.json()["visa"])
    for m,u in (("get","/api/voyage/atelier"),("get","/api/voyage/commun"),("get","/api/salle/attendre"),("get","/api/salle/pages"),("get","/api/salle/page/item:oe1"),("get","/api/maquettes"),("get","/api/salle/ecran")):
        r=getattr(c,m)(u,headers=L);chk(f"La porte : sans qu'on ait ouvert, {u} reste fermé ({r.status_code})",r.status_code==423)
    for u in ("/api/admin/voyage","/api/admin/voyage-porte","/api/atelier","/api/atelier/bootstrap","/api/salon/fils","/api/auth/me","/api/admin/stations"):
        r=c.get(u,headers=L);chk(f"Visa par lien : {u} lui reste fermé ({r.status_code})",r.status_code in (401,403,404,405))
    r=c.post(f"/api/admin/voyage/{lid}/porte",json={"ouvrir":True},headers=L);chk(f"La porte : on ne s'ouvre pas soi-même ({r.status_code})",r.status_code in (401,403))
    r=c.post("/api/voyage/sonner",headers=L);chk("La porte : il sonne et il attend",r.json().get("porte")=="attente")
    chk("La porte : l'hôte voit qui sonne",any(x["id"]==lid for x in c.get("/api/admin/voyage-porte",headers=A).json()["sonnent"]))
    c.post(f"/api/admin/voyage/{lid}/porte",json={"ouvrir":False},headers=A);r=c.get("/api/voyage/atelier",headers=L);chk(f"La porte : « pas maintenant » la laisse fermée ({r.status_code})",r.status_code==423)
    r=c.post("/api/voyage/sonner",headers=L);chk(f"La porte : pas de sonnerie en boucle après un non ({r.status_code})",r.status_code==429)
    c.post(f"/api/admin/voyage/{lid}/porte",json={"ouvrir":True},headers=A);r=c.get("/api/voyage/atelier",headers=L);chk(f"La porte : ouverte, il entre ({r.status_code})",r.status_code==200)
    # la salle
    r=c.post("/api/salle/envoyer",json={"evts":[{"t":"curseur","d":{}}]},headers=L);chk(f"La salle : il faut y être entré pour parler ({r.status_code})",r.status_code==409)
    c.get("/api/salle/attendre",headers=L);c.get("/api/salle/attendre",headers=A)
    r=c.post("/api/salle/ecran?debut=1",content=b"x",headers={"X-Visa":faux});chk(f"L'écran : une clé inventée ne montre rien ({r.status_code})",r.status_code==404)
    s1=c.post("/api/salle/ecran?debut=1",content=b"image",headers=A).json()["serie"]
    r=c.post("/api/salle/ecran?debut=1",content=b"pirate",headers=L);chk(f"L'écran : on ne remplace pas celui de l'hôte ({r.status_code})",r.status_code==409)
    r=c.post("/api/salle/envoyer",json={"evts":[{"t":"clic","d":{"x":1}}]},headers=L);chk(f"La main : sans l'avoir reçue, aucun clic ne passe ({r.status_code})",r.status_code==403)
    r=c.post("/api/salle/envoyer",json={"evts":[{"t":"main","d":{"a":lid}}]},headers=L);chk(f"La main : on ne se la donne pas ({r.status_code})",r.status_code==403)
    r=c.post("/api/salle/envoyer",json={"evts":[{"t":"main","d":{"a":lid}}]},headers=A);r=c.post("/api/salle/envoyer",json={"evts":[{"t":"clic","d":{"x":1}}]},headers=L);chk(f"La main : donnée par l'hôte, elle marche ({r.status_code})",r.status_code==200)
    r=c.post("/api/salle/envoyer",json={"evts":[{"t":"msg","d":{"texte":"faux"}}]},headers=L);chk(f"La salle : un événement réservé au serveur est refusé ({r.status_code})",r.status_code==422)
    # le vocal (28 déc.) : personne n'est présenté à quelqu'un sans y être entré, et la mise en relation ne va qu'à la bonne personne
    vo=lambda h,cc,t,d,**k:c.post("/api/salle/envoyer",json={"c":cc,"evts":[{"t":t,"d":d,**k}]},headers=h)
    r=c.get("/api/salle/relais",headers={"X-Visa":faux});chk(f"Le vocal : une clé inventée n'obtient aucun relais ({r.status_code})",r.status_code==404)
    n0=c.get("/api/salle/attendre",headers=A).json()["seq"];vo(L,"apL","signal",{"s":"secret-sdp"},a=["hote"]);vo(A,"apA","vocal",{"on":True});vo(L,"apL","signal",{"s":"secret-sdp"},a=["hote"]);r=c.get(f"/api/salle/attendre?depuis={n0}",headers=A);chk("Le vocal : sans y être entré, on n'atteint pas l'appareil de l'hôte","secret-sdp" not in r.text and "apA" in r.text)
    vo(L,"apL","vocal",{"on":True});vo(L,"faux","signal",{"s":"secret-autre"},a=["hote"]);vo(L,"apL","signal",{"s":"secret-tous"});r=c.get(f"/api/salle/attendre?depuis={n0}",headers=A);chk("Le vocal : ni depuis un autre appareil, ni à tout le monde à la fois","secret-autre" not in r.text and "secret-tous" not in r.text)
    vo(L,"apL","signal",{"s":"pour-hote"},a=["hote"]);r=c.get(f"/api/salle/attendre?depuis={n0}",headers=A);r2=c.get(f"/api/salle/attendre?depuis={n0}",headers=L);chk("Le vocal : la mise en relation n'arrive qu'à la bonne personne","pour-hote" in r.text and "pour-hote" not in r2.text)
    vo(L,"apL","vocal",{"on":False});vo(A,"apA","vocal",{"on":False});r=c.get("/api/salle/attendre",headers=A).json();chk("Le vocal : raccrocher vide la liste",r["vocal"]=={})
    c.delete("/api/salle/ecran",headers=A);r=c.post("/api/salle/envoyer",json={"evts":[{"t":"clic","d":{}}]},headers=L);chk(f"La main : l'écran coupé, elle s'arrête ({r.status_code})",r.status_code==403)
    # la discussion
    l2=c.post("/api/admin/voyage-lien",json={"prenom":"Omar","niveau":"regard","duree":"7j","acces":"cles"},headers=A).json();O={"X-Visa":l2["cle"]}
    c.post("/api/salle/messages",json={"fil":lid,"texte":"secret-de-lina"},headers=A)
    r=c.get(f"/api/salle/messages?fil={lid}",headers=O);chk(f"La discussion : on ne lit pas le fil d'un autre ({r.status_code})",r.status_code==404)
    r=c.post("/api/salle/messages",json={"fil":lid,"texte":"x"},headers=O);chk(f"La discussion : on n'écrit pas dans le fil d'un autre ({r.status_code})",r.status_code==404)
    r=c.get("/api/salle/attendre?depuis=0",headers=O);chk("La discussion : le direct ne fait pas fuir le fil d'un autre","secret-de-lina" not in r.text)
    chk("La discussion : elle marche même porte fermée",c.get("/api/salle/fils",headers=L).status_code==200)
    chk("Envoyer : un invité ne reçoit jamais la clé de quelqu'un","cle" not in c.get("/api/salle/fils",headers=L).text.replace("accles",""))
    chk("Envoyer : ce qui est dessiné dans l'Atelier reste à l'artiste",all(c.get("/api/atelier/images",headers=h).status_code in (401,403) for h in ({},L)))
    r=c.post("/api/salle/messages",json={"fil":"","texte":"","image":"data:image/svg+xml;base64,PHN2Zz4="},headers=L);chk(f"La discussion : une image piégée est refusée ({r.status_code})",r.status_code==422)
    # les pages à plusieurs
    r=c.get("/api/salle/page/item:oe1",headers=O);chk(f"Écrire à plusieurs : un visa « regard » n'y va pas ({r.status_code})",r.status_code==403)
    j=c.get("/api/salle/page/item:oe1",headers=L).json();chk("Écrire à plusieurs : ni script ni piège ne sortent","<script" not in str(j) and "onerror" not in str(j) and len(j["blocs"])>=3)
    b=[x for x in j["blocs"] if not x["fixe"]][0];fx=[x for x in j["blocs"] if x["fixe"]][0]
    c.post("/api/salle/page/item:oe1",json={"op":"ecrire","bloc":b["id"],"html":"<p onclick=x()>ok<script>1</script></p>"},headers=L)
    async def lire_oe(): return (await db.atelier_items.find_one({"id":"oe1"}))["content"]
    h=anyio.run(lire_oe);chk("Écrire à plusieurs : le texte de l'invité est nettoyé, le reste intact mot pour mot","onclick" not in h and "<p style='color:red'>Rouge</p>" in h and "<p>ok</p>" in h)
    r=c.post("/api/salle/page/item:oe1",json={"op":"ecrire","bloc":fx["id"],"html":"<p>x</p>"},headers=L);chk(f"Écrire à plusieurs : un passage mis en forme n'est pas écrasé ({r.status_code})",r.status_code==409)
    c.post("/api/salle/page/item:oe1",json={"op":"lacher","bloc":b["id"]},headers=L);c.post("/api/salle/page/item:oe1",json={"op":"tenir","bloc":b["id"]},headers=A);r=c.post("/api/salle/page/item:oe1",json={"op":"ecrire","bloc":b["id"],"html":"<p>vol</p>"},headers=L);chk(f"Écrire à plusieurs : un bloc tenu par quelqu'un ne se vole pas ({r.status_code})",r.status_code==409)
    c.put("/api/admin/voyage-masques",json={"univers":[],"sections":["inbox"]},headers=A);r=c.get("/api/salle/page/item:oe2",headers=L);chk(f"Écrire à plusieurs : ce qui est fermé à tous le reste ({r.status_code})",r.status_code==404);c.put("/api/admin/voyage-masques",json={"univers":[],"sections":[]},headers=A)
    # une seule œuvre
    j=c.post("/api/admin/voyage-lien",json={"prenom":"Zoé","niveau":"notes","duree":"7j","acces":"cles","oeuvre":"oe1"},headers=A).json();Z={"X-Visa":j["cle"]}
    r=c.get("/api/voyage/atelier",headers=Z);print(r.text[:300]) if r.status_code!=200 or "ok" not in r.text else None;chk("Une seule œuvre : elle sort, et rien d'autre",r.status_code==200 and r.json()["fiches"]==[] and "secret-oe2" not in r.text and "ok" in r.text)
    r=c.get("/api/salle/ecran",headers=Z);chk(f"Une seule œuvre : pas l'écran de l'hôte ({r.status_code})",r.status_code==403)
    c.get("/api/salle/attendre",headers=Z);r=vo(Z,"apZ","vocal",{"on":True});r2=c.get("/api/salle/relais",headers=Z);r3=c.get("/api/salle/attendre",headers=Z).json();chk(f"Une seule œuvre : pas de vocal ({r.status_code}, {r2.status_code})",r.status_code==403 and r2.status_code==403 and r3["vocal"] is None)
    r=c.post("/api/admin/voyage-lien",json={"prenom":"Zoé","niveau":"ensemble","duree":"7j","oeuvre":"oe1"},headers=A);chk(f"Une seule œuvre : pas de niveau au-delà ({r.status_code})",r.status_code==422)
    r=c.put(f"/api/admin/voyage/{j['id']}",json={"niveau":"ensemble"},headers=A);chk(f"Une seule œuvre : ni en changeant le visa après ({r.status_code})",r.status_code==422)
    # les maquettes
    DEPOT={}
    async def f_put(p,d,ct): DEPOT[p]=(d,ct); return {"path":p}
    async def f_get(p): return DEPOT[p]
    import maquettes as _mq
    from voyage import build_voyage as _bv
    mid=c.post("/api/maquettes",json={"titre":"Démo"},headers=A).json()["id"];server._storage_put_test=f_put
    r=c.post("/api/maquettes",json={"titre":"x"},headers=L);chk(f"Maquettes : un invité n'en crée pas ({r.status_code})",r.status_code in (401,403))
    r=c.post(f"/api/maquettes/{mid}/versions",files={"file":("x.mp3",b"<html>","audio/mpeg")},headers=A);chk(f"Maquettes : un faux son est refusé ({r.status_code})",r.status_code==415)
    r=c.post(f"/api/maquettes/{mid}/versions",files={"file":("x.html",b"ID3","text/html")},headers=A);chk(f"Maquettes : un autre type est refusé ({r.status_code})",r.status_code==415)
    async def f_v(): await db.maquettes.update_one({"id":mid},{"$set":{"versions":[{"id":"v1","nom":"V1","chemin":"secret/chemin.mp3","ct":"audio/mpeg","duree":3,"pics":[]}]}})
    anyio.run(f_v)
    r=c.get(f"/api/maquettes/{mid}",headers=A);chk("Maquettes : le chemin du fichier ne sort jamais","chemin" not in r.text)
    for k,n in ((O,"« regard »"),(Z,"« une autre œuvre »"),({}, "personne")):
        r=c.get(f"/api/maquettes/{mid}/son/v1",headers=k);chk(f"Maquettes : le son reste fermé à {n} ({r.status_code})",r.status_code in (401,403))
    # les livraisons : une copie confiée dans un fil, vue des deux côtés de ce fil et de personne d'autre
    r=c.post("/api/salle/envois",data={"fil":lid,"type":"texte","titre":"<b>Scène</b>","html":"<p onclick=x()>secret-livre<script>alert(1)</script></p><p>deux</p><iframe src=x></iframe>"},headers=A);eid=r.json()["envoi"]["id"]
    j=c.get(f"/api/salle/envois/{eid}",headers=L);chk("Livraisons : le texte arrive nettoyé",j.status_code==200 and "onclick" not in j.text and "<script" not in j.text and "iframe" not in j.text and "secret-livre" in j.text)
    chk("Livraisons : le chemin des fichiers ne sort jamais","chemin" not in j.text and "chemin" not in r.text)
    for m,u,b in (("get",f"/api/salle/envois/{eid}",None),("get",f"/api/salle/envois/{eid}/f/0",None),("post",f"/api/salle/envois/{eid}/retours",{"texte":"x"}),("put",f"/api/salle/envois/{eid}/retours/x",{"fait":True}),("delete",f"/api/salle/envois/{eid}",None)):
        for h,q in ((O,"un autre invité"),({},"personne"),(V,"un compte sans visa"),({"X-Visa":faux},"une clé inventée")):
            r=c.request(m.upper(),u,headers=h,**({"json":b} if b else {}));chk(f"Livraisons : {m} refusé à {q} ({r.status_code})",r.status_code in (401,403,404))
    chk("Livraisons : la liste d'un autre invité ne la montre pas","secret-livre" not in c.get("/api/salle/envois",headers=O).text and eid not in c.get("/api/salle/envois",headers=O).text and eid not in c.get("/api/salle/attendre?depuis=0",headers=O).text)
    r=c.delete(f"/api/salle/envois/{eid}",headers=L);chk(f"Livraisons : celui qui reçoit ne la retire pas ({r.status_code})",r.status_code==403)
    x=c.post(f"/api/salle/envois/{eid}/retours",json={"texte":"<img src=x onerror=alert(1)>","bloc":1},headers=L);chk(f"Livraisons : il pose un retour ({x.status_code})",x.status_code==200)
    r=c.put(f"/api/salle/envois/{eid}/retours/{x.json()['id']}",json={"fait":True},headers=L);chk(f"Livraisons : « c'est fait » est à celui qui a livré ({r.status_code})",r.status_code==403)
    y=c.post(f"/api/salle/envois/{eid}/retours",json={"texte":"de l'hôte"},headers=A).json();c.delete(f"/api/salle/envois/{eid}/retours/{y['id']}",headers=L);chk("Livraisons : on n'efface pas le retour d'un autre",any(z["id"]==y["id"] for z in c.get(f"/api/salle/envois/{eid}",headers=A).json()["retours"]))
    for b,q in (({"texte":"x","bloc":4000},"passage inventé"),({"texte":"x","x":9},"point hors de l'image"),({"texte":""},"retour vide")):
        r=c.post(f"/api/salle/envois/{eid}/retours",json=b,headers=L);chk(f"Livraisons : {q} refusé ({r.status_code})",r.status_code==422)
    r=c.post("/api/salle/envois",data={"fil":lid,"type":"texte","titre":"x","html":"<p>x</p>"},headers=O);chk(f"Livraisons : on ne livre pas dans le fil d'un autre ({r.status_code})",r.status_code==404)
    for t,f,q in (("son",("x.mp3",b"<html>","audio/mpeg"),"faux son"),("son",("x.html",b"ID3","text/html"),"page déguisée en son"),("images",("x.svg",b"<svg onload=alert(1)>","image/svg+xml"),"SVG"),("images",("x.png",b"<html>","image/png"),"fausse image"),("programme",("x.exe",b"MZ","application/octet-stream"),"autre type")):
        r=c.post("/api/salle/envois",data={"type":t,"titre":"x"},files=[("files",f)],headers=L);chk(f"Livraisons : {q} refusé ({r.status_code})",r.status_code in (415,422))
    r=c.post("/api/salle/envois",data={"type":"texte","html":"<p> </p>"},headers=L);chk(f"Livraisons : un texte vide ne part pas ({r.status_code})",r.status_code==422)
    r=c.post("/api/salle/envoyer",json={"evts":[{"t":"ecrit","d":{"fil":l2["id"],"nom":"Ada"}}]},headers=L);chk(f"« Écrit… » : pas dans le fil d'un autre ({r.status_code})",r.status_code==404)
    c.delete(f"/api/salle/envois/{eid}",headers=A);r=c.get(f"/api/salle/envois/{eid}",headers=L);chk(f"Livraisons : reprise, elle disparaît des deux côtés ({r.status_code})",r.status_code==404 and "secret-livre" not in c.get("/api/salle/messages?fil=",headers=L).text)
    # retirer, refaire le lien
    n=c.post(f"/api/admin/voyage/{lid}/refaire-lien",headers=A).json()["cle"];r=c.get("/api/voyage/porte",headers=L);chk(f"Visa par lien : refait, l'ancien lien s'éteint ({r.status_code})",r.status_code==404 and c.get("/api/voyage/porte",headers={"X-Visa":n}).status_code==200)
    c.post(f"/api/admin/voyage/{lid}/retirer",headers=A)
    for u in ("/api/voyage/porte","/api/salle/fils","/api/salle/attendre"):
        r=c.get(u,headers={"X-Visa":n});chk(f"Visa par lien : retiré, {u} se ferme aussitôt ({r.status_code})",r.status_code==404)
    # travailler avec moi (offres.py), crédits vivants (credits_vivants.py), soutenir une fois
    for m,u in (("get","/api/admin/offres"),("put","/api/admin/offres"),("put","/api/admin/offres/demandes/x"),("delete","/api/admin/offres/demandes/x"),("post","/api/admin/offres/demandes"),("post","/api/admin/offres/demandes/x/reglements"),("delete","/api/admin/offres/demandes/x/reglements/y"),("get","/api/admin/chiffres"),("get","/api/admin/calendrier"),("get","/api/admin/soutien"),("put","/api/admin/soutien"),("get","/api/admin/credits"),("put","/api/admin/credits/x")):
        for h,q in (({},"personne"),(V,"un visiteur")):
            r=c.request(m.upper(),u,headers=h,**({"json":{}} if m=="put" else {}));chk(f"Offres et crédits : {m} {u} refusé à {q} ({r.status_code})",r.status_code in (401,403))
    r=c.get("/api/voyage/services");chk(f"Voyage : chercher un service demande un compte ({r.status_code})",r.status_code in (401,403))
    r=c.post("/api/ecrire",json={"nom":"P","message":"x","mail":"a@b.fr\nBcc: z@z.fr"});chk(f"Écrire : un mail piégé est refusé ({r.status_code})",r.status_code in (403,422,429))
    r=c.post("/api/salle/ferme",json={"fil":"celui-d-un-autre"},headers=V);chk(f"Discussion : on ne ferme pas celle d'un autre ({r.status_code})",r.status_code in (403,404));r=c.post("/api/push/test");chk(f"Essai des notifications : un compte ({r.status_code})",r.status_code in (401,403))
    r=c.post("/api/salle/messages/inconnu/reagir",json={"emoji":"🔥"},headers=V);chk(f"Discussion : réagir à un message qui n'existe pas ({r.status_code})",r.status_code in (403,404))
    r=c.post("/api/offres/accord",json={"montant":0},headers={"X-Visa":"a"*36});chk(f"Accord : un faux lien n'accepte rien ({r.status_code})",r.status_code in (403,404))
    c.put("/api/admin/offres",json={"ouvert":False,"mot":"secret-ferme","offres":[{"titre":"secret-offre"}]},headers=A);chk("Offres : une page fermée ne montre rien","secret" not in c.get("/api/offres").text)
    r=c.post("/api/offres/demandes",json={"nom":"P","message":"x"});chk(f"Offres : page fermée, demande refusée ({r.status_code})",r.status_code in (403,409))
    c.put("/api/admin/offres",json={"ouvert":True,"offres":[{"titre":"Une affiche","prix_type":"fixe","montant":80,"image":"https://pirate.fr/x.png"}]},headers=A)
    chk("Services : une image extérieure n'est pas gardée","pirate" not in c.get("/api/offres").text)
    r=c.post("/api/offres/demandes",json={"nom":"P","message":"x","mail":"a@b.fr\nBcc: z@z.fr"});chk(f"Offres : un mail piégé est refusé ({r.status_code})",r.status_code in (403,422))
    d=c.post("/api/offres/demandes",json={"nom":"<b>Nora</b>","message":"bonjour"});
    if d.status_code==201:
        D={"X-Visa":d.json()["cle"]};lz=c.post("/api/admin/voyage-lien",json={"prenom":"Tom","niveau":"ensemble","duree":"7j","acces":"cles"},headers=A).json();c.post("/api/salle/messages",json={"fil":"tous","texte":"secret-des-invites"},headers=A)
        for u in ("/api/voyage/porte","/api/voyage/atelier","/api/salle/attendre","/api/salle/pages","/api/salle/ecran","/api/maquettes","/api/salle/messages?fil=tous",f"/api/salle/messages?fil={lz['id']}"):
            r=c.get(u,headers=D);chk(f"Demande : son lien n'ouvre pas {u[:34]} ({r.status_code})",r.status_code in (403,404,423))
        chk("Demande : ni la discussion des invités, ni leurs noms",not any(x in c.get("/api/salle/fils",headers=D).text for x in ("secret-des-invites","Tom")))
        r=c.post("/api/voyage/sonner",headers=D);chk(f"Demande : on ne sonne pas à l'Atelier avec ({r.status_code})",r.status_code in (403,404,405))
        r=c.post("/api/salle/messages",json={"fil":"tous","texte":"x"},headers=D);chk(f"Demande : on n'écrit pas aux invités ({r.status_code})",r.status_code==404)
        vid=c.get("/api/admin/offres",headers=A).json()["demandes"][0]["id"];c.delete(f"/api/admin/offres/demandes/{vid}",headers=A);r=c.get("/api/salle/fils",headers=D);chk(f"Demande : retirée, le lien s'éteint ({r.status_code})",r.status_code==404)
    else: chk(f"Demande : créée pour l'essai ({d.status_code})",d.status_code==403)
    n=[c.post("/api/offres/demandes",json={"nom":"R","message":"x"}).status_code for _ in range(8)];chk(f"Offres : une rafale de demandes est arrêtée ({n[-1]})",n[-1]==429)
    for mt in (0,-5,501,None):
        r=c.post("/api/payments/checkout",json={"kind":"soutien","montant":mt,"origin_url":"http://x","consents":{"cgv_accepted":True}},headers=V);chk(f"Soutenir une fois : {mt} € refusé ({r.status_code})",r.status_code==400)
    w=c.post("/api/creations",json={"title":"Crédit","category":"livre","credits":[{"name":"X","station":"ailleurs","ok":True,"adresse":"javascript:alert(1)"}]},headers=A).json();chk("Crédits : le navigateur ne pose pas de lien lui-même","javascript" not in str(w.get("credits")) and "javascript" not in c.get(f"/api/creations/{w['id']}").text)
# ---------- 26 déc. : les paliers, arrêter et reprendre un abonnement ----------
def _paliers():
    import time as _tm
    from types import SimpleNamespace as NS
    vrai=server.stripe.Subscription; fin=int(_tm.time())+20*86400; ST={"arret":False,"fin":fin,"status":"active","appels":0}
    def sub(): return {"id":"sub_x","status":ST["status"],"cancel_at_period_end":ST["arret"],"items":{"data":[{"current_period_end":ST["fin"]}]}}
    def modify(i,**k): ST["arret"]=k["cancel_at_period_end"]; ST["appels"]+=1; return sub()
    def retrieve(i,**k): ST["appels"]+=1; return sub()
    server.stripe.Subscription=NS(modify=modify,retrieve=retrieve,delete=lambda *a,**k:None)
    maj=lambda d,u=None:anyio.run(lambda:db.memberships.update_one({"user_id":uid41},{"$set":d,**({"$unset":u} if u else {})},upsert=True))
    try:
        T=[{"name":"Fan","price_eur":4,"perks":["Mes croquis"],"image":"modele:../../x\");url(//pirate.example","couleur":"red;background:url(x)"},{"name":"Ami","price_eur":9,"image":"/api/journal/image/abcdef123456.jpg","couleur":"#A1B2C3"}]
        avant=c.get("/api/admin/soutien",headers=A).json()["formules"]
        for h,q in ((None,"visiteur"),(TK,"membre")):
            r=c.put("/api/admin/soutien",json={"formules":T},headers=h or {});chk(f"Paliers : un {q} ne les change pas ({r.status_code})",r.status_code in (401,403))
        maj({"tier_id":"fan"}); r=c.put("/api/admin/soutien",json={"formules":T},headers=A); F=r.json().get("formules") or [{},{}]
        chk("Paliers : une image d'ailleurs et une fausse couleur sont refusées",F[0].get("image")=="" and F[0].get("couleur")=="")
        chk("Paliers : une image de la Station et sa couleur sont gardées",F[1].get("image","").endswith("abcdef123456.jpg") and F[1].get("couleur")=="#a1b2c3")
        P=c.get("/api/membership/plan").json()["tiers"]; chk("Paliers : ce qui est offert est compté par le serveur",all(set(t["offert"])=={"oeuvres","avance"} for t in P))
        for u in ("cancel","reprendre"): r=c.post(f"/api/membership/{u}");chk(f"Abonnement : {u} sans compte ({r.status_code})",r.status_code in (401,403))
        maj({"status":"active","stripe_subscription_id":"sub_x","tier_id":"fan"},{"current_period_end":"","vu_stripe":"","arret":""})
        L=c.get("/api/me/library",headers=TK).json(); chk("Abonnement : la date de fin est lue chez Stripe",bool(L["membership"]["current_period_end"]) and L["membership"]["active"])
        chk("Abonnement : rien de Stripe ne sort","sub_x" not in str(L))
        r=c.post("/api/membership/reprendre",headers=TK);chk(f"Abonnement : rien à reprendre ({r.status_code})",r.status_code==404)
        a=c.post("/api/membership/cancel",headers=TK).json();b=c.post("/api/membership/cancel",headers=TK).json();chk("Abonnement : arrêté deux fois, un seul reçu",a["ref"]==b["ref"] and ST["arret"])
        L=c.get("/api/me/library",headers=TK).json()["membership"];chk("Abonnement : arrêté, l'accès reste jusqu'à la date",L["active"] and L["arret"]["ref"]==a["ref"])
        r=c.post("/api/membership/reprendre",headers=TK);L=c.get("/api/me/library",headers=TK).json()["membership"];chk(f"Abonnement : repris ({r.status_code})",r.status_code==200 and not L["arret"] and not ST["arret"])
        maj({"current_period_end":"2020-01-01T00:00:00+00:00"},{"vu_stripe":""});chk("Abonnement : renouvelé sans que Stripe prévienne, l'accès reste ouvert",c.get("/api/me/library",headers=TK).json()["membership"]["active"])
        ST["status"]="canceled";maj({"current_period_end":"2020-01-01T00:00:00+00:00"},{"vu_stripe":""});chk("Abonnement : terminé chez Stripe, l'accès se ferme",not c.get("/api/me/library",headers=TK).json()["membership"]["active"])
        n=ST["appels"]; [c.get("/api/me/library",headers=TK) for _ in range(5)]; chk("Abonnement : Stripe n'est pas rappelé à chaque page",ST["appels"]==n)
    finally:
        server.stripe.Subscription=vrai; anyio.run(lambda:db.settings.update_one({"key":"site"},{"$set":{"membership_tiers":avant}}))
_paliers()
# ---------- 25 déc. : prévenir quelqu'un, écrire à un membre ----------
def _joindre():
    import asyncio,time as _tm
    M=[];P=[];vm,vp=server._send_email.__code__,None
    async def _mail(to,subject,html,headers=None):
        import builtins; builtins._MAILS.append((to,subject,html)); return True
    import builtins; builtins._MAILS=M
    server._send_email.__code__=_mail.__code__
    anyio.run(lambda:db.users.insert_many([{"id":"mbr","name":"Mina M","email":"mbr@x.fr","created_at":"x","email_verified":True},{"id":"curieux","name":"C","email":"cur@x.fr","created_at":"x","email_verified":True}]))
    anyio.run(lambda:db.profiles.insert_many([{"id":"pm","name":"Marie","account_id":"mbr"},{"id":"ps","name":"Sans compte"}]))
    MB={"Authorization":"Bearer "+server._mint_token("mbr","mbr@x.fr")};CU={"Authorization":"Bearer "+server._mint_token("curieux","cur@x.fr")}
    chk("Membres : seul l'artiste écrit le premier",all(c.post("/api/admin/membres/pm/ecrire",headers=h).status_code in (401,403) for h in ({},MB,CU)) and all(c.post("/api/admin/contacts",json={"prenom":"X"},headers=h).status_code in (401,403) for h in ({},MB)))
    chk("Membres : sans compte, on ne peut pas",c.post("/api/admin/membres/ps/ecrire",headers=A).status_code==404 and c.post("/api/admin/membres/rien/ecrire",headers=A).status_code==404)
    f=c.post("/api/admin/membres/pm/ecrire",headers=A).json();f2=c.post("/api/admin/membres/pm/ecrire",headers=A).json();chk("Membres : une seule discussion par personne",f.get("fil") and f["fil"]==f2.get("fil") and "cle" not in f)
    k=c.get("/api/membres/fil",headers=MB).json().get("cle");chk("Membres : le membre retrouve la sienne, personne d'autre",bool(k) and c.get("/api/membres/fil",headers=CU).json().get("cle")=="" and c.get("/api/membres/fil").status_code in (401,403))
    with server_client() as d:
        r=d.post("/api/salle/messages",json={"fil":f["fil"],"texte":"Bonjour <b>Marie</b>"},headers=A);_tm.sleep(.6)
        mm=[m for m in M if m[0]=="mbr@x.fr"];chk(f"Prévenir : le membre reçoit un mail, avec son lien ({r.status_code}, {len(mm)})",len(mm)==1 and "/demande/"+k in mm[0][2] and "<b>Marie" not in mm[0][2] and "mail=non" in mm[0][2])
        d.post("/api/salle/messages",json={"fil":f["fil"],"texte":"Encore"},headers=A);_tm.sleep(.4);chk("Prévenir : un seul mail par heure",len([m for m in M if m[0]=="mbr@x.fr"])==1)
        V={"X-Visa":k};n0=len(M);anyio.run(lambda:db.salle_lus.delete_many({}));anyio.run(lambda:db.users.update_many({"is_admin":True},{"$unset":{"joint_le":""}}));d.post("/api/salle/messages",json={"fil":"","texte":"Merci"},headers=V);_tm.sleep(.5);chk("Prévenir : l'artiste aussi",len(M)>n0 and "t'a écrit" in M[-1][1] and M[-1][0]!="mbr@x.fr")
        anyio.run(lambda:db.users.update_one({"id":"mbr"},{"$unset":{"joint_le":""}}));anyio.run(lambda:db.salle_lus.delete_many({}))
        chk("Prévenir : on peut dire non",d.put("/api/salle/mail",json={"on":False},headers=V).status_code==200 and d.put("/api/salle/mail",json={"on":False},headers=MB).status_code==403)
        n1=len(M);d.post("/api/salle/messages",json={"fil":f["fil"],"texte":"Toujours là ?"},headers=A);_tm.sleep(.5);chk("Prévenir : et c'est respecté",not [m for m in M[n1:] if m[0]=="mbr@x.fr"])
    chk("Prévenir : un fil ne donne pas le lien d'un membre",not [x for x in c.get("/api/salle/fils",headers=A).json()["fils"] if x["fil"]==f["fil"] and x.get("lien")])
    t=c.post("/api/admin/contacts",json={"prenom":"  Omar  "},headers=A).json();x=[y for y in c.get("/api/salle/fils",headers=A).json()["fils"] if y["fil"]==t["fil"]][0];chk("Un prénom : la discussion s'ouvre, avec son lien, pas encore ouvert",x["nom"]=="Omar" and x["lien"]=="/demande/"+t["cle"] and x["ouvert"] is False)
    c.get("/api/salle/messages?fil=",headers={"X-Visa":t["cle"]});chk("Un prénom : ouvert se voit",[y for y in c.get("/api/salle/fils",headers=A).json()["fils"] if y["fil"]==t["fil"]][0]["ouvert"] is True)
    server._send_email.__code__=vm
from fastapi.testclient import TestClient as server_client_
server_client=lambda:server_client_(server.app)
_joindre()
print("\n",sum(1 for _,x in res if x),"/",len(res));sys.stdout.flush();os._exit(0 if all(x for _,x in res) else 1)
