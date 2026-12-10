"""Test : écrire sans connexion dans un artefact (le pont, public/modules/_nx/pont.js).
   En ligne, c'est envoyé ; hors ligne, c'est gardé sur l'appareil ; au retour du réseau, c'est envoyé tout seul.
   python3 tools/test_hors_ligne.py"""
import asyncio, json, sys
from playwright.async_api import async_playwright
sys.path.insert(0, __import__("os").path.dirname(__file__))
import test_artefacts as T

HOTE = """<!doctype html><meta charset=utf-8><script>window.__NX_API = "/api";</script>
<iframe src="/modules/carte/index.html?mode=atelier" style="border:0;width:100%;height:600px"></iframe>"""


async def main():
    s = T.serveur(); base = f"http://127.0.0.1:{s.server_address[1]}"
    SERVEUR = {}; HORS = {"on": False}; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(); pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))

        async def api(route):
            if HORS["on"]: return await route.abort("internetdisconnected")
            r = route.request; mid = r.url.rsplit("/", 1)[-1]
            if r.method == "PUT": SERVEUR[mid] = json.loads(r.post_data)["data"]; return await route.fulfill(status=200, body="{}")
            return await route.fulfill(status=200, body=json.dumps({"data": SERVEUR.get(mid)}), content_type="application/json")
        await pg.route("**/api/atelier/modules-data/**", api)
        await pg.route("**/__hl", lambda r: r.fulfill(status=200, body=HOTE, content_type="text/html"))
        await pg.goto(base + "/__hl"); await pg.wait_for_timeout(2500)
        fr = pg.frames[1]
        ok = []
        await fr.evaluate("NXPONT.garder('essai', {n: 1})"); await pg.wait_for_timeout(1200)
        ok.append(("en ligne : envoyé", SERVEUR.get("essai") == {"n": 1}))
        HORS["on"] = True; await ctx.set_offline(True)
        await fr.evaluate("NXPONT.garder('essai', {n: 2})"); await pg.wait_for_timeout(1500)
        cle = await fr.evaluate("Object.keys(localStorage).filter(k => k.startsWith('nx-att:mod:'))")
        ok.append(("hors ligne : gardé sur l'appareil", len(cle) == 1 and SERVEUR.get("essai") == {"n": 1}))
        lu = await fr.evaluate("NXPONT.charger('essai')")
        ok.append(("hors ligne : on relit la dernière version", lu == {"n": 2}))
        HORS["on"] = False; await ctx.set_offline(False); await pg.wait_for_timeout(2500)
        cle = await fr.evaluate("Object.keys(localStorage).filter(k => k.startsWith('nx-att:mod:'))")
        ok.append(("retour du réseau : envoyé tout seul", SERVEUR.get("essai") == {"n": 2} and not cle))
        await b.close()
    s.shutdown()
    for t, v in ok: print(("✓ " if v else "✗ ") + t)
    if errs: print("erreurs :", errs)
    bad = [t for t, v in ok if not v] + errs
    print("hors ligne · tout va bien" if not bad else f"hors ligne · {len(bad)} problème(s)")
    sys.exit(1 if bad else 0)

asyncio.run(main())
