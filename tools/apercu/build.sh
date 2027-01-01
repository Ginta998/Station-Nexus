set -e
A=/home/claude/essai/app; R=/home/claude/station-nexus/frontend
mkdir -p $A; [ -e $A/node_modules ] || ln -s /tmp/dep/node_modules $A/node_modules
rm -rf $A/src; cp -r $R/src $A/src; [ -e $A/public ] || ln -s $R/public $A/public; cp $R/{package.json,craco.config.js,tailwind.config.js,postcss.config.js,jsconfig.json} $A/
python3 - <<'P'
import re
p='/home/claude/essai/app/src/'
s=open(p+'lib/api.js').read()
for n in ('posterUrl','bgUrl','uneUrl','derriereUrl'):
    s,k=re.subn(r'export const %s = .*;'%n,{'posterUrl':'export const posterUrl = (id) => window.__IM(id, "poster");','bgUrl':'export const bgUrl = (id) => window.__IM(id, "bg");','uneUrl':'export const uneUrl = (id) => window.__IM(id, "une");','derriereUrl':'export const derriereUrl = (id) => window.__IM(id, "une");'}[n],s); assert k==1,n
open(p+'lib/api.js','w').write(s)
# l'adresse de l'artefact ne change jamais (un rechargement du téléphone tombait sur « not found ») : les pages vivent dans une adresse à elles, window.__L
import glob
for f in glob.glob(p+'**/*.js',recursive=True):
    t=open(f).read(); n=re.sub(r'\bwindow\.location\b','window.__L',t)
    if n!=t: open(f,'w').write(n)
s=open(p+'App.js').read(); a='<BrowserRouter basename={BASE || undefined}>'; assert s.count(a)==1; open(p+'App.js','w').write(s.replace(a,'<BrowserRouter basename={BASE || undefined} window={window.__W}>'))
open(p+'lib/accueil.js','a').write('\nwindow.__NXP = { vu: () => VU, doc: () => docDe(CLE), poser: poserDoc, amb: AMBIANCES };\n')  # l'interrupteur Normal / 90 du prototype
q=p+'lib/accueil.js'; z=open(q).read(); open(q,'w').write(z.replace('import { BLOCS, blocOf }','import { AMBIANCES, BLOCS, blocOf }',1))
q=p+'components/ThemeRuntime.js'; z=open(q).read(); a='<ThemeFx fx={d.fx || {}}'; assert a in z and z.count('&& !grain.force)')==1; z=z.replace('&& !grain.force)','&& !grain.force && !window.__NXP)'); open(q,'w').write(z.replace(a,'<ThemeFx fx={{ ...(d.fx || {}), ...(window.__NXFX || {}) }}'))
open(p+'publicPath.js','w').write('/* eslint-disable no-undef, camelcase */\n__webpack_public_path__ = window.__R;\n')
P
[ -z "$NX_AF" ] || echo 'window.__AFL = () => import("@/lib/affiche/atelier").then((m) => { window.__AF = m; });' >> $A/src/index.js
cd $A; GENERATE_SOURCEMAP=false DISABLE_ESLINT_PLUGIN=true PUBLIC_URL= REACT_APP_BACKEND_URL= NODE_OPTIONS=--max-old-space-size=6144 npx craco build > /tmp/essai.log 2>&1 || { tail -30 /tmp/essai.log; exit 1; }
du -sh build
