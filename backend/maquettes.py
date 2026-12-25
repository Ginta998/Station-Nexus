"""Les maquettes : l'artefact des musiciens (24 décembre 2026).

Un morceau en travail : ses versions (chacune un fichier son privé), sa forme d'onde, et les retours posés à la seconde près.
Le son n'est jamais public : il sort par ces routes seulement, à l'hôte ou à quelqu'un dont le visa va jusqu'aux coulisses
(ou dont le visa ouvre cette seule maquette). La forme d'onde est calculée dans le navigateur et envoyée avec le fichier.
"""
import json
import re
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel, Field

from tenancy import DEFAULT_STATION, STATION

MAX = 60 * 1024 * 1024
SONS = {"audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/flac": "flac", "audio/x-flac": "flac", "audio/webm": "webm"}
SIGNES = (b"ID3", b"RIFF", b"OggS", b"fLaC", b"\x1aE\xdf\xa3", b"\xff\xfb", b"\xff\xf3", b"\xff\xf2", b"\xff\xf1", b"\xff\xf9")


def _iso():
    return datetime.now(timezone.utc).isoformat()


def _t(v, n):
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(v or "")).strip()[:n]


class MaqIn(BaseModel):
    titre: str = Field("", max_length=160)
    paroles: str = Field("", max_length=20000)
    tempo: str = Field("", max_length=20)
    ton: str = Field("", max_length=20)


class RetourIn(BaseModel):
    v: str = Field(max_length=40)
    t: float = Field(0, ge=0, le=36000)
    texte: str = Field(min_length=1, max_length=1000)


def build_maquettes(db, require_admin, nx, put, get, app_name):
    r = APIRouter(); voyageur, visee, _Chez, hote, exiger = nx["voyageur"], nx["visee"], nx["chez"], nx["hote"], nx["exiger"]

    def vue(m):
        return {**{k: m.get(k) for k in ("id", "titre", "paroles", "tempo", "ton", "cree", "maj")}, "versions": [{k: x.get(k) for k in ("id", "nom", "duree", "pics", "cree", "taille")} for x in m.get("versions", [])]}

    async def une(mid):
        m = await db.maquettes.find_one({"id": mid}, {"_id": 0})
        if not m:
            raise HTTPException(404, "Maquette introuvable")
        return m

    async def droit(u, mid=None, niveau="regard"):
        """L'hôte, ou un visa : aux coulisses pour toutes, ou la seule maquette qu'il ouvre."""
        if await hote(u):
            return {"pid": "hote", "nom": (u.get("name") or "L'artiste")[:60], "visa": None}
        v = await exiger(u, niveau); nx["exiger_entree"](v); o = v.get("oeuvre")
        if o:
            if not str(o["id"]).startswith("mq:") or (mid and o["id"] != "mq:" + mid):
                raise HTTPException(403, "Ton visa ne va pas jusque-là")
        elif nx["rang"](v["niveau"]) < 2 or "maquettes" in (await nx["masques"]())["sections"]:
            raise HTTPException(403, "Ton visa ne va pas jusque-là")
        return {"pid": v["id"], "nom": v.get("user_name") or "Invité", "visa": v}

    @r.get("/maquettes")
    async def liste(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            d = await droit(u); q = {"id": d["visa"]["oeuvre"]["id"][3:]} if d["visa"] and d["visa"].get("oeuvre") else {}
            L = [vue(m) async for m in db.maquettes.find(q, {"_id": 0}).sort("maj", -1).limit(300)]
            for m in L:
                m["retours"] = await db.maquettes_retours.count_documents({"mid": m["id"], "fait": {"$ne": True}})
            return L

    @r.post("/maquettes")
    async def creer(body: MaqIn, _a=Depends(require_admin)):
        m = {"id": uuid.uuid4().hex[:16], "titre": _t(body.titre, 160) or "Sans titre", "paroles": body.paroles, "tempo": _t(body.tempo, 20), "ton": _t(body.ton, 20), "versions": [], "cree": _iso(), "maj": _iso()}
        await db.maquettes.insert_one(dict(m)); return vue(m)

    @r.get("/maquettes/{mid}")
    async def lire(mid: str, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            await droit(u, mid); m = vue(await une(mid))
            return m | {"retours": [x async for x in db.maquettes_retours.find({"mid": mid}, {"_id": 0}).sort("t", 1).limit(1000)]}

    @r.put("/maquettes/{mid}")
    async def regler(mid: str, body: MaqIn, _a=Depends(require_admin)):
        await une(mid); await db.maquettes.update_one({"id": mid}, {"$set": {"titre": _t(body.titre, 160) or "Sans titre", "paroles": body.paroles, "tempo": _t(body.tempo, 20), "ton": _t(body.ton, 20), "maj": _iso()}})
        return vue(await une(mid))

    @r.delete("/maquettes/{mid}")
    async def retirer(mid: str, _a=Depends(require_admin)):
        await db.maquettes.delete_one({"id": mid}); await db.maquettes_retours.delete_many({"mid": mid}); return {"ok": True}

    @r.post("/maquettes/{mid}/versions")
    async def version(mid: str, file: UploadFile = File(...), nom: str = Form(""), duree: float = Form(0), pics: str = Form("[]"), _a=Depends(require_admin)):
        m = await une(mid); ct = (file.content_type or "").split(";")[0].lower()
        if ct not in SONS:
            raise HTTPException(415, "Ce fichier n'est pas un son : MP3, WAV, M4A, FLAC ou OGG")
        data = await file.read(MAX + 1)
        if len(data) > MAX:
            raise HTTPException(413, "Ce son est trop lourd (60 Mo au plus) : essaie en MP3")
        if not (data.startswith(SIGNES) or data[4:8] == b"ftyp"):
            raise HTTPException(415, "Ce fichier ne ressemble pas à un son")
        if len(m.get("versions", [])) >= 60:
            raise HTTPException(409, "Soixante versions, déjà : retires-en une")
        try:
            P = [max(0, min(100, int(x))) for x in json.loads(pics)][:400]
        except Exception:
            P = []
        i = uuid.uuid4().hex; chemin = f"{app_name}/maquettes/{mid}/{i}.{SONS[ct]}"; res = await put(chemin, data, ct)
        x = {"id": i, "nom": _t(nom, 80) or f"Version {len(m.get('versions', [])) + 1}", "duree": max(0, min(36000, duree)), "pics": P, "chemin": (res or {}).get("path") or (chemin if STATION.get() == DEFAULT_STATION else f"stations/{STATION.get()}/{chemin}"), "ct": ct, "taille": len(data), "cree": _iso()}
        await db.maquettes.update_one({"id": mid}, {"$push": {"versions": x}, "$set": {"maj": _iso()}}); return vue(await une(mid))

    @r.delete("/maquettes/{mid}/versions/{vid}")
    async def retirer_version(mid: str, vid: str, _a=Depends(require_admin)):
        await db.maquettes.update_one({"id": mid}, {"$pull": {"versions": {"id": vid}}}); await db.maquettes_retours.delete_many({"mid": mid, "v": vid}); return vue(await une(mid))

    @r.get("/maquettes/{mid}/son/{vid}")
    async def son(mid: str, vid: str, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            d = await droit(u, mid); m = await une(mid); x = next((x for x in m["versions"] if x["id"] == vid), None)
            if not x:
                raise HTTPException(404, "Version introuvable")
            data, _ct = await get(x["chemin"])
            if d["visa"]:
                await nx["journal"](d["visa"], f"a écouté « {m['titre'][:90]} »", nx["pause"])
            return Response(content=data, media_type=x["ct"], headers={"Cache-Control": "private, max-age=3600", "Content-Disposition": "inline"})

    @r.post("/maquettes/{mid}/retours")
    async def retour(mid: str, body: RetourIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            d = await droit(u, mid, "notes"); m = await une(mid)
            if not any(x["id"] == body.v for x in m["versions"]):
                raise HTTPException(404, "Version introuvable")
            if await db.maquettes_retours.count_documents({"mid": mid, "pid": d["pid"]}) >= 300:
                raise HTTPException(409, "Tu as déjà laissé beaucoup de retours ici")
            x = {"id": uuid.uuid4().hex[:12], "mid": mid, "v": body.v, "t": round(body.t, 1), "texte": _t(body.texte, 1000), "nom": d["nom"], "pid": d["pid"], "cree": _iso(), "fait": False}
            if not x["texte"]:
                raise HTTPException(422, "Le retour est vide")
            await db.maquettes_retours.insert_one(dict(x))
            if d["visa"]:
                await nx["journal"](d["visa"], f"a laissé un retour sur « {m['titre'][:80]} »", nx["pause"])
            return x

    @r.put("/maquettes/{mid}/retours/{rid}")
    async def fait(mid: str, rid: str, body: dict, _a=Depends(require_admin)):
        await db.maquettes_retours.update_one({"mid": mid, "id": rid}, {"$set": {"fait": bool(body.get("fait"))}}); return {"ok": True}

    @r.delete("/maquettes/{mid}/retours/{rid}")
    async def effacer(mid: str, rid: str, _a=Depends(require_admin)):
        await db.maquettes_retours.delete_one({"mid": mid, "id": rid}); return {"ok": True}

    return r
