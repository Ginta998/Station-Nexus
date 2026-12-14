# Le Nexus Shop côté serveur : sa configuration publique (ce que l'admin a réglé) et les avis des créateurs.
# Sécurité : l'admin seul modifie le Shop (via /atelier/config, réservé) ; les codes promo ne sortent jamais en clair
# (seule leur empreinte est publique) ; un avis demande un compte, un seul par personne et par article, sans HTML,
# et le nom affiché est le prénom du profil, jamais l'e-mail.
import hashlib
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel, Field

ITEM_RE = re.compile(r"^[a-z0-9-]{2,24}$")
TAG_RE = re.compile(r"<[^>]*>")
URL_RE = re.compile(r"^https?://[^\s<>\"']{3,500}$")
COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
CATS = {"ecrire", "image", "son", "video", "public", "orga", "detente", "autre"}


def _now():
    return datetime.now(timezone.utc).isoformat()


def _txt(v: Any, n: int) -> str:
    # sans balise, et sans aucun chevron : un « <img » laissé ouvert pourrait se refermer sur le HTML qui suit
    return re.sub(r"[<>]", "", TAG_RE.sub("", str(v or ""))).replace("\x00", "").strip()[:n]


def _ids(v: Any, n: int = 200) -> List[str]:
    return list(dict.fromkeys(x for x in (v or []) if isinstance(x, str) and ITEM_RE.match(x)))[:n]


OBS_ID = re.compile(r"^[a-z0-9-]{4,40}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}(T[\d:.]{5,15}Z?)?$")


def clean_observations(raw: Any) -> List[Dict[str, Any]]:
    """Les observations de l'admin sur les artefacts et prototypes (correctifs, améliorations). Rien d'autre ne passe."""
    if not isinstance(raw, list):
        raise HTTPException(400, "Observations invalides")
    out, seen = [], set()
    for o in raw[:500]:
        if not isinstance(o, dict):
            continue
        oid, cible = str(o.get("id") or ""), str(o.get("cible") or "")
        txt = _txt(o.get("t"), 1200)
        if not OBS_ID.match(oid) or oid in seen or not ITEM_RE.match(cible) or not txt:
            continue
        seen.add(oid)
        d = str(o.get("d") or "")
        out.append({"id": oid, "cible": cible, "k": "fix" if o.get("k") == "fix" else "idee", "t": txt,
                    "d": d if DATE_RE.match(d) else "", "fait": bool(o.get("fait")), "src": "elise" if o.get("src") == "elise" else ""})
    return out


def clean_elise(raw: Any) -> Dict[str, Any]:
    """Ce qu'Élise a déjà proposé : gardé ou « pas maintenant » (avec la date), pour ne pas se répéter."""
    if not isinstance(raw, dict):
        raise HTTPException(400, "Réglage d'Élise invalide")
    vu = {}
    for k, v in list((raw.get("vu") or {}).items())[:400]:
        if OBS_ID.match(str(k)) and isinstance(v, str) and DATE_RE.match(v):
            vu[str(k)] = v
    return {"vu": vu}


def clean_shop(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Nettoie la configuration du Shop envoyée par l'admin (rien d'autre ne passe)."""
    if not isinstance(raw, dict):
        raise HTTPException(400, "Configuration du Shop invalide")
    out: Dict[str, Any] = {"hidden": _ids(raw.get("hidden")), "featured": _ids(raw.get("featured"), 12), "nw": _ids(raw.get("nw"), 40)}
    sale = {}
    for k, v in (raw.get("sale") or {}).items():
        if ITEM_RE.match(str(k)) and isinstance(v, (int, float)) and 0 < v < 100:
            sale[k] = int(v)
    out["sale"] = dict(list(sale.items())[:200])
    items = []
    for it in (raw.get("items") or [])[:60]:
        if not isinstance(it, dict):
            continue
        iid = str(it.get("id") or "")
        if not ITEM_RE.match(iid):
            continue
        url = str(it.get("url") or "").strip()
        img = str(it.get("img") or "").strip()
        pr = it.get("pr")
        items.append({
            "id": iid, "n": _txt(it.get("n"), 60) or "Article", "d": _txt(it.get("d"), 600), "k": it.get("k") if it.get("k") in CATS else "autre",
            "pr": round(float(pr), 2) if isinstance(pr, (int, float)) and 0 <= pr < 1000 else 0,
            "url": url if URL_RE.match(url) or re.match(r"^/[\w\-/?=&#.]{0,300}$", url) else "",
            "img": img if URL_RE.match(img) or re.match(r"^/api/atelier-files/[\w-]{8,64}$", img) else "",
            "j": _txt(it.get("j"), 2), "c": it.get("c") if COLOR_RE.match(str(it.get("c") or "")) else "#7c5cff",
        })
    out["items"] = items
    promos = []
    for p in (raw.get("promos") or [])[:30]:
        if not isinstance(p, dict):
            continue
        pct = p.get("pct")
        if not isinstance(pct, (int, float)) or not 0 < pct < 100:
            continue
        code = re.sub(r"[^A-Z0-9-]", "", str(p.get("code") or "").upper())[:24]
        h = str(p.get("h") or "")
        if code:
            h = hashlib.sha256(code.encode()).hexdigest()
        if not re.fullmatch(r"[0-9a-f]{64}", h):
            continue
        until = str(p.get("until") or "")[:10]
        promos.append({"h": h, "pct": int(pct), "until": until if re.fullmatch(r"\d{4}-\d{2}-\d{2}", until) else "", "label": _txt(p.get("label"), 40)})
    out["promos"] = promos
    radio = []
    for t in ((raw.get("trial") or {}).get("radio") or [])[:12]:
        if not isinstance(t, dict):
            continue
        u = str(t.get("url") or "").strip()
        if not re.match(r"^https://(www\.)?(youtube\.com/(watch\?v=|playlist\?list=)|youtu\.be/)[\w\-=&?]{6,200}$", u):
            continue
        radio.append({"title": _txt(t.get("title"), 60) or "Playlist", "url": u})
    alex = [x for x in ((raw.get("trial") or {}).get("alex") or []) if isinstance(x, str) and re.fullmatch(r"[a-z0-9-]{2,40}", x)][:3]
    out["trial"] = {"radio": radio, "alex": list(dict.fromkeys(alex))}
    # l'état de chaque artefact : en maintenance ou indisponible (l'admin décide), avec un mot pour le public
    etat = {}
    for k, v in (raw.get("etat") or {}).items():
        if ITEM_RE.match(str(k)) and isinstance(v, dict) and v.get("s") in ("maintenance", "indispo"):
            etat[k] = {"s": v["s"], "msg": _txt(v.get("msg"), 200)}
    out["etat"] = dict(list(etat.items())[:100])
    # le registre des mises à jour ajoutées par l'admin (en plus de celles livrées avec le Shop)
    maj = {}
    for k, L in (raw.get("maj") or {}).items():
        if not ITEM_RE.match(str(k)) or not isinstance(L, list):
            continue
        rows = []
        for x in L[:30]:
            if isinstance(x, (list, tuple)) and len(x) == 3:
                v, d, t = (str(x[0])[:12], str(x[1])[:10], _txt(x[2], 400))
                if re.fullmatch(r"\d+(\.\d+){0,2}", v) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", d) and t:
                    rows.append([v, d, t])
        if rows:
            maj[k] = rows
    out["maj"] = dict(list(maj.items())[:100])
    # la fiche de chaque artefact (atelier d'Élise) : une description et une image à la place de l'étiquette
    fiche = {}
    for k, v in (raw.get("fiche") or {}).items():
        if not ITEM_RE.match(str(k)) or not isinstance(v, dict):
            continue
        d = _txt(v.get("d"), 600)
        acc = _txt(v.get("p"), 140)
        img = str(v.get("img") or "").strip()
        img = img if URL_RE.match(img) or re.match(r"^/api/atelier-files/[\w-]{8,64}$", img) else ""
        if d or img or acc:
            fiche[k] = {"p": acc, "d": d, "img": img}
    out["fiche"] = dict(list(fiche.items())[:100])
    # l'album qui joue dans le Shop : une clé d'album de la Station (Paramètres › Son), ou rien (celui du Shop)
    alb = raw.get("album")
    out["album"] = alb if isinstance(alb, str) and re.fullmatch(r"[a-z0-9-]{1,40}", alb) else ""
    return out


class ReviewIn(BaseModel):
    item: str = Field(min_length=2, max_length=24)
    rating: int = Field(ge=1, le=5)
    text: str = Field(default="", max_length=2000)


def build_shop_router(db, get_current_user, rate_limit) -> APIRouter:
    r = APIRouter()

    @r.get("/shop")
    async def shop_public():
        c = await db.atelier_config.find_one({"_id": "main"}, {"_id": 0, "shop": 1, "shop_prices": 1}) or {}
        s = c.get("shop") or {}
        return {"prices": c.get("shop_prices") or {}, "hidden": s.get("hidden", []), "featured": s.get("featured", []), "nw": s.get("nw", []),
                "sale": s.get("sale", {}), "items": s.get("items", []),
                "promos": [{"h": p["h"], "pct": p["pct"], "until": p.get("until", ""), "label": p.get("label", "")} for p in s.get("promos", [])],
                "trial": s.get("trial", {"radio": []}), "etat": s.get("etat", {}), "maj": s.get("maj", {})}

    @r.get("/shop/reviews/summary")
    async def reviews_summary():
        # pour les cartes du Shop : la note moyenne, le nombre d'avis et le dernier mot laissé (prénom seulement)
        out: Dict[str, Any] = {}
        docs = await db.shop_reviews.find({}, {"_id": 0, "item": 1, "rating": 1, "text": 1, "name": 1, "created_at": 1}).sort("created_at", -1).to_list(2000)
        for d in docs:
            it = d.get("item")
            if not isinstance(it, str) or not ITEM_RE.match(it):
                continue
            o = out.setdefault(it, {"n": 0, "sum": 0, "last": None})
            o["n"] += 1
            o["sum"] += int(d.get("rating") or 0)
            if o["last"] is None and d.get("text"):
                o["last"] = {"name": d.get("name") or "Créateur", "text": str(d.get("text"))[:160]}
        return {k: {"n": v["n"], "avg": round(v["sum"] / v["n"], 2), "last": v["last"]} for k, v in out.items()}

    @r.get("/shop/reviews")
    async def reviews(item: str):
        if not ITEM_RE.match(item or ""):
            raise HTTPException(400, "Article inconnu")
        docs = await db.shop_reviews.find({"item": item}, {"_id": 0, "user_id": 0}).sort("created_at", -1).to_list(100)
        return docs

    @r.post("/shop/reviews", status_code=201)
    async def post_review(body: ReviewIn, request: Request, authorization: str = Header(None)):
        rate_limit(request, "shop-review", 8, 3600)
        user = await get_current_user(authorization)
        if not ITEM_RE.match(body.item):
            raise HTTPException(400, "Article inconnu")
        name = _txt((user.get("name") or "").split(" ")[0], 30) or "Créateur"
        doc = {"item": body.item, "rating": body.rating, "text": _txt(body.text, 600), "name": name, "updated_at": _now()}
        old = await db.shop_reviews.find_one({"item": body.item, "user_id": user["id"]}, {"_id": 0, "id": 1})
        if old:
            await db.shop_reviews.update_one({"id": old["id"]}, {"$set": doc})
            rid = old["id"]
        else:
            rid = str(uuid.uuid4())
            await db.shop_reviews.insert_one({**doc, "id": rid, "user_id": user["id"], "created_at": _now()})
        out = await db.shop_reviews.find_one({"id": rid}, {"_id": 0, "user_id": 0})
        return out

    @r.delete("/shop/reviews/{rid}")
    async def del_review(rid: str, authorization: str = Header(None)):
        user = await get_current_user(authorization)
        if not re.fullmatch(r"[\w-]{8,64}", rid or ""):
            raise HTTPException(400, "Avis inconnu")
        q = {"id": rid} if user.get("is_admin") else {"id": rid, "user_id": user["id"]}
        res = await db.shop_reviews.delete_one(q)
        if not res.deleted_count:
            raise HTTPException(404, "Avis introuvable")
        return {"ok": True}

    return r
