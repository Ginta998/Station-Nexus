# Test automatique de chaque artefact (public/modules/*), sur téléphone (390 px) et sur ordinateur (1280 px).
# Pour chacun : il s'ouvre sans erreur ; on tente une création (bouton « Nouveau / Créer / Ajouter… », on remplit
# le premier champ de texte avec un mot repère, on valide) ; on recharge la page et on vérifie que le mot repère est
# toujours là (la création a bien été enregistrée). Le Carnet a en plus son parcours complet : assistant en trois
# étapes, Codex et son intérieur, nombre de pages, page qui tourne.
#
#   python3 tools/test_artefacts.py            (tous)
#   python3 tools/test_artefacts.py carnet kit (seulement ceux-là)
#
# Sortie : un tableau, et le code 1 si un artefact a une erreur. Captures dans /tmp/test-artefacts/.
import asyncio, functools, http.server, os, re, sys, threading
from playwright.async_api import async_playwright

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "public")
OUT = "/tmp/test-artefacts"; os.makedirs(OUT, exist_ok=True)
MODS = sorted(d for d in os.listdir(os.path.join(R, "modules")) if not d.startswith("_") and os.path.exists(os.path.join(R, "modules", d, "index.html")))
TAILLES = {"téléphone": (390, 844), "ordinateur": (1280, 800)}
REPERE = "Repère auto 42"
# ceux qui ne gardent rien exprès (la séance à plusieurs n'enregistre pas les soirées) ; le Carnet a son propre parcours
EPHEMERE = {"ensemble": "· rien n'est gardé (voulu)"}
# champs qui ne sont pas des données (un lien qu'on colle pour chercher) : on prend le suivant
PAS_DONNEE = re.compile(r"colle un lien|chercher|recherche|rechercher|filtrer", re.I)
PARCOURS = {"carnet"}
CREER = re.compile(r"^\s*(\+\s*)?(nouveau|nouvelle|créer|ajouter|commencer|nouvel)\b", re.I)
VALIDER = re.compile(r"^\s*(créer|enregistrer|ajouter|valider|ok|garder|commencer|c'est parti)\b", re.I)
# bruit qui n'est pas la faute de l'artefact : ressources externes bloquées hors ligne
BRUIT = re.compile(r"Failed to load resource|net::ERR_|favicon|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION", re.I)


HOTE = """<!doctype html><meta charset=utf-8><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style>
<script>window.NX_STORE = { lire: (id) => { try { return JSON.parse(localStorage.getItem("nxt:" + id)); } catch (_) { return null; } }, ecrire: (id, d) => localStorage.setItem("nxt:" + id, JSON.stringify(d)), membres: () => [{ k: "m1", n: "Ninon" }, { k: "m2", n: "Yanis" }] };</script>
<iframe src="/modules/__MOD__/index.html?mode=atelier"></iframe>"""


def serveur():
    class Muet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.startswith("/__hote"):  # une Station minimale : un cadre, et une boîte qui garde dans le stockage local
                mod = self.path.split("m=")[-1].split("&")[0]
                b = HOTE.replace("__MOD__", mod).encode()
                self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
            return super().do_GET()
    h = functools.partial(Muet, directory=R)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def un(ctxb, base, mod, taille):
    w, h = TAILLES[taille]
    ctx = await ctxb.new_context(viewport={"width": w, "height": h})
    pg = await ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append("js : " + str(e)[:160]))
    pg.on("console", lambda m: m.type == "error" and not BRUIT.search(m.text) and errs.append("console : " + m.text[:160]))
    url = f"{base}/__hote?m={mod}"  # ouvert comme dans la Station (mode atelier), ses données gardées par la boîte
    res = {"charge": "✓", "creation": "–", "garde": "–", "erreurs": errs}
    try:
        await pg.goto(url, wait_until="load"); await pg.wait_for_timeout(2200)
        top = pg; pg = pg.frames[1] if len(pg.frames) > 1 else pg
        txt = await pg.evaluate("document.body.innerText.trim().length + document.querySelectorAll('canvas,svg,img').length")
        if txt < 3: res["charge"] = "✗ vide"
        # largeur : rien ne doit déborder sur téléphone
        if taille == "téléphone":
            sw = await pg.evaluate("document.documentElement.scrollWidth")
            if sw > w + 2: errs.append(f"déborde : {sw}px pour {w}px")
        await top.screenshot(path=f"{OUT}/{mod}-{taille}.png")
        await pg.evaluate("document.querySelectorAll('.eq-x,[aria-label=Fermer]').forEach(b => { if (b.closest('.eq-bulle,.nxq,.nx-eq')) b.click(); })"); await pg.wait_for_timeout(300)
        # une création (le Carnet : voir son parcours complet plus bas)
        btns = [] if mod in PARCOURS else await pg.query_selector_all("button, [role=button], a.btn")
        cible = None
        for b in btns:
            try:
                if not await b.is_visible(): continue
                t = (await b.inner_text()).strip()
                if CREER.search(t): cible = b; break
            except Exception: pass
        if cible:
            await cible.click(); await pg.wait_for_timeout(900)
            champ = None
            for c in await pg.query_selector_all("input[type=text], input:not([type]), textarea"):
                if await c.is_visible() and await c.is_editable(): champ = c; break
            if champ:
                await champ.fill(REPERE); await pg.wait_for_timeout(200)
            # valider : le dernier bouton visible qui ressemble à une validation (souvent en bas de la feuille)
            ok = None
            for b in reversed(await pg.query_selector_all("button")):
                try:
                    if await b.is_visible() and VALIDER.search((await b.inner_text()).strip()): ok = b; break
                except Exception: pass
            # un assistant en plusieurs étapes : « Suivant » jusqu'à la validation
            for _ in range(4):
                if ok: break
                sv = None
                for bb in await pg.query_selector_all("button"):
                    try:
                        if await bb.is_visible() and re.match(r"\s*suivant", (await bb.inner_text()), re.I): sv = bb; break
                    except Exception: pass
                if not sv: break
                await sv.click(); await pg.wait_for_timeout(600)
                for bb in reversed(await pg.query_selector_all("button")):
                    try:
                        if await bb.is_visible() and VALIDER.search((await bb.inner_text()).strip()): ok = bb; break
                    except Exception: pass
            incomplet = False
            if ok:
                await ok.click(); await pg.wait_for_timeout(1200)
                incomplet = await pg.evaluate("document.querySelectorAll('form :invalid, :invalid:is(input,textarea,select)').length") > 0
            res["creation"] = "✓" if champ or ok else "~ ouvert"
            await top.screenshot(path=f"{OUT}/{mod}-{taille}-creation.png")
            if mod in EPHEMERE:
                res["garde"] = EPHEMERE[mod]
            elif champ and incomplet:
                res["garde"] = "· formulaire à compléter"
            elif champ:
                await pg.evaluate("document.activeElement && document.activeElement.blur()"); await top.wait_for_timeout(3500); await top.reload(wait_until="load"); await top.wait_for_timeout(2200); pg = top.frames[1]
                body = await pg.evaluate("document.body.innerText + [...document.querySelectorAll('input,textarea')].map(x => x.value).join(' ')")
                res["garde"] = "✓" if REPERE in body else "✗ perdu au rechargement"
        elif mod not in PARCOURS and mod not in EPHEMERE:
            # pas de bouton « Nouveau » : on modifie le premier champ de texte, et on vérifie qu'il est gardé
            champ = None
            for c in await pg.query_selector_all("input[type=text], input:not([type]), textarea"):
                try:
                    if await c.is_visible() and await c.is_editable() and not PAS_DONNEE.search((await c.get_attribute("placeholder") or "") + " " + (await c.get_attribute("aria-label") or "")): champ = c; break
                except Exception: pass
            if champ:
                await champ.fill(REPERE); await champ.dispatch_event("change"); await pg.evaluate("document.activeElement && document.activeElement.blur()")
                res["creation"] = "✓ champ"
                await top.wait_for_timeout(3500); await top.reload(wait_until="load"); await top.wait_for_timeout(2200); pg = top.frames[1]
                body = await pg.evaluate("document.body.innerText + [...document.querySelectorAll('input,textarea')].map(x => x.value).join(' ')")
                res["garde"] = "✓" if REPERE in body else "✗ perdu au rechargement"
    except Exception as e:
        errs.append("test : " + str(e).split("\n")[0][:160])
    await ctx.close()
    return res


async def carnet(ctxb, base):
    # le parcours complet du Carnet, sur téléphone
    ctx = await ctxb.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append("js : " + str(e)[:200]))
    etapes = []
    try:
        await pg.goto(f"{base}/modules/carnet/index.html?mode=essai"); await pg.wait_for_timeout(2500)
        await pg.click("text=Nouveau carnet"); await pg.wait_for_timeout(1000); etapes.append("assistant")
        await pg.click('.cz-sec:has(h3:has-text("Matière")) .tile:has(em:has-text("Codex"))'); await pg.wait_for_timeout(500)
        await pg.click(".cz-foot .btn.pri"); await pg.wait_for_timeout(800); etapes.append("Codex → papier")
        await pg.click('.cz-sec:has(h3:has-text("liseré")) .tile:has(em:has-text("Braise"))'); await pg.wait_for_timeout(400); etapes.append("liseré")
        await pg.click(".cz-foot .btn.pri"); await pg.wait_for_timeout(500)
        await pg.click('.cz-sec:has(h3:has-text("Nombre de pages")) .chip:has-text("8")'); await pg.wait_for_timeout(300); etapes.append("8 pages")
        await pg.click('.cz-sec:has(h3:has-text("Sens de lecture")) .chip:has-text("manga")'); await pg.wait_for_timeout(300); etapes.append("sens manga")
        await pg.click(".cz-foot .btn.pri"); await pg.wait_for_timeout(2500); etapes.append("créé")
        await pg.click("#edBack"); await pg.wait_for_timeout(1200)
        txt = await pg.evaluate("document.body.innerText")
        if "8 pages" not in txt: errs.append("le carnet créé n'a pas 8 pages")
        await pg.click(".nb >> nth=0"); await pg.wait_for_timeout(2000)
        if not await pg.evaluate("document.querySelector('#vwBody').classList.contains('rtl')"): errs.append("le sens manga n'est pas appliqué")
        n0 = await pg.inner_text("#vwNum")
        await pg.mouse.click(60, 420); await pg.wait_for_timeout(1500)  # en manga, on avance en touchant à gauche
        n1 = await pg.inner_text("#vwNum")
        if n0 == n1: errs.append(f"toucher à gauche n'avance pas en manga ({n0})")
        await pg.screenshot(path=f"{OUT}/carnet-manga.png"); etapes.append("manga : on avance à gauche")
        await pg.click("#vwNext"); await pg.wait_for_timeout(1500); await pg.click("#vwNext"); await pg.wait_for_timeout(1500); etapes.append("pages tournées")
        await pg.screenshot(path=f"{OUT}/carnet-parcours.png")
    except Exception as e:
        errs.append("parcours : " + str(e).split("\n")[0][:160])
    await ctx.close()
    return etapes, errs


# les artefacts sans bouton « Nouveau » : on visite chaque onglet (rien ne casse, rien de vide, rien ne déborde),
# et quand il y a de quoi créer, on crée, on recharge, et on vérifie que c'est gardé
ONGLETS = {
    "commandes": {}, "comptes": {}, "galerie": {}, "kit": {}, "podcasts": {}, "sorties": {},
    "ensemble": {"voit": "Ninon"},
    "presse": {"etapes": ["+ Nouvelle", "Une page blanche", "←"], "texte": "Ton titre"},
    "stand": {"etapes": ["Préparer mon stand", "Ajouter"], "compte": "input"},
}
TABSEL = "[role=tab], .tabs > button, nav.seg button, .seg > button, .tabs button, header nav button"


async def onglets(ctxb, base, mod, cfg):
    ctx = await ctxb.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page(); errs = []; vus = []
    pg.on("pageerror", lambda e: errs.append("js : " + str(e)[:160]))
    pg.on("console", lambda m: m.type == "error" and not BRUIT.search(m.text) and errs.append("console : " + m.text[:160]))
    try:
        await pg.goto(f"{base}/__hote?m={mod}", wait_until="load"); await pg.wait_for_timeout(2200)
        f = pg.frames[1]
        n = await f.evaluate(f"document.querySelectorAll({TABSEL!r}).length")
        for i in range(min(n, 12)):
            b = (await f.query_selector_all(TABSEL))[i]
            if not await b.is_visible(): continue
            nom = (await b.inner_text()).strip().split("\n")[0][:24]
            await b.click(); await pg.wait_for_timeout(500)
            t = await f.evaluate("document.body.innerText.trim().length")
            sw = await f.evaluate("document.documentElement.scrollWidth")
            if t < 30: errs.append(f"onglet « {nom} » vide")
            if sw > 392: errs.append(f"onglet « {nom} » déborde ({sw}px)")
            vus.append(nom)
        if cfg.get("voit"):
            if cfg["voit"] not in await f.evaluate("document.body.innerText"): errs.append(f"on ne voit pas « {cfg['voit']} » (les vrais membres)")
            else: vus.append(f"membres réels ({cfg['voit']})")
        if cfg.get("etapes"):
            await pg.reload(); await pg.wait_for_timeout(2200); f = pg.frames[1]
            cpt = (f"[...document.querySelectorAll('button')].filter(e => e.offsetParent && e.textContent.includes({cfg['texte']!r})).length" if cfg.get("texte")
                   else f"[...document.querySelectorAll({cfg['compte']!r})].filter(e => e.offsetParent).length")
            avant = await f.evaluate(cpt)
            for t in cfg["etapes"]:
                await f.locator("button:visible, [role=button]:visible", has_text=t).first.click(timeout=5000, force=True); await pg.wait_for_timeout(900)
            apres = await f.evaluate(cpt)
            if apres <= avant: errs.append(f"« {cfg['etapes'][-1]} » ne crée rien ({avant} → {apres})")
            await pg.wait_for_timeout(2500); await pg.reload(); await pg.wait_for_timeout(2500)
            f = pg.frames[1]
            for t in cfg["etapes"][:-1] if not cfg.get("texte") else []:
                try: await f.locator("button:visible", has_text=t).first.click(timeout=3000); await pg.wait_for_timeout(700)
                except Exception: pass
            rel = await f.evaluate(cpt)
            if rel < apres: errs.append(f"pas gardé au rechargement ({apres} → {rel})")
            if apres > avant and rel >= apres: vus.append("créé et gardé")
        await pg.screenshot(path=f"{OUT}/{mod}-parcours.png")
    except Exception as e:
        errs.append("parcours : " + str(e).split("\n")[0][:160])
    await ctx.close()
    return vus, errs


async def main():
    seuls = [a for a in sys.argv[1:] if not a.startswith("-")]
    mods = [m for m in MODS if not seuls or m in seuls]
    s = serveur(); base = f"http://127.0.0.1:{s.server_address[1]}"
    mal = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        print(f"{'artefact':<14}{'appareil':<12}{'ouvre':<10}{'crée':<10}{'garde':<26}erreurs")
        for m in mods:
            for t in TAILLES:
                r = await un(b, base, m, t)
                print(f"{m:<14}{t:<12}{r['charge']:<10}{r['creation']:<10}{r['garde']:<26}{len(r['erreurs'])}")
                for e in r["erreurs"][:4]: print("    ·", e)
                if r["erreurs"] or r["charge"] != "✓" or r["garde"].startswith("✗"): mal += 1
        for m in mods:
            if m not in ONGLETS: continue
            vus, er = await onglets(b, base, m, ONGLETS[m])
            print(f"{m} · parcours : {len(vus)} étape(s) · " + ", ".join(vus[:8]) + (" ✓" if not er else ""))
            for e in er[:5]: print("    ·", e)
            mal += bool(er)
        if not seuls or "carnet" in seuls:
            et, er = await carnet(b, base)
            print("carnet · parcours :", " → ".join(et), "✓" if not er else "")
            for e in er: print("    ·", e)
            mal += bool(er)
        await b.close()
    s.shutdown()
    print(f"\n{len(mods)} artefacts · {'tout va bien' if not mal else str(mal) + ' problème(s)'} · captures dans {OUT}")
    sys.exit(1 if mal else 0)

if __name__ == "__main__":
    asyncio.run(main())
