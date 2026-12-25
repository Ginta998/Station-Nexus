# Le registre des Stations : la première brique pour héberger toutes les Stations sur une même plateforme.
# Chaque Station y a une fiche publique (nom, artiste, thème par défaut, accroche) : c'est ce qu'on cherche au spatioport
# et ce qu'affiche la destination d'un voyage. Rien de privé n'y entre (ni adresse, ni compte, ni contenu de l'Atelier).
# Aujourd'hui, le registre vit dans la base de cette Station ; avec la plateforme commune, il deviendra le registre central
# (voir docs_vision/plateforme.md). Les Stations « d'essai » servent au banc d'essai du Voyage et se retirent d'un geste.
import re
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from tenancy import RESERVES

SLUG = re.compile(r"^[a-z0-9][a-z0-9-]{1,39}$")
COUL = re.compile(r"^#[0-9a-fA-F]{6}$")
PUBLIC = {"_id": 0, "slug": 1, "nom": 1, "artiste": 1, "theme": 1, "couleurs": 1, "embleme": 1, "accroche": 1, "genres": 1, "essai": 1, "ici": 1}

# Les Stations d'essai : d'autres artistes imaginaires, chacun avec un thème par défaut différent
ESSAIS = [
    {"slug": "ada-okonkwo", "nom": "Station Okonkwo", "artiste": "Ada Okonkwo", "theme": "Hélios", "couleurs": ["#0a0806", "#d9a62e", "#e8524a"], "embleme": "M", "accroche": "BD, romans, feuilletons", "genres": ["BD", "Roman"]},
    {"slug": "hana-sato", "nom": "Station Sakura", "artiste": "Hana Sato", "theme": "TENGOKU", "couleurs": ["#0a0609", "#ff2f5f", "#ffc4d4"], "embleme": "H", "accroche": "Manga et animation", "genres": ["Manga", "Animation"]},
    {"slug": "theo-marchal", "nom": "L'Atelier Marchal", "artiste": "Théo Marchal", "theme": "Mégapole", "couleurs": ["#0a0c10", "#ffa94d", "#5ad1ff"], "embleme": "T", "accroche": "Bande dessinée, affiches", "genres": ["BD", "Affiche"]},
    {"slug": "collectif-brume", "nom": "Brume", "artiste": "Collectif Brume", "theme": "Neptune", "couleurs": ["#02080e", "#1f9fe0", "#4fe0e0"], "embleme": "B", "accroche": "Musique ambiante", "genres": ["Musique"]},
    {"slug": "atelier-sauvage", "nom": "Atelier Sauvage", "artiste": "Atelier Sauvage", "theme": "Glacier", "couleurs": ["#070d12", "#8fd4f0", "#d6f2ff"], "embleme": "S", "accroche": "Illustration", "genres": ["Illustration"]},
]


class StationIn(BaseModel):
    slug: str = Field(min_length=2, max_length=40)
    nom: str = Field(min_length=1, max_length=80)
    artiste: str = Field("", max_length=80)
    theme: str = Field("", max_length=40)
    couleurs: List[str] = Field(default_factory=list, max_length=3)
    embleme: str = Field("", max_length=4)
    accroche: str = Field("", max_length=160)
    genres: List[str] = Field(default_factory=list, max_length=6)
    ouverte: bool = True


def _propre(s: StationIn) -> dict:
    if not SLUG.match(s.slug):
        raise HTTPException(422, "Identifiant de Station invalide (minuscules, chiffres, tirets)")
    if s.slug in RESERVES:
        raise HTTPException(422, "Ce nom est déjà pris par une page de la plateforme : choisis-en un autre")
    return {"slug": s.slug, "nom": s.nom.strip(), "artiste": s.artiste.strip(), "theme": s.theme.strip(),
            "couleurs": [c for c in s.couleurs if COUL.match(c)][:3], "embleme": s.embleme.strip()[:4],
            "accroche": s.accroche.strip(), "genres": [g.strip()[:30] for g in s.genres if g.strip()][:6], "ouverte": bool(s.ouverte)}


def build_stations(db, require_admin):
    r = APIRouter()

    @r.get("/stations")
    async def chercher(q: str = "", limit: int = 30):
        q = q.strip()[:60]; filt = {"ouverte": True}
        if q:
            rx = {"$regex": re.escape(q), "$options": "i"}
            filt["$or"] = [{"nom": rx}, {"artiste": rx}, {"accroche": rx}, {"genres": rx}, {"theme": rx}]
        return [s async for s in db.stations.find(filt, PUBLIC).sort("nom", 1).limit(max(1, min(limit, 60)))]

    @r.get("/stations/{slug}")
    async def une(slug: str):
        if not SLUG.match(slug):
            raise HTTPException(404, "Station introuvable")
        s = await db.stations.find_one({"slug": slug, "ouverte": True}, PUBLIC)
        if not s:
            raise HTTPException(404, "Station introuvable")
        return s

    @r.put("/admin/stations/ici")
    async def ici(body: StationIn, _a=Depends(require_admin)):
        """Inscrit (ou met à jour) cette Station dans le registre."""
        d = _propre(body); d["ici"] = True; d["maj"] = datetime.now(timezone.utc).isoformat()
        await db.stations.update_many({"ici": True, "slug": {"$ne": d["slug"]}}, {"$set": {"ici": False}})
        await db.stations.update_one({"slug": d["slug"]}, {"$set": d}, upsert=True)
        return {k: d[k] for k in d if k in PUBLIC}

    class OuvrirIn(StationIn):
        proprietaires: List[str] = Field(default_factory=list, max_length=10)  # les adresses des artistes propriétaires

    @r.post("/admin/stations")
    async def ouvrir(body: OuvrirIn, _a=Depends(require_admin)):
        """Ouvre une nouvelle Station sur la plateforme : sa fiche, et ses propriétaires (des comptes qui existent déjà)."""
        d = _propre(body)
        if await db.stations.find_one({"slug": d["slug"]}):
            raise HTTPException(409, "Cette adresse de Station est déjà prise")
        ids = []
        for e in body.proprietaires:
            u = await db.users.find_one({"email": e.strip().lower()}, {"_id": 0, "id": 1})
            if not u:
                raise HTTPException(404, f"Aucun compte pour {e.strip()[:80]}")
            ids.append(u["id"])
        d.update({"depart": "leger", "proprietaires": ids, "cree": datetime.now(timezone.utc).isoformat()})
        await db.stations.insert_one(dict(d))
        return {k: d[k] for k in d if k in PUBLIC}

    @r.post("/admin/stations/essais")
    async def essais(_a=Depends(require_admin)):
        for e in ESSAIS:
            await db.stations.update_one({"slug": e["slug"]}, {"$set": {**e, "essai": True, "ouverte": True}}, upsert=True)
        return {"ok": True, "n": len(ESSAIS)}

    @r.delete("/admin/stations/essais")
    async def sans_essais(_a=Depends(require_admin)):
        res = await db.stations.delete_many({"essai": True})
        return {"ok": True, "n": res.deleted_count}

    return r
