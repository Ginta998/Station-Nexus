import { useEffect, useState } from "react";
import { PAGES } from "@/components/atelier/groups";

// Les cartouches de Nexus OS : celles du Nexus Shop, à l'identique (même boîtier, même étiquette tramée au rond rouge).
// Leur dessin vient de public/nexus-shop/cartouches.js (fabriqué depuis le Shop par tools/build_os_cartouches.py).
// Tu installes un artefact dans le Shop : tu retrouves la même cartouche dans « Toutes les applis ». L'image se change (crayon, clic droit).
const LBL = new Map(); let charge = null;
const subs = new Set();
const prete = () => typeof window !== "undefined" && !!window.NXCART;
function charger() {
  if (charge || prete()) return;
  charge = true;
  const s = document.createElement("script"); s.src = `${process.env.PUBLIC_URL || ""}/nexus-shop/cartouches.js`; s.async = true;
  s.onload = () => { try { const st = document.createElement("style"); st.dataset.nxcart = "1";
    st.textContent = String(window.NXCART.css || "").replace(/(^|\})\s*([^{}@]+)\{/g, (m, a, sel) => `${a}${sel.split(",").map((x) => ".nxos " + x.trim()).join(",")}{`); document.head.append(st); } catch (_) { /* rien */ }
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
export const cartDe = (k) => ({ "@focus": "focus", "@shop": "shop", "@web": "web", "@galerie": "magal", bureau: "bureau", storyboard: "calques" })[k] || PAGES[k]?.module || k;
const acc = () => { try { return getComputedStyle(document.documentElement).getPropertyValue("--nx-cart-acc").trim() || "#e2453a"; } catch (_) { return "#e2453a"; } };
// 18 déc. : chaque cartouche garde la couleur de son artefact, comme dans le Nexus Shop (avant : toutes à l'accent du thème, toutes pareilles)
function useLabel(id, pret) {
  const [u, setU] = useState(() => LBL.get(id) || "");
  useEffect(() => { if (!pret || u || !window.NXCART) return undefined; let vivant = true; const a = window.NXCART.mod(id)?.c || acc();
    window.NXCART.label(id, a).then((x) => { if (x) LBL.set(id, x); if (vivant) setU(x || ""); }).catch(() => {}); return () => { vivant = false; }; }, [id, pret, u]);
  return u;
}
export function Cartouche({ k, i = 0, S, pret, nu, cible, ...rest }) {
  const id = cartDe(k); const u = useLabel(id, pret); const perso = S?.cart?.[k];
  const m = pret && window.NXCART ? window.NXCART.mod(id) : null; const P = PAGES[k];
  const nom = k === "station" ? "Ma Station" : P?.label || m?.n || k;
  const code = m && pret ? window.NXCART.code(m) : "NX";
  const body = (
    <div className="nx on" data-nx={id}>
      <i className="nx-sd" /><i className="nx-bd" /><span className="nx-top"><i />NX</span><span className="nx-led" />
      <div className="nx-lb">{perso ? <img className="nx-perso" src={perso} alt="" draggable="false" /> : u ? <img src={u} alt="" draggable="false" /> : null}</div>
      <i className="nx-gl" />
      <div className="nx-bk"><b>{m?.j || P?.kj || "工"}</b><small>STATION NEXUS<br />{code} · V0</small><span className="pins"><i /><i /><i /><i /><i /><i /></span></div>
    </div>);
  if (nu) return body;
  return (
    <button type="button" className={"nx-wrap" + (cible ? " cible" : "")} data-k={k} style={{ "--i": i }} aria-label={nom} {...rest}>
      {body}<b>{nom}</b>
    </button>);
}

// un dossier de cartouches, en éventail
export function Eventail({ apps, S, pret, n = 3 }) {
  const Ls = apps.slice(0, n), mm = (Ls.length - 1) / 2;
  return <span className="evt" style={{ "--n": Ls.length }}>{Ls.map((k, i) => <span key={k} className="evt-c" style={{ "--er": ((i - mm) * 12).toFixed(1) + "deg", "--ex": ((i - mm) * 26).toFixed(0) + "%", zIndex: 10 - Math.abs(i - mm) | 0 }}><Cartouche k={k} i={i} S={S} pret={pret} nu /></span>)}</span>;
}
