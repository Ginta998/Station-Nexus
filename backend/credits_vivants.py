"""Les crédits vivants : la personne créditée est reliée à sa Station, et l'œuvre apparaît chez elle (25 décembre 2026).

L'artiste choisit la Station de quelqu'un dans les crédits d'une œuvre. Quand l'œuvre est en ligne, cette personne reçoit la demande.
Si elle accepte : son nom mène à sa Station, et l'œuvre s'affiche sur sa Station à elle. Si elle refuse ou se retire, le nom reste
un simple nom, sans lien. Rien ne se voit d'un côté sans l'accord de l'autre.
Le registre (credits_vivants) est commun aux Stations ; l'œuvre, elle, garde le résultat (ok, adresse) pour ne rien relire à chaque visite.
"""
import re
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from tenancy import DEFAULT_STATION, STATION

SLUG = re.compile(r"^[a-z0-9][a-z0-9-]{1,39}$")


class _Chez:
    def __init__(self, st):
        self.st = st

    def __enter__(self):
        self.t = STATION.set(self.st)

    def __exit__(self, *a):
        STATION.reset(self.t)


class RepIn(BaseModel):
    oui: bool


def build_credits(db, require_admin, prevenir, adresse_de):
    r = APIRouter()
    reg = db.credits_vivants

    async def station(slug):
        return await db.stations.find_one({"slug": slug, "ouverte": True}, {"_id": 0, "nom": 1, "artiste": 1})

    async def poser(cid):
        """Récrit, dans l'œuvre (Station courante), ce que chaque crédit relié a le droit de montrer. Le navigateur ne le décide jamais."""
        c = await db.creations.find_one({"id": cid}, {"_id": 0, "credits": 1})
        if not c:
            return
        L = []
        for x in c.get("credits") or []:
            x = {k: str(x.get(k) or "")[:300] for k in ("name", "role", "link", "station") if x.get(k)}
            if x.get("station"):
                d = await reg.find_one({"de": STATION.get(), "cid": cid, "vers": x["station"], "statut": "oui"}, {"_id": 1})
                if d and await station(x["station"]):
                    x["ok"], x["adresse"] = True, adresse_de(x["station"])
            L.append(x)
        if L != (c.get("credits") or []):
            await db.creations.update_one({"id": cid}, {"$set": {"credits": L}})

    async def accorder(cid):
        """Après un enregistrement ou une sortie : demande l'accord des nouvelles personnes, oublie celles qu'on a retirées."""
        c = await db.creations.find_one({"id": cid}, {"_id": 0, "title": 1, "credits": 1, "brouillon": 1})
        de = STATION.get()
        voulus = {}
        for x in (c or {}).get("credits") or []:
            s = str(x.get("station") or "").lower()
            if SLUG.match(s) and s != de and s not in voulus:
                voulus[s] = str(x.get("role") or "")[:80]
        await reg.delete_many({"de": de, "cid": cid, "vers": {"$nin": list(voulus)}})
        if c and not c.get("brouillon"):  # un brouillon reste secret : la demande part à la sortie
            moi = await station(de) or {}
            for s, role in voulus.items():
                if await reg.find_one({"de": de, "cid": cid, "vers": s}, {"_id": 1}):
                    await reg.update_one({"de": de, "cid": cid, "vers": s}, {"$set": {"role": role}})
                    continue
                if not await station(s):
                    continue
                await reg.insert_one({"id": uuid.uuid4().hex, "de": de, "cid": cid, "vers": s, "role": role, "statut": "demande", "cree": datetime.now(timezone.utc).isoformat()})
                with _Chez(s):
                    await prevenir("credit", f"{moi.get('artiste') or moi.get('nom') or 'Un artiste'} te crédite", f"« {str(c.get('title') or '')[:80]} »{' : ' + role if role else ''}. Accepte, et l'œuvre apparaît sur ta Station.", "/atelier?etape=publier", "")
        if c:
            await poser(cid)

    async def fiche(d):
        """L'œuvre où l'on est crédité, telle que le public la voit chez l'autre (rien si elle n'est plus en ligne)."""
        s = await station(d["de"])
        if not s and d["de"] != DEFAULT_STATION:
            return None
        with _Chez(d["de"]):
            c = await db.creations.find_one({"id": d["cid"]}, {"_id": 0, "id": 1, "title": 1, "brouillon": 1, "rating": 1, "updated_at": 1, "poster": 1})
        if not c or c.get("brouillon"):
            return None
        a = adresse_de(d["de"])
        return {"id": d["id"], "cid": c["id"], "titre": c.get("title") or "", "role": d.get("role") or "", "statut": d["statut"], "de": d["de"], "adulte": str(c.get("rating") or "").startswith("18"),
                "artiste": (s or {}).get("artiste") or (s or {}).get("nom") or "", "lien": f"{a.rstrip('/')}/oeuvre/{c['id']}",
                "affiche": not c.get("poster") and "" or f"/api{'' if d['de'] == DEFAULT_STATION else '/~' + d['de']}/creations/{c['id']}/poster?v={re.sub(r'[^0-9]', '', str(c.get('updated_at') or ''))}&w=480"}

    async def miens(statuts):
        L = [d async for d in reg.find({"vers": STATION.get(), "statut": {"$in": statuts}}, {"_id": 0}).sort("cree", -1).limit(60)]
        return [f for f in [await fiche(d) for d in L] if f]

    @r.get("/credits/ici")
    async def ici():
        """Ce que le public voit : les œuvres des autres où l'artiste de cette Station a travaillé, et qu'il a acceptées."""
        return [f for f in await miens(["oui"]) if not f["adulte"]]

    @r.get("/admin/credits")
    async def recus(_a=Depends(require_admin)):
        return await miens(["demande", "oui"])

    @r.put("/admin/credits/{did}")
    async def repondre(did: str, body: RepIn, _a=Depends(require_admin)):
        d = await reg.find_one({"id": did, "vers": STATION.get()}, {"_id": 0})
        if not d:
            raise HTTPException(404, "Ce crédit n'est plus là")
        await reg.update_one({"id": did}, {"$set": {"statut": "oui" if body.oui else "non"}})
        moi = await station(STATION.get()) or {}
        with _Chez(d["de"]):
            await poser(d["cid"])
            if body.oui and d["statut"] != "oui":
                c = await db.creations.find_one({"id": d["cid"]}, {"_id": 0, "title": 1}) or {}
                await prevenir("credit", f"{moi.get('artiste') or moi.get('nom') or 'La personne'} a accepté ton crédit", f"« {str(c.get('title') or '')[:80]} » apparaît aussi sur sa Station.", f"/oeuvre/{d['cid']}", "")
        return {"ok": True}

    r.accorder = accorder
    return r
