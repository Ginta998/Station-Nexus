import { useState } from "react";
import "@/components/nexus/nexus.css";
import { Defile } from "@/components/nexus/Anime";
import { licenseOf, DEFAULT_LICENSE } from "@/lib/licenses";
import { RatingNote } from "@/components/Classement";
// Les crédits d'une œuvre : qui a travaillé dessus, ou l'artiste dont elle utilise le travail.
// Gardés dans la création : credits = [{ name, role, link }]
export const creditsOf = (it) => (it?.credits || []).filter((c) => (c?.name || "").trim());
const href = (l = "") => { const u = l.trim(); if (!u) return ""; if (/^https?:\/\//i.test(u)) return u; if (/^@[\w.]+$/.test(u)) return `https://instagram.com/${u.slice(1)}`; return "https://" + u.replace(/^\/+/, ""); };
// un crédit vivant : la personne a accepté, son nom mène à sa Station (backend/credits_vivants.py)
const Name = ({ c }) => (c.ok && c.adresse ? <a href={c.adresse} data-testid="credit-vivant">{c.name}</a> : c.link ? <a href={href(c.link)} target="_blank" rel="noopener noreferrer">{c.name}</a> : <span>{c.name}</span>);
// Les rôles dans l'ordre où on les a saisis, chacun avec ses noms
const groups = (list) => { const m = new Map(); list.forEach((c) => { const r = (c.role || "").trim() || "Avec"; if (!m.has(r)) m.set(r, []); m.get(r).push(c); }); return [...m.entries()]; };

// Une ligne courte (fiche, accueil d'une œuvre) : « Illustrations · Camila Ramos »
export function CreditLine({ it, max = 2, className = "" }) {
  const g = groups(creditsOf(it)); if (!g.length) return null;
  return (
    <p className={"nx-crl " + className} data-testid="credit-line">
      {g.slice(0, max).map(([r, cs], i) => <span key={r}>{i > 0 && <i aria-hidden="true"> · </i>}<em>{r}</em> {cs.map((c, j) => <span key={j}>{j > 0 && ", "}<Name c={c} /></span>)}</span>)}
      {g.length > max && <i> · …</i>}
    </p>
  );
}

// Le générique complet (monde de l'œuvre)
export function CreditsRoll({ it }) {
  const g = groups(creditsOf(it)), [vue, setVue] = useState(() => { try { return localStorage.getItem("nx_credits") === "defile" ? "defile" : "liste"; } catch (_) { return "liste"; } });
  const choisir = (v) => { setVue(v); try { localStorage.setItem("nx_credits", v); } catch (_) { /* rien */ } };
  return (
    <div className="nx-roll" data-testid="credits-roll">
      <p className="mono nx-roll-k">GÉNÉRIQUE</p>
      {g.length > 0 && <div className="nx-roll-v" role="group" aria-label="Voir les crédits">{[["liste", "En liste"], ["defile", "En défilement"]].map(([k, n]) => <button type="button" key={k} aria-pressed={vue === k} onClick={() => choisir(k)} data-testid={"credits-" + k}>{n}</button>)}</div>}
      {vue === "defile" && g.length ? <Defile titre={it.title} lignes={g}>{(c, j) => <span key={j}><Name c={c} /><br /></span>}</Defile> : <><h2>{it.title}</h2>
        {g.map(([r, cs]) => (
          <div key={r} className="nx-roll-g"><p className="mono">{r}</p>{cs.map((c, j) => <b key={j}><Name c={c} /></b>)}</div>
        ))}</>}
      <LicenseBox it={it} />
      {it?.id && <RatingNote it={it} />}
    </div>
  );
}

// La licence de l'œuvre : ce que le public a le droit d'en faire, en clair (jamais à chercher)
export function LicenseBox({ it, compact = false }) {
  const L = licenseOf(it); const Y = (ok, t) => <li className={ok ? "y" : "n"}><i aria-hidden="true">{ok ? "✓" : "✕"}</i>{t}</li>;
  return (
    <div className={"nx-lic" + (compact ? " c" : "")} data-testid="license-box">
      <p className="mono nx-lic-k">LICENCE{!it?.license || it.license === DEFAULT_LICENSE ? " · PAR DÉFAUT" : ""}</p>
      <p className="nx-lic-n"><b>{L.s}</b> {L.n}</p>
      <p className="nx-lic-d">{L.d}</p>
      {!compact && <ul>{Y(L.ok.partage, "Partager")}{Y(L.ok.modif, "Modifier, adapter")}{Y(L.ok.commerce, "Usage commercial")}</ul>}
      {it?.license_note && <p className="nx-lic-d"><em>{it.license_note}</em></p>}
      {L.url && <a href={L.url} target="_blank" rel="noopener noreferrer">Lire le texte officiel</a>}
    </div>
  );
}
