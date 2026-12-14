# Sentinelle : des adresses que personne n'a de raison d'appeler (aucune page de la Station ne les utilise).
# Les toucher, c'est fouiller : la visite est notée avec un niveau de suspicion. Un curieux ou une fouille : l'admin
# décide, dans la page Sécurité. Une vraie attaque (niveau Attaque, ou une énumération de routes) : Sayuri met
# l'adresse en quarantaine tout de suite, jusqu'à ce que l'admin la lève, et sonne l'alerte rouge.
# La personne bloquée peut envoyer un message (gardé par Punk) pour demander qu'on la débloque.
import time
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

import garde

BAITS = [
    "/internal/keys", "/internal/config", "/debug/env", "/debug/users",
    "/backup/latest", "/backup/download", "/v0/admin/export-all", "/v0/users/dump", "/legacy/creations/export",
    # les portes que tous les outils de scan essaient en premier (aucune n'existe chez nous)
    "/.env", "/.env.local", "/.git/config", "/.git/HEAD", "/wp-login.php", "/wp-admin", "/xmlrpc.php", "/phpmyadmin", "/admin.php",
    "/config.json", "/config.php", "/server-status", "/actuator/env", "/actuator/health", "/swagger.json", "/swagger-ui.html",
    "/openapi.json", "/graphql", "/v1/users", "/v2/users", "/users/export", "/db/dump", "/.aws/credentials", "/.DS_Store",
]
BAITS_API = set("/api" + p for p in BAITS)
BAIT_GLOBAL = 600   # au plus 600 traces de pièges en 10 minutes, toutes adresses confondues : une attaque distribuée ne remplit pas la base
ENUM_404 = 25       # 25 adresses inexistantes de l'API en 5 minutes : quelqu'un énumère (ffuf, gobuster…)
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


# ce que les autres remparts peuvent demander à Sayuri (la question de secours met aussi en quarantaine)
CRI: dict = {}
LIBRES = ("/api/quarantaine/message", "/api/garde/defi")  # même bloquée, une adresse peut écrire au Capitaine
MSG_BLOQUE = "Accès suspendu : Sayuri a repéré une attaque depuis cette adresse. Si c'est une erreur, écris au créateur de la Station."

FOREVER = 100 * 365 * 24 * 3600  # « jusqu'à nouvel ordre » : jusqu'à ce que l'admin lève le blocage


class MessageIn(BaseModel):
    texte: str = Field(min_length=3, max_length=600)
    contact: str = Field("", max_length=120)


class BlockIn(BaseModel):
    ip: str = Field(min_length=1, max_length=64)
    hours: int = Field(6, ge=0, le=24 * 30)  # 0 = jusqu'à nouvel ordre


def build_sentinel(app, db, require_admin, rate_limit, client_ip, admin_of):
    blocked: dict = {}
    state = {"loaded": False}
    trace = {"t": [], "n404": {}}

    def _place_libre():
        now = time.time()
        trace["t"] = [x for x in trace["t"] if now - x < 600]
        if len(trace["t"]) >= BAIT_GLOBAL:
            return False
        trace["t"].append(now)
        return True

    async def alerte(kind: str, **kw):
        """Une alerte rouge pour l'admin : elle s'affiche en grand à sa prochaine visite, tant qu'il ne l'a pas vue."""
        try:
            await db.defense_alertes.insert_one({"id": str(uuid.uuid4()), "kind": kind, "at": _now(), "vu": False, **kw})
        except Exception:  # noqa: BLE001
            pass

    async def bloquer_auto(ip: str, raison: str, ua: str = ""):
        """La quarantaine décidée par Sayuri : jusqu'à ce que l'admin la lève."""
        if not ip or blocked.get(ip, 0) > time.time():
            return
        blocked[ip] = time.time() + FOREVER
        await db.defense_blocks.update_one({"ip": ip}, {"$set": {"ip": ip, "until": blocked[ip], "at": _now(), "hours": 0, "forever": True,
                                                                 "auto": True, "raison": raison}}, upsert=True)
        await alerte("attaque", ip=ip, raison=raison, ua=ua[:240])

    async def juger(ip: str, ua: str):
        """Après une trace : si l'adresse atteint le niveau Attaque, quarantaine immédiate."""
        hs = await db.defense_hits.find({"ip": ip, "dismissed": {"$ne": True}}, {"_id": 0, "path": 1, "ua": 1}).to_list(200)
        if level_of(hs) >= 3:
            ps = sorted({h["path"] for h in hs}); await bloquer_auto(ip, f"{len(ps)} portes piégées forcées : " + ", ".join(ps[:4]), ua)

    CRI.update(bloquer=bloquer_auto, alerte=alerte)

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
                elif request.url.path not in LIBRES and not await admin_of(request.headers.get("authorization")):
                    return JSONResponse({"detail": MSG_BLOQUE, "quarantaine": True}, status_code=403)
        resp = await call_next(request)
        # l'énumération : une adresse qui essaie des dizaines de routes qui n'existent pas, c'est un outil qui fouille
        if resp.status_code == 404 and request.url.path.startswith("/api/") and not request.scope.get("endpoint"):  # une route qui n'existe pas (pas une œuvre introuvable)
            ip = client_ip(request); now = time.time()
            l = [t for t in trace["n404"].get(ip, []) if now - t < 300]; l.append(now); trace["n404"][ip] = l[-100:]
            if len(trace["n404"]) > 20000:
                for k in [k for k, v in trace["n404"].items() if not v or now - v[-1] > 300]:
                    trace["n404"].pop(k, None)
            if (len(l) == ENUM_404 or (len(l) > ENUM_404 and len(l) % 25 == 0)) and _place_libre() and not await admin_of(request.headers.get("authorization")):
                await db.defense_hits.insert_one({"id": str(uuid.uuid4()), "ip": ip, "path": "énumération · " + request.url.path[:80], "method": request.method,
                                                  "ua": (request.headers.get("user-agent") or "")[:240], "at": _now(), "n": len(l)})
                await bloquer_auto(ip, "énumération : " + str(len(l)) + " adresses inexistantes en 5 minutes", request.headers.get("user-agent") or "")
        return resp

    r = APIRouter()

    for p in BAITS:
        async def bait(request: Request, _p=p):
            if not await admin_of(request.headers.get("authorization")):
                rate_limit(request, "bait", 120, 3600)  # au-delà, on ne note plus (la base ne se remplit pas)
                if not _place_libre():
                    raise HTTPException(404, "Not Found")
                await db.defense_hits.insert_one({"id": str(uuid.uuid4()), "ip": client_ip(request), "path": _p, "method": request.method,
                                                  "ua": (request.headers.get("user-agent") or "")[:240], "at": _now()})
                await juger(client_ip(request), request.headers.get("user-agent") or "")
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
        comptes = [{"id": u["id"], "name": u.get("name") or "Membre", **(u.get("quarantaine") or {})}
                   async for u in db.users.find({"quarantaine": {"$exists": True}}, {"_id": 0, "id": 1, "name": 1, "quarantaine": 1})]
        alertes = await db.defense_alertes.find({}, {"_id": 0}).sort("at", -1).to_list(60)
        return {"me": me, "suspects": sus, "blocks": [b async for b in db.defense_blocks.find({"until": {"$gt": now}}, {"_id": 0})],
                "comptes": comptes, "alertes": alertes}

    # l'alerte rouge : ce qui s'est passé depuis la dernière visite de l'admin
    @r.get("/admin/defense/alerte")
    async def alerte_voir(_a=Depends(require_admin)):
        items = await db.defense_alertes.find({"vu": False}, {"_id": 0}).sort("at", -1).to_list(30)
        return {"n": len(items), "items": items}

    @r.post("/admin/defense/alerte/vu")
    async def alerte_vue(_a=Depends(require_admin)):
        await db.defense_alertes.update_many({"vu": False}, {"$set": {"vu": True}})
        return {"ok": True}

    @r.post("/admin/defense/comptes/{uid}/lever")
    async def lever_compte(uid: str, _a=Depends(require_admin)):
        res = await db.users.update_one({"id": uid[:64]}, {"$unset": {"quarantaine": "", "secours_essais": ""}})
        if not res.matched_count:
            raise HTTPException(404, "Compte introuvable")
        return {"ok": True}

    # la personne bloquée écrit au Capitaine (Punk vérifie que ce n'est pas un robot ; trois messages par jour au plus)
    @r.post("/quarantaine/message")
    async def message(body: MessageIn, request: Request):
        ip = client_ip(request)
        if blocked.get(ip, 0) <= time.time():
            raise HTTPException(400, "Cette adresse n'est pas bloquée.")
        rate_limit(request, "qmsg", 3, 86400)
        garde.verifier(request)
        await alerte("message", ip=ip, texte=body.texte.strip()[:600], contact=body.contact.strip()[:120])
        return {"ok": True}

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
        await db.defense_hits.update_many({"ip": ip}, {"$set": {"dismissed": True}})  # levée = pardonnée : elle ne repasse pas en Attaque au premier faux pas
        return {"ok": True}

    @r.post("/admin/defense/dismiss/{ip}")
    async def dismiss(ip: str, _a=Depends(require_admin)):
        await db.defense_hits.update_many({"ip": ip}, {"$set": {"dismissed": True}})
        return {"ok": True}

    return r
