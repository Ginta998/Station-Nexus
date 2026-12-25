// C.S.C : comptes, services, commandes (25 déc. 2026, Brichel : « simplifier et fusionner au maximum, pour qu'un dyslexique qui déteste la technologie puisse
// bien se repérer ») : tout l'argent de la Station au même endroit. De grandes portes, un mot d'état sur chacune, une seule chose par écran.
import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoArrowForward, IoOpenOutline, IoStorefrontOutline, IoTrashOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { dit } from "@/lib/salle";
import { urlIci } from "@/lib/station";
import { goStation } from "@/components/atelier/StationLink";
import { Attente } from "@/components/Reponse";
import ModuleFrame from "@/components/atelier/ModuleFrame";
import EtSi from "./EtSi";
import Commandes from "./Commandes";
import Chiffres from "./Chiffres";
import Depenses from "./Depenses";
import { fond, Porte, Inter } from "./gestesCommun";
const Offres = lazy(() => import("@/components/atelier/Offres"));

const eur = (n) => (Number(n) || 0).toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 });
const MOT = { reel: "C'est prêt", essai: "Mode essai", verif: "En vérification", manque: "Il manque quelque chose", aucun: "À faire" };
const useSoutien = () => useQuery({ queryKey: ["admin-soutien"], queryFn: () => api.get("/admin/soutien").then((r) => r.data), staleTime: 15000, retry: 1 });

const Panne = ({ refetch }) => <><p className="mc-p">La Station ne répond pas.</p><button className="gs-go mc-go" onClick={() => refetch()}>Réessayer</button></>;

function Soutien({ setEtape, etape, recule }) {
  const qc = useQueryClient(); const { data: s, isError, refetch } = useSoutien(); const [att, setAtt] = useState(false);
  const garder = async (x, mot, fini) => { if (att) return; setAtt(true); try { const r = (await api.put("/admin/soutien", x)).data; qc.setQueryData(["admin-soutien"], r); qc.invalidateQueries({ queryKey: ["membership-plan"] }); if (mot) toast.success(mot); fini?.(); } catch (e) { toast.error(dit(e, "Ce n'est pas enregistré. Réessaie.")); } finally { setAtt(false); } };
  if (!s) return <><h1>Soutien</h1>{isError ? <Panne refetch={refetch} /> : <p className="mc-p">Un instant…</p>}</>;
  if (etape === "soutien:texte") return <Texte s={s} att={att} garder={garder} fini={recule} />;
  if (etape.startsWith("soutien:f")) return <Formule key={etape} s={s} i={Number(etape.slice(9))} att={att} garder={garder} fini={recule} />;
  return <><h1>Soutien</h1>
    {["aucun", "manque", "verif"].includes(s.paiements) && <button className="gs-l mc-avant" onClick={() => setEtape("argent")}><span><b>D'abord, reçois l'argent</b><small>Personne ne peut te soutenir tant que ce n'est pas prêt.</small></span><IoArrowForward size={22} aria-hidden="true" /></button>}
    <Inter t="Une fois" s="La personne choisit un montant et le donne une seule fois." on={s.une_fois} att={att} onChange={(v) => garder({ une_fois: v })} id="mc-une" />
    <Inter t="Chaque mois" s="La personne paie une formule tous les mois." on={s.mois} att={att} onChange={(v) => garder({ mois: v })} id="mc-mois" />
    {s.mois && <section><h2>Tes formules</h2><div className="mc-f">{s.formules.map((f, i) => <button key={f.id || i} onClick={() => setEtape(`soutien:f${i}`)} data-testid={`mc-f-${i}`}><b>{f.name}</b><strong>{eur(f.price_eur)} par mois</strong><IoArrowForward size={20} aria-hidden="true" /></button>)}
      {s.formules.length < 6 && <button onClick={() => setEtape(`soutien:f${s.formules.length}`)} data-testid="mc-f-plus"><b><IoAdd size={22} aria-hidden="true" />Une autre formule</b></button>}</div></section>}
    <div className="mc-l">{s.mois && <button onClick={() => setEtape("soutien:texte")} data-testid="mc-texte">Changer le texte de la page</button>}<button onClick={() => goStation("/soutien")} data-testid="mc-voir"><IoOpenOutline size={19} aria-hidden="true" />Voir la page</button></div></>;
}
function Texte({ s, att, garder, fini }) {
  const [t, setT] = useState(s.titre); const [x, setX] = useState(s.texte);
  return <form className="mc-form" onSubmit={(e) => { e.preventDefault(); garder({ titre: t, texte: x }, "Le texte est changé", fini); }}><h1>Le texte de la page</h1><label>Le titre<input value={t} maxLength={80} onChange={(e) => setT(e.target.value)} /></label><label>Pourquoi te soutenir<textarea rows={7} maxLength={1500} value={x} onChange={(e) => setX(e.target.value)} /></label><button className="gs-go mc-go" disabled={att}>Garder</button></form>;
}
function Formule({ s, i, att, garder, fini }) {
  const f = s.formules[i]; const [n, setN] = useState(f?.name || ""); const [p, setP] = useState(f ? String(f.price_eur).replace(".", ",") : ""); const [a, setA] = useState((f?.perks || []).join("\n")); const [sur, setSur] = useState(false); const [err, setErr] = useState("");
  const L = (x) => s.formules.flatMap((y, j) => (j === i ? (x ? [x] : []) : [y])).concat(!f && x ? [x] : []);
  const ok = (e) => { e.preventDefault(); const prix = Number(p.replace(",", ".")); if (!n.trim()) { setErr("Donne un nom à ta formule."); return; } if (!(prix >= 1 && prix <= 500)) { setErr("Écris un prix entre 1 et 500 €."); return; } garder({ formules: L({ id: f?.id || "", name: n.trim(), price_eur: prix, perks: a.split("\n").map((x) => x.trim()).filter(Boolean) }) }, "Ta formule est gardée", fini); };
  return <form className="mc-form" onSubmit={ok} noValidate><h1>{f ? f.name : "Une autre formule"}</h1><label>Son nom<input value={n} maxLength={40} onChange={(e) => { setN(e.target.value); setErr(""); }} data-testid="mc-nom" /></label><label>Le prix, par mois, en euros<input inputMode="decimal" value={p} maxLength={6} onChange={(e) => { setP(e.target.value.replace(/[^\d,.]/g, "")); setErr(""); }} data-testid="mc-prix" /></label>
    <label>Ce que la personne reçoit <small>une chose par ligne</small><textarea rows={5} maxLength={900} value={a} onChange={(e) => setA(e.target.value)} /></label>{err && <p className="mc-err" role="alert">{err}</p>}<button className="gs-go mc-go" disabled={att} data-testid="mc-garder">Garder</button>
    {f && s.formules.length > 1 && <div className="mc-l"><button type="button" onClick={() => (sur ? garder({ formules: L(null) }, "La formule est retirée", fini) : setSur(true))} data-testid="mc-retirer"><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour la retirer" : "Retirer cette formule"}</button></div>}</form>;
}

function Argent() {
  const { data: s, isError, refetch } = useSoutien(); const [att, setAtt] = useState(false);
  const ouvrir = async () => { setAtt(true); try { const x = await api.post("/paiements/compte", { retour: urlIci("/atelier") }); window.location.assign(x.data.url); } catch (e) { toast.error(dit(e, "Stripe ne répond pas. Réessaie.")); setAtt(false); } };
  if (!s) return <><h1>Recevoir l'argent</h1>{isError ? <Panne refetch={refetch} /> : <p className="mc-p">Un instant…</p>}</>;
  const e = s.paiements; const T = { reel: ["C'est prêt", "L'argent de tes ventes et de tes soutiens arrive sur ton compte Stripe, puis sur ta banque."],
    essai: ["Mode essai", "Aucun vrai argent n'arrive. Il manque ta clé Stripe : elle se met dans Emergent, sous le nom STRIPE_SECRET_KEY. Ne l'envoie à personne."],
    verif: ["Stripe vérifie", "Tu n'as rien à faire. Ça prend souvent quelques minutes, parfois un jour."], manque: ["Il manque quelque chose", "Stripe attend encore des informations, comme ton identité ou ton IBAN."], aucun: ["Ouvre ton compte", "Stripe reçoit l'argent pour toi et l'envoie sur ta banque. Prépare ta pièce d'identité et ton IBAN."] }[e] || ["", ""];
  return <><h1>{T[0]}</h1><p className="mc-p">{T[1]}</p>
    {["aucun", "manque"].includes(e) && <button className="gs-go mc-go" disabled={att} onClick={ouvrir} data-testid="paiements-ouvrir">{att ? "Un instant…" : e === "manque" ? "Terminer" : "Commencer"}</button>}{e === "verif" && <button className="gs-go mc-go" onClick={() => refetch()}>Regarder à nouveau</button>}
    {e === "reel" && <div className="mc-l"><a href="https://dashboard.stripe.com" target="_blank" rel="noopener noreferrer"><IoOpenOutline size={19} aria-hidden="true" />Ouvrir Stripe</a></div>}
    <p className="mc-p petit">{s.commission_vente > 0 && `Sur chaque vente, Station Nexus garde ${s.commission_vente} %. `}Tu déclares toi-même ce que tu gagnes.</p></>;
}

export default function MesComptes({ at, apps, ouvrirApp, etape, setEtape, recule }) {
  const { data: s, isError } = useSoutien();
  useEffect(() => { document.querySelector(".nxo-geste")?.scrollTo?.(0, 0); }, [etape]);
  const e = etape || "";
  if (e.startsWith("soutien")) return <Soutien etape={e} setEtape={setEtape} recule={recule} />;
  if (e === "argent") return <Argent />;
  if (e === "chiffres") return <Chiffres at={at} s={s} setEtape={setEtape} mot={s ? MOT[s.paiements] : ""} />;
  if (e.startsWith("depenses")) return <Depenses at={at} etape={e} setEtape={setEtape} recule={recule} />;
  if (e.startsWith("commandes")) return <Commandes etape={e} setEtape={setEtape} recule={recule} />;
  if (e.startsWith("services")) return <Suspense fallback={<Attente />}><Offres etape={e} setEtape={setEtape} recule={recule} /></Suspense>;
  if (e === "simuler") return <EtSi s={s} setEtape={setEtape} />;
  if (e === "calcul") return <ModuleFrame page="simulateur" />;
  const q = isError ? "Ne répond pas" : "…"; const n = s?.demandes || 0, k = s?.commandes || 0; const pret = s && !["aucun", "manque", "verif"].includes(s.paiements);
  const V = [["commandes", "Commandes", s ? (n ? `${n} nouvelle${n > 1 ? "s" : ""}` : k ? `${k} en cours` : "Aucune en cours") : q, "nostalgie-078"], ["services", "Mes services", s ? (s.travail ? "Ouvert" : "Fermé") : q, "vienne-005"], ["soutien", "Soutien", s ? (!pret ? "Pas encore prêt" : s.une_fois || s.mois ? "Ouvert" : "Fermé") : q, "nostalgie-012"], ["chiffres", "Mes chiffres", s ? (pret ? "Ce qui te revient" : "Reçois ton argent") : q, "nostalgie-030"]];
  // les artefacts qui servent à gérer prennent leur place ici, comme ceux qui créent la prennent dans Créer
  const A = [["stand", "Stand", "Ta caisse de salon", "licinio-35"], ["comptes", "Échéances et Urssaf", "Ce qu'il faut déclarer, et quand", "estampe-018"], ["candidatures", "Candidatures", "Résidences, prix, festivals", "nocturne-018"]].filter(([x]) => apps.includes(x));
  return <><h1>Comptes, services, commandes</h1>
    <div className="gs-portes mc-portes" style={{ "--n": 4 }}>{V.map(([x, t, m, im], i) => <Porte key={x} i={i} im={fond(im)} t={t} s={m} onClick={() => setEtape(x)} id={`mc-${x}`} />)}</div>
    {A.length > 0 && <section><h2>Tes artefacts</h2><div className="gs-portes mc-art" style={{ "--n": 3 }}>{A.map(([x, t, m, im], i) => <Porte key={x} i={i} im={fond(im)} t={t} s={m} onClick={() => ouvrirApp(x)} id={`geste-c-${x}`} />)}</div></section>}
    <button className="gs-l" onClick={() => ouvrirApp("@shop")} data-testid="mc-shop"><IoStorefrontOutline size={22} /><span><b>Ajouter un artefact</b><small>Il prend sa place sur cette page</small></span></button></>;
}
