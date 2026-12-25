// Deux widgets pour ne pas être seul dans son Atelier : la discussion (on répond d'ici) et la porte de ses proches.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { mesNotifs, notifsLues } from "@/lib/api";
import { IoAdd, IoChatbubbleOutline } from "react-icons/io5";
import { cp, ouvrirDiscussion, useCp } from "@/components/compagnie/etat";
import { Fil, Tete } from "@/components/compagnie/Discussion";
import { PorteDe, useProches } from "@/components/voyage/proches";

export const exemples = { fils: [["Lina", "Ta planche 12 est folle", 2, true], ["Ada", "On se voit samedi ?", 0, true], ["Théo", "J'ai mis la basse", 0, false]] };
function useFils() {
  const { lieux, data } = useCp();
  return useMemo(() => lieux.flatMap((l) => (data?.[l.v.id]?.fils || []).filter((f) => f.fil !== "tous" || f.dernier).map((f) => ({ l, f, nom: f.fil === "tous" ? (l.moi ? "Tous ensemble" : `Tous, chez ${l.nom}`) : f.hote ? l.nom : f.nom }))).sort((a, b) => String(b.f.dernier?.cree || "").localeCompare(String(a.f.dernier?.cree || "")) || !!b.f.la - !!a.f.la), [lieux, data]);
}
export function DiscussionW({ s, w }) {
  const L = useFils(); const [choix, setChoix] = useState(null); const ex = !!w?.ex;
  const R = ex ? exemples.fils.map(([nom, t, n, la], i) => ({ id: i, nom, t, n, la })) : L.map((x) => ({ id: x.l.v.id + x.f.fil, nom: x.nom, la: x.f.la, n: x.f.neufs, t: x.f.dernier ? (x.f.dernier.moi ? "Toi : " : "") + x.f.dernier.texte : "Écris le premier mot", x }));
  const ouvrir = (r) => !ex && ouvrirDiscussion({ fil: r.x.f.fil, v: r.x.l.v.id });
  if (!R.length) return <div className="wi wcp vide" data-stop><IoChatbubbleOutline size={30} /><button type="button" onClick={() => cp.maj({ inviter: true })}>Inviter quelqu'un</button></div>;
  if (s === "s") { const r = R.find((x) => x.n) || R[0]; return <button type="button" className="wi wcp un" data-stop onClick={() => ouvrir(r)}><Tete nom={r.nom} la={r.la} t={46} />{r.n > 0 && <i className="cp-n">{r.n}</i>}<b>{r.nom}</b><small>{r.t}</small></button>; }
  const cur = !ex && s === "l" && (R.find((r) => r.id === choix) || R[0]);
  if (cur) return <div className="wi wcp fil cp" data-stop><nav>{R.slice(0, 5).map((r) => <button type="button" key={r.id} className={r.id === cur.id ? "on" : ""} onClick={() => setChoix(r.id)} aria-label={r.nom} title={r.nom}><Tete nom={r.nom} la={r.la} t={38} />{r.n > 0 && <i className="cp-n">{r.n}</i>}</button>)}<b>{cur.nom}</b></nav><Fil key={cur.id} v={cur.x.l.v} fil={cur.x.f.fil} nom={cur.nom} simple /></div>;
  return <div className="wi wcp liste" data-stop>{R.slice(0, s === "l" ? 5 : 3).map((r) => <button type="button" key={r.id} onClick={() => ouvrir(r)}><Tete nom={r.nom} la={r.la} t={40} /><span><b>{r.nom}</b><small>{r.t}</small></span>{r.n > 0 && <i className="cp-n">{r.n}</i>}</button>)}</div>;
}
export function ChezW({ s, w }) {
  const { proches } = useProches(); const ex = !!w?.ex; const L = ex ? [{ s: { slug: "ada", nom: "Station Okonkwo", artiste: "Ada", embleme: "A" }, la: true }, { s: { slug: "theo", nom: "Studio Marchal", artiste: "Théo", embleme: "T" } }] : proches;
  if (!L.length) return <div className="wi wcp vide" data-stop><IoAdd size={32} /><button type="button" onClick={() => cp.maj({ inviter: true })}>Inviter quelqu'un</button></div>;
  return <div className={"wi wchez n" + Math.min(L.length, s === "s" ? 1 : s === "m" ? 2 : 4)} data-stop>{L.slice(0, s === "s" ? 1 : s === "m" ? 2 : 4).map((x) => <PorteDe key={x.s.slug} x={x} {...(ex ? { onClick: () => {} } : {})} />)}</div>;
}

// Autour de toi (25 déc. 2026) : qui a écrit, commenté, commandé, soutenu. Les gens avant les outils.
const HUMAIN = new Set(["comment", "demande", "soutien", "abonnement", "achat", "newsletter", "credit", "voyage"]);
const depuis = (d) => { const m = Math.max(0, (Date.now() - new Date(d)) / 6e4); return m < 2 ? "À l'instant" : m < 60 ? `Il y a ${Math.floor(m)} min` : m < 1440 ? `Il y a ${Math.floor(m / 60)} h` : m < 2880 ? "Hier" : new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
export function GensW({ s, w }) {
  const ex = !!w?.ex; const nav = useNavigate(); const qc = useQueryClient(); const F = useFils();
  const { data } = useQuery({ queryKey: ["notifs"], queryFn: mesNotifs, enabled: !ex, staleTime: 30000, refetchInterval: 90000, retry: 1 });
  const N = (data?.items || []).filter((n) => HUMAIN.has(n.kind)).map((n) => ({ id: n.id, t: n.title, d: n.body, at: n.at, neuf: !n.lu, f: () => { notifsLues(n.id).then(() => qc.invalidateQueries({ queryKey: ["notifs"] })).catch(() => {}); const u = new URL(n.url || "/", window.location.origin); const e = u.searchParams.get("etape"), di = u.searchParams.get("discussion"); if (e) { const [g, etape] = e.split("/"); window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g, etape } })); } else if (di) ouvrirDiscussion({ v: "moi", fil: di, plein: true }); else nav(n.url || "/"); } }));
  const M = F.filter((x) => x.f.neufs > 0).map((x) => ({ id: x.l.v.id + x.f.fil, t: `${x.nom} t'écrit`, d: x.f.dernier?.texte || "", at: x.f.dernier?.cree || new Date().toISOString(), neuf: true, f: () => ouvrirDiscussion({ fil: x.f.fil, v: x.l.v.id }) }));
  const L = ex ? [["Lina a commenté « Marée haute »", "La planche 12 est folle.", 1], ["Nora t'écrit", "Tu serais libre en mars ?", 1], ["Théo te soutient", "Merci pour ton histoire.", 0]].map(([t, d, neuf], i) => ({ id: i, t, d, neuf, at: Date.now() - i * 5e6 - 6e5 })) : [...M, ...N.filter((n) => !M.some((m) => m.t === n.t))].sort((a, b) => b.neuf - a.neuf || new Date(b.at) - new Date(a.at));
  if (!L.length) return <div className="wi wcp vide" data-stop><p>Personne n'est encore passé.</p><button type="button" onClick={() => cp.maj({ inviter: true })} data-testid="gens-inviter">Inviter quelqu'un</button></div>;
  return <div className="wi wcp liste gens" data-stop>{L.slice(0, s === "l" ? 4 : s === "m" ? 2 : 1).map((x) => <button type="button" key={x.id} onClick={x.f} data-testid="gens-ligne"><span><b>{x.t}</b><small>{x.d}</small><small>{depuis(x.at)}</small></span>{x.neuf ? <i className="gn-n" aria-label="Nouveau" /> : null}</button>)}</div>;
}
