"""Ce qu'on nous dit, à travers l'Équipe : quand quelqu'un répond une pique qui vise le site (« ton site est mal optimisé »),
la remarque remonte ici, anonyme. Rien de libre : seulement une clé prise dans une liste fermée, comptée par jour.
Aucune donnée personnelle (ni compte, ni adresse IP stockée) ; un plafond par adresse contre le bourrage."""
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

RETOURS = {
    "site.lent": "Le site rame, il est mal optimisé",
    "site.perdu": "On ne trouve rien, c'est confus",
    "site.trop": "Trop de bulles, trop de monde qui parle",
    "site.cher": "Les artefacts sont trop chers pour ce que c'est",
    "site.pub": "Les sélections ressemblent à de la publicité",
}


class RetourIn(BaseModel):
    k: str = Field(min_length=3, max_length=40)


def build_retours_equipe(db, require_plateforme, rate_limit):
    r = APIRouter()

    @r.post("/equipe/retour")
    async def retour(body: RetourIn, request: Request):
        rate_limit(request, "eq-retour", 10, 3600)
        if body.k not in RETOURS:
            raise HTTPException(400, "Retour inconnu")
        jour = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        await db.eq_retours.update_one({"k": body.k, "jour": jour}, {"$inc": {"n": 1}}, upsert=True)
        return {"ok": True}

    @r.get("/admin/equipe/retours")
    async def liste(_a=Depends(require_plateforme)):
        depuis = (datetime.now(timezone.utc) - timedelta(days=60)).strftime("%Y-%m-%d")
        tot = {}
        async for d in db.eq_retours.find({"jour": {"$gte": depuis}}, {"_id": 0}):
            t = tot.setdefault(d["k"], {"k": d["k"], "texte": RETOURS.get(d["k"], d["k"]), "n": 0, "semaine": 0})
            t["n"] += d.get("n", 0)
            if d["jour"] >= (datetime.now(timezone.utc) - timedelta(days=7)).strftime("%Y-%m-%d"):
                t["semaine"] += d.get("n", 0)
        return sorted(tot.values(), key=lambda x: -x["n"])

    return r
