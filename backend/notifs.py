"""Les notifications du créateur : quelqu'un commente une création, le créateur le sait tout de suite.

Trois canaux, dans l'ordre : la Station (un bandeau à l'arrivée, gardé ici), le téléphone (push, selon ses réglages)
et un mail (au plus un par heure, pour ne jamais inonder). Les notifications vivent dans la Station concernée
(collection cloisonnée) et ne sont lisibles que par son créateur.
"""
import html as _h
import logging
import uuid
from datetime import datetime, timedelta, timezone

from typing import Optional

from fastapi import APIRouter, Body, Depends

from joindre import bouton

logger = logging.getLogger(__name__)
_PREVENIR = None  # rempli par build_notifs : les autres modules (partages de l'Atelier) l'appellent sans dépendance circulaire


async def prevenir(kind: str, titre: str, texte: str, url: str, auteur_id: str = "") -> None:
    if _PREVENIR:
        await _PREVENIR(kind, titre, texte, url, auteur_id)


def build_notifs(db, require_admin, send_push, send_email, mail_html, base_ici, subs_ici):
    global _PREVENIR
    r = APIRouter()

    async def createurs() -> list:
        """Le ou les créateurs de la Station courante : dans la première, l'admin historique ; ailleurs, les propriétaires du registre."""
        from tenancy import STATION, DEFAULT_STATION
        st = STATION.get()
        if st == DEFAULT_STATION:
            q = {"is_admin": True}
        else:
            fiche = await db.stations.find_one({"slug": st}, {"_id": 0, "proprietaires": 1}) or {}
            ids = [i for i in (fiche.get("proprietaires") or []) if isinstance(i, str)][:10]
            if not ids:
                return []
            q = {"id": {"$in": ids}}
        return await db.users.find(q, {"_id": 0, "id": 1, "email": 1, "notif_mail": 1}).to_list(10)

    async def _prevenir(kind, titre, texte, url, auteur_id=""):
        try:
            now = datetime.now(timezone.utc)
            titre, texte, url = str(titre)[:140], str(texte)[:280], str(url)[:300]
            for u in await createurs():
                if not u.get("id") or (auteur_id and u["id"] == auteur_id):
                    continue  # on ne se notifie pas soi-même
                doc = {"id": uuid.uuid4().hex, "user_id": u["id"], "kind": kind, "title": titre, "body": texte, "url": url, "lu": False, "mail": False, "at": now.isoformat()}
                await db.notifications.insert_one(doc)
                try:
                    for sub in await db.push_subscriptions.find(subs_ici({"user_id": u["id"], "pref": {"$ne": "off"}}), {"_id": 0}).to_list(20):
                        await send_push(sub, {"title": titre, "body": texte[:140], "url": url, "tag": f"{kind}-{url}", "kind": kind})
                except Exception as e:  # noqa: BLE001
                    logger.error("notif push : %s", e)
                if u.get("email") and u.get("notif_mail") is not False:
                    recent = await db.notifications.find_one({"user_id": u["id"], "mail": True, "at": {"$gt": (now - timedelta(hours=1)).isoformat()}}, {"_id": 0, "id": 1})
                    if not recent:
                        lien = f"{base_ici()}{url}"
                        corps = f"<p>{_h.escape(texte)}</p>{bouton(lien, 'Voir et répondre')}<p style=\"color:#8a8a8a;font-size:13px\">Tu reçois au plus un mail par heure. Les suivantes t'attendent dans ta Station.</p>"
                        if await send_email(u["email"], titre, mail_html(titre, corps, False)):
                            await db.notifications.update_one({"id": doc["id"]}, {"$set": {"mail": True}})
            # on garde les 200 dernières par Station
            vieilles = await db.notifications.find({}, {"_id": 0, "id": 1}).sort("at", -1).skip(200).to_list(500)
            if vieilles:
                await db.notifications.delete_many({"id": {"$in": [v["id"] for v in vieilles]}})
        except Exception as e:  # noqa: BLE001  une notification ne doit jamais faire échouer un commentaire
            logger.error("notifications : %s", e)

    _PREVENIR = _prevenir

    @r.get("/notifications")
    async def mes_notifications(user=Depends(require_admin)):
        items = await db.notifications.find({"user_id": user["id"]}, {"_id": 0, "user_id": 0, "mail": 0}).sort("at", -1).to_list(30)
        return {"items": items, "non_lues": sum(1 for i in items if not i.get("lu"))}

    @r.post("/notifications/lues")
    async def tout_lu(body: Optional[dict] = Body(None), user=Depends(require_admin)):
        q = {"user_id": user["id"], "lu": False}
        nid = (body or {}).get("id")
        if isinstance(nid, str) and len(nid) <= 40:
            q["id"] = nid
        await db.notifications.update_many(q, {"$set": {"lu": True}})
        return {"ok": True}

    @r.put("/notifications/mail")
    async def reglage_mail(body: dict, user=Depends(require_admin)):
        await db.users.update_one({"id": user["id"]}, {"$set": {"notif_mail": bool((body or {}).get("on", True))}})
        return {"ok": True}

    return r
