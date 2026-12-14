"""Test : la liste des pseudos interdits (backend/pseudos.py), mêmes réponses côté Station (frontend/src/lib/pseudos.js).
   python3 tools/test_pseudos.py"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
from pseudos import interdit

REFUS = ["H1tl3r", "n.a.z.i", "Sexxxy", "B1te", "p3n1s", "SS-Kid", "Adolf", "Lou1488", "x_PUTE_x", "Encul3", "Nigg4", "kkk"]
OK = ["Brichel", "habite", "Analyse", "cockpit", "computer", "Sassy", "Mila_88", "adolfo", "Dickens", "violette", "Ninon", "Lena14"]
mal = [n for n in REFUS if not interdit(n)] + [n for n in OK if interdit(n)]
js = os.path.join(os.path.dirname(__file__), "..", "frontend", "src", "lib", "pseudos.js")
code = f"import('{os.path.abspath(js)}').then(m => console.log(JSON.stringify({json.dumps(REFUS + OK)}.map(m.pseudoInterdit))))"
out = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True).stdout.strip()
attendu = [True] * len(REFUS) + [False] * len(OK)
if out and json.loads(out) != attendu: mal.append("la Station et le serveur ne répondent pas pareil")
print("pseudos · tout va bien" if not mal else "pseudos · à revoir : " + ", ".join(mal))
sys.exit(1 if mal else 0)
