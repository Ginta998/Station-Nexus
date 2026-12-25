import os,sys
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
MAILS=[]
async def _mail(to,subject,html,headers=None):
    import __main__; __main__.MAILS.append({"to":to,"sujet":subject,"html":html}); return True
server._send_email.__code__=_mail.__code__
@app.get("/_mails")
async def mails(): return MAILS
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
