import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IoImagesOutline } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { useThemeList, useThemeState, themeDef } from "@/lib/themeStore";
import { decorList, useDecorPick, setDecorPick } from "@/lib/lumiere";
import { decorOf } from "@/lib/decors";
import { ChoisirGalerie, lireProfilsPerso, lireMurs, MUR_MAX } from "@/components/atelier/nexusos/galerie";
import { showMenu, pressMenu } from "@/components/atelier/ContextMenu";
import { labPrompt } from "@/components/atelier/LabDialog";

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
  const [ong, setOng] = useState(() => { const o = window.__nxHabOng || "theme"; window.__nxHabOng = null; return o; }); const [, maj] = useState(0);
  // le fond se règle écran par écran : on choisit d'abord pour quel écran (celui qu'on tient, par défaut)
  const [ecran, setEcran] = useState(() => (typeof window !== "undefined" && (window.innerWidth < 700 || window.innerHeight > window.innerWidth) ? "p" : "d"));
  // des profils tout faits (Yaro, Lou, Awa, Malik), quand l'aperçu en fournit (vitrine/profils.json) ; ailleurs, l'onglet n'existe pas
  const [profilsV, setProfils] = useState(null); const [gal, setGal] = useState(null);
  const perso = lireProfilsPerso(); const caches = Array.isArray(S.profilsCaches) ? S.profilsCaches : [];
  const vitrine = (profilsV || []).filter((p) => !caches.includes(p.id)); const profils = [...perso, ...vitrine];
  const [aSuppr, setASuppr] = useState(null);
  // 19 déc. (Brichel : « pour en faire d'autres ? ») : garder le bureau tel qu'il est (thème, fonds, accent, widgets) comme un profil
  const [nomP, setNomP] = useState(null);
  // 20 déc. (Brichel : « si je modifie un profil, ça sauvegarde ? ») : un profil se met à jour avec le bureau, se renomme, se supprime ;
  // les profils tout faits se masquent (et se réaffichent), ou se gardent en copie à soi. Avant d'appliquer un profil,
  // le bureau du moment est gardé tout seul dans « Mon bureau d'avant » : rien ne se perd.
  const instantane = (nom, id) => { const K = ["img", "acc", "imgs", "imgP", "accP", "accPerso", "nu", "mise", "dock", "plq", "loupe", "imgTour", "pcMulti", "cartT"]; const SS = {}; K.forEach((k) => { if (S[k] !== undefined) SS[k] = JSON.parse(JSON.stringify(S[k])); });
    SS.pages = JSON.parse(JSON.stringify(S.pages || [[]])); return { id: id || "p-m" + Date.now().toString(36), nom: nom || "Mon profil", sous: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" }), theme, calme: !!S.acces?.calme, S: SS }; };
  const ecrire = (L) => { window.dispatchEvent(new CustomEvent("nx-os-set", { detail: { profils: L } })); setTimeout(() => maj((n) => n + 1), 60); };
  const garderProfil = (nom) => { ecrire([instantane(nom), ...lireProfilsPerso()]); setNomP(null); sfx?.("select"); };
  const estPerso = (p) => lireProfilsPerso().some((x) => x.id === p.id);
  const mettreAJour = (p) => { ecrire(lireProfilsPerso().map((x) => (x.id === p.id ? instantane(x.nom, x.id) : x))); toast.success(`« ${p.nom} » reprend ton bureau`); };
  const copieAMoi = (p) => { ecrire([instantane(`${p.nom} (à moi)`), ...lireProfilsPerso()]); toast.success(`Ton bureau est gardé dans « ${p.nom} (à moi) »`); };
  const renommer = async (p) => { const n = await labPrompt("Le nom du profil", p.nom); if (!n || !n.trim()) return; ecrire(lireProfilsPerso().map((x) => (x.id === p.id ? { ...x, nom: n.trim().slice(0, 40) } : x))); };
  const supprimer = (p) => { ecrire(lireProfilsPerso().filter((x) => x.id !== p.id)); setASuppr(null); toast(`« ${p.nom} » supprimé`); };
  const masquer = (p) => { poser({ profilsCaches: [...caches.filter((x) => x !== p.id), p.id] }); setTimeout(() => maj((n) => n + 1), 60); };
  const menuP = (p) => (estPerso(p) ? [
    { label: "Appliquer", onClick: () => appliquer(p) }, { label: "Mettre à jour avec mon bureau", onClick: () => mettreAJour(p) },
    { label: "Renommer…", onClick: () => renommer(p) }, "-", { label: "Supprimer", danger: true, onClick: () => setASuppr(p.id) },
  ] : [
    { label: "Appliquer", onClick: () => appliquer(p) }, { label: "Garder mon bureau comme ma version", onClick: () => copieAMoi(p) }, "-", { label: "Masquer ce profil", onClick: () => masquer(p) },
  ]);
  useEffect(() => { let vivant = true; fetch("vitrine/profils.json").then((r) => (r.ok ? r.json() : null)).then((x) => { if (vivant && Array.isArray(x)) { setProfils(x); setOng((o) => (o === "theme" ? "profils" : o)); } }).catch(() => {}); return () => { vivant = false; }; }, []);
  // 19 déc. : un profil garde ses pages sur PC aussi (plusieurs bureaux qui glissent, comme sur téléphone) : même mise en page partout
  const appliquer = (p) => { const L = lireProfilsPerso().filter((x) => x.id !== "p-avant"); ecrire([{ ...instantane("Mon bureau d'avant", "p-avant"), sous: "gardé le " + new Date().toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) }, ...L]); appliquerSeul(p); };
  // 22 déc. (Brichel : « un profil, c'est juste un habillage ; il ne doit pas toucher aux widgets que j'ai mis ») :
  // appliquer un profil change le thème, les fonds PC et téléphone, les couleurs et les images DANS tes widgets.
  // Tes widgets restent où ils sont (pages, tailles, dock, dossiers, mise en page) : rien à réorganiser.
  const appliquerSeul = (p) => {
    const P = p.S || {}; const LOOK = ["img", "acc", "imgs", "imgP", "accP", "accPerso", "imgTour", "cartT", "plq"]; const look = {};
    LOOK.forEach((k) => { if (P[k] !== undefined) look[k] = JSON.parse(JSON.stringify(P[k])); });
    // les images du profil, par sorte, puis toutes ensemble pour ce qui manque
    const pw = (P.pages || []).flat(); const vu = new Set(); const pool = []; const ajoute = (u) => { if (u && typeof u === "string" && !vu.has(u)) { vu.add(u); pool.push(u); } };
    pw.forEach((w) => { if (w.fond === "img") ajoute(w.fimg); if (w.t === "holo" && w.mt !== "video") ajoute(w.src); });
    (Array.isArray(P.imgs) ? P.imgs : []).forEach((x) => ajoute(typeof x === "string" ? x : x?.src)); ajoute(P.img); ajoute(P.imgP);
    const photos = []; pw.forEach((w) => { if (w.t === "photo" && Array.isArray(w.imgs)) w.imgs.forEach((u) => { photos.push(u); ajoute(u); }); }); // les photos en dernier : les cadres prennent les photos, le reste les autres images
    // 22 déc. (Brichel : « la seule chose qu'un profil peut rajouter, c'est le mur d'inspiration ») : le profil apporte son mur
    // (ses images, ou celles qu'il a choisies), rangé avec tes murs dans Ma galerie. Réappliqué, il se met à jour, sans doublon.
    const idMur = "mur-" + p.id; const imgsMur = (Array.isArray(P.mur?.imgs) && P.mur.imgs.length ? P.mur.imgs : pool).slice(0, MUR_MAX);
    const murs = imgsMur.length ? [{ id: idMur, nom: P.mur?.nom || p.nom, imgs: imgsMur, profil: p.id }, ...lireMurs().filter((m) => m.id !== idMur)] : null;
    const ph = photos.length ? photos : pool; let ip = 0, ia = 0; const prendre = () => pool[ia++ % pool.length]; const prendreP = () => ph[ip++ % ph.length];
    const pages = pool.length ? (S.pages || [[]]).map((pg) => pg.map((w) => {
      if (w.t === "photo" && w.v === "mur" && w.mur && murs) return { ...w, mur: idMur }; // un mur qui suivait un mur suit celui du profil
      if (w.t === "photo" && Array.isArray(w.imgs) && w.imgs.length) return { ...w, imgs: w.imgs.map(() => prendreP()) };
      if (w.t === "holo" && w.mt !== "video" && w.src) return { ...w, src: prendre() };
      if (w.fond === "img" && w.fimg) return { ...w, fimg: prendre() };
      return w;
    })) : S.pages;
    poser({ ...look, ...(pages ? { pages } : {}), ...(murs ? { murs } : {}) }); setTimeout(() => window.dispatchEvent(new Event("nx-galerie-maj")), 40); if (p.theme) setTheme?.(p.theme);
  };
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
        {ong === "profils" && nomP == null && T(false, () => { onClose(); window.__nxos?.ouvrirApp?.("@galerie"); }, <><span className="hb-img hb-plus"><IoImagesOutline size={20} /></span><small><b style={{ color: "#f1ebe0" }}>Depuis ta galerie</b></small></>, "hb-profil-galerie")}
        {ong === "profils" && profils.map((p) => { const im = p.S.img || p.S.imgs?.[0]?.src || ""; const mien = estPerso(p);
          return (
            <span key={p.id} className={"hb-pw" + (aSuppr === p.id ? " suppr" : "")}>
              <button className="hb-t" onClick={() => { sfx?.("select"); appliquer(p); }} {...pressMenu(() => ({ title: p.nom, entries: menuP(p) }))} data-testid={`hb-profil-${p.id}`}>
                <span className="hb-img" style={im ? { backgroundImage: `url(${im})` } : undefined}>{mien && <i className="hb-mien">À TOI</i>}</span><small><b style={{ color: "#f1ebe0" }}>{p.nom}</b> · {p.sous}</small></button>
              <button className="hb-pplus" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); showMenu(r.left, r.bottom + 4, menuP(p), p.nom); }} aria-label={`Options du profil ${p.nom}`} data-testid={`hb-profil-menu-${p.id}`}>⋯</button>
              {aSuppr === p.id && <span className="hb-sup" role="alertdialog" aria-label="Supprimer ce profil"><b>Supprimer « {p.nom} » ?</b><span><button onClick={() => supprimer(p)} data-testid="hb-profil-oui">Supprimer</button><button onClick={() => setASuppr(null)}>Garder</button></span></span>}
            </span>); })}
        {ong === "profils" && caches.length > 0 && T(false, () => { poser({ profilsCaches: [] }); setTimeout(() => maj((n) => n + 1), 60); }, <><span className="hb-img hb-plus">↺</span><small><b style={{ color: "#f1ebe0" }}>Tout réafficher</b> · {caches.length} masqué{caches.length > 1 ? "s" : ""}</small></>, "hb-profils-reafficher")}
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
