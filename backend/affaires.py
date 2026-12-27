"""Les chiffres d'une Station et son calendrier (25 décembre 2026).

Les chiffres : tout ce que l'artiste a reçu, au même endroit. Les ventes, abonnements et soutiens viennent du registre des revenus
(finances.py : renouvellements et remboursements compris) ; les commandes viennent des paiements que l'artiste a notés (offres.py).
Le calendrier : tout ce qui a une date (œuvres, chapitres, épisodes, titres, annonces, commandes à rendre).
"""
import asyncio
import json
from datetime import datetime, timezone
from typing import Optional
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, Query

from finances import est_essai
from tenancy import STATION

PARIS = ZoneInfo("Europe/Paris")
GENRES = ("oeuvres", "mois", "soutien", "commandes", "stand")


def _date(x):
    try:
        d = datetime.fromisoformat(str(x).replace("Z", "+00:00"))
        return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(PARIS)
    except (TypeError, ValueError):
        return None


def ventes_stand(data):
    """Ce que la caisse de salon a encaissé (artefact Stand), une ligne par jour. La forme vient du navigateur : rien n'est supposé juste."""
    e = (data or {}).get("etat")
    try:
        e = json.loads(e) if isinstance(e, str) else e
    except ValueError:
        return []
    o = (e or {}).get("objets") if isinstance(e, dict) and isinstance(e.get("objets"), dict) else e
    jours = {}
    for s in (o.get("sales") if isinstance(o, dict) and isinstance(o.get("sales"), list) else [])[:5000]:
        if not isinstance(s, dict) or isinstance(s.get("t"), bool) or not isinstance(s.get("t"), (int, float)) or not 0 < s["t"] < 100000:
            continue
        d = _date((s.get("d") or {}).get("__d") if isinstance(s.get("d"), dict) else s.get("d"))
        if d:
            j = d.date().isoformat()
            jours[j] = jours.get(j, 0) + s["t"]
    return [{"le": j, "genre": "stand", "quoi": "Caisse de salon", "qui": "", "montant": round(v, 2), "frais": 0, "net": round(v, 2)} for j, v in jours.items()]


def build_affaires(db, require_admin, en_essai, frais_de):
    r = APIRouter()
    cours = set()

    async def completer():
        """Ce que Stripe a gardé sur chaque vente : demandé à Stripe une fois, puis gardé avec la vente. Jamais estimé."""
        st = STATION.get()
        if st in cours:
            return
        cours.add(st)
        try:
            async for x in db.revenus.find({"station": st, "stripe": {"$exists": False}, "essais": {"$not": {"$gte": 5}}}, {"_id": 0, "ref": 1, "pi": 1, "source": 1}).sort("at", -1).limit(40):
                f = await frais_de(x)
                await db.revenus.update_one({"ref": x["ref"]}, {"$set": {"stripe": f}} if f is not None else {"$inc": {"essais": 1}})
        finally:
            cours.discard(st)

    async def noms(ids):
        return {u["account_id"]: u.get("name") or "" async for u in db.profiles.find({"account_id": {"$in": [i for i in ids if i]}, "hide_tier": {"$ne": True}}, {"_id": 0, "account_id": 1, "name": 1})}

    async def paliers():
        return {str(t.get("id")): t for t in (await db.settings.find_one({"key": "site"}, {"_id": 0, "membership_tiers": 1}) or {}).get("membership_tiers") or []}

    async def soutiens(essai):
        """Qui soutient chaque mois en ce moment, et combien ça fait : le prix payé, une ligne par personne. Un accès offert ou un essai ne compte pas."""
        M = [m async for m in db.memberships.find({"status": "active", "stripe_subscription_id": {"$nin": [None, ""]}}, {"_id": 0, "user_id": 1, "tier_id": 1, "stripe_subscription_id": 1, "arret": 1})]
        T = {t["stripe_subscription_id"]: t async for t in db.payment_transactions.find({"stripe_subscription_id": {"$in": [m["stripe_subscription_id"] for m in M]}}, {"_id": 0, "stripe_subscription_id": 1, "session_id": 1, "amount": 1})}
        N, P = await noms([m["user_id"] for m in M]), await paliers()
        vrais, faux = [], 0
        for m in M:
            t = T.get(m["stripe_subscription_id"]) or {}
            if not essai and str(t.get("session_id") or "").startswith("cs_test_"):
                faux += 1
                continue
            p = P.get(str(m.get("tier_id"))) or {}
            vrais.append({"qui": N.get(m["user_id"], ""), "palier": p.get("name") or "", "prix": round((t.get("amount") or 0) / 100, 2) or p.get("price_eur") or 0, "arrete": bool(m.get("arret"))})
        return {"liste": sorted(vrais, key=lambda x: -x["prix"]), "total": round(sum(x["prix"] for x in vrais if not x["arrete"]), 2), "essais": faux}

    async def mouvements(essai):
        tx = {t["session_id"]: t async for t in db.payment_transactions.find({"payment_status": "paid"}, {"_id": 0, "session_id": 1, "kind": 1, "creation_id": 1, "tier_id": 1, "user_id": 1})}
        N, P = await noms({t.get("user_id") for t in tx.values()}), await paliers()
        faux = {"n": 0, "total": 0}
        titres = {c["id"]: c.get("title") or "" async for c in db.creations.find({}, {"_id": 0, "id": 1, "title": 1})}
        L = []
        async for x in db.revenus.find({"station": STATION.get()}, {"_id": 0}):
            if not essai and est_essai(x):  # jamais mêlé au vrai argent : dit à part
                faux["n"] += 1
                faux["total"] = round(faux["total"] + (int(x.get("brut") or 0) - int(x.get("brut_rembourse") or 0)) / 100, 2)
                continue
            brut = (int(x.get("brut") or 0) - int(x.get("brut_rembourse") or 0)) / 100
            if not brut and not x.get("stripe"):
                continue
            ref, src = str(x.get("ref") or ""), str(x.get("source") or "")
            t = tx.get(ref[3:]) if ref.startswith("cs:") else None
            k = "mois" if src.endswith("abonnement") else "soutien" if (t or {}).get("kind") == "soutien" else "oeuvres"
            part = (int(x.get("montant") or 0) - int(x.get("rembourse") or 0)) / 100 if src.startswith("commission") else 0
            frais = part + int(x.get("stripe") or 0) / 100
            d = _date(x.get("at"))
            if d:
                quoi = {"mois": "Soutien, chaque mois", "soutien": "Soutien, une fois"}.get(k) or titres.get(str((t or {}).get("creation_id") or "").split("#")[0]) or "Une œuvre"
                if k == "mois" and (P.get(str((t or {}).get("tier_id"))) or {}).get("name"):
                    quoi = f"Soutien, {P[str(t['tier_id'])]['name']}"
                L.append({"le": d.date().isoformat(), "genre": k, "quoi": quoi, "qui": N.get((t or {}).get("user_id"), "") if k == "mois" else "", "montant": round(brut, 2), "frais": round(frais, 2), "net": round(brut - frais, 2), **({} if "stripe" in x else {"avant": True})})
        async for v in db.visas.find({"demande.reglements.0": {"$exists": True}}, {"_id": 0, "user_name": 1, "demande": 1}):  # une commande retirée garde ses paiements
            for p in v["demande"]["reglements"]:
                L.append({"le": p["le"], "genre": "commandes", "quoi": v["demande"].get("titre") or "", "qui": v["user_name"], "montant": p["montant"], "frais": 0, "net": p["montant"]})
        L += ventes_stand((await db.atelier_modules.find_one({"id": "stand"}, {"_id": 0, "data": 1}) or {}).get("data"))
        return sorted(L, key=lambda x: x["le"], reverse=True), faux

    @r.get("/admin/chiffres")
    async def chiffres(annee: Optional[int] = Query(None, ge=2020, le=2100), _a=Depends(require_admin)):
        auj = datetime.now(PARIS).date()
        an = annee or auj.year
        essai = await en_essai()
        tout, faux = await mouvements(essai)
        if any(x.get("avant") for x in tout):
            asyncio.get_running_loop().create_task(completer())  # la prochaine lecture les aura
        mois = [{g: 0 for g in GENRES} for _ in range(12)]
        for x in tout:
            if x["le"][:4] == str(an):
                mois[int(x["le"][5:7]) - 1][x["genre"]] += x["net"]
        mois = [{g: round(v, 2) for g, v in m.items()} for m in mois]
        attendu, retard, encours = 0, 0, 0
        async for v in db.visas.find({"demande.etat": {"$in": ["encours", "livree"]}, "statut": "actif"}, {"_id": 0, "demande": 1}):
            d = v["demande"]
            attendu += max(0, (d.get("montant") or 0) - sum(p["montant"] for p in d.get("reglements") or []))
            encours += d["etat"] == "encours"
            retard += bool(d["etat"] == "encours" and d.get("echeance") and d["echeance"] < auj.isoformat())
        A = [x for x in tout if x["le"][:4] == str(an)]
        par = {}
        for x in A:
            k = (x["genre"], x["quoi"])
            par[k] = par.get(k, 0) + x["net"]
        prec = f"{auj.year - (auj.month == 1)}-{(auj.month - 2) % 12 + 1:02d}"
        som = lambda p: round(sum(x["net"] for x in tout if x["le"].startswith(p)), 2)  # noqa: E731
        return {"annee": an, "essai": essai, "essais": faux, "soutiens": await soutiens(essai), "annees": sorted({int(x["le"][:4]) for x in tout} | {auj.year}, reverse=True), "mois": mois, "total": round(sum(x["net"] for x in A), 2), "paye": round(sum(x["montant"] for x in A), 2), "sans_frais": sum(1 for x in A if x.get("avant")), "frais": round(sum(x["frais"] for x in A), 2),
                "ce_mois": som(auj.isoformat()[:7]), "mois_avant": som(prec), "attendu": round(attendu, 2), "encours": encours, "retard": retard,
                "meilleurs": [{"genre": k[0], "quoi": k[1], "montant": round(v, 2)} for k, v in sorted(par.items(), key=lambda z: -z[1])[:5] if v > 0], "mouvements": A[:2000]}

    @r.get("/admin/calendrier")
    async def calendrier(_a=Depends(require_admin)):
        E = []

        def poser(at, **x):
            d = _date(at)
            if d:
                E.append({"le": d.date().isoformat(), "heure": d.strftime("%H:%M") if "T" in str(at) else "", **x})
        proj = {"_id": 0, "id": 1, "title": 1, "sort_le": 1, "sorti_le": 1, "brouillon": 1, "coming_soon": 1, "updated_at": 1}
        for k in ("chapters", "episodes", "tracks"):
            proj.update({f"{k}.id": 1, f"{k}.title": 1, f"{k}.release_at": 1})
        async for c in db.creations.find({}, proj):
            base = {"cid": c["id"], "oeuvre": c.get("title") or "", "v": str(c.get("updated_at") or "")}
            if c.get("sort_le") or c.get("sorti_le"):
                poser(c.get("sort_le") or c.get("sorti_le"), genre="oeuvre", titre=c.get("title") or "", **base)
            for k, u in (("chapters", "Chapitre"), ("episodes", "Épisode"), ("tracks", "Titre")):
                for i, x in enumerate(c.get(k) or []):
                    if x.get("release_at"):
                        poser(x["release_at"], genre="suite", titre=(x.get("title") or f"{u} {i + 1}")[:120], **base)
        datees = {e["cid"] for e in E if e["genre"] == "oeuvre"}
        async for a in db.roadmap.find({}, {"_id": 0, "poster": 0}):
            if a.get("creation_id") in datees:
                continue  # la date de l'œuvre fait foi
            j = a.get("release_date") if a.get("date_type") == "exact" else a.get("approx_date")
            x = dict(genre="annonce", titre=a.get("title") or "", id=a["id"], cid="", oeuvre="", v="", periode=(a.get("approx_label") or "") if a.get("date_type") != "exact" else "")
            poser(j, **x) if j and _date(j) else E.append({"le": "", "heure": "", **x})
        async for v in db.visas.find({"demande.echeance": {"$gt": ""}, "demande.etat": "encours", "statut": "actif"}, {"_id": 0, "id": 1, "user_name": 1, "demande": 1}):
            poser(v["demande"]["echeance"], genre="commande", titre=f"{v['demande'].get('titre') or 'Commande'}, {v['user_name']}", id=v["id"], cid="", oeuvre="", v="")
        return sorted(E, key=lambda e: (e["le"], e["heure"]))

    return r
