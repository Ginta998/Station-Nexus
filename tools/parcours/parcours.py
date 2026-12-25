#!/usr/bin/env python3
"""
Les parcours : un robot utilise l'aperçu comme toi (navigateur invisible, téléphone 390 px et ordinateur 1280 px),
touche les boutons dans l'ordre et vérifie que le bon résultat arrive. À relancer avant chaque push.

Ils tournent sur l'APERÇU (faux serveur, données de démonstration), jamais sur la vraie Station : rien de privé ici.
L'aperçu se construit hors du dépôt (ses images de démonstration n'ont pas leur place sur GitHub), puis se sert en local :
    cd <dossier de l'aperçu construit> && python3 -m http.server 8766
    python3 tools/parcours/parcours.py                 # tous les parcours, téléphone puis ordinateur
    python3 tools/parcours/parcours.py feuilleton 390  # un parcours, une largeur
Données attendues dans l'aperçu : Born X Burn (cr1, 6 chapitres), Cosmic Bunny (cr2, épisodes écrits sans lien),
La Cité des Cieux (cr3, épisodes sans lien ni texte), S.A.M (cr13, épisodes avec liens YouTube).
Les captures vont dans /tmp/parcours/.
"""
import os, sys, traceback
from playwright.sync_api import sync_playwright

BASE = os.environ.get("NX_APERCU", "http://localhost:8766/index.html")
OUT = "/tmp/parcours"; os.makedirs(OUT, exist_ok=True)


class Ctx:
    def __init__(self, p, W):
        self.p, self.W, self.err, self.b = p, W, [], None

    def ouvrir(self, chemin=None, atelier=False):
        if self.b: self.b.close()
        self.b = self.p.chromium.launch()
        pg = self.b.new_page(viewport={"width": self.W, "height": 844 if self.W < 600 else 860})
        pg.on("pageerror", lambda e: self.err.append(str(e)[:300]))
        # l'alerte rouge de Sayuri (données de démonstration de l'aperçu) couvre l'écran : hors sujet pour ces parcours
        pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='[data-testid=alerte-rouge]{display:none!important}';document.head.appendChild(s)})")
        if atelier:
            pg.add_init_script("try{sessionStorage.setItem('nx-at-view','creations')}catch(e){}")
            pg.goto(BASE + "#atelier"); pg.wait_for_selector("[data-testid=pub-ramener]", timeout=60000); pg.wait_for_timeout(5000); pg.evaluate("document.querySelector('[data-testid=pub-ramener]').click()"); pg.wait_for_selector("[data-testid=rapatriement-go]", timeout=20000)
        else:
            pg.add_init_script(f"window.__NX_START='{chemin}'")
            pg.goto(BASE); pg.wait_for_timeout(6000)
        self.pg = pg; return pg

    def toasts(self):
        return self.pg.evaluate("[...document.querySelectorAll('[data-sonner-toast]')].map(t=>t.textContent)")

    def db(self, js):
        return self.pg.evaluate(js)

    def capture(self, nom):
        self.pg.screenshot(path=f"{OUT}/{nom}_{self.W}.png")

    def fiche(self, cid):
        pg = self.ouvrir(f"/oeuvre/{cid}")
        # Monde de l'œuvre : sur téléphone, « Modifier l'œuvre » est rangé dans le menu du HUD
        if not pg.locator("[data-testid=detail-edit]:visible").count() and pg.locator("[data-testid=nw-hudmenu]").count():
            pg.click("[data-testid=nw-hudmenu]"); pg.wait_for_timeout(500)
        pg.click("[data-testid=detail-edit]"); pg.wait_for_timeout(2500)
        return pg

    def rapatrier(self):
        pg = self.ouvrir(atelier=True)
        pg.evaluate("document.querySelectorAll('button').forEach(b=>{if(/Plus tard/.test(b.textContent))b.click()})")
        pg.click("[data-testid=rapatriement-go]"); pg.wait_for_selector("[data-testid=rapatriement-bilan]", timeout=90000); pg.wait_for_timeout(500)
        return pg


CACHE_ALERTE = "document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='[data-testid=alerte-rouge]{display:none!important}';document.head.appendChild(s)})"


def editer(pg):
    """« Modifier l'œuvre » : bouton direct sur PC, dans le menu du monde sur téléphone."""
    if not pg.locator("[data-testid=detail-edit]:visible").count() and pg.locator("[data-testid=nw-hudmenu]").count():
        pg.click("[data-testid=nw-hudmenu]"); pg.wait_for_timeout(500)
    pg.click("[data-testid=detail-edit]")


def ouvrir_ch1(pg):
    """« Lire le chapitre 1 » (ancienne fiche) ou « Commencer » dans le menu du monde de l'œuvre."""
    b = pg.locator("button:visible", has_text="Lire le chapitre 1")
    if b.count(): b.first.click()
    else: pg.click("[data-testid=nw-rq-go]")


def lire_ch1(c):
    pg = c.ouvrir("/oeuvre/cr1")
    ouvrir_ch1(pg); pg.wait_for_timeout(2500)
    if c.W >= 900: pg.mouse.click(497, 286); pg.wait_for_timeout(5000)
    else: pg.mouse.click(c.W // 2, 420); pg.wait_for_timeout(1500)
    return pg


# ---------------- les parcours ----------------

def modifier_livre(c):
    """Modifier dans le livre : une page continue, un long texte collé coule sur les pages suivantes, et c'est enregistré."""
    pg = lire_ch1(c)
    pg.evaluate("document.querySelector('[data-testid=alex-fix]').click()"); pg.wait_for_timeout(1500)
    assert pg.locator(".ax-flow section.ax-ch[contenteditable=true]").count() > 0, "le chapitre n'est pas modifiable d'un seul tenant"
    avant = pg.evaluate("document.querySelector('.ax-flow').scrollWidth")
    pg.evaluate("""(()=>{const p=[...document.querySelectorAll('.ax-flow section.ax-ch p[data-si]')].find(x=>/flammes/.test(x.textContent)); const r=document.createRange(); r.selectNodeContents(p); r.collapse(false); const s=getSelection(); s.removeAllRanges(); s.addRange(r); p.closest('section').focus();})()""")
    txt = "\\n\\n".join([f"Paragraphe collé {i}. " + "La ville brûlait encore au loin. " * 12 for i in range(1, 13)])
    pg.evaluate(f"""(()=>{{const dt=new DataTransfer(); dt.setData('text/plain', "{txt}"); document.activeElement.dispatchEvent(new ClipboardEvent('paste',{{clipboardData:dt,bubbles:true,cancelable:true}}));}})()""")
    pg.wait_for_timeout(1000)
    assert pg.evaluate("document.querySelector('.ax-flow').scrollWidth") > avant, "le texte collé n'a pas ajouté de pages"
    c.capture("modifier_livre")
    pg.locator("[data-testid=alex-fix-save]").click(); pg.wait_for_timeout(3500)
    assert any("correction" in t for t in c.toasts()), f"pas de confirmation : {c.toasts()}"
    assert "Paragraphe collé 12" in c.db("window.__NX_DB.creations.find(x=>x.id==='cr1').chapters[0].content"), "le texte collé n'est pas enregistré"


def fiche_oeuvre(c):
    """Page de l'œuvre : l'identité s'enregistre, un chapitre se dépublie puis se programme (classification demandée une fois)."""
    pg = c.rapatrier(); pg.click("[data-testid=rapatriement-ok]"); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('[data-testid=pub-o-cr1]').click()"); pg.wait_for_timeout(3000)
    c.capture("fiche_oeuvre")
    if not pg.locator("[data-testid=fiche-identite-accroche]").count(): pg.evaluate("document.querySelector('[data-testid=fiche-identite-pli]').click()"); pg.wait_for_timeout(500)
    pg.fill("[data-testid=fiche-identite-accroche]", "Naître dans les flammes, vivre dans la cendre")
    pg.click("[data-testid=fiche-identite-ok]"); pg.wait_for_timeout(1500)
    assert "Identité enregistrée" in c.toasts(), f"identité : {c.toasts()}"
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(1500)
    pg.locator("[data-testid^=chap-depub-]").last.click(); pg.wait_for_timeout(300)
    pg.locator("[data-testid^=chap-depub-ok-]").last.click(); pg.wait_for_timeout(2500)
    assert any("retiré" in t for t in c.toasts()), f"dépublier : {c.toasts()}"
    pg.locator("[data-testid^=chap-prog-]").last.click(); pg.wait_for_timeout(300)
    pg.locator("[data-testid^=chap-prog-ok-]").last.click(); pg.wait_for_timeout(1500)
    assert pg.locator("[data-testid=chap-classe]").count() == 1, "la classification n'est pas demandée pour une œuvre non classée"


def masquer(c):
    """Masquer un chapitre : il quitte la vitrine sans être dépublié, se réaffiche ; même chose pour un épisode vidéo."""
    pg = c.rapatrier(); pg.click("[data-testid=rapatriement-ok]"); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('[data-testid=pub-o-cr1]').click()"); pg.wait_for_timeout(3000)
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(1500)
    pg.locator("[data-testid^=chap-masquer-]").first.click(); pg.wait_for_timeout(2500)
    assert c.db("window.__NX_DB.creations.find(x=>x.id==='cr1').chapters[0].masque") is True, "le chapitre n'est pas masqué"
    assert pg.locator(".k-masque").count() >= 1, "l'état « Masqué » ne s'affiche pas"
    c.capture("masquer")
    pg.locator("[data-testid^=chap-afficher-]").first.click(); pg.wait_for_timeout(2500)
    assert not c.db("window.__NX_DB.creations.find(x=>x.id==='cr1').chapters[0].masque"), "le chapitre ne se réaffiche pas"
    pg = c.fiche("cr13")
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(1500)
    pg.click("[data-testid=ep-masquer-0]"); pg.wait_for_timeout(2000)
    assert c.db("window.__NX_DB.creations.find(x=>x.id==='cr13').episodes[0].masque") is True, "l'épisode n'est pas masqué"
    c.capture("masquer_episode")


def manuscrit_marge(c):
    """Manuscrit : note du chapitre, fiche personnage depuis un modèle, version de scène comparée, export EPUB et Word."""
    import zipfile, io
    pg = c.rapatrier(); pg.click("[data-testid=rapatriement-ok]"); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('[data-testid=pub-o-cr1]').click()"); pg.wait_for_timeout(3000)
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(1500)
    pg.click("[data-testid=chap-0]"); pg.wait_for_timeout(5000)
    pg.click("[data-testid=ms-rail-fiches]"); pg.wait_for_timeout(800)
    pg.fill("[data-testid=ms-note]", "Placer la cicatrice avant la scène du toit."); pg.click("[data-testid=ms-note-ok]"); pg.wait_for_timeout(1200)
    pg.click("[data-testid=ms-fiche-add-character]"); pg.fill("[data-testid=ms-fiche-nom]", "Kaï"); pg.click("[data-testid=ms-tpl-personnage-express]"); pg.wait_for_timeout(1500)
    assert "Note du chapitre enregistrée" in c.toasts() and pg.locator("[data-testid=ms-fiches] .mf-f").count() == 1, f"fiches : {c.toasts()}"
    c.capture("manuscrit_marge")
    pg.click(".msx-ph button[aria-label=Fermer]"); pg.wait_for_timeout(400)
    pg.click("[data-testid=ms-ver]"); pg.wait_for_timeout(600)
    pg.fill("[data-testid=ms-vscene-nom]", "Fin sombre"); pg.click("[data-testid=ms-vscene-garder]"); pg.wait_for_timeout(1500)
    pg.click("[data-testid=ms-ver]"); pg.wait_for_timeout(400)
    pg.evaluate("""(()=>{const f=document.querySelector('.msx-flow[contenteditable=true]'); const p=f.querySelector('p'); p.textContent='Une phrase toute neuve ouvre la scène. '+p.textContent; f.dispatchEvent(new InputEvent('input',{bubbles:true}));})()""")
    pg.wait_for_timeout(2000)
    pg.click("[data-testid=ms-ver]"); pg.wait_for_timeout(600)
    pg.locator("[data-testid^=ms-vscene-cmp-]").first.click(); pg.wait_for_timeout(800)
    assert "Une phrase toute neuve" in (pg.locator("[data-testid=ms-cmp] .mf-cmpb ins").first.text_content() or ""), "la comparaison ne montre pas l'ajout"
    pg.click("[data-testid=ms-ver]"); pg.wait_for_timeout(400)
    if pg.locator(".msx-done").count(): pg.click(".msx-done"); pg.wait_for_timeout(500)
    pg.click("[data-testid=ms-rail-publier]"); pg.wait_for_timeout(800)
    for k, part in (("epub", "OEBPS/ch001.xhtml"), ("docx", "word/document.xml")):
        with pg.expect_download() as d: pg.click(f"[data-testid=ms-export-{k}]")
        z = zipfile.ZipFile(io.BytesIO(open(d.value.path(), "rb").read()))
        assert "Une phrase toute neuve" in z.read(part).decode(), f"l'export {k} n'a pas le texte"


def sortie(c):
    """La sortie : qui peut l'ouvrir, où en est l'histoire, le récapitulatif (la date vit sur la page)."""
    pg = c.fiche("cr1")
    pg.click("[data-testid=fiche-sortie]"); pg.wait_for_timeout(1500)
    assert pg.locator(".rls-recap").count() == 1 and pg.locator(".rls-t").count() == 4, "la sortie visuelle n'est pas là"
    c.capture("sortie")


def reecrire(c):
    """« Réécrire le chapitre » ouvre le Manuscrit sur ce chapitre, par-dessus la lecture."""
    pg = c.fiche("cr1")
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(1500)
    if pg.locator("[data-testid=fiche-demande-oui]").count(): pg.click("[data-testid=fiche-demande-oui]"); pg.wait_for_timeout(4000)
    pg.click("[data-testid=chap-close]"); pg.wait_for_timeout(600); pg.click("[data-testid=fiche-close]"); pg.wait_for_timeout(800)
    ouvrir_ch1(pg); pg.wait_for_timeout(3500)
    if c.W < 900: pg.mouse.click(195, 420); pg.wait_for_timeout(1500)
    else: pg.mouse.click(497, 286); pg.wait_for_timeout(5000)
    pg.evaluate("document.querySelector('[data-testid=alex-edit-chapter]').click()"); pg.wait_for_timeout(4000)
    assert pg.locator("[data-testid=ms-addch], .msx-tab").count() > 0, "le Manuscrit ne s'est pas ouvert"
    c.capture("reecrire")


def feuilleton(c):
    """Cosmic Bunny : « feuilleton écrit », le texte passe dans le Manuscrit, l'apparence et les commentaires suivent, l'objet reste la cassette."""
    pg = c.ouvrir("/oeuvre/cr2")
    pg.evaluate("window.__NX_DB.comments.push({id:'cmx',creation_id:'cr2',name:'Lou',text:'Le terrier, quelle ambiance !',episode_index:0,episode_label:'Épisode 1 · Le Terrier',chapter_id:'cr2ep1',parent_id:'',created_at:new Date().toISOString()})")
    editer(pg); pg.wait_for_timeout(2500)
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(800)
    assert pg.locator("[data-testid=fiche-nature]").count() == 1, "la question feuilleton / série n'est pas posée"
    ws0 = c.db("window.__NX_DB.creations.find(x=>x.id==='cr2').world_style") or "vhs"
    pg.click("[data-testid=nature-feuilleton]"); pg.wait_for_timeout(5000)
    lt, ws, of, ul = c.db("(()=>{const x=window.__NX_DB.creations.find(x=>x.id==='cr2'); return [x.launch_type,x.world_style,x.object_format,x.unit_label]})()")
    assert lt == "chapters" and ws == ws0 and of == "vhs" and ul == "Épisodes", f"passage : {lt} {ws} {of} {ul}"
    assert pg.locator("[data-testid=fiche-chapitres]").count() == 1, "la liste des épisodes écrits ne s'ouvre pas"
    pg.click("[data-testid=chap-close]"); pg.wait_for_timeout(500)
    pg.click("[data-testid=fiche-objet]"); pg.wait_for_timeout(800)
    assert pg.locator("[data-testid=fiche-objet-q]").count() == 1, "l'objet cassette n'est pas protégé par la question"
    pg.click("[data-testid=objet-garder]"); pg.wait_for_timeout(1200)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
    c.capture("feuilleton")


def feuilleton_commentaires(c):
    """Après le passage, le commentaire d'un épisode est toujours visible côté visiteur."""
    b = c.p.chromium.launch(); pg = b.new_page(viewport={"width": c.W, "height": 844 if c.W < 600 else 860}); pg.on("pageerror", lambda e: c.err.append(str(e)[:300])); pg.add_init_script(CACHE_ALERTE)
    pg.add_init_script("window.__NX_START='/oeuvre/cr2'; const _t=setInterval(()=>{ if(window.__NX_DB){ clearInterval(_t); window.__NX_DB.comments.push({id:'cmx',creation_id:'cr2',name:'Lou',text:'Le terrier, quelle ambiance !',episode_index:0,episode_label:'Épisode 1 · Le Terrier',chapter_id:'cr2ep1',parent_id:'',created_at:new Date().toISOString()}); } },1);")
    pg.goto(BASE); pg.wait_for_timeout(6000)
    editer(pg); pg.wait_for_timeout(2500)
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(800); pg.click("[data-testid=nature-feuilleton]"); pg.wait_for_timeout(5000)
    pg.click("[data-testid=chap-close]"); pg.wait_for_timeout(500); pg.click("[data-testid=fiche-close]"); pg.wait_for_timeout(3000)
    pg.evaluate("[...document.querySelectorAll('button')].find(b=>/commentaires/i.test(b.textContent))?.click()"); pg.wait_for_timeout(1500)
    ok = pg.evaluate("document.body.innerText.includes('Le terrier, quelle ambiance')")
    pg.screenshot(path=f"{OUT}/feuilleton_commentaires_{c.W}.png"); b.close()
    assert ok, "le commentaire de l'épisode a disparu après le passage"


def serie_video(c):
    """S.A.M : la liste des épisodes, la fiche (avant-première), la suppression, l'ordre en une fois et protégé."""
    pg = c.fiche("cr13")
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(1500)
    assert pg.locator("[data-testid=fiche-episodes]").count() == 1, "la liste des épisodes vidéo ne s'ouvre pas"
    pg.click("[data-testid=ep-0]"); pg.wait_for_timeout(1200)
    pg.fill("[data-testid=episode-fiche-titre]", "Épisode 1 — Le guichet")
    pg.locator(".epf input[type=datetime-local]").fill("2027-01-10T18:00"); pg.wait_for_timeout(300)
    pg.locator(".epf-avp-r button", has_text="3 j avant").click()
    pg.click("[data-testid=episode-fiche-ok]"); pg.wait_for_timeout(2000)
    t, d = c.db("(()=>{const e=window.__NX_DB.creations.find(x=>x.id==='cr13').episodes[0]; return [e.title,e.early_days]})()")
    assert t == "Épisode 1 — Le guichet" and d == 3, f"fiche d'épisode : {t} {d}"
    pg.click("[data-testid=ep-inverser]"); pg.wait_for_timeout(300)
    c.db("window.__NX_DB.creations.find(x=>x.id==='cr13').episodes.push({id:'zz',title:'Ajouté ailleurs',url:'https://youtu.be/aaaaaaaaaaa'})")
    pg.click("[data-testid=ep-ordre-ok]"); pg.wait_for_timeout(2000)
    assert any("changé ailleurs" in x for x in c.toasts()), f"l'ordre ne prévient pas : {c.toasts()}"
    pg.click("[data-testid=ep-inverser]"); pg.wait_for_timeout(300); pg.click("[data-testid=ep-ordre-ok]"); pg.wait_for_timeout(2000)
    assert c.db("window.__NX_DB.creations.find(x=>x.id==='cr13').episodes[0].title") == "Ajouté ailleurs", "l'ordre n'est pas enregistré"
    n = c.db("window.__NX_DB.creations.find(x=>x.id==='cr13').episodes.length")
    pg.click("[data-testid=ep-suppr-0]"); pg.wait_for_timeout(300); pg.click("[data-testid=ep-suppr-ok-0]"); pg.wait_for_timeout(1800)
    assert c.db("window.__NX_DB.creations.find(x=>x.id==='cr13').episodes.length") == n - 1, "la suppression n'a pas marché"
    c.capture("serie_video")


def serie_sans_lien(c):
    """La Cité des Cieux : répondre « série vidéo » ouvre la liste et la réponse est gardée."""
    pg = c.fiche("cr3")
    pg.click("[data-testid=fiche-contenu]"); pg.wait_for_timeout(800)
    pg.click("[data-testid=nature-video]"); pg.wait_for_timeout(2000)
    assert pg.locator("[data-testid=fiche-episodes]").count() == 1 and c.db("window.__NX_DB.creations.find(x=>x.id==='cr3').serie_video") is True, "la réponse « série vidéo » n'est pas gardée"


def editeur_type(c):
    """Éditeur › Changer de type › Texte : l'écran dit ce qui change, puis tout se fait en un geste."""
    pg = c.fiche("cr2")
    pg.click("[data-testid=fiche-sortie]"); pg.wait_for_timeout(1500)
    pg.locator(".rl-dock button", has_text="Contenu").first.click(); pg.wait_for_timeout(1200)
    pg.locator(".rl-kind button", has_text="Changer de type").click(); pg.wait_for_timeout(500)
    pg.click("[data-testid=editor-launch-chapters]"); pg.wait_for_timeout(500)
    assert pg.locator("[data-testid=editor-type-ask]").count() == 1, "l'écran « ce qui change » ne s'affiche pas"
    pg.click("[data-testid=editor-type-ok]"); pg.wait_for_timeout(6000)
    assert pg.locator("[data-testid=fiche-chapitres]").count() == 1, "le passage en un geste n'a pas ouvert la liste"


def rapatriement(c):
    """Rapatriement : le bilan, et « Répondre » ouvre la question sur la page de l'œuvre."""
    pg = c.rapatrier()
    assert pg.locator("[data-testid=rapatriement-nature]").count() == 1, "les œuvres à préciser ne sont pas listées"
    c.capture("rapatriement")
    # la bulle de Rei peut être ouverte : le bouton doit rester atteignable sans la fermer
    pg.locator("[data-testid=rapatriement-repondre-cr2]").scroll_into_view_if_needed()
    pg.click("[data-testid=rapatriement-repondre-cr2]"); pg.wait_for_timeout(4000)
    assert pg.locator("[data-testid=fiche-nature]").count() == 1, "« Répondre » n'ouvre pas la question"


def controle(c):
    """Contrôle de la Station : chaque création passe sous le scanner ; le bilan propose « Aller voir »."""
    pg = c.rapatrier(); pg.click("[data-testid=rapatriement-ok]"); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('button').forEach(b=>{if(/Plus tard/.test(b.textContent))b.click()})")
    pg.evaluate("document.querySelector('[data-testid=creations-controle]').click()"); pg.wait_for_timeout(1000)
    pg.click("[data-testid=controle-go]"); pg.wait_for_selector("[data-testid=controle-bilan], .ow-rap.ph-fini", timeout=120000); pg.wait_for_timeout(800)
    c.capture("controle")
    n = pg.locator("[data-testid^=controle-cr]").count()
    assert n >= 5, f"trop peu de créations contrôlées : {n}"
    assert pg.locator("[data-testid=controle-bilan]").count() == 1, "pas de bilan « à regarder » (l'aperçu en a forcément)"
    assert pg.locator("[data-testid=controle-completer]").count() <= 1
    pg.locator("[data-testid^=controle-aller-cr2-]").first.click(); pg.wait_for_timeout(4000)
    assert pg.locator("[data-testid=fiche-nature]").count() == 1, "« Aller voir » n'ouvre pas la bonne page"


def pales(pg, sel):
    """Les éléments trop pâles : la couleur de l'icône comparée au fond réellement affiché (pris dans une capture)."""
    import io
    from collections import Counter
    from PIL import Image
    els = pg.evaluate("""(sel) => [...document.querySelectorAll(sel)].map((b) => { const r = b.getBoundingClientRect(); const s = b.querySelector("svg"); if (!s || b.querySelector("img")) return { w: 0 };
      return { n: b.dataset.testid || b.getAttribute("aria-label") || b.className, x: r.left, y: r.top, w: r.width, h: r.height, c: getComputedStyle(s).color }; })
      .filter((e) => e.w > 4 && e.h > 4 && e.y >= 0 && e.y + e.h <= innerHeight)""", sel)
    img = Image.open(io.BytesIO(pg.screenshot())).convert("RGB"); k0 = img.width / pg.viewport_size["width"]
    lum = lambda c: sum(w * ((v / 255) / 12.92 if v / 255 <= .03928 else (((v / 255) + .055) / 1.055) ** 2.4) for w, v in zip((.2126, .7152, .0722), c))
    out = []
    for e in els:
        try: c = tuple(int(float(v)) for v in e["c"][e["c"].index("(") + 1:e["c"].index(")")].replace("/", ",").split(",")[:3])
        except Exception: continue
        crop = img.crop((int(e["x"] * k0) + 2, int(e["y"] * k0) + 2, int((e["x"] + e["w"]) * k0) - 2, int((e["y"] + e["h"]) * k0) - 2)).resize((24, 24))
        fond = Counter(crop.getdata()).most_common(1)[0][0]
        L1, L2 = lum(c), lum(fond); k = (max(L1, L2) + .05) / (min(L1, L2) + .05)
        if k < 2.2: out.append(f"{e['n']} ({k:.1f})")
    return out


def lisibilite(c):
    """Lisibilité : Station au thème sombre (encre blanche) et Atelier clair ; aucune icône de la barre ni du dock ne disparaît."""
    pg = c.ouvrir(atelier=True)
    pg.evaluate("document.querySelectorAll('button').forEach(b=>{if(/Plus tard/.test(b.textContent))b.click()})")
    pg.add_style_tag(content=":root,html,body{--on-media:#ffffff!important;--on-media-2:rgba(255,255,255,.72)!important}")
    pg.wait_for_timeout(400)
    p = pales(pg, "[data-testid=theme-btn],[data-testid=sound-btn],.at-icon,.at-search,.at-dock-b")
    c.capture("lisibilite")
    assert not p, "trop pâle sur son fond : " + ", ".join(p[:6])


PLANTE = "() => /a calé ici/.test(document.body.innerText)"


def parametres(c):
    """Paramètres : chaque onglet s'ouvre sans planter (la page Son plantait du 19 au 22 décembre sans qu'on le voie)."""
    pg = c.ouvrir("/parametres"); ko = []
    for k in "apparence son demarrage bunny compte securite legal admin maj".split():
        pg.evaluate("k => sessionStorage.setItem('nx_set_tab', k)", k); pg.reload(); pg.wait_for_timeout(4500)
        if pg.evaluate(PLANTE) or not pg.locator(f"[data-testid=settings-tab-{k}].on").count(): ko.append(k)
        if k == "son":
            c.capture("parametres_son")
            if not ko: pg.click("[data-testid=son-actuel]"); pg.wait_for_timeout(800); c.capture("parametres_son_roue"); ko += ["la roue des sons"] if pg.evaluate(PLANTE) else []
    assert not ko, "onglets plantés : " + ", ".join(ko)


def pages(c):
    """Toutes les pages de la Station s'ouvrent sans planter."""
    ko = []
    for r in ("/", "/univers/USF", "/contact", "/membres", "/journal", "/journal/nouveau", "/planning", "/etagere", "/partager", "/soutien", "/a-propos",
              "/revenus", "/tour", "/salon", "/legal/cgu", "/resiliation", "/retractation", "/shop", "/marketplace", "/voyage"):
        pg = c.ouvrir(r)
        if pg.evaluate(PLANTE): ko.append(r)
    assert not ko, "pages plantées : " + ", ".join(ko)


def applis(c):
    """Atelier : chaque appli s'ouvre sans planter."""
    c.b and c.b.close(); c.b = c.p.chromium.launch(); pg = c.pg = c.b.new_page(viewport={"width": c.W, "height": 860})
    pg.on("pageerror", lambda e: c.err.append(str(e)[:300])); pg.goto(BASE + "#atelier"); pg.wait_for_function("() => window.__nxos?.apps", timeout=60000); pg.wait_for_timeout(2500)
    L = pg.evaluate("() => { const a = window.__nxos.apps(); return (Array.isArray(a) ? a.map((x) => x.k || x.key || x[0] || x) : Object.keys(a)).filter((x) => typeof x === 'string'); }"); ko = []
    assert len(L) > 5, f"liste d'applis introuvable ({len(L)})"
    for k in L:
        pg.evaluate("k => { window.__nxos.toutFermer(); window.__nxos.ouvrirApp(k); }", k); pg.wait_for_timeout(1800)
        if pg.evaluate(PLANTE): ko.append(k); pg.reload(); pg.wait_for_function("() => window.__nxos?.apps", timeout=60000); pg.wait_for_timeout(2500)
    print(f"      {len(L)} applis ouvertes"); assert not ko, "applis plantées : " + ", ".join(ko)


def journal(c):
    """Journal : l'article défile (jamais en livre), un livret et une présentation entrent dans une entrée et s'ouvrent."""
    pg = c.ouvrir("/journal"); pg.evaluate("document.querySelector('[data-testid=journal-card-j3]').click()"); pg.wait_for_timeout(1500)
    L = pg.locator("[data-testid=journal-lecture]"); assert L.count() == 1, "l'article n'a pas ouvert son calque"
    assert "à compléter" not in L.inner_text().lower(), "« À compléter » sur un article"
    pg.evaluate("document.querySelector('[data-testid=journal-lecture]').scrollTo(0, 99999)"); pg.wait_for_timeout(1600)
    assert pg.evaluate("document.querySelector('[data-testid=journal-lecture]').scrollTop") > 300, "l'article ne défile pas"
    c.b.close(); c.b = c.p.chromium.launch(); pg = c.pg = c.b.new_page(viewport={"width": c.W, "height": 860})
    pg.on("pageerror", lambda e: c.err.append(str(e)[:300])); pg.add_init_script(CACHE_ALERTE); pg.goto(BASE + "#atelier"); pg.wait_for_function("() => window.__nxos?.apps", timeout=60000); pg.wait_for_timeout(5000)
    for sorte, titre in (("livret", "Indigo"), ("presentation", "Born X Burn")):
        pg.evaluate("window.__nxos.toutFermer(); window.__nxos.ouvrirApp('journal', { name: 'journal', edit: '', n: Date.now() })"); pg.wait_for_timeout(2500)
        pg.evaluate("k => document.querySelector(`[data-testid=journal-sorte-${k}]`).click()", sorte); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('[data-testid=journal-doc-ouvrir]').click()"); pg.wait_for_timeout(2500)
        f = next(x for x in pg.frames if "choix=1" in x.url); J = lambda s: (f.evaluate("s => document.querySelector(s).click()", s), pg.wait_for_timeout(700))
        if sorte == "livret":
            J(".lv-tete [data-nouv]"); J("[data-av]"); J("[data-av]"); f.fill("#lv-titre", titre); J("[data-av]"); J("#lb-jr")
        else:
            J(".tab3"); J("#versJr")
        pg.wait_for_timeout(900); assert pg.input_value("[data-testid=journal-title-input]") == titre, f"{sorte} : le titre n'est pas venu"
        pg.evaluate("document.querySelector('[data-testid=journal-save]').click()"); pg.wait_for_timeout(1500)
        pg.evaluate("t => [...document.querySelectorAll('.at-jr-card')].find(x => x.textContent.includes(t)).click()", titre); pg.wait_for_timeout(3000)
        f = next((x for x in pg.frames if "mode=lecteur" in x.url), None); assert f, f"{sorte} : le lecteur ne s'ouvre pas"
        c.capture("journal_" + sorte); J("#lb-ret" if sorte == "livret" else ".show-b [aria-label=Fermer]"); assert pg.locator(".jr-artefact").count() == 0, f"{sorte} : le lecteur ne se ferme pas"


def journal_shop(c):
    """Livret et Présentation pas installés : la case mène à LA fiche du Shop ; « Obtenir », et la forme s'utilise tout de suite."""
    c.b = c.p.chromium.launch(); pg = c.pg = c.b.new_page(viewport={"width": c.W, "height": 860}); pg.on("pageerror", lambda e: c.err.append(str(e)[:300]))
    pg.add_init_script(CACHE_ALERTE); pg.goto(BASE + "#atelier"); pg.wait_for_function("() => window.__nxos?.apps", timeout=60000); pg.wait_for_timeout(5000)
    shop = lambda: next((x for x in pg.frames if "nexus-shop" in x.url), None)
    pg.evaluate("window.__nxos.toutFermer(); window.__nxos.ouvrirApp('@shop')"); pg.wait_for_timeout(5000)
    f = shop()
    for i in ("livret", "presse"):
        f.evaluate("i => parent.postMessage({ nx: 'shop-uninstall', id: i }, location.origin)", i); pg.wait_for_timeout(900)
    pg.evaluate("window.__nxos.toutFermer()"); pg.wait_for_timeout(700)
    pg.evaluate("window.__nxos.ouvrirApp('journal', { name: 'journal', edit: '', n: Date.now() })"); pg.wait_for_timeout(2500)
    pg.fill("[data-testid=journal-title-input]", "Mon entrée en cours")
    for sorte, i, n in (("livret", "livret", "Livret"), ("presentation", "presse", "Présentation")):
        case = f"[data-testid=journal-sorte-{sorte}]"
        assert "À prendre" in pg.locator(case).inner_text(), f"{n} : la case ne dit pas « À prendre »"
        pg.evaluate("s => document.querySelector(s).click()", case); pg.wait_for_timeout(5000)
        f = shop(); assert f, "le Shop ne s'ouvre pas"; assert f.evaluate("V.sheet") == i, f"{n} : pas la bonne fiche ({f.evaluate('V.sheet')})"
        c.capture("journal_shop_" + i)
        f.evaluate("i => [...document.querySelectorAll(`.sbuy [data-ins=${i}]`)].pop().click()", i); f.wait_for_function("i => st(byId(i)) !== 'off'", arg=i, timeout=20000); pg.wait_for_timeout(900)
        pg.evaluate("window.__nxos.ouvrirApp('journal')"); pg.wait_for_timeout(1800)
        assert pg.input_value("[data-testid=journal-title-input]", timeout=5000) == "Mon entrée en cours", f"{n} : l'entrée en cours est perdue au retour du Shop"
        assert "À prendre" not in pg.locator(case).inner_text(timeout=5000), f"{n} : pris, mais la case dit encore « À prendre »"
        pg.evaluate("s => document.querySelector(s).click()", case); pg.wait_for_timeout(700)
        assert pg.get_attribute(case, "aria-checked") == "true", f"{n} : la forme ne se choisit pas après l'achat"
    pg.evaluate("window.__nxos.toutFermer()"); pg.wait_for_timeout(900)
    pg.evaluate("sessionStorage.setItem('nx-shop-vue', 'fiche-livret'); window.__nxos.ouvrirApp('@shop')"); pg.wait_for_timeout(5000); f = shop(); assert f.evaluate("V.sheet") == "livret", "le Shop ne s'ouvre pas sur la fiche"
    # fermer la fiche ramène au Shop, jamais à une page vide
    f.evaluate("closeSheet()"); pg.wait_for_timeout(1200); f = shop(); assert f and not f.evaluate("V.sheet"), "fermer la fiche casse le Shop"


PARCOURS = [parametres, pages, applis, journal, journal_shop, modifier_livre, fiche_oeuvre, masquer, manuscrit_marge, sortie, reecrire, feuilleton, feuilleton_commentaires, serie_video, serie_sans_lien, editeur_type, rapatriement, controle, lisibilite]

if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if not a.isdigit()]; tailles = [int(a) for a in sys.argv[1:] if a.isdigit()] or [390, 1280]
    choisis = [f for f in PARCOURS if not noms or f.__name__ in noms]
    ko = 0
    with sync_playwright() as p:
        for W in tailles:
            for f in choisis:
                c = Ctx(p, W)
                try:
                    f(c)
                    if c.err: raise AssertionError("erreur dans la page : " + c.err[0])
                    print(f"OK   {W:>4}  {f.__name__:<24} {f.__doc__.strip().splitlines()[0][:70]}")
                except Exception as e:
                    ko += 1; print(f"ÉCHEC {W:>4} {f.__name__:<24} {str(e).splitlines()[0][:150] if str(e) else type(e).__name__}")
                    if os.environ.get("NX_DETAIL"): traceback.print_exc()
                finally:
                    try: c.b and c.b.close()
                    except Exception: pass
    print(f"\n {len(choisis) * len(tailles) - ko} / {len(choisis) * len(tailles)}")
    sys.exit(1 if ko else 0)
