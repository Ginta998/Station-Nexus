"""Le Salon, dans la Discussion (25 décembre, Brichel : « les deux sont liés, il ne faut pas les séparer »).

Le Salon, c'est la discussion de tous les membres de la Station. Il parle la même langue que salle.py (/fils, /messages, /reagir) :
la même liste de conversations, la même bulle, les mêmes emojis. Ses anciens messages, réactions et sondages sont tous là.
- Écrire : un compte, et ne pas être en sourdine. Effacer et mettre en sourdine : l'artiste. Signaler : tout le monde.
- Les anciens messages privés avec l'artiste rejoignent sa discussion avec la personne ; ceux entre deux membres se relisent.
"""
import re
import uuid
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from salle import REACTIONS, _iso, debit, reagir_a
from tenancy import DEFAULT_STATION, STATION


def muet(u) -> bool:
    """En sourdine ICI : un artiste ne fait taire quelqu'un que dans sa Station (27 déc.). L'ancien « chat_muted » valait pour la première."""
    st = STATION.get()
    return st in (u.get("muet_dans") or []) or (st == DEFAULT_STATION and bool(u.get("chat_muted")))


class MsgIn(BaseModel):
    fil: str = Field("general", max_length=80)
    texte: str = Field("", max_length=2000)
    image: str = Field("", max_length=2_500_000)


class ReagirIn(BaseModel):
    emoji: str = Field(max_length=16)


class VoteIn(BaseModel):
    option: int = Field(ge=0, le=20)


class SourdineIn(BaseModel):
    oui: bool = True


def build_salon(db, nx, qui, photo_de, pousser, bg):
    """qui(user) : son nom et sa photo ; photo_de(uid, photo) : une petite adresse plutôt qu'une image recopiée ; pousser(msg) : les téléphones des membres."""
    r = APIRouter(prefix="/salon")
    hote = nx["hote"]; en_cours = set()

    async def membre(u=Depends(nx["compte"])):
        if u.get("chat_banned"):
            raise HTTPException(403, "Tu n'as plus accès au Salon pour le moment")
        return u

    async def rejoindre(u):
        """Une fois : les anciens messages privés de l'artiste entrent dans ses discussions. Rien n'est effacé, rien n'est compté deux fois."""
        if await db.settings.find_one({"key": "salon_rejoint"}, {"_id": 1}):
            return
        if STATION.get() in en_cours:
            return
        en_cours.add(STATION.get())
        try:
            await _rejoindre(u)
            await db.settings.update_one({"key": "salon_rejoint"}, {"$set": {"key": "salon_rejoint", "at": _iso()}}, upsert=True)
        except HTTPException:  # trop de discussions ouvertes : on reprendra plus tard, là où on en était
            pass
        finally:
            en_cours.discard(STATION.get())

    async def _rejoindre(u):
        fils: Dict[str, str] = {}
        async for d in db.chat_dms.find({"$or": [{"from_id": u["id"]}, {"to_id": u["id"]}]}, {"_id": 0}).sort("created_at", 1):
            autre = d["to_id"] if d["from_id"] == u["id"] else d["from_id"]
            if autre not in fils:
                a = await db.users.find_one({"id": autre}, {"_id": 0})
                fils[autre] = (await nx["fil_membre"](autre, (await qui(a))["name"]))["fil"] if a else ""
            f = fils[autre]
            if not f or await db.salle_messages.find_one({"id": d["id"]}, {"_id": 1}):
                continue
            mien = d["from_id"] == u["id"]
            await db.salle_messages.insert_one({"id": d["id"], "fil": f, "pid": "hote" if mien else f, "nom": d.get("from_name") or "", "texte": d.get("text") or "",
                                                "image": f"/api/assets/{d['image_id']}" if d.get("image_id") else "", "cree": d["created_at"]})
        for f in {x for x in fils.values() if x}:
            await db.salle_lus.update_one({"pid": "hote", "fil": f}, {"$setOnInsert": {"pid": "hote", "fil": f, "at": _iso()}}, upsert=True)
            await db.salle_lus.update_one({"pid": f, "fil": f}, {"$setOnInsert": {"pid": f, "fil": f, "at": _iso()}}, upsert=True)

    def vu(m, artiste=False, muets=()):
        return {"id": m["id"], "pid": m["author_id"], "nom": m.get("author_name") or "Membre", "photo": photo_de(m["author_id"], m.get("author_avatar") or ""), "texte": m.get("text") or "",
                "image": f"/api/assets/{m['image_id']}" if m.get("image_id") else "", "cree": m["created_at"], "reactions": m.get("reactions") or {},
                **({"sondage": m["poll"]} if m.get("poll") else {}), **({"muet": m["author_id"] in muets} if artiste else {})}

    async def ancien(u, p):
        """Un ancien message privé entre deux membres : il se relit, on ne s'y écrit plus."""
        return {"$or": [{"from_id": u["id"], "to_id": p}, {"from_id": p, "to_id": u["id"]}]}

    async def salon_ok(fil):
        if fil != "general" and not await db.chat_channels.find_one({"id": fil}, {"_id": 1}):
            raise HTTPException(404, "Discussion introuvable")

    @r.get("/fils")
    async def fils(u=Depends(membre)):
        artiste = await hote(u); moi = u["id"]
        if artiste:
            await rejoindre(u)
        L = [{"fil": "general", "nom": "Le Salon", "salon": True}]
        async for c in db.chat_channels.find({"id": {"$ne": "general"}}, {"_id": 0}).sort("order", 1).limit(20):
            L.append({"fil": c["id"], "nom": f"Salon {c['name']}", "salon": True})
        lus = {x["fil"]: x["at"] async for x in db.salle_lus.find({"pid": "salon:" + moi}, {"_id": 0})}
        for x in L:
            d = await db.chat_messages.find_one({"channel_id": x["fil"]}, {"_id": 0}, sort=[("created_at", -1)])
            x["dernier"] = {"texte": (d.get("text") or ("Un sondage" if d.get("poll") else "Une image"))[:80], "nom": d.get("author_name") or "", "cree": d["created_at"], "moi": d["author_id"] == moi} if d else None
            # la première fois, on ne compte pas tout le passé : seulement ce qui s'écrit depuis son arrivée
            x["neufs"] = min(99, await db.chat_messages.count_documents({"channel_id": x["fil"], "author_id": {"$ne": moi}, "created_at": {"$gt": lus.get(x["fil"]) or u.get("created_at") or _iso()}}))
        if not artiste:
            vus = set()
            async for d in db.chat_dms.find({"$or": [{"from_id": moi}, {"to_id": moi}]}, {"_id": 0}).sort("created_at", -1).limit(2000):
                p = d["to_id"] if d["from_id"] == moi else d["from_id"]
                if p in vus or len(vus) >= 40:
                    continue
                vus.add(p); a = await db.users.find_one({"id": p}, {"_id": 0})
                if not a or await hote(a):  # avec l'artiste : c'est dans sa discussion
                    continue
                q = await qui(a)
                L.append({"fil": "mp:" + p, "nom": q["name"], "photo": q["avatar"], "lecture": True, "neufs": 0, "dernier": {"texte": (d.get("text") or "Une image")[:80], "nom": d.get("from_name") or "", "cree": d["created_at"], "moi": d["from_id"] == moi}})
        return {"moi": moi, "nom": (await qui(u))["name"], "fils": L, "presents": []}

    @r.get("/messages")
    async def messages(fil: str = "general", avant: str = "", u=Depends(membre)):
        moi = u["id"]; av = {"created_at": {"$lt": avant}} if avant else {}
        if fil.startswith("mp:"):
            D = [x async for x in db.chat_dms.find({**await ancien(u, fil[3:]), **av}, {"_id": 0}).sort("created_at", -1).limit(60)]
            return {"moi": moi, "plus": len(D) == 60, "vu": "", "lecture": True, "messages": [{"id": d["id"], "pid": d["from_id"], "nom": d.get("from_name") or "", "texte": d.get("text") or "",
                    "image": f"/api/assets/{d['image_id']}" if d.get("image_id") else "", "cree": d["created_at"]} for d in D[::-1]]}
        await salon_ok(fil); artiste = await hote(u)
        L = [x async for x in db.chat_messages.find({"channel_id": fil, **av}, {"_id": 0}).sort("created_at", -1).limit(60)]
        if not avant:
            await db.salle_lus.update_one({"pid": "salon:" + moi, "fil": fil}, {"$set": {"pid": "salon:" + moi, "fil": fil, "at": _iso()}}, upsert=True)
        muets = {x["id"] async for x in db.users.find({"id": {"$in": list({m["author_id"] for m in L})}}, {"_id": 0, "id": 1, "chat_muted": 1, "muet_dans": 1}) if muet(x)} if artiste else set()
        return {"moi": moi, "plus": len(L) == 60, "vu": "", "artiste": artiste, "sourdine": muet(u), "messages": [vu(m, artiste, muets) for m in L[::-1]]}

    @r.post("/messages")
    async def ecrire(body: MsgIn, u=Depends(membre)):
        await salon_ok(body.fil); debit("salon:" + STATION.get() + u["id"], 12, 20)
        if muet(u):
            raise HTTPException(403, "L'artiste t'a mis en sourdine : tu peux lire, pas écrire")
        t = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", body.texte).strip(); im = ""
        if not t and not body.image:
            raise HTTPException(422, "Le message est vide")
        if body.image:
            data = nx["image"](body.image, 1280); im = str(uuid.uuid4())
            await db.media_assets.insert_one({"id": im, "creation_id": "chat", "kind": "chat", "name": "image", "content_type": "image/jpeg", "data": data.split(",", 1)[1], "created_at": _iso()})
        q = await qui(u)
        m: Dict[str, Any] = {"id": str(uuid.uuid4()), "author_id": u["id"], "author_name": q["name"], "author_avatar": q["avatar"], "text": t, "image_id": im, "channel_id": body.fil, "reactions": {}, "created_at": _iso()}
        await db.chat_messages.insert_one(dict(m))
        await db.salle_lus.update_one({"pid": "salon:" + u["id"], "fil": body.fil}, {"$set": {"pid": "salon:" + u["id"], "fil": body.fil, "at": _iso()}}, upsert=True)
        # le téléphone : les membres quand c'est l'artiste qui parle ; l'artiste quand c'est un membre. Jamais tout le monde à chaque message.
        if await hote(u):
            bg(pousser(dict(m)))
        else:
            nx["avise_hote"](f"{q['name']} a écrit au Salon", t or "Une image", "/salon", "salon")
        return vu(m, await hote(u))

    async def le_message(mid):
        m = await db.chat_messages.find_one({"id": mid}, {"_id": 0})
        if not m:
            raise HTTPException(404, "Ce message n'est plus là")
        return m

    @r.post("/messages/{mid}/reagir")
    async def reagir(mid: str, body: ReagirIn, u=Depends(membre)):
        m = await le_message(mid); debit("reagi:" + STATION.get() + u["id"], 30, 20)
        R = reagir_a(m.get("reactions"), body.emoji, u["id"])
        await db.chat_messages.update_one({"id": mid}, {"$set": {"reactions": R}})
        return {"reactions": R}

    @r.post("/messages/{mid}/voter")
    async def voter(mid: str, body: VoteIn, u=Depends(membre)):
        m = await le_message(mid); P = m.get("poll") or {}; O = P.get("options") or []
        if body.option >= len(O):
            raise HTTPException(404, "Ce choix n'existe pas")
        deja = u["id"] in (O[body.option].get("votes") or [])
        for i, o in enumerate(O):
            if i == body.option or not P.get("multi"):
                o["votes"] = [x for x in (o.get("votes") or []) if x != u["id"]]
        if not deja:
            O[body.option]["votes"].append(u["id"])
        await db.chat_messages.update_one({"id": mid}, {"$set": {"poll": P}})
        return {"sondage": P}

    @r.delete("/messages/{mid}")
    async def effacer(mid: str, u=Depends(membre)):
        m = await le_message(mid)
        if m["author_id"] != u["id"] and not await hote(u):
            raise HTTPException(403, "Ce message n'est pas à toi")
        await db.chat_messages.delete_one({"id": mid})
        if m.get("image_id"):
            await db.media_assets.delete_one({"id": m["image_id"], "kind": "chat"})
        return {"ok": True}

    @r.put("/sourdine/{uid}")
    async def sourdine(uid: str, body: SourdineIn, u=Depends(membre)):
        if not await hote(u):
            raise HTTPException(403, "Seul l'artiste peut le faire")
        if uid == u["id"]:
            raise HTTPException(400, "C'est toi")
        st = STATION.get()
        geste = {("$addToSet" if body.oui else "$pull"): {"muet_dans": st}}
        if st == DEFAULT_STATION and not body.oui:
            geste["$unset"] = {"chat_muted": ""}
        if not (await db.users.update_one({"id": uid}, geste)).matched_count:
            raise HTTPException(404, "Ce compte n'existe plus")
        return {"muet": body.oui}

    return r


__all__ = ["build_salon", "REACTIONS"]
