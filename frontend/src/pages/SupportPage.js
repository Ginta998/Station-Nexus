// Soutenir : une fois, un coupon qu'on écrit et qui se déchire ; chaque mois, la carte d'un palier. Un choix, un montant, un bouton.
import Attente from "@/components/Attente";
import { useState } from "react";
import { versEtape } from "@/lib/versAtelier";
import { confirmCheckout } from "@/components/CheckoutConfirm";
import { useSupporters, supMenu } from "@/components/SupportersWall";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack, IoCheckmark, IoCreateOutline } from "react-icons/io5";
import { getMembershipPlan, startCheckout, listCreations, getSettings, getLibrary, posterUrl } from "@/lib/api";
import { avantages, derniere, imageDe, prixDit } from "@/lib/soutien";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { Coupon, CarteMembre } from "@/components/CarteSoutien";
import { playPageTurn } from "@/lib/sound";
import { pressMenu } from "@/components/atelier/ContextMenu";
import MobileMenu from "@/components/MobileMenu";
import Vignette from "@/components/nexus/Vignette";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import "@/components/atelier/alexandrie.css";
import "@/pages/collection.css";
import "@/pages/soutien.css";

const TITRE_ORIGINE = /^L'abonnement Nexus/;
export default function SupportPage() {
  const nav = useNavigate(); const { isAdmin, sfx } = useApp(); const { user, openAuth } = useAuth();
  const { data: plan, isLoading: pl } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const { data: all = [], isLoading: cl } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const { data: site } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { data: lib } = useQuery({ queryKey: ["library"], queryFn: getLibrary, enabled: !!user });
  const { list: merci } = useSupporters();
  const [quand, setQuand] = useState(null); const [m, setM] = useState(5); const [libre, setLibre] = useState(null); const [mot, setMot] = useState(""); const [palier, setPalier] = useState(null); const [dechire, setDechire] = useState(false); const [busy, setBusy] = useState(false);
  const nom = site?.name || "cette Station"; const prochaine = all.find((c) => c.category === "avenir"); const faites = all.filter((c) => c.category !== "avenir"); const affiche = derniere(all);
  const fois = !!(plan?.soutien?.voulu && plan.soutien.encaisse), mois = !!(plan?.enabled && plan.soutien?.encaisse !== false && plan.tiers?.length); const ouvert = fois || mois;
  const sien = lib?.membership?.active ? lib.membership.tier_id : null; const parMois = mois && (quand ? quand === "mois" : !fois || !!sien);
  const tiers = plan?.tiers || []; const t = tiers.find((x) => x.id === (palier || sien)) || tiers[0]; const cEst = parMois && sien && t?.id === sien;
  const montant = parMois ? t?.price_eur : libre !== null ? Number(libre) || 0 : m; const kanji = prochaine?.kanji || affiche?.kanji || "核";
  const image = imageDe(t, affiche);
  const rate = (e) => { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : "Le paiement ne s'ouvre pas. Réessaie."); setBusy(false); setDechire(false); };
  const donner = async () => {
    if (!parMois && !(montant >= 1 && montant <= 500)) { toast.error("Choisis un montant entre 1 et 500 €"); return; }
    if (!user) { toast.info("Connecte-toi pour envoyer ton soutien."); openAuth(); return; }
    const consents = await confirmCheckout(parMois ? { kind: "membership", title: `Ta carte ${t.name}`, price: t.price_eur } : { kind: "soutien", title: "Un soutien, une seule fois", price: montant }); if (!consents) return;
    setBusy(true);
    try { const r = await startCheckout(parMois ? { kind: "membership", tier_id: t.id, consents } : { kind: "soutien", montant, mot: mot.trim(), consents });
      if (!parMois) { setDechire(true); playPageTurn("livre"); await new Promise((f) => setTimeout(f, 1150)); } window.location.href = r.checkout_url; } catch (e) { rate(e); }
  };
  const texte = mois ? (plan.page_body || "").split("\n").filter((x) => x.trim()) : [];
  if (pl || cl || !site) return <Attente />;
  return (
    <main className="stn" data-testid="support-page">
      <header className="stn-h"><button className="stn-ic" data-testid="support-back" aria-label="Retour" onClick={() => { sfx("back"); nav(-1); }}><IoArrowBack size={20} /></button>
        {isAdmin && <button className="stn-ic large" data-testid="support-edit" onClick={() => versEtape(nav, "comptes", "soutien")}><IoCreateOutline size={18} /> Régler</button>}<MobileMenu /></header>
      <div className="stn-c">
        <div className="stn-t"><h1>{mois && plan.page_title && !TITRE_ORIGINE.test(plan.page_title) ? plan.page_title : "Fais vivre la suite."}</h1><p className="stn-p">{prochaine ? `${nom} prépare ${prochaine.title}.` : `Ton soutien va à ${nom}.`}</p></div>
        <div className="stn-obj">{parMois ? <CarteMembre key={t.id} station={nom} kanji={kanji} palier={t.name} prix={montant} nom={user?.name || "Ton nom"} image={image} couleur={t.couleur} />
          : <Coupon station={nom} kanji={kanji} montant={montant} nom={user?.name || "toi"} mot={mot} invite="Ton mot ici" dechire={dechire} />}</div>
        <div className="stn-b">
          {plan && !ouvert && <p className="stn-p" data-testid="sf-ferme">{!isAdmin ? "Le soutien n'est pas encore ouvert sur cette Station." : plan.soutien?.voulu || plan.enabled ? "Le soutien s'ouvrira dès que tu pourras recevoir l'argent. Touche « Régler » en haut." : "Le soutien est fermé. Touche « Régler » en haut pour l'ouvrir."}</p>}
          {ouvert && <>
            {fois && mois && <div className="stn-quand"><button aria-pressed={!parMois} onClick={() => { sfx("nav"); setQuand("fois"); }} data-testid="st-fois">Une fois</button><button aria-pressed={parMois} onClick={() => { sfx("nav"); setQuand("mois"); }} data-testid="st-mois">Chaque mois</button></div>}
            <div className="stn-m">{parMois ? tiers.map((x) => <button key={x.id} aria-pressed={t.id === x.id} aria-label={`${x.name}, ${prixDit(x.price_eur)} par mois`} onClick={() => { sfx("nav"); setPalier(x.id); }} data-testid={`tier-${x.id}`}>{prixDit(x.price_eur).replace(" ", "")}</button>)
              : <>{[3, 5, 10, 20].map((x) => <button key={x} aria-pressed={libre === null && m === x} onClick={() => { sfx("nav"); setM(x); setLibre(null); }} data-testid={`sf-${x}`}>{x}€</button>)}<button className="autre" aria-pressed={libre !== null} onClick={() => setLibre("")} data-testid="sf-autre">Autre</button></>}</div>
            {!parMois && libre !== null && <label className="stn-ch">Combien veux-tu donner ?<input autoFocus inputMode="numeric" value={libre} maxLength={3} placeholder="De 1 à 500 €" onChange={(e) => setLibre(e.target.value.replace(/\D/g, ""))} data-testid="sf-libre" /></label>}
            {parMois ? <div className="stn-av"><b>{t.name}</b>{avantages(t).map((x) => <span key={x}><IoCheckmark size={20} aria-hidden="true" />{x}</span>)}</div>
              : <label className="stn-ch">Ton mot<textarea rows={2} value={mot} maxLength={70} placeholder="Écris ici, il apparaît sur le coupon" onChange={(e) => setMot(e.target.value.replace(/\n/g, " "))} data-testid="sf-mot" /></label>}
            {cEst ? <button className="stn-go" onClick={() => nav("/bibliotheque#cartes")} data-testid="tier-current">C'est ta carte. La voir</button>
              : <button className="stn-go" disabled={busy} onClick={donner} data-testid="sf-go">{busy ? "Un instant…" : parMois ? (sien ? `Passer à ${prixDit(montant)} par mois` : `Soutenir, ${prixDit(montant)} par mois`) : `Donner ${montant || 0} €`}</button>}
            <p className="stn-n">{parMois ? "Tu arrêtes quand tu veux, en un geste." : "Un seul paiement. Ton coupon rejoint ta collection."}</p></>}
        </div>
      </div>
      {texte.length > 0 && <section className="stn-txt">{texte.map((x, i) => <p key={i}>{x}</p>)}</section>}
      {faites.length > 0 && <section className="cln-e stn-fait"><h3>Déjà créé</h3><div className="cln-r">{faites.map((c) => <button key={c.id} onClick={() => window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: c.id } }))} title={c.title} aria-label={c.title}><Vignette b={{ id: c.id, title: c.title, sub: c.tagline || "", format: fmtOfCreation(c), emblem: c.kanji || "核", cote: "SN", roomLabel: "Station", house: "STATION NEXUS" }} cover={c.has_poster ? posterUrl(c.id, c.updated_at, 480) : null} /></button>)}</div><div className="cln-pl" /></section>}
      {merci.length > 0 && <section className="stn-merci" data-testid="supporters-wall"><h2>Merci à</h2><p>{merci.map((p) => <button key={p.id} onClick={() => nav(`/membres#m-${p.id}`)} {...pressMenu(supMenu(p, nav, isAdmin))}>{p.name}</button>)}</p></section>}
    </main>
  );
}
