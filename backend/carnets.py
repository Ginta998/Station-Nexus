# Le module Carnet : les carnets de l'artiste (Atelier, réservé à l'admin) et leur lecture publique.
# Sécurité : une page privée ne quitte jamais le serveur ; une page « soutiens » n'est envoyée qu'à un soutien actif
# (ou à l'admin) — les autres reçoivent seulement { locked: true }, sans le contenu, même flouté.
import json
import re
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, Header, HTTPException

ID_RE = re.compile(r"^[A-Za-z0-9_-]{4,40}$")
MAX_PAGE = 3_000_000      # une page (calques, traits, textes) ; les images sont des fichiers à part
MAX_CARNET = 200_000
VIS = {"prive", "public", "soutien"}
CARNET_KEYS = ("title", "format", "cover", "paper", "pages", "pub", "sale", "created", "updated", "pin")
PAGE_KEYS = ("vis", "tpl", "rev", "layers")


def _now():
    return datetime.now(timezone.utc).isoformat()


def _check_id(x: str):
    if not ID_RE.match(x or ""):
        raise HTTPException(400, "Identifiant invalide")


def _no_inline_images(page: dict):
    # les images passent par les fichiers de l'Atelier : pas de data: URI énormes dans la base
    for ly in page.get("layers") or []:
        for it in (ly or {}).get("items") or []:
            src = str((it or {}).get("src") or "")
            if src.startswith("data:") and len(src) > 400_000:
                raise HTTPException(413, "Image trop lourde dans la page : elle doit être envoyée comme fichier")


def build_carnets_router(db, require_admin, optional_user, membership_active) -> APIRouter:
    r = APIRouter()
    adm = [Depends(require_admin)]

    # ---------- Atelier (admin) ----------
    @r.get("/atelier-carnets", dependencies=adm)
    async def list_carnets():
        return await db.carnets.find({}, {"_id": 0}).sort("updated", -1).to_list(500)

    @r.put("/atelier-carnets/{cid}", dependencies=adm)
    async def save_carnet(cid: str, body: Dict[str, Any]):
        _check_id(cid)
        doc = {k: body.get(k) for k in CARNET_KEYS if k in body}
        if "pin" in doc:
            doc["pin"] = bool(doc["pin"])  # épinglé en haut de la table : un oui ou un non, rien d'autre
        if len(json.dumps(doc, default=str)) > MAX_CARNET:
            raise HTTPException(413, "Carnet trop lourd")
        pages = doc.get("pages")
        if pages is not None and (not isinstance(pages, list) or any(not ID_RE.match(str(p)) for p in pages) or len(pages) > 2000):
            raise HTTPException(400, "Liste de pages invalide")
        doc["id"] = cid
        doc["updated_at"] = _now()
        await db.carnets.update_one({"id": cid}, {"$set": doc}, upsert=True)
        return {"ok": True}

    @r.delete("/atelier-carnets/{cid}", dependencies=adm)
    async def delete_carnet(cid: str):
        _check_id(cid)
        c = await db.carnets.find_one({"id": cid}, {"_id": 0, "pages": 1})
        if c:
            await db.carnet_pages.delete_many({"id": {"$in": c.get("pages") or []}})
        await db.carnets.delete_one({"id": cid})
        return {"ok": True}

    @r.get("/atelier-carnets/{cid}/pages", dependencies=adm)
    async def carnet_pages(cid: str):
        _check_id(cid)
        c = await db.carnets.find_one({"id": cid}, {"_id": 0, "pages": 1})
        if not c:
            raise HTTPException(404, "Carnet introuvable")
        return await db.carnet_pages.find({"id": {"$in": c.get("pages") or []}}, {"_id": 0}).to_list(2000)

    @r.put("/atelier-carnet-pages/{pid}", dependencies=adm)
    async def save_page(pid: str, body: Dict[str, Any]):
        _check_id(pid)
        doc = {k: body.get(k) for k in PAGE_KEYS if k in body}
        if doc.get("vis") not in VIS:
            doc["vis"] = "prive"
        if len(json.dumps(doc, default=str)) > MAX_PAGE:
            raise HTTPException(413, "Page trop lourde")
        _no_inline_images(doc)
        doc["id"] = pid
        doc["updated_at"] = _now()
        await db.carnet_pages.update_one({"id": pid}, {"$set": doc}, upsert=True)
        return {"ok": True}

    @r.delete("/atelier-carnet-pages/{pid}", dependencies=adm)
    async def delete_page(pid: str):
        _check_id(pid)
        await db.carnet_pages.delete_one({"id": pid})
        return {"ok": True}

    # ---------- Station (public) ----------
    async def _viewer(authorization):
        u = await optional_user(authorization)
        return u, bool(u and (u.get("is_admin") or await membership_active(u.get("id"))))

    def _public_meta(c: dict, pages: list) -> dict:
        vis = [p for p in pages if p.get("vis") in ("public", "soutien")]
        sale = c.get("sale") or {}
        return {"id": c["id"], "title": c.get("title") or "Carnet", "format": c.get("format") or "portrait", "cover": c.get("cover") or {}, "paper": c.get("paper") or {},
                "pub": {k: (c.get("pub") or {}).get(k) for k in ("on", "journal", "oeuvres", "text")},
                "sale": {k: sale.get(k) for k in ("on", "price", "pdf", "print", "licence")},
                "count": len(vis), "soutien": sum(1 for p in vis if p.get("vis") == "soutien"), "updated": c.get("updated_at")}

    @r.get("/carnets")
    async def public_carnets():
        out = []
        for c in await db.carnets.find({"pub.on": True}, {"_id": 0}).sort("updated_at", -1).to_list(200):
            pages = await db.carnet_pages.find({"id": {"$in": c.get("pages") or []}}, {"_id": 0, "id": 1, "vis": 1}).to_list(2000)
            out.append(_public_meta(c, pages))
        return out

    @r.get("/carnets/{cid}")
    async def public_carnet(cid: str, authorization: Optional[str] = Header(None)):
        _check_id(cid)
        u, supporter = await _viewer(authorization)
        c = await db.carnets.find_one({"id": cid}, {"_id": 0})
        if not c or not ((c.get("pub") or {}).get("on") or (u and u.get("is_admin"))):
            raise HTTPException(404, "Carnet introuvable")
        by = {p["id"]: p for p in await db.carnet_pages.find({"id": {"$in": c.get("pages") or []}}, {"_id": 0, "updated_at": 0}).to_list(2000)}
        pages = []
        for pid in c.get("pages") or []:
            p = by.get(pid)
            if not p or p.get("vis") not in ("public", "soutien"):
                continue  # privée : jamais envoyée
            if p.get("vis") == "soutien" and not supporter:
                pages.append({"id": pid, "vis": "soutien", "locked": True})
            else:
                pages.append(p)
        meta = _public_meta(c, list(by.values()))
        meta["pages"] = pages
        meta["supporter"] = supporter
        return meta

    return r
