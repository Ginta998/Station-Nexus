# Les planches : lire un manga, une BD ou un webtoon comme on lit un livre.
#  - l'artiste envoie son document (PDF, CBZ/ZIP d'images, ou des images) dans un chapitre ;
#  - chaque page devient une image WebP légère, rangée à part (collection « planches ») ;
#  - le lecteur reçoit des liens éphémères, signés pour son compte : une page d'un chapitre payant
#    ne sort jamais sans les mêmes vérifications que le texte (achat, abonnement, sortie, âge).
import base64
import io
import re
import uuid
import zipfile
from typing import Callable, List, Optional

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.responses import Response
from PIL import Image

from remparts import check_link, sign_link

MAX_ENVOI = 150 * 2**20          # un envoi : 150 Mo au plus
MAX_PAGES = 400                  # pages par chapitre
HAUTEUR = 1800                   # assez net pour un écran de tablette, sans peser
QUALITE = 80
SENS = ("ltr", "rtl", "vertical")
IMG = re.compile(r"\.(png|jpe?g|webp|gif|bmp)$", re.I)
Image.MAX_IMAGE_PIXELS = 80_000_000  # contre les images piégées (bombes de décompression)


def _naturel(nom: str):
    """Trier « page2 » avant « page10 », comme un humain."""
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", nom)]


def _webp(im: Image.Image) -> tuple:
    im = im.convert("RGB")
    long_max = HAUTEUR if im.height >= im.width else int(HAUTEUR * 1.5)  # double page à l'horizontale : un peu plus large
    if max(im.size) > long_max:
        r = long_max / max(im.size)
        im = im.resize((max(1, int(im.width * r)), max(1, int(im.height * r))), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, "WEBP", quality=QUALITE, method=4)
    return out.getvalue(), im.width, im.height


def pages_du_document(nom: str, data: bytes) -> List[tuple]:
    """Transforme un envoi en pages (octets WebP, largeur, hauteur). Lève ValueError si le format n'est pas lisible."""
    nom = (nom or "").lower()
    if data[:5] == b"%PDF-" or nom.endswith(".pdf"):
        import pymupdf
        doc = pymupdf.open(stream=data, filetype="pdf")
        if doc.page_count > MAX_PAGES:
            raise ValueError(f"Trop de pages ({doc.page_count}) : {MAX_PAGES} au plus par chapitre")
        res = []
        for p in doc:
            zoom = min(3.0, HAUTEUR / max(1.0, p.rect.height))
            pix = p.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
            res.append(_webp(Image.open(io.BytesIO(pix.tobytes("png")))))
        return res
    if data[:2] == b"PK" or nom.endswith((".cbz", ".zip")):
        z = zipfile.ZipFile(io.BytesIO(data))
        infos = [i for i in z.infolist() if not i.is_dir() and IMG.search(i.filename) and "__MACOSX" not in i.filename and not i.filename.split("/")[-1].startswith(".")]
        if not infos:
            raise ValueError("Aucune image dans l'archive")
        if len(infos) > MAX_PAGES:
            raise ValueError(f"Trop de pages ({len(infos)}) : {MAX_PAGES} au plus par chapitre")
        if sum(i.file_size for i in infos) > 4 * MAX_ENVOI:
            raise ValueError("Archive trop lourde une fois décompressée")
        infos.sort(key=lambda i: _naturel(i.filename))
        return [_webp(Image.open(io.BytesIO(z.read(i)))) for i in infos]
    if IMG.search(nom) or data[:4] in (b"\x89PNG", b"RIFF") or data[:3] == b"\xff\xd8\xff":
        return [_webp(Image.open(io.BytesIO(data)))]
    raise ValueError("Format non reconnu : PDF, CBZ, ZIP ou images")


def build_planches(db, require_admin: Callable, optional_uid: Callable, has_access: Callable, admin_ici: Callable,
                   viewer_minor: Callable, hide_unreleased: Callable, member_tier: Callable, site_tiers: Callable, deja_sortie: Callable = None):
    r = APIRouter()

    async def _chapitre(cid: str, chid: str):
        cr = await db.creations.find_one({"id": cid}, {"_id": 0})
        if not cr:
            raise HTTPException(404, "Création introuvable")
        chs = cr.get("chapters") or []
        i = next((k for k, c in enumerate(chs) if c.get("id") == chid), None)
        if i is None:
            raise HTTPException(404, "Chapitre introuvable")
        return cr, chs, i

    async def _peut_lire(uid: Optional[str], cr: dict, chid: str) -> bool:
        """Les mêmes règles que le texte d'un chapitre : sortie, âge, achat ou abonnement, chapitres gratuits."""
        if uid and await admin_ici(uid):
            return True
        vis = hide_unreleased({**cr, "chapters": [dict(c) for c in cr.get("chapters") or []]}, await member_tier(uid), await site_tiers())
        chs = vis.get("chapters") or []
        i = next((k for k, c in enumerate(chs) if c.get("id") == chid), None)
        if i is None:
            return False
        if cr.get("rating") == "18" and await viewer_minor(uid):
            return False
        if not cr.get("is_paid") or await has_access(uid, cr):
            return True
        return i < int(cr.get("free_chapters") or 0)

    async def _poser(cid, chs, i, ids):
        chs[i]["planches"] = ids
        chs[i]["pages"] = len(ids)
        await db.creations.update_one({"id": cid}, {"$set": {"chapters": chs}})

    @r.post("/creations/{cid}/chapters/{chid}/planches")
    async def envoyer(cid: str, chid: str, files: List[UploadFile] = File(...), mode: str = Form("ajouter"), _a=Depends(require_admin)):
        cr, chs, i = await _chapitre(cid, chid)
        pages, total = [], 0
        for f in sorted(files, key=lambda f: _naturel(f.filename or "")):
            data = await f.read()
            total += len(data)
            if total > MAX_ENVOI:
                raise HTTPException(413, "Envoi trop lourd (150 Mo au plus) : envoie le chapitre en plusieurs fois")
            try:
                pages += pages_du_document(f.filename or "", data)
            except ValueError as e:
                raise HTTPException(400, f"{f.filename} : {e}")
            except Exception:  # noqa: BLE001
                raise HTTPException(400, f"{f.filename} : fichier illisible")
        if not pages:
            raise HTTPException(400, "Aucune page trouvée")
        anciens = list(chs[i].get("planches") or [])
        if mode == "remplacer":
            await db.planches.delete_many({"creation_id": cid, "chapter_id": chid})
            anciens = []
        if len(anciens) + len(pages) > MAX_PAGES:
            raise HTTPException(400, f"{MAX_PAGES} pages au plus par chapitre")
        ids = []
        for data, w, h in pages:
            pid = uuid.uuid4().hex
            await db.planches.insert_one({"id": pid, "creation_id": cid, "chapter_id": chid, "w": w, "h": h,
                                          "size": len(data), "data": base64.b64encode(data).decode()})
            ids.append(pid)
        await _poser(cid, chs, i, anciens + ids)
        return {"ok": True, "pages": len(anciens) + len(ids), "ajoutees": len(ids), "octets": sum(len(p[0]) for p in pages)}

    @r.delete("/creations/{cid}/chapters/{chid}/planches")
    async def vider(cid: str, chid: str, _a=Depends(require_admin)):
        cr, chs, i = await _chapitre(cid, chid)
        await db.planches.delete_many({"creation_id": cid, "chapter_id": chid})
        await _poser(cid, chs, i, [])
        return {"ok": True}

    @r.put("/creations/{cid}/chapters/{chid}/planches/ordre")
    async def ordonner(cid: str, chid: str, body: dict, _a=Depends(require_admin)):
        cr, chs, i = await _chapitre(cid, chid)
        ids = [str(x) for x in (body.get("ids") or [])]
        if sorted(ids) != sorted(chs[i].get("planches") or []):
            raise HTTPException(400, "L'ordre doit contenir exactement les pages du chapitre")
        await _poser(cid, chs, i, ids)
        return {"ok": True}

    @r.post("/creations/{cid}/chapters/{chid}/planches/lien")
    async def liens(cid: str, chid: str, authorization: Optional[str] = Header(None)):
        """Les adresses des pages pour ce lecteur, valables le temps d'une lecture."""
        cr, chs, i = await _chapitre(cid, chid)
        uid = await optional_uid(authorization)
        if not await _peut_lire(uid, cr, chid):
            raise HTTPException(403, "Débloque l'œuvre pour lire ce chapitre")
        if deja_sortie:
            await deja_sortie(cid, uid)
        ids = chs[i].get("planches") or []
        tailles = {p["id"]: (p.get("w"), p.get("h")) async for p in db.planches.find({"id": {"$in": ids}}, {"_id": 0, "id": 1, "w": 1, "h": 1})}
        jeton = sign_link(cid, "pl:" + chid, uid or "anon")
        return {"sens": cr.get("sens_lecture") or "ltr", "pages": [
            {"url": f"/api/creations/{cid}/planches/{pid}?l={jeton}", "w": tailles.get(pid, (0, 0))[0], "h": tailles.get(pid, (0, 0))[1]} for pid in ids]}

    @r.get("/atelier/images")
    async def images_atelier(_a=Depends(require_admin)):
        """Ce qui est dessiné dans l'Atelier, pour l'envoyer à quelqu'un : les chapitres en planches, les galeries, les œuvres d'une seule image.
        Des titres et des nombres seulement ; les images viennent quand l'artiste choisit."""
        out = []
        P = {"_id": 0, "id": 1, "title": 1, "updated_at": 1, "created_at": 1, "launch_type": 1, "chapters.id": 1, "chapters.title": 1, "chapters.planches": 1, "gallery": 1}
        async for c in db.creations.find({"$or": [{"chapters.planches.0": {"$exists": True}}, {"gallery.0": {"$exists": True}}, {"launch_type": "info", "coming_soon": {"$ne": True}}]}, P):
            maj = str(c.get("updated_at") or c.get("created_at") or ""); chs = c.get("chapters") or []; base = {"creation_id": c["id"], "maj": maj}; fait = False
            for ch in chs:
                pl = ch.get("planches") or []
                if pl:
                    fait = True; out.append({**base, "chapitre_id": ch["id"], "titre": f"{c.get('title') or ''}, {ch.get('title') or ''}" if len(chs) > 1 else c.get("title") or "", "n": len(pl), "vignette": f"/api/creations/{c['id']}/planches/{pl[0]}?l={sign_link(c['id'], 'pl:' + ch['id'], 'atelier')}"})
            if c.get("gallery"):
                fait = True; out.append({**base, "titre": c.get("title") or "", "n": len(c["gallery"])})
            if not fait and c.get("launch_type") == "info":
                out.append({**base, "titre": c.get("title") or "", "n": 0})
        return out

    @r.get("/creations/{cid}/planches/{pid}")
    async def page(cid: str, pid: str, l: str = ""):
        p = await db.planches.find_one({"id": pid, "creation_id": cid}, {"_id": 0})
        if not p:
            raise HTTPException(404, "Page introuvable")
        if not check_link(cid, "pl:" + p["chapter_id"], l):
            raise HTTPException(403, "Ce lien a expiré : rouvre le chapitre depuis la Station")
        return Response(base64.b64decode(p["data"]), media_type="image/webp",
                        headers={"Cache-Control": "private, max-age=10800", "X-Content-Type-Options": "nosniff"})

    return r
