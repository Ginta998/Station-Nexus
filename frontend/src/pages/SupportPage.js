import { useState } from "react";
import { versEtape } from "@/lib/versAtelier";
import { confirmCheckout } from "@/components/CheckoutConfirm";
import { SupportersWall } from "@/components/SupportersWall";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack, IoHome, IoSparkles, IoCheckmarkCircle, IoCreateOutline, IoHeart, IoStar, IoDiamond } from "react-icons/io5";
import { getMembershipPlan, startCheckout, getLibrary, listProfiles } from "@/lib/api";
import SoutenirUneFois from "@/components/SoutenirUneFois";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import QuickControls from "@/components/QuickControls";
import MobileMenu from "@/components/MobileMenu";

const TIER_ACCENTS = ["#4d8dff", "#ffcc33", "#ff5d8f"];
const TIER_ICONS = [(p) => <IoHeart {...p} />, (p) => <IoStar {...p} />, (p) => <IoDiamond {...p} />];
const WALL_STYLE = {
  soutien: { color: "#4d8dff", Icon: IoHeart },
  mecene: { color: "#ffcc33", Icon: IoStar },
  legende: { color: "#ff5d8f", Icon: IoDiamond },
};
const wallStyle = (id) => WALL_STYLE[id] || { color: "var(--brand)", Icon: IoSparkles };

export default function SupportPage() {
  const nav = useNavigate();
  const { isAdmin, sfx } = useApp();
  const { user, openAuth } = useAuth();
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const { data: lib } = useQuery({ queryKey: ["library"], queryFn: getLibrary, enabled: !!user });
  const { data: allProfiles = [] } = useQuery({ queryKey: ["profiles"], queryFn: listProfiles });
  const supporters = allProfiles.filter((p) => p.tier_name);
  const [busy, setBusy] = useState(false);

  const active = lib?.membership?.active;
  const activeTier = lib?.membership?.tier_id;

  const btn = { border: "1px solid var(--border-c)", borderRadius: "var(--radius-base)", color: "var(--text-primary)", background: "var(--bg-secondary)" };
  const primary = { background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" };

  const subscribe = async (tierId) => {
    if (!user) { toast.info("Connecte-toi pour t'abonner."); openAuth(); return; }
    const t = (plan?.tiers || []).find((x) => x.id === tierId);
    const consents = await confirmCheckout({ kind: "membership", title: `Abonnement ${t?.name || "Station Nexus"}`, price: t?.price_eur ?? plan?.price_eur });
    if (!consents) return;
    setBusy(true);
    try { const r = await startCheckout({ kind: "membership", tier_id: tierId, consents }); window.location.href = r.checkout_url; }
    catch (e) { toast.error(e?.response?.data?.detail || "Impossible de démarrer l'abonnement"); setBusy(false); }
  };

  const tiers = plan?.tiers || [];

  return (
    <div className="min-h-screen" style={{ background: "transparent", color: "var(--text-primary)" }} data-testid="support-page">
      <div className="sx-safe-top flex items-center justify-between px-5 md:px-12 pt-6">
        <div className="flex items-center gap-2">
          <button data-testid="support-back" onClick={() => { sfx("back"); nav(-1); }} className="flex items-center gap-2 px-3 py-2" style={btn}><IoArrowBack /> <span className="text-sm hidden sm:inline">Retour</span></button>
          <button data-testid="support-home" onClick={() => { sfx("nav"); nav("/"); }} className="flex items-center gap-2 px-3 py-2" style={btn}><IoHome size={16} /></button>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && <button data-testid="support-edit" onClick={() => versEtape(nav, "comptes", "soutien")} className="flex items-center gap-2 px-3 py-2" style={btn}><IoCreateOutline /> <span className="text-sm">Régler</span></button>}
          <MobileMenu />
          <QuickControls />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-5 md:px-12 py-8">
        {/* Hero — attractif */}
        <div className="relative overflow-hidden mb-10 p-8 md:p-10" style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 22%, var(--bg-secondary)), var(--bg-secondary))", border: "1px solid var(--brand)", borderRadius: "var(--radius-base)" }}>
          <div className="relative max-w-xl">
            <p className="text-xs uppercase tracking-[0.3em] mb-3" style={{ color: "var(--brand)" }}>{plan?.enabled ? "✦ Abonnement Nexus" : "✦ Soutien"}</p>
              <p className="lab-kick">STATION NEXUS <i>/</i> SOUTIEN <b>S-01</b></p>
              <h1 className="font-display text-3xl md:text-5xl mb-3 leading-tight">{plan?.enabled ? plan.page_title : "Soutenir cette Station"}</h1>
              <span className="lab-rule" aria-hidden="true" />
              <div className="space-y-2 text-base md:text-lg leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {(plan?.enabled ? plan.page_body || "" : plan ? "Ton soutien aide directement l'artiste à finir ce qu'il a commencé." : "").split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
              </div>
            {plan?.enabled && <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ color: "var(--text-primary)" }}>
              <span className="flex items-center gap-1.5"><IoCheckmarkCircle style={{ color: "var(--brand)" }} /> Accès à tout le catalogue</span>
              <span className="flex items-center gap-1.5"><IoCheckmarkCircle style={{ color: "var(--brand)" }} /> Prévenu·e des nouveautés</span>
              <span className="flex items-center gap-1.5"><IoCheckmarkCircle style={{ color: "var(--brand)" }} /> Favoris & préférences sauvegardés</span>
            </div>}
          </div>
        </div>

        <SoutenirUneFois plan={plan} />
        {!plan?.enabled ? null : (
          <div className="grid gap-5 md:grid-cols-3" data-testid="support-tiers">
            {tiers.map((t, i) => {
              const accent = TIER_ACCENTS[i % TIER_ACCENTS.length];
              const isActive = active && activeTier === t.id;
              return (
                <div key={i} data-testid={`tier-${t.id || i}`} className="relative p-6 flex flex-col transition-transform hover:-translate-y-1" style={{ background: "var(--bg-secondary)", border: `1px solid ${isActive || i === 1 ? "var(--brand)" : "var(--border-c)"}`, borderRadius: "var(--radius-base)", boxShadow: isActive ? "0 0 0 2px var(--brand) inset" : (i === 1 ? "0 12px 32px rgba(0,0,0,0.35)" : "none"), transform: i === 1 ? "scale(1.03)" : "none" }}>
                  
                      <div className="flex items-center justify-center w-14 h-14 mb-4" style={{ background: `color-mix(in srgb, ${accent} 20%, transparent)`, borderRadius: "50%", border: `1.5px solid ${accent}` }}>
                        {TIER_ICONS[i % TIER_ICONS.length]({ size: 26, style: { color: accent } })}
                      </div>
                      <p className="font-display text-2xl mb-1">{t.name}</p>
                      <p className="font-display text-4xl mb-4" style={{ color: accent }}>{t.price_eur}€<span className="text-sm" style={{ color: "var(--text-secondary)" }}>/mois</span></p>
                      <ul className="space-y-2 text-sm mb-6 flex-1" style={{ color: "var(--text-secondary)" }}>
                        {(t.perks || []).map((p, x) => <li key={x} className="flex items-start gap-2"><IoCheckmarkCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: accent }} /> {p}</li>)}
                      </ul>
                      {isActive ? (
                        <span className="flex items-center justify-center gap-2 px-5 py-3 font-semibold" style={primary} data-testid={`tier-current-${t.id}`}><IoCheckmarkCircle /> Ton palier actuel</span>
                      ) : (
                        <button data-testid={`tier-subscribe-${t.id}`} disabled={busy} onClick={() => subscribe(t.id)} className="flex items-center justify-center gap-2 px-5 py-3 font-semibold transition-transform hover:scale-105 disabled:opacity-60" style={i === 1 ? primary : { border: `2px solid ${accent}`, color: accent, borderRadius: "var(--radius-base)" }}>
                          {TIER_ICONS[i % TIER_ICONS.length]({ size: 16 })} {active ? "Changer pour ce palier" : "S'abonner"}
                        </button>
                      )}
                </div>
              );
            })}
          </div>
        )}

        {active && <p className="mt-6 text-sm" style={{ color: "var(--brand)" }}>✓ Tu es abonné — merci pour ton soutien ! Gère ton abonnement depuis <button onClick={() => nav("/bibliotheque")} className="underline">ta bibliothèque</button>.</p>}

        {/* Mur des soutiens : le même composant que sur les fiches et l'accueil */}
        <div className="mt-16"><SupportersWall eyebrow="✦ Mur des soutiens" title="Merci à nos soutiens" /></div>
      </div>
    </div>
  );
}
