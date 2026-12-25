import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack } from "react-icons/io5";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { warmPack } from "@/lib/sound";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { HoloDefs, PassObj, CarteEmb, Ines, Ic } from "@/components/voyage/terminal/Objets";
import { mem } from "@/components/equipe/memoire";
import { lienDe } from "@/lib/lien";
import { Departs, Guichet } from "@/components/voyage/terminal/Departs";
import Passeport, { Personnaliser } from "@/components/voyage/terminal/Passeport";
import Visite from "@/components/voyage/terminal/Visite";
import Arrivees from "@/components/voyage/terminal/Arrivees";
import Embarquement from "@/components/voyage/terminal/Embarquement";
import { habillerDemos, StationDemo } from "@/components/voyage/terminal/Demo";
import { useGalerie } from "@/components/atelier/nexusos/galerie";
import { actif, resteMs, mot, porteDe, fondAffiche } from "@/components/voyage/terminal/base";
import "@/components/atelier/codex.css";
import "@/components/voyage/terminal/terminal.css";
import "@/components/voyage/terminal/inviter.css";

/* Le terminal du Voyage : l'outil des créateurs, dans le menu de leur Station (le public ne le voit pas).
   Au lancement, c'est le seul chemin d'une Station à l'autre : aller voir la Station d'un ami, en découvrir d'autres.
   Un compte = un passeport, valable dans toutes les Stations. « Voyager, ou recevoir ? » Les départs, le guichet de chaque
   Station (demander un visa), l'embarquement, la visite selon le visa ; les arrivées ; le passeport, un Codex à sceaux.
   Inès tient le terminal : c'est l'hôtesse du spatioport, en uniforme (Rei, elle, est à l'atelier). */

const TITRES = { accueil: ["Le ", "terminal"], voyager: ["Les ", "départs"], fiche: ["Le ", "guichet"], visite: ["En ", "visite"], arrivees: ["Les ", "arrivées"], passeport: ["Mon ", "passeport"] };
const PANNEAU = { accueil: "accueil", voyager: "voyager", fiche: "voyager", visite: "voyager", arrivees: "arrivees", passeport: "passeport" };
const VUS = "sx_voyage_sceaux";

export default function Voyage() {
  const nav = useNavigate(); const { isAdmin, sfx } = useApp(); const { user, openAuth } = useAuth();
  const pq = useQuery({ queryKey: ["vt-passeport", user?.id], queryFn: () => api.get("/voyage/passeport").then((r) => r.data), enabled: !!user });
  const dq = useQuery({ queryKey: ["vt-dest", user?.id], queryFn: () => api.get("/voyage/destinations").then((r) => r.data), enabled: !!user });
  const aq = useQuery({ queryKey: ["vt-admin"], queryFn: () => api.get("/admin/voyage").then((r) => r.data), enabled: !!user && isAdmin });
  const [pp, setPp] = useState(null);
  // les visas de démo (Stations de démonstration) restent dans ce navigateur et s'ajoutent au passeport
  useEffect(() => { if (!pq.data) return; let D = {}; try { D = JSON.parse(localStorage.getItem("sx_voyage_demo") || "{}"); } catch (_) { /* rien */ } setPp({ ...pq.data, visas: { ...(pq.data.visas || {}), ...D } }); }, [pq.data]);
  const [vue, setVue] = useState(() => { try { const v = sessionStorage.getItem("nx-voyage-vue"); sessionStorage.removeItem("nx-voyage-vue"); return v || "accueil"; } catch (_) { return "accueil"; } }); const [sel, setSel] = useState(null); const [emb, setEmb] = useState(null);
  const [visite, setVisite] = useState(null); const [perso, setPerso] = useState(false); const [plusNiv, setPlusNiv] = useState(null);
  const [neufPass, setNeufPass] = useState(false);
  const [ines, setInes] = useState({ t: "", e: "sourire" }); const dire = (t, e = "sourire") => setInes({ t, e });
  // 19 déc. : les Stations de démonstration s'ajoutent aux vraies, pour essayer le voyage en entier
  const G = useGalerie();
  const dest = useMemo(() => { const L = dq.data || []; return [...L, ...habillerDemos(G).filter((d) => !L.some((x) => x.slug === d.slug))]; }, [dq.data, G]);
  const [demo, setDemo] = useState(null); const [retour, setRetour] = useState(false);
  const ici = dest.find((s) => s.ici);
  const att = (aq.data?.visas || []).filter((v) => v.statut === "demande").length;
  const nSceaux = pp?.sceaux?.length || 0;
  const vus = (() => { try { return +localStorage.getItem(VUS) || 0; } catch (_) { return 0; } })();
  const neufs = pp && nSceaux > vus;
  useEffect(() => { warmPack("s-crepuscule"); }, []);
  // partir pour de vrai : la Station visitée s'ouvre à son adresse (stationexus.store/ada). Même site, donc on y reste connecté.
  const partir = (s) => {
    if (s.ici) return nav("/");
    if (s.demo) { setDemo(s); return; }
    if (s.adresse) { window.location.assign(s.adresse); return; }
    toast(`Dans la plateforme en ligne, la Station de ${s.artiste || s.nom} s'ouvre ici, à son adresse.`); aller("fiche", { s });
  };
  const recharger = async () => { await Promise.all([pq.refetch(), dq.refetch()]); };
  const aller = (v, o = {}) => {
    setVue(v); setPlusNiv(o.plus || null); if (o.s) setSel(o.s); window.scrollTo({ top: 0, behavior: "smooth" });
    if (v === "passeport") { setNeufPass(!!neufs); try { localStorage.setItem(VUS, String(nSceaux)); } catch (_) { /* rien */ } }
  };
  // ce que dit Inès en arrivant sur chaque vue (elle reconnaît les habitués : la mémoire de l'Équipe)
  useEffect(() => {
    if (!pp) return;
    const L = lienDe(mem(), "ines").n || 0;
    const exp = dest.find((s) => { const v = pp.visas?.[s.slug]; return actif(v) && resteMs(v) < 1728e5; });
    const salut = L >= 3 ? "*Elle sourit tout de suite.* ⟨Toi¦Vous⟩, encore ! " : L >= 1 ? "*Elle tapote le registre.* Je ⟨te¦vous⟩ reconnais. " : "*Elle ouvre le registre des voyageurs.* Bienvenue au terminal. ";
    if (vue === "accueil") dire(salut + (neufs ? "Un nouveau sceau ⟨t'¦vous ⟩attend dans ⟨ton¦votre⟩ passeport." : exp ? `⟨Ton¦Votre⟩ visa pour ${exp.nom} expire dans ${mot(resteMs(pp.visas[exp.slug]))}. ⟨Tu veux¦Vous souhaitez⟩ voyager, ou recevoir quelqu'un ?` : att ? `${att} artiste${att > 1 ? "s" : ""} attend${att > 1 ? "ent" : ""} à ⟨ton¦votre⟩ guichet.` : "⟨Tu veux¦Vous souhaitez⟩ voyager, ou recevoir quelqu'un ?"), neufs ? "heureuse" : L >= 3 ? "heureuse" : "sourire");
    if (vue === "voyager") dire("Les départs du jour. ⟨Choisis¦Choisissez⟩ une Station : je ⟨t'¦vous ⟩ouvre son guichet.");
    if (vue === "fiche" && sel) { const v = pp.visas?.[sel.slug]; dire(sel.chez_toi ? "*Elle hausse un sourcil.* C'est chez ⟨toi¦vous⟩, ici." : actif(v) ? (resteMs(v) < 1728e5 ? `⟨Ton¦Votre⟩ visa expire bientôt. Je peux demander à ${sel.artiste} de le prolonger.` : `⟨Ta¦Votre⟩ carte d'embarquement pour ${sel.nom}. Porte ${porteDe(sel.slug)}, bon voyage.`) : v?.statut === "demande" ? `⟨Ta¦Votre⟩ demande attend le sceau de ${sel.artiste}. Je ⟨te¦vous⟩ préviens dès qu'il arrive.` : `*Elle ouvre la brochure.* La Station publique de ${(sel.artiste || sel.nom).split(" ")[0]} ⟨t'¦vous ⟩est ouverte, sans visa : ⟨embarque¦embarquez⟩ quand ⟨tu veux¦vous voulez⟩. Pour aller plus loin, son Atelier ou ses coulisses, il faut un visa, qu'elle valide elle-même.`, actif(v) ? "heureuse" : "neutre"); }
    if (vue === "visite" && visite) dire(visite.arrive ? `*Elle ⟨te¦vous⟩ rend ⟨ton¦votre⟩ passeport.* Bienvenue chez ${(visite.s.artiste || visite.s.nom).split(" ")[0]}. Voici ⟨ton¦votre⟩ visa.` : `⟨Tu visites¦Vous visitez⟩ ${visite.s.nom}.`, "heureuse");
    if (vue === "arrivees") dire(att ? `${att} artiste${att > 1 ? "s" : ""} attend${att > 1 ? "ent" : ""} ⟨ta¦votre⟩ réponse. « Valider » ouvre son visa : ⟨tu le relis, tu ajustes, tu valides¦vous le relisez, vous ajustez, vous validez⟩.` : "Les arrivées : qui demande à venir, qui est chez ⟨toi¦vous⟩.", att ? "surprise" : "sourire");
    if (vue === "passeport") dire(`${nSceaux} sceau${nSceaux > 1 ? "x" : ""}. ⟨Tu peux¦Vous pouvez⟩ y mettre ⟨ta¦votre⟩ photo et une couverture.`, "heureuse");
  }, [vue, sel?.slug, visite, !!pp]); // eslint-disable-line react-hooks/exhaustive-deps

  const haut = (
    <header className="vt-haut"><button type="button" className="btn ghost sm" onClick={() => nav("/")} aria-label="Revenir à la Station"><IoArrowBack /> Station</button></header>
  );
  if (!user) return (
    <main className="vtm" data-testid="voyage-terminal">{haut}
      <div className="top"><div className="titre"><p className="k">Voyage · Terminal du Nexus</p><h1>Le <em>terminal</em></h1></div></div>
      <Ines texte="*Elle tend la main vers ⟨ton¦votre⟩ passeport.* Le terminal est réservé aux créateurs. ⟨Connecte-toi¦Connectez-vous⟩ à ⟨ton¦votre⟩ compte." expr="neutre" />
      <div className="row" style={{ marginTop: 16 }}><button type="button" className="btn" onClick={() => openAuth("login")}>Me connecter</button></div>
    </main>
  );
  if (!isAdmin) return (
    <main className="vtm" data-testid="voyage-terminal">{haut}
      <div className="top"><div className="titre"><p className="k">Voyage · Terminal du Nexus</p><h1>Le <em>terminal</em></h1></div></div>
      <Ines texte="*Elle referme doucement le registre.* Le terminal est réservé aux créateurs, depuis leur propre Station. Ici, ⟨tu es¦vous êtes⟩ en visite." expr="neutre" />
      <div className="row" style={{ marginTop: 16 }}><button type="button" className="btn" onClick={() => nav("/")}>Revenir à la Station</button></div>
    </main>
  );
  const P = [["accueil", "Terminal", <Ic k="maison" key="m" />], ["voyager", "Départs", <Ic k="avion" key="a" />], ["arrivees", "Arrivées", <Ic k="arrivee" key="r" />], ["passeport", "Passeport", <PassObj pp={pp} mini key="p" />]];
  const [t1, t2] = TITRES[vue];
  let corps = null; const rapide = pp ? dest.filter((s) => !s.demo && !s.chez_toi && actif(pp.visas?.[s.slug])) : [];
  if (!pp) corps = <p className="muted">Ouverture du terminal…</p>;
  else if (vue === "accueil") corps = (
    <>{rapide.length > 0 && <section><h2 className="vh">Retourner chez</h2><div className="vt-rapide">{rapide.map((s) => <button type="button" key={s.slug} style={{ backgroundImage: fondAffiche(s) }} onClick={() => { setVisite({ s, v: pp.visas[s.slug], arrive: false }); aller("visite"); }} data-testid={`vt-rapide-${s.slug}`}><span><b>{s.artiste || s.nom}</b><small>{s.nom}</small></span></button>)}</div></section>}<div className="portes">
      <button type="button" className="porte" onClick={() => aller("voyager")} data-testid="vt-voyager"><span className="obj"><PassObj pp={pp} /></span><span><b>Je veux voyager</b><small>Visiter la Station d'un autre artiste : demander un visa, se faire valider, embarquer.</small></span></button>
      {(
        <button type="button" className="porte" onClick={() => aller("arrivees")}><span className="obj"><span style={{ width: "min(100%,340px)" }}><CarteEmb s={{ nom: ici?.nom || "Ta Station", artiste: "Toi", couleurs: ici?.couleurs, embleme: ici?.embleme }} visa={{ niveau: "regard", duree: "30j" }} numero={pp.numero} porte="A01" titre="Invitation" mini /></span></span><span><b>Je reçois quelqu'un</b><small>Ouvrir ta Station à un artiste, valider les demandes, choisir ce que personne ne voit.{att > 0 && <> <span className="tag">{att} en attente</span></>}</small></span></button>
      )}
    </div></>
  );
  else if (vue === "voyager") corps = <Departs dest={dest} pp={pp} onChoisir={(s) => aller("fiche", { s })} />;
  else if (vue === "fiche" && sel) {
    const s = dest.find((x) => x.slug === sel.slug) || sel;
    corps = <><button type="button" className="btn ghost sm retour" onClick={() => aller("voyager")}>← Les départs</button>
      <Guichet key={s.slug + (plusNiv || "")} s={s} pp={pp} setPp={setPp} recharger={recharger} plusNiveau={plusNiv} onEmbarquer={(st, v, complet) => setEmb({ s: st, v, complet })} /></>;
  } else if (vue === "visite" && visite) corps = <Visite s={visite.s} visa={visite.v} pp={pp} arrive={visite.arrive} dire={dire} onRetour={() => aller("voyager")} onPlus={(n) => aller("fiche", { s: visite.s, plus: n })} onPartir={() => partir(visite.s)} />;
  else if (vue === "arrivees" && isAdmin) corps = <Arrivees ici={ici} dest={dest} dire={dire} />;
  else if (vue === "passeport") corps = <Passeport pp={pp} noms={Object.fromEntries(dest.map((s) => [s.slug, s.nom]))} neuf={neufPass} onPerso={() => setPerso(true)} />;

  const toucher = (e) => { const b = e.target.closest("button,label.ci-imp"); if (!b || b.disabled || b.matches(".pa,.vd button,.zone,.matieres button")) return; try { sfx(b.matches(".pn,.dl,.affiche,.og") ? "nav" : b.matches(".ghost,.retour,.lien-btn") ? "back" : "select"); } catch (_) { /* rien */ } };
  return (
    <main className="vtm" data-testid="voyage-terminal" onClickCapture={toucher}>
      <HoloDefs />{haut}
      <div className="top"><div className="titre"><p className="k">Voyage · Terminal du Nexus</p><h1>{t1}<em>{t2}</em></h1></div></div>
      <nav className={`panneaux${P.length === 3 ? " trois" : ""}`} aria-label="Se repérer dans le terminal">
        {P.map(([k, t, i]) => <button type="button" key={k} className={`pn${PANNEAU[vue] === k ? " on" : ""}`} aria-current={PANNEAU[vue] === k ? "page" : undefined} onClick={() => aller(k)}>{i}<span>{t}</span>
          {k === "arrivees" && att > 0 && <b className="pastille">{att}</b>}{k === "passeport" && neufs && <b className="pastille">{nSceaux - vus}</b>}</button>)}
      </nav>
      <Ines texte={ines.t} expr={ines.e} />
      <div className="vue" key={vue + (sel?.slug || "")}>{corps}</div>
      {perso && pp && <Personnaliser pp={pp} onMaj={(patch) => setPp((x) => ({ ...x, ...patch }))} onFermer={() => setPerso(false)} />}
      {demo && !retour && <StationDemo s={demo} onRentrer={() => setRetour(true)} />}
      {retour && <Embarquement s={{ slug: ici?.slug || "ici", nom: ici?.nom || "Ta Station", artiste: "Retour chez toi", couleurs: ici?.couleurs, arrivee: ici?.arrivee || "futuriste" }} visa={null} pp={pp} porte="A01" etape0={3} onFin={() => { setRetour(false); setDemo(null); nav("/"); }} />}
      {emb && <Embarquement s={emb.s} visa={emb.v} pp={pp} porte={porteDe(emb.s.slug)} complet={emb.complet} onFin={() => { const e = emb; setEmb(null); if (!e.v || e.s.demo) return partir(e.s); setVisite({ s: e.s, v: e.v, arrive: true }); aller("visite"); }} />}
    </main>
  );
}
