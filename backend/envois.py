"""Les livraisons : confier un son, un texte ou des images à quelqu'un, dans la discussion (24 décembre 2026).

Ce qui part est une copie : l'original ne bouge pas, et la personne n'a besoin d'aucun autre droit que sa discussion.
Elle la regarde, et pose des retours à l'endroit précis (une seconde, un passage, un point de l'image).
Seuls les deux côtés de la discussion (ou ceux de « Tous ensemble ») y ont accès, et tout se revérifie à chaque appel.
"""
import asyncio
import base64
import json
import re
import uuid
from datetime import datetime, timezone
from html import unescape
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel, Field

from maquettes import SIGNES, SONS
from salle import couper, debit, propre, salle_ici
from tenancy import DEFAULT_STATION, STATION

SON_MAX, IMG_MAX, N_IMG = 60 * 1024 * 1024, 15 * 1024 * 1024, 40
TOTAL_DEMANDE = 80 * 1024 * 1024  # quelqu'un qui demande un travail, sans invitation
TOTAL = 600 * 1024 * 1024  # ce qu'un invité peut confier, en tout, à une même Station


def _iso():
    return datetime.now(timezone.utc).isoformat()


def _t(v, n):
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(v or "")).strip()[:n]


class RetourIn(BaseModel):
    texte: str = Field(min_length=1, max_length=1500)
    t: Optional[float] = Field(None, ge=0, le=36000)     # un son : la seconde
    bloc: Optional[int] = Field(None, ge=0, le=5000)     # un texte : le paragraphe
    img: Optional[int] = Field(None, ge=0, le=N_IMG)     # une image : laquelle, et où
    x: Optional[float] = Field(None, ge=0, le=1)
    y: Optional[float] = Field(None, ge=0, le=1)


class FaitIn(BaseModel):
    fait: bool


def build_envois(db, nx, put, get, app_name):
    r = APIRouter(prefix="/salle/envois")
    voyageur, visee, _Chez, moi, fil_ok = nx["voyageur"], nx["visee"], nx["chez"], nx["moi"], nx["fil_ok"]

    def resume(e, m):
        return {k: e.get(k) for k in ("id", "fil", "type", "titre", "nom", "cree", "n", "duree", "pics", "extrait", "vu")} | {"moi": e["pid"] == m["pid"]}

    async def un(m, eid):
        e = await db.salle_envois.find_one({"id": eid}, {"_id": 0})
        if not e:
            raise HTTPException(404, "Cette livraison n'est plus là")
        await fil_ok(m, e["fil"])
        if e["fil"] == "tous" and m["visa"] and e["cree"] < (m["visa"].get("debut") or ""):
            raise HTTPException(404, "Cette livraison n'est plus là")
        return e

    def pour(e):
        return None if e["fil"] == "tous" else ["hote", e["fil"]]

    @r.get("")
    async def liste(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False)
            seul = m["visa"] and m["visa"]["niveau"] == "discussion"
            q = {} if m["role"] == "hote" else {"fil": m["pid"]} if seul else {"$or": [{"fil": m["pid"]}, {"fil": "tous", "cree": {"$gte": m["visa"].get("debut") or ""}}]}
            L = [resume(e, m) async for e in db.salle_envois.find(q, {"_id": 0}).sort("cree", -1).limit(120)]
            for x in L:
                x["retours"] = await db.salle_envois_retours.count_documents({"eid": x["id"]})
                x["neufs"] = await db.salle_envois_retours.count_documents({"eid": x["id"], "pid": {"$ne": m["pid"]}, "lu": {"$ne": m["pid"]}})
            return L

    @r.post("")
    async def livrer(fil: str = Form(""), type: str = Form(...), titre: str = Form(""), mot: str = Form(""), html: str = Form(""), duree: float = Form(0), pics: str = Form("[]"),
                     files: List[UploadFile] = File(default=[]), station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); fil = fil or m["pid"]; await fil_ok(m, fil); debit("envoi:" + STATION.get() + m["pid"], 12, 600)
            e = {"id": uuid.uuid4().hex[:20], "fil": fil, "pid": m["pid"], "nom": m["nom"], "type": type, "titre": _t(titre, 160) or "Sans titre", "cree": _iso(), "vu": "", "fichiers": [], "n": 0, "poids": 0}
            if m["role"] != "hote":
                deja = sum([x.get("poids", 0) async for x in db.salle_envois.find({"pid": m["pid"]}, {"_id": 0, "poids": 1})])
                if deja > (TOTAL_DEMANDE if m["visa"]["niveau"] == "discussion" else TOTAL):
                    raise HTTPException(413, "Tu as déjà beaucoup livré ici : reprends une ancienne livraison pour faire de la place")
            octets = []
            if type == "texte":
                B = [b for b in (propre(x) for x in couper(html[:600_000])[:3000]) if re.sub(r"<[^>]+>|&nbsp;|\s", "", b)]
                if not B:
                    raise HTTPException(422, "Ce texte est vide")
                e |= {"blocs": B, "n": len(B), "extrait": re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", " ".join(B[:6])))).strip()[:320], "poids": sum(map(len, B))}
            elif type == "son":
                if len(files) != 1:
                    raise HTTPException(422, "Un seul son par livraison")
                ct = (files[0].content_type or "").split(";")[0].lower(); data = await files[0].read(SON_MAX + 1)
                if len(data) > SON_MAX:
                    raise HTTPException(413, "Ce son est trop lourd (60 Mo au plus) : essaie en MP3")
                if ct not in SONS or not (data.startswith(SIGNES) or data[4:8] == b"ftyp"):
                    raise HTTPException(415, "Ce fichier n'est pas un son : MP3, WAV, M4A, FLAC ou OGG")
                try:
                    P = [max(0, min(100, int(x))) for x in json.loads(pics)][:400]
                except Exception:
                    P = []
                octets = [(data, ct, SONS[ct])]; e |= {"duree": max(0, min(36000, duree)), "pics": P, "n": 1}
            elif type == "images":
                if not 1 <= len(files) <= N_IMG:
                    raise HTTPException(422, f"Entre une et {N_IMG} images par livraison")
                for f in files:
                    data = await f.read(IMG_MAX + 1); ct = (f.content_type or "").split(";")[0].lower()
                    if len(data) > IMG_MAX:
                        raise HTTPException(413, "Une image est trop lourde (15 Mo au plus)")
                    if ct not in ("image/jpeg", "image/png", "image/webp"):
                        raise HTTPException(415, "Image refusée : JPEG, PNG ou WebP seulement")
                    octets.append((await asyncio.to_thread(nx["image"], f"data:{ct};base64,{base64.b64encode(data).decode()}", 2400, brut=True), "image/jpeg", "jpg"))
                e["n"] = len(octets)
            else:
                raise HTTPException(422, "On envoie une image, un son ou un texte")
            for i, (data, ct, ext) in enumerate(octets):
                chemin = f"{app_name}/livraisons/{e['id']}/{i}-{uuid.uuid4().hex}.{ext}"; res = await put(chemin, data, ct)
                e["fichiers"].append({"chemin": (res or {}).get("path") or (chemin if STATION.get() == DEFAULT_STATION else f"stations/{STATION.get()}/{chemin}"), "ct": ct}); e["poids"] += len(data)
            await db.salle_envois.insert_one(dict(e))
            x = {"id": uuid.uuid4().hex, "fil": fil, "pid": m["pid"], "nom": m["nom"], "texte": _t(mot, 600), "image": "", "envoi": {k: e.get(k) for k in ("id", "type", "titre", "n", "duree", "pics", "extrait")}, "cree": _iso()}
            await db.salle_messages.insert_one(dict(x))
            await db.salle_lus.update_one({"pid": m["pid"], "fil": fil}, {"$set": {"pid": m["pid"], "fil": fil, "at": _iso()}}, upsert=True)
            if m["visa"]:
                await nx["journal"](m["visa"], f"t'a envoyé « {e['titre'][:90]} »")
            salle_ici().dire("msg", {**x, "a_image": False}, m["pid"], "", pour(e))
            if m["role"] == "hote" and fil != "tous" and nx.get("reponse"):
                await nx["reponse"](fil, "t'a envoyé son travail")
            nx["echange"](m, fil, f"t'a envoyé « {e['titre'][:80]} »", _t(mot, 600))
            return x

    @r.get("/{eid}")
    async def lire(eid: str, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); e = await un(m, eid)
            if e["pid"] != m["pid"] and not e.get("vu"):
                e["vu"] = _iso(); await db.salle_envois.update_one({"id": eid}, {"$set": {"vu": e["vu"]}})
                if m["visa"]:
                    await nx["journal"](m["visa"], f"a ouvert « {e['titre'][:90]} »", nx["pause"])
                salle_ici().dire("envoi", {"id": eid, "nom": m["nom"], "titre": e["titre"], "vu": True}, m["pid"], "", pour(e))
            await db.salle_envois_retours.update_many({"eid": eid}, {"$addToSet": {"lu": m["pid"]}})
            R = [x async for x in db.salle_envois_retours.find({"eid": eid}, {"_id": 0, "lu": 0}).sort("cree", 1).limit(1000)]
            return resume(e, m) | {"blocs": e.get("blocs") or [], "retours": R, "pid": m["pid"]}

    @r.get("/{eid}/f/{i}")
    async def fichier(eid: str, i: int, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); e = await un(m, eid)
            if not 0 <= i < len(e["fichiers"]):
                raise HTTPException(404, "Fichier introuvable")
            f = e["fichiers"][i]; data, _ct = await get(f["chemin"])
            return Response(content=data, media_type=f["ct"], headers={"Cache-Control": "private, max-age=3600", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff"})

    @r.post("/{eid}/retours")
    async def retour(eid: str, body: RetourIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); e = await un(m, eid); debit("retour:" + STATION.get() + m["pid"], 40, 60)
            if await db.salle_envois_retours.count_documents({"eid": eid, "pid": m["pid"]}) >= 400:
                raise HTTPException(409, "Tu as déjà laissé beaucoup de retours ici")
            x = {"id": uuid.uuid4().hex[:12], "eid": eid, "pid": m["pid"], "nom": m["nom"], "texte": _t(body.texte, 1500), "cree": _iso(), "fait": False, "lu": [m["pid"]]}
            if not x["texte"]:
                raise HTTPException(422, "Le retour est vide")
            if e["type"] == "son":
                x["t"] = round(body.t or 0, 1)
            elif e["type"] == "texte":
                if body.bloc is not None and body.bloc >= e["n"]:
                    raise HTTPException(422, "Ce passage n'existe pas")
                x["bloc"] = body.bloc
            elif body.img is not None:
                if body.img >= e["n"]:
                    raise HTTPException(422, "Cette image n'existe pas")
                x |= {"img": body.img, "x": round(body.x or 0, 4), "y": round(body.y or 0, 4)}
            await db.salle_envois_retours.insert_one(dict(x))
            if m["visa"] and e["pid"] != m["pid"]:
                await nx["journal"](m["visa"], f"a laissé un retour sur « {e['titre'][:80]} »", nx["pause"])
            salle_ici().dire("envoi", {"id": eid, "nom": m["nom"], "titre": e["titre"], "retour": x["texte"][:120]}, m["pid"], "", pour(e))
            if e["pid"] != m["pid"]:
                nx["echange"](m, e["fil"], f"a laissé un retour sur « {e['titre'][:70]} »", x["texte"])
            return {k: v for k, v in x.items() if k != "lu"}

    @r.put("/{eid}/retours/{rid}")
    async def fait(eid: str, rid: str, body: FaitIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); e = await un(m, eid)
            if e["pid"] != m["pid"]:
                raise HTTPException(403, "C'est à celui qui a livré de dire que c'est fait")
            await db.salle_envois_retours.update_one({"id": rid, "eid": eid}, {"$set": {"fait": body.fait}}); return {"ok": True}

    @r.delete("/{eid}/retours/{rid}")
    async def effacer(eid: str, rid: str, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); e = await un(m, eid)
            await db.salle_envois_retours.delete_one({"id": rid, "eid": eid, **({} if e["pid"] == m["pid"] else {"pid": m["pid"]})}); return {"ok": True}

    @r.delete("/{eid}")
    async def reprendre(eid: str, station: str = "", u=Depends(voyageur)):
        """Celui qui a livré reprend sa livraison : elle disparaît des deux côtés, ses retours aussi."""
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); e = await un(m, eid)
            if e["pid"] != m["pid"]:
                raise HTTPException(403, "Seul celui qui l'a livrée peut la reprendre")
            await db.salle_envois.delete_one({"id": eid}); await db.salle_envois_retours.delete_many({"eid": eid})
            await db.salle_messages.update_one({"envoi.id": eid}, {"$set": {"envoi": None, "texte": "Une livraison a été reprise"}}); return {"ok": True}

    return r
