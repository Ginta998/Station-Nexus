# combien de personnes ensemble dans une Station : 1 hôte, puis 1 à 40 invités, l’écran partagé et les gestes (serveur du banc)
import asyncio,time,sys,json,statistics as st,os
sys.path.insert(0,'/home/claude/reel')
import httpx
L0="http://localhost:8790"
async def main():
  J=(await httpx.AsyncClient().get(L0+"/_jetons")).json(); H={"Authorization":"Bearer "+J["brichel"]}
  lim=httpx.Limits(max_connections=400,max_keepalive_connections=400)
  async with httpx.AsyncClient(base_url=L0+"/api",timeout=40,limits=lim) as C:
    K=[]
    for i in range(40):
      r=await C.post("/admin/voyage-lien",headers=H,json={"prenom":f"Ami {i+1}","niveau":"ensemble","duree":"7j","acces":"cles"})
      if r.status_code!=200: print(r.status_code,r.text[:200]); return
      K.append(r.json()["cle"])
    for n in (1,4,8,15,30,40):
      D=[];Ec=[];stop=False;err=[]
      async def ecoute(h,mes):
        s=-1
        while not stop:
          r=await C.get("/salle/attendre",params={"depuis":s,"c":"g"},headers=h)
          if r.status_code!=200: err.append((r.status_code,r.text[:80])); await asyncio.sleep(.3); continue
          x=r.json(); t=time.monotonic()
          if s>=0 and mes: D.extend((t-e["d"]["t0"])*1000 for e in x["evts"] if e["t"]=="signal" and e["d"] and "t0" in e["d"])
          s=x["seq"]
      async def ecran(h):
        se="";d=0
        while not stop:
          r=await C.get("/salle/ecran",params={"serie":se,"depuis":d},headers=h)
          if r.status_code!=200: err.append((r.status_code,r.text[:80])); await asyncio.sleep(.3); continue
          x=r.json(); 
          if x["morceaux"]: 
            if se: Ec.append((time.monotonic()-envoi["t"])*1000)
            se=x["serie"]; d=x["n"]
          elif not x["serie"]: await asyncio.sleep(.2)
      envoi={"t":0}; g=[{"X-Visa":k} for k in K[:n]]
      T=[asyncio.create_task(ecoute(H,False))]+[asyncio.create_task(ecoute(h,True)) for h in g]
      await asyncio.sleep(2)
      r=await C.post("/salle/ecran",params={"debut":1},content=os.urandom(334000),headers=H); se=r.json().get("serie")
      T+=[asyncio.create_task(ecran(h)) for h in g]; await asyncio.sleep(2.5)
      pr=None
      for i in range(40):
        envoi["t"]=time.monotonic(); await C.post("/salle/ecran",params={"serie":se},content=os.urandom(6000),headers=H)
        e={"t":"signal","d":{"t0":time.monotonic()}}
        r=await C.post("/salle/envoyer",headers=H,json={"c":"x","evts":[e]})
        if r.status_code!=200: err.append((r.status_code,r.text[:100]))
        await asyncio.sleep(.2)
      pr=len((await C.get("/salle/attendre",params={"depuis":-1},headers=H)).json()["presents"]); await C.delete("/salle/ecran",headers=H)
      stop=True
      f=lambda L:(round(st.median(L)),round(sorted(L)[int(len(L)*.95)])) if L else None
      print(f"{n:3} invités · présents vus {pr} · gestes (méd,95%) {f(D)} ms · écran {f(Ec)} ms · reçus {len(D)}/{40*n} · erreurs {err[:2]} {len(err)}",flush=True)
      for t in T: t.cancel()
      await asyncio.gather(*T,return_exceptions=True)
asyncio.run(main())
