"""Les rappels d'une sortie (29 décembre 2026, Brichel : « j'ai pas vu de bouton pour activer le rappel aux abonnés et à quel moment »).
Une œuvre, une suite ou un évènement daté prévient les appareils abonnés aux moments que l'artiste a cochés, et à aucun autre.
La passe tourne toutes les minutes, dans chaque Station. Un rappel ne part qu'une fois par date, et jamais en retard au point de mentir."""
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
    P = {"_id": 0, "id": 1, "title": 1, "tagline": 1, "brouillon": 1, "coming_soon": 1, "sort_le": 1, "sorti_le": 1, "sortie_mot": 1, "rappels": 1, "rappels_le": 1}
    async for c in db.creations.find({"rappels.0": {"$exists": True}, "$or": [{"sort_le": {"$gt": ""}}, {"sorti_le": {"$gt": ici}}]}, P):
        t, url, mot = parse_iso(c.get("sort_le")), f"/oeuvre/{c['id']}", c.get("sortie_mot") or c.get("tagline") or ""
        if t and c.get("coming_soon"):  # une sortie que le public ne voit pas ne s'annonce qu'une fois sortie
            yield f"o:{c['id']}", c.get("title") or "", t, False, [k for k in c["rappels"] if k != "sortie"], mot, url, c.get("rappels_le"), c["id"]
        elif not t and parse_iso(c.get("sorti_le")) and not c.get("brouillon") and not c.get("coming_soon"):
            yield f"o:{c['id']}", c.get("title") or "", parse_iso(c["sorti_le"]), False, [k for k in c["rappels"] if k == "sortie"], mot, url, "", c["id"]
    P = {"_id": 0, "id": 1, "title": 1, "annonces_suites": 1, **{f"{k}.{f}": 1 for k, _ in K for f in ("id", "title", "release_at", "masque")}}
    async for c in db.creations.find({"annonces_suites": {"$gt": {}}, "brouillon": {"$ne": True}, "coming_soon": {"$ne": True}}, P):
        for k, nom in K:
            for i, u in enumerate(c.get(k) or []):
                a, t = c["annonces_suites"].get(u.get("id")) or {}, parse_iso(u.get("release_at"))
                if t and a.get("rappels") and not u.get("masque"):
                    # un titre musical n'a pas d'autre annonce de sortie : ceux qui suivent l'œuvre sont prévenus ici
                    yield f"s:{u['id']}", f"{c.get('title') or ''}, {nom.lower()} {i + 1}", t, False, a["rappels"], a.get("mot") or "", f"/oeuvre/{c['id']}", a.get("le"), "" if k == "tracks" else c["id"]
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
        if t and R:
            yield f"e:{e['id']}", e.get("title") or "Une sortie", t, jour, R, e.get("description") or e.get("subtitle") or "", "/planning", e.get("rappels_le"), ""


def _dire(nom, k, t, jour, mot):
    quand = "aujourd'hui" if k == "sortie" and jour else MOMENTS[k][2]
    p = t.astimezone(PARIS)
    heure = "" if jour else f"à {p.hour} h" + (f" {p.minute:02d}" if p.minute else "")
    return f"{nom}, c'est {quand}", (mot.strip() or ("À découvrir sur la Station." if k == "sortie" and not jour else f"Rendez-vous sur la Station {heure}".strip() + "."))[:220]


async def passe():
    db, maintenant = _ctx["db"], datetime.now(timezone.utc)
    async for cle, nom, t, jour, R, mot, url, choisi, cid in _a_venir(db):
        for k in R:
            q = moment(t, k, jour) if k in MOMENTS else None
            if not q or q > maintenant or maintenant - q > MOMENTS[k][1] or (choisi and parse_iso(choisi) and parse_iso(choisi) > q):
                continue
            sid = f"rappel:{cle}:{k}:{t.astimezone(timezone.utc).isoformat()}"
            # noté avant d'envoyer : deux passes en même temps ne préviennent pas deux fois
            r = await db.release_sent.update_one({"id": sid}, {"$setOnInsert": {"id": sid, "creation_id": cid, "at": now_iso()}}, upsert=True)
            if not r.upserted_id:
                continue
            deja = set()
            if k == "sortie" and cid:  # ceux qui suivent l'œuvre ont déjà reçu sa sortie (_notify_release)
                deja = {w.get("user_id") async for w in db.release_watch.find({"creation_id": cid}, {"_id": 0, "user_id": 1})} | {f["id"] async for f in db.users.find({"favorites": cid}, {"_id": 0, "id": 1})}
            titre, corps = _dire(nom, k, t, jour, mot)
            n = 0
            for s in await db.push_subscriptions.find(_ctx["subs_ici"]({"pref": "all"}), {"_id": 0}).to_list(5000):
                if s.get("user_id") not in deja:
                    n += bool(await _ctx["envoyer"](s, {"title": titre, "body": corps, "url": url, "tag": f"sortie-{cid or cle[2:]}", "kind": "public"}))
            logger.info("Rappel %s (%s) : %d appareils", cle, k, n)


def build_rappels(db, require_admin, envoyer, subs_ici):
    _ctx.update(db=db, envoyer=envoyer, subs_ici=subs_ici)
    r = APIRouter()

    @r.get("/admin/abonnes")
    async def abonnes(_a=Depends(require_admin)):
        """Combien de personnes recevront un rappel, tous leurs appareils comptés une fois."""
        return {"n": len(await db.push_subscriptions.distinct("user_id", subs_ici({"pref": "all"})))}

    return r
