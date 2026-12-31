import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import "@/lib/api"; // pose window.__NX_API, que le module lit
import { api, listCreations, listProfiles } from "@/lib/api";
import Visage from "@/components/equipe/Visage";
import { ouvrirFicheShop } from "@/lib/shopFiche";

/* Les artefacts du Nexus Shop qui vivent dans leur propre page (public/modules/<dossier>) : Comptes, Simulateur…
   L'en-tête est celui de l'Atelier ; le module lit le thème de la Station (public/modules/_nx/pont.js), n'a pas de fond à lui,
   et garde ses données sur le serveur (/api/atelier/modules-data/<id>). */
export const MODULE_PAGES = {
  comptes: { mod: "comptes", dossier: "comptes", n: "Comptes", eyebrow: "// ORGANISATION · TES COMPTES" },
  simulateur: { mod: "simu", dossier: "simulateur", n: "Simulateur", eyebrow: "// ORGANISATION · LE SIMULATEUR" },
  commandes: { mod: "commandes", n: "Commandes" }, // 25 déc. : une vraie page (Offres.js), reliée à la Station
  stand: { mod: "stand", dossier: "stand", n: "Stand" },
  sorties: { mod: "sorties", dossier: "sorties", n: "Sorties" },
  presse: { mod: "presse", dossier: "presse", n: "Présentation" },
  livret: { mod: "livret", dossier: "livret", n: "Livret" },
  candidatures: { mod: "candid", dossier: "candidatures", n: "Candidatures" },
  podcasts: { mod: "podcast", dossier: "podcasts", n: "Podcasts" },
  avantapres: { mod: "avap", dossier: "avantapres", n: "Avant / après" },
  gribouille: { mod: "grib", dossier: "grib", n: "Gribouille du jour" },
  ensemble: { mod: "ensemble", dossier: "ensemble", n: "Ciné Club" },
  mannequin: { mod: "mannequin", dossier: "mannequin", n: "Mannequin" },
  storyboard: { mod: "calques", dossier: "carnet-sb", n: "Storyboard" },
};

// 19 déc. : un artefact pas encore installé ne laisse plus une fenêtre vide : Rei le dit, et mène au Shop
export function ArtefactAInstaller({ nom, mod }) {
  return (
    <section className="at-view at-pause" data-testid="artefact-a-installer">
      <div className="at-pause-box">
        <span className="at-pause-face"><Visage who="rei" expr="heureuse" /></span>
        <div>
          <p className="at-eyebrow mono">// PAS ENCORE INSTALLÉ</p>
          <h1>{nom}</h1>
          <p>{nom} n'est pas encore dans ton Atelier. Il s'installe en un geste depuis le Nexus Shop, et tes données seront gardées sur ta Station.</p>
          <button className="at-btn" onClick={() => ouvrirFicheShop(mod)} data-testid="artefact-installer">Voir dans le Nexus Shop</button>
        </div>
      </div>
    </section>
  );
}

// l'état d'un artefact, réglé par l'admin dans le Nexus Shop (en maintenance, indisponible)
export function useEtatArtefacts() {
  const { data } = useQuery({ queryKey: ["shop-pub"], queryFn: () => api.get("/shop").then((r) => r.data), staleTime: 5 * 60 * 1000 });
  return (data && data.etat) || {};
}

// l'écran d'un artefact en pause : c'est Rei qui le dit, avec le mot de l'admin
export function ArtefactEnPause({ nom, etat }) {
  return (
    <section className="at-view at-pause" data-testid="artefact-pause">
      <div className="at-pause-box">
        <span className="at-pause-face"><Visage who="rei" expr="inquiete" /></span>
        <div>
          <p className="at-eyebrow mono">// {etat.s === "maintenance" ? "EN MAINTENANCE" : "INDISPONIBLE"}</p>
          <h1>{nom}</h1>
          <p>{etat.s === "maintenance" ? `J'ai ouvert le capot de ${nom}. Tes données sont à l'abri, rien ne se perd : il revient dès que c'est réparé.` : `${nom} est mis de côté pour l'instant. Tes données restent gardées.`}</p>
          {etat.msg && <p className="at-pause-msg">« {etat.msg} »</p>}
        </div>
      </div>
    </section>
  );
}

export default function ModuleFrame({ page }) {
  const P = MODULE_PAGES[page]; const ref = useRef(null); const etat = useEtatArtefacts()[P?.mod];
  const qc = useQueryClient(); const [h, setH] = useState(720);
  // 25 déc. : tout ce que la page va lire arrive d'abord, sans rien bloquer. Si tes données ne viennent pas, on ne l'ouvre pas : elle s'ouvrirait vide, et écraserait ton travail.
  const pret = useQuery({ queryKey: ["module-pre", P?.mod], enabled: !!P && !etat, staleTime: 0, gcTime: 0, retry: 2, queryFn: async () => {
    const [m, o, p] = await Promise.all([api.get(`/atelier/modules-data/${P.mod}`).then((r) => r.data?.data ?? null), qc.fetchQuery({ queryKey: ["creations"], queryFn: () => listCreations(), staleTime: 60000 }).catch(() => []), qc.fetchQuery({ queryKey: ["profiles"], queryFn: listProfiles, staleTime: 300000 }).catch(() => [])]);
    window.__nxPre = { ...(window.__nxPre || {}), [P.mod]: m, __oeuvres: o, __membres: p }; return Date.now(); } });
  useEffect(() => {
    const fit = () => { const el = ref.current; if (!el) return; const top = el.getBoundingClientRect().top; setH(Math.max(480, window.innerHeight - Math.max(0, top) - (window.innerWidth > 760 ? 24 : 90))); };
    fit(); const t = setTimeout(fit, 300); window.addEventListener("resize", fit); return () => { clearTimeout(t); window.removeEventListener("resize", fit); };
  }, [!!pret.data]); // eslint-disable-line react-hooks/exhaustive-deps
  // « Mettre dans le journal » (Livret, Présentation) : la copie du document attend l'éditeur du journal, qui s'ouvre dessus
  useEffect(() => { const m = (e) => { if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow || e.data?.nx !== "module" || e.data.type !== "journal" || !e.data.doc) return;
      window.__nxJournalDoc = { art: e.data.art, doc: e.data.doc, titre: e.data.titre, couv: e.data.couv }; window.__nxos?.ouvrirApp?.("journal", { name: "journal", edit: "", n: Date.now() }); };
    window.addEventListener("message", m); return () => window.removeEventListener("message", m); }, []);
  // 31 déc. (Brichel : « clignotant partout ») : la page se montre une fois à ses couleurs, jamais claire un instant avant
  const [vu, setVu] = useState(false); useEffect(() => { if (!pret.data) return undefined; const t = setTimeout(() => setVu(true), 2500); return () => clearTimeout(t); }, [!!pret.data]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!P) return null;
  if (etat) return <ArtefactEnPause nom={P.n} etat={etat} />;
  if (!pret.data) return <section className="at-view at-module" data-testid={`atelier-${page}`}><div style={{ padding: "clamp(20px,4vw,48px)" }}>{pret.isError ? <div role="alert"><h1>{P.n} n'arrive pas</h1><p>La Station n'a pas répondu. Rien n'est perdu.</p><button className="at-btn" onClick={() => pret.refetch()} data-testid="module-reessayer">Réessayer</button></div> : <p role="status">{P.n} s'ouvre…</p>}</div></section>;
  return (
    <section className="at-view at-module" data-testid={`atelier-${page}`}>
      <iframe ref={ref} title={P.n} src={`${process.env.PUBLIC_URL || ""}/modules/${P.dossier}/index.html?mode=atelier`} style={{ height: h, animation: "none", opacity: vu ? 1 : 0, transition: "opacity .22s ease" }} onLoad={() => requestAnimationFrame(() => setVu(true))} allow="fullscreen" />
    </section>
  );
}
