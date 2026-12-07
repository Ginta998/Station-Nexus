# Sentinelle : des adresses que personne n'a de raison d'appeler (aucune page de la Station ne les utilise).
# Les toucher, c'est fouiller : l'adresse IP est notée, mise en quarantaine, et l'admin le voit dans Réglages › Admin.
import time
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse

QUARANTINE = 6 * 3600  # 6 h : assez pour couper une fouille, pas assez pour punir longtemps une IP partagée
BAITS = [
    "/internal/keys", "/internal/config", "/debug/env", "/debug/users",
    "/backup/latest", "/backup/download", "/v0/admin/export-all", "/v0/users/dump", "/legacy/creations/export",
]


def _now():
    return datetime.now(timezone.utc).isoformat()


def build_sentinel(app, db, require_admin, rate_limit, client_ip, admin_of):
    blocked: dict = {}
    state = {"loaded": False}

    async def _load():
        if state["loaded"]:
            return
        state["loaded"] = True
        now = time.time()
        async for b in db.defense_blocks.find({}, {"_id": 0}):
            if b.get("until", 0) > now:
                blocked[b["ip"]] = b["until"]

    async def _trip(request: Request, path: str):
        ip = client_ip(request)
        until = time.time() + QUARANTINE
        blocked[ip] = until
        await db.defense_blocks.update_one({"ip": ip}, {"$set": {"ip": ip, "until": until, "at": _now(), "path": path}}, upsert=True)
        await db.defense_hits.insert_one({"id": str(uuid.uuid4()), "ip": ip, "path": path, "method": request.method,
                                          "ua": (request.headers.get("user-agent") or "")[:240], "at": _now()})

    # la quarantaine : une IP prise la main dans le sac n'a plus accès à l'API (sauf l'admin, qui peut tester ses propres pièges)
    @app.middleware("http")
    async def _quarantine(request: Request, call_next):
        if request.url.path.startswith("/api/"):
            await _load()
            ip = client_ip(request)
            until = blocked.get(ip)
            if until:
                if until < time.time():
                    blocked.pop(ip, None)
                elif not await admin_of(request.headers.get("authorization")):
                    return JSONResponse({"detail": "Accès suspendu."}, status_code=403)
        return await call_next(request)

    r = APIRouter()

    for p in BAITS:
        async def bait(request: Request, _p=p):
            if not await admin_of(request.headers.get("authorization")):
                await _trip(request, _p)
            raise HTTPException(404, "Not Found")
        r.add_api_route(p, bait, methods=["GET", "POST", "PUT", "DELETE"], include_in_schema=False)

    @r.get("/admin/defense")
    async def defense(_a=Depends(require_admin)):
        now = time.time()
        return {"hits": await db.defense_hits.find({}, {"_id": 0}).sort("at", -1).to_list(200),
                "blocks": [b async for b in db.defense_blocks.find({"until": {"$gt": now}}, {"_id": 0})]}

    @r.delete("/admin/defense/blocks/{ip}")
    async def unblock(ip: str, _a=Depends(require_admin)):
        blocked.pop(ip, None)
        await db.defense_blocks.delete_one({"ip": ip})
        return {"ok": True}

    return r
