# Les finances de la plateforme : les commissions sur les ventes des créateurs, le registre des revenus,
# les seuils de la micro-entreprise et les alertes.
#
# Le montage (décidé le 9 décembre 2026) : le créateur est le vendeur. Il encaisse sur SON compte Stripe
# (Stripe Connect, compte « Standard », paiement direct) ; Station Nexus prélève sa commission au passage
# (frais d'application) et ne déclare que cette commission. La Station de l'exploitant (la première) encaisse
# sur le compte de la plateforme : ses ventes sont entièrement à lui.
#
# Le registre (collection commune « revenus ») : une ligne par revenu, identifiée par sa référence Stripe
# (jamais deux fois la même), avec ce qui a été remboursé. Tout se recalcule à partir de lui.
import asyncio
import re
import uuid
from datetime import date, datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from tenancy import STATION, DEFAULT_STATION

SOURCES = {
    "commission_vente": ("Commissions sur les ventes", "services"),
    "commission_abonnement": ("Commissions sur les abonnements", "services"),
    "shop": ("Nexus Shop", "services"),
    "propre_vente": ("Tes ventes (ta Station)", "services"),
    "propre_abonnement": ("Tes abonnements (ta Station)", "services"),
}
# Seuils 2026 vérifiés le 9 décembre 2026 (franchise de TVA, article 293 B du CGI ; plafonds du régime micro).
# Modifiables dans la tour : ils changent par la loi de finances.
DEFAUT = {
    "commission_vente": 12.0, "commission_abonnement": 12.0, "part_shop": 100.0,
    "seuils": {"tva_services": 37500, "tva_services_majore": 41250, "micro_services": 83600,
               "tva_ventes": 85000, "tva_ventes_majore": 93500, "micro_ventes": 203100},
    "seuils_verifies": "9 décembre 2026",
    "taux_cotisations": None,      # en %, à remplir par toi (selon ton activité et le versement libératoire)
    "periodicite": "mensuelle",    # déclaration Urssaf : mensuelle ou trimestrielle
    "alerte_pct": 80,
}


def _now():
    return datetime.now(timezone.utc)


def config_propre(c: dict) -> dict:
    out = {**DEFAUT, **{k: v for k, v in (c or {}).items() if k in DEFAUT}}
    out["seuils"] = {**DEFAUT["seuils"], **{k: v for k, v in ((c or {}).get("seuils") or {}).items() if k in DEFAUT["seuils"]}}
    return out


def _valider(body: dict) -> dict:
    if not isinstance(body, dict):
        raise HTTPException(422, "Format invalide")
    out = {}
    for k in ("commission_vente", "commission_abonnement", "part_shop"):
        if k in body:
            try:
                v = float(body[k])
            except (TypeError, ValueError):
                raise HTTPException(422, f"Nombre attendu : {k}")
            if not 0 <= v <= (100 if k == "part_shop" else 50):
                raise HTTPException(422, f"Hors limites : {k}")
            out[k] = round(v, 2)
    if "taux_cotisations" in body:
        v = body["taux_cotisations"]
        if v in (None, ""):
            out["taux_cotisations"] = None
        else:
            try:
                v = float(v)
            except (TypeError, ValueError):
                raise HTTPException(422, "Taux de cotisations invalide")
            if not 0 <= v <= 60:
                raise HTTPException(422, "Taux de cotisations hors limites")
            out["taux_cotisations"] = round(v, 2)
    if "periodicite" in body:
        if body["periodicite"] not in ("mensuelle", "trimestrielle"):
            raise HTTPException(422, "Périodicité inconnue")
        out["periodicite"] = body["periodicite"]
    if "alerte_pct" in body:
        try:
            v = int(body["alerte_pct"])
        except (TypeError, ValueError):
            raise HTTPException(422, "Seuil d'alerte invalide")
        if not 50 <= v <= 99:
            raise HTTPException(422, "Seuil d'alerte hors limites (50 à 99 %)")
        out["alerte_pct"] = v
    if "seuils" in body:
        s = body["seuils"]
        if not isinstance(s, dict):
            raise HTTPException(422, "Seuils invalides")
        propre = {}
        for k in DEFAUT["seuils"]:
            if k in s:
                try:
                    v = int(float(s[k]))
                except (TypeError, ValueError):
                    raise HTTPException(422, f"Seuil invalide : {k}")
                if not 1000 <= v <= 10_000_000:
                    raise HTTPException(422, f"Seuil hors limites : {k}")
                propre[k] = v
        out["seuils"] = propre
    if "seuils_verifies" in body:
        out["seuils_verifies"] = re.sub(r"[<>\x00-\x1f]", "", str(body["seuils_verifies"]))[:40]
    return out


def est_essai(x: dict) -> bool:
    """Un paiement fait avec les clés d'essai de Stripe : aucun vrai argent. Sa référence le dit (cs_test_), ou Stripe l'a dit (essai)."""
    return x.get("essai") is True or str(x.get("ref") or "").startswith("cs:cs_test_")


def fee_de(montant_cents: int, pct: float) -> int:
    """La commission en centimes, jamais nulle ni égale au prix (Stripe l'exige strictement inférieure)."""
    f = int(round(montant_cents * (pct or 0) / 100))
    return max(0, min(f, montant_cents - 1)) if montant_cents > 1 else 0


async def enregistrer(db, source: str, montant: int, brut: int, ref: str, station: str = "", at: Optional[str] = None, extra: Optional[dict] = None) -> bool:
    """Une ligne au registre. Idempotent par référence (un webhook peut arriver deux fois)."""
    if source not in SOURCES or not ref:
        return False
    if await db.revenus.find_one({"ref": ref}, {"_id": 1}):
        return False
    t = at or _now().isoformat()
    await db.revenus.insert_one({"id": uuid.uuid4().hex, "ref": ref, "source": source, "montant": int(montant), "brut": int(brut),
                                 "rembourse": 0, "brut_rembourse": 0, "station": station or STATION.get(), "at": t, "annee": int(t[:4]),
                                 "mois": int(t[5:7]), **(extra or {})})
    return True


async def rembourser(db, ref: str, montant_rembourse: int, brut_rembourse: int = 0):
    await db.revenus.update_one({"ref": ref}, {"$set": {"rembourse": int(montant_rembourse), "brut_rembourse": int(brut_rembourse)}})


def _jour_de_depassement(cumul_par_jour: list, seuil: float):
    for j, v in cumul_par_jour:
        if v >= seuil:
            return j
    return None


def bilan(lignes: list, cfg: dict, annee: int, aujourdhui: Optional[date] = None) -> dict:
    """Tout le calcul de la tour, sans base : testable tel quel."""
    auj = aujourdhui or _now().date()
    par_source = {k: 0 for k in SOURCES}
    par_mois = [{k: 0 for k in SOURCES} for _ in range(12)]
    par_station = {}
    brut_createurs = 0
    jours = {}
    for x in lignes:
        if x.get("annee") != annee:
            continue
        net = int(x.get("montant", 0)) - int(x.get("rembourse", 0))
        src = x.get("source")
        if src not in SOURCES:
            continue
        par_source[src] += net
        m = int(x.get("mois", 1)) - 1
        par_mois[m][src] += net
        st = x.get("station") or ""
        p = par_station.setdefault(st, {"station": st, "brut": 0, "revenu": 0, "ventes": 0})
        b = int(x.get("brut", 0)) - int(x.get("brut_rembourse", 0))
        p["brut"] += b
        p["revenu"] += net
        p["ventes"] += 1
        if src.startswith("commission"):
            brut_createurs += b
        j = (x.get("at") or "")[:10]
        jours[j] = jours.get(j, 0) + net
    # cumul jour par jour (pour la date de dépassement)
    cumul, c = [], 0
    for j in sorted(jours):
        c += jours[j]
        cumul.append((j, c))
    total = sum(par_source.values())  # en centimes ; toutes les sources sont des prestations de services
    debut = date(annee, 1, 1)
    fin = date(annee, 12, 31)
    ecoules = max(1, ((min(auj, fin) - debut).days + 1)) if auj >= debut else 1
    rythme = total / ecoules  # centimes par jour
    projection = int(rythme * ((fin - debut).days + 1)) if annee == auj.year else total
    S = cfg["seuils"]
    seuils = []
    for k, t, d in (("tva_services", "Franchise de TVA", "Au-delà, la TVA est due à partir du 1er janvier suivant (si tu restes sous le seuil majoré)."),
                    ("tva_services_majore", "Seuil majoré de TVA", "Au-delà, la TVA est due dès le jour du dépassement."),
                    ("micro_services", "Plafond de la micro-entreprise", "Dépassé deux années de suite, tu quittes le régime micro.")):
        seuil_c = int(S[k]) * 100
        pct = round(total * 100 / seuil_c, 1) if seuil_c else 0
        depasse = _jour_de_depassement(cumul, seuil_c)
        prevu = None
        if not depasse and rythme > 0 and annee == auj.year:
            n = seuil_c / rythme  # jours depuis le 1er janvier ; au-delà de l'année, pas de date
            prevu = (debut + timedelta(days=int(n))).isoformat() if n <= (fin - debut).days else None
        etat = "depasse" if total >= seuil_c else "alerte" if pct >= cfg["alerte_pct"] else "ok"
        seuils.append({"k": k, "t": t, "d": d, "seuil": int(S[k]), "pct": pct, "etat": etat, "depasse_le": depasse, "prevu_le": prevu})
    # le scénario prudent : si l'administration te tenait pour le vendeur des œuvres numériques des créateurs
    risque = total + brut_createurs - par_source["commission_vente"] - par_source["commission_abonnement"]
    seuil_tva = int(S["tva_services"]) * 100
    scenario = {"total": risque, "pct": round(risque * 100 / seuil_tva, 1) if seuil_tva else 0,
                "etat": "depasse" if risque >= seuil_tva else "alerte" if risque * 100 >= seuil_tva * cfg["alerte_pct"] else "ok"}
    # cotisations estimées, par période de déclaration
    taux = cfg.get("taux_cotisations")
    periodes = []
    if cfg["periodicite"] == "trimestrielle":
        for q in range(4):
            ca = sum(sum(par_mois[m].values()) for m in range(q * 3, q * 3 + 3))
            periodes.append({"t": f"T{q + 1}", "ca": ca, "cotisations": int(ca * taux / 100) if taux is not None else None})
    else:
        noms = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
        for m in range(12):
            ca = sum(par_mois[m].values())
            periodes.append({"t": noms[m], "ca": ca, "cotisations": int(ca * taux / 100) if taux is not None else None})
    return {"annee": annee, "total": total, "projection": projection, "rythme_jour": int(rythme), "par_source": par_source,
            "par_mois": par_mois, "par_station": sorted(par_station.values(), key=lambda p: -p["revenu"]), "brut_createurs": brut_createurs,
            "seuils": seuils, "scenario_tva": scenario, "periodes": periodes,
            "sources": {k: v[0] for k, v in SOURCES.items()}}


def stripe_reel() -> bool:
    import stripe
    return bool(re.match(r"^(sk|rk)_live_", stripe.api_key or ""))


async def lignes_de(db, annee: int) -> list:
    """Le registre d'une année. Une fois la vraie clé posée, les essais n'y comptent plus : ils fausseraient les seuils et la déclaration."""
    reel = stripe_reel()
    return [x async for x in db.revenus.find({"annee": annee}, {"_id": 0}) if not (reel and est_essai(x))]


def build_finances(db, require_plateforme, require_admin, get_current_user, site_url):
    import stripe
    r = APIRouter()

    async def cfg():
        return config_propre(await db.finances_config.find_one({"_id": "plateforme"}, {"_id": 0}) or {})

    # ---- public : les commissions en vigueur (le créateur doit les connaître avant de vendre)
    @r.get("/finances/commissions")
    async def commissions():
        c = await cfg()
        return {"commission_vente": c["commission_vente"], "commission_abonnement": c["commission_abonnement"]}

    # ---- la tour
    @r.get("/admin/finances")
    async def finances(annee: Optional[int] = None, _a=Depends(require_plateforme)):
        a = annee or _now().year
        if not 2020 <= a <= 2100:
            raise HTTPException(422, "Année invalide")
        c = await cfg()
        lignes = await lignes_de(db, a)
        b = bilan(lignes, c, a)
        noms = {s["slug"]: s.get("nom") or s["slug"] async for s in db.stations.find({}, {"_id": 0, "slug": 1, "nom": 1})}
        for p in b["par_station"]:
            p["nom"] = noms.get(p["station"], p["station"]) if p["station"] != DEFAULT_STATION else "Ta Station"
        comptes = [{"slug": s["slug"], "nom": s.get("nom") or s["slug"], "pret": bool((s.get("stripe_compte") or {}).get("pret"))}
                   async for s in db.stations.find({"ouverte": True, "slug": {"$ne": DEFAULT_STATION}}, {"_id": 0, "slug": 1, "nom": 1, "stripe_compte": 1})]
        alertes = [x async for x in db.finances_alertes.find({"annee": a}, {"_id": 0}).sort("at", -1).limit(20)]
        annees = sorted({x for x in await db.revenus.distinct("annee")} | {a}, reverse=True)
        return {**b, "config": c, "comptes": comptes, "alertes": alertes, "annees": annees}

    @r.put("/admin/finances/config")
    async def finances_config(body: dict, _a=Depends(require_plateforme)):
        propre = _valider(body)
        cur = await db.finances_config.find_one({"_id": "plateforme"}, {"_id": 0}) or {}
        if "seuils" in propre:
            propre["seuils"] = {**(cur.get("seuils") or {}), **propre["seuils"]}
        await db.finances_config.update_one({"_id": "plateforme"}, {"$set": {**propre, "maj": _now().isoformat()}}, upsert=True)
        return await cfg()

    # ---- le créateur : recevoir ses paiements (Stripe Connect, compte Standard)
    @r.get("/paiements/compte")
    async def mon_compte(_a=Depends(require_admin)):
        st = STATION.get()
        c = await cfg()
        if st == DEFAULT_STATION:
            return {"plateforme": True, **{k: c[k] for k in ("commission_vente", "commission_abonnement")}}
        fiche = await db.stations.find_one({"slug": st}, {"_id": 0, "stripe_compte": 1}) or {}
        sc = fiche.get("stripe_compte") or {}
        if sc.get("id") and not sc.get("pret"):
            try:
                acc = await asyncio.to_thread(stripe.Account.retrieve, sc["id"])
                pret = bool(acc.get("charges_enabled"))
                if pret:
                    await db.stations.update_one({"slug": st}, {"$set": {"stripe_compte.pret": True}})
                sc = {**sc, "pret": pret, "envoye": bool(acc.get("details_submitted"))}
            except Exception:  # noqa: BLE001
                pass
        return {"plateforme": False, "ouvert": bool(sc.get("id")), "pret": bool(sc.get("pret")), "envoye": bool(sc.get("envoye")),
                "commission_vente": c["commission_vente"], "commission_abonnement": c["commission_abonnement"]}

    @r.post("/paiements/compte")
    async def ouvrir_compte(body: dict, u=Depends(require_admin)):
        st = STATION.get()
        if st == DEFAULT_STATION:
            raise HTTPException(400, "La première Station encaisse sur le compte de la plateforme")
        retour = str((body or {}).get("retour") or "").strip()
        base = site_url().rstrip("/")
        if not retour.startswith(base + "/"):
            retour = f"{base}/{st}/parametres"
        fiche = await db.stations.find_one({"slug": st}, {"_id": 0, "stripe_compte": 1}) or {}
        acc_id = (fiche.get("stripe_compte") or {}).get("id")
        try:
            if not acc_id:
                acc = await asyncio.to_thread(stripe.Account.create, type="standard", country="FR", email=u.get("email") or None,
                                            metadata={"station": st, "managed_by": "stationexus"})
                acc_id = acc["id"]
                await db.stations.update_one({"slug": st}, {"$set": {"stripe_compte": {"id": acc_id, "pret": False, "cree": _now().isoformat()}}})
            lien = await asyncio.to_thread(stripe.AccountLink.create, account=acc_id, refresh_url=retour, return_url=retour, type="account_onboarding")
        except stripe.error.StripeError as e:
            raise HTTPException(502, f"Stripe : {getattr(e, 'user_message', None) or 'indisponible'}")
        return {"url": lien["url"]}

    return r, cfg


async def compte_de_station(db, st: str) -> Optional[str]:
    """Le compte Stripe d'une Station hébergée, s'il peut encaisser."""
    fiche = await db.stations.find_one({"slug": st, "ouverte": True}, {"_id": 0, "stripe_compte": 1}) or {}
    sc = fiche.get("stripe_compte") or {}
    return sc.get("id") if sc.get("pret") else None


async def station_de_compte(db, acc_id: str) -> Optional[str]:
    if not acc_id or not re.fullmatch(r"acct_[A-Za-z0-9]{6,40}", acc_id):
        return None
    f = await db.stations.find_one({"stripe_compte.id": acc_id}, {"_id": 0, "slug": 1})
    return (f or {}).get("slug")


async def verifier_alertes(db, cfg: dict, notifier):
    """Une fois par jour : prévenir (une seule fois par seuil, par niveau et par année) quand un seuil approche ou est dépassé."""
    a = _now().year
    lignes = await lignes_de(db, a)
    b = bilan(lignes, cfg, a)
    euros = lambda c: f"{c / 100:,.0f} €".replace(",", " ")  # noqa: E731
    msgs = [(s["k"], s["etat"], s["t"], s["pct"], s["seuil"]) for s in b["seuils"] if s["etat"] != "ok"]
    if b["scenario_tva"]["etat"] != "ok":
        msgs.append(("scenario_tva", b["scenario_tva"]["etat"], "Scénario prudent (TVA sur les ventes des créateurs)", b["scenario_tva"]["pct"], cfg["seuils"]["tva_services"]))
    for k, etat, t, pct, seuil in msgs:
        cle = f"{a}:{k}:{etat}"
        if await db.finances_alertes.find_one({"cle": cle}, {"_id": 1}):
            continue
        texte = (f"{t} : {pct} % atteints ({euros(b['total'])} sur {seuil:,} €).".replace(",", " ")
                 if k != "scenario_tva" else f"{t} : {pct} % du seuil de TVA de {seuil:,} €.".replace(",", " "))
        await db.finances_alertes.insert_one({"cle": cle, "annee": a, "k": k, "etat": etat, "texte": texte, "at": _now().isoformat()})
        try:
            await notifier(("Seuil dépassé — " if etat == "depasse" else "Seuil en approche — ") + t, texte)
        except Exception:  # noqa: BLE001
            pass
