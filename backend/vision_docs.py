# La tour de contrôle › Vision : les documents du projet (vision, lore, décisions), lus par l'admin seul.
# Les fichiers vivent dans docs_vision/ (jamais dans le site public). Une retouche faite dans la tour est gardée
# en base (vision_docs) et passe devant le fichier ; « Revenir au fichier » l'efface.
import re
from datetime import datetime, timezone
from pathlib import Path

import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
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
    ("vision", "chronologie", "La Chronologie — l'évolution de la Station"),
    ("vision", "liens-piques", "Les liens qui bougent, et les piques"),
    ("recit", "equipe-presente", "L'Équipe présente — accueils et cinématiques"),
    ("outils", "manuscrit-formats", "Manuscrit — formats d'impression et scénario"),
    ("outils", "alexandrie-collage", "Alexandrie — guide du collage"),
    ("outils", "alexandrie-reliures", "Alexandrie — mises en page et reliures"),
    ("essais", "essais-v3", "Essais — liens et changements"),
    ("essais", "tests-artistes", "Test des trois artistes"),
    ("vision", "soutien-cartes-collection", "Soutenir, les cartes et Ma collection (26 décembre)"),
    ("vision", "equipe-guide", "L'Équipe guide pour de vrai (26 décembre, soir)"),
    ("vision", "bulle-voyage-envoyer", "La bulle, le Voyage, Mina et Inès, Envoyer (25 décembre)"),
    ("vision", "gestes-reponse", "Un geste a toujours une réponse (25 décembre)"),
    ("vision", "mission", "La mission de la Station"),
    ("vision", "test-nexus-os-profils", "Test de Nexus OS — deux profils (17 décembre)"),
    ("vision", "sons-prives-hiver", "Sons privés et gamme Hiver — 1.47.0"),
    ("vision", "radio-decisions", "La Radio — décisions"),
    ("vision", "alexandrie-decisions", "Alexandrie — décisions (Nexus OS)"),
    ("vision", "youtube-et-radio-suggestions", "YouTube et Radio : les suggestions (22 décembre)"),
    ("vision", "journal-trois-lectures", "Le journal de bord : article, livret, présentation (23 décembre)"),
    ("vision", "fonds-vivants", "Les fonds vivants : planètes, nébuleuses, ombres (23 décembre)"),
    ("vision", "profil-depuis-galerie", "En faire un profil, depuis Ma galerie (23 décembre)"),
    ("vision", "affiche", "L'affiche, dans la publication (24 décembre)"),
    ("vision", "licences-affiches", "Les images de la Station dans une affiche (28 décembre)"),
    ("vision", "planning", "Le planning et le compte à rebours (28 décembre)"),
    ("vision", "vocal", "Le vocal (28 décembre)"),
    ("vision", "regle-ia", "La règle sur l'IA générative (28 décembre)"),
    ("vision", "echecs-tournoi-des-legendes", "Les échecs : le Tournoi des Légendes (22 décembre)"),
    ("vision", "jeux-refaits-22-decembre", "Les jeux de la Station refaits (22 décembre)"),
    ("vision", "arcade-cinema-decisions", "Arcade et Cinéma — décisions (Nexus OS)"),
    ("vision", "drive-decisions", "Nexus Drive — décisions"),
    ("vision", "nexusos-integration", "Nexus OS dans l'Atelier — l'intégration"),
    ("vision", "test-quatre-profils", "Test de la Station — quatre profils (18 décembre)"),
    ("vision", "test-lou-yaro", "Lou revient, Yaro s'installe (18 décembre)"),
    ("vision", "widgets-variantes", "Les widgets, leurs variantes et les éventails (18 décembre)"),
    ("vision", "navigateur-galerie", "Nexus Navigateur et Ma galerie (18 décembre)"),
    ("vision", "grand-test", "Le grand test — dix profils dans toute la Station (18 décembre)"),
    ("vision", "finitions-alexandrie", "Les finitions et les livres-journaux d'Alexandrie (18 décembre)"),
    ("vision", "reliures-etuis", "Reliures et étuis — un seul objet, partout (19 décembre)"),
    ("vision", "voyage-idees", "Le mode Voyage — toutes les idées"),
    ("vision", "gestes-fluides", "Gestes fluides — les règles (20 décembre)"),
    ("vision", "week-end-20-decembre", "Week-end du 20 décembre — entrée, fluidité, Art de la guerre"),
    ("vision", "prototype-hx", "Prototype NX — la magie de la Station (21 décembre)"),
    ("vision", "assets-nx", "Les assets du 21 décembre et la touche NX"),
    ("vision", "station-nx-21-decembre", "Le soir du 21 décembre — Mannequin, Salle de jeux, Gothique, Station NX"),
    ("vision", "jeux-cine-cartouches-nx", "Jeux de la Station, Ciné Club et cartouches NX (21 décembre)"),
    ("vision", "nx-runes-sceau-splashs", "NX : cartouche Runes, Sceau et splashs de Bunny (21 décembre)"),
]
IDS = {d[1] for d in DOCS}
SLUG = re.compile(r"^[a-z0-9-]{1,40}$")


class DocIn(BaseModel):
    texte: str = Field(min_length=1, max_length=200_000)


# La planche de la direction artistique : les images d'inspiration et la police du logo, déposées par l'admin dans la tour.
# Elles vivent dans le stockage de la plateforme, jamais dans GitHub (la police est sous licence, les images ne sont pas à nous),
# et ne se lisent qu'avec un compte admin.
MEDIA_MAX = 40
TYPES = {  # signature des premiers octets -> (genre, extension, type, taille max)
    b"\x89PNG": ("image", "png", "image/png", 6_000_000),
    b"\xff\xd8\xff": ("image", "jpg", "image/jpeg", 6_000_000),
    b"RIFF": ("image", "webp", "image/webp", 6_000_000),
    b"wOFF": ("police", "woff", "font/woff", 1_000_000),
    b"wOF2": ("police", "woff2", "font/woff2", 1_000_000),
    b"OTTO": ("police", "otf", "font/otf", 1_000_000),
    b"\x00\x01\x00\x00": ("police", "ttf", "font/ttf", 1_000_000),
}
MID = re.compile(r"^[a-f0-9]{32}$")


def _genre(data: bytes):
    for sig, t in TYPES.items():
        if data.startswith(sig) and (sig != b"RIFF" or data[8:12] == b"WEBP"):
            return t
    return None


def build_vision_docs(db, require_admin, storage_put=None, storage_get=None):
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

    # les cinématiques de l'essai, pour les revoir dans la tour (sans les sons des packs ni rien de privé : backend/tour)
    @r.get("/admin/vision/cinematiques")
    async def cinematiques(_a=Depends(require_admin)):
        try:
            html = (Path(__file__).parent / "tour" / "cinematiques.html").read_text(encoding="utf-8")
        except OSError:
            raise HTTPException(404, "Cinématiques introuvables")
        return {"html": html}

    # les vérifications d'avant push (parcours dans l'aperçu + test de sécurité), pour les relire dans la tour
    @r.get("/admin/vision/verifications")
    async def verifications(_a=Depends(require_admin)):
        try:
            import json as _json
            return _json.loads((Path(__file__).parent / "tour" / "verifications.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {"date": "", "parcours": [], "securite": None}

    @r.get("/admin/vision/medias")
    async def medias(_a=Depends(require_admin)):
        return [m async for m in db.vision_medias.find({}, {"_id": 0, "chemin": 0}).sort("le", 1)]

    @r.post("/admin/vision/medias")
    async def deposer(file: UploadFile = File(...), legende: str = Form(""), _a=Depends(require_admin)):
        if not storage_put:
            raise HTTPException(503, "Stockage indisponible")
        if await db.vision_medias.count_documents({}) >= MEDIA_MAX:
            raise HTTPException(400, f"{MEDIA_MAX} fichiers au plus sur la planche")
        data = await file.read(6_000_001)
        t = _genre(data)
        if not t:
            raise HTTPException(400, "Seulement une image (PNG, JPEG, WebP) ou une police (WOFF, WOFF2, OTF, TTF)")
        genre, ext, ct, mx = t
        if len(data) > mx:
            raise HTTPException(400, "Fichier trop lourd")
        i = uuid.uuid4().hex
        chemin = await storage_put(f"vision/{i}.{ext}", data, ct)
        nom = re.sub(r"[^\w .\-]", "", (file.filename or ""))[:80]
        doc = {"id": i, "genre": genre, "ct": ct, "taille": len(data), "nom": nom, "legende": legende.strip()[:200],
               "chemin": chemin, "le": datetime.now(timezone.utc).isoformat()}
        await db.vision_medias.insert_one(dict(doc))
        doc.pop("chemin")
        return doc

    @r.get("/admin/vision/medias/{i}")
    async def lire_media(i: str, _a=Depends(require_admin)):
        m = await db.vision_medias.find_one({"id": i}, {"_id": 0}) if MID.match(i) else None
        if not m or not storage_get:
            raise HTTPException(404, "Introuvable")
        data, _ct = await storage_get(m["chemin"])
        return Response(content=data, media_type=m["ct"], headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"})

    # la Chronologie (À propos de la Station, et Tour › Vision) : les captures des grandes étapes, publiques
    # (les affiches d'autres œuvres et les visages des membres y sont floutés avant d'entrer dans le dépôt)
    @r.get("/vision/chrono/{nom}")
    async def chrono_image(nom: str):
        if not re.fullmatch(r"[a-z0-9-]{2,40}", nom):
            raise HTTPException(404, "Introuvable")
        p = DIR / "chronologie" / (nom + ".webp")
        if not p.is_file():
            raise HTTPException(404, "Introuvable")
        data = p.read_bytes()
        return Response(content=data, media_type="image/webp", headers={"Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff"})

    # la police de la marque (Kusanagi), servie au site pour le Nexus Shop, le Marketplace et les artefacts (hors thème).
    # Licence : usage sur le site autorisé, redistribution interdite. Elle ne vit donc jamais dans GitHub, seulement ici.
    @r.get("/marque/police")
    async def police_marque():
        m = await db.vision_medias.find_one({"genre": "police"}, {"_id": 0}, sort=[("le", -1)])
        if not m or not storage_get:
            raise HTTPException(404, "Introuvable")
        data, _ct = await storage_get(m["chemin"])
        return Response(content=data, media_type=m["ct"], headers={"Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff"})

    @r.delete("/admin/vision/medias/{i}")
    async def retirer(i: str, _a=Depends(require_admin)):
        if not MID.match(i):
            raise HTTPException(404, "Introuvable")
        await db.vision_medias.delete_one({"id": i})
        return {"ok": True}

    return r
