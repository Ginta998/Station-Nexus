import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./docnexus.css";

/* Les documents de la tour, mis en page à la Nexus : une couverture (surtitre « // », grand titre condensé, numéro de série,
   code-barres), des sections numérotées, des cadres aux coins coupés. Le même rendu sert à l'écran (sombre) et au PDF (papier).
   Le PDF : on pose une copie du document dans <body>, on cache le reste de la page à l'impression, et le navigateur
   propose « Enregistrer en PDF ». Rien ne part sur un serveur. */

// Un petit lecteur de Markdown (titres, listes, tableaux, gras, italique, code) : le texte est échappé d'abord
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inl = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(«])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
export function md(src, { sansTitre = false } = {}) {
  const L = String(src || "").replace(/\r/g, "").split("\n"); const out = []; let i = 0; let premier = true;
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|").trim());
  while (i < L.length) {
    const l = L[i];
    if (/^```/.test(l)) { const b = []; i += 1; while (i < L.length && !/^```/.test(L[i])) { b.push(L[i]); i += 1; } i += 1; out.push(`<pre>${esc(b.join("\n"))}</pre>`); continue; }
    const h = l.match(/^(#{1,4})\s+(.*)/);
    if (h) { if (premier && h[1].length === 1 && sansTitre) { premier = false; i += 1; continue; } premier = false; const n = Math.min(h[1].length + 1, 5); out.push(`<h${n}>${inl(h[2])}</h${n}>`); i += 1; continue; }
    premier = false;
    if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{3}/.test(L[i + 1])) {
      const head = cells(l); i += 2; const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) { rows.push(cells(L[i])); i += 1; }
      out.push(`<div class="dn-tab"><table><thead><tr>${head.map((c) => `<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ol = /^\s*\d+\./.test(l); const items = [];
      while (i < L.length && (/^\s*([-*]|\d+\.)\s+/.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
        if (/^\s*([-*]|\d+\.)\s+/.test(L[i]) && !/^\s{2,}/.test(L[i])) items.push(L[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        else items[items.length - 1] += (/^\s+([-*]|\d+\.)\s+/.test(L[i]) ? "\n• " : " ") + L[i].trim().replace(/^([-*]|\d+\.)\s+/, "");
        i += 1;
      }
      out.push(`<${ol ? "ol" : "ul"}>${items.map((x) => `<li>${inl(x).replace(/\n/g, "<br>")}</li>`).join("")}</${ol ? "ol" : "ul"}>`); continue;
    }
    if (/^>\s?/.test(l)) { out.push(`<blockquote>${inl(l.replace(/^>\s?/, ""))}</blockquote>`); i += 1; continue; }
    if (/^---+\s*$/.test(l)) { out.push("<hr>"); i += 1; continue; }
    if (!l.trim()) { i += 1; continue; }
    const p = [l]; i += 1;
    while (i < L.length && L[i].trim() && !/^(#{1,4}\s|```|\s*\||\s*([-*]|\d+\.)\s|>)/.test(L[i])) { p.push(L[i]); i += 1; }
    out.push(`<p>${inl(p.join(" "))}</p>`);
  }
  return out.join("");
}

// le titre : la première ligne « # … », sans la date entre parenthèses (elle part dans la marge)
export function titreDe(src, repli) {
  const m = String(src || "").match(/^#\s+(.+)$/m); const t = (m ? m[1] : repli || "").trim();
  const d = t.match(/\s*\(([^)]*\d{4}[^)]*)\)\s*$/);
  return { titre: d ? t.slice(0, d.index).trim() : t, date: d ? d[1] : "" };
}

// un code-barres qui ne dépend que du texte (le même document a toujours le même)
export function CodeBarre({ texte = "", h = 26 }) {
  let x = 0; const barres = []; let n = 0;
  for (const c of String(texte) + "NEXUS") { const v = c.charCodeAt(0); for (let k = 0; k < 3; k += 1) { const w = 1 + ((v >> k) & 1) + ((n += v) % 3 === 0 ? 1 : 0); barres.push([x, w]); x += w + 1 + ((v >> (k + 2)) & 1); } }
  return <svg className="dn-cb" viewBox={`0 0 ${x} ${h}`} preserveAspectRatio="none" aria-hidden="true">{barres.map(([a, w], i) => <rect key={i} x={a} y="0" width={w} height={h} />)}</svg>;
}

export const FAM = { vision: "VISION", recit: "RÉCIT", outils: "OUTILS", essais: "ESSAIS", dev: "DEV", boussole: "BOUSSOLE" };

// le document : couverture + corps
export function DocNexus({ titre, date, famille = "vision", num = 1, html, children, avant, version }) {
  return (
    <article className="dn" data-testid="dn">
      <header className="dn-couv">
        <i className="dn-cr a" /><i className="dn-cr b" /><i className="dn-cr c" /><i className="dn-cr d" />
        <div className="dn-sur"><span>// STATION NEXUS · TOUR DE CONTRÔLE · {FAM[famille] || famille.toUpperCase()}</span><span className="dn-no">N° {String(num).padStart(3, "0")}</span></div>
        <h1>{titre}</h1>
        <div className="dn-meta">
          <span><small>DATE</small>{date || "—"}</span>
          {version && <span><small>VERSION</small>{version}</span>}
          <span><small>ACCÈS</small>ADMIN SEUL</span>
          <CodeBarre texte={titre} />
        </div>
        <div className="dn-grad" aria-hidden="true" />
      </header>
      {avant}
      {html != null && <div className="dn-corps" dangerouslySetInnerHTML={{ __html: html }} />}
      {children && <div className="dn-corps">{children}</div>}
      <footer className="dn-pied"><span>STATION NEXUS</span><span>{titre}</span><span>N° {String(num).padStart(3, "0")}</span></footer>
    </article>
  );
}

// l'export PDF : on rend le contenu dans <body>, on n'imprime que lui, et le titre de l'onglet devient le nom du fichier
export function BoutonPDF({ nom, rendre, label = "Exporter en PDF", className = "tc-btn", testid }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const t0 = document.title; document.title = nom; document.body.classList.add("nx-impr");
    const fin = () => { document.body.classList.remove("nx-impr"); document.title = t0; setOn(false); };
    window.addEventListener("afterprint", fin);
    // le temps que les polices et le rendu soient prêts
    const t = setTimeout(() => { try { window.print(); } catch (_) { fin(); } }, 350);
    return () => { clearTimeout(t); window.removeEventListener("afterprint", fin); document.body.classList.remove("nx-impr"); document.title = t0; };
  }, [on, nom]);
  return (
    <>
      <button type="button" className={className} onClick={() => setOn(true)} data-testid={testid}>{label}</button>
      {on && createPortal(<div className="nx-print">{rendre()}</div>, document.body)}
    </>
  );
}

// le sommaire d'un dossier complet
export function Sommaire({ items }) {
  return (
    <article className="dn dn-som">
      <header className="dn-couv">
        <i className="dn-cr a" /><i className="dn-cr b" /><i className="dn-cr c" /><i className="dn-cr d" />
        <div className="dn-sur"><span>// STATION NEXUS · TOUR DE CONTRÔLE</span><span className="dn-no">DOSSIER</span></div>
        <h1>Le dossier Station Nexus</h1>
        <div className="dn-meta"><span><small>DOCUMENTS</small>{items.length}</span><span><small>ACCÈS</small>ADMIN SEUL</span><CodeBarre texte="dossier" /></div>
        <div className="dn-grad" aria-hidden="true" />
      </header>
      <ol className="dn-toc">{items.map((x, i) => <li key={x.id}><span className="mono">{String(i + 1).padStart(3, "0")}</span><b>{x.titre}</b><em>{FAM[x.famille] || ""}</em></li>)}</ol>
    </article>
  );
}

/* La planche de la direction artistique : le langage Nexus montré, pas décrit.
   Les objets sont des recréations originales, d'après les inspirations envoyées par Brichel (aucune image d'origine). */
// la palette des interfaces (celle de la marque est dans MarqueDA)
const PALETTE = [
  ["Noir profond", "#0a0a0c", "le fond"], ["Blanc cassé", "#f2ede4", "le texte, le papier"], ["Rouge cachet", "#e5432d", "la couleur qui claque"],
  ["Rose néon", "#ff3d8b", "accent"], ["Orange signal", "#ff7a1a", "accent"], ["Vert acide", "#b6ff3b", "accent, la Station sûre"], ["Jaune ticket", "#ffd400", "accent"], ["Argent", "#b9bcc4", "le filigrane"],
];
export function PlancheDA() {
  return (
    <section className="dn-da" data-testid="dn-da">
      <h2 className="dn-da-h"><span>03</span>La palette Nexus</h2>
      <p className="dn-da-p">Un noir profond, un blanc cassé, et une seule couleur qui claque par objet.</p>
      <div className="da-pal">{PALETTE.map(([n, c, r]) => <div key={c} className="da-sw"><i style={{ background: c }} /><b>{n}</b><code>{c.toUpperCase()}</code><small>{r}</small></div>)}</div>

      <h2 className="dn-da-h"><span>04</span>La typographie</h2>
      <div className="da-typo">
        <div className="da-t1">STATION NEXUS</div>
        <div className="da-t2">// SURTITRE EN CAPITALES ESPACÉES</div>
        <div className="da-t3">N° 580 · CH 01 · LV 58 · 49.37° N</div>
        <p className="da-t4">Le texte courant reste simple et lisible : une phrase courte, au présent. Les titres sont condensés et gras ; les données en mono ; les surtitres précédés de « // ».</p>
        <div className="da-fonts"><span>Titres · Chakra Petch / Bebas Neue</span><span>Données · JetBrains Mono</span><span>Texte · Inter</span></div>
      </div>

      <h2 className="dn-da-h"><span>05</span>Les cadres et les repères</h2>
      <div className="da-cadres">
        <div className="da-c c1"><small>// UN COIN COUPÉ</small><b>Le cadre de base</b></div>
        <div className="da-c c2"><small>// DEUX COINS</small><b>Les objets importants</b></div>
        <div className="da-c c3"><i className="k a" /><i className="k b" /><i className="k c" /><i className="k d" /><small>// CROCHETS D'ANGLE</small><b>Ce qu'on vise</b></div>
        <div className="da-c c4"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="30" /><circle cx="50" cy="50" r="3" /><path d="M50 8v18M50 74v18M8 50h18M74 50h18" /></svg><small>// RÉTICULE</small></div>
        <div className="da-c c5"><div className="gr" /><small>// GRADUATIONS</small><div className="px">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < 6 ? "on" : ""} />)}</div></div>
        <div className="da-c c6"><small>// DONNÉES</small><div className="blk"><span>CH<b>01</b></span><span>LV<b>58</b></span><span>N°<b>580</b></span></div><CodeBarre texte="donnees" h={22} /></div>
      </div>
      <p className="dn-da-p regle">✕ Jamais de carré et d'arrondi mélangés dans le même objet.</p>

      <h2 className="dn-da-h"><span>06</span>Les objets</h2>
      <div className="da-obj">
        <figure><div className="o-lettre"><span className="fil">STATION NEXUS · STATION NEXUS · STATION NEXUS</span><small>// À L'ATTENTION DE</small><b>Lou</b><p>Votre place est réservée. Présentez cette lettre à l'entrée de la Station.</p><i className="sceau">N</i></div><figcaption><b>La lettre noire</b> à cachet rouge, filigrane d'argent. Pour les objets précieux.</figcaption></figure>
        <figure><div className="o-ticket"><div className="tl"><small>// BILLET · ADMIS 1</small><b>Born X Burn</b><span>DIM. 20 H · SALLE 03</span><CodeBarre texte="ticket" h={20} /></div><div className="tr"><span>N°</span><b>0128</b></div></div><figcaption><b>Le ticket</b>, papier crème perforé (d'après les tickets Argus).</figcaption></figure>
        <figure><div className="o-fiche"><div className="hd"><b>FICHE</b><span>N° 580</span></div><div className="rw"><small>NOM</small><span>Brichel</span></div><div className="rw"><small>STATION</small><span>Dernière séance</span></div><div className="rw"><small>STATUT</small><span className="ok">ACTIVE</span></div><div className="ph" /></div><figcaption><b>La fiche</b> de dossier, champs et photo (d'après la fiche HARON).</figcaption></figure>
        <figure><div className="o-affiche"><span className="kj">映</span><small>// SORTIE · DIM. 20 H</small><b>BORN<br />X BURN</b><div className="bd" /><span className="cr">UNE ŒUVRE DE BRICHEL</span></div><figcaption><b>L'affiche</b>, typo géante, bandes, kanji (d'après PO et Outlaw Star).</figcaption></figure>
        <figure><div className="o-carte"><div className="hd"><small>CARTE</small><b>LV 58</b></div><div className="im" /><b className="nm">Rei Kurogane</b><div className="st"><span>ATK<b>32</b></span><span>DEF<b>41</b></span><span>SPD<b>77</b></span></div></div><figcaption><b>La carte</b> à collectionner, stats en blocs (d'après les cartes CBRPNK).</figcaption></figure>
        <figure><div className="o-hud"><div className="hd"><small>// SYSTÈME</small><span>EN LIGNE</span></div><div className="gauge"><i style={{ width: "72%" }} /></div><div className="gauge"><i style={{ width: "38%" }} /></div><div className="glyph">001</div><svg viewBox="0 0 100 40" aria-hidden="true"><path d="M0 30 L15 22 L30 26 L45 10 L60 18 L75 6 L100 14" /></svg></div><figcaption><b>L'interface</b>, jauges, glyphe, courbe (d'après Glyph/001 et Cyberpunk Interface).</figcaption></figure>
      </div>

      <h2 className="dn-da-h"><span>07</span>La matière</h2>
      <div className="da-mat"><div className="m-grain"><small>GRAIN ARGENTIQUE</small></div><div className="m-papier"><small>PAPIER CRÈME</small></div><div className="m-argent"><small>FILIGRANE D'ARGENT</small></div></div>
      <p className="dn-da-p regle">La seule règle de contenu : pas de signes religieux. Les kanji, le jaune et les armes sont permis.</p>
    </section>
  );
}
