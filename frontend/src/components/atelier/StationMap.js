import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// Carte de la Station : chaque lieu, ce qu'il fait, et comment tout est relié. On la déplace au doigt, on zoome, on touche un lieu.
const Z = {
  pub: { label: "STATION PUBLIQUE", sub: "ce que voient les visiteurs", x: 40, y: 60, w: 620, h: 560, c: "#e8833a" },
  at: { label: "ATELIER", sub: "ton espace de création (privé)", x: 720, y: 60, w: 560, h: 560, c: "#64cad8" },
  com: { label: "COMMERCE", sub: "magasins et paiements", x: 40, y: 660, w: 620, h: 280, c: "#ffd36a" },
  srv: { label: "SERVEUR", sub: "là où tout est gardé", x: 720, y: 660, w: 560, h: 280, c: "#b98cff" },
};
const N = [
  ["home", "pub", 150, 150, "Accueil", "La une, l'accès rapide, les univers. La porte d'entrée de la Station.", "/"],
  ["oeuvre", "pub", 360, 150, "Œuvres", "La fiche d'une œuvre : couverture, chapitres, avis, achat. Le lecteur s'ouvre d'ici.", "/"],
  ["reader", "pub", 560, 150, "Lecteur", "Livre, VHS, vinyle : on lit, regarde ou écoute dans l'objet. Les chapitres payants restent fermés sans accès.", null],
  ["journal", "pub", 150, 280, "Journal de bord", "Coulisses et nouveautés. Chaque entrée peut prévenir les abonnés.", "/journal"],
  ["planning", "pub", 360, 280, "Planning", "Les prochaines sorties, au rythme du créateur.", "/planning"],
  ["salon", "pub", 560, 280, "Salon", "Le chat en direct avec la communauté.", "/salon"],
  ["membres", "pub", 150, 410, "Membres", "La communauté, les profils, les badges.", "/membres"],
  ["etagere", "pub", 360, 410, "Étagère", "Ce que le visiteur a lu, ses envies, sa progression.", "/etagere"],
  ["soutien", "pub", 560, 410, "Soutien", "Les paliers d'abonnement : soutenir le travail du créateur sur la durée.", "/soutien"],
  ["partager", "pub", 150, 540, "Partager", "Cartes, stories et messages prêts à publier.", "/partager"],
  ["bunny", "pub", 360, 540, "Cosmic Bunny", "La guide : conseils, tutoriels, et bientôt la gardienne de la sécurité du compte.", null],
  ["params", "pub", 560, 540, "Paramètres", "Compte, thème, son, apparence.", "/parametres"],
  ["pont", "at", 830, 150, "Pont", "L'accueil de l'Atelier : ce qui t'attend aujourd'hui.", "/atelier"],
  ["drive", "at", 1000, 150, "Drive et univers", "Toutes tes créations rangées par univers.", "/atelier"],
  ["alex", "at", 1170, 150, "Alexandrie", "La bibliothèque : livres de lore, d'histoire, de musique, de pensée.", "/atelier"],
  ["publish", "at", 830, 280, "Publication", "Créer, modifier, publier une œuvre ou un chapitre. Ce qui sort ici apparaît dans la Station publique.", "/atelier"],
  ["jedit", "at", 1000, 280, "Éditeur du journal", "Écrire une entrée du journal de bord.", "/journal/nouveau"],
  ["radio", "at", 1170, 280, "Radio · Cinéma · Arcade", "Musique, films et jeux pendant que tu travailles.", "/atelier"],
  ["stats", "at", 830, 410, "Statistiques", "Visites, lectures, d'où viennent les gens. Tes propres visites ne comptent pas.", "/atelier"],
  ["news", "at", 1000, 410, "Newsletter", "Écrire directement aux abonnés, sans algorithme.", "/atelier"],
  ["themes", "at", 1170, 410, "Nexus OS", "Thèmes, décors, sons, intros : l'apparence de toute la Station.", "/atelier"],
  ["devlog", "at", 1000, 540, "Dev · Fonctionnement", "Patch notes, backlog, ce guide et cette carte.", "/atelier"],
  ["shop", "com", 150, 760, "Nexus Shop", "Les modules et thèmes de la Station (réservé aux créateurs).", "/shop"],
  ["mkt", "com", 360, 760, "Marketplace", "Le magasin de toutes les Stations. En test : visible par toi seul, par « Quitter la Station » dans le menu.", "/marketplace"],
  ["stripe", "com", 560, 760, "Paiements", "Achats et abonnements par Stripe. Aucune carte n'est gardée chez nous.", null],
  ["mat", "com", 255, 880, "Matérialisation", "L'entrée dans une Station : futuriste, peinture, cozy, fantasy ou dark fantasy, au choix de l'artiste.", null],
  ["api", "srv", 830, 760, "API", "Le serveur de la Station : reçoit chaque demande, vérifie qui tu es et ce que tu as le droit de faire.", null],
  ["db", "srv", 1000, 760, "Base de données", "Comptes, œuvres, achats, commentaires.", null],
  ["files", "srv", 1170, 760, "Fichiers", "Images, audio, vidéos. Les fichiers payants ne sortent qu'avec accès.", null],
  ["mail", "srv", 900, 880, "E-mails", "Confirmation d'adresse, newsletter, alertes.", null],
  ["sec", "srv", 1100, 880, "Sécurité", "Envois réservés à l'admin, limites anti-abus, films payants protégés, e-mail vérifié. Testée à chaque version.", null],
];
const E = [["home", "oeuvre"], ["oeuvre", "reader"], ["home", "journal"], ["journal", "planning"], ["oeuvre", "etagere"], ["soutien", "stripe"], ["oeuvre", "stripe"], ["salon", "membres"],
  ["publish", "oeuvre"], ["jedit", "journal"], ["pont", "drive"], ["drive", "publish"], ["drive", "alex"], ["themes", "home"], ["news", "journal"], ["stats", "home"],
  ["home", "mkt"], ["mkt", "mat"], ["mat", "home"], ["shop", "themes"], ["mkt", "stripe"], ["bunny", "home"], ["bunny", "sec"],
  ["api", "db"], ["api", "files"], ["api", "mail"], ["api", "sec"], ["stripe", "api"], ["reader", "files"], ["publish", "api"], ["home", "api"], ["devlog", "pont"]];
const P = Object.fromEntries(N.map((n) => [n[0], n]));

export default function StationMap() {
  const nav = useNavigate();
  const box = useRef(null);
  const [t, setT] = useState({ x: 0, y: 0, k: 0.6 });
  const [sel, setSel] = useState(null);
  const ptrs = useRef(new Map()); const drag = useRef(null);
  useEffect(() => { const el = box.current; if (!el) return; const r = el.getBoundingClientRect(); const k = Math.min(r.width / 1320, r.height / 980, 1); setT({ k, x: (r.width - 1320 * k) / 2, y: (r.height - 980 * k) / 2 }); }, []);
  const zoomAt = (cx, cy, f) => setT((o) => { const k = Math.max(0.3, Math.min(2.5, o.k * f)); const s = k / o.k; return { k, x: cx - (cx - o.x) * s, y: cy - (cy - o.y) * s }; });
  const onWheel = (e) => { e.preventDefault(); const r = box.current.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.12 : 1 / 1.12); };
  useEffect(() => { const el = box.current; if (!el) return undefined; el.addEventListener("wheel", onWheel, { passive: false }); return () => el.removeEventListener("wheel", onWheel); }); // eslint-disable-line react-hooks/exhaustive-deps
  const down = (e) => { ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag.current = { x: e.clientX, y: e.clientY, moved: false, d: null }; };
  const move = (e) => {
    if (!ptrs.current.has(e.pointerId)) return; const prev = ptrs.current.get(e.pointerId); ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.current.size === 2) { const [a, b] = [...ptrs.current.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const r = box.current.getBoundingClientRect();
      if (drag.current.d) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / drag.current.d); drag.current.d = d; drag.current.moved = true; return; }
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y; if (Math.abs(e.clientX - drag.current.x) + Math.abs(e.clientY - drag.current.y) > 4) drag.current.moved = true;
    setT((o) => ({ ...o, x: o.x + dx, y: o.y + dy }));
  };
  const up = (e) => { ptrs.current.delete(e.pointerId); if (ptrs.current.size < 2 && drag.current) drag.current.d = null; };
  const pick = (id) => { if (drag.current?.moved) return; setSel(id); };
  const n = sel && P[sel];
  const linked = sel ? new Set(E.filter(([a, b]) => a === sel || b === sel).flat()) : null;
  return (
    <div className="smap" data-testid="station-map">
      <div className="smap-view" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        <svg width="100%" height="100%" aria-label="Carte de la Station">
          <g transform={`translate(${t.x} ${t.y}) scale(${t.k})`}>
            {Object.entries(Z).map(([k, z]) => (
              <g key={k}><rect x={z.x} y={z.y} width={z.w} height={z.h} fill={z.c} fillOpacity=".05" stroke={z.c} strokeOpacity=".5" strokeDasharray="6 6" />
                <text x={z.x + 16} y={z.y + 28} className="smap-zl" fill={z.c}>{z.label}</text><text x={z.x + 16} y={z.y + 46} className="smap-zs">{z.sub}</text></g>))}
            {E.map(([a, b]) => { const A = P[a], B = P[b]; const on = linked && linked.has(a) && linked.has(b) && (a === sel || b === sel);
              return <path key={a + b} d={`M${A[2]} ${A[3]} C ${(A[2] + B[2]) / 2} ${A[3]}, ${(A[2] + B[2]) / 2} ${B[3]}, ${B[2]} ${B[3]}`} className={"smap-e" + (on ? " on" : "")} />; })}
            {N.map(([id, z, x, y, label]) => { const c = Z[z].c; const dim = linked && !linked.has(id);
              return (
                <g key={id} transform={`translate(${x} ${y})`} className={"smap-n" + (sel === id ? " sel" : "") + (dim ? " dim" : "")} onClick={() => pick(id)} role="button" aria-label={label}>
                  <rect x="-78" y="-26" width="156" height="52" rx="4" fill="var(--bg-secondary,#1e2225)" stroke={c} />
                  <circle cx="-62" cy="0" r="5" fill={c} />
                  <text x="-50" y="5" className="smap-nt">{label.length > 19 ? label.slice(0, 18) + "…" : label}</text>
                </g>); })}
          </g>
        </svg>
        <div className="smap-tools">
          <button type="button" onClick={() => { const r = box.current.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25); }} aria-label="Zoomer">+</button>
          <button type="button" onClick={() => { const r = box.current.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8); }} aria-label="Dézoomer">−</button>
          <button type="button" onClick={() => { const r = box.current.getBoundingClientRect(); const k = Math.min(r.width / 1320, r.height / 980, 1); setT({ k, x: (r.width - 1320 * k) / 2, y: (r.height - 980 * k) / 2 }); setSel(null); }} aria-label="Tout voir">⤢</button>
        </div>
        <p className="smap-hint mono">GLISSER POUR SE DÉPLACER · MOLETTE OU DEUX DOIGTS POUR ZOOMER · TOUCHER UN LIEU</p>
      </div>
      {n && (
        <aside className="smap-card" data-testid="station-map-card">
          <span className="mono" style={{ color: Z[n[1]].c }}>{Z[n[1]].label}</span>
          <b>{n[4]}</b><p>{n[5]}</p>
          <small className="mono">RELIÉ À : {E.filter(([a, b]) => a === sel || b === sel).map(([a, b]) => P[a === sel ? b : a][4]).join(" · ")}</small>
          <div className="smap-acts">{n[6] && <button type="button" onClick={() => nav(n[6])}>Ouvrir →</button>}<button type="button" onClick={() => setSel(null)}>Fermer</button></div>
        </aside>
      )}
    </div>
  );
}
