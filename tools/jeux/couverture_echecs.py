# couv-echecs (4:5) et couv-echecs-large (2:1) : la couverture du jeu, les pièces seules, l'armée de glace contre l'armée de feu.
# affiche-tournoi : l'affiche du mode Tournoi (les cinq filles en lames), pour l'entrée du Tournoi seulement. Assemblées par le navigateur
# à partir des portraits de la Station et de l'armée « Feu et glace » (pack réservé) : le résultat va dans assets/prives, jamais sur GitHub.
# python3 tools/jeux/couverture_echecs.py
import asyncio, io, os
from PIL import Image
from playwright.async_api import async_playwright
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend")); P = R + "/src/assets/prives/"
F = [("mina", "#4d9a34"), ("rei", "#1fa796"), ("sayuri", "#c2331f"), ("elise", "#e2694c"), ("ines", "#e0872b")]
def page(W, H):
    large = W > H; hs = H if large else int(H * .70); n = 5; x0 = int(W * .40) if large else 0; w = (W - x0) / n; ph = 288 * 1.42 if large else 288 * 1.3
    lames = "".join(f'<div class="l" style="left:{x0 + i * w - 14}px;width:{w + 2}px;height:{hs}px;background:linear-gradient(180deg,color-mix(in srgb,{c} 82%,#fff 4%),color-mix(in srgb,{c} 42%,#0b0a10))"><img src="file://{R}/public/portraits/equipe/{k}/{"serieuse" if k in ("sayuri", "ines") else "neutre"}.png" style="height:{ph}px;top:{hs * (.17 if large else .10) - (ph * .14 if k == "ines" else ph * .06 if k in ("rei", "elise") else 0)}px"></div>' for i, (k, c) in enumerate(F))
    c = 128 * (2.9 if large else 2.75); by = H * (.41 if large else .375); ax = W * (-.015 if large else -.045); bx = W * (.215 if large else .50)
    def cav(ligne, x, miroir): return f'<div class="cv" style="left:{x}px;top:{by}px;width:{c}px;height:{c}px;background-image:url(file://{P}armee-feuglace.webp);background-size:{c * 6}px {c * 2}px;background-position:{-3 * c}px {-ligne * c}px;{"transform:scaleX(-1)" if miroir else ""}"></div>'
    ti = f'left:{W * .035}px;top:{H * .09}px;font-size:{H * .098}px;text-align:left' if large else f'left:0;right:0;bottom:{H * .035}px;font-size:{W * .108}px;text-align:center'
    return f'''<meta charset=utf-8><style>@font-face{{font-family:T;font-weight:700;src:url(file://{R}/public/modules/prototypes/fonts/cinzel-700.woff2)}}*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;background:#0b0a10;position:relative}}
.l{{position:absolute;top:0;overflow:hidden;transform:skewX(-7deg);box-shadow:-7px 0 0 #0b0a10}}.l img{{position:absolute;left:50%;transform:translateX(-50%) skewX(7deg);image-rendering:pixelated}}
.nuit{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,10,16,0) {30 if not large else 45}%,rgba(11,10,16,.86) {54 if not large else 84}%,#0b0a10 {80 if not large else 100}%){",linear-gradient(90deg,#0b0a10 30%,rgba(11,10,16,0) 47%)" if large else ""}}}
.pl{{position:absolute;left:{-W * .2}px;width:{W * 1.4}px;aspect-ratio:1;top:{H * (.70 if not large else .74)}px;background:url(file://{P}planche-marbre.webp) 0 0/100% 100%;transform:perspective(900px) rotateX(64deg);transform-origin:50% 0;opacity:.55;-webkit-mask-image:linear-gradient(180deg,transparent,#000 9%,#000 {24 if not large else 40}%,transparent {52 if not large else 80}%)}}
.cv{{position:absolute;image-rendering:pixelated;filter:drop-shadow(0 12px 0 rgba(0,0,0,.35))}}.ec{{position:absolute;left:{W * (.5 if not large else .255) - 160}px;top:{by + c * .1}px;width:320px;height:320px;background:radial-gradient(circle,rgba(255,250,230,.95) 0,rgba(255,196,110,.5) 16%,rgba(255,120,60,.16) 40%,transparent 66%)}}
h1{{position:absolute;{ti};font-family:T,serif;font-weight:700;line-height:.98;color:#fff;letter-spacing:-.01em;text-shadow:0 3px 0 #0b0a10,0 0 22px #0b0a10}}</style>
{lames}<div class=nuit></div><div class=pl></div><div class=ec></div>{cav(0, ax, True)}{cav(1, bx, False)}<h1>Le Tournoi<br>des Légendes</h1>'''
def couverture(W, H):
    large = W > H; u = H / 800 if not large else H / 640
    # (pièce : 0 roi, 1 dame, 2 fou, 3 cavalier, 4 tour, 5 pion ; distance au centre ; pied ; taille), du fond vers l'avant
    RG = [(4, 250, 372, 1.55), (1, 80, 350, 1.85), (0, 178, 462, 2.5), (5, 268, 505, 1.6), (3, 122, 592, 3.0)] if not large else [(4, 440, 332, 1.6), (1, 215, 318, 1.8), (5, 92, 335, 1.35), (0, 335, 415, 2.4), (5, 510, 432, 1.8), (3, 170, 508, 3.0)]
    o = ""
    for k, dx, pied, t in RG:
        c = 128 * t * u; ombre = max(0, (2.6 - t) * .3)
        for cote in (-1, 1): o += f'<div class="p" style="left:{W / 2 + cote * dx * u - c / 2}px;top:{pied * u - c * .94}px;width:{c}px;height:{c}px;background-image:url(file://{P}armee-feuglace.webp);background-size:{c * 6}px {c * 2}px;background-position:{-k * c}px {-(0 if cote < 0 else 1) * c}px;{"transform:scaleX(-1);" if cote < 0 else ""}filter:brightness({1 - ombre:.2f}) drop-shadow(0 {5 * t * u}px 0 rgba(0,0,0,.4))"></div>'
    hz = (330 if not large else 290) * u; ey = (425 if not large else 345) * u
    return f'''<meta charset=utf-8><style>@font-face{{font-family:T;font-weight:700;src:url(file://{R}/public/modules/prototypes/fonts/cinzel-700.woff2)}}*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;background:#08080c;position:relative}}
.ciel{{position:absolute;inset:0;background:radial-gradient(ellipse 62% 60% at 8% 42%,rgba(46,132,205,.62),transparent 72%),radial-gradient(ellipse 62% 60% at 92% 42%,rgba(214,58,26,.62),transparent 72%)}}
.pl{{position:absolute;left:{-W * .35}px;width:{W * 1.7}px;aspect-ratio:1;top:{hz}px;background:url(file://{P}planche-marbre.webp) 0 0/100% 100%;transform:perspective({760 * u}px) rotateX(66deg);transform-origin:50% 0}}
.sol{{position:absolute;left:0;right:0;top:{hz - 2}px;bottom:0;background:linear-gradient(180deg,#08080c 0,rgba(8,8,12,.25) 14%,rgba(8,8,12,.2) 40%,rgba(8,8,12,.93) 84%),linear-gradient(90deg,rgba(40,130,210,.42),transparent 46% 54%,rgba(220,60,26,.42))}}
.p{{position:absolute;image-rendering:pixelated}}.ec{{position:absolute;left:{W / 2 - 260 * u}px;top:{ey - 260 * u}px;width:{520 * u}px;height:{520 * u}px;background:radial-gradient(circle,#fffdf2 0,rgba(255,226,160,.72) 9%,rgba(255,170,90,.26) 26%,transparent 60%)}}.tr{{position:absolute;left:{W / 2 - 3 * u}px;width:{6 * u}px;top:0;height:{ey}px;background:linear-gradient(180deg,transparent,rgba(255,236,190,.75));clip-path:polygon(50% 0,100% 100%,0 100%)}}
h1{{position:absolute;left:0;right:0;bottom:{(26 if not large else 14) * u}px;text-align:center;font:700 {(118 if not large else 96) * u}px/1 T,serif;color:#fff;text-shadow:0 {4 * u}px 0 #08080c,0 0 {26 * u}px #08080c}}</style>
<div class=ciel></div><div class=pl></div><div class=sol></div><div class=tr></div><div class=ec></div>{o}<h1>Échecs</h1>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for nom, W, H, f0 in (("couv-echecs", 640, 800, couverture), ("couv-echecs-large", 1280, 640, couverture), ("affiche-tournoi", 1280, 640, page)):
            f = f"/tmp/{nom}.html"; open(f, "w").write(f0(W, H)); pg = await b.new_page(viewport={"width": W, "height": H}); await pg.goto("file://" + f); await pg.wait_for_timeout(600)
            Image.open(io.BytesIO(await pg.screenshot())).convert("RGB").save(P + nom + ".webp", quality=84, method=6); print(nom, os.path.getsize(P + nom + ".webp") // 1024, "Ko")
        await b.close()
asyncio.run(main())
