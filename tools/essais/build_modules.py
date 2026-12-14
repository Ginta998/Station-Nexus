# Les essais mûrs deviennent des artefacts du Nexus Shop : même page, mais branchée sur la Station (thème, données),
# sans le chrome d'essai, sans Google Fonts, sans données d'exemple. Sortie : frontend/public/modules/<id>/index.html
import os, re, json
E = "/home/claude/essais"; OUT = "/home/claude/station-nexus/frontend/public/modules"
base2 = open(f"{E}/base2.css").read(); base2js = open(f"{E}/base2.js").read()
# les visages d'essai (base64) sont remplacés par les portraits publics de la Station
base2js = re.sub(r'const VISAGE = \{[^\n]*\};', 'const VISAGE = {"rei":"/portraits/equipe/rei/neutre.png","mina":"/portraits/equipe/mina/neutre.png","ines":"/portraits/equipe/ines/neutre.png","elise":"/portraits/equipe/elise/neutre.png","sayuri":"/portraits/equipe/sayuri/neutre.png"};', base2js, count=1)
assert "data:image/webp;base64" not in base2js, "un visage d'essai est resté"
PONT = '<script src="../_nx/pont.js"></script>'
base1 = open(f"{E}/base.css").read()
HEAD = '<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
def doc(s): return s if s.lstrip().lower().startswith("<!doctype") else HEAD + s
def page(d, patch, extra_css="", mid=None, cles=None, out=None):
    s = open(f"{E}/{d}/src.html").read()
    s = s.replace("<!--FONTS2-->", "").replace("<!--FONTS-->", "").replace("/*BASE2*/", base2 + extra_css).replace("/*BASE2JS*/", base2js).replace("/*BASE*/", base1)
    s = s.replace("__POSTERS__", "(window.NXPONT ? NXPONT.oeuvres() : [])")
    s = re.sub(r'<link[^>]*fonts\.googleapis[^>]*>', "", s)  # pas de Google Fonts : les polices viennent de la Station
    cfg = f'<script>window.NX_MODULE = {{ id: "{mid}", cles: {json.dumps(cles or [])} }};</script>' if mid else ""
    s = s.replace("<script>", cfg + PONT + "<script>", 1)
    s = patch(s)
    s = s.replace("· essai</title>", "· Station Nexus</title>")
    assert "fonts.googleapis" not in s and "data:audio" not in s
    o = out or d
    os.makedirs(f"{OUT}/{o}", exist_ok=True); open(f"{OUT}/{o}/index.html", "w").write(doc(s)); print(o, len(s))

def comptes(s):
    def r(a, b):
        nonlocal s
        assert a in s, a[:60]; s = s.replace(a, b, 1)
    r("const rec = [];\n[[0,", "const rec = [];\nif (!(window.NXPONT && NXPONT.dansStation)) [[0,")  # les exemples : seulement en aperçu
    r("window.__test = { echeances, report, key };", "window.__test = { echeances, report, key };\nwindow.__C1 = { rec, done, per: () => per, setPer: (v) => { per = v; }, render };")
    r("const CT = CT2;", "const CT = CT2;\nif (window.NXPONT && NXPONT.dansStation) { CT2.length = 0; RV.length = 0; }")
    r("profilVue(); tabs(); setTimeout(show, 50);\n})();", "window.__C2 = { PROF, CT2, RV, maj: () => { profilVue(); tabs(); show(); } };\nprofilVue(); tabs(); setTimeout(show, 50);\n})();")
    s += """<script>
// Dans la Station : tes comptes sont gardés sur le serveur (toi seul), relus à l'ouverture, enregistrés à chaque changement.
(async () => { const P = window.NXPONT; if (!P || !P.dansStation) return; const C1 = window.__C1, C2 = window.__C2; if (!C1 || !C2) return;
  const snap = () => JSON.stringify({ v: 1, rec: C1.rec.map((x) => ({ ...x, d: x.d.toISOString() })), done: [...C1.done], per: C1.per(), PROF: C2.PROF, CT2: C2.CT2, RV: C2.RV });
  const d = await P.charger("comptes");
  if (d && d.v === 1) {
    C1.rec.splice(0, C1.rec.length, ...(d.rec || []).map((x) => ({ ...x, d: new Date(x.d) })).filter((x) => !isNaN(x.d)));
    C1.done.clear(); (d.done || []).forEach((k) => C1.done.add(k)); if (d.per) C1.setPer(d.per);
    if (d.PROF && typeof d.PROF === "object") Object.keys(d.PROF).forEach((k) => { C2.PROF[k] = d.PROF[k]; });
    C2.CT2.splice(0, C2.CT2.length, ...(d.CT2 || [])); C2.RV.splice(0, C2.RV.length, ...(d.RV || []));
    try { C1.render(); C2.maj(); } catch (_) { /* l'écran se refait au prochain geste */ }
  }
  let last = snap(); setInterval(() => { const n = snap(); if (n !== last) { last = n; P.garder("comptes", JSON.parse(n)); } }, 1500);
})();
</script>"""
    return s

def simulateur(s):
    def r(a, b):
        nonlocal s
        assert a in s, a[:60]; s = s.replace(a, b, 1)
    r('$("#modele").value = mod; $("#src").hidden = mod === "perso" || !M[mod].vrai;\nrender();\n})();',
      '$("#modele").value = mod; $("#src").hidden = mod === "perso" || !M[mod].vrai;\nwindow.__S = { V, PS, mod: () => mod, setMod: (k) => { if (k === "perso" || M[k]) { mod = k; $("#modele").value = k; } }, render };\nrender();\n})();')
    s += """<script>
// Dans la Station : tes réglages restent (toi seul) ; les « chiffres de ta Station » d'essai sont cachés tant qu'ils ne sont pas les vrais.
(async () => { const P = window.NXPONT; if (!P || !P.dansStation) return; const S = window.__S; if (!S) return;
  const st = document.createElement("style"); st.textContent = "#src{display:none!important}"; document.head.append(st);
  const snap = () => JSON.stringify({ v: 1, mod: S.mod(), V: S.V, PS: S.PS });
  const d = await P.charger("simulateur");
  if (d && d.v === 1) { Object.keys(d.V || {}).forEach((k) => { if (S.V[k]) Object.assign(S.V[k], d.V[k]); }); if (d.PS) Object.assign(S.PS, d.PS); if (d.mod) S.setMod(d.mod); try { S.render(); } catch (_) { /* rien */ } }
  let last = snap(); setInterval(() => { const n = snap(); if (n !== last) { last = n; P.garder("simulateur", JSON.parse(n)); } }, 1500);
})();
</script>"""
    return s

page("comptes", comptes)
page("simulateur", simulateur)

# les autres artefacts : leur état (listes, réglages) gardé par le pont, relu à l'ouverture
def avec_etat(code):
    def patch(s):
        scripts = [m for m in re.finditer(r"<script>(.*?)</script>", s, re.S)]
        m = max(scripts, key=lambda m: len(m.group(1)))
        body = m.group(1); i = body.rstrip().rfind("})();")
        assert i > 0
        body = body[:i] + "\n;window.NXPONT && NXPONT.etat(" + code + ");\n" + body[i:]
        return s[:m.start(1)] + body + s[m.end(1):]
    return patch
A = [
  ("commandes", "commandes", None, '"commandes", { objets: () => ({ OFFERS, ORD }), rendre: () => render() }'),
  ("stand", "stand", None, '"stand", { objets: () => ({ P, STAND, MATOS, sales }), lets: { get: () => ({ GOAL }), set: (o) => { if (typeof o.GOAL === "number") GOAL = o.GOAL; } }, rendre: () => render() }'),
  ("sorties", "sorties", None, '"sorties", { objets: () => ({ rel }), lets: { get: () => ({ oeuvre }), set: (o) => { if (typeof o.oeuvre === "number") oeuvre = o.oeuvre; } }, rendre: () => { affiche(); renderMe(); } }'),
  ("presse", "presse", None, '"presse", { lets: { get: () => ({ D }), set: (o) => { if (o.D && typeof o.D === "object") D = o.D; } }, rendre: () => vue() }'),
  ("kit", "kit", None, '"kit", { objets: () => ({ ST, C }), rendre: () => rendu() }'),
  ("candidatures", "candid", None, '"candid", { objets: () => ({ C }), rendre: () => render() }'),
  ("podcasts", "podcast", ["nx-pod"], '"podcast", { objets: () => ({ progress }), rendre: () => { try { shelves(); } catch (_) {} } }'),
  ("galerie", "galerie", None, '"galerie", { lets: { get: () => ({ offre, lum }), set: (o) => { if (o.offre) offre = o.offre; if (o.lum) lum = o.lum; } }, rendre: () => draw() }'),
  ("avantapres", "avap", None, '"avap", { lets: { get: () => ({ S, mode }), set: (o) => { if (Array.isArray(o.S) && o.S.length) S = o.S; if (o.mode) mode = o.mode; } }, rendre: () => { if (S.length) { tout(); addEventListener("nx-cv-pret", () => { try { tout(); } catch (_) {} }); } else demo(0); } }'),
]
# le stand dans l'Atelier (plus étroit que l'essai) : les quatre gestes passent sous le titre avant d'écraser la colonne du milieu
FIX = {"stand": "<style>@media (max-width:1240px){.badge{grid-template-columns:auto minmax(0,1fr)}.badge .acts{grid-column:1/-1}.badge .goal{grid-column:1/-1;justify-self:start}}@media (max-width:640px){.badge{grid-template-columns:minmax(0,1fr)}}</style>\n<div class=\"wrap\">"}
# dans la Station, la note d'essai de la Galerie n'a plus lieu d'être
FIX["galerie"] = None
# le kicker des Commandes ne dit plus « essai » dans la Station
KICK = ('<p class="k">Artefact · Vente · essai</p>', '<p class="k">Atelier · Vente</p>')
NOTE_G = '<div class="note" style="margin:0 0 16px"><b>Cet essai a été partagé en deux.</b>'
AVAP_DEMO = ("demo(0);\n", "if (!(window.NXPONT && NXPONT.dejaGarde && NXPONT.dejaGarde())) demo(0);\n")
for d, mid, cles, code in A:
    page(d, (lambda c, f, dd: (lambda s: (avec_etat(c)(s if dd != "avantapres" else s.replace(*AVAP_DEMO)).replace("<div class=\"wrap\">", f, 1) if f else avec_etat(c)(s if dd != "avantapres" else s.replace(*AVAP_DEMO))).replace(NOTE_G, NOTE_G.replace('class="note"', 'class="note" hidden')).replace(*KICK)))(code, FIX.get(d), d), mid=mid, cles=cles)
# Ensemble : dans la Station, les amis sont les vrais membres (hors Station, les exemples restent)
ENS_A = ('const A = [{ k: "lou"', 'const A = ((window.NXPONT && NXPONT.dansStation && NXPONT.membres && NXPONT.membres().length) ? NXPONT.membres() : null) || [{ k: "lou"')
page("ensemble", lambda s: s.replace(*ENS_A), mid="ensemble", cles=["nx-emo"])
# la Carte de la Station (plan des lieux), pour la tour : rien à garder
page("carte", lambda s: s)
# la mise à jour du Carnet : les calques et le storyboard (les dessins gardés en images, relus calque par calque)
SB = '''"calques", (() => { let sale = true, cache = null; ["pointerup", "change", "click", "keyup"].forEach((e) => addEventListener(e, () => { sale = true; }, true));
  const img = (cv) => cv.toDataURL("image/webp", .7);
  const charge = (u, cv) => new Promise((r) => { if (!u) return r(); const i = new Image(); i.onload = () => { cv.getContext("2d").drawImage(i, 0, 0, cv.width, cv.height); r(); }; i.onerror = r; i.src = u; });
  return { lets: { get: () => { if (sale || !cache) { sale = false; cache = { fmt, sbFond, sbCadre, page: { paper: page.paper, layers: page.layers.map((l) => ({ name: l.name, vis: l.vis, op: l.op, img: img(l.cv) })) }, cases: cases.map((c) => ({ plan: c.plan, mouv: c.mouv, dur: c.dur, dia: c.dia, son: c.son, act: c.act, layers: c.d.layers.map((l) => img(l.cv)) })) }; } return cache; },
    set: (o) => { (async () => {
      if (o.fmt && FMT[o.fmt]) fmt = o.fmt;
      if (typeof o.sbFond === "string" && PAPERS[o.sbFond]) sbFond = o.sbFond; if (typeof o.sbCadre === "string" && /^(#[0-9a-f]{6})?$/i.test(o.sbCadre)) sbCadre = o.sbCadre;
      if (o.page && Array.isArray(o.page.layers)) { page.paper = o.page.paper || page.paper; await Promise.all(o.page.layers.map((x, i) => { const l = page.layers[i]; if (!l) return null; l.vis = x.vis !== false; if (typeof x.name === "string" && x.name) l.name = x.name.slice(0, 60); l.op = typeof x.op === "number" ? x.op : l.op; l.cv.getContext("2d").clearRect(0, 0, l.cv.width, l.cv.height); return charge(x.img, l.cv); })); Editor($("#main-ed"), page); }
      if (Array.isArray(o.cases) && o.cases.length) { const N = o.cases.map((x) => newCase(x)); await Promise.all(N.map((c, i) => Promise.all((o.cases[i].layers || []).map((u, j) => (c.d.layers[j] ? charge(u, c.d.layers[j].cv) : null))))); cases.splice(0, cases.length, ...N); renderSB(); }
      cache = null; sale = true; })(); } } }; })()'''
SB_CSS = "<style>.nx-dans-station .hd,.nx-dans-station .foot,.nx-dans-station [data-tab=station],.nx-dans-station #t-station{display:none!important}.nx-dans-station .wrap{padding-top:18px}html[data-th=station] .tabs button.on{background:var(--acc);color:var(--on);border-color:var(--acc)}html[data-th=station] .tabs button.on small{color:inherit;opacity:.8}</style>\n<div class=\"wrap\">"
page("carnet", lambda s: avec_etat(SB)(s).replace("<div class=\"wrap\">", SB_CSS, 1), mid="calques", out="carnet-sb")

# la Gribouille du jour : une page faite à la main (pas de src) ; ses carnets sont dans le stockage local, gardés par le pont
g = open(f"{E}/grib/index.html").read()
g = re.sub(r'const REI_V = "data:image/webp;base64,[^"]*";', 'const REI_V = "/portraits/equipe/rei/neutre.png";', g, count=1)
g = re.sub(r'<link[^>]*fonts\.googleapis[^>]*>', "", g)
g = g.replace("<script>", '<script>window.NX_MODULE = { id: "grib", cles: ["nx-essai-carnet"] };</script>' + PONT + "<script>", 1)
assert "fonts.googleapis" not in g and "data:audio" not in g
os.makedirs(f"{OUT}/grib", exist_ok=True); open(f"{OUT}/grib/index.html", "w").write(doc(g)); print("grib", len(g))
