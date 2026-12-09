# La tour de contrôle › Vision : les documents du projet (vision, lore, décisions), lus par l'admin seul.
# Les fichiers vivent dans docs_vision/ (jamais dans le site public). Une retouche faite dans la tour est gardée
# en base (vision_docs) et passe devant le fichier ; « Revenir au fichier » l'efface.
import re
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

DIR = Path(__file__).parent / "docs_vision"
# l'ordre et les familles de la bibliothèque
DOCS = [
    ("vision", "backlog", "Backlog Station Nexus"),
    ("vision", "nexus-os", "Nexus OS — les lieux"),
    ("vision", "artefacts", "Artefacts à faire"),
    ("vision", "ia", "L'IA et Station Nexus — à décider"),
    ("vision", "plateforme", "Héberger toutes les Stations — le plan"),
    ("vision", "idees", "Idées à rappeler"),
    ("vision", "direction-visuelle", "Direction visuelle Nexus"),
    ("recit", "trame", "La trame — l'histoire en actes"),
    ("recit", "bible", "Bible de l'Équipe Nexus"),
    ("recit", "bible-complements", "Bible — compléments"),
    ("recit", "bible-complements-2", "Bible — compléments 2"),
    ("recit", "equipe", "Équipe Nexus"),
    ("recit", "effaceurs", "Les Effaceurs — lore et incursions"),
    ("recit", "black-gate", "Black Gate — décisions et quêtes"),
    ("recit", "incursions-suite", "Incursions — la suite"),
    ("recit", "effaceurs-refonte", "Les Effaceurs — désirs, peurs, failles"),
    ("vision", "liens-piques", "Les liens qui bougent, et les piques"),
    ("recit", "equipe-presente", "L'Équipe présente — accueils et cinématiques"),
    ("outils", "manuscrit-formats", "Manuscrit — formats d'impression et scénario"),
    ("outils", "alexandrie-collage", "Alexandrie — guide du collage"),
    ("outils", "alexandrie-reliures", "Alexandrie — mises en page et reliures"),
    ("essais", "essais-v3", "Essais — liens et changements"),
    ("essais", "tests-artistes", "Test des trois artistes"),
]
IDS = {d[1] for d in DOCS}
SLUG = re.compile(r"^[a-z0-9-]{1,40}$")


class DocIn(BaseModel):
    texte: str = Field(min_length=1, max_length=200_000)


def build_vision_docs(db, require_admin):
    r = APIRouter()

    def lire(i):
        try:
            return (DIR / f"{i}.md").read_text(encoding="utf-8")
        except OSError:
            return ""

    @r.get("/admin/vision/docs")
    async def liste(_a=Depends(require_admin)):
        modif = {d["id"]: d async for d in db.vision_docs.find({}, {"_id": 0})}
        out = []
        for fam, i, titre in DOCS:
            m = modif.get(i)
            out.append({"id": i, "famille": fam, "titre": titre, "texte": (m or {}).get("texte") or lire(i),
                        "modifie": bool(m), "le": (m or {}).get("le")})
        return out

    @r.put("/admin/vision/docs/{i}")
    async def ecrire(i: str, body: DocIn, _a=Depends(require_admin)):
        if not SLUG.match(i) or i not in IDS:
            raise HTTPException(404, "Document inconnu")
        le = datetime.now(timezone.utc).isoformat()
        await db.vision_docs.update_one({"id": i}, {"$set": {"id": i, "texte": body.texte, "le": le}}, upsert=True)
        return {"ok": True, "le": le}

    @r.delete("/admin/vision/docs/{i}")
    async def revenir(i: str, _a=Depends(require_admin)):
        if not SLUG.match(i) or i not in IDS:
            raise HTTPException(404, "Document inconnu")
        await db.vision_docs.delete_one({"id": i})
        return {"ok": True}

    return r
