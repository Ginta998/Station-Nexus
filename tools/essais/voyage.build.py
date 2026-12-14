import base64, json, subprocess, re
E="/home/claude/essais"
subprocess.run(["python3","build.py","voyage"],cwd=E,check=True,capture_output=True)
s=open(f"{E}/voyage/index.html").read()
css=open("/home/claude/station-nexus/frontend/src/components/atelier/codex.css").read()
vars_="\n".join(l for l in css.split("\n") if l.startswith(".cxt-") or l.startswith("  --") )
s=s.replace("/*CODEXVARS*/",vars_)
app=open(f"{E}/voyage/app.js").read()
P=json.load(open('/home/claude/kit/posters.json'))
META=[("cr1","Born X Burn"),("cr4","Requiem District"),("cr6","Film"),("cr10","Born X Burn II"),("cr13","S.A.M")]
app=app.replace("__POSTERS__",json.dumps([{"id":i,"t":t,"img":P[i]} for i,t in META],ensure_ascii=False))
R="/home/claude/station-nexus/frontend/public/portraits/equipe/"
for k in ["neutre","sourire","heureuse","surprise","serieuse"]:
    app=app.replace(f"__REI_{k.upper()}__","data:image/png;base64,"+base64.b64encode(open(R+"ines/"+k+".png","rb").read()).decode())
app=app.replace("__MINA__","data:image/png;base64,"+base64.b64encode(open(R+"mina/sourire.png","rb").read()).decode())
SX="/home/claude/station-nexus/frontend/src/assets/sfx/crepuscule/"
app=app.replace("__SONS__",json.dumps({k:"data:audio/mpeg;base64,"+base64.b64encode(open(SX+f,"rb").read()).decode() for k,f in [("hover","hover0.mp3"),("select","select0.mp3"),("open","open0.mp3"),("grant","grant0.mp3"),("close","close0.mp3")]}))
b2=open(f"{E}/base2.js").read()
s=s.replace('<script src="voyage.js"></script>',"<script>\n"+b2+"\n"+app+"\n</script>")
open(f"{E}/voyage/index.html","w").write(s); print(len(s))
