"""Atelier Nexus — espace de création privé (admin uniquement)."""
import io
import json
import re
from urllib.parse import unquote
import uuid
import statistics
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request

from themes import depart_leger
from fastapi.responses import Response
from pydantic import BaseModel, Field

KINDS = {"note", "scene", "character", "place", "lore", "event", "document", "inspiration", "file"}
MAX_FILE = 250 * 1024 * 1024
# 18 déc. (test « Malik ») : les garde-fous contre l'abus de l'Atelier, par Station
QUOTA_FICHIERS = 8 * 1024 ** 3      # 8 Go de fichiers d'Atelier par Station
MAX_ELEMENTS = 60_000               # éléments (notes, fiches, chapitres…) par Station
MAX_FIELDS = 1_000_000              # taille des champs libres d'un élément (JSON)
_RYTHME = {}
def _exempte() -> bool:
    """La Station de Brichel (la première, DEFAULT_STATION) n'a ni quota ni rythme : décision du 18 déc. 2026."""
    from tenancy import STATION as _ST, DEFAULT_STATION as _DEF
    try: return _ST.get() == _DEF
    except Exception: return False
def _rythme(cle: str, limite: int, fenetre: int):
    """Un rythme raisonnable par Station : au-delà, on souffle (429), rien n'est perdu."""
    import time
    from tenancy import STATION as _ST
    if _exempte(): return
    try: st = _ST.get()
    except Exception: st = "?"
    k = f"{cle}:{st}"; t = time.time()
    L = [x for x in _RYTHME.get(k, []) if t - x < fenetre]
    if len(L) >= limite:
        raise HTTPException(429, "Doucement : beaucoup d'actions d'un coup. Réessaie dans quelques minutes.")
    L.append(t); _RYTHME[k] = L
    if len(_RYTHME) > 20000:
        for kk in [kk for kk, v in _RYTHME.items() if not v or t - v[-1] > 3600]: _RYTHME.pop(kk, None)
import asyncio as _asyncio
_ENVOIS = _asyncio.Semaphore(4)     # pas plus de 4 gros fichiers lus en même temps (la mémoire du serveur)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class UniverseIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    kanji: str = ""
    color: str = ""
    cover: str = ""
    description: str = ""
    creation_ids: List[str] = []
    order: int = 0
    group: str = ""
    pinned: bool = False


class ItemIn(BaseModel):
    kind: str = "note"
    title: str = Field("", max_length=400)
    content: str = Field("", max_length=3_000_000)  # ~ un long roman entier en HTML : au-delà, c'est un abus (et Mongo refuse 16 Mo)
    universe_id: Optional[str] = None
    fields: Dict[str, Any] = {}
    tags: List[str] = Field([], max_length=60)
    links: List[str] = Field([], max_length=400)
    image: str = ""
    date: str = ""
    pinned: bool = False
    media: List[Dict[str, Any]] = []


class SubIn(BaseModel):
    t: str = Field("", max_length=200)
    d: bool = False


class TaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    universe_id: Optional[str] = None
    item_id: Optional[str] = None
    due: str = ""
    priority: str = "normal"
    done: bool = False
    notes: str = ""
    status: str = "todo"   # todo | doing | done (Cockpit : vue Tableau)
    group: str = ""        # le lot dont la tâche fait partie (ex. « Sortie du dimanche · Épisode 4 »)
    order: int = 0
    time: str = Field("", pattern=r"^$|^([01]\d|2[0-3]):[0-5]\d$")  # l'heure (Cockpit : vue Semaine)
    dur: int = Field(60, ge=15, le=720)                               # la durée en minutes
    subs: List[SubIn] = Field(default_factory=list, max_length=40)    # les sous-tâches
    gcal: str = Field("", pattern=r"^[A-Za-z0-9_\-]{0,200}$")         # l'événement Google Agenda lié


class LinkIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    url: str = Field(min_length=1, max_length=2000)
    kind: str = "watch"   # watch | listen | app | video
    color: str = ""
    cover: str = ""
    universe_id: Optional[str] = None
    order: int = 0


class ConfigIn(BaseModel):
    code: Optional[str] = None
    music_url: Optional[str] = None
    music_title: Optional[str] = None
    hidden_apps: Optional[List[str]] = None
    shortcuts: Optional[List[Dict[str, Any]]] = None
    at_theme: Optional[str] = None  # le thème de l'Atelier ("" = comme la Station) ; les visiteurs ne le voient jamais
    menu: Optional[Dict[str, Any]] = None  # le menu de l'Atelier : espaces (pages en onglets), pages masquées
    focus_vids: Optional[List[Dict[str, Any]]] = None
    playlists: Optional[List[dict]] = None
    cover_ratio: Optional[str] = None
    gcal_pont: Optional[bool] = None
    radio: Optional[List[Dict[str, Any]]] = None
    modules: Optional[List[str]] = None  # les modules installés depuis le Nexus Shop (ex. "carnet")
    shop_prices: Optional[Dict[str, float]] = None  # les prix du Nexus Shop, réglés par l'admin
    carnet_seeded: Optional[bool] = None
    tour_code: Optional[str] = None  # l'empreinte (SHA-256 salée) du code de la tour ; jamais le code lui-même
    shop: Optional[Dict[str, Any]] = None  # le Nexus Shop réglé par l'admin : masqués, à la une, nouveautés, promos, articles ajoutés, essais  # les carnets modèles ont déjà été offerts (ils ne reviennent pas après suppression)
    alexandrie: Optional[Dict[str, Any]] = None
    arcade: Optional[Dict[str, Any]] = None  # sons d'allumage des consoles…
    backlog: Optional[List[Dict[str, Any]]] = None
    yt_sync: Optional[Dict[str, Any]] = None
    portal_ambience: Optional[str] = None
    portal_key: Optional[str] = None
    meteo: Optional[Dict[str, Any]] = None
    securite: Optional[Dict[str, Any]] = None  # la page Sécurité : ce que l'admin a coché (dépôt privé, dernière sauvegarde)
    observations: Optional[List[Dict[str, Any]]] = None  # les notes de l'admin sur les artefacts et prototypes (Nexus Shop)
    elise: Optional[Dict[str, Any]] = None  # ce qu'Élise a déjà proposé dans le Shop (pour ne pas se répéter)
    nexusos: Optional[Dict[str, Any]] = None  # 20 déc. : le bureau Nexus OS (fond, widgets, galerie, profils, murs) suit le compte sur tous les appareils
    cockpit: Optional[Dict[str, Any]] = None  # le Cockpit : façon de travailler (profil), vue du calendrier, couleurs


def _esc(t: str) -> str:
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def pdf_to_html(data: bytes) -> str:
    """PDF -> HTML : titres détectés par la taille de police, gras/italique conservés."""
    import pymupdf
    doc = pymupdf.open(stream=data, filetype="pdf")
    blocks, sizes = [], []
    for page in doc:
        for b in page.get_text("dict")["blocks"]:
            if b.get("type") != 0:
                continue
            spans = [sp for ln in b["lines"] for sp in ln["spans"] if sp["text"].strip()]
            if not spans:
                continue
            sizes += [round(sp["size"], 1) for sp in spans]
            blocks.append(b)
    if not blocks:
        return ""
    body = statistics.median(sizes)
    out = []
    for b in blocks:
        lines, top = [], 0
        for ln in b["lines"]:
            parts = []
            for sp in ln["spans"]:
                t = _esc(sp["text"])
                if not t.strip():
                    parts.append(t)
                    continue
                top = max(top, sp["size"])
                if sp["flags"] & 16:
                    t = f"<b>{t}</b>"
                if sp["flags"] & 2:
                    t = f"<i>{t}</i>"
                parts.append(t)
            lines.append("".join(parts).strip())
        text = " ".join(x for x in lines if x)
        text = re.sub(r"</b>\s*<b>", " ", text)
        if not text:
            continue
        plain = re.sub(r"<[^>]+>", "", text)
        if top >= body * 1.45 and len(plain) < 140:
            out.append(f"<h2>{plain}</h2>")
        elif top >= body * 1.18 and len(plain) < 140:
            out.append(f"<h3>{plain}</h3>")
        else:
            out.append(f"<p>{text}</p>")
    return "".join(out)


def split_by_headings(html: str, fallback_title: str):
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(html, "html.parser")
    nodes = list(soup.children)
    level = next((lv for lv in ("h1", "h2", "h3") if soup.find(lv)), None)
    if not level:
        return [(fallback_title, html)]
    sections, title, buf = [], None, []
    for n in nodes:
        if getattr(n, "name", None) == level:
            if buf and "".join(map(str, buf)).strip():
                sections.append((title or fallback_title, "".join(map(str, buf))))
            title, buf = n.get_text(" ", strip=True)[:200] or fallback_title, []
        else:
            buf.append(n)
    if buf or title:
        sections.append((title or fallback_title, "".join(map(str, buf))))
    return sections



async def yt_search_core(q: str, qui: str = "artiste"):
    # 22 déc. : l'accès officiel dès que la clé YOUTUBE_API_KEY est là (voir youtube_api.py) ; la lecture de la page ne reste qu'en attendant
    import youtube_api
    if youtube_api.cle():
        return await youtube_api.rechercher(q, qui)
    import httpx
    import json as _json
    async with httpx.AsyncClient(timeout=10, headers={"Accept-Language": "fr-FR,fr;q=0.9", "User-Agent": "Mozilla/5.0"}) as c:
        html = (await c.get("https://www.youtube.com/results", params={"search_query": q[:120]})).text
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html)
    out = []
    if m:
        def walk(o):
            if isinstance(o, dict):
                v = o.get("videoRenderer")
                if v and v.get("videoId"):
                    out.append({"id": v["videoId"], "title": "".join(x.get("text", "") for x in v.get("title", {}).get("runs", [])),
                                "author": "".join(x.get("text", "") for x in v.get("ownerText", {}).get("runs", [])),
                                "ch": next((x.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId", "") for x in v.get("ownerText", {}).get("runs", [])), ""),
                                "length": v.get("lengthText", {}).get("simpleText", ""), "views": v.get("shortViewCountText", {}).get("simpleText", ""),
                                "date": v.get("publishedTimeText", {}).get("simpleText", "")})
                for x in o.values():
                    walk(x)
            elif isinstance(o, list):
                for x in o:
                    walk(x)
        walk(_json.loads(m.group(1)))
    return out[:24]


# ---- aller chercher une adresse donnée par quelqu'un (SSRF) : jamais vers le réseau interne, même après une redirection ----
def _hote_public(host):
    import ipaddress
    import socket
    try:
        for info in socket.getaddrinfo(host, None):
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified:
                return False
        return True
    except Exception:
        return False


async def _get_public(url, timeout=8, headers=None, max_redir=4, max_octets=8 * 1024 * 1024):
    import httpx
    from urllib.parse import urlparse, urljoin
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=False, headers=headers or {}) as c:
        for _ in range(max_redir + 1):
            u = urlparse(url)
            if u.scheme not in ("http", "https") or not u.hostname or not _hote_public(u.hostname):
                raise ValueError("adresse interne refusée")
            async with c.stream("GET", url) as res:  # on s'arrête dès que c'est trop lourd
                n, bouts = 0, []
                async for b in res.aiter_bytes():
                    n += len(b)
                    if n > max_octets:
                        raise ValueError("réponse trop lourde")
                    bouts.append(b)
                res._content = b"".join(bouts)
            if res.is_redirect and res.headers.get("location"):
                url = urljoin(url, res.headers["location"])
                continue
            return res
    raise ValueError("trop de redirections")


class ImageAilleurs(BaseModel):
    url: str


def _image_propre(brut: bytes, cote: int = 2000):
    """L'image décodée puis réécrite : rien d'autre que ses pixels n'entre sur la Station."""
    import io
    from PIL import Image, ImageOps
    try:
        im = Image.open(io.BytesIO(brut))
        if im.width * im.height > 60_000_000:
            return None, ""
        im = ImageOps.exif_transpose(im)
        alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        im = im.convert("RGBA" if alpha else "RGB")
        im.thumbnail((cote, cote))
        out = io.BytesIO()
        im.save(out, "WEBP" if alpha else "JPEG", quality=90)
        return out.getvalue(), "webp" if alpha else "jpeg"
    except Exception:  # noqa: BLE001
        return None, ""


_PIN_HOTE = re.compile(r"^(?:[a-z-]+\.)?pinterest\.(?:[a-z]{2,3}|co\.uk|com\.au|com\.mx)$")
_PIN_IMG = re.compile(r"https://i\.pinimg\.com/[\w./-]+?\.(?:jpe?g|png|webp)", re.I)
_PIN_TETE = {"User-Agent": "Mozilla/5.0 (compatible; StationNexus)", "Accept-Language": "fr"}


def _pin_item(u: str, titre: str = "") -> dict:
    grand = re.sub(r"pinimg\.com/(?:\d+x\d*(?:_RS)?|originals)/", "pinimg.com/736x/", u)
    return {"id": grand.rsplit("/", 1)[-1], "url": grand, "thumb": re.sub(r"/736x/", "/236x/", grand), "title": re.sub(r"\s+", " ", titre or "")[:120]}


async def _pinterest(lien: str) -> list:
    """Une épingle : son image. Un tableau public : ses dernières épingles (50 au plus), par le widget et le flux que Pinterest propose aux sites."""
    from html import unescape
    from urllib.parse import urlparse, quote
    m = re.search(r"https?://\S+", lien or "")
    url = (m.group(0) if m else "https://" + (lien or "").strip())[:600]
    h = (urlparse(url).hostname or "").lower()
    if h == "i.pinimg.com" and _PIN_IMG.match(url):
        return [_pin_item(url)]
    try:
        if h == "pin.it":  # le lien court que donne l'application
            r = await _get_public(url, timeout=12, headers=_PIN_TETE)
            url = str(r.url)
            h = (urlparse(url).hostname or "").lower()
        if not _PIN_HOTE.match(h):
            raise HTTPException(400, "Colle le lien d'une épingle ou d'un tableau Pinterest")
        bouts = [b for b in urlparse(url).path.split("/") if b]
        if len(bouts) >= 2 and bouts[0] == "pin":
            num = re.sub(r"\D", "", bouts[1].rsplit("--", 1)[-1])
            r = await _get_public(f"https://www.pinterest.com/oembed.json?url={quote(f'https://www.pinterest.com/pin/{num}/', safe='')}", timeout=12, headers=_PIN_TETE)
            d = r.json() if r.status_code == 200 else {}
            v = d.get("thumbnail_url") or ""
            if not _PIN_IMG.match(v):
                r = await _get_public(f"https://www.pinterest.com/pin/{num}/", timeout=12, headers=_PIN_TETE)
                x = _PIN_IMG.search(r.text)
                v = x.group(0) if x else ""
            return [_pin_item(v, d.get("title") or "")] if v else []
        if len(bouts) >= 2 and not bouts[0].startswith("_") and bouts[0] not in ("search", "ideas", "today", "settings"):
            qui, tab = quote(bouts[0], safe=""), quote(bouts[1], safe="")
            out = []
            try:
                r = await _get_public(f"https://widgets.pinterest.com/v3/pidgets/boards/{qui}/{tab}/pins/", timeout=12, headers=_PIN_TETE)
                for x in ((r.json().get("data") or {}).get("pins") or []) if r.status_code == 200 else []:
                    im = next((i.get("url") for i in sorted((x.get("images") or {}).values(), key=lambda i: -(i.get("width") or 0)) if _PIN_IMG.match(i.get("url") or "")), "")
                    if im:
                        out.append(_pin_item(im, x.get("description") or ""))
            except Exception:  # noqa: BLE001
                out = []
            if not out:
                r = await _get_public(f"https://www.pinterest.com/{qui}/{tab}.rss", timeout=12, headers=_PIN_TETE)
                out = [_pin_item(x) for x in dict.fromkeys(_PIN_IMG.findall(unescape(r.text)))] if r.status_code == 200 else []
            vus = {}
            for x in out:
                vus.setdefault(x["id"], x)
            return list(vus.values())[:50]
    except HTTPException:
        raise
    except Exception:  # noqa: BLE001
        raise HTTPException(502, "Pinterest ne répond pas pour l'instant")
    raise HTTPException(400, "Colle le lien d'une épingle ou d'un tableau Pinterest")


def build_public_files_router(db, storage_get) -> APIRouter:
    r = APIRouter(prefix="/atelier-files")

    @r.get("/{fid}")
    async def get_file(fid: str, request: Request):
        f = await db.atelier_files.find_one({"id": fid}, {"_id": 0})
        if not f:
            raise HTTPException(404, "Fichier introuvable")
        data, ct = await storage_get(f["path"])
        disp = "inline" if (f.get("content_type") or "").split("/")[0] in ("image", "audio", "video") or f.get("content_type") == "application/pdf" else "attachment"
        name = re.sub(r'[^\w.\- ]', "_", f.get("name") or "fichier")
        hdr = {"Cache-Control": "private, max-age=31536000, immutable", "Content-Disposition": f'{disp}; filename="{name}"'}
        rh = request.headers.get("range")
        m = re.match(r"bytes=(\d+)-(\d*)", rh or "")
        if m and int(m.group(1)) < len(data):  # avancer dans une musique ou une vidéo sans repartir du début
            start = int(m.group(1)); end = min(int(m.group(2)) if m.group(2) else len(data) - 1, len(data) - 1)
            return Response(content=data[start:end + 1], status_code=206, media_type=f.get("content_type") or ct,
                            headers={**hdr, "Accept-Ranges": "bytes", "Content-Range": f"bytes {start}-{end}/{len(data)}", "Content-Length": str(end - start + 1)})
        return Response(content=data, media_type=f.get("content_type") or ct, headers={**hdr, "Accept-Ranges": "bytes"})

    return r


def build_atelier_router(db, require_admin, storage_put, app_name) -> APIRouter:
    r = APIRouter(prefix="/atelier", dependencies=[Depends(require_admin)])

    async def store(data: bytes, ct: str, name: str) -> dict:
        fid = str(uuid.uuid4())
        ext = (name.rsplit(".", 1)[-1].lower()[:6] if "." in name else "bin")
        path = f"{app_name}/atelier/{fid}.{ext}"
        await storage_put(path, data, ct)
        await db.atelier_files.insert_one({"id": fid, "path": path, "content_type": ct, "size": len(data), "name": name, "created_at": now_iso()})
        return {"id": fid, "url": f"/api/atelier-files/{fid}", "name": name, "mime": ct, "size": len(data)}

    async def _lire_borne(file: UploadFile):
        # on lit par morceaux et on s'arrête dès que la limite est passée (jamais 2 Go en mémoire)
        parts, n = [], 0
        while True:
            c = await file.read(1024 * 1024)
            if not c: break
            n += len(c)
            if n > MAX_FILE: raise HTTPException(413, "Fichier trop lourd (max 250 Mo)")
            parts.append(c)
        return b"".join(parts)

    async def _quota(ajout: int):
        if _exempte(): return
        tot = 0
        async for x in db.atelier_files.aggregate([{"$group": {"_id": None, "t": {"$sum": "$size"}}}]):
            tot = x.get("t") or 0
        if tot + ajout > QUOTA_FICHIERS:
            raise HTTPException(413, "Ton Atelier est plein (8 Go). Fais un peu de place dans le Drive, ou parle-nous d'un espace plus grand.")

    @r.post("/files")
    async def upload_file(file: UploadFile = File(...)):
        _rythme("envoi", 150, 600)
        async with _ENVOIS:
            data = await _lire_borne(file)
        await _quota(len(data))
        return await store(data, file.content_type or "application/octet-stream", file.filename or "fichier")

    @r.post("/import")
    async def import_doc(file: UploadFile = File(...), universe_id: str = Form(""), kind: str = Form("document"), split: str = Form("1")):
        if kind not in KINDS:
            raise HTTPException(400, "Type d'élément inconnu")
        _rythme("import", 60, 600)
        async with _ENVOIS:
            data = await _lire_borne(file)
        name = file.filename or "document"
        base = name.rsplit(".", 1)[0]
        low = name.lower()
        try:
            if low.endswith(".docx"):
                import mammoth
                imgs = []

                def grab(image):
                    with image.open() as f:
                        imgs.append((f.read(), image.content_type or "image/png"))
                    return {"src": f"atimg:{len(imgs) - 1}"}
                html = mammoth.convert_to_html(io.BytesIO(data), convert_image=mammoth.images.img_element(grab)).value
                for i, (b, ct) in enumerate(imgs):
                    up = await store(b, ct, f"{base}-image-{i + 1}.{ct.split('/')[-1]}")
                    html = html.replace(f'src="atimg:{i}"', f'src="{up["url"]}" class="sx-rich-img"')
            elif low.endswith(".pdf"):
                html = pdf_to_html(data)
            elif low.endswith((".txt", ".md")):
                txt = data.decode("utf-8", errors="replace")
                html = "".join(f"<h2>{_esc(p.lstrip('# ').strip())}</h2>" if p.startswith("#") else f"<p>{_esc(p).replace(chr(10), '<br/>')}</p>" for p in re.split(r"\n{2,}", txt) if p.strip())
            else:
                raise HTTPException(400, "Formats acceptés : PDF, Word (.docx), texte")
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(422, "Impossible de lire ce document")
        if not html.strip():
            raise HTTPException(422, "Aucun texte trouvé (PDF scanné en image ?)")
        source = await store(data, file.content_type or "application/octet-stream", name)
        sections = split_by_headings(html, base) if split == "1" else [(base, html)]
        created = []
        for title, content in sections:
            doc = {"id": str(uuid.uuid4()), **ItemIn(kind=kind, title=title, content=content, universe_id=universe_id or None,
                   tags=["import"], media=[{"id": source["id"], "type": "file", "url": source["url"], "name": name, "mime": source["mime"]}]).model_dump(),
                   "created_at": now_iso(), "updated_at": now_iso()}
            await db.atelier_items.insert_one(dict(doc))
            created.append(doc)
        return {"items": created}

    @r.post("/items/{iid}/share")
    async def share_item(iid: str, body: Dict[str, Any] = None):
        it = await db.atelier_items.find_one({"id": iid}, {"_id": 0, "share_token": 1})
        if it is None:
            raise HTTPException(404, "Élément introuvable")
        tok = it.get("share_token") or uuid.uuid4().hex[:16]
        mode = (body or {}).get("mode", "read")
        mode = mode if mode in ("read", "comment", "edit") else "read"
        await db.atelier_items.update_one({"id": iid}, {"$set": {"share_token": tok, "share_mode": mode}})
        return {"token": tok, "mode": mode}

    @r.delete("/items/{iid}/comments/{cid}")
    async def del_comment(iid: str, cid: str):
        await db.atelier_items.update_one({"id": iid}, {"$pull": {"share_comments": {"id": cid}}})
        return {"ok": True}

    # Un site peut-il s'afficher dans la Station ? (en-têtes X-Frame-Options / CSP frame-ancestors)
    # Sinon l'interface montre une belle carte (titre, image du site) avec « Ouvrir à côté » au lieu d'un écran blanc.
    @r.get("/embed-check")
    async def embed_check(url: str):
        import httpx
        import ipaddress
        import socket
        from urllib.parse import urlparse
        u = urlparse(url.strip())
        if u.scheme not in ("http", "https") or not u.hostname:
            raise HTTPException(400, "Lien invalide")
        try:
            for info in socket.getaddrinfo(u.hostname, None):
                ip = ipaddress.ip_address(info[4][0])
                if ip.is_private or ip.is_loopback or ip.is_link_local:
                    raise HTTPException(400, "Lien invalide")
        except HTTPException:
            raise
        except Exception:
            return {"embeddable": None, "title": "", "image": "", "site": u.hostname}
        try:
            res = await _get_public(url, timeout=7, headers={"User-Agent": "Mozilla/5.0 (StationNexus)", "Accept-Language": "fr-FR,fr;q=0.9"})
            xfo = res.headers.get("x-frame-options", "").lower()
            csp = res.headers.get("content-security-policy", "").lower()
            blocked = "deny" in xfo or "sameorigin" in xfo
            fa = re.search(r"frame-ancestors([^;]*)", csp)
            if fa:
                srcs = fa.group(1).split()
                blocked = blocked or not any(x == "*" or x.startswith("https:") and x in ("https:", "https://*") for x in srcs)
            html = res.text[:300000] if "html" in res.headers.get("content-type", "") else ""
            def meta(p):
                m = re.search(r'<meta[^>]+(?:property|name)=["\']' + p + r'["\'][^>]*content=["\']([^"\']+)', html, re.I) or re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']' + p + r'["\']', html, re.I)
                return m.group(1).strip() if m else ""
            t = meta("og:title") or (re.search(r"<title[^>]*>(.*?)</title>", html, re.S | re.I) or [None, ""])[1]
            return {"embeddable": not blocked and res.status_code < 400, "title": re.sub(r"\s+", " ", t or "").strip()[:140],
                    "image": meta("og:image")[:600], "desc": meta("og:description")[:240], "site": u.hostname}
        except Exception:
            return {"embeddable": None, "title": "", "image": "", "site": u.hostname}

    # Nexus Navigateur : le mode lecture. Pour une page qui refuse de s'afficher dans la Station, le serveur
    # récupère seulement son texte et ses images (aucun script, aucun style), et l'interface les présente proprement.
    @r.get("/lire")
    async def lire_page(url: str):
        from urllib.parse import urlparse, urljoin
        from bs4 import BeautifulSoup
        u = urlparse(url.strip())
        if u.scheme not in ("http", "https") or not u.hostname or not _hote_public(u.hostname):
            raise HTTPException(400, "Lien invalide")
        try:
            res = await _get_public(url, timeout=9, headers={"User-Agent": "Mozilla/5.0 (StationNexus; lecture)", "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.6"})
        except Exception:
            raise HTTPException(502, "La page ne répond pas.")
        if "html" not in res.headers.get("content-type", ""):
            raise HTTPException(415, "Ce lien n'est pas une page.")
        soup = BeautifulSoup(res.text[:2_000_000], "lxml")
        for t in soup(["script", "style", "noscript", "iframe", "form", "nav", "footer", "header", "aside", "svg", "button", "input"]):
            t.decompose()
        def meta(p):
            m = soup.find("meta", attrs={"property": p}) or soup.find("meta", attrs={"name": p})
            return (m.get("content") or "").strip() if m else ""
        titre = meta("og:title") or (soup.title.string.strip() if soup.title and soup.title.string else u.hostname)
        racine = soup.find("article") or soup.find("main") or soup.body or soup
        blocs, vus = [], set()
        for el in racine.find_all(["h1", "h2", "h3", "p", "li", "blockquote", "img", "figcaption"]):
            if len(blocs) >= 400:
                break
            if el.name == "img":
                src = el.get("src") or el.get("data-src") or ""
                if not src or src.startswith("data:"):
                    continue
                src = urljoin(res.url if hasattr(res, "url") else url, src)
                if src.startswith("https://") and src not in vus:
                    vus.add(src); blocs.append({"t": "img", "v": src[:800], "alt": (el.get("alt") or "")[:200]})
                continue
            txt = " ".join(el.get_text(" ", strip=True).split())
            if len(txt) < (2 if el.name.startswith("h") else 30) or txt in vus:
                continue
            vus.add(txt)
            blocs.append({"t": "h" if el.name in ("h1", "h2", "h3") else "q" if el.name == "blockquote" else "p", "v": txt[:4000]})
        return {"titre": titre[:200], "site": u.hostname, "image": meta("og:image")[:800], "desc": meta("og:description")[:400], "blocs": blocs}

    @r.get("/yt-search")
    async def yt_search(q: str):
        return await yt_search_core(q)

    # Prendre une image trouvée ailleurs : elle vient sur la Station (réduite, réécrite), sinon l'atelier de l'affiche ne peut pas la relire
    @r.post("/images/prendre")
    async def prendre_image(p: ImageAilleurs):
        _rythme("image", 120, 600)
        try:
            res = await _get_public(p.url.strip()[:2000], timeout=20, max_octets=25 * 1024 * 1024, headers={"User-Agent": "Mozilla/5.0 (StationNexus)", "Accept": "image/*"})
        except Exception:
            raise HTTPException(400, "Cette adresse ne répond pas")
        if res.status_code != 200:
            raise HTTPException(400, "Cette image ne se laisse pas prendre")
        data, ext = await _asyncio.to_thread(_image_propre, res.content)
        if not data:
            raise HTTPException(400, "Ce n'est pas une image")
        await _quota(len(data))
        return await store(data, f"image/{ext}", f"image.{ext}")

    # Pinterest n'ouvre pas sa recherche aux autres sites : on part du lien d'une épingle ou d'un tableau public
    @r.get("/images/pinterest")
    async def pinterest(u: str):
        _rythme("pinterest", 60, 600)
        return {"items": await _pinterest(u)}

    # SteamGridDB : artworks pour Alexandrie. La clé reste côté serveur (variable STEAMGRIDDB_API_KEY).
    @r.get("/sgdb/search")
    async def sgdb_search(q: str, kind: str = "grids", game: Optional[int] = None):
        import os
        import httpx
        from urllib.parse import quote
        key = os.environ.get("STEAMGRIDDB_API_KEY", "")
        if not key:
            raise HTTPException(503, "Clé SteamGridDB absente : ajoute STEAMGRIDDB_API_KEY dans la configuration du serveur.")
        if kind not in ("grids", "heroes"):
            kind = "grids"
        base = "https://www.steamgriddb.com/api/v2"
        async with httpx.AsyncClient(timeout=12, headers={"Authorization": f"Bearer {key}"}) as c:
            games = []
            if not game:
                rs = await c.get(f"{base}/search/autocomplete/{quote(q.strip()[:80], safe='')}")
                if rs.status_code in (401, 403):
                    raise HTTPException(502, "SteamGridDB refuse la clé.")
                if rs.status_code != 200:
                    raise HTTPException(502, f"SteamGridDB ne répond pas (code {rs.status_code}).")
                games = [{"id": g["id"], "name": g.get("name", "")} for g in (rs.json().get("data") or [])[:8]]
                if not games:
                    return {"games": [], "game": None, "items": []}
                game = games[0]["id"]
            params = {"types": "static", "nsfw": "false", "humor": "false"}
            if kind == "grids":
                params["dimensions"] = "600x900,342x482,660x930"
            rg = await c.get(f"{base}/{kind}/game/{game}", params=params)
            data = (rg.json().get("data") or []) if rg.status_code == 200 else []
        items = [{"id": a["id"], "url": a["url"], "thumb": a.get("thumb") or a["url"], "w": a.get("width"), "h": a.get("height"),
                  "style": a.get("style", ""), "score": a.get("score", 0), "author": (a.get("author") or {}).get("name", "")} for a in data]
        items.sort(key=lambda a: -(a["score"] or 0))
        return {"games": games, "game": game, "items": items[:48]}

    @r.delete("/items/{iid}/share")
    async def unshare_item(iid: str):
        await db.atelier_items.update_one({"id": iid}, {"$unset": {"share_token": ""}})
        return {"ok": True}

    @r.get("/items/{iid}/docx")
    async def export_docx(iid: str):
        it = await db.atelier_items.find_one({"id": iid}, {"_id": 0})
        if not it:
            raise HTTPException(404, "Élément introuvable")
        from docx import Document
        from htmldocx import HtmlToDocx
        d = Document()
        d.add_heading(it.get("title") or "Sans titre", 0)
        html = re.sub(r"<img[^>]*>", "", it.get("content") or "")
        html = re.sub(r'<span class="sx-music-cue"[^>]*>.*?</span>', "", html)
        try:
            HtmlToDocx().add_html_to_document(html or "<p></p>", d)
        except Exception:
            d.add_paragraph(re.sub(r"<[^>]+>", " ", html))
        buf = io.BytesIO()
        d.save(buf)
        fname = re.sub(r"[^\w\- ]", "_", it.get("title") or "document")[:80]
        return Response(content=buf.getvalue(), media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                        headers={"Content-Disposition": f'attachment; filename="{fname}.docx"'})

    @r.get("/items/{iid}/pptx")
    async def export_pptx(iid: str, bg: str = "#0b0b12", ink: str = "#f1f1f4", ac: str = "#3f86ff", ft: str = "Calibri", fb: str = "Calibri"):
        it = await db.atelier_items.find_one({"id": iid}, {"_id": 0})
        if not it:
            raise HTTPException(404, "Élément introuvable")
        from pptx import Presentation
        from pptx.util import Inches, Pt
        from pptx.dml.color import RGBColor
        rgb = lambda h: RGBColor.from_string((h.lstrip("#") + "000000")[:6]) if re.fullmatch(r"#?[0-9a-fA-F]{6}", h) else RGBColor(0x11, 0x11, 0x11)  # noqa: E731
        p = Presentation()
        p.slide_width, p.slide_height = Inches(13.333), Inches(7.5)
        html = re.sub(r'<span class="sx-music-cue"[^>]*>.*?</span>', "", it.get("content") or "")
        parts = re.split(r"<h[12][^>]*>(.*?)</h[12]>|<hr[^>]*>", html)
        secs, title = [], None
        for i, chunk in enumerate(parts):
            if i % 2 == 1:
                title = re.sub(r"<[^>]+>", "", chunk or "")
                continue
            paras = [re.sub(r"<[^>]+>", "", x).strip() for x in re.split(r"</p>|<br\s*/?>|</li>", chunk or "")]
            paras = [x for x in paras if x]
            imgs = re.findall(r'<img[^>]+src="([^"]+)"', chunk or "")
            if title or paras or imgs:
                secs.append((title or "", paras, imgs))
            title = None

        import httpx
        async def grab(src):
            try:
                if src.startswith("/"):
                    async with httpx.AsyncClient(timeout=15, follow_redirects=False) as c:  # nos propres images, par l'intérieur
                        res = await c.get(f"http://localhost:8001{src}")
                elif src.startswith("http"):
                    res = await _get_public(src, timeout=15)  # ailleurs : jamais le réseau interne
                else:
                    return None
                return io.BytesIO(res.content) if res.status_code == 200 and res.headers.get("content-type", "").startswith("image") else None
            except Exception:
                return None

        W, H = p.slide_width, p.slide_height

        def slide(head, lines, big=False, pic=None):
            s = p.slides.add_slide(p.slide_layouts[6])
            s.background.fill.solid()
            s.background.fill.fore_color.rgb = rgb(bg)
            tw = Inches(11.7)
            if pic and big:
                try:
                    s.shapes.add_picture(pic, 0, 0, width=W, height=H)
                    veil = s.shapes.add_shape(1, 0, Inches(3.4), W, Inches(4.1))
                    veil.fill.solid()
                    veil.fill.fore_color.rgb = rgb(bg)
                    veil.line.fill.background()
                except Exception:
                    pass
            elif pic:
                try:
                    s.shapes.add_picture(pic, Inches(7.1), Inches(0.9), width=Inches(5.6))
                    tw = Inches(6.0)
                except Exception:
                    pass
            bar = s.shapes.add_shape(1, Inches(0.8), Inches(1.0 if not big else 4.2), Inches(0.9), Inches(0.08))
            bar.fill.solid()
            bar.fill.fore_color.rgb = rgb(ac)
            bar.line.fill.background()
            tb = s.shapes.add_textbox(Inches(0.8), Inches(1.2 if not big else 4.4), tw, Inches(1.4))
            tb.text_frame.word_wrap = True
            r = tb.text_frame.paragraphs[0].add_run()
            r.text = head
            r.font.size, r.font.bold, r.font.name = Pt(54 if big else 36), True, ft
            r.font.color.rgb = rgb(ink)
            if lines:
                body = s.shapes.add_textbox(Inches(0.8), Inches(2.7), tw, Inches(4.3)).text_frame
                body.word_wrap = True
                for j, line in enumerate(lines[:9]):
                    para = body.paragraphs[0] if j == 0 else body.add_paragraph()
                    run = para.add_run()
                    run.text = line[:400]
                    run.font.size, run.font.name = Pt(18), fb
                    run.font.color.rgb = rgb(ink)

        slide(it.get("title") or "Sans titre", [], big=True, pic=await grab(it["image"]) if it.get("image") else None)
        for head, lines, imgs in secs:
            slide(head, lines, pic=await grab(imgs[0]) if imgs else None)
            for extra in imgs[1:4]:
                slide("", [], big=True, pic=await grab(extra))
        buf = io.BytesIO()
        p.save(buf)
        fname = re.sub(r"[^\w\- ]", "_", it.get("title") or "presentation")[:80]
        return Response(content=buf.getvalue(), media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
                        headers={"Content-Disposition": f'attachment; filename="{fname}.pptx"'})

    # Les applis de l'Atelier deviennent des artefacts (1.3.7) : une Station déjà construite les garde toutes installées.
    ARTEFACTS_V2 = ["alex", "tpl", "radio", "cine", "yt", "news", "stats", "drive", "inbox", "cock", "vis", "focus", "emu"]
    ARTEFACTS_DEPART = ["pen", "carnet", "drive", "inbox", "cock"]
    ARTEFACTS_V3 = ["pen", "carnet", "alex"]

    async def get_config():
        c = await db.atelier_config.find_one({"_id": "main"}, {"_id": 0})
        leger = await depart_leger(db)
        if not c and leger:  # un nouvel artiste : de quoi créer et s'organiser, rien de plus
            c = {"code": "0874", "music_url": "", "music_title": "", "modules": ARTEFACTS_DEPART, "modules_v2": True, "modules_v3": True, "modules_dec21": True, "modules_dec23": True}
            await db.atelier_config.update_one({"_id": "main"}, {"$setOnInsert": c}, upsert=True)
        c = c or {"code": "0874", "music_url": "", "music_title": ""}
        c = {**c, "depart": "leger" if leger else ""}
        c.pop("suivi", None)  # ce qui suit le compte a sa propre route (/atelier/suivi)
        if not c.get("modules_v2"):
            mods = list(dict.fromkeys([*(c.get("modules") or []), *ARTEFACTS_V2]))
            await db.atelier_config.update_one({"_id": "main"}, {"$set": {"modules": mods, "modules_v2": True}}, upsert=True)
            c = {**c, "modules": mods, "modules_v2": True}
        # 21 déc. : le Mannequin arrive installé (une fois ; on peut ensuite le ranger ou le masquer). Les jeux de la Station sont dans l'Arcade.
        if not c.get("modules_dec21"):
            mods = list(dict.fromkeys([*(c.get("modules") or []), "mannequin"]))
            await db.atelier_config.update_one({"_id": "main"}, {"$set": {"modules": mods, "modules_dec21": True}}, upsert=True)
            c = {**c, "modules": mods, "modules_dec21": True}
        # 23 déc. : Livret et Présentation arrivent installés (une fois), le journal de bord s'en sert
        if not c.get("modules_dec23"):
            mods = list(dict.fromkeys([*(c.get("modules") or []), "livret", "presse"]))
            await db.atelier_config.update_one({"_id": "main"}, {"$set": {"modules": mods, "modules_dec23": True}}, upsert=True)
            c = {**c, "modules": mods, "modules_dec23": True}
        # 1.4.1 : les nouveaux artefacts (Manuscrit, Carnet, Alexandrie) arrivent installés sur la Station
        if not c.get("modules_v3"):
            mods = list(dict.fromkeys([*(c.get("modules") or []), *ARTEFACTS_V3]))
            await db.atelier_config.update_one({"_id": "main"}, {"$set": {"modules": mods, "modules_v3": True}}, upsert=True)
            c = {**c, "modules": mods, "modules_v3": True}
        return c

    @r.get("/config")
    async def config():
        return await get_config()

    # les données d'un artefact installé (Comptes, Simulateur…) : une boîte JSON par artefact et par Station, au créateur seul
    @r.get("/modules-data/{mod}")
    async def module_lire(mod: str):
        if not re.fullmatch(r"[a-z0-9-]{2,24}", mod):
            raise HTTPException(404, "Artefact inconnu")
        d = await db.atelier_modules.find_one({"id": mod}, {"_id": 0})
        return {"data": (d or {}).get("data"), "le": (d or {}).get("le")}

    @r.put("/modules-data/{mod}")
    async def module_garder(mod: str, request: Request):
        if not re.fullmatch(r"[a-z0-9-]{2,24}", mod):
            raise HTTPException(404, "Artefact inconnu")
        raw = await request.body()
        # le storyboard garde des dessins (calques en images) : plus de place, mais toujours bornée
        if len(raw) > (4_000_000 if mod == "calques" else 300_000):
            raise HTTPException(413, "Trop de données pour cet artefact")
        try:
            body = json.loads(raw or b"{}")
        except ValueError:
            raise HTTPException(400, "Données illisibles")
        data = body.get("data") if isinstance(body, dict) else None
        if not isinstance(data, dict):
            raise HTTPException(400, "Données illisibles")
        le = datetime.now(timezone.utc).isoformat()
        await db.atelier_modules.update_one({"id": mod}, {"$set": {"id": mod, "data": data, "le": le}}, upsert=True)
        return {"ok": True, "le": le}

    @r.get("/yt-titles")
    async def yt_titles(ids: str):
        import asyncio
        import httpx
        vids = [v for v in ids.split(",") if re.fullmatch(r"[\w-]{11}", v)][:100]
        sem = asyncio.Semaphore(20)
        async with httpx.AsyncClient(timeout=8) as c:
            async def one(v):
                try:
                    async with sem:
                        j = (await c.get("https://www.youtube.com/oembed", params={"url": f"https://www.youtube.com/watch?v={v}", "format": "json"})).json()
                    return v, {"title": j.get("title", ""), "author": j.get("author_name", "")}
                except Exception:
                    return v, {"title": "", "author": ""}
            return dict(await asyncio.gather(*[one(v) for v in vids]))

    @r.get("/yt-playlist")
    async def yt_playlist(list: str):
        import httpx
        if not re.fullmatch(r"[\w-]{10,64}", list):
            raise HTTPException(400, "Playlist invalide")
        async with httpx.AsyncClient(timeout=10, headers={"Accept-Language": "fr-FR,fr;q=0.9", "User-Agent": "Mozilla/5.0"}) as c:
            html = (await c.get("https://www.youtube.com/playlist", params={"list": list})).text
        found = re.findall(r'"playlistVideoRenderer":\{"videoId":"([\w-]{11})"|"contentId":"([\w-]{11})","contentType":"LOCKUP_CONTENT_TYPE_VIDEO"', html)
        return [*dict.fromkeys(a or b for a, b in found)]

    # ---- Salon : une playlist YouTube synchronisée (« Station ») ----
    # L'admin enregistre ses vidéos dans une playlist YouTube (publique ou non répertoriée) ; la Station la relit
    # et ajoute toute seule chaque nouvelle vidéo au Salon (titre et chaîne compris), dans une playlist du même nom.
    # Sans clé ni connexion : la page de la playlist (jusqu'à ~100 vidéos) et son flux (les 15 dernières).
    # « À regarder plus tard » est privée par YouTube : aucune application ne peut la lire.
    async def _yt_playlist_items(lst: str):
        import httpx
        import json as _json
        items, name = {}, ""
        import youtube_api
        if youtube_api.cle():  # l'accès officiel : 1 unité par page de 50
            try:
                d = await youtube_api._api("playlists", {"part": "snippet", "id": lst}); name = d["items"][0]["snippet"]["title"] if d.get("items") else ""
                page = ""
                for _ in range(10):
                    d = await youtube_api._api("playlistItems", {"part": "snippet", "playlistId": lst, "maxResults": 50, **({"pageToken": page} if page else {})})
                    for x in d.get("items", []):
                        sn = x["snippet"]; v = sn.get("resourceId", {}).get("videoId", "")
                        if v and sn.get("videoOwnerChannelId"):
                            items.setdefault(v, {"title": sn.get("title", ""), "author": sn.get("videoOwnerChannelTitle", "")})
                    page = d.get("nextPageToken", "")
                    if not page:
                        break
                return name, items
            except HTTPException:
                items, name = {}, ""
        async with httpx.AsyncClient(timeout=12, headers={"Accept-Language": "fr-FR,fr;q=0.9", "User-Agent": "Mozilla/5.0"}, follow_redirects=True) as c:
            try:
                html = (await c.get("https://www.youtube.com/playlist", params={"list": lst})).text
                m = re.search(r'<meta property="og:title" content="([^"]*)"', html)
                name = (m.group(1) if m else "").replace("&#39;", "'").replace("&amp;", "&")
                d = re.search(r"var ytInitialData = (\{.*?\});</script>", html)
                if d:
                    def walk(o):
                        if isinstance(o, dict):
                            v = o.get("playlistVideoRenderer")
                            if v and v.get("videoId"):
                                items.setdefault(v["videoId"], {"title": "".join(x.get("text", "") for x in v.get("title", {}).get("runs", [])),
                                                                "author": "".join(x.get("text", "") for x in v.get("shortBylineText", {}).get("runs", []))})
                            for x in o.values():
                                walk(x)
                        elif isinstance(o, list):
                            for x in o:
                                walk(x)
                    walk(_json.loads(d.group(1)))
            except Exception:
                pass
            try:
                xml = (await c.get("https://www.youtube.com/feeds/videos.xml", params={"playlist_id": lst})).text
                if not name:
                    m = re.search(r"<title>([^<]*)</title>", xml); name = m.group(1) if m else ""
                for e in re.findall(r"<entry>(.*?)</entry>", xml, re.S):
                    vid = re.search(r"<yt:videoId>([\w-]{11})</yt:videoId>", e)
                    if vid:
                        t = re.search(r"<title>([^<]*)</title>", e); a = re.search(r"<name>([^<]*)</name>", e)
                        items.setdefault(vid.group(1), {"title": (t.group(1) if t else "").replace("&amp;", "&").replace("&#39;", "'").replace("&quot;", '"'), "author": a.group(1) if a else ""})
            except Exception:
                pass
        return name, items

    @r.post("/yt-sync")
    async def yt_sync(body: Dict[str, Any]):
        cfg = await get_config()
        sync = dict(cfg.get("yt_sync") or {})
        raw = str(body.get("list") or "").strip()
        if raw:
            m = re.search(r"[?&]list=([\w-]{10,64})", raw)
            lst = m.group(1) if m else raw
            if not re.fullmatch(r"[\w-]{10,64}", lst):
                raise HTTPException(400, "Colle le lien de la playlist (il contient « list= »)")
            if lst in ("WL", "LL"):
                raise HTTPException(400, "« À regarder plus tard » et « J'aime » sont privées : YouTube ne les montre à aucune application. Crée une playlist « Station » (non répertoriée).")
            sync = {"list": lst} if body.get("keep", True) else {"list": lst, "once": True}
        if not sync.get("list"):
            raise HTTPException(400, "Aucune playlist à synchroniser")
        name, items = await _yt_playlist_items(sync["list"])
        if not items:
            raise HTTPException(400, "Playlist vide ou privée : mets-la en « non répertoriée » ou « publique »")
        links = await db.atelier_links.find({}, {"_id": 0, "id": 1, "url": 1}).to_list(5000)
        have = {}
        for l in links:
            m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", l.get("url") or "")
            if m:
                have[m.group(1)] = l["id"]
        added, ids = 0, []
        for vid, it in items.items():
            if vid in have:
                ids.append(have[vid]); continue
            title = (it.get("title") or "").strip() or "Vidéo YouTube"
            doc = {"id": str(uuid.uuid4()), "title": title[:200], "url": f"https://www.youtube.com/watch?v={vid}", "kind": "watch", "color": "", "cover": "", "universe_id": None,
                   "order": 0, "author": it.get("author", ""), "from_yt": sync["list"], "created_at": now_iso()}
            await db.atelier_links.insert_one(dict(doc)); ids.append(doc["id"]); added += 1
        pls = list(cfg.get("playlists") or [])
        pid = "pl-yt-" + sync["list"]
        pname = name or sync.get("name") or "Playlist YouTube"
        cur = next((p for p in pls if p.get("id") == pid), None)
        if cur:
            cur["ids"] = [*cur.get("ids", []), *[i for i in ids if i not in cur.get("ids", [])]]; cur["name"] = cur.get("name") or pname
        else:
            pls.append({"id": pid, "name": pname, "ids": ids, "yt": sync["list"]})
        patch = {"playlists": pls}
        if not sync.get("once"):
            patch["yt_sync"] = {"list": sync["list"], "name": pname, "last": now_iso(), "count": len(items)}
        await db.atelier_config.update_one({"_id": "main"}, {"$set": {**cfg, **patch}}, upsert=True)
        return {"added": added, "total": len(items), "name": pname, "playlist": pid}

    @r.delete("/yt-sync")
    async def yt_unsync():
        await db.atelier_config.update_one({"_id": "main"}, {"$unset": {"yt_sync": ""}})
        return {"ok": True}

    @r.put("/config")
    async def set_config(body: ConfigIn):
        patch = {k: v for k, v in body.model_dump().items() if v is not None}
        if "code" in patch and not (patch["code"].isdigit() and 3 <= len(patch["code"]) <= 8):
            raise HTTPException(400, "Le code doit contenir 3 à 8 chiffres")
        if "tour_code" in patch and not re.fullmatch(r"[0-9a-f]{64}", patch["tour_code"]):
            raise HTTPException(400, "Empreinte de code invalide")
        if "modules" in patch:  # identifiants courts, sans doublon
            patch["modules"] = list(dict.fromkeys(m for m in patch["modules"] if isinstance(m, str) and re.fullmatch(r"[a-z0-9-]{2,24}", m)))[:50]
        if "shop" in patch:
            from shop import clean_shop
            patch["shop"] = clean_shop(patch["shop"])
        if "observations" in patch:
            from shop import clean_observations
            patch["observations"] = clean_observations(patch["observations"])
        if "elise" in patch:
            from shop import clean_elise
            patch["elise"] = clean_elise(patch["elise"])
        if "nexusos" in patch:  # borné : des adresses d'images, jamais les images elles-mêmes
            import json as _json
            if len(_json.dumps(patch["nexusos"], ensure_ascii=False)) > 4_000_000:
                raise HTTPException(413, "Bureau trop lourd")
        if "shop_prices" in patch:
            if len(patch["shop_prices"]) > 200 or any(not re.fullmatch(r"[a-z0-9-]{2,24}", k) or not (0 <= v < 1000) for k, v in patch["shop_prices"].items()):
                raise HTTPException(400, "Prix invalide (entre 0 et 999 €)")
            patch["shop_prices"] = {k: round(v, 2) for k, v in patch["shop_prices"].items()}
        await db.atelier_config.update_one({"_id": "main"}, {"$set": {**(await get_config()), **patch}}, upsert=True)
        return await get_config()

    # 20 déc. (Brichel : « tout est important ») : tout ce que le créateur règle sur un appareil (modes d'affichage, mémoire de l'Équipe,
    # lectures, signets…) suit son compte. Une valeur texte par clé, avec l'heure de son changement ; la plus récente gagne.
    @r.get("/suivi")
    async def suivi_lire():
        c = await db.atelier_config.find_one({"_id": "main"}, {"_id": 0, "suivi": 1})
        return {"suivi": (c or {}).get("suivi") or {}}

    @r.put("/suivi")
    async def suivi_garder(body: Dict[str, Any]):
        cles = body.get("cles") if isinstance(body, dict) else None
        if not isinstance(cles, dict) or len(cles) > 400:
            raise HTTPException(400, "Format invalide")
        c = await db.atelier_config.find_one({"_id": "main"}, {"_id": 0, "suivi": 1})
        S = (c or {}).get("suivi") or {}
        sets = {}
        for k, v in cles.items():
            if not (isinstance(k, str) and re.fullmatch(r"[A-Za-z0-9_%:-]{2,400}", k) and isinstance(v, dict)):
                continue
            if re.search(r"(token|jeton|secret|passw|mot-?de-?passe|api.?key|[-_]key$|totp|2fa|otp|tour-h|sesame|bearer)", unquote(k), re.I):
                continue  # jamais un secret, même si un appareil en envoyait un
            val, t = v.get("v"), v.get("t")
            if not isinstance(val, str) or len(val) > 200_000 or not isinstance(t, (int, float)):
                continue
            if k in S and (S[k] or {}).get("t", 0) >= t:
                continue
            sets[f"suivi.{k}"] = {"v": val, "t": t}
        if len(S) + len(sets) > 3000:
            raise HTTPException(413, "Trop de réglages")
        if sets:
            await db.atelier_config.update_one({"_id": "main"}, {"$set": sets}, upsert=True)
        return {"ok": True, "n": len(sets)}

    @r.get("/bootstrap")
    async def bootstrap():
        universes = await db.atelier_universes.find({}, {"_id": 0}).sort("order", 1).to_list(500)
        items = await db.atelier_items.find({}, {"_id": 0}).sort("updated_at", -1).to_list(5000)
        tasks = await db.atelier_tasks.find({}, {"_id": 0}).sort("created_at", -1).to_list(5000)
        links = await db.atelier_links.find({}, {"_id": 0}).sort("order", 1).to_list(2000)
        records = await db.atelier_records.find({}, {"_id": 0}).to_list(10000)
        return {"universes": universes, "items": items, "tasks": tasks, "links": links, "records": records, "config": await get_config()}

    # ---- cockpit carrière : objectifs, agenda, budget, collaborations
    REC_KINDS = {"goals", "events", "budget", "contacts", "tpl", "vhs"}  # tpl : modèles du Cockpit ; vhs : la vidéothèque du Salon

    @r.post("/records/{rk}")
    async def create_record(rk: str, body: Dict[str, Any]):
        if rk not in REC_KINDS:
            raise HTTPException(400, "Type inconnu")
        doc = {**{k: v for k, v in body.items() if k not in ("id", "_id", "rk")}, "id": str(uuid.uuid4()), "rk": rk, "created_at": now_iso()}
        await db.atelier_records.insert_one(dict(doc))
        doc.pop("_id", None)
        return doc

    @r.put("/records/{rk}/{rid}")
    async def update_record(rk: str, rid: str, body: Dict[str, Any]):
        patch = {k: v for k, v in body.items() if k not in ("id", "_id", "rk", "created_at")}
        res = await db.atelier_records.update_one({"id": rid, "rk": rk}, {"$set": patch})
        if not res.matched_count:
            raise HTTPException(404, "Introuvable")
        return await db.atelier_records.find_one({"id": rid}, {"_id": 0})

    @r.delete("/records/{rk}/{rid}")
    async def delete_record(rk: str, rid: str):
        await db.atelier_records.delete_one({"id": rid, "rk": rk})
        return {"ok": True}

    # ---- bureau & salon : apps, vidéos, musiques, liens
    @r.post("/links")
    async def create_link(body: LinkIn):
        doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": now_iso()}
        await db.atelier_links.insert_one(dict(doc))
        return doc

    @r.put("/links/{lid}")
    async def update_link(lid: str, body: LinkIn):
        res = await db.atelier_links.update_one({"id": lid}, {"$set": body.model_dump()})
        if not res.matched_count:
            raise HTTPException(404, "Lien introuvable")
        return await db.atelier_links.find_one({"id": lid}, {"_id": 0})

    @r.delete("/links/{lid}")
    async def delete_link(lid: str):
        await db.atelier_links.delete_one({"id": lid})
        return {"ok": True}

    # ---- univers
    @r.post("/universes")
    async def create_universe(body: UniverseIn):
        doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": now_iso(), "updated_at": now_iso()}
        await db.atelier_universes.insert_one(dict(doc))
        return doc

    @r.put("/universes/{uid}")
    async def update_universe(uid: str, body: UniverseIn):
        res = await db.atelier_universes.update_one({"id": uid}, {"$set": {**body.model_dump(), "updated_at": now_iso()}})
        if not res.matched_count:
            raise HTTPException(404, "Univers introuvable")
        return await db.atelier_universes.find_one({"id": uid}, {"_id": 0})

    @r.delete("/universes/{uid}")
    async def delete_universe(uid: str):
        # les éléments ne sont jamais supprimés en cascade : ils retournent dans l'Inbox
        await db.atelier_items.update_many({"universe_id": uid}, {"$set": {"universe_id": None}})
        await db.atelier_tasks.update_many({"universe_id": uid}, {"$set": {"universe_id": None}})
        await db.atelier_universes.delete_one({"id": uid})
        return {"ok": True}

    # ---- éléments (notes, scènes, fiches…) avec historique de versions
    def check_kind(k):
        if k not in KINDS:
            raise HTTPException(400, "Type d'élément inconnu")

    async def _garde_element(body):
        if len(json.dumps(body.fields, default=str)) > MAX_FIELDS:
            raise HTTPException(413, "Cet élément est trop lourd.")

    @r.post("/items")
    async def create_item(body: ItemIn):
        check_kind(body.kind)
        _rythme("element", 800, 600)
        await _garde_element(body)
        if not _exempte() and await db.atelier_items.count_documents({}) >= MAX_ELEMENTS:
            raise HTTPException(413, "Ton Atelier compte déjà 60 000 éléments. Range un peu avant d'en créer d'autres.")
        doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": now_iso(), "updated_at": now_iso()}
        await db.atelier_items.insert_one(dict(doc))
        return doc

    @r.put("/items/{iid}")
    async def update_item(iid: str, body: ItemIn):
        check_kind(body.kind)
        _rythme("maj", 3000, 600)
        await _garde_element(body)
        old = await db.atelier_items.find_one({"id": iid}, {"_id": 0})
        if not old:
            raise HTTPException(404, "Élément introuvable")
        if (old.get("content") or "") != body.content or (old.get("title") or "") != body.title:
            last = await db.atelier_versions.find_one({"item_id": iid}, {"_id": 0, "at": 1}, sort=[("at", -1)])
            # une sauvegarde de version au plus toutes les 5 minutes
            if not last or (datetime.now(timezone.utc) - datetime.fromisoformat(last["at"])).total_seconds() > 300:
                await db.atelier_versions.insert_one({"id": str(uuid.uuid4()), "item_id": iid, "at": now_iso(), "data": old})
                ids = [v["id"] async for v in db.atelier_versions.find({"item_id": iid}, {"id": 1}).sort("at", -1).skip(40)]
                if ids:
                    await db.atelier_versions.delete_many({"id": {"$in": ids}})
        await db.atelier_items.update_one({"id": iid}, {"$set": {**body.model_dump(), "updated_at": now_iso()}})
        return await db.atelier_items.find_one({"id": iid}, {"_id": 0})

    @r.delete("/items/{iid}")
    async def delete_item(iid: str):
        old = await db.atelier_items.find_one({"id": iid}, {"_id": 0})
        if old:
            await db.atelier_trash.insert_one({"id": iid, "at": now_iso(), "data": old})
        await db.atelier_items.delete_one({"id": iid})
        await db.atelier_items.update_many({"links": iid}, {"$pull": {"links": iid}})
        return {"ok": True}

    @r.get("/items/{iid}/versions")
    async def item_versions(iid: str):
        return await db.atelier_versions.find({"item_id": iid}, {"_id": 0}).sort("at", -1).to_list(40)

    @r.post("/items/{iid}/versions/{vid}/restore")
    async def restore_version(iid: str, vid: str):
        v = await db.atelier_versions.find_one({"id": vid, "item_id": iid}, {"_id": 0})
        if not v:
            raise HTTPException(404, "Version introuvable")
        cur = await db.atelier_items.find_one({"id": iid}, {"_id": 0})
        if cur:
            await db.atelier_versions.insert_one({"id": str(uuid.uuid4()), "item_id": iid, "at": now_iso(), "data": cur})
        data = {k: v["data"].get(k) for k in ItemIn.model_fields if k in v["data"]}
        await db.atelier_items.update_one({"id": iid}, {"$set": {**data, "updated_at": now_iso()}}, upsert=True)
        return await db.atelier_items.find_one({"id": iid}, {"_id": 0})

    # ---- tâches
    @r.post("/tasks")
    async def create_task(body: TaskIn):
        doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": now_iso(), "done_at": ""}
        await db.atelier_tasks.insert_one(dict(doc))
        return doc

    @r.put("/tasks/{tid}")
    async def update_task(tid: str, body: TaskIn):
        old = await db.atelier_tasks.find_one({"id": tid}, {"_id": 0})
        if not old:
            raise HTTPException(404, "Tâche introuvable")
        done_at = old.get("done_at") or ""
        if body.done and not old.get("done"):
            done_at = now_iso()
        if not body.done:
            done_at = ""
        await db.atelier_tasks.update_one({"id": tid}, {"$set": {**body.model_dump(), "done_at": done_at}})
        return await db.atelier_tasks.find_one({"id": tid}, {"_id": 0})

    @r.delete("/tasks/{tid}")
    async def delete_task(tid: str):
        await db.atelier_tasks.delete_one({"id": tid})
        return {"ok": True}

    # ---- sauvegarde complète
    @r.get("/export")
    async def export_all():
        data = await bootstrap()
        data["versions"] = await db.atelier_versions.find({}, {"_id": 0}).to_list(20000)
        data["exported_at"] = now_iso()
        return data

    return r
