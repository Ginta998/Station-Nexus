// Écrire à quelqu'un pour la première fois : un membre de la Station, ou n'importe qui, avec son prénom (25 déc.).
// Le seul endroit où une discussion commence. Venir dans l'Atelier, c'est autre chose : Voyage, Inviter.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack } from "react-icons/io5";
import { api, listProfiles } from "@/lib/api";
import { dit } from "@/lib/salle";
import { useAuth } from "@/context/AuthContext";
import { cp, ouvrirDiscussion, relire } from "./etat";
import { useRetour } from "./retour";
import { Tete } from "./Discussion";

const plat = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// ouvrir la discussion avec un membre (celle qui existe déjà, si elle existe)
export async function ecrireAuMembre(p) { const d = (await api.post(`/admin/membres/${p.id}/ecrire`)).data; await relire().catch(() => {}); return d.fil; }

export default function Nouveau({ d }) {
  const { user } = useAuth(); const [nom, setNom] = useState(""); const [err, setErr] = useState(""); const [att, setAtt] = useState(""); const c = useRef(null);
  const { data: M = [] } = useQuery({ queryKey: ["profiles"], queryFn: listProfiles, staleTime: 60000 });
  const membres = M.filter((p) => p.account_id && p.account_id !== user?.id && (!nom.trim() || plat(p.name).includes(plat(nom.trim()))));
  const fermer = () => cp.maj({ nouveau: null }); useRetour(true, fermer);
  useEffect(() => { if (window.matchMedia("(hover:hover)").matches) c.current?.focus(); }, []);
  const aller = async (k, f) => { if (att) return; setAtt(k); setErr(""); try { const fil = await f(); fermer(); if (d.apres) d.apres(fil); else ouvrirDiscussion({ v: "moi", fil }); } catch (e) { setErr(dit(e, "La discussion ne s'ouvre pas. Réessaie.")); setAtt(""); } };
  const neuf = (e) => { e.preventDefault(); const n = nom.trim(); if (!n) { setErr("Écris son prénom."); return; } aller("neuf", async () => { const x = (await api.post("/admin/contacts", { prenom: n })).data; await relire().catch(() => {}); return x.fil; }); };
  return createPortal(<section className="cp li" role="dialog" aria-modal="true" aria-label="Écrire à quelqu'un" data-prive data-testid="nouveau"><header><button type="button" className="cp-ic" onClick={fermer} aria-label="Retour" data-testid="nv-retour"><IoArrowBack size={24} /></button><span /></header>
    <div className="li-c nv"><h1>À qui veux-tu écrire ?</h1>
      <form onSubmit={neuf}><label><span>Son prénom</span><input ref={c} value={nom} maxLength={60} autoComplete="off" onChange={(e) => { setNom(e.target.value); setErr(""); }} data-testid="nv-prenom" /></label><button className="cp-go" disabled={!!att} data-testid="nv-suite">{att === "neuf" ? "Un instant…" : "Continuer"}</button><p className="li-de">Tu lui enverras un lien. Pas besoin de compte.</p></form>
      {err && <p className="cp-vide" role="alert">{err}</p>}
      {membres.length > 0 && <><h2>Tes membres</h2><div className="li-gens">{membres.slice(0, 30).map((p) => <button type="button" key={p.id} disabled={!!att} onClick={() => aller(p.id, () => ecrireAuMembre(p))} data-testid={`nv-m-${p.id}`}><Tete nom={p.name} photo={p.avatar} t={52} /><b>{p.name}</b></button>)}</div></>}</div></section>, document.body);
}
