import { useEffect, useState } from "react";
import { IoImagesOutline } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { useThemeList, useThemeState, themeDef } from "@/lib/themeStore";
import { decorList, useDecorPick, setDecorPick } from "@/lib/lumiere";
import { decorOf } from "@/lib/decors";
import { modeCalme } from "@/components/atelier/nexusos/systeme";
import { ChoisirGalerie, lireProfilsPerso } from "@/components/atelier/nexusos/galerie";

// 18 déc. (Brichel) : habiller le bureau en direct. On règle en bas, on voit tout de suite le bureau changer au-dessus :
// le thème et son décor, le fond (ton image, tes images), la plaque, la couleur, la mise en page, le dock.
// Rien n'est dessiné en miniature : ce qu'on voit, c'est le vrai bureau.
const COULEURS = ["#e2453a", "#d98a2b", "#c9a227", "#3f8f5a", "#2f7f86", "#3a6fd8", "#7a55c9", "#c2477e", "#5b5f66"];
const ONGLETS = [["theme", "Thème"], ["fond", "Fond"], ["plaque", "Plaque"], ["couleur", "Couleur"], ["mise", "Mise en page"], ["dock", "Dock"], ["cart", "Cartouches"]];
const poser = (d) => window.dispatchEvent(new CustomEvent("nx-os-set", { detail: d }));
const image = (cible) => window.dispatchEvent(new CustomEvent("nx-os-image", { detail: { cible } }));

function vignetteTheme(key, st) {
  const d = themeDef(key, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null;
  return L?.decor ? decorOf(L.decor)?.thumb || "" : "";
}

export default function Habiller({ S, onClose }) {
  const { theme, setTheme, sfx } = useApp() || {};
  const THEMES = useThemeList(); const st = useThemeState();
  const [ong, setOng] = useState("theme"); const [, maj] = useState(0);
  // le fond se règle écran par écran : on choisit d'abord pour quel écran (celui qu'on tient, par défaut)
  const [ecran, setEcran] = useState(() => (typeof window !== "undefined" && (window.innerWidth < 700 || window.innerHeight > window.innerWidth) ? "p" : "d"));
  // des profils tout faits (Yaro, Lou, Awa, Malik), quand l'aperçu en fournit (vitrine/profils.json) ; ailleurs, l'onglet n'existe pas
  const [profilsV, setProfils] = useState(null); const [gal, setGal] = useState(null);
  const perso = lireProfilsPerso(); const profils = [...perso, ...(profilsV || [])];
  // 19 déc. (Brichel : « pour en faire d'autres ? ») : garder le bureau tel qu'il est (thème, fonds, accent, widgets) comme un profil
  const [nomP, setNomP] = useState(null);
  const garderProfil = (nom) => { const K = ["img", "acc", "imgs", "imgP", "accP", "accPerso", "nu", "mise", "dock", "plq", "loupe", "imgTour", "pcMulti"]; const SS = {}; K.forEach((k) => { if (S[k] !== undefined) SS[k] = JSON.parse(JSON.stringify(S[k])); });
    SS.pages = JSON.parse(JSON.stringify(S.pages || [[]])); const p = { id: "p-m" + Date.now().toString(36), nom: nom || "Mon profil", sous: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" }), theme, S: SS };
    window.dispatchEvent(new CustomEvent("nx-os-set", { detail: { profils: [p, ...lireProfilsPerso()] } })); setNomP(null); setTimeout(() => maj((n) => n + 1), 60); sfx?.("select"); };
  useEffect(() => { let vivant = true; fetch("vitrine/profils.json").then((r) => (r.ok ? r.json() : null)).then((x) => { if (vivant && Array.isArray(x)) { setProfils(x); setOng((o) => (o === "theme" ? "profils" : o)); } }).catch(() => {}); return () => { vivant = false; }; }, []);
  // 19 déc. : un profil garde ses pages sur PC aussi (plusieurs bureaux qui glissent, comme sur téléphone) : même mise en page partout
  const appliquer = (p) => { const uid = () => "w" + Math.random().toString(36).slice(2, 9); poser({ ...p.S, pcMulti: p.S.pcMulti !== false, compacter: window.matchMedia?.("(min-width: 900px)").matches || undefined, pagesMax3: true, pages: (p.S.pages || [[]]).map((pg) => pg.map((w) => ({ ...w, id: uid() }))) }); if (p.theme) setTheme?.(p.theme); modeCalme(!!p.calme); };
  useEffect(() => { const t = setInterval(() => maj((n) => n + 1), 700); return () => clearInterval(t); }, []); // S change ailleurs (images)
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  const d = themeDef(theme, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null;
  const decors = L ? decorList(L) : []; const picked = useDecorPick(theme);
  const v = (k, def) => S[k] ?? def;
  const T = (on, onClick, contenu, tid) => <button className={"hb-t" + (on ? " on" : "")} onClick={() => { sfx?.("select"); onClick(); }} data-testid={tid}>{contenu}</button>;
  return (
    <div className="hb" role="dialog" aria-label="Habiller le bureau" data-testid="nxos-habiller">
      <div className="hb-hd">
        <b>Habiller le bureau</b>
        <nav className="hb-ong" role="tablist">{[["profils", "Profils"], ...ONGLETS].map(([k, l]) => <button key={k} role="tab" aria-selected={ong === k} className={ong === k ? "on" : ""} onClick={() => setOng(k)}>{l}</button>)}</nav>
        <button className="hb-ok" onClick={onClose} data-testid="nxos-habiller-ok">Terminé</button>
      </div>
      {ong === "fond" && <div className="hb-ecran" role="tablist" aria-label="Pour quel écran">
          <button role="tab" aria-selected={ecran === "d"} className={ecran === "d" ? "on" : ""} onClick={() => setEcran("d")} data-testid="hb-ecran-d">Fond de l'ordinateur</button>
          <button role="tab" aria-selected={ecran === "p"} className={ecran === "p" ? "on" : ""} onClick={() => setEcran("p")} data-testid="hb-ecran-p">Fond du téléphone</button>
        </div>}
      <div className="hb-rang">
        {ong === "profils" && (nomP == null ? T(false, () => setNomP(""), <><span className="hb-img hb-plus">+</span><small><b style={{ color: "#f1ebe0" }}>Créer un profil</b></small></>, "hb-garder-profil")
          : <form className="hb-nomp" onSubmit={(e) => { e.preventDefault(); garderProfil(nomP.trim()); }}><input autoFocus value={nomP} onChange={(e) => setNomP(e.target.value.slice(0, 40))} placeholder="Nom du profil" aria-label="Nom du profil" /><button type="submit">Créer</button><button type="button" onClick={() => setNomP(null)}>Annuler</button></form>)}
        {ong === "profils" && profils.map((p) => { const im = p.S.img || p.S.imgs?.[0]?.src || ""; return T(false, () => appliquer(p), <><span className="hb-img" style={im ? { backgroundImage: `url(${im})` } : undefined} /><small><b style={{ color: "#f1ebe0" }}>{p.nom}</b> · {p.sous}</small></>, `hb-profil-${p.id}`); })}
        {ong === "theme" && <>
          {THEMES.map((t) => { const th = vignetteTheme(t.key, st); return T(t.key === theme, () => setTheme?.(t.key), <><span className="hb-img" style={th ? { backgroundImage: `url(${th})` } : { background: `linear-gradient(135deg, ${t.swatch?.[0]}, ${t.swatch?.[1]} 55%, ${t.swatch?.[2]})` }} /><small>{t.name}</small></>, `hb-theme-${t.key}`); })}
        </>}
        {ong === "fond" && ecran === "d" && <>
          {T(!S.img && !S.imgs?.length && !picked, () => { poser({ img: "", acc: "", imgs: [] }); setDecorPick(theme, ""); }, <><span className="hb-img" style={vignetteTheme(theme, st) ? { backgroundImage: `url(${vignetteTheme(theme, st)})` } : undefined} /><small>Le décor du thème</small></>)}
          {decors.length > 1 && decors.map((id) => { const x = decorOf(id); return x && T(!S.img && !S.imgs?.length && picked === id, () => { poser({ img: "", acc: "", imgs: [] }); setDecorPick(theme, id); }, <><span className="hb-img" style={{ backgroundImage: `url(${x.thumb})` }} /><small>{x.label}</small></>); })}
          {T(!!S.img && !S.imgs?.length, () => image("d"), <><span className="hb-img plus" style={S.img ? { backgroundImage: `url(${S.img})` } : undefined}>{!S.img && "+"}</span><small>{S.img ? "Ton image" : "Ajouter une image"}</small></>, "hb-fond-image")}
          {T(false, () => setGal("d"), <><span className="hb-img plus"><IoImagesOutline size={20} /></span><small>Ta galerie</small></>, "hb-fond-galerie")}
          {T(!!S.imgs?.length, () => image("ajout"), <><span className="hb-img plus" style={S.imgs?.[0] ? { backgroundImage: `url(${S.imgs[0].src})` } : undefined}>{!S.imgs?.length && "+"}</span><small>{S.imgs?.length ? `Tes ${S.imgs.length} images` : "Plusieurs images"}</small></>)}
        </>}
        {ong === "fond" && ecran === "p" && <>
          {T(!S.imgP, () => poser({ imgP: "", accP: "" }), <><span className="hb-img haut" style={(S.img || S.imgs?.[0]?.src) ? { backgroundImage: `url(${S.img || S.imgs[0].src})` } : vignetteTheme(theme, st) ? { backgroundImage: `url(${vignetteTheme(theme, st)})` } : undefined} /><small>Comme l'ordinateur</small></>, "hb-tel-meme")}
          {T(false, () => setGal("p"), <><span className="hb-img plus haut"><IoImagesOutline size={20} /></span><small>Ta galerie</small></>, "hb-tel-galerie")}
          {T(!!S.imgP, () => image("p"), <><span className="hb-img plus haut" style={S.imgP ? { backgroundImage: `url(${S.imgP})` } : undefined}>{!S.imgP && "+"}</span><small>{S.imgP ? "Ton image" : "Ajouter une image"}</small></>, "hb-tel-image")}
        </>}
        {ong === "plaque" && <>
          {T(v("plq", true) && !S.nu, () => poser({ plq: true, nu: false }), <><span className="hb-mot">Avec</span><small>Les widgets sur une plaque de verre</small></>)}
          {T(!v("plq", true) && !S.nu, () => poser({ plq: false, nu: false }), <><span className="hb-mot">Sans</span><small>Les widgets posés sur le fond</small></>)}
          {T(!!S.nu, () => poser({ nu: true }), <><span className="hb-mot">Le fond seul</span><small>Ni plaque ni widgets</small></>)}
        </>}
        {ong === "couleur" && <>
          {T(!S.accPerso, () => poser({ accPerso: "" }), <><span className="hb-pas auto" /><small>{S.img || S.imgs?.length ? "Tirée de l'image" : "Celle du thème"}</small></>)}
          {COULEURS.map((c) => T(S.accPerso === c, () => poser({ accPerso: c }), <><span className="hb-pas" style={{ background: c }} /><small>{c.toUpperCase()}</small></>))}
          <label className={"hb-t" + (S.accPerso && !COULEURS.includes(S.accPerso) ? " on" : "")}><span className="hb-pas libre" style={S.accPerso && !COULEURS.includes(S.accPerso) ? { background: S.accPerso } : undefined}><input type="color" value={S.accPerso || "#e2453a"} onChange={(e) => poser({ accPerso: e.target.value })} aria-label="Une couleur à toi" /></span><small>À toi</small></label>
        </>}
        {ong === "mise" && [["bureau", "Bureau", "Tes widgets"], ["epure", "Épurée", "L'heure, rien d'autre"], ["grille", "Grille", "Toutes tes applis"], ["studio", "Studio", "Le dock à gauche"]].map(([k, l, s]) => T(v("mise", "bureau") === k, () => poser({ mise: k }), <><span className="hb-mot">{l}</span><small>{s}</small></>))}
        {ong === "cart" && [["p", "Petites", "Quatre par rangée sur téléphone"], ["m", "Moyennes", "Trois par rangée"], ["g", "Grandes", "Deux par rangée"]].map(([k, l, d]) => T((S.cartT || "p") === k, () => poser({ cartT: k }), <><span className="hb-mot">{l}</span><small>{d}</small></>))}
        {ong === "dock" && <>
          {[["p", "Petit"], ["n", "Normal"], ["g", "Grand"]].map(([k, l]) => T(v("dock", "n") === k, () => poser({ dock: k }), <><span className="hb-mot">{l}</span><small>Le dock</small></>))}
          {T(v("loupe", true), () => poser({ loupe: !v("loupe", true) }), <><span className="hb-mot">{v("loupe", true) ? "Loupe : oui" : "Loupe : non"}</span><small>Les icônes grossissent sous la souris</small></>)}
        </>}
      </div>
      {gal && <ChoisirGalerie multi={gal === "d"} max={8} titre={gal === "p" ? "Le fond du téléphone" : "Le fond de l'ordinateur (une ou plusieurs)"} onClose={() => setGal(null)}
        onChoisir={(C) => { const c = gal; setGal(null); if (!C.length) return; if (c === "p") poser({ imgP: C[0].src, accP: "" }); else if (C.length === 1) poser({ img: C[0].src, imgs: [], acc: "" }); else poser({ img: "", imgs: C.map((x) => ({ src: x.src, acc: "" })), acc: "" }); }} />}
    </div>
  );
}
