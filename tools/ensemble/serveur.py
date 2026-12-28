import os,sys
if os.environ.get("VRAI"):
    from py_vapid import Vapid; from cryptography.hazmat.primitives import serialization as _s; import base64 as _b
    _v=Vapid(); _v.generate_keys(); _u=lambda b:_b.urlsafe_b64encode(b).rstrip(b"=").decode()
    os.environ.update(RESEND_API_KEY="re_essai",SENDER_EMAIL="bonjour@stationexus.store",VAPID_PRIVATE_KEY=_u(_v.private_key.private_numbers().private_value.to_bytes(32,"big")),VAPID_PUBLIC_KEY=_u(_v.public_key.public_bytes(_s.Encoding.X962,_s.PublicFormat.UncompressedPoint)))
os.environ.update(MONGO_URL="mongodb://x",DB_NAME="t",JWT_SECRET="s"*32,ADMIN_PIN="9999",GARDE="off",CORS_ORIGINS="http://station.test:8790")
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient=mongomock_motor.AsyncMongoMockClient
sys.path.insert(0,"/home/claude/station-nexus/backend"); os.chdir("/home/claude/station-nexus/backend")
import server, maquettes, asyncio
from starlette.responses import FileResponse
from tenancy import STATION
D={}
async def put(p,data,ct):
    if STATION.get()!="brichel": p=f"stations/{STATION.get()}/{p}"
    D[p]=(data,ct); return {"path":p}
async def get(p): return D.get(p) or D[f'stations/{STATION.get()}/{p}']
async def init(force=False): return "x"
# les routeurs ont déjà reçu les fonctions d'origine : on change leur code, pas leur nom
import types
server._S_PUT, server._S_GET = put, get
async def _p(path,data,content_type): return await _S_PUT(path,data,content_type)
async def _g(path): return await _S_GET(path)
server._storage_put.__code__=_p.__code__; server._storage_get.__code__=_g.__code__; server._storage_init=init
B="/home/claude/reel/app/build"
# la fausse base du banc ne sait pas calculer la longueur d'un texte ($strLenBytes) : la même liste légère, faite en Python
async def _liste_legere(q):
    D=await server.db.creations.find(q,{"_id":0}).to_list(1000);D.sort(key=lambda d:d.get("order",0));R=[]
    for d in D:
        n={"has_poster":bool(d.get("poster")),"has_bg":bool(d.get("bg_image")),"chapters_count":len(d.get("chapters") or [])}
        d={**d,**n,"poster":"","bg_image":"","gallery":[],"chapters":[],"episodes":[],"tracks":[],"intention_images":[],"intention_text":""};R.append(server.Creation(**d))
    return R
server._light_creations=_liste_legere
app=server.app
# un faux Stripe : la caisse rend tout de suite la main, l'abonnement s'arrête et se reprend (26 décembre)
if not os.environ.get("VRAI"):
    import time as _t, uuid as _uu
    class _O(dict):
        __getattr__=dict.get
    _SES={}; _SUB={}
    def _s_create(**k):
        i="cs_"+_uu.uuid4().hex[:10]; sub=None
        if k["mode"]=="subscription": sub="sub_"+_uu.uuid4().hex[:8]; _SUB[sub]={"id":sub,"status":"active","cancel_at_period_end":False,"items":{"data":[{"current_period_end":int(_t.time())+31*86400}]}}
        _SES[i]=_O(id=i,url=k["success_url"].replace("{CHECKOUT_SESSION_ID}",i),payment_status="paid",status="complete",subscription=sub,payment_intent="pi_x"); return _SES[i]
    def _sub_mod(i,**k): _SUB[i].update({x:y for x,y in k.items() if x!="stripe_account"}); return _O(_SUB[i])
    _st=server.stripe
    _st.checkout.Session.create=staticmethod(_s_create); _st.checkout.Session.retrieve=staticmethod(lambda i,**k:_SES[i])
    _st.Subscription.retrieve=staticmethod(lambda i,**k:_O(_SUB[i])); _st.Subscription.modify=staticmethod(_sub_mod); _st.Subscription.delete=staticmethod(lambda i,**k:_sub_mod(i,status="canceled"))
    server._ensure_price=lambda *a,**k:"price_x"; server._ensure_tax=lambda *a,**k:None
U={"brichel":("ub","Brichel","brichel@x.fr"),"ada":("ua","Ada Okonkwo","ada@x.fr"),"sacha":("us","Sacha Levy","sacha@x.fr"),"mila":("um","Mila Roche","mila@x.fr"),"marie":("uz","Marie Duval","marie@x.fr")}
@app.on_event("startup")
async def graines():
    b=server.db_brute
    now=server.now_iso()
    for k,(i,n,e) in U.items(): await b.users.insert_one({"id":i,"name":n,"email":e,"is_admin":k=="brichel","created_at":now,"birthdate":"1990-01-01","email_verified":True,"secours":{"q":"x","h":"y"}})
    await b.stations.insert_many([{"slug":"brichel","nom":"Station Nexus","artiste":"Brichel","ouverte":True,"proprietaires":["ub"],"couleurs":["#07080d","#3f86ff","#9fd2ff"],"embleme":"B"},
      {"slug":"ada-okonkwo","nom":"Station Okonkwo","artiste":"Ada Okonkwo","ouverte":True,"proprietaires":["ua"],"couleurs":["#0a0806","#d9a62e","#e8524a"],"embleme":"A"},
      {"slug":"sacha-levy","nom":"Studio Levy","artiste":"Sacha Levy","ouverte":True,"proprietaires":["us"],"couleurs":["#0d0a14","#7a5cff","#c9bbff"],"embleme":"S"},
      {"slug":"mila-roche","nom":"Atelier Roche","artiste":"Mila Roche","ouverte":True,"proprietaires":["um"],"couleurs":["#0a1410","#2fae7a","#c9ffe4"],"embleme":"M","depart":"leger"}])
@app.get("/_oublie_salles")
async def _oublie():  # ce que fait un redémarrage du serveur aux salles : la mémoire est vide
    import salle; L=list(salle.SALLES.values()); salle.SALLES.clear(); [x.reveiller() for x in L]; return {"ok":True}
MAILS=[]
async def _mail(to,subject,html,headers=None):
    import __main__; __main__.MAILS.append({"to":to,"sujet":subject,"html":html}); return True
if not os.environ.get("VRAI"): server._send_email.__code__=_mail.__code__
else:  # les vrais envois, vers un faux Resend et un faux service de notifications sur cette machine
    import resend; resend.api_url="http://127.0.0.1:8791"
    from starlette.middleware.gzip import GZipMiddleware; app.add_middleware(GZipMiddleware,minimum_size=1500)
@app.get("/_mails")
async def mails(): return MAILS
@app.get("/_anciens")
async def anciens():
    """Le Salon d'avant : des messages, une réaction, un sondage, et deux messages privés entre Marie et Ada."""
    k=STATION.set("ada-okonkwo"); d=server.db
    try:
        g=lambda i,u,n,t,h,**x:{"id":i,"author_id":u,"author_name":n,"author_avatar":"","text":t,"channel_id":"general","reactions":{},"pinned":False,"poll":None,"image_id":"","created_at":f"2026-12-10T{h}:00:00+00:00",**x}
        await d.chat_messages.insert_many([g("s1","ua","Ada Okonkwo","Bienvenue au Salon !","10",reactions={"❤️":["uz","us"],"🎉":["us"]}),g("s2","us","Sacha Levy","J'ai relu Marée haute cette nuit, d'une traite.","11"),
            g("s3","ua","Ada Okonkwo","","12",poll={"question":"La suite, en couleur ?","multi":False,"options":[{"text":"Oui","votes":["us"]},{"text":"Non, le noir et blanc","votes":[]}]})])
        m=lambda i,a,b,n,t,h:{"id":i,"from_id":a,"to_id":b,"from_name":n,"from_avatar":"","text":t,"image_id":"","read_by":[a,b],"created_at":f"2026-12-11T{h}:00:00+00:00"}
        await d.chat_dms.insert_many([m("d1","uz","ua","Marie Duval","Ton tome 2 m'a fait pleurer.","09"),m("d2","ua","uz","Ada Okonkwo","Ça me touche, Marie.","10"),m("d3","us","uz","Sacha Levy","Tu viens samedi ?","11")])
    finally: STATION.reset(k)
    return {"ok":True}
@app.get("/_argent")
async def argent(reel:int=1):
    """Trois vrais soutiens à 10 €, plus trois vieux paiements d'essai (259,97 €) : comme chez Brichel."""
    import stripe, finances as fi; k=STATION.set("brichel"); d=server.db; stripe.api_key="sk_live_faux" if reel else "sk_test_faux"
    try:
        for c in (d.payment_transactions,d.memberships,d.revenus): await c.delete_many({})
        await d.settings.update_one({"key":"site"},{"$set":{"key":"site","membership_enabled":True,"membership_tiers":[{"id":"ami","name":"Ami","price_eur":10,"perks":[]}]}},upsert=True)
        for j,(u,n) in enumerate((("ua","Ada Okonkwo"),("us","Sacha Levy"),("uz","Marie Duval"))):
            await d.profiles.update_one({"account_id":u},{"$set":{"id":"pp"+u,"account_id":u,"name":n}},upsert=True)
            for q,a in (("cs_live_",1000),("cs_test_",[23999,999,999][j])):
                await d.payment_transactions.insert_one({"session_id":q+u,"kind":"membership","tier_id":"ami","user_id":u,"amount":a,"payment_status":"paid","stripe_subscription_id":"sub_"+q+u})
                await fi.enregistrer(d,"propre_abonnement",a,a,"cs:"+q+u,"brichel")
            await d.memberships.insert_one({"user_id":u,"status":"active","tier_id":"ami","stripe_subscription_id":"sub_cs_live_"+u})
        await d.memberships.insert_one({"user_id":"um","status":"active","tier_id":"ami","stripe_subscription_id":None})
    finally: STATION.reset(k)
    return {"ok":True}
@app.get("/_jetons")
async def jetons(): return {k:server._mint_token(i,e) for k,(i,n,e) in U.items()}
@app.get("/{p:path}")
async def front(p:str):
    q=p
    for s in ("ada-okonkwo/","sacha-levy/","mila-roche/"):
        if q.startswith(s) and os.path.isfile(os.path.join(B,q[len(s):])): q=q[len(s):]
    f=os.path.normpath(os.path.join(B,q))
    return FileResponse(f if f.startswith(B) and os.path.isfile(f) else B+"/index.html")
if __name__=="__main__":
    import uvicorn; uvicorn.run(app,host="127.0.0.1",port=8790,log_level="warning")
