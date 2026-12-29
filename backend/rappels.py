"""Les rappels d'une sortie (29 décembre 2026, Brichel : « j'ai pas vu de bouton pour activer le rappel aux abonnés et à quel moment »).
Une œuvre, une suite ou un évènement daté prévient, aux moments que l'artiste a cochés, ceux qui reçoivent « Tout » et ceux qui ont touché « Préviens-moi » pour elle.
Qui l'a demandé sans notifications reçoit un mail.
La passe tourne toutes les minutes, dans chaque Station. Un rappel ne part qu'une fois par date, et jamais en retard au point de mentir."""
import asyncio
import logging
from datetime import datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends

logger = logging.getLogger(__name__)
PARIS = ZoneInfo("Europe/Paris")
# le moment : combien de temps avant, le retard permis, ce que dit le titre
MOMENTS = {
    "semaine": (timedelta(days=7), timedelta(hours=12), "dans une semaine"),
    "veille": (timedelta(days=1), timedelta(hours=5), "demain"),
    "heure": (timedelta(hours=1), timedelta(minutes=30), "dans une heure"),
    "sortie": (timedelta(0), timedelta(hours=6), "maintenant"),
}
_ctx = {}


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def parse_iso(x):
    try:
        d = datetime.fromisoformat(str(x or "").replace("Z", "+00:00"))
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def garder(L):
    """Seulement des moments connus, dans l'ordre. None reste None : l'artiste n'a rien choisi."""
    return None if L is None else [k for k in MOMENTS if k in L]


def moment(cible, k, jour):
    """Quand part ce rappel. Un évènement sans heure se rappelle à 18 h les jours d'avant, et à 9 h le jour même (heure de Paris)."""
    if not jour:
        return cible - MOMENTS[k][0]
    if k == "heure":
        return None
    j = cible.astimezone(PARIS).date() - timedelta(days={"semaine": 7, "veille": 1, "sortie": 0}[k])
    return datetime.combine(j, time(9 if k == "sortie" else 18), PARIS)


async def _a_venir(db):
    """Tout ce qui a une date et des rappels : (clé, nom, cible, jour entier, moments, mot, adresse, choisi le, œuvre)."""
    ici = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    K = (("chapters", "Chapitre"), ("episodes", "Épisode"), ("tracks", "Titre"))
    P = {"_id": 0, "id": 1, "title": 1, "tagline": 1, "brouillon": 1, "coming_soon": 1, "sort_le": 1, "sorti_le": 1, "sorti_main": 1, "sortie_mot": 1, "rappels": 1, "rappels_le": 1}
    async for c in db.creations.find({"rappels.0": {"$exists": True}, "$or": [{"sort_le": {"$gt": ""}}, {"sorti_le": {"$gt": ici}}, {"sorti_main": {"$gt": ici}}]}, P):
        t, url, mot = parse_iso(c.get("sort_le")), f"/oeuvre/{c['id']}", c.get("sortie_mot") or c.get("tagline") or ""
        if t and c.get("coming_soon"):  # une sortie que le public ne voit pas ne s'annonce qu'une fois sortie
            yield f"o:{c['id']}", c.get("title") or "", t, False, [k for k in c["rappels"] if k != "sortie"], mot, url, c.get("rappels_le"), c["id"]
        elif not t and parse_iso(c.get("sorti_le") or c.get("sorti_main")) and not c.get("brouillon") and not c.get("coming_soon"):
            yield f"o:{c['id']}", c.get("title") or "", parse_iso(c.get("sorti_le") or c.get("sorti_main")), False, [k for k in c["rappels"] if k == "sortie"], mot, url, "", c["id"]
    P = {"_id": 0, "id": 1, "title": 1, "annonces_suites": 1, **{f"{k}.{f}": 1 for k, _ in K for f in ("id", "title", "release_at", "masque")}}
    async for c in db.creations.find({"$or": [{"annonces_suites": {"$gt": {}}}, {"tracks.release_at": {"$gt": ici}}], "brouillon": {"$ne": True}, "coming_soon": {"$ne": True}}, P):
        for k, nom in K:
            for i, u in enumerate(c.get(k) or []):
                a, t = (c.get("annonces_suites") or {}).get(u.get("id")) or {}, parse_iso(u.get("release_at"))
                if t and (a.get("rappels") or k == "tracks") and not u.get("masque"):
                    yield f"{'t' if k == 'tracks' else 's'}:{u['id']}", f"{c.get('title') or ''}, {nom.lower()} {i + 1}", t, False, a.get("rappels") or [], a.get("mot") or "", f"/oeuvre/{c['id']}", a.get("le"), c["id"]
    async for e in db.roadmap.find({"date_type": "exact", "release_date": {"$gt": ici[:10]}}, {"_id": 0, "poster": 0}):
        brut = str(e.get("release_date") or "")
        jour = "T" not in brut
        try:
            t = datetime.combine(datetime.fromisoformat(brut[:10]).date(), time(0), PARIS) if jour else parse_iso(brut)
        except ValueError:
            continue
        R = e.get("rappels")
        if R is None:  # écrit avant le choix des rappels : la veille, comme avant, sauf s'il est déjà parti
            R = [] if e.get("reminder_sent") else ["veille"]
        if t:
            yield f"e:{e['id']}", e.get("title") or "Une sortie", t, jour, R, e.get("description") or e.get("subtitle") or "", "/planning", e.get("rappels_le"), e["id"]


def _dire(nom, k, t, jour, mot):
    quand = "aujourd'hui" if k == "sortie" and jour else MOMENTS[k][2]
    p = t.astimezone(PARIS)
    heure = "" if jour else f"à {p.hour} h" + (f" {p.minute:02d}" if p.minute else "")
    return f"{nom}, c'est {quand}", (mot.strip() or ("À découvrir sur la Station." if k == "sortie" and not jour else f"Rendez-vous sur la Station {heure}".strip() + "."))[:220]


async def passe():
    db, maintenant = _ctx["db"], datetime.now(timezone.utc)
    async for cle, nom, t, jour, R, mot, url, choisi, cid in _a_venir(db):
        # l'œuvre, le chapitre et l'épisode ont leur annonce de sortie (_notify_release) ; un évènement et un titre musical n'en ont pas : qui l'a demandé est prévenu ici, toujours
        seul = cle[0] in "et"
        for k in [*R, *(["sortie"] if seul and "sortie" not in R else [])]:
            q = moment(t, k, jour) if k in MOMENTS else None
            if not q or q > maintenant or maintenant - q > MOMENTS[k][1] or (choisi and parse_iso(choisi) and parse_iso(choisi) > q):
                continue
            sid = f"rappel:{cle}:{k}:{t.astimezone(timezone.utc).isoformat()}"
            # noté avant d'envoyer : deux passes en même temps ne préviennent pas deux fois
            r = await db.release_sent.update_one({"id": sid}, {"$setOnInsert": {"id": sid, "creation_id": cid, "at": now_iso()}}, upsert=True)
            if not r.upserted_id:
                continue
            suivent = await db.release_watch.find({"creation_id": cid, "$or": [{"fini": {"$exists": False}}, {"fini": {"$gt": (maintenant - timedelta(hours=12)).isoformat()}}]}, {"_id": 0}).to_list(5000)
            if k != "sortie" or seul:
                suivent = [w for w in suivent if not w.get("fini")]
            siens = {w["user_id"] for w in suivent if w.get("user_id")}
            appareils = {s["id"]: s for s in await db.push_subscriptions.find(_ctx["subs_ici"]({"pref": "all"}), {"_id": 0}).to_list(5000)} if k in R else {}
            if k == "sortie" and not seul:  # ceux qui suivent l'œuvre viennent de recevoir sa sortie
                siens |= {f["id"] async for f in db.users.find({"favorites": cid}, {"_id": 0, "id": 1})}
                appareils, suivent = {i: s for i, s in appareils.items() if s.get("user_id") not in siens}, []
            elif siens:
                appareils.update({s["id"]: s for s in await db.push_subscriptions.find({"user_id": {"$in": list(siens)}, "pref": {"$ne": "off"}}, {"_id": 0}).to_list(5000)})
            titre, corps = _dire(nom, k, t, jour, mot)
            recu, mails = set(), set()
            for s in appareils.values():
                if await _ctx["envoyer"](s, {"title": titre, "body": corps, "url": url, "tag": f"sortie-{cid}", "kind": "public"}):
                    recu.add(s.get("user_id"))
            for w in suivent:
                em = (w.get("email") or "").lower()
                if em and em not in mails and (not w.get("user_id") or w["user_id"] not in recu) and _ctx["mail_pret"]():
                    mails.add(em)
                    await _ctx["mail"](em, titre, corps, url, w.get("token") or "")
                    await asyncio.sleep(0.6)
            if seul and k == "sortie":
                await db.release_watch.update_many({"creation_id": cid, "pour": "sortie", "fini": {"$exists": False}}, {"$set": {"fini": now_iso()}})
            logger.info("Rappel %s (%s) : %d personnes par notification, %d par mail", cle, k, len(recu), len(mails))


def build_rappels(db, require_admin, envoyer, subs_ici, mail, mail_pret):
    _ctx.update(db=db, envoyer=envoyer, subs_ici=subs_ici, mail=mail, mail_pret=mail_pret)
    r = APIRouter()

    @r.get("/admin/abonnes")
    async def abonnes(cid: str = "", a=Depends(require_admin)):
        """Combien de personnes seront prévenues, l'artiste non compté : un nombre, jamais des noms."""
        gens = set(await db.push_subscriptions.distinct("user_id", subs_ici({"pref": "all"})))
        if cid:
            W = await db.release_watch.find({"creation_id": cid, "fini": {"$exists": False}}, {"_id": 0, "user_id": 1, "email": 1}).to_list(5000)
            ids = [w["user_id"] for w in W if w.get("user_id")]
            gens |= set(await db.push_subscriptions.distinct("user_id", {"user_id": {"$in": ids}, "pref": {"$ne": "off"}}))
            if mail_pret():
                gens |= {w.get("user_id") or w["email"] for w in W if w.get("user_id") or w.get("email")}
        return {"n": len(gens - {a["id"], "", None})}

    return r
