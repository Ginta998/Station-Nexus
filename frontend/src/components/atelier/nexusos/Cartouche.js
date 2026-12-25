import { useEffect, useState } from "react";
import { PAGES } from "@/components/atelier/groups";

// Les cartouches de Nexus OS : celles du Nexus Shop, à l'identique (même boîtier, même étiquette tramée au rond rouge).
// Leur dessin vient de public/nexus-shop/cartouches.js (fabriqué depuis le Shop par tools/build_os_cartouches.py).
// Tu installes un artefact dans le Shop : tu retrouves la même cartouche dans « Toutes les applis ». L'image se change (crayon, clic droit).
const LBL = new Map();
try { window.__nxEtiquettes = LBL; } catch (_) { /* rien */ } // 22 déc. : le Shop en fenêtre réutilise ces étiquettes au lieu de les redessiner
let charge = null;
const subs = new Set();
const prete = () => typeof window !== "undefined" && !!window.NXCART;
function charger() {
  if (charge || prete()) return;
  charge = true;
  const s = document.createElement("script"); s.src = `${process.env.PUBLIC_URL || ""}/nexus-shop/cartouches.js`; s.async = true;
  s.onerror = () => { s.remove(); charge = null; setTimeout(() => { if (subs.size) charger(); }, 4000); }; // 25 déc. : un raté du réseau ne laisse plus les cartouches blanches pour toute la visite
  s.onload = () => { try { const st = document.createElement("style"); st.dataset.nxcart = "1";
    st.textContent = String(window.NXCART.css || "").replace(/(^|\})\s*([^{}@]+)\{/g, (m, a, sel) => `${a}${sel.split(",").map((x) => ".nxos " + x.trim()).join(",")}{`); document.head.append(st); } catch (_) { /* rien */ }
    // 22 déc. : la frise de runes (ses sélecteurs .nx.rn sont déjà précis : ni préfixe, ni @keyframes cassés)
    try { if (window.NXCART.cssFrise && !document.querySelector("style[data-nxfrise]")) { const sf = document.createElement("style"); sf.dataset.nxfrise = "1"; sf.textContent = window.NXCART.cssFrise; document.head.append(sf); } } catch (_) { /* rien */ }
    subs.forEach((f) => f()); };
  document.head.append(s);
  // les polices de l'étiquette (comme dans le Shop)
  if (!document.querySelector("link[data-nxcart]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.nxcart = "1"; l.href = "https://fonts.googleapis.com/css2?family=Archivo+Black&family=JetBrains+Mono:wght@500;700&family=Zen+Kaku+Gothic+New:wght@700;900&family=Doto:wght@700;900&display=swap"; document.head.append(l); }
}
export function useCartouches() {
  const [ok, setOk] = useState(prete());
  useEffect(() => { if (ok) return undefined; const f = () => setOk(true); subs.add(f); charger(); if (prete()) setOk(true); return () => subs.delete(f); }, [ok]);
  return ok;
}
// l'artefact du Shop derrière une appli (les applis de base ont aussi leur étiquette)
export const cartDe = (k) => ({ "@focus": "focus", "@shop": "shop", "@web": "web", "@galerie": "magal", "@voyage": "voyage", "@discussion": "discussion", "@livraisons": "livraisons", "@comptes": "mescomptes", bureau: "bureau", storyboard: "calques" })[k] || PAGES[k]?.module || k;
const acc = () => { try { return getComputedStyle(document.documentElement).getPropertyValue("--nx-cart-acc").trim() || "#e2453a"; } catch (_) { return "#e2453a"; } };
// 18 déc. : chaque cartouche garde la couleur de son artefact, comme dans le Nexus Shop (avant : toutes à l'accent du thème, toutes pareilles)
// 20 déc. (fluidité) : les étiquettes se dessinent une par une, quand le navigateur est libre (et jamais pendant un splash) :
// les 26 d'un coup gelaient l'écran pendant le fondu de l'entrée
const fileLbl = []; let fileEnCours = false;
const libre = () => !document.documentElement.dataset.splash && !document.querySelector(".nxos-splash:not(.fin),.nxs2,.at-dem");
const suite = () => {
  if (!fileLbl.length) { fileEnCours = false; return; } fileEnCours = true;
  const go = (dl) => { if (!libre()) { setTimeout(suite, 300); return; } const job = fileLbl.shift(); if (!job) { fileEnCours = false; return; }
    Promise.resolve(job()).catch(() => {}).finally(() => { if (fileLbl.length && dl && dl.timeRemaining && dl.timeRemaining() > 8) go(dl); else (window.requestIdleCallback || ((f) => setTimeout(f, 30)))(go, { timeout: 800 }); }); };
  (window.requestIdleCallback || ((f) => setTimeout(f, 30)))(go, { timeout: 800 });
};
const enFile = (job) => { fileLbl.push(job); if (!fileEnCours) suite(); };
function useLabel(id, pret) {
  const [u, setU] = useState(() => LBL.get(id) || "");
  useEffect(() => { if (!pret || u || !window.NXCART) return undefined; let vivant = true;
    enFile(() => { if (!vivant) return null; const deja = LBL.get(id); if (deja) { setU(deja); return null; } const a = window.NXCART.mod(id)?.c || acc();
      return window.NXCART.label(id, a).then((x) => { if (x) LBL.set(id, x); if (vivant) setU(x || ""); }); });
    return () => { vivant = false; }; }, [id, pret, u]);
  return u;
}
export function Cartouche({ k, i = 0, S, pret, nu, cible, neuf, mat, ...rest }) {
  const id = cartDe(k); const u = useLabel(id, pret); const perso = S?.cart?.[k];
  const m = pret && window.NXCART ? window.NXCART.mod(id) : null; const P = PAGES[k];
  const nom = k === "station" ? "Ma Station" : P?.label || m?.n || k;
  const code = m && pret ? window.NXCART.code(m) : "NX";
  // 22 déc. : la cartouche Runes (la frise vient du Shop, comme le reste du boîtier)
  const frise = pret && window.NXCART && window.NXCART.frise ? window.NXCART.frise(id) : "";
  const body = (
    <div className={"nx on" + (frise ? " rn" : "")} data-nx={id} style={frise ? { "--rc": m?.c || "#e2453a" } : undefined}>
      <i className="nx-sd" /><i className="nx-bd" /><span className="nx-top"><i />NX</span><span className="nx-led" />
      <div className="nx-lb">{perso ? <img className="nx-perso" src={perso} alt="" draggable="false" /> : u ? <img src={u} alt="" draggable="false" /> : <span className="nx-att" style={{ background: m?.c || undefined }} aria-hidden="true">{nom}</span>}</div>
      <i className="nx-gl" />
      {frise && <i className="rn-w" style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: frise }} />}
      <div className="nx-bk"><b>{m?.j || P?.kj || "工"}</b><small>STATION NEXUS<br />{code} · V0</small><span className="pins"><i /><i /><i /><i /><i /><i /></span></div>
    </div>);
  if (nu) return body;
  return (
    <button type="button" className={"nx-wrap" + (cible ? " cible" : "") + (neuf ? " neuf" : "") + (mat ? " mat" : "")} data-k={k} style={{ "--i": i, ...(neuf ? { "--rc": m?.c || "#e2453a" } : null) }} aria-label={neuf ? nom + ", nouveau" : nom} {...rest}>
      {/* 22 déc. (Brichel) : ce qu'on vient d'installer porte « Nouveau » et se matérialise une fois, à la première ouverture du panneau */}
      {mat && <i className="nx-mat" aria-hidden="true"><i /></i>}
      {body}{neuf && <span className="nx-neuf">Nouveau</span>}<b>{nom}</b>
    </button>);
}

// un dossier de cartouches, en éventail
export function Eventail({ apps, S, pret, n = 3 }) {
  const Ls = apps.slice(0, n), mm = (Ls.length - 1) / 2;
  return <span className="evt" style={{ "--n": Ls.length }}>{Ls.map((k, i) => <span key={k} className="evt-c" style={{ "--er": ((i - mm) * 12).toFixed(1) + "deg", "--ex": ((i - mm) * 26).toFixed(0) + "%", zIndex: 10 - Math.abs(i - mm) | 0 }}><Cartouche k={k} i={i} S={S} pret={pret} nu /></span>)}</span>;
}

// Un rayon de « Toutes les applis » (24 déc., Brichel, comme le tiroir de son téléphone) : trois vraies cartouches, puis les autres
// en petit dans la quatrième case, qui ouvre le rayon entier
export function Rayon({ nom, apps, S, pret, carte, ouvrir, recents, ...rest }) {
  const deb = !recents && apps.length > 4, gr = deb ? apps.slice(0, 3) : apps, pt = deb ? apps.slice(3) : [];
  return <section className={"ray" + (recents ? " rec" : "")} {...rest}><h3>{nom}</h3><div className="ray-g">{gr.map((k, i) => carte(k, i))}
    {deb && <button type="button" className="ray-p" onClick={ouvrir} aria-label={`${nom} : voir les ${apps.length} applis`}><span>{pt.slice(0, 4).map((k) => <Cartouche key={k} k={k} S={S} pret={pret} nu />)}</span><b>Tout voir</b></button>}</div></section>;
}
