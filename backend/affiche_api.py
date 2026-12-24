"""L'affiche composée d'une œuvre (24 décembre 2026).

À la publication, l'artiste met une image ou compose une affiche. Une composition donne : l'image verticale (elle devient le
`poster` de l'œuvre, partout où il servait déjà), l'image 16/9 de la une, deux fonds sans texte pour sa page, puis de petites vidéos
fabriquées sur son appareil et envoyées ensuite (`GENRES`, par la route des vidéos). Rien n'attend la vidéo : l'image fixe est là tout de suite.

- `creations.affiche` : ce que les visiteurs ont besoin de savoir, et rien d'autre { v, titre, fond (sa couleur), une, fond_im, film, film_une, film_fond, film_fond_v }.
- `affiches` : une fiche par œuvre, les réglages et les images d'origine, pour la retoucher. L'artiste seul les relit.
"""
import base64
import json
import re
from datetime import datetime, timezone
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field

IMAGE = re.compile(r"^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$")
MAX_IMAGE = 4 * 1024 * 1024      # une image fixe, en base64
MAX_SOURCES = 8 * 1024 * 1024    # toutes les images d'origine ensemble (un document Mongo tient 16 Mo)
MAX_REGLAGES = 6000
FIXES = ("une", "fond", "fond_v")               # la une ; puis le même univers sans texte, derrière la page (couché, debout)
GENRES = {"affiche": "film", "une": "film_une", "fond": "film_fond", "fond_v": "film_fond_v"}   # la vidéo envoyée -> son drapeau
MAX_FILM = 24 * 1024 * 1024
FILMS = {"video/mp4": "mp4", "video/webm": "webm"}


class AfficheInput(BaseModel):
    poster: str
    une: str
    fond: str = ""
    fond_v: str = ""
    reglages: Dict[str, Any] = Field(default_factory=dict)
    sources: List[str] = Field(default_factory=list)


def _image(d: str, quoi: str) -> str:
    if len(d or "") > MAX_IMAGE:
        raise HTTPException(413, f"{quoi} est trop lourde")
    if not IMAGE.match(d or ""):
        raise HTTPException(400, f"{quoi} n'est pas une image lisible")
    return d


def build_affiche_router(db, require_admin, snapshot):
    r = APIRouter()
    now = lambda: datetime.now(timezone.utc).isoformat()  # noqa: E731

    @r.get("/creations/{cid}/affiche")
    async def lire(cid: str, _admin=Depends(require_admin)):
        d = await db.affiches.find_one({"creation_id": cid}, {"_id": 0, **{k: 0 for k in FIXES}})
        return d or {"creation_id": cid, "reglages": None, "sources": []}

    @r.put("/creations/{cid}/affiche")
    async def garder(cid: str, p: AfficheInput, _admin=Depends(require_admin)):
        old = await db.creations.find_one({"id": cid}, {"_id": 0})
        if not old:
            raise HTTPException(404, "Création introuvable")
        poster, une = _image(p.poster, "L'affiche"), _image(p.une, "L'image de la une")
        fonds = {k: _image(getattr(p, k), "Le fond") if getattr(p, k) else "" for k in ("fond", "fond_v")}
        if len(p.sources) > 8 or sum(len(s or "") for s in p.sources) > MAX_SOURCES:
            raise HTTPException(413, "Trop d'images pour une seule affiche")
        for s in p.sources:
            _image(s, "Une image d'origine")
        if len(json.dumps(p.reglages)) > MAX_REGLAGES:
            raise HTTPException(413, "Réglages trop longs")
        v = now()
        fond = str(p.reglages.get("fond") or "")
        a = {"v": v, "titre": old.get("title") or "", "fond": fond if re.fullmatch(r"#[0-9a-fA-F]{6}", fond) else "", "une": True, "fond_im": bool(fonds["fond"] and fonds["fond_v"]), **{f: False for f in GENRES.values()}}
        await snapshot(old, "avant une nouvelle affiche")
        await db.affiches.update_one({"creation_id": cid}, {"$set": {"creation_id": cid, "v": v, "reglages": p.reglages, "sources": p.sources, "une": une, **fonds}}, upsert=True)
        await db.film_media.delete_many({"creation_id": cid, "kind": {"$in": list(GENRES)}})
        await db.creations.update_one({"id": cid}, {"$set": {"poster": poster, "affiche": a, "updated_at": v}})
        return {"ok": True, "affiche": a, "updated_at": v}

    @r.get("/creations/{cid}/une")
    async def image_une(cid: str, f: str = "une"):
        if f not in FIXES:
            raise HTTPException(404, "Image inconnue")
        c = await db.creations.find_one({"id": cid}, {"_id": 0, "affiche": 1})
        d = await db.affiches.find_one({"creation_id": cid}, {"_id": 0, f: 1}) if ((c or {}).get("affiche") or {}).get("une") else None
        if not d or not IMAGE.match(d.get(f) or ""):
            raise HTTPException(404, "Pas d'affiche de la une")
        tete, b = d[f].split(",", 1)
        return Response(content=base64.b64decode(b), media_type=tete[5:].split(";")[0], headers={"Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff"})

    return r


async def oublier(db, cid: str):
    """L'image a été remplacée par une autre : les vidéos et la une de l'ancienne affiche ne doivent plus se montrer."""
    await db.film_media.delete_many({"creation_id": cid, "kind": {"$in": list(GENRES)}})
