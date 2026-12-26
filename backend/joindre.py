"""Prévenir quelqu'un quand il n'est pas là : un message, un fichier, un coup de sonnette, un visa (25 décembre, Brichel).

Dedans, rien ne change : la pastille de Messages et les Passages disent déjà tout. Ici, c'est dehors :
le téléphone (push, selon ses réglages) et un mail, un par heure au plus. Jamais rien à quelqu'un qui est en train de lire la discussion.
- L'hôte : ses appareils, son mail.
- Un artiste qui a sa Station : prévenu chez lui, le lien l'emmène dans son propre Atelier.
- Un membre (un compte, sans Station) : son mail, avec le lien de la discussion et de quoi ne plus en recevoir.
- Quelqu'un venu par un lien, sans mail : personne ne peut le joindre. L'artiste lui renvoie son lien (« Prévenir »).
"""
import logging
import re
from datetime import datetime, timedelta, timezone
from html import escape

from fastapi import APIRouter, Depends, HTTPException

from tenancy import DEFAULT_STATION, STATION

logger = logging.getLogger(__name__)


def _iso(t=None):
    return (t or datetime.now(timezone.utc)).isoformat()


def _t(v, n):
    return " ".join(str(v or "").split())[:n]


def bouton(lien, texte):
    """Le bouton d'un mail : assez grand pour le doigt."""
    return f'<p style="margin:22px 0"><a href="{escape(lien)}" style="display:inline-block;padding:14px 22px;border-radius:8px;background:#ffffff;color:#0a0a0a;font-weight:bold;text-decoration:none">{escape(texte)}</a></p>'


def build_joindre(db, nx, require_admin, send_push, send_email, mail_html, base_ici, subs_ici, bg):
    r = APIRouter()
    chez = nx["chez"]

    async def il_lit(pid, fil):
        """Il a la discussion sous les yeux : la page ouverte la relit sans cesse, et le dit quand elle se ferme (PUT /salle/ferme).
        26 déc. : avoir écrit il y a un instant ne compte pas ; on écrit, on range son téléphone, et la réponse doit sonner."""
        lu = await db.salle_lus.find_one({"pid": pid, "fil": fil}, {"_id": 0, "la": 1}) or {}
        return (lu.get("la") or "") > _iso(datetime.now(timezone.utc) - timedelta(seconds=20))

    async def appareils(uid, titre, texte, url, tag):
        for sub in await db.push_subscriptions.find(subs_ici({"user_id": uid, "pref": {"$ne": "off"}}), {"_id": 0}).to_list(20):
            await send_push(sub, {"title": titre, "body": texte[:140], "url": url, "tag": tag, "kind": "message"})

    async def courrier(uid, titre, texte, lien, geste, pied=""):
        u = await db.users.find_one({"id": uid}, {"_id": 0, "email": 1, "notif_mail": 1, "joint_le": 1})
        now = datetime.now(timezone.utc)
        if not u or not u.get("email") or u.get("notif_mail") is False or (u.get("joint_le") or "") > _iso(now - timedelta(hours=1)):
            return
        await db.users.update_one({"id": uid}, {"$set": {"joint_le": _iso(now)}})
        texte = re.sub(r" ([?!:;»])", "\u00a0\\1", texte)
        corps = (f"<p>{escape(texte)}</p>" if texte else "") + bouton(lien, geste) + f"<p style=\"color:#8a8a8a;font-size:13px\">Un mail par heure au plus. {pied}</p>"
        if not await send_email(u["email"], titre, mail_html(escape(titre), corps, False)):  # pas parti : le prochain message réessaie, sans attendre une heure
            await db.users.update_one({"id": uid}, {"$unset": {"joint_le": ""}})

    async def nom_station():
        s = await db.stations.find_one({"slug": STATION.get()}, {"_id": 0, "artiste": 1, "nom": 1}) or {}
        n = s.get("artiste") or s.get("nom")
        if not n:
            n = (await db.settings.find_one({"key": "site"}, {"_id": 0, "name": 1}) or {}).get("name")
        return _t(n, 60) or "L'artiste"

    async def sa_station(uid):
        s = await db.stations.find_one({"proprietaires": uid}, {"_id": 0, "slug": 1})
        if s:
            return s["slug"]
        return DEFAULT_STATION if await db.users.find_one({"id": uid, "is_admin": True}, {"_id": 1}) else None

    async def hote(titre, texte, url, tag, fil=""):
        if fil and await il_lit("hote", fil):
            return
        st = STATION.get()
        s = await db.stations.find_one({"slug": st}, {"_id": 0, "proprietaires": 1}) or {}
        ids = [i for i in (s.get("proprietaires") or []) if isinstance(i, str)][:10]
        if not ids and st == DEFAULT_STATION:
            ids = [u["id"] async for u in db.users.find({"is_admin": True}, {"_id": 0, "id": 1}).limit(5)]
        for uid in ids:
            await appareils(uid, titre, texte, url, tag)
            await courrier(uid, titre, texte, base_ici() + url, "Voir et répondre")

    async def visiteur(v, quoi, texte, url, tag, fil=""):
        """v : son visa. quoi : la fin de la phrase (« t'a écrit »)."""
        if v.get("statut") != "actif" or (v.get("fin") and v["fin"] <= _iso()) or v.get("sans_mail") or (fil and await il_lit(v["id"], fil)):
            return
        uid = v.get("membre") or (v["user_id"] if not str(v["user_id"]).startswith("lien:") else "")
        if not uid:  # venu par un lien : une demande avec un mail est prévenue par offres.py, les autres n'ont pas d'adresse
            return
        titre = f"{await nom_station()} {quoi}"
        if v.get("membre"):
            page = f"/demande/{nx['cle_de'](v)}"
            await appareils(uid, titre, texte, page, tag)
            await courrier(uid, titre, texte, base_ici() + page, "Lire et répondre", f"<a href=\"{base_ici()}{page}?mail=non\" style=\"color:#888\">Ne plus recevoir ces mails</a>")
            return
        st = await sa_station(uid)
        if st:
            with chez(st):
                await appareils(uid, titre, texte, url, tag)
                await courrier(uid, titre, texte, base_ici() + url, "Voir et répondre")

    async def sur(coro):
        try:
            await coro
        except Exception as e:  # noqa: BLE001  prévenir ne doit jamais empêcher d'écrire
            logger.error("joindre : %s", e)

    async def _echange(m, fil, quoi, texte):
        url, tag = f"/atelier?discussion={fil}", f"msg-{STATION.get()}-{fil}"
        if m["role"] != "hote":
            return await hote(f"{m['nom']} {quoi}", texte, url, tag, fil)
        q = {"statut": "actif"} if fil == "tous" else {"id": fil}
        async for v in db.visas.find(q, {"_id": 0}).limit(40):
            if fil == "tous" and v.get("demande"):
                continue
            await visiteur(v, quoi, texte, f"/atelier?discussion={fil if fil != 'tous' else v['id']}", tag, fil)

    # ce que les autres modules appellent : tout part à côté, la réponse n'attend pas
    nx["echange"] = lambda m, fil, quoi, texte="": bg(sur(_echange(m, fil, quoi, _t(texte, 200))))
    nx["avise_hote"] = lambda titre, texte, url, tag: bg(sur(hote(_t(titre, 140), _t(texte, 200), url, tag)))
    nx["avise_visiteur"] = lambda v, quoi, texte, url, tag: bg(sur(visiteur(v, quoi, _t(texte, 200), url, tag)))

    @r.put("/salle/mail")
    async def mail(body: dict, u=Depends(nx["voyageur"])):
        """Celui qui reçoit choisit : ses mails, ou plus rien (le lien au bas du mail)."""
        if not u.get("cle"):
            raise HTTPException(403, "Ouvre ton lien d'abord")
        v = await nx["visa_de_cle"](u["cle"])
        await db.visas.update_one({"id": v["id"]}, {"$set": {"sans_mail": not bool((body or {}).get("on", True))}})
        return {"ok": True}

    return r
