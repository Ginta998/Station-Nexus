"""Musique de la Station : les fichiers des albums ne sont JAMAIS dans le dépôt GitHub.
Ils vivent sur le serveur, à l'un de ces deux endroits :
  1. Cloudflare R2 (espace privé), si les variables R2_* sont réglées : le serveur signe des liens d'écoute temporaires ;
  2. sinon, le stockage d'objets d'Emergent (comme les vidéos) : le serveur lit le fichier et le diffuse lui-même.
L'admin importe ses albums depuis Paramètres › Son › Albums (dossiers, zips ou MP3 glissés) : la Station range
chaque fichier à sa place (clé « album/NN-titre.mp3 ») et l'envoie à l'endroit actif.
Variables R2 : R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY (et R2_PREFIX, « musique/ » par défaut).
Voir docs/MUSIQUE.md."""
import os
import re
import time
from collections import OrderedDict
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Request, UploadFile
from pydantic import BaseModel

SAFE = re.compile(r"^[a-z0-9-]+/[a-z0-9][a-z0-9-]*\.mp3$")
TTL = 3 * 3600  # un lien R2 vaut 3 heures : assez pour un album entier
MAX_TRACK = 40 * 1024 * 1024
_client = None
_signed = {}


def r2_cfg():
    acc, bucket = os.environ.get("R2_ACCOUNT_ID", ""), os.environ.get("R2_BUCKET", "")
    kid, sec = os.environ.get("R2_ACCESS_KEY_ID", ""), os.environ.get("R2_SECRET_ACCESS_KEY", "")
    return (acc, bucket, kid, sec) if acc and bucket and kid and sec else None


def _s3():
    global _client
    if _client is None:
        import boto3
        from botocore.config import Config
        acc, _, kid, sec = r2_cfg()
        _client = boto3.client("s3", endpoint_url=f"https://{acc}.r2.cloudflarestorage.com", aws_access_key_id=kid,
                               aws_secret_access_key=sec, region_name="auto", config=Config(signature_version="s3v4"))
    return _client


def _prefix():
    return os.environ.get("R2_PREFIX", "musique/")


class UrlsIn(BaseModel):
    files: List[str]


def build_music_router(db, require_admin, storage_put, storage_get, ranged, app_name, est_admin=None):
    r = APIRouter(prefix="/music", tags=["music"])
    cache = OrderedDict()  # les derniers morceaux lus depuis le stockage Emergent (≈ 120 Mo au plus)

    async def server_files():
        return [d["file"] async for d in db.music_files.find({}, {"_id": 0, "file": 1})]

    @r.get("/status")
    async def status(authorization: Optional[str] = Header(None)):
        cfg = r2_cfg()
        files = [] if cfg else await server_files()
        # les musiques à soi (« perso-… ») ne sont listées que pour l'admin
        if any(f.startswith("perso-") for f in files) and not (est_admin and await est_admin(authorization)):
            files = [f for f in files if not f.startswith("perso-")]
        return {"configured": cfg is not None, "r2": cfg is not None, "prefix": _prefix(), "files": files}

    @r.post("/urls")
    async def urls(body: UrlsIn):
        out, now = {}, time.time()
        files = [f for f in body.files[:80] if SAFE.match(f)]
        if r2_cfg():
            bucket = r2_cfg()[1]
            for f in files:
                hit = _signed.get(f)
                if hit and hit[1] - now > 1800:  # on resert un lien encore valable une demi-heure
                    out[f] = hit[0]
                    continue
                url = _s3().generate_presigned_url("get_object", Params={"Bucket": bucket, "Key": _prefix() + f}, ExpiresIn=TTL)
                _signed[f] = (url, now + TTL)
                out[f] = url
            return {"urls": out, "ttl": TTL, "store": "r2"}
        have = {d["file"] async for d in db.music_files.find({"file": {"$in": files}}, {"_id": 0, "file": 1})}
        return {"urls": {f: f"/api/music/file/{f}" for f in files if f in have}, "ttl": 86400, "store": "server"}

    @r.get("/file/{album}/{name}")
    async def stream(album: str, name: str, request: Request):
        f = f"{album}/{name}"
        if not SAFE.match(f):
            raise HTTPException(404, "Morceau introuvable")
        if f in cache:
            cache.move_to_end(f)
            data = cache[f]
        else:
            doc = await db.music_files.find_one({"file": f}, {"_id": 0})
            if not doc:
                raise HTTPException(404, "Morceau introuvable")
            data, _ = await storage_get(doc["path"])
            cache[f] = data
            while sum(len(v) for v in cache.values()) > 120 * 1024 * 1024 and len(cache) > 1:
                cache.popitem(last=False)
        return ranged(request, data, "audio/mpeg", {"Cache-Control": "private, max-age=86400"})

    @r.post("/upload")
    async def upload(key: str = Form(...), file: UploadFile = File(...), _admin=Depends(require_admin)):
        if not SAFE.match(key):
            raise HTTPException(400, "Emplacement de morceau invalide")
        data = await file.read()
        if not data or len(data) > MAX_TRACK:
            raise HTTPException(413, "Fichier vide ou trop lourd (40 Mo au plus par morceau)")
        if r2_cfg():
            _s3().put_object(Bucket=r2_cfg()[1], Key=_prefix() + key, Body=data, ContentType="audio/mpeg")
            return {"ok": True, "file": key, "store": "r2"}
        path = f"{app_name}/musique/{key}"
        await storage_put(path, data, "audio/mpeg")
        await db.music_files.update_one({"file": key}, {"$set": {"file": key, "path": path, "size": len(data), "at": time.time()}}, upsert=True)
        cache.pop(key, None)
        return {"ok": True, "file": key, "store": "server"}

    @r.delete("/file/{album}/{name}")
    async def remove(album: str, name: str, _admin=Depends(require_admin)):
        f = f"{album}/{name}"
        if r2_cfg():
            _s3().delete_object(Bucket=r2_cfg()[1], Key=_prefix() + f)
        await db.music_files.delete_one({"file": f})
        cache.pop(f, None)
        return {"ok": True}

    return r
