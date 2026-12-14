import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoShieldCheckmarkOutline, IoScaleOutline, IoHeartOutline, IoCheckmarkCircle, IoEllipseOutline, IoChevronDown } from "react-icons/io5";
import { api } from "@/lib/api";
import { useLegal } from "@/lib/useLegal";
import { LegalInfoAdmin } from "@/components/PrivacyTools";

// Tour › À remplir : ce qui reste à faire avant d'ouvrir, en trois piliers (sécurité, légalité, expérience).
// Les points « auto » se vérifient tout seuls (les informations légales remplies) ; les autres se cochent à la main.
// Visible de la plateforme seule, comme toute la tour.
const PILIERS = [
  { k: "securite", t: "Sécurité", I: IoShieldCheckmarkOutline, items: [
    { id: "attaque", t: "Passe d'attaque à chaque version", d: "La dernière passe : 330 sur 330. Elle se relance à chaque version, avant de pousser.", fait: true },
    { id: "cles-env", t: "Les clés seulement dans Emergent", d: "R2, Resend, Stripe, SteamGridDB, VAPID : jamais dans GitHub ni dans une conversation. Vérifie la liste dans les variables d'Emergent." },
    { id: "sauvegarde", t: "Une sauvegarde de la base avant le lancement", d: "Télécharge la sauvegarde complète (onglet Données) et range-la hors ligne.", go: "donnees" },
    { id: "webhooks", t: "Les deux webhooks Stripe", d: "Sur Stripe : /api/stripe/webhook (compte de la plateforme : checkout.session.completed, customer.subscription.deleted, invoice.paid, charge.refunded, application_fee.created, application_fee.refunded) et /api/stripe/webhook-connect (comptes connectés : checkout.session.completed, customer.subscription.deleted, account.updated), avec sa clé dans STRIPE_CONNECT_WEBHOOK_SECRET sur Emergent. Active aussi Connect (comptes Standard) sur ton tableau Stripe." },
    { id: "station-2", t: "Un vrai essai d'une deuxième Station", d: "Ouvrir une Station d'essai en ligne, y publier, s'abonner, signaler : vérifier qu'aucune donnée ne passe d'une Station à l'autre en vrai." },
  ] },
  { k: "legalite", t: "Légalité", I: IoScaleOutline, items: [
    { id: "telephone", t: "Ton téléphone de contact", d: "Obligatoire pour l'éditeur et pour l'hébergeur des Stations (article 1-1 de la loi pour la confiance dans l'économie numérique). Il apparaît dans les mentions légales.", auto: "telephone", form: true },
    { id: "tva", t: "Ton régime de TVA", d: "Franchise (« TVA non applicable, art. 293 B du CGI ») ou TVA facturée : la mention doit figurer sur les CGV et les confirmations de commande.", auto: "tva_regime", form: true },
    { id: "mediateur", t: "Le médiateur de la consommation", d: "Obligatoire dès que tu vends à des particuliers : adhérer à un médiateur agréé (la liste est sur le site de la CECMC) et inscrire son nom, son adresse et son site.", auto: "mediateur_nom", form: true },
    { id: "audience", t: "La mesure d'audience", d: "La phrase sur le script de statistiques d'Emergent, une fois leur réponse reçue (avec ou sans consentement, selon ce qu'il dépose).", auto: "mesure_audience", form: true },
    { id: "cotisations", t: "Ton taux de cotisations Urssaf", d: "Pour que l'onglet Finances estime ce que tu dois déclarer. Le taux est sur ton espace Urssaf (il dépend de ton activité et du versement libératoire).", go: "finances" },
    { id: "relecture", t: "Relecture par un professionnel du droit", d: "Les conditions des créateurs, la procédure de signalement et la présentation des Stations, avant d'ouvrir d'autres Stations.", lien: "/legal/createurs" },
    { id: "mentions-pro", t: "Les mentions légales des créateurs professionnels", d: "Un créateur en micro-entreprise ou en société doit afficher ses propres mentions sur sa Station. L'endroit où il les saisit reste à construire." },
    { id: "avant-vente", t: "Faire valider le montage des commissions", d: "Le créateur vend sur son propre compte Stripe, tu prélèves ta commission et tu ne déclares qu'elle. Question pour l'expert-comptable : la TVA des ventes numériques (le « scénario prudent » de l'onglet Finances). Si possible, un rescrit fiscal. Déclaration DAC7 seulement pour les objets physiques et les commandes." },
  ] },
  { k: "experience", t: "Expérience", I: IoHeartOutline, items: [
    { id: "ouvrir-station", t: "Ouvrir une Station depuis la tour", d: "Aujourd'hui, une Station s'ouvre par l'API seulement. À construire : un formulaire ici même." },
    { id: "mina", t: "L'entrée sur invitation avec Mina", d: "La présentation ludique et la création pas à pas de sa première Station (thèmes en accordéons)." },
    { id: "artefacts", t: "Valider les essais v2 des artefacts", d: "Dix essais attendent ton avis avant d'être intégrés." },
    { id: "apercu-main", t: "Le lien tapé à la main", d: "Une adresse tapée à la main (stationexus.store/ada) montre l'aperçu commun du site. Pour l'instant, le bouton « Lien avec aperçu » de Partager contourne la limite. À revoir avec Emergent." },
  ] },
];

// pour l'accueil de la tour : combien il en reste, et le prochain point à faire
export function useResteARemplir() {
  const v = useLegal();
  const { data } = useQuery({ queryKey: ["tour-checklist"], queryFn: () => api.get("/admin/tour/checklist").then((r) => r.data), retry: 0 });
  const faits = data?.faits || {};
  const tous = PILIERS.flatMap((p) => p.items);
  const reste = tous.filter((it) => !(it.fait ? true : it.auto ? !!String(v[it.auto] || "").trim() : !!faits[it.id]));
  return { reste: reste.length, total: tous.length, prochain: reste[0] || null };
}

export default function TourARemplir({ go }) {
  const v = useLegal();
  const { data } = useQuery({ queryKey: ["tour-checklist"], queryFn: () => api.get("/admin/tour/checklist").then((r) => r.data), retry: 0 });
  const [faits, setFaits] = useState({});
  const [form, setForm] = useState(false);
  useEffect(() => { if (data?.faits) setFaits(data.faits); }, [data]);
  const etat = (it) => (it.fait ? true : it.auto ? !!String(v[it.auto] || "").trim() : !!faits[it.id]);
  const cocher = async (it) => {
    if (it.fait || it.auto) return;
    const n = { ...faits }; if (n[it.id]) delete n[it.id]; else n[it.id] = new Date().toISOString().slice(0, 10);
    setFaits(n);
    try { await api.put("/admin/tour/checklist", { faits: n }); } catch (_) { toast.error("Pas enregistré (le serveur doit être redéployé ?)"); }
  };
  const total = useMemo(() => PILIERS.flatMap((p) => p.items), []);
  const ok = total.filter(etat).length;
  return (
    <div className="ar" data-testid="tour-a-remplir">
      <div className="ar-tete">
        <div><h2 className="tc-h" style={{ margin: 0 }}>À remplir</h2><p className="ar-sous">Ce qui reste avant d'ouvrir à d'autres créateurs. Les points marqués « auto » se cochent seuls quand tu remplis les informations légales.</p></div>
        <div className="ar-score"><b>{ok}</b>/{total.length}</div>
      </div>
      {PILIERS.map(({ k, t, I, items }) => {
        const n = items.filter(etat).length;
        return (
          <section key={k} className="ar-pilier" data-testid={`ar-${k}`}>
            <h3><I size={18} />{t}<span>{n}/{items.length}</span></h3>
            <ul>{items.map((it) => {
              const fait = etat(it);
              return (
                <li key={it.id} className={fait ? "fait" : ""}>
                  <button type="button" className="ar-coche" onClick={() => cocher(it)} disabled={it.fait || !!it.auto} aria-pressed={fait} aria-label={fait ? "Fait" : "À faire"} data-testid={`ar-item-${it.id}`}>
                    {fait ? <IoCheckmarkCircle size={22} /> : <IoEllipseOutline size={22} />}
                  </button>
                  <div className="ar-txt">
                    <b>{it.t}{it.auto && <em>auto</em>}</b>
                    <p>{it.d}</p>
                    <div className="ar-acts">
                      {it.form && !fait && <button type="button" onClick={() => { setForm(true); setTimeout(() => document.getElementById("ar-form")?.scrollIntoView({ behavior: "smooth" }), 60); }}>Remplir</button>}
                      {it.go && <button type="button" onClick={() => go?.(it.go)}>Ouvrir</button>}
                      {it.lien && <Link to={it.lien}>Lire le texte</Link>}
                      {faits[it.id] && !it.auto && <small>Coché le {faits[it.id]}</small>}
                    </div>
                  </div>
                </li>
              );
            })}</ul>
          </section>
        );
      })}
      <section className="ar-pilier" id="ar-form">
        <button type="button" className="ar-depli" onClick={() => setForm(!form)} aria-expanded={form} data-testid="ar-form-toggle">
          <span>Informations légales de la plateforme</span><IoChevronDown size={18} style={{ transform: form ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
        </button>
        {form && <div className="ar-form"><LegalInfoAdmin /></div>}
      </section>
    </div>
  );
}
