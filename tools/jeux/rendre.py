# Rend la planche des pièces d'échecs (frontend/src/assets/jeux/pieces.webp) depuis pieces.html. Lancer : python3 tools/jeux/rendre.py
import asyncio, base64, io, os
from PIL import Image
from playwright.async_api import async_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "../../frontend/src/assets/jeux/pieces.webp")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
        pg = await b.new_page(); pg.on("pageerror", lambda e: print("ERR", e)); await pg.goto("file://" + ICI + "/pieces.html"); u = await pg.evaluate("rendre()"); await b.close()
    im = Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))); im.save(SORTIE, quality=88, method=6); print(im.size, os.path.getsize(SORTIE) // 1024, "Ko")
asyncio.run(main())
