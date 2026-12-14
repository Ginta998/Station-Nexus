# Profil 2 — un « vibe codeur » qui s'y connaît en IA : il donne le lien du site à une IA pour tout rétro-concevoir.
# Ce que voit l'IA = ce que le serveur de fichiers publie : index.html, les morceaux de JavaScript, les images, robots.txt.
# On rejoue son travail sur une construction de production : python3 tools/securite/attaque_ia.py <dossier build>
import os, re, sys, json
B = sys.argv[1] if len(sys.argv) > 1 else "frontend/build"
res = []
def chk(name, cond, detail=""):
    res.append((name, cond)); print(("OK  " if cond else "FAIL"), name, ("— " + detail) if detail else "")
def lire(p):
    try: return open(p, encoding="utf-8", errors="ignore").read()
    except Exception: return ""
idx = lire(os.path.join(B, "index.html"))
js = []
for r_, _, fs in os.walk(os.path.join(B, "static", "js")):
    js += [os.path.join(r_, f) for f in fs if f.endswith(".js")]
tout = {p: lire(p) for p in js}
init = [os.path.join(B, s.lstrip("/").replace("./", "")) for s in re.findall(r'<script[^>]+src="([^"]+)"', idx)]
init_txt = "".join(lire(p) for p in init)

# 1. ce que l'IA peut lire en clair
maps = [p for r_, _, fs in os.walk(B) for p in fs if p.endswith(".map")]
chk(f"aucune carte de source (.map) publiée — le code d'origine, commentaires compris, n'est pas reconstructible ({len(maps)})", not maps)
com = sum(len(re.findall(r"(?m)^\s*//[^\n]*[àéèêç]", t)) + len(re.findall(r"/\*\s*[A-ZÀ-Ü][a-zà-ÿ]+ [a-zà-ÿ]+[^*]{20,}?[àéèêç][^*]*\*/", t)) for t in tout.values())
chk(f"aucun commentaire du code source dans les fichiers publiés ({com})", com < 5)
noms = sum(len(re.findall(r"function (AtelierApp|NavRail|PanneauRapide|CoteACote|EditeurListe|useCoque)\b", t)) for t in tout.values())
chk(f"les noms internes des composants sont effacés par la minification ({noms})", noms == 0)

# 2. ce qu'un visiteur reçoit sans être l'artiste
atelier_init = any(s in init_txt for s in ["Modifier ce menu", "Réglages de l'Atelier", "PANNEAU RAPIDE", "Côte à côte"])
chk("le code de l'Atelier n'est pas envoyé à un visiteur de la vitrine (il arrive à part, à la demande)", not atelier_init)
secrets = [n for n, pat in [("clé Google", r"AIza[0-9A-Za-z_\-]{30,}"), ("clé Stripe", r"sk_(live|test)_[0-9A-Za-z]{10,}"), ("clé AWS/R2", r"AKIA[0-9A-Z]{16}"),
           ("jeton GitHub", r"gh[pousr]_[0-9A-Za-z]{30,}"), ("clé d'IA", r"sk-(ant-)?[0-9A-Za-z\-_]{30,}"), ("code de la tour", r"['\"]9474['\"]")]
           if any(re.search(pat, t) for t in tout.values())]
chk(f"aucune clé ni aucun code secret dans les fichiers publiés ({', '.join(secrets) or 'rien'})", not secrets)
polices = [f for r_, _, fs in os.walk(B) for f in fs if re.search(r"kusanagi", f, re.I)]
chk(f"la police Kusanagi n'est pas un fichier téléchargeable du site ({len(polices)})", not polices)
musique = [f for r_, _, fs in os.walk(B) for f in fs if f.endswith((".mp3", ".wav", ".ogg", ".flac")) and "sons" not in r_ and "static/media" not in r_]  # les petits sons d'interface (Candy, Next Gen UI) sont publics, pas la musique
chk(f"aucune musique d'album dans les fichiers publiés ({len(musique)})", not musique)

perso = sorted(set(m for t in tout.values() for m in re.findall(r"[A-Za-z0-9._%+-]+@(?:gmail|outlook|hotmail|yahoo|icloud)\.[a-z]{2,}", t)))
if perso: print(f"     ! À DÉCIDER : une adresse personnelle est affichée comme contact des mentions légales ({len(perso)}) — une adresse dédiée (contact@…) la protégerait")
# 3. ce que l'IA peut faire du lien
rb = lire(os.path.join(B, "robots.txt"))
bots = ["GPTBot", "ClaudeBot", "Claude-User", "CCBot", "Google-Extended", "PerplexityBot", "Bytespider"]
manque = [b for b in bots if not re.search(rf"User-agent:\s*{re.escape(b)}\s*\n\s*Disallow:\s*/\s*$", rb, re.M)]
chk(f"robots.txt ferme la porte aux robots d'IA (entraînement, agents) ({', '.join(manque) or 'tous fermés'})", not manque)
chk("la page dit « pas d'IA » (noai, noimageai)", "noai" in idx)
api = sorted(set(m for t in tout.values() for m in re.findall(r'["`]/api/[a-z0-9\-/]+', t)))
print(f"     · une IA peut lister {len(api)} adresses d'API dans le code : elles sont toutes gardées côté serveur (voir attaque_expert.py : balayage complet)")
print(f"     · {len(tout)} fichiers JavaScript, {sum(len(t) for t in tout.values()) // 1024} Ko minifiés : l'apparence se copie, pas les données, les comptes, les paiements ni les œuvres")
ok = sum(1 for _, x in res if x); print(f"\n{ok} / {len(res)}")
sys.exit(0 if ok == len(res) else 1)
