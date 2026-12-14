# Le registre des licences (tour de contrôle, réservé à l'admin).
# But : pouvoir prouver, des années plus tard, ce que disait la licence d'un asset le jour où on l'a obtenu
# (si un auteur change ses termes du jour au lendemain, c'est la version d'origine qui compte).
#  - chaque fiche garde : l'asset, l'auteur, le lien, la licence, le texte copié des termes, ce qui est permis, la date d'obtention,
#    où il sert dans la Station, l'adresse d'archive (Wayback Machine) ;
#  - les preuves jointes (captures, reçu, fichier de licence, PDF) sont gardées avec leur empreinte SHA-256 et leur date d'ajout :
#    une preuve ne se modifie jamais, elle s'ajoute ;
#  - chaque modification d'une fiche laisse une trace (champ, ancienne valeur, date) : on voit ce qui a été noté et quand ;
#  - rien ne s'efface vraiment : « retirer » une fiche la range, les preuves restent (et la suppression totale de la Station les garde).
import base64
import hashlib
import re
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field

MAX_PREUVE = 6 * 1024 * 1024
TYPES = {b"\x89PNG\r\n\x1a\n": "image/png", b"\xff\xd8\xff": "image/jpeg", b"%PDF-": "application/pdf", b"RIFF": "image/webp"}
CHAMPS = ("asset", "auteur", "lien", "plateforme", "licence", "termes", "commercial", "modification", "attribution",
          "obtenu_le", "cout", "ou", "notes", "archive_url")


def _now():
    return datetime.now(timezone.utc).isoformat()


def _url(v: str) -> str:
    v = (v or "").strip()
    if v and not re.match(r"^https://[^\s<>\"']{3,900}$", v):
        raise HTTPException(400, "Le lien doit commencer par https://")
    return v


class LicenceIn(BaseModel):
    asset: str = Field(min_length=1, max_length=200)
    auteur: str = Field("", max_length=200)
    lien: str = Field("", max_length=900)
    plateforme: str = Field("", max_length=80)
    licence: str = Field("", max_length=200)
    termes: str = Field("", max_length=40000)          # le texte de la licence, copié tel quel le jour de l'obtention
    commercial: Optional[bool] = None                   # usage commercial permis ?
    modification: Optional[bool] = None                 # modification permise ?
    attribution: str = Field("", max_length=600)        # le crédit à afficher, s'il est demandé
    obtenu_le: str = Field("", max_length=30)
    cout: str = Field("", max_length=60)
    ou: str = Field("", max_length=600)                 # où il sert dans la Station
    notes: str = Field("", max_length=4000)
    archive_url: str = Field("", max_length=900)


class PreuveIn(BaseModel):
    nom: str = Field(min_length=1, max_length=160)
    sorte: str = Field("capture", pattern="^(capture|recu|fichier|courriel|autre)$")
    data: str = Field(min_length=10, max_length=9 * 1024 * 1024)  # base64


def build_licences_router(db, require_admin):
    r = APIRouter()

    async def preuves_de(lid):
        return await db.licences_preuves.find({"licence_id": lid}, {"_id": 0, "data": 0}).sort("ajoute_le", 1).to_list(200)

    @r.get("/admin/licences")
    async def lister(_a=Depends(require_admin)):
        docs = await db.licences.find({"retire": {"$ne": True}}, {"_id": 0}).sort("asset", 1).to_list(2000)
        for d in docs:
            d["preuves"] = await preuves_de(d["id"])
        return docs

    @r.post("/admin/licences")
    async def creer(body: LicenceIn, _a=Depends(require_admin)):
        d = body.model_dump()
        d["lien"] = _url(d["lien"]); d["archive_url"] = _url(d["archive_url"])
        d.update(id=str(uuid.uuid4()), cree_le=_now(), modifie_le=_now(), historique=[])
        await db.licences.insert_one(dict(d))
        d.pop("_id", None); d["preuves"] = []
        return d

    @r.put("/admin/licences/{lid}")
    async def modifier(lid: str, body: LicenceIn, _a=Depends(require_admin)):
        old = await db.licences.find_one({"id": lid}, {"_id": 0})
        if not old:
            raise HTTPException(404, "Fiche introuvable")
        new = body.model_dump(); new["lien"] = _url(new["lien"]); new["archive_url"] = _url(new["archive_url"])
        # la trace : chaque champ changé garde son ancienne valeur et la date
        trace = [{"le": _now(), "champ": k, "avant": old.get(k)} for k in CHAMPS if old.get(k) != new.get(k)]
        hist = (old.get("historique") or []) + trace
        await db.licences.update_one({"id": lid}, {"$set": {**new, "modifie_le": _now(), "historique": hist[-500:]}})
        d = await db.licences.find_one({"id": lid}, {"_id": 0}); d["preuves"] = await preuves_de(lid)
        return d

    @r.delete("/admin/licences/{lid}")
    async def retirer(lid: str, _a=Depends(require_admin)):
        # on range la fiche, on ne détruit rien : les preuves restent
        res = await db.licences.update_one({"id": lid}, {"$set": {"retire": True, "retire_le": _now()}})
        if not res.matched_count:
            raise HTTPException(404, "Fiche introuvable")
        return {"ok": True}

    @r.post("/admin/licences/{lid}/preuves")
    async def ajouter_preuve(lid: str, body: PreuveIn, _a=Depends(require_admin)):
        if not await db.licences.find_one({"id": lid}, {"_id": 1}):
            raise HTTPException(404, "Fiche introuvable")
        raw = body.data.split(",", 1)[1] if body.data.startswith("data:") else body.data
        try:
            blob = base64.b64decode(raw, validate=True)
        except Exception:
            raise HTTPException(400, "Fichier illisible")
        if len(blob) > MAX_PREUVE:
            raise HTTPException(413, "6 Mo au plus par preuve")
        mime = next((m for sig, m in TYPES.items() if blob.startswith(sig)), None)
        if mime == "image/webp" and blob[8:12] != b"WEBP":
            mime = None
        if not mime:
            raise HTTPException(415, "Image (PNG, JPEG, WebP) ou PDF seulement")
        p = {"id": str(uuid.uuid4()), "licence_id": lid, "nom": re.sub(r"[^\w .()\-]", "_", body.nom)[:160], "sorte": body.sorte,
             "type": mime, "taille": len(blob), "sha256": hashlib.sha256(blob).hexdigest(), "ajoute_le": _now(),
             "data": base64.b64encode(blob).decode()}
        await db.licences_preuves.insert_one(dict(p))
        p.pop("data"); p.pop("_id", None)
        return p

    @r.get("/admin/licences/preuves/{pid}")
    async def lire_preuve(pid: str, _a=Depends(require_admin)):
        p = await db.licences_preuves.find_one({"id": pid}, {"_id": 0})
        if not p:
            raise HTTPException(404, "Preuve introuvable")
        return Response(content=base64.b64decode(p["data"]), media_type=p["type"],
                        headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
                                 "Content-Disposition": f'inline; filename="{p["nom"]}"'})

    @r.get("/admin/licences/export")
    async def exporter(_a=Depends(require_admin)):
        # tout le registre, fiches retirées comprises, avec l'empreinte de chaque preuve (pas les fichiers eux-mêmes)
        docs = await db.licences.find({}, {"_id": 0}).to_list(5000)
        for d in docs:
            d["preuves"] = await preuves_de(d["id"])
        return {"exporte_le": _now(), "fiches": docs}

    return r
