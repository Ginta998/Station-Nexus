# Sentinelle : des adresses que personne n'a de raison d'appeler (aucune page de la Station ne les utilise).
# Les toucher, c'est fouiller : la visite est notée avec un niveau de suspicion. La sentinelle ne bloque personne
# d'elle-même : c'est l'admin qui décide, dans Réglages › Admin › Sentinelle.
import time
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

BAITS = [
    "/internal/keys", "/internal/config", "/debug/env", "/debug/users",
    "/backup/latest", "/backup/download", "/v0/admin/export-all", "/v0/users/dump", "/legacy/creations/export",
]
# des outils de fouille connus (un navigateur ordinaire ne s'annonce pas ainsi)
TOOLS = ("curl", "wget", "python", "go-http", "httpx", "sqlmap", "nikto", "nmap", "gobuster", "dirbuster", "ffuf", "nuclei", "zgrab", "masscan", "scrapy", "postman", "insomnia")
LEVELS = {1: "Curieux", 2: "Fouille", 3: "Attaque"}


def _now():
    return datetime.now(timezone.utc).isoformat()


def level_of(hits: list) -> int:
    """1 curieux (une adresse, depuis un navigateur) · 2 fouille (plusieurs adresses, ou un outil) · 3 attaque (beaucoup d'adresses, ou un outil de scan)."""
    paths = {h.get("path") for h in hits}
    tool = any(any(t in (h.get("ua") or "").lower() for t in TOOLS) for h in hits) or any(not (h.get("ua") or "").strip() for h in hits)
    if len(paths) >= 4 or (tool and len(paths) >= 2) or len(hits) >= 12:
        return 3
    if len(paths) >= 2 or tool or len(hits) >= 4:
        return 2
    return 1


FOREVER = 100 * 365 * 24 * 3600  # « jusqu'à nouvel ordre » : jusqu'à ce que l'admin lève le blocage


class BlockIn(BaseModel):
    ip: str = Field(min_length=1, max_length=64)
    hours: int = Field(6, ge=0, le=24 * 30)  # 0 = jusqu'à nouvel ordre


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

    # le blocage décidé par l'admin : cette adresse n'a plus accès à l'API jusqu'à la date choisie (l'admin, lui, passe toujours)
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
                rate_limit(request, "bait", 120, 3600)  # au-delà, on ne note plus (la base ne se remplit pas)
                await db.defense_hits.insert_one({"id": str(uuid.uuid4()), "ip": client_ip(request), "path": _p, "method": request.method,
                                                  "ua": (request.headers.get("user-agent") or "")[:240], "at": _now()})
            raise HTTPException(404, "Not Found")
        r.add_api_route(p, bait, methods=["GET", "POST", "PUT", "DELETE"], include_in_schema=False)

    @r.get("/admin/defense")
    async def defense(request: Request, _a=Depends(require_admin)):
        now = time.time()
        me = client_ip(request)
        hits = await db.defense_hits.find({"dismissed": {"$ne": True}}, {"_id": 0}).sort("at", -1).to_list(2000)
        by = {}
        for h in hits:
            by.setdefault(h["ip"], []).append(h)
        sus = []
        for ip, hs in by.items():
            lv = level_of(hs)
            sus.append({"ip": ip, "level": lv, "label": LEVELS[lv], "count": len(hs), "paths": sorted({h["path"] for h in hs}),
                        "ua": hs[0].get("ua", ""), "first": hs[-1]["at"], "last": hs[0]["at"], "mine": ip == me, "blocked": blocked.get(ip, 0) > now})
        sus.sort(key=lambda s: (s["level"], s["last"]), reverse=True)
        return {"me": me, "suspects": sus, "blocks": [b async for b in db.defense_blocks.find({"until": {"$gt": now}}, {"_id": 0})]}

    @r.post("/admin/defense/blocks")
    async def block(body: BlockIn, request: Request, _a=Depends(require_admin)):
        if body.ip == client_ip(request):
            raise HTTPException(400, "C'est ton adresse actuelle : la bloquer couperait aussi tes visiteurs si elle est partagée.")
        until = time.time() + (body.hours * 3600 if body.hours else FOREVER)
        blocked[body.ip] = until
        await db.defense_blocks.update_one({"ip": body.ip}, {"$set": {"ip": body.ip, "until": until, "at": _now(), "hours": body.hours, "forever": not body.hours}}, upsert=True)
        return {"ok": True, "until": until}

    @r.delete("/admin/defense/blocks/{ip}")
    async def unblock(ip: str, _a=Depends(require_admin)):
        blocked.pop(ip, None)
        await db.defense_blocks.delete_one({"ip": ip})
        return {"ok": True}

    @r.post("/admin/defense/dismiss/{ip}")
    async def dismiss(ip: str, _a=Depends(require_admin)):
        await db.defense_hits.update_many({"ip": ip}, {"$set": {"dismissed": True}})
        return {"ok": True}

    return r
