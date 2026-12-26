import { useState } from "react";
import { versEtape } from "@/lib/versAtelier";
import { confirmCheckout } from "@/components/CheckoutConfirm";
import { useSupporters } from "@/components/SupportersWall";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack, IoCreateOutline } from "react-icons/io5";
import { getMembershipPlan, startCheckout, listCreations, getSettings, posterUrl } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { Coupon, CarteMembre } from "@/components/CarteSoutien";
import { playPageTurn } from "@/lib/sound";
import MobileMenu from "@/components/MobileMenu";
import Vignette from "@/components/nexus/Vignette";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import "@/components/atelier/alexandrie.css";
import "@/pages/collection.css";
import "@/pages/soutien.css";

export default function SupportPage() {
  const nav = useNavigate();
  const { isAdmin, sfx } = useApp();
  const { user, openAuth } = useAuth();
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const [busy, setBusy] = useState(false);



  const subscribe = async (tierId) => {
    if (!user) { toast.info("Connecte-toi pour t'abonner."); openAuth(); return; }
    const t = (plan?.tiers || []).find((x) => x.id === tierId);
    const consents = await confirmCheckout({ kind: "membership", title: `Abonnement ${t?.name || "Station Nexus"}`, price: t?.price_eur ?? plan?.price_eur });
    if (!consents) return;
    setBusy(true);
    try { const r = await startCheckout({ kind: "membership", tier_id: tierId, consents }); window.location.href = r.checkout_url; }
    catch (e) { toast.error(e?.response?.data?.detail || "Impossible de démarrer l'abonnement"); setBusy(false); }
  };

  const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const { data: site } = useQuery({ queryKey: ["settings"], queryFn: getSettings, posterUrl });
  const { list: merci } = useSupporters();
  const [quand, setQuand] = useState("fois"); const [m, setM] = useState(5); const [libre, setLibre] = useState(null); const [mot, setMot] = useState(""); const [palier, setPalier] = useState(null); const [dechire, setDechire] = useState(false);
  const nom = site?.name || "cette Station"; const prochaine = all.find((c) => c.category === "avenir") || all[0];
  const faites = all.filter((c) => c.category !== "avenir"); const tiers = plan?.tiers || []; const parMois = quand === "mois" && plan?.enabled; const t = tiers.find((x) => x.id === palier) || tiers[0];
  const montant = parMois ? t?.price_eur : libre !== null ? Number(libre) || 0 : m;
  const donner = async () => {
    if (parMois) return subscribe(t.id);
    if (!(montant >= 1 && montant <= 500)) return toast.error("Choisis un montant entre 1 et 500 €");
    if (!user) { toast.info("Connecte-toi pour envoyer ton soutien."); return openAuth(); }
    const consents = await confirmCheckout({ kind: "soutien", title: "Un soutien, une seule fois", price: montant }); if (!consents) return undefined;
    setBusy(true); try { const r = await startCheckout({ kind: "soutien", montant, mot, consents }); setDechire(true); playPageTurn("livre"); await new Promise((f) => setTimeout(f, 1200)); window.location.href = r.checkout_url; } catch (e) { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : "Le paiement ne s'ouvre pas. Réessaie."); setBusy(false); }
    return undefined;
  };
  return (
    <main className="st" data-testid="support-page"><i className="st-halo" aria-hidden="true" />
      <header className="st-h"><button className="st-ic" data-testid="support-back" aria-label="Retour" onClick={() => { sfx("back"); nav(-1); }}><IoArrowBack size={20} /></button>
        {isAdmin && <button className="st-ic" style={{ width: "auto", padding: "0 16px", display: "flex", alignItems: "center", gap: 8 }} data-testid="support-edit" onClick={() => versEtape(nav, "comptes", "soutien")}><IoCreateOutline size={18} /> Régler</button>}<MobileMenu /></header>
      <div className="st-c">
        <div className="st-t"><h1>Fais vivre la suite.</h1><p className="st-p">{prochaine ? `${nom} prépare ${prochaine.title}.` : `Ton soutien va à ${nom}.`}</p></div>
        <div className="st-obj">{parMois ? <CarteMembre station={nom} kanji={prochaine?.kanji || "核"} palier={t?.name} prix={montant} nom={user?.name || "Ton nom"} />
          : <Coupon station={nom} kanji={prochaine?.kanji || "核"} montant={montant} nom={user?.name || "toi"} dechire={dechire}><textarea className="st-mot" rows={1} value={mot} maxLength={60} onChange={(e) => setMot(e.target.value)} placeholder="Écris ton mot ici" aria-label="Ton mot pour l'artiste" data-testid="sf-mot" /></Coupon>}</div>
        <div className="st-b">
          {plan?.enabled && <div className="st-quand"><button aria-pressed={!parMois} onClick={() => setQuand("fois")}>Une fois</button><button aria-pressed={parMois} onClick={() => setQuand("mois")}>Chaque mois</button></div>}
          <div className="st-m">{parMois ? tiers.map((x) => <button key={x.id} aria-pressed={t?.id === x.id} onClick={() => setPalier(x.id)}>{x.price_eur}€</button>) : <>{[3, 5, 10, 20].map((x) => <button key={x} aria-pressed={libre === null && m === x} onClick={() => { sfx("nav"); setM(x); setLibre(null); }} data-testid={`sf-${x}`}>{x}€</button>)}
            {libre === null ? <button className="autre" onClick={() => setLibre("")} data-testid="sf-autre">Autre</button> : <input autoFocus inputMode="numeric" value={libre} maxLength={3} onChange={(e) => setLibre(e.target.value.replace(/\D/g, ""))} aria-label="Un autre montant" data-testid="sf-libre" />}</>}</div>
          {parMois && t && <div className="st-av"><b>{t.name}</b>{(t.perks || []).map((x) => <span key={x}>{x}</span>)}</div>}
          <button className="st-go" disabled={busy} onClick={donner} data-testid="sf-go">{parMois ? `Soutenir chaque mois, ${montant} €` : `Donner ${montant || 0} €`}</button>
          <p className="st-n">{parMois ? "Tu arrêtes quand tu veux." : "Un seul paiement."} {parMois ? "Ta carte" : "Ton coupon"} rejoint ta collection.</p>
        </div>
      </div>
      {faites.length > 0 && <section className="cl-e st-fait"><h3>Déjà créé</h3><div className="cl-r">{faites.map((c) => <button key={c.id} onClick={() => window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: c.id } }))} title={c.title} aria-label={c.title}><Vignette b={{ id: c.id, title: c.title, sub: c.tagline || "", format: fmtOfCreation(c), emblem: c.kanji || "核", cote: "SN", roomLabel: "Station", house: "STATION NEXUS" }} cover={c.has_poster ? posterUrl(c.id, c.updated_at, 480) : null} /></button>)}</div><div className="cl-pl" /></section>}
      {merci.length > 0 && <section className="st-merci"><h2>Merci à</h2><p>{merci.map((p) => <span key={p.id}>{p.name}</span>)}</p></section>}
    </main>
  );
}
