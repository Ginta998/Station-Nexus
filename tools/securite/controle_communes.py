# Les données communes à toutes les Stations (tenancy.GLOBALES) : chaque fonction du serveur qui y touche
# est relue, puis inscrite dans communes.json avec la raison qui la rend sûre. Une fonction nouvelle, ou modifiée depuis sa relecture,
# arrête la publication (tools/publier_site.py) jusqu'à ce qu'elle soit relue.
#   python3 tools/securite/controle_communes.py           ce qui manque
#   python3 tools/securite/controle_communes.py --relu "fichier.py fonction" "pourquoi c'est sûr"
#   python3 tools/securite/controle_communes.py --liste   tout ce qui touche aux données communes
import ast, glob, hashlib, json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__)); BACK = os.path.join(ICI, "..", "..", "backend"); REGISTRE = os.path.join(ICI, "communes.json")
sys.path.insert(0, BACK)
from tenancy import GLOBALES  # noqa: E402
VERBES = {"get", "post", "put", "patch", "delete"}
# ce qui sort chez Brichel est public par nature (attaque_artiste.py) : (adresse, marque, pourquoi)
PUBLIC = [
    (r"GET /api/ambiences", r"secret\.ambiences\.title", "le titre des ambiances sonores de l'accueil"),
    (r"GET /api/creations/\{cid\}/assets", r"secret\.media_assets\..*", "les images d'une œuvre gratuite"),
    (r"GET /api/creations/\{cid\}/comments", r"secret\.comments\.(name|text)", "les commentaires publics : le nom et le texte, jamais l'adresse"),
    (r"GET /api/journal(/categories|/\{eid\})?", r"secret\.journal_(entries|categories)\..*", "un article publié"),
    (r"GET /api/profiles/\{pid\}", r"secret\.profiles\.name", "le nom affiché d'un membre"),
    (r"GET /api/roadmap", r"secret\.roadmap\..*", "la feuille de route publique"),
    (r"GET /api/(s/\{cid\}|sorties)", r"secret\.creations\.title", "le titre d'une œuvre sortie"),
]
ECRITURES = [(r"GET /api/watch/unsubscribe", r"release_watch .*", "le lien de désinscription du mail, avec son jeton secret"),
             (r"PUT /api/salon/sourdine/\{uid\}", r"users muet_dans", "la sourdine ne vaut que dans la Station qui la pose")]


def carte():
    """Chaque fonction qui touche elle-même à une donnée commune : ce qu'elle touche, qui peut l'appeler, et ses filtres."""
    out = {}
    for f in sorted(glob.glob(BACK + "/*.py")):
        base = os.path.basename(f); tree = ast.parse(open(f).read())
        if base == "tenancy.py": continue
        def visite(n, pere=""):
            for x in ast.iter_child_nodes(n):
                if isinstance(x, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    nom = x.name if not pere or pere.startswith("build_") else pere + "." + x.name
                    t, q = set(), []
                    pile = [y for y in ast.iter_child_nodes(x)]
                    while pile:
                        y = pile.pop()
                        if isinstance(y, (ast.FunctionDef, ast.AsyncFunctionDef)): continue  # elle a sa propre ligne
                        pile += list(ast.iter_child_nodes(y))
                        if isinstance(y, (ast.Attribute, ast.Subscript)):
                            src = ast.unparse(y.value)
                            if re.search(r"(^|\.)(db|brute|base|db_brute|_db)$|'brute', db\)$", src):
                                col = y.attr if isinstance(y, ast.Attribute) else (y.slice.value if isinstance(y.slice, ast.Constant) else "*")
                                if col == "brute" or not re.fullmatch(r"\*|[a-z_0-9]+", str(col)) or col in ("list_collection_names",): continue
                                sans = "brute" in src or src.endswith("_db")  # la base sans cloison : tout y est commun
                                if sans or col in GLOBALES or col == "*": t.add(col + (" (sans cloison)" if sans else ""))
                        if isinstance(y, ast.Call) and isinstance(y.func, ast.Attribute):
                            m = re.search(r"(?:db|brute|base|_db)(?:\.(\w+)|\[(.+?)\])$", ast.unparse(y.func.value))
                            if m and (m.group(1) in GLOBALES or m.group(2) or "brute" in ast.unparse(y.func.value)): q.append(f"{m.group(1) or '[' + m.group(2) + ']'}.{y.func.attr}({', '.join(ast.unparse(a) for a in y.args)[:150]})")
                    deco = [f"{d.func.attr.upper()} {d.args[0].value}" for d in x.decorator_list if isinstance(d, ast.Call) and isinstance(d.func, ast.Attribute) and d.func.attr in VERBES and d.args and isinstance(d.args[0], ast.Constant)]
                    if t: 
                        cle = f"{base} {nom}"; k = 2
                        while cle in out: cle = f"{base} {nom}#{k}"; k += 1
                        out[cle] = {"touche": sorted(t), "qui": sorted(set(re.findall(r"Depends\(([^)]+)\)", ast.unparse(x.args)))), "gestes": sorted(q), "route": deco, "empreinte": hashlib.sha256(ast.unparse(x).encode()).hexdigest()[:12]}
                    visite(x, x.name)
                else: visite(x, pere)
        visite(tree)
    return out


def controler():
    reg = json.load(open(REGISTRE)) if os.path.exists(REGISTRE) else {}
    out = []
    for k, v in carte().items():
        r = reg.get(k)
        if not r: out.append(f"à relire : {k} touche {', '.join(v['touche'])}")
        elif set(v["touche"]) - set(r["touche"]): out.append(f"à relire : {k} touche maintenant {', '.join(sorted(set(v['touche']) - set(r['touche'])))}")
        elif r.get("qui") != v["qui"]: out.append(f"à relire : {k} n'est plus réservé aux mêmes personnes ({r.get('qui')} → {v['qui']})")
        elif r.get("empreinte") != v["empreinte"]: out.append(f"à relire : {k} a changé ({r.get('sur')})")
        elif not r.get("sur"): out.append(f"sans raison : {k}")
    return out


if __name__ == "__main__":
    if "--liste" in sys.argv:
        for k, v in carte().items(): print(k, "|", *v["route"], "|", ",".join(v["qui"]), "|", " ;; ".join(v["gestes"]))
        sys.exit()
    if "--relu" in sys.argv:
        i = sys.argv.index("--relu"); k, pourquoi = sys.argv[i + 1], sys.argv[i + 2]; C = carte()
        if k not in C or len(pourquoi) < 12: sys.exit("inconnue, ou raison trop courte")
        reg = json.load(open(REGISTRE)) if os.path.exists(REGISTRE) else {}
        reg = {x: y for x, y in reg.items() if x in C} | {k: {"touche": C[k]["touche"], "qui": C[k]["qui"], "empreinte": C[k]["empreinte"], "sur": pourquoi}}
        json.dump(dict(sorted(reg.items())), open(REGISTRE, "w"), ensure_ascii=False, indent=1); sys.exit()
    L = controler(); print("\n".join(L) or "données communes : tout est relu"); sys.exit(1 if L else 0)
