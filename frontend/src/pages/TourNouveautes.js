import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { INCURSIONS } from "@/data/equipe/incursions";
import { EVENTS } from "@/data/equipe/events";
import { EVENTS_RATURE } from "@/data/equipe/events_rature";
import { EVENTS_CALENDRIER } from "@/data/equipe/calendrier";
import { TYPES_QUETE } from "@/lib/questTypes";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { mem, memSave, questAccept } from "@/components/equipe/memoire";
import { QUETES_ARTEFACTS } from "@/data/equipe/quetes_artefacts";
import { QUETES_TEMP } from "@/data/equipe/quetes_temp";
import { tempOuverte, tempReste, tempRevient } from "@/lib/tempQuetes";
import { BLACKGATE_URL } from "@/data/equipe/blackgate";
import CHANGELOG from "@/data/changelog.json";

// Tour › Nouveautés : essayer tout de suite ce qu'on vient d'ajouter, comme l'artiste ou comme un visiteur le vivra,
// sans attendre l'heure, le jour ou la quête qui le déclenche. Les essais ne comptent pas dans la progression.
const ss = (o) => { try { Object.entries(o).forEach(([k, v]) => (v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v))); } catch (_) { /* rien */ } };

export default function TourNouveautes({ go }) {
  const nav = useNavigate(); const { setSpectator } = useApp();
  const p = CHANGELOG.patches?.[0];
  const vivre = (id, { vite = false, visiteur = false, ines = false } = {}) => {
    ss({ "nx-inc-force": id, "nx-inc-test": "1", "nx-inc-vite": vite ? "1" : null, "nx-inc-ouvrir": ines ? "1" : null });
    const m = mem(); if (m.inc) delete m.inc[id]; if (m.incB) m.incB = null; m.incS = 0; memSave(m);
    setSpectator?.(visiteur);
    nav("/");
    if (visiteur) toast("Vue visiteur : la Station est normale, rien ne se décolore. Reviens en mode artiste depuis le menu.");
  };
  const absence = () => { ss({ "nx-inc-absence": "1", "nx-inc-test": "1", "nx-inc-force": null }); const m = mem(); m.incJ = null; m.incS = 0; memSave(m); setSpectator?.(false); nav("/"); };
  // jouer un event : forcé une fois, dans la bulle de celle qui l'accueille, vu comme l'artiste ou comme un visiteur
  const jouer = (e) => {
    ss({ "nx-ev-force": e.id });
    setSpectator?.(!!e.visiteur);
    if (e.host === "rei") { ss({ "nx-ouvrir-rei": "1" }); nav("/atelier"); }
    else if (e.host === "sayuri" && (e.where || []).includes("tour")) go?.("vue"); // Sayuri est déjà là : dans la tour, sur la vue d'ensemble
    else { nav("/"); setTimeout(() => window.dispatchEvent(new Event("nx-eq-ouvrir")), 1800); }
  };
  // une quête d'artefact : elle démarre tout de suite chez Rei, à l'Atelier (Élise parle à l'oreillette)
  const quete = (id) => { const host = [...QUETES_ARTEFACTS, ...QUETES_TEMP].find((q) => q.id === id)?.steps[0].who; const m = mem(); if (m.q) delete m.q[id]; if (m.qp) delete m.qp[id]; m.qd = 0; memSave(m); questAccept(id); setSpectator?.(false); if (host === "rei") { ss({ "nx-ouvrir-rei": "1" }); nav("/atelier"); } else { nav("/"); setTimeout(() => window.dispatchEvent(new Event("nx-eq-ouvrir")), 1800); } };
  const remiseQ = () => { const m = mem(); QUETES_ARTEFACTS.forEach((q) => { if (m.q) delete m.q[q.id]; if (m.qp) delete m.qp[q.id]; }); delete m.art; memSave(m); toast.success("Quêtes d'artefacts remises à zéro"); };
  const remise = () => { const m = mem(); ["inc", "incJ", "incG", "incS", "incB", "incN"].forEach((k) => delete m[k]); memSave(m); ss({ "nx-inc-force": null, "nx-inc-test": null, "nx-inc-vite": null, "nx-inc-absence": null, "nx-inc-ouvrir": null }); toast.success("Incursions remises à zéro"); };
  return (
    <div className="tn" data-testid="tour-nouveautes">
      <header className="tn-hero"><small>// NOUVEAUTÉS · VERSION {CHANGELOG.version}</small><h2>{p?.title || "Ce qui vient d'arriver"}</h2>
        <p>Chaque nouveauté s'essaie d'ici, telle que l'artiste ou un visiteur la vivra, sans attendre son heure. Les essais ne comptent pas dans tes quêtes.</p></header>

      <section className="tn-sec"><h3><span>00</span>Les types de quêtes, les fêtes et les saisons</h3>
        <p className="tn-lead">Chaque quête porte sa couleur, sur le « ! », la carte et le journal (où une légende les explique). Mina les présente au Marketplace (« Les quêtes, comment ça marche ? ») et présente aussi toute l'Équipe.</p>
        <div className="tn-types">{Object.entries(TYPES_QUETE).map(([k, t]) => <span key={k} style={{ "--qt": t.couleur }}><i />{t.nom}</span>)}</div>
        <p className="tn-lead">Les fêtes et les anniversaires : une scène une fois par an, qui passe devant les autres ce jour-là. Joue-les ici :</p>
        <div className="tn-evs">{EVENTS_CALENDRIER.map((e) => (
          <div key={e.id} className="tn-ev" data-testid={`tn-ev-${e.id}`}><div><b>{e.titre}</b><small>{e.id.startsWith("anniv") ? "ANNIVERSAIRE" : "FÊTE"} · {EQUIPE[e.host]?.nom.split(" ")[0]}</small></div>
            <button className="tc-btn" onClick={() => jouer(e)} data-testid={`tn-jouer-${e.id}`}>Jouer</button></div>))}</div>
        <div className="tc-acts">{[["neige", "Noël (guirlande, givre, neige)"], ["nouvel_an", "Nouvel an (bannière)"], ["halloween", "Halloween (toiles, lucioles)"], ["petales", "Pétales (printemps)"], ["aucune", "Sans décor"]].map(([k, l]) => <button key={k} className="tc-btn" onClick={() => { ss({ "nx-saison": k }); window.dispatchEvent(new Event("nx-saison")); setSpectator?.(false); nav("/"); }} data-testid={`tn-saison-${k}`}>{l}</button>)}</div>
      </section>

      <section className="tn-sec"><h3><span>01</span>Les quêtes d'artefacts d'Élise</h3>
        <p className="tn-lead">Pour chaque artefact, deux quêtes. « Forge » : Élise le fabrique dans son labo, Rei l'installe à l'Atelier, et la récompense, c'est l'artefact (seulement s'il n'est pas encore installé). « Apprendre » : une fois installé, elles t'apprennent à t'en servir, et chaque étape avance quand tu l'as vraiment fait. Élise parle à l'oreillette, Rei est à côté de toi.</p>
        <div className="tn-evs">{QUETES_ARTEFACTS.map((q) => (
          <div key={q.id} className="tn-ev" data-testid={`tn-q-${q.id}`}>
            <div><b>{q.titre}</b><small>{q.type === "artefact" ? "FORGE" : "APPRENDRE"} · {q.steps.length} ÉTAPES · {q.quand}</small></div>
            <button className="tc-btn" onClick={() => quete(q.id)} data-testid={`tn-qgo-${q.id}`}>Lancer</button>
          </div>))}</div>
        <div className="tc-acts"><button className="tc-btn" onClick={remiseQ} data-testid="tn-qremise">Remettre ces quêtes à zéro</button></div>
      </section>

      <section className="tn-sec"><h3><span>01b</span>Les quêtes temporaires et les missions du public</h3>
        <p className="tn-lead">Les quêtes temporaires s'offrent quelques jours, puis partent et ne reviennent que bien plus tard : leur carte le dit (« Elle part dans 3 jours »), et elles passent devant les autres. Les missions du public sont chez Inès, côté visiteur : « Comment aider l'artiste ? » (ouvrir trois œuvres, commenter, s'abonner, revenir, en parler). Ce sont elles qui font reculer le Black Gate.</p>
        <div className="tn-evs">{QUETES_TEMP.map((q) => { const o = tempOuverte(q.temp); return (
          <div key={q.id} className="tn-ev" data-testid={`tn-q-${q.id}`}>
            <div><b>{q.titre}</b><small>TEMPORAIRE · {o ? `OUVERTE ENCORE ${tempReste(q.temp) + 1} J` : `REVIENT DANS ${tempRevient(q.temp)} J`} · {q.quand}</small></div>
            <button className="tc-btn" onClick={() => quete(q.id)} data-testid={`tn-qgo-${q.id}`}>Lancer</button>
          </div>); })}
          <div className="tn-ev"><div><b>Les missions du public</b><small>VISITEUR · CHEZ INÈS</small></div><button className="tc-btn" onClick={() => { setSpectator?.(true); nav("/"); setTimeout(() => window.dispatchEvent(new Event("nx-eq-ouvrir")), 1800); }} data-testid="tn-missions">Voir (visiteur)</button></div>
        </div>
      </section>

      <section className="tn-sec"><h3><span>02</span>Les incursions des Effaceurs</h3>
        <p className="tn-lead">L'Effaceur arrive dans ta Station. Lance d'abord une musique : en montant, l'incursion la retourne (à l'envers, ralentie, distordue). Le panneau d'essai (en pointillés) te permet de faire les gestes sans rien créer pour de vrai.</p>
        <div className="tn-grid">{INCURSIONS.map((x) => (
          <div key={x.id} className="tn-card" data-testid={`tn-${x.id}`}>
            <div className="tn-face"><img src={faceUrl(x.ennemi)} alt="" /></div>
            <div className="tn-txt"><b>{EQUIPE[x.ennemi]?.nom}</b><small>{EQUIPE[x.ennemi]?.role}</small><em>Vient {x.horaire}.</em></div>
            <div className="tn-acts">
              <button className="tc-btn pri" onClick={() => vivre(x.id)} data-testid={`tn-vivre-${x.id}`}>Vivre comme l'artiste</button>
              <button className="tc-btn" onClick={() => vivre(x.id, { vite: true })} data-testid={`tn-vite-${x.id}`}>En accéléré (jusqu'au trou noir)</button>
              <button className="tc-btn" onClick={() => vivre(x.id, { ines: true })} data-testid={`tn-ines-${x.id}`}>Il entre dans la bulle d'Inès</button>
              <button className="tc-btn" onClick={() => vivre(x.id, { visiteur: true })} data-testid={`tn-visiteur-${x.id}`}>Voir comme un visiteur</button>
            </div>
          </div>))}</div>
        <div className="tc-acts"><button className="tc-btn" onClick={absence} data-testid="tn-absence">Simuler dix jours d'absence</button><button className="tc-btn" onClick={remise} data-testid="tn-remise">Remettre les incursions à zéro</button></div>
      </section>

      <section className="tn-sec" data-testid="tn-voyage"><h3><span>✈</span>Le Voyage · banc d'essai</h3>
        <p className="tn-lead">L'artefact Voyage reste hors de ta Station jusqu'à ta validation. Son banc d'essai vit dans un artefact à part (« Voyage · banc d'essai ») : chercher une Station, la destination avec son thème, le tunnel avec Mina, les tampons, l'expiration et la prolongation, et le guichet de l'hôte, avec d'autres Stations d'essai.</p>
        <div className="tc-acts"><a className="tc-btn pri" href="https://claude.ai/artifact/UreLKg3gvrXUBoqPQgCj7S" target="_blank" rel="noopener noreferrer">Ouvrir le banc d'essai</a></div>
      </section>

      <section className="tn-sec" data-testid="tn-punk"><h3><span>★</span>Punk et Sayuri : ce que disent les bips</h3>
        <p className="tn-lead">Punk ne dit que « bip ». Sayuri, elle, entend des phrases entières, comme Groot, et traduit sans s'étonner. Les autres l'appellent à l'oreillette.</p>
        <div className="tn-evs">{EVENTS.filter((e) => e.id.startsWith("punk_")).map((e) => (
          <div key={e.id} className="tn-ev" data-testid={`tn-ev-${e.id}`}>
            <div><b>{e.titre}</b><small>{e.visiteur ? "PUBLIC" : "ARTISTE"} · {EQUIPE[e.host]?.nom.split(" ")[0]}</small></div>
            <button className="tc-btn" onClick={() => jouer(e)} data-testid={`tn-jouer-${e.id}`}>Jouer {e.visiteur ? "(visiteur)" : ""}</button></div>))}</div>
      </section>

      <section className="tn-sec"><h3><span>03</span><img src={BLACKGATE_URL} alt="" className="tn-logo" />Les Effaceurs du Black Gate : leurs passages et leurs questions</h3>
        <p className="tn-lead">Ils passent, et l'Équipe réagit selon son passé. Les events « artiste » viennent après la quête où on a rencontré l'Effaceur ; ceux du public sont des traces, et le visiteur peut aider. Ici, chacun se joue tout de suite.</p>
        <div className="tn-evs">{EVENTS_RATURE.map((e) => (
          <div key={e.id} className="tn-ev" data-testid={`tn-ev-${e.id}`}>
            <div><b>{e.titre}</b><small>{e.visiteur ? "PUBLIC" : "ARTISTE"} · {e.debat ? "DÉBAT" : e.ton === "violent" ? "VIOLENT" : "MYSTÈRE"} · {EQUIPE[e.host]?.nom.split(" ")[0]}{e.effaceur ? ` · ${EQUIPE[e.effaceur]?.nom}` : ""}</small></div>
            <button className="tc-btn" onClick={() => jouer(e)} data-testid={`tn-jouer-${e.id}`}>Jouer {e.visiteur ? "(visiteur)" : ""}</button>
          </div>))}</div>
      </section>

      <section className="tn-sec"><h3><span>04</span>Le Carnet : le poids du papier</h3>
        <p className="tn-lead">Nouveau réglage « Grammage » dans la création d'un carnet (et dans ses réglages) : de la pelure (40 g), qui se courbe et vole, au presque carton (400 g), qui se soulève d'un bloc, tombe et claque. Le Cartonné et l'Aquarelle sont lourds par défaut.</p>
        <div className="tc-acts"><button className="tc-btn" onClick={() => { ss({ "nx-at-view": "carnet" }); setSpectator?.(false); nav("/atelier"); }} data-testid="tn-carnet">Ouvrir mes carnets</button></div></section>

      <section className="tn-sec"><h3><span>05</span>La tour aux couleurs du Nexus Shop</h3>
        <p className="tn-lead">Le bouton Apparence, en haut à droite : les six couleurs du Shop et de la Marketplace. Le choix vaut pour les trois.</p></section>

      <section className="tn-sec"><h3><span>06</span>La page Dev, ici</h3>
        <p className="tn-lead">Rei explique la Station, avec les notes de version, le backlog et la carte.</p>
        <div className="tc-acts"><button className="tc-btn" onClick={() => go?.("dev")}>Ouvrir l'onglet Dev</button></div></section>

      {p && <section className="tn-sec"><h3><span>07</span>Les notes de la version {p.v}</h3>
        {Object.entries(p.groups || {}).map(([g, l]) => <div key={g} className="tn-notes"><b>{g}</b><ul>{l.map((t, i) => <li key={i}>{t}</li>)}</ul></div>)}</section>}
    </div>
  );
}
