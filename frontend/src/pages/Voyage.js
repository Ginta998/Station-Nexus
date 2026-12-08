import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack } from "react-icons/io5";
import { api } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import Dialogue from "@/components/equipe/Dialogue";
import { mem } from "@/components/equipe/memoire";
import { lienDe } from "@/lib/lien";
import { NIVEAUX_VISA, DUREES_VISA, nomNiveau, nomDuree, STATUTS_VISA, reste, porte } from "@/components/voyage/voyageData";
import "@/components/voyage/voyage.css";

/* Le spatioport de la Station : le guichet des visas, côté artiste de passage.
   On demande un visa (niveau, durée, un mot) ; l'hôte tamponne ou refuse. Avec un visa en cours, on entre dans
   son Atelier, en lecture seule, selon le niveau : rien n'est montré que le serveur n'a pas déjà filtré.
   Inès tient le guichet et reconnaît les habitués ; Rei accueille à l'Atelier. */

const ligne = (who, expr, say, fin = "Merci.") => ({ start: () => "a", nodes: { a: { who, expr, say, choices: [{ me: fin, go: null }] } } });

export function accueilInes(visa) {
  const m = mem(); const L = lienDe(m, "ines"); const cede = Object.values(m.deb || {}).some((x) => x === "cede");
  let say;
  if (L.n >= 3) say = "*Elle lève les yeux, et pour une fois elle sourit tout de suite.* ⟨Toi¦Vous⟩. L'artiste qui revient. Je ⟨t'¦vous ⟩ai gardé une ligne au registre des voyageurs.";
  else if (L.n >= 1) say = "*Elle tourne le registre, trouve une ligne, la tapote de la plume.* Je ⟨te¦vous⟩ reconnais. ⟨Tu es¦Vous êtes⟩ déjà venu·e. Le registre ne ment pas.";
  else say = "Un passeport ? *Elle ouvre le registre des voyageurs.* Bienvenue au spatioport. Ici, on ne visite un Atelier qu'avec un tampon de son artiste.";
  if (visa) say += visa.duree === "resident" ? " Carte de résident. *Elle hoche la tête.* Rei ⟨t'¦vous ⟩attend à l'Atelier." : ` Visa « ${nomNiveau(visa.niveau)} », ${reste(visa.fin)}. Rei ⟨t'¦vous ⟩attend à l'Atelier.`;
  if (cede) say += " *Plus bas :* Et là-bas, ne ⟨cède¦cédez⟩ rien à personne. ⟨Tu sais¦Vous savez⟩ de qui je parle.";
  return ligne("ines", L.n >= 3 ? "sourire" : "neutre", say);
}
function accueilRei() {
  const L = lienDe(mem(), "rei");
  const say = L.n >= 3 ? "*Elle lâche sa clé à molette.* TOI ! T'as encore ton crochet ici, tu sais. Viens, je te fais visiter. Enfin… tu connais."
    : L.n >= 1 ? "*Elle essuie ses mains sur sa combinaison.* Hé, l'artiste de passage ! Je me souviens de toi. Fais comme chez toi. Enfin… touche à rien, hein."
      : "*Elle sort la tête de sous l'établi.* Oh ! Un visiteur avec un tampon ! Bienvenue à l'Atelier. C'est en lecture seule, alors pas de bêtises. *Elle sourit.* Moi, j'en fais assez pour deux.";
  return ligne("rei", L.n >= 3 ? "heureuse" : "sourire", say);
}

function Visite({ onQuitter }) {
  const { data, isError, refetch } = useQuery({ queryKey: ["voyage-atelier"], queryFn: () => api.get("/voyage/atelier").then((r) => r.data) });
  const [u, setU] = useState(""); const [f, setF] = useState(null); const [sec, setSec] = useState("fiches");
  const [note, setNote] = useState("");
  const { data: commun = [], refetch: refC } = useQuery({ queryKey: ["voyage-commun"], queryFn: () => api.get("/voyage/commun").then((r) => r.data), enabled: data?.niveau === "ensemble" });
  const [page, setPage] = useState(null);
  const rei = useMemo(accueilRei, []);
  if (isError) return <div className="vy-card"><p>Ton visa ne permet plus d'entrer. Il a peut-être expiré, ou l'hôte l'a retiré.</p><button className="vy-btn" onClick={onQuitter}>Revenir au guichet</button></div>;
  if (!data) return <p className="vy-vide">Ouverture du sas…</p>;
  const rang = NIVEAUX_VISA.findIndex((n) => n.k === data.niveau);
  const liste = sec === "inbox" ? data.inbox || [] : sec === "manuscrits" ? data.manuscrits || [] : data.fiches.filter((x) => !u || x.universe_id === u);
  const envoyer = async () => { try { await api.post("/voyage/notes", { texte: note, cible: f?.title || "" }); toast.success("Note laissée à l'hôte"); setNote(""); } catch (e) { toast.error(e?.response?.data?.detail || "Impossible"); } };
  const ecrire = async () => { try { if (page.id) await api.put(`/voyage/commun/${page.id}`, { titre: page.titre, texte: page.texte }); else await api.post("/voyage/commun", { titre: page.titre, texte: page.texte }); setPage(null); refC(); toast.success("Page enregistrée"); } catch (e) { toast.error(e?.response?.data?.detail || "Impossible"); } };
  return (
    <div className="vy-visite" data-testid="vy-visite">
      <div className="vy-bandeau"><span>VISITE · {nomNiveau(data.niveau).toUpperCase()} · {data.fin ? reste(data.fin).toUpperCase() : "RÉSIDENT"}</span><button className="vy-btn" onClick={() => { refetch(); onQuitter(); }}>Ressortir</button></div>
      <div className="vy-rei"><Dialogue who="rei" script={rei} ctx={{}} inline testid="vy-rei" /></div>
      <nav className="vy-ong">
        <button className={sec === "fiches" ? "on" : ""} onClick={() => setSec("fiches")}>Mondes et fiches</button>
        {data.inbox && <button className={sec === "inbox" ? "on" : ""} onClick={() => setSec("inbox")}>Brouillons</button>}
        {data.manuscrits && <button className={sec === "manuscrits" ? "on" : ""} onClick={() => setSec("manuscrits")}>Manuscrits</button>}
        {rang >= 3 && <button className={sec === "commun" ? "on" : ""} onClick={() => setSec("commun")} data-testid="vy-commun">Table commune</button>}
      </nav>
      {sec === "fiches" && <div className="vy-mondes"><button className={!u ? "on" : ""} onClick={() => setU("")}>Tout</button>{data.univers.map((x) => <button key={x.id} className={u === x.id ? "on" : ""} onClick={() => setU(x.id)}><i style={{ background: x.color || "var(--brand)" }} />{x.name}</button>)}</div>}
      {sec !== "commun" && (
        <div className="vy-grille">
          {!liste.length && <p className="vy-vide">Rien à voir ici.</p>}
          {liste.map((x) => <button key={x.id} className="vy-fiche" onClick={() => setF(x)}><b>{x.title}</b><span>{x.texte.slice(0, 140) || "…"}</span></button>)}
        </div>)}
      {sec === "commun" && (
        <div className="vy-card">
          <button className="vy-btn pri" onClick={() => setPage({ titre: "", texte: "" })}>Nouvelle page</button>
          {page && <div className="vy-ed"><input value={page.titre} onChange={(e) => setPage({ ...page, titre: e.target.value })} placeholder="Titre" maxLength={120} /><textarea value={page.texte} onChange={(e) => setPage({ ...page, texte: e.target.value })} rows={8} /><div><button className="vy-btn pri" disabled={!page.titre.trim()} onClick={ecrire}>Enregistrer</button><button className="vy-btn" onClick={() => setPage(null)}>Annuler</button></div></div>}
          {commun.map((c) => <article key={c.id} className="vy-page" onClick={() => setPage(c)}><b>{c.titre}</b><small>{c.auteur} · {new Date(c.maj).toLocaleDateString("fr-FR")}</small><p>{String(c.texte).slice(0, 220)}</p></article>)}
        </div>)}
      {f && (
        <div className="vy-lecteur" role="dialog" aria-label={f.title} onClick={() => setF(null)}>
          <article onClick={(e) => e.stopPropagation()}><button className="vy-x" onClick={() => setF(null)} aria-label="Fermer">✕</button><small>{data.univers.find((x) => x.id === f.universe_id)?.name || "Coulisses"}</small><h2>{f.title}</h2>
            <div className="vy-txt">{f.texte || "Fiche vide."}</div>
            {rang >= 1 && <div className="vy-noter"><textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} rows={3} placeholder="Une note pour l'artiste, à propos de cette fiche" /><button className="vy-btn pri" disabled={!note.trim()} onClick={envoyer} data-testid="vy-note">Laisser la note</button></div>}
          </article>
        </div>)}
    </div>
  );
}

export default function Voyage() {
  const nav = useNavigate(); const { isAdmin } = useApp(); const { user, openAuth } = useAuth();
  const { data: ouv } = useQuery({ queryKey: ["voyage-ouvert"], queryFn: () => api.get("/voyage/ouvert").then((r) => r.data) });
  const { data: moi, refetch } = useQuery({ queryKey: ["voyage-moi", user?.id], queryFn: () => api.get("/voyage/moi").then((r) => r.data), enabled: !!user && !isAdmin });
  const [d, setD] = useState({ niveau: "regard", duree: "7j", message: "" }); const [dedans, setDedans] = useState(false);
  const actif = moi?.actif; const attente = (moi?.visas || []).find((v) => v.statut === "demande");
  const ines = useMemo(() => accueilInes(actif), [actif?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const bientot = !!(actif && actif.fin && new Date(actif.fin).getTime() - Date.now() < 48 * 36e5);
  const prolonger = async () => { try { await api.post("/voyage/prolonger", { niveau: actif.niveau, duree: actif.duree, message: "" }); toast.success("Prolongation demandée"); refetch(); } catch (e) { toast.error(e?.response?.data?.detail || "Impossible"); } };
  const demander = async () => { try { await api.post("/voyage/demande", d); toast.success("Demande déposée au guichet"); refetch(); } catch (e) { toast.error(e?.response?.data?.detail || "Impossible"); } };
  return (
    <main className="vy vy-port" data-testid="voyage-guichet">
      <div className="vy-stars" aria-hidden="true" />
      <header className="vy-top"><button className="vy-btn" onClick={() => nav("/")} aria-label="Revenir à la Station"><IoArrowBack /> Station</button><span className="vy-k">SPATIOPORT · GUICHET DES VISAS</span></header>
      <section className="vy-hero"><h1>Le spatioport</h1><p className="vy-sub">Pour visiter l'Atelier de cet artiste, il faut un visa. Choisis jusqu'où tu veux aller et pour combien de temps : l'artiste tamponne, ou non.</p></section>
      {ouv && !ouv.ouvert && <div className="vy-card"><p>Cette Station n'a pas encore de spatioport. Son artiste peut l'installer depuis le Nexus Shop (l'artefact Voyage).</p></div>}
      {ouv?.ouvert && isAdmin && <div className="vy-card"><p>C'est ton spatioport. Les demandes, les visas et les endroits masqués se règlent dans ton Atelier › Voyage.</p><button className="vy-btn pri" onClick={() => { try { sessionStorage.setItem("nx-at-view", "voyage"); } catch (_) { /* rien */ } nav("/atelier"); }}>Ouvrir Voyage dans l'Atelier</button></div>}
      {ouv?.ouvert && !isAdmin && !user && <div className="vy-card"><p>Un visa demande un passeport : un compte sur cette Station. Il te suit, et l'Équipe s'en souvient.</p><button className="vy-btn pri" onClick={() => openAuth("register")}>Créer mon passeport</button><button className="vy-btn" onClick={() => openAuth("login")}>J'en ai déjà un</button></div>}
      {ouv?.ouvert && !isAdmin && user && (dedans && actif ? <Visite onQuitter={() => setDedans(false)} /> : (
        <div className="vy-guichet">
          <div className="vy-ines"><Dialogue who="ines" script={ines} ctx={{}} inline testid="vy-ines" key={actif?.id || "x"} /></div>
          <div className="vy-pass" data-testid="vy-passeport">
            <div className="vy-pass-h"><b>PASSEPORT</b><span>{user.name || "Artiste"}</span></div>
            <div className="vy-tampons">{(moi?.visas || []).slice(0, 8).map((v, i) => <span key={v.id} className={"vy-tampon st-" + v.statut} style={{ "--r": `${(i * 37) % 24 - 12}deg` }}><b>{porte(v.id)}</b>{nomNiveau(v.niveau)}<small>{STATUTS_VISA[v.statut]}</small></span>)}{!(moi?.visas || []).length && <p className="vy-vide">Aucun tampon pour l'instant.</p>}</div>
          </div>
          {actif ? <div className="vy-card vy-go"><p>Visa « {nomNiveau(actif.niveau)} » {actif.duree === "resident" ? "· carte de résident" : `· ${reste(actif.fin)}`}.</p>
            {bientot && !attente && <div className="vye-alerte" role="alert">Ton visa expire bientôt.<button className="vy-btn" onClick={prolonger}>Demander une prolongation</button></div>}
            {bientot && attente && <p>Prolongation demandée : l'artiste te répond depuis son Atelier.</p>}<button className="vy-btn pri big" onClick={() => setDedans(true)} data-testid="vy-entrer">Entrer dans l'Atelier</button></div>
            : attente ? <div className="vy-card"><p>Ta demande « {nomNiveau(attente.niveau)} » pour {nomDuree(attente.duree)} attend un tampon. L'artiste te répond depuis son Atelier.</p></div>
              : (
                <div className="vy-card">
                  <h3 className="vy-h">Ta demande</h3>
                  <div className="vy-niv">{NIVEAUX_VISA.map((n) => <button key={n.k} className={d.niveau === n.k ? "on" : ""} onClick={() => setD({ ...d, niveau: n.k })} data-testid={`vy-niv-${n.k}`}><b>{n.court}</b><small>{n.desc}</small></button>)}</div>
                  <label>Pour combien de temps<select value={d.duree} onChange={(e) => setD({ ...d, duree: e.target.value })}>{DUREES_VISA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
                  <label>Un mot pour l'artiste<textarea value={d.message} onChange={(e) => setD({ ...d, message: e.target.value })} maxLength={500} rows={3} placeholder="Qui tu es, pourquoi tu veux venir" /></label>
                  <button className="vy-btn pri" onClick={demander} data-testid="vy-demander">Déposer la demande</button>
                </div>)}
        </div>))}
    </main>
  );
}
