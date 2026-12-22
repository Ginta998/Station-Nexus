import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";

/* La marque et la planche d'inspiration, en tête du document « Direction visuelle ».
   Le logo (Bunny au pinceau) vient de /marque. La police du logo (Kusanagi, sous licence) et les images d'inspiration
   (elles ne sont pas à nous) ne sont jamais dans GitHub : l'admin les dépose ici une fois, elles restent dans le stockage
   de la plateforme et ne se lisent qu'avec son compte (backend/vision_docs.py). */

const blobs = new Map(); // id -> URL locale, partagée entre l'écran et le PDF
async function urlDe(id) {
  if (blobs.has(id)) return blobs.get(id);
  const r = await api.get(`/admin/vision/medias/${id}`, { responseType: "blob" });
  const u = URL.createObjectURL(r.data); blobs.set(id, u); return u;
}
function useUrl(id) {
  const [u, setU] = useState(blobs.get(id) || "");
  useEffect(() => { let ok = true; if (!u) urlDe(id).then((x) => ok && setU(x)).catch(() => {}); return () => { ok = false; }; }, [id, u]);
  return u;
}
// la police du logo : chargée une fois dans le navigateur, sous le nom « Kusanagi Nexus »
const polices = new Set();
function usePolice(m) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!m) return;
    if (polices.has(m.id)) { setOk(true); return; }
    urlDe(m.id).then((u) => new FontFace("Kusanagi Nexus", `url(${u})`).load()).then((f) => { document.fonts.add(f); polices.add(m.id); setOk(true); }).catch(() => {});
  }, [m]);
  return ok;
}

const PAL = [["Bleu", "#1856A8", "la marque"], ["Crème", "#F3E9D6", "le papier"], ["Rouge", "#C8241C", "le nez"], ["Rose", "#F2A7BF", "les oreilles"], ["Anthracite", "#2B2B2B", "le texte"], ["Turquoise", "#2F7D86", "secondaire"], ["Orange", "#E0621F", "secondaire"]];
const BUN = [["doux", "Doux · la base"], ["sourire", "Sourire"], ["clin", "Clin"], ["etoiles", "Étoiles"], ["cool", "Cool"], ["endormi", "Endormi"]];

function Inspi({ m, edit, retirer }) {
  const u = useUrl(m.id);
  return (
    <figure className="mda-in">
      {u ? <img src={u} alt={m.legende || m.nom} /> : <div className="mda-ph" />}
      <figcaption>{m.legende ? <p>{m.legende}</p> : <p className="mda-nom">{m.nom}</p>}{edit && <button type="button" onClick={() => retirer(m)}>Retirer</button>}</figcaption>
    </figure>
  );
}

export default function MarqueDA({ impression = false }) {
  const qc = useQueryClient();
  const { data: lu } = useQuery({ queryKey: ["vision-medias"], queryFn: () => api.get("/admin/vision/medias").then((r) => r.data) });
  const medias = Array.isArray(lu) ? lu : Array.isArray(lu?.items) ? lu.items : []; // une réponse inattendue ne casse pas la page
  const police = medias.find((m) => m.genre === "police"); const images = medias.filter((m) => m.genre === "image");
  const kus = usePolice(police);
  const retirer = async (m) => { try { await api.delete(`/admin/vision/medias/${m.id}`); qc.invalidateQueries({ queryKey: ["vision-medias"] }); } catch (_) { toast.error("Impossible"); } };
  const edit = !impression;
  return (
    <section className="mda" data-testid="mda">
      <h2 className="dn-da-h"><span>01</span>La marque</h2>
      <p className="dn-da-p">Le logo, c'est Bunny au pinceau et le nom. Il ne se redessine pas : on choisit une composition et une couleur, toujours en version pinceau.</p>
      <div className="mda-logos">
        <div className="lv"><img src="/marque/logo-vertical.webp" alt="Logo vertical, crème sur bleu" /><small>VERTICAL · CRÈME SUR BLEU</small></div>
        <div className="lh"><img src="/marque/logo-horizontal.webp" alt="Logo horizontal, bleu sur crème" /><small>HORIZONTAL · BLEU SUR CRÈME</small></div>
        <div className="ll"><img src="/marque/logo-lettrage.webp" alt="Lettrage seul" /><small>LETTRAGE · ANTHRACITE</small></div>
        <div className="lr"><img src="/marque/logo-icone.webp" alt="Icône ronde" /><small>ICÔNE RONDE</small></div>
      </div>
      <div className="mda-bun">{BUN.map(([k, n]) => <figure key={k}><img src={`/marque/bunny-${k}.webp`} alt="" /><figcaption>{n}</figcaption></figure>)}</div>
      <div className="mda-fonts">
        <div className="mda-fs">
          <small>// LA POLICE DU NOM</small><b className="mda-lic">NE PAS DIFFUSER</b>
          {police && kus ? <><div className="k big">KUSANAGI</div><div className="k abc">ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789</div></>
            : <div className="mda-manque">{police ? "Chargement de la police…" : "La police du logo n'est pas encore déposée."}</div>}
          <p>Kusanagi : le nom Stationexus, le logo, les très grands titres de marque. Licence achetée, usage personnel : jamais dans GitHub, jamais partagée.</p>
        </div>
        <div className="mda-fs yuji"><small>// LA POLICE DE LA PHRASE</small><div className="big">Là où l'art prend vie</div><div className="abc">Fais de ton art un monde</div><p>Yuji Syuku (licence libre OFL), pour les phrases de la marque.</p></div>
      </div>
      <div className="mda-pal">{PAL.map(([n, c, r]) => <div key={c}><i style={{ background: c }} /><b>{n}</b><code>{c}</code><small>{r}</small></div>)}</div>

      <h2 className="dn-da-h"><span>02</span>La planche d'inspiration</h2>
      <p className="dn-da-p">Les images envoyées par Brichel. On n'en copie aucune : on y prend une idée précise, écrite sous chacune.</p>
      {images.length ? <div className="mda-insp">{images.map((m) => <Inspi key={m.id} m={m} edit={edit} retirer={retirer} />)}</div>
        : <div className="mda-vide"><p>La planche est vide. Dépose ici les images qui t'inspirent : chacune aura sa légende (ce qu'on y prend).</p><DepotDA compact /></div>}
      {edit && police && <div className="mda-dep"><button type="button" className="tc-btn" onClick={() => retirer(police)}>Retirer la police</button></div>}
    </section>
  );
}

// Déposer des images (ou la police du logo) : un grand bouton, et on peut aussi y lâcher des fichiers.
// Sur l'accueil de la tour et en tête de la Direction artistique.
export function DepotDA({ compact = false }) {
  const qc = useQueryClient(); const inp = useRef(null); const [leg, setLeg] = useState(""); const [envoi, setEnvoi] = useState(0); const [sur, setSur] = useState(false);
  // 22 déc. : le paquet des images réservées (.zip), préparé par tools/publier_site.py ; il vit sur le serveur, jamais sur GitHub
  const paquet = async (f) => { setEnvoi(1); const fd = new FormData(); fd.append("file", f); try { const { data } = await api.post("/admin/prives", fd, { timeout: 600000 }); toast.success(`Images réservées : ${data.neufs} ajoutée${data.neufs > 1 ? "s" : ""}, ${data.n} en tout`); } catch (e) { toast.error(e?.response?.data?.detail || "Le paquet n'a pas pu être déposé"); } setEnvoi(0); };
  const deposer = async (files) => {
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      setEnvoi(i + 1);
      const fd = new FormData(); fd.append("file", files[i]); fd.append("legende", leg);
      try { await api.post("/admin/vision/medias", fd); ok++; } catch (e) { toast.error(e?.response?.data?.detail || `${files[i].name} : envoi impossible`); }
    }
    setEnvoi(0); setLeg(""); qc.invalidateQueries({ queryKey: ["vision-medias"] });
    if (ok) toast.success(ok > 1 ? `${ok} fichiers déposés` : "Fichier déposé");
  };
  const prendre = (l) => { const z = [...(l || [])].find((x) => /\.zip$/i.test(x.name)); if (z) { paquet(z); return; } const f = [...(l || [])].filter((x) => /^image\/(png|jpeg|webp)$/.test(x.type) || /\.(woff2?|otf|ttf)$/i.test(x.name)); if (f.length) deposer(f); };
  return (
    <div className={"mda-depot" + (sur ? " sur" : "") + (compact ? " compact" : "")} data-testid="mda-depot"
      onDragOver={(e) => { e.preventDefault(); setSur(true); }} onDragLeave={() => setSur(false)} onDrop={(e) => { e.preventDefault(); setSur(false); prendre(e.dataTransfer?.files); }}>
      <button type="button" className="mda-depot-b" disabled={!!envoi} onClick={() => inp.current?.click()} data-testid="mda-deposer">
        <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 16V4m0 0-5 5m5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg>
        <span><b>{envoi ? `Envoi… ${envoi}` : "Déposer des images"}</b><small>{envoi ? "" : "Inspiration, police du logo, ou le paquet d'images réservées (.zip)"}</small></span>
      </button>
      {!compact && <input className="mda-depot-leg" value={leg} onChange={(e) => setLeg(e.target.value)} maxLength={200} placeholder="Ce qu'on y prend (facultatif)" aria-label="Légende" />}
      <input ref={inp} type="file" hidden multiple accept="image/png,image/jpeg,image/webp,.woff,.woff2,.otf,.ttf,.zip" onChange={(e) => { const f = e.target.files; prendre(f); e.target.value = ""; }} />
    </div>
  );
}
