import uuid
from datetime import datetime, timezone
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException
from tenancy import DEFAULT_STATION, STATION



# Sécurité : le texte modifié par un invité (lien « modification ») est ensuite affiché dans l'atelier de l'admin.
# On retire tout ce qui peut exécuter du script : balises actives, attributs on*, liens javascript:.
from html.parser import HTMLParser as _HP
from html import escape as _esc

_BAD_TAGS = {"script", "style", "iframe", "object", "embed", "link", "meta", "base", "form", "input", "button", "textarea", "select", "svg", "math", "frame", "frameset", "template", "noscript"}


class _Clean(_HP):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.out = []; self.skip = 0

    def _attrs(self, attrs):
        keep = []
        for k, v in attrs:
            k = (k or "").lower(); v = v or ""
            if k.startswith("on") or k in ("srcdoc", "formaction"):
                continue
            if k in ("href", "src", "xlink:href", "action") and "".join(ch for ch in v if ch > " ").lower().startswith(("javascript:", "vbscript:", "data:text")):
                continue
            keep.append(f' {k}="{_esc(v, quote=True)}"')
        return "".join(keep)

    def handle_starttag(self, tag, attrs):
        if tag in _BAD_TAGS:
            self.skip += 1; return
        if not self.skip: self.out.append(f"<{tag}{self._attrs(attrs)}>")

    def handle_startendtag(self, tag, attrs):
        if tag not in _BAD_TAGS and not self.skip: self.out.append(f"<{tag}{self._attrs(attrs)}/>")

    def handle_endtag(self, tag):
        if tag in _BAD_TAGS:
            self.skip = max(0, self.skip - 1); return
        if not self.skip: self.out.append(f"</{tag}>")

    def handle_data(self, d):
        if not self.skip: self.out.append(_esc(d, quote=False))


def clean_html(h: str) -> str:
    c = _Clean(); c.feed(h or ""); c.close(); return "".join(c.out)

async def depart_leger(db) -> bool:
    """Une Station ouverte depuis le 25 décembre 2026 commence avec le minimum (artefacts, thèmes, widgets) ; le reste attend dans le Nexus Shop."""
    s = await db.stations.find_one({"slug": STATION.get()}, {"_id": 0, "depart": 1}) or {}
    return STATION.get() != DEFAULT_STATION and s.get("depart") == "leger"


def build_themes_router(db, require_admin) -> APIRouter:
    r = APIRouter()
    col = db.themes

    @r.get("/themes")
    async def public_themes():
        docs = await col.find({}, {"_id": 0}).to_list(500)
        shown = [d for d in docs if d.get("enabled", True) and d.get("public", True)]
        hidden = [d["key"] for d in docs if not (d.get("enabled", True) and d.get("public", True))]
        return {"themes": shown, "hidden": hidden, "leger": await depart_leger(db)}

    @r.get("/admin/themes", dependencies=[Depends(require_admin)])
    async def all_themes():
        return await col.find({}, {"_id": 0}).to_list(500)

    @r.put("/admin/themes/{key}", dependencies=[Depends(require_admin)])
    async def save_theme(key: str, body: Dict[str, Any]):
        if not key or len(key) > 60:
            raise HTTPException(400, "Clé invalide")
        body.pop("_id", None)
        body["key"] = key
        body["updated_at"] = datetime.now(timezone.utc).isoformat()
        await col.update_one({"key": key}, {"$set": body}, upsert=True)
        return await col.find_one({"key": key}, {"_id": 0})

    @r.delete("/admin/themes/{key}", dependencies=[Depends(require_admin)])
    async def delete_theme(key: str):
        await col.delete_one({"key": key})
        return {"ok": True}

    @r.get("/share/{token}")
    async def shared_doc(token: str):
        it = await db.atelier_items.find_one({"share_token": token}, {"_id": 0, "title": 1, "content": 1, "image": 1, "kind": 1, "fields": 1, "share_mode": 1, "share_comments": 1})
        if not it:
            raise HTTPException(404, "Ce lien n'est plus actif")
        return it

    @r.post("/share/{token}/comments")
    async def shared_comment(token: str, body: Dict[str, Any]):
        it = await db.atelier_items.find_one({"share_token": token}, {"_id": 0, "share_mode": 1})
        if not it or it.get("share_mode") not in ("comment", "edit"):
            raise HTTPException(403, "Commentaires désactivés")
        text = str(body.get("text", "")).strip()[:2000]
        if not text:
            raise HTTPException(400, "Commentaire vide")
        c = {"id": uuid.uuid4().hex[:10], "name": str(body.get("name", "Invité")).strip()[:40] or "Invité", "text": text, "at": datetime.now(timezone.utc).isoformat()}
        await db.atelier_items.update_one({"share_token": token}, {"$push": {"share_comments": c}})
        import notifs  # le créateur sait qu'on a commenté ce qu'il a partagé
        await notifs.prevenir("partage", f"{c['name']} a commenté un document partagé", text, "/atelier")
        return c

    @r.put("/share/{token}")
    async def shared_edit(token: str, body: Dict[str, Any]):
        it = await db.atelier_items.find_one({"share_token": token}, {"_id": 0})
        if not it or it.get("share_mode") != "edit":
            raise HTTPException(403, "Modification non autorisée")
        old = {k: it.get(k) for k in ("title", "content", "fields", "image")}
        await db.atelier_versions.insert_one({"id": str(uuid.uuid4()), "item_id": it["id"], "at": datetime.now(timezone.utc).isoformat(), "data": old})
        patch = {"content": clean_html(str(body.get("content", it.get("content") or ""))[:2_000_000]), "updated_at": datetime.now(timezone.utc).isoformat()}
        if body.get("title"):
            patch["title"] = str(body["title"])[:200]
        await db.atelier_items.update_one({"share_token": token}, {"$set": patch})
        return {"ok": True}

    return r
