# Les images réservées de la Station (22 décembre) : packs achetés dont la licence interdit de redistribuer les fichiers.
# Elles ne vont jamais sur GitHub, ni dans le code, ni dans la version construite : tools/publier_site.py les retire et prépare un
# paquet (.zip). Brichel le dépose une fois dans la tour de contrôle ; le serveur garde les fichiers et les sert au site, un par un.
import io
import re
import zipfile
from collections import OrderedDict

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import Response

NOM = re.compile(r"[A-Za-z0-9][\w-]{0,80}(?:\.[\w-]{1,40}){0,2}\.(webp|png|jpg|bin)")
CT = {"webp": "image/webp", "png": "image/png", "jpg": "image/jpeg", "bin": "application/octet-stream"}
MAX_ZIP, MAX_UN, MAX_TOUT, MAX_N = 40_000_000, 4_000_000, 90_000_000, 900
_vu: "OrderedDict[str, tuple]" = OrderedDict(); _poids = 0


def _bon(ext: str, b: bytes) -> bool:
    return {"webp": b[:4] == b"RIFF" and b[8:12] == b"WEBP", "png": b[:8] == b"\x89PNG\r\n\x1a\n", "jpg": b[:3] == b"\xff\xd8\xff", "bin": not b.lstrip()[:1] == b"<"}[ext]


def build_prives_router(db, require_admin, storage_put, storage_get) -> APIRouter:
    r = APIRouter()

    @r.get("/admin/prives")
    async def combien(_a=Depends(require_admin)):
        return {"n": await db.prives.count_documents({})}

    @r.post("/admin/prives")
    async def deposer(file: UploadFile = File(...), _a=Depends(require_admin)):
        data = await file.read(MAX_ZIP + 1)
        if len(data) > MAX_ZIP:
            raise HTTPException(400, "Paquet trop lourd (40 Mo au plus)")
        try:
            z = zipfile.ZipFile(io.BytesIO(data)); L = [i for i in z.infolist() if not i.is_dir()]
        except Exception:
            raise HTTPException(400, "Ce fichier n'est pas un paquet d'images réservées")
        # les tailles annoncées puis les tailles réelles : une archive piégée (qui gonfle en s'ouvrant) est refusée avant d'être lue
        if len(L) > MAX_N or sum(i.file_size for i in L) > MAX_TOUT or any(i.file_size > MAX_UN or not NOM.fullmatch(i.filename) for i in L):
            raise HTTPException(400, "Ce paquet contient des fichiers inattendus")
        deja = {d["_id"] async for d in db.prives.find({}, {"_id": 1})}; neufs = 0
        for i in L:
            if i.filename in deja:
                continue
            with z.open(i) as f:
                b = f.read(MAX_UN + 1)
            ext = i.filename.rsplit(".", 1)[1]
            if len(b) > MAX_UN or not _bon(ext, b):
                raise HTTPException(400, f"Fichier refusé : {i.filename}")
            chemin = await storage_put("prives/" + i.filename, b, CT[ext])
            await db.prives.update_one({"_id": i.filename}, {"$set": {"chemin": chemin, "ct": CT[ext], "taille": len(b)}}, upsert=True); neufs += 1
        return {"neufs": neufs, "n": await db.prives.count_documents({})}

    # servi au site comme n'importe quelle image (le nom porte l'empreinte du fichier : il ne change jamais)
    @r.get("/prives/{nom}")
    async def une(nom: str):
        global _poids
        if not NOM.fullmatch(nom):
            raise HTTPException(404, "Introuvable")
        if nom in _vu:
            _vu.move_to_end(nom); b, ct = _vu[nom]
        else:
            d = await db.prives.find_one({"_id": nom})
            if not d:
                raise HTTPException(404, "Introuvable", headers={"Cache-Control": "no-store"})
            b, _ = await storage_get(d["chemin"]); ct = d["ct"]
            _vu[nom] = (b, ct); _poids += len(b)
            while _poids > 24_000_000 and len(_vu) > 1:
                _poids -= len(_vu.popitem(last=False)[1][0])
        return Response(content=b, media_type=ct, headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"})

    return r
