import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { IoClose, IoChevronForward, IoChatbubbleOutline, IoBagHandleOutline, IoStarOutline, IoMailOutline, IoShareSocialOutline, IoNotificationsOutline, IoCheckmarkDone } from "react-icons/io5";
import { mesNotifs, notifsLues } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import "@/components/notifs.css";

// Les notifications du créateur. Plus de bandeau en haut de l'accueil : une fille de l'Équipe le dit dans sa bulle
// (une fois par nouveauté) et l'emmène dans la fenêtre Notifications, où tout est rangé — commentaires, achats,
// abonnements, inscriptions à la newsletter, commentaires de l'Atelier. On l'ouvre aussi par la cloche de la barre du haut.
export const ouvrirNotifs = () => { try { window.dispatchEvent(new CustomEvent("nx-notifs-ouvrir")); } catch (_) { /* rien */ } };
const quand = (iso) => {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`;
};
const GENRES = {
  comment: { nom: "Commentaires", Ic: IoChatbubbleOutline },
  achat: { nom: "Achats", Ic: IoBagHandleOutline },
  abonnement: { nom: "Abonnements", Ic: IoStarOutline },
  newsletter: { nom: "Newsletter", Ic: IoMailOutline },
  partage: { nom: "Atelier", Ic: IoShareSocialOutline },
};
const genreDe = (k) => GENRES[k] || { nom: "Autres", Ic: IoNotificationsOutline };
const DIT_KEY = "nx-notif-dit";

export function useNotifs() {
  const { isAdmin } = useApp();
  const { data } = useQuery({ queryKey: ["notifs"], queryFn: mesNotifs, enabled: !!isAdmin, refetchInterval: 60000, retry: false });
  return { items: data?.items || [], n: data?.non_lues || 0 };
}

export default function NotifsCreateur() {
  const { isAdmin, sfx, profile } = useApp();
  const nav = useNavigate(); const qc = useQueryClient(); const { pathname } = useLocation();
  // pas dans un monde ni pendant la lecture : la bulle cacherait le menu ; elle attend qu'on en sorte
  const calme = !/^\/(oeuvre|lire|lecture)/.test(pathname);
  const { items, n } = useNotifs();
  const [ouvert, setOuvert] = useState(false);
  const [filtre, setFiltre] = useState("tout");
  const panneau = useRef(null);

  useEffect(() => { const o = () => setOuvert(true); window.addEventListener("nx-notifs-ouvrir", o); return () => window.removeEventListener("nx-notifs-ouvrir", o); }, []);
  // Échap referme ; le focus va dans la fenêtre
  useEffect(() => {
    if (!ouvert) return undefined;
    const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); setOuvert(false); } };
    window.addEventListener("keydown", k, true); const t = setTimeout(() => panneau.current?.focus(), 30);
    return () => { window.removeEventListener("keydown", k, true); clearTimeout(t); };
  }, [ouvert]);

  // La fille du lieu l'annonce dans sa bulle, une seule fois par nouveauté, et propose d'ouvrir la fenêtre
  const nouv = items.filter((i) => !i.lu);
  useEffect(() => {
    if (!isAdmin || !nouv.length || !calme) return undefined;
    let dit = ""; try { dit = localStorage.getItem(DIT_KEY) || ""; } catch (_) { /* rien */ }
    if (dit === nouv[0].id) return undefined;
    const t = setTimeout(() => {
      const prenom = (profile?.name || "").split(" ")[0];
      const tete = prenom ? `${prenom}, ` : "";
      const text = nouv.length === 1
        ? `${tete}du nouveau sur ta Station : ${nouv[0].title}. Tu retrouves tout dans tes notifications.`
        : `${tete}${nouv.length} nouveautés t'attendent, dont celle-ci : ${nouv[0].title}. Je les ai rangées dans tes notifications.`;
      window.dispatchEvent(new CustomEvent("sx-cb-say", { detail: { text, appel: nouv.length === 1 ? "Il y a du nouveau sur ta Station." : `Tu as ${nouv.length} nouveautés.`, cta: { label: "Ouvrir mes notifications", event: "nx-notifs-ouvrir" } } }));
      try { localStorage.setItem(DIT_KEY, nouv[0].id); } catch (_) { /* rien */ }
    }, 2600);
    return () => clearTimeout(t);
  }, [isAdmin, calme, nouv.length && nouv[0].id]); // eslint-disable-line react-hooks/exhaustive-deps

  const genresPresents = useMemo(() => Array.from(new Set(items.map((i) => (GENRES[i.kind] ? i.kind : "autre")))), [items]);
  const vus = filtre === "tout" ? items : items.filter((i) => (GENRES[i.kind] ? i.kind : "autre") === filtre);
  if (!isAdmin || !ouvert) return null;
  const lire = async (id) => { try { await notifsLues(id); } catch (_) { /* hors ligne */ } qc.invalidateQueries({ queryKey: ["notifs"] }); };
  const aller = (it) => { sfx?.("select"); lire(it.id); setOuvert(false); if (it.url) nav(it.url); };
  const fermer = () => { sfx?.("back"); setOuvert(false); };

  return createPortal(
    <div className="nf-voile" onClick={fermer} data-testid="notifs-fenetre">
      <section className="nf-pan" role="dialog" aria-modal="true" aria-labelledby="nf-titre" tabIndex={-1} ref={panneau} onClick={(e) => e.stopPropagation()}>
        <header className="nf-tete">
          <span className="nf-cloche" aria-hidden="true"><IoNotificationsOutline size={20} /></span>
          <div className="nf-tt"><h2 id="nf-titre">Notifications</h2><p>{n ? (n > 1 ? `${n} non lues` : "Une non lue") : "Tout est lu"}</p></div>
          {n > 0 && <button className="nf-lu" onClick={() => { sfx?.("select"); lire(); }} data-testid="notifs-lues"><IoCheckmarkDone size={16} /> Tout lu</button>}
          <button className="nf-x" onClick={fermer} aria-label="Fermer" data-testid="notifs-fermer"><IoClose size={20} /></button>
        </header>
        {genresPresents.length > 1 && (
          <nav className="nf-filtres" aria-label="Trier">
            {["tout", ...genresPresents].map((g) => <button key={g} className={filtre === g ? "on" : ""} aria-pressed={filtre === g} onClick={() => { sfx?.("nav"); setFiltre(g); }}>{g === "tout" ? "Tout" : genreDe(g).nom}</button>)}
          </nav>
        )}
        <ul className="nf-liste" data-testid="notifs-liste">
          {vus.length === 0 && <li className="nf-vide"><IoNotificationsOutline size={28} /><b>Rien pour l'instant</b><span>Les commentaires, les achats et les abonnements de ta Station arriveront ici.</span></li>}
          {vus.map((it) => { const g = genreDe(it.kind); return (
            <li key={it.id}>
              <button className={"nf-it" + (it.lu ? "" : " neuf")} onClick={() => aller(it)}>
                <span className="nf-ic" aria-hidden="true"><g.Ic size={18} /></span>
                <span className="nf-tx"><b>{it.title}</b>{it.body && <span>{it.kind === "comment" || it.kind === "partage" ? `« ${it.body} »` : it.body}</span>}<small>{g.nom} · {quand(it.at)}</small></span>
                <IoChevronForward size={16} className="nf-go" aria-hidden="true" />
              </button>
            </li>); })}
        </ul>
      </section>
    </div>,
    document.body
  );
}
