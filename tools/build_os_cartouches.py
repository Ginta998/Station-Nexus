# Les cartouches de Nexus OS = celles du Nexus Shop, à l'identique.
# Ce script relit public/nexus-shop/index.html (la liste des artefacts M, les étiquettes LBI, KATA, CATS, makeLabel et le CSS .nx)
# et écrit public/nexus-shop/cartouches.js, que Nexus OS charge à la demande : une seule source, le Shop.
# Les applis de base (Pont, Créations, Manuscrit, Journal…) n'étaient pas vendues : elles reçoivent ici une étiquette du même
# style (une œuvre des décors de la Station tramée en 1 bit, une petite icône), sans reprendre une image d'un autre artefact.
import base64, io, json, os, re
from PIL import Image, ImageDraw, ImageOps

R = "/home/claude/station-nexus/frontend/public"
D = "/home/claude/station-nexus/frontend/src/assets/decors"
SHOP = f"{R}/nexus-shop/index.html"
OUT = f"{R}/nexus-shop/cartouches.js"

# les applis de base : (nom, kanji, couleur, katakana, décor, cadrage x, y)
BASE = {
    "home": ("Pont", "艦", "#2f5fd0", "ブリッジ", "nocturne-063", .5, .5),
    "creations": ("Publier", "作", "#c8401c", "パブリッシュ", "estampe-016", .5, .5),
    "manuscrit": ("Manuscrit", "稿", "#7a1d18", "ゲンコウ", "nocturne-140", .5, .55),
    "journal": ("Journal de bord", "誌", "#b8862a", "ジャーナル", "konett-dortoir-lampe", .5, .5),
    "publish": ("Publication", "発", "#0a7fc0", "パブリッシュ", "estampe-019", .5, .5),
    "settings": ("Réglages", "設", "#3b3f4a", "セッテイ", "estampe-018", .5, .5),
    "securite": ("Sécurité", "守", "#1f8a5b", "セキュリティ", "hiver-glace", .5, .5),
    "devlog": ("Dev", "開", "#6a45c9", "デブ", "feony-cristaux", .5, .5),
    "station": ("Ma Station", "駅", "#e2453a", "ステーション", "nocturne-052", .5, .5),
    "bureau": ("Bureau", "机", "#2a6f6a", "デスク", "estampe-020", .5, .5),
    "shop": ("Nexus Shop", "店", "#e2453a", "ショップ", "vienne-026", .5, .55),
    "web": ("Navigateur", "網", "#2f6fb0", "ブラウザ", "ete-ciel", .5, .5),
    "magal": ("Ma galerie", "画", "#b0532f", "ギャラリー", "foret-peinte", .5, .5),
    "voyage": ("Voyage", "旅", "#2468a8", "トラベル", "nocturne-001", .5, .5),
    "discussion": ("Discussion", "話", "#a83f6b", "トーク", "vienne-033", .5, .5),
    "mescomptes": ("Comptes et services", "計", "#a4472c", "カイケイ", "nostalgie-012", .5, .5),
    "livraisons": ("Livraisons", "届", "#2f7d5b", "デリバリー", "nostalgie-078", .5, .5),
    "maquettes": ("Maquettes", "音", "#6d47c4", "デモテープ", "nocturne-100", .5, .5),
}

def source(v):
    for f in ("full.webp", "thumb.webp", "0.webp"):
        if os.path.exists(f"{D}/{v}/{f}"): return f"{D}/{v}/{f}"
    raise FileNotFoundError(v)

def trame(v, cx, cy):  # même traitement que tools/build_shop_labels.py
    im = Image.open(source(v)).convert("RGBA"); bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("L"); W, H = 180, 154
    im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(cx, cy)); im = ImageOps.autocontrast(im, cutoff=1)
    im = im.point(lambda v: int(255 * (v / 255) ** .62))
    px = im.load()
    for y in range(H):
        for x in range(W):
            e = min(x, y, W - 1 - x, H - 1 - y); f = max(0, 1 - e / 12)
            px[x, y] = int(px[x, y] + (255 - px[x, y]) * f)
    b = im.convert("1"); out = Image.new("LA", (W, H), (0, 0)); o = out.load(); bp = b.load()
    for y in range(H):
        for x in range(W):
            if bp[x, y] == 0: o[x, y] = (0, 255)
    return out

def icone(k):
    S = 64; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); w = (255, 255, 255, 255)
    if k == "home": d.ellipse([10, 10, 54, 54], outline=w, width=5); d.line([4, 32, 60, 32], fill=w, width=4); d.ellipse([26, 26, 38, 38], fill=w)
    elif k == "creations": d.polygon([(32, 6), (58, 20), (32, 34), (6, 20)], outline=w, width=5); d.line([6, 32, 32, 46, 58, 32], fill=w, width=5); d.line([6, 44, 32, 58, 58, 44], fill=w, width=4)
    elif k == "manuscrit": d.polygon([(14, 6), (40, 6), (52, 18), (52, 58), (14, 58)], outline=w, width=5); [d.line([22, y, 44, y], fill=w, width=4) for y in (28, 38, 48)]
    elif k == "voyage": d.polygon([(6, 30), (58, 8), (44, 56), (30, 38)], outline=w, width=5); d.line([30, 38, 58, 8], fill=w, width=4)
    elif k == "discussion": d.polygon([(6, 10), (58, 10), (58, 44), (28, 44), (14, 58), (14, 44), (6, 44)], outline=w, width=5); [d.line([18, y, 46, y], fill=w, width=4) for y in (22, 32)]
    elif k == "mescomptes": d.rectangle([6, 16, 58, 54], outline=w, width=5); d.rectangle([38, 29, 58, 41], fill=w); d.line([12, 16, 44, 6, 48, 16], fill=w, width=4)
    elif k == "livraisons": d.polygon([(32, 4), (58, 18), (58, 46), (32, 60), (6, 46), (6, 18)], outline=w, width=5); d.line([6, 18, 32, 32, 58, 18], fill=w, width=5); d.line([32, 32, 32, 60], fill=w, width=5)
    elif k == "maquettes": d.line([22, 50, 22, 12, 52, 6, 52, 44], fill=w, width=5); [d.ellipse([x - 9, y - 7, x + 9, y + 7], fill=w) for x, y in ((14, 50), (44, 44))]
    elif k == "journal": d.rectangle([12, 6, 52, 58], outline=w, width=5); d.line([22, 6, 22, 58], fill=w, width=4); [d.line([28, y, 46, y], fill=w, width=4) for y in (22, 32)]
    elif k == "publish": d.line([32, 52, 32, 14], fill=w, width=5); d.line([18, 28, 32, 12, 46, 28], fill=w, width=5); d.line([10, 56, 54, 56], fill=w, width=5)
    elif k == "settings": [d.line([8, y, 56, y], fill=w, width=4) for y in (16, 32, 48)]; [d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=w) for x, y in ((40, 16), (22, 32), (46, 48))]
    elif k == "securite": d.polygon([(32, 4), (56, 14), (52, 40), (32, 60), (12, 40), (8, 14)], outline=w, width=5); d.line([20, 32, 29, 41, 45, 23], fill=w, width=5)
    elif k == "devlog": d.line([22, 16, 8, 32, 22, 48], fill=w, width=5); d.line([42, 16, 56, 32, 42, 48], fill=w, width=5); d.line([36, 10, 28, 54], fill=w, width=4)
    elif k == "station": d.polygon([(32, 6), (58, 24), (58, 58), (6, 58), (6, 24)], outline=w, width=5); d.rectangle([24, 36, 40, 58], fill=w)
    elif k == "bureau": d.rectangle([6, 22, 58, 30], fill=w); d.line([12, 30, 12, 58], fill=w, width=5); d.line([52, 30, 52, 58], fill=w, width=5); d.rectangle([20, 6, 40, 22], outline=w, width=4)
    elif k == "web": d.ellipse([8, 8, 56, 56], outline=w, width=5); d.line([8, 32, 56, 32], fill=w, width=4); d.arc([20, 8, 44, 56], 90, 270, fill=w, width=4); d.arc([20, 8, 44, 56], 270, 90, fill=w, width=4)
    elif k == "magal": d.rectangle([6, 14, 42, 50], outline=w, width=5); d.rectangle([20, 6, 58, 42], fill=w); d.line([24, 38, 34, 26, 42, 34, 50, 24, 56, 34], fill=(0, 0, 0, 255), width=3)
    elif k == "shop": d.polygon([(8, 22), (56, 22), (52, 58), (12, 58)], outline=w, width=5); d.arc([20, 4, 44, 36], 180, 360, fill=w, width=5)
    return im

def b64(im):
    f = io.BytesIO(); im.save(f, "PNG", optimize=True); return "data:image/png;base64," + base64.b64encode(f.getvalue()).decode()

s = open(SHOP, encoding="utf-8").read()
def bloc(debut, fin, depuis=0):
    a = s.find(debut, depuis); assert a >= 0, debut
    b = s.find(fin, a); assert b > a, fin
    return s[a:b]
M = bloc("const M=[", "];") + "];"
CATS = bloc("const CATS=[", "];") + "];"
KATA = bloc("const KATA={", "};") + "};"
a = s.find("const LBI={"); b = s.find("};", a); LBI = json.loads(s[a + len("const LBI="):b + 1])
LAB = bloc("async function makeLabel(m){", "LBL[m.id]=cv.toDataURL();return LBL[m.id]}", s.find("P_PAPER='#f1ebe0'")) + "LBL[m.id]=cv.toDataURL();return LBL[m.id]}"  # la dernière version (celle que le Shop utilise)
for k, (n, j, c, ka, v, cx, cy) in BASE.items():
    LBI[k] = {"img": b64(trame(v, cx, cy)), "ico": b64(icone(k))}

# le CSS de la cartouche (.nx), tel que dans le Shop (les règles génériques, pas celles des rayons)
# 22 déc. : la frise de runes (bloc /*FRISE*/ du Shop), copiée telle quelle
m_fr = re.search(r"/\*FRISE\*/(.*?)/\*/FRISE\*/", s, flags=re.S)
FRISE = m_fr.group(1) if m_fr else "const NX_FRISE_CSS='';const nxFrise=()=>'';"
css = re.sub(r"/\*.*?\*/", "", "".join(re.findall(r"<style[^>]*>(.*?)</style>", s, flags=re.S)), flags=re.S)
regles = [f"{a.strip()}{{{b}}}" for a, b in re.findall(r"([^{}]+)\{([^{}]*)\}", css) if re.match(r"^\.nx(\b|-|\.| |:|,)", a.strip())]
anim = re.findall(r"@keyframes (?:flip|bk|vcTurn)\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}", css)
CSS = "\n".join(regles + anim)

base_js = json.dumps({k: {"id": k, "n": n, "j": j, "c": c, "k": "base", "base": 1} for k, (n, j, c, ka, v, cx, cy) in BASE.items()}, ensure_ascii=False)
kata_base = json.dumps({k: v[3] for k, v in BASE.items()}, ensure_ascii=False)
out = f"""/* Les cartouches de Nexus OS : celles du Nexus Shop, à l'identique. Fichier fabriqué par tools/build_os_cartouches.py (ne pas éditer). */
(function(){{
{M}
{CATS}
CATS.push({{k:'base',n:'Base',j:'基',d:'Les outils de base de ta Station.'}});
{KATA}
Object.assign(KATA,{kata_base});
const BASE={base_js};
const LBI={json.dumps(LBI, separators=(",", ":"))};
const LBL={{}};const catOf=k=>CATS.find(c=>c.k===k)||CATS[CATS.length-1];
const ALL=[...M,...Object.values(BASE)];const code=m=>'NX-'+String(ALL.indexOf(m)+1).padStart(2,'0');
let ACC='#e2453a';const LABEL_ACC=()=>ACC;
const P_PAPER='#f1ebe0',P_INK='#121212';
async function loadImg(u){{const i=new Image();i.src=u;try{{await i.decode()}}catch(e){{}}return i}}
{LAB}
const mod=id=>M.find(m=>m.id===id)||BASE[id]||null;
{FRISE}
window.NXCART={{M,BASE,CATS,KATA,mod,code,frise:nxFrise,cssFrise:NX_FRISE_CSS,css:{json.dumps(CSS)},
 label:async(id,acc)=>{{const m=mod(id);if(!m)return '';if(acc&&acc!==ACC){{ACC=acc;for(const k in LBL)delete LBL[k]}}try{{if(document.fonts)await Promise.race([new Promise(r=>setTimeout(r,1800)),Promise.all(['700 12px "JetBrains Mono"','78px "Archivo Black"','900 13px "Zen Kaku Gothic New"'].map(f=>document.fonts.load(f).catch(()=>0)))])}}catch(e){{}}return makeLabel(m)}}}};
window.dispatchEvent(new Event('nx-cartouches'));
}})();
"""
open(OUT, "w", encoding="utf-8").write(out)
print("cartouches.js", round(len(out) / 1024), "Ko ;", len(LBI), "étiquettes ;", len(regles), "règles CSS ;", len(anim), "animations")
