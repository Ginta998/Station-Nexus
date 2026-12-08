"""Bêta-lecture d'un manuscrit.

Le créateur invite des lecteurs nommés : chacun reçoit son propre lien privé (32 caractères aléatoires), lié à une version,
révocable à tout moment. Le lecteur lit sur la Station (rien à télécharger, son nom en filigrane) et laisse des retours
(une remarque sur un passage, « j'aime », une question, un avis de fin de chapitre). Les retours arrivent dans le manuscrit,
avec un statut : à traiter, corrigé, gardé tel quel.

Sécurité : le lien ne donne que la lecture de cette version ; le texte est renvoyé nettoyé (liste blanche de balises, aucun
attribut hors des éléments de scénario, images seulement sur nos fichiers ou en https) ; le nom affiché est celui donné
par le créateur, jamais celui envoyé par le lecteur ; les retours sont du texte brut, bornés en taille et en nombre.
"""
import re
import time
import uuid
import secrets
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException

TOKEN_RE = re.compile(r"^[a-f0-9]{32}$")
STATUSES = {"a_traiter", "corrige", "garde"}
KINDS = {"note", "aime", "question", "chapitre"}
SC_CLASSES = {"sh", "sa", "sc", "sp", "sd", "st", "ss", "sx", "cont", "ms-sep", "ms-box"}
MAX_INVITES = 60
MAX_RETOURS_PER_INVITE = 400
_last_post: Dict[str, float] = {}


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class _Strict(HTMLParser):
    """Liste blanche stricte : le texte d'un livre ou d'un scénario, rien d'autre."""
    OK = {"p", "br", "strong", "b", "em", "i", "u", "h3", "blockquote", "ul", "ol", "li", "hr", "mark", "figure", "figcaption", "img"}
    VOID = {"br", "hr", "img"}
    DROP = {"script", "style", "iframe", "object", "embed", "svg", "math", "template", "noscript", "form", "input", "button", "textarea", "select"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in self.DROP:
            self.skip += 1
            return
        if self.skip or tag not in self.OK:
            return
        a = dict(attrs)
        extra = ""
        if tag in ("p", "figure", "blockquote"):
            cls = [c for c in (a.get("class") or "").split() if c in SC_CLASSES or c in ("s", "m", "l")]
            if cls:
                extra = ' class="%s"' % " ".join(cls)
        if tag == "img":
            src = a.get("src") or ""
            if not (src.startswith("https://") or src.startswith("/api/atelier-files/")) or '"' in src or "<" in src:
                return
            extra = ' src="%s" alt=""' % src.replace("&", "&amp;")
        self.out.append("<%s%s>" % (tag, extra))

    def handle_endtag(self, tag):
        if tag in self.DROP:
            self.skip = max(0, self.skip - 1)
            return
        if self.skip or tag not in self.OK or tag in self.VOID:
            return
        self.out.append("</%s>" % tag)

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def strict_html(h: str) -> str:
    p = _Strict()
    p.feed(str(h or "")[:3_000_000])
    p.close()
    return "".join(p.out)


def _txt(v: Any, n: int) -> str:
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(v or "")).strip()[:n]


def build_beta_routers(db, require_admin):
    own = APIRouter(prefix="/atelier/beta", dependencies=[Depends(require_admin)])
    pub = APIRouter(prefix="/beta")

    async def get_ms(ms_id: str):
        ms = await db.atelier_items.find_one({"id": ms_id, "kind": "document"}, {"_id": 0})
        if not ms or not (ms.get("fields") or {}).get("manuscrit"):
            raise HTTPException(404, "Manuscrit introuvable")
        return ms

    def public_invite(i):
        return {k: i.get(k) for k in ("id", "name", "token", "created", "revoked", "seen", "ms_id")}

    @own.get("/{ms_id}")
    async def list_beta(ms_id: str):
        await get_ms(ms_id)
        inv = await db.ms_beta.find({"ms_id": ms_id}, {"_id": 0}).sort("created", -1).to_list(200)
        ret = await db.ms_retours.find({"ms_id": ms_id}, {"_id": 0}).sort("at", -1).to_list(2000)
        return {"invites": [public_invite(i) for i in inv], "retours": ret}

    @own.post("/{ms_id}")
    async def invite(ms_id: str, body: Dict[str, Any]):
        await get_ms(ms_id)
        name = _txt((body or {}).get("name"), 60)
        if not name:
            raise HTTPException(400, "Le nom du lecteur est vide")
        if await db.ms_beta.count_documents({"ms_id": ms_id, "revoked": False}) >= MAX_INVITES:
            raise HTTPException(400, "Trop de lecteurs invités sur cette version")
        i = {"id": uuid.uuid4().hex[:12], "ms_id": ms_id, "name": name, "token": secrets.token_hex(16), "created": now_iso(), "revoked": False, "seen": ""}
        await db.ms_beta.insert_one(dict(i))
        return public_invite(i)

    @own.delete("/{ms_id}/{inv_id}")
    async def revoke(ms_id: str, inv_id: str):
        await db.ms_beta.update_one({"ms_id": ms_id, "id": inv_id}, {"$set": {"revoked": True}})
        return {"ok": True}

    @own.put("/{ms_id}/retours/{rid}")
    async def set_retour(ms_id: str, rid: str, body: Dict[str, Any]):
        st = (body or {}).get("status")
        if st not in STATUSES:
            raise HTTPException(400, "Statut inconnu")
        await db.ms_retours.update_one({"ms_id": ms_id, "id": rid}, {"$set": {"status": st}})
        return {"ok": True}

    @own.delete("/{ms_id}/retours/{rid}")
    async def del_retour(ms_id: str, rid: str):
        await db.ms_retours.delete_one({"ms_id": ms_id, "id": rid})
        return {"ok": True}

    async def invite_of(token: str):
        if not TOKEN_RE.match(token or ""):
            raise HTTPException(404, "Ce lien n'est plus actif")
        i = await db.ms_beta.find_one({"token": token, "revoked": False}, {"_id": 0})
        if not i:
            raise HTTPException(404, "Ce lien n'est plus actif")
        return i

    @pub.get("/{token}")
    async def read(token: str):
        i = await invite_of(token)
        ms = await get_ms(i["ms_id"])
        M = ms["fields"]["manuscrit"]
        plan = M.get("plan") or []
        ids = [n["id"] for n in plan if n.get("type") == "scene"]
        scenes = {s["id"]: s for s in await db.atelier_items.find({"id": {"$in": ids}}, {"_id": 0, "id": 1, "content": 1}).to_list(5000)}
        chapters, cur = [], None
        for n in plan:
            if n.get("type") == "chapter":
                cur = {"title": _txt(n.get("title"), 200), "html": ""}
                chapters.append(cur)
            elif n.get("type") == "scene":
                if cur is None:
                    cur = {"title": "", "html": ""}
                    chapters.append(cur)
                if cur["html"] and M.get("kind") != "scenario":
                    cur["html"] += '<p class="ms-sep">✦</p>'
                cur["html"] += strict_html((scenes.get(n["id"]) or {}).get("content", ""))
        await db.ms_beta.update_one({"token": token}, {"$set": {"seen": now_iso()}})
        return {"title": _txt(ms.get("title"), 200), "reader": i["name"], "kind": M.get("kind") or "livre", "version": _txt(M.get("vlabel") or "V1", 24),
                "author": _txt(M.get("author") or (M.get("script") or {}).get("author"), 80), "chapters": chapters}

    @pub.post("/{token}/retours")
    async def add_retour(token: str, body: Dict[str, Any]):
        i = await invite_of(token)
        t = time.monotonic()
        if t - _last_post.get(token, 0) < 1.5:
            raise HTTPException(429, "Doucement : un retour à la fois")
        if len(_last_post) > 5000:
            _last_post.clear()
        _last_post[token] = t
        if await db.ms_retours.count_documents({"invite_id": i["id"]}) >= MAX_RETOURS_PER_INVITE:
            raise HTTPException(400, "Tu as déjà laissé beaucoup de retours sur cette version")
        b = body or {}
        kind = b.get("kind") if b.get("kind") in KINDS else "note"
        text = _txt(b.get("text"), 2000)
        if not text and kind not in ("aime",):
            raise HTTPException(400, "Le retour est vide")
        try:
            ci = max(0, min(999, int(b.get("ci", 0))))
        except (TypeError, ValueError):
            ci = 0
        ms = await get_ms(i["ms_id"])
        r = {"id": uuid.uuid4().hex[:12], "ms_id": i["ms_id"], "invite_id": i["id"], "who": i["name"], "kind": kind, "ci": ci,
             "quote": _txt(b.get("quote"), 400), "text": text, "status": "a_traiter", "at": now_iso(),
             "version": _txt(ms["fields"]["manuscrit"].get("vlabel") or "V1", 24)}
        await db.ms_retours.insert_one(dict(r))
        return r

    return own, pub
