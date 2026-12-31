import { Mini } from "@/components/nexus/Explorer";
import { allerA } from "@/components/nexus/ComposerBarres";
import { useObjs } from "@/components/nexus/HomeBlocs";
import { useEffect, useMemo, useRef, useState } from "react";
import { IoArrowBack, IoCloudUploadOutline, IoExpandOutline, IoContractOutline, IoChevronDown as IoPlusBas, IoColorPaletteOutline, IoSparklesOutline, IoImageOutline, IoAlbumsOutline, IoMusicalNotesOutline, IoBrowsersOutline, IoVolumeHighOutline } from "react-icons/io5";
import { OBJ_REPOS, OBJ_SURVOL, CARTE, STYLES_CARTE, cleStyle, ETAGERES, PLANCHES, HAB, MENU, FENETRES, ANIM, PAGES, resolveBlocs, toRaw, blocOf } from "@/lib/blocs";
import { vieDe } from "@/lib/decorsVivants";
import { ASTRES, DEFAULT_LAYERS } from "@/components/SceneCompose";
import { DECORS, FAMILLES } from "@/lib/decors";
import { SOURIS } from "@/components/MouseFx";
import { LUM_MODES, DECOR_MODES, decorList, decorNowIdx } from "@/lib/lumiere";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { imgSrc } from "@/lib/atelier";
import { toast } from "sonner";
import { THEMES } from "@/lib/themes";
import { uploadJournalImage, listAmbiences } from "@/lib/api";
import { SOUND_PACKS, playUiSound } from "@/lib/sound";
import { AMBIENTS } from "@/lib/ambient";
import { ALBUMS_TOUS, albumCover, albumOf, isAlbumId, albumForTheme, defaultAlbumForTheme } from "@/lib/albums";
import { useAlbumsMeta } from "@/components/AlbumBrowser";
import { setDraft, HABILLAGES, applyHabillage, FONTS, FX, CURSORS, KEY_SOUNDS, PALETTES, GRADIENTS, keySound, fontHref } from "@/lib/themeStore";
import { WT_CURSORS } from "@/lib/worldThemes";
import { useHiddenLib, isHidden, hiddenCount, hideItem, showItem } from "@/lib/hiddenLib";
import { useQuery } from "@tanstack/react-query";
import { getSettings, listCategories, listCreations } from "@/lib/api";
import { verrouilles } from "@/lib/recompenses";
import { useJournal } from "@/components/equipe/memoire";

// Lit les valeurs réelles d'un thème d'origine pour pouvoir le retoucher
export function readBuiltin(key) {
  const el = document.documentElement; const css = el.style.cssText; const dt = el.getAttribute("data-theme");
  el.style.cssText = ""; el.setAttribute("data-theme", key);
  const cs = getComputedStyle(el); const g = (n) => cs.getPropertyValue(n).trim();
  const font = (n) => (g(n).split(",")[0] || "").replace(/["']/g, "").trim();
  const out = { base: key, colors: { bg: g("--bg-primary"), bg2: g("--bg-secondary"), brand: g("--brand"), brand2: g("--brand-2"), text: g("--text-primary"), text2: g("--text-secondary"), border: g("--border-c") },
    font_display: font("--font-display"), font_body: font("--font-body"), transform: g("--display-transform") || "none", spacing: parseFloat(g("--display-spacing")) || 0,
    radius: parseFloat(g("--radius-base")) || 0, border_w: parseFloat(g("--border-width")) || 1, bg: { type: "scene" }, name: THEMES.find((t) => t.key === key)?.name, kanji: THEMES.find((t) => t.key === key)?.kanji };
  el.style.cssText = css; el.setAttribute("data-theme", dt);
  return out;
}

// 31 déc. (Brichel : « moins de pages », « plus visuel », « je suis myope ») : treize onglets sont devenus six, chacun avec ses parties. Rien n'a disparu.
export const SECTIONS = [
  ["look", "Look", IoSparklesOutline, [["matiere", "Matière"], ["fiche", "Nom et accès"]]],
  ["couleurs", "Couleurs", IoColorPaletteOutline, [["couleurs", "Couleurs"], ["police", "Police"], ["formes", "Formes"]]],
  ["fond", "Fond", IoImageOutline, [["fond", "Fond"], ["effets", "Effets"], ["mouvement", "Mouvement"]]],
  ["cartes", "Cartes", IoAlbumsOutline, [["pret", "Tout prêt"], ["cartes", "Cartes"], ["objets", "Objets"], ["rayon", "Rayon"]]],
  ["sons", "Sons", IoMusicalNotesOutline, [["album", "Musique"], ["ambiance", "Ambiance"], ["bruitages", "Bruitages"], ["clavier", "Clavier"]]],
  ["pages", "Pages", IoBrowsersOutline, [["accueil", "Accueil"], ["menu", "Menu"], ["fenetres", "Fenêtres"], ["autres", "Les autres"]]],
];
const COLORS = [["bg", "Fond"], ["bg2", "Surfaces"], ["brand", "Accent"], ["brand2", "Accent 2"], ["text", "Texte"], ["text2", "Texte doux"], ["border", "Bordures"]];

export default function ThemeEditor({ initial, onCancel, onSaved, section }) {
  const [t, setT] = useState(initial);
  const dep = SECTIONS.find(([k]) => k === section) || SECTIONS[0]; const [tab, setTab] = useState(dep[0]), [sous, setSous] = useState(dep[3][0][0]);
  useEffect(() => { setDraft(t); }, [t]);
  const set = (patch) => setT((o) => ({ ...o, ...patch }));
  const sub = (k, patch) => setT((o) => ({ ...o, [k]: { ...(o[k] || {}), ...patch } }));
  const [full, setFull] = useState(false);
  const [peek, setPeek] = useState(false); const defil = useRef(null);
  useEffect(() => { defil.current?.scrollTo(0, 0); }, [tab, sous]);
  useEffect(() => { if (peek || full) document.documentElement.dataset.ts = "non"; else document.documentElement.dataset.ts = "oui"; }, [peek, full]);
  // la page derrière montre ce qu'on règle : une rangée de cartes, ou une rangée d'objets
  useEffect(() => { if (tab !== "cartes") return; const B = [...document.querySelectorAll(".xp-bl")], e = B.find((x) => !!x.querySelector(".xp-l .xp-ob") === (sous === "objets") && x.querySelector(".xp-l")) || B[0]; allerA(e); }, [tab, sous]);
  if (peek) return <button className="ts-back" onClick={() => setPeek(false)} data-testid="theme-peek-back"><IoArrowBack size={20} /> Retour à l'éditeur</button>;
  const S = SECTIONS.find(([k]) => k === tab);
  const P = {
    matiere: () => <div className="ts-hab-grid" data-testid="theme-habillage">{HABILLAGES.map((h) => <button key={h.key} type="button" className={"ts-hab-c h-" + (h.key || "aucun") + ((t.habillage || "") === h.key ? " on" : "")} onClick={() => setT((o) => applyHabillage(o, h.key))} data-testid={`theme-hab-${h.key || "aucun"}`}><i aria-hidden="true" /><b>{h.label}</b><small>{h.hint}</small></button>)}</div>,
    fiche: () => <InfoTab t={t} set={set} />, couleurs: () => <ColorsTab t={t} sub={sub} />, police: () => <TypeTab t={t} set={set} />, formes: () => <ShapeTab t={t} set={set} />,
    fond: () => <BgTab t={t} sub={sub} set={set} />, effets: () => <FxTab t={t} set={set} sub={sub} />, mouvement: () => <OptsTab t={t} set={set} k="anim" opts={ANIM} hint="Le défilement, la profondeur, et l'entrée dans une œuvre." />,
    pret: () => <CartesTab t={t} set={set} part="pret" />, cartes: () => <CartesTab t={t} set={set} part="cartes" />, objets: () => <CartesTab t={t} set={set} part="objets" />, rayon: () => <CartesTab t={t} set={set} part="rayon" />,
    album: () => <SoundTab t={t} set={set} part="album" />, ambiance: () => <SoundTab t={t} set={set} part="ambiance" />, bruitages: () => <SoundTab t={t} set={set} part="bruitages" />, clavier: () => <SoundTab t={t} set={set} part="clavier" />,
    accueil: () => <BlocsTab t={t} set={set} />,
    menu: () => <><OptsTab t={t} set={set} k="menu" opts={MENU} hint="La barre et le tiroir du menu, sur toutes les pages." /><button className="ts-btn ghost" onClick={() => window.dispatchEvent(new CustomEvent("nx-open-menu"))} data-testid="theme-menu-try">Ouvrir le menu pour voir</button></>,
    fenetres: () => <OptsTab t={t} set={set} k="fenetres" opts={FENETRES} hint="Les fenêtres qui s'ouvrent par-dessus la Station : profil, connexion, partage, lecture, planning." />,
    autres: () => <OptsTab t={t} set={set} k="pages" opts={PAGES} hint="Journal, Planning, Soutien, À propos, univers. Les pages des œuvres gardent leur propre monde." />,
  };
  return (
    <aside className={"ts-panel" + (full ? " full" : "")} data-testid="theme-editor">
      <div className="ts-col">
      <header className="ts-head">
        <button className="ts-x" onClick={onCancel} title="Annuler" aria-label="Annuler et revenir aux thèmes" data-testid="theme-editor-cancel"><IoArrowBack size={24} /></button>
        <div className="ts-title">
          <input className="ts-kanji" value={t.kanji || ""} aria-label="Kanji du thème" onChange={(e) => set({ kanji: e.target.value.slice(0, 3) })} />
          <input className="ts-name" value={t.name || ""} aria-label="Nom du thème" onChange={(e) => set({ name: e.target.value })} data-testid="theme-editor-name" />
        </div>
        <button className="ts-x ts-pc" onClick={() => setFull(!full)} title={full ? "Réduire" : "Pleine page"} aria-label={full ? "Réduire" : "Pleine page"} data-testid="theme-editor-full">{full ? <IoContractOutline size={22} /> : <IoExpandOutline size={22} />}</button>
        <button className="ts-btn" onClick={() => onSaved(t)} data-testid="theme-editor-save">Enregistrer</button>
      </header>
      <nav className="ts-tabs" aria-label="Sections du thème">{SECTIONS.map(([k, l, Ic, L]) => <button key={k} className={tab === k ? "on" : ""} aria-current={tab === k ? "true" : undefined} onClick={() => { setTab(k); setSous(L[0][0]); }} data-testid={`theme-tab-${k}`}><Ic size={26} aria-hidden="true" />{l}</button>)}</nav>
      <div className="ts-sous">{S[3].map(([k, l]) => <button key={k} className={sous === k ? "on" : ""} aria-pressed={sous === k} onClick={() => setSous(k)} data-testid={`theme-sous-${k}`}>{l}</button>)}</div>
      <div className="ts-scroll" ref={defil} key={tab + sous}>{(P[sous] || P[S[3][0][0]])()}</div>
      </div>
      {full && <ThemePreview t={t} onOpen={() => setPeek(true)} />}
    </aside>
  );
}
// Une longue liste montre d'abord l'essentiel
function Plus({ L, n, on, mot = "Tout voir", children }) { const [tout, setTout] = useState(() => L.findIndex((x) => x === on) >= n); return <>{children(tout ? L : L.slice(0, n))}{!tout && L.length > n && <button type="button" className="ts-plus" onClick={() => setTout(true)}>{mot} ({L.length})<IoPlusBas size={20} aria-hidden="true" /></button>}</>; }
const Affiner = ({ children }) => { const [o, setO] = useState(false); return <div className="ts-aff"><button type="button" className="ts-plus" aria-expanded={o} onClick={() => setO(!o)} data-testid="theme-affiner">Affiner<IoPlusBas size={20} aria-hidden="true" style={o ? { transform: "rotate(180deg)" } : undefined} /></button>{o && children}</div>; };

// Miniature d'exemple : la Station habillée du thème, cliquable pour voir l'app en vrai
function ThemePreview({ t, onOpen }) {
  const b = t.bg || {};
  const bg = b.type === "gradient" ? `linear-gradient(${b.angle ?? 160}deg,${(b.g || []).join(",")})` : b.type === "image" && b.url ? `url(${imgSrc(b.url)}) center/cover` : "radial-gradient(120% 80% at 70% 0%,color-mix(in srgb,var(--brand) 30%,var(--bg-primary)),var(--bg-primary))";
  return (
    <div className="ts-prev-wrap">
      <p className="mono ts-eye">// MINIATURE D'EXEMPLE</p>
      <button className="ts-prev" onClick={onOpen} style={{ background: bg }} data-testid="theme-preview-open">
        {b.type === "video" && b.url && !/youtu/.test(b.url) && <video src={imgSrc(b.url)} autoPlay muted loop playsInline />}
        <span className="ts-prev-dim" style={{ opacity: b.type && b.type !== "scene" ? (b.dim ?? (b.type === "compose" ? 0 : 30)) / 100 : 0 }} />
        <span className="ts-prev-top"><b>{t.kanji} STATION NEXUS</b><i>Accueil</i><i>Univers</i><i>Salon</i></span>
        <span className="ts-prev-hero"><small>// {t.tagline || "NOUVELLE SAISON"}</small><strong>{t.name || "Ton thème"}</strong><em>Une histoire commence ici, habillée par ton thème.</em><span className="ts-prev-btns"><u>Commencer</u><s>Découvrir</s></span></span>
        <span className="ts-prev-cards">{[0, 1, 2].map((i) => <span key={i}><span /><b>Œuvre {i + 1}</b><small>Chapitre {i + 3}</small></span>)}</span>
        <span className="ts-prev-cta">Ouvrir l'aperçu en grand</span>
      </button>
      <p className="ts-hint">Clique sur la miniature pour voir toute l'app avec ce thème, puis reviens ici.</p>
    </div>
  );
}

// Masquer / réafficher un élément par défaut d'une bibliothèque (police, effet, palette, son).
function HideWrap({ kind, id, rev, block, children }) {
  const h = isHidden(kind, id);
  if (h && !rev) return null;
  return <div className={"ts-hw" + (block ? " blk" : "") + (h ? " hid" : "")}>{children}<button type="button" className="ts-hide" title={h ? "Réafficher" : "Masquer de la liste"} onClick={(e) => { e.stopPropagation(); h ? showItem(kind, id) : hideItem(kind, id); }}>{h ? "↺" : "×"}</button></div>;
}
function RevBtn({ kind, rev, setRev }) {
  const n = hiddenCount(kind);
  if (!n && !rev) return null;
  return <button type="button" className="ts-revhid" onClick={() => setRev((v) => !v)}>{rev ? "Cacher les masqués" : `Voir les ${n} masqué${n > 1 ? "s" : ""}`}</button>;
}

const Field = ({ label, children }) => <label className="ts-field"><span>{label}</span>{children}</label>;
const Range = ({ label, value, min = 0, max = 100, step = 1, onChange, unit = "" }) => (
  <Field label={<>{label} <em>{value}{unit}</em></>}><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} /></Field>
);
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : /^#[0-9a-f]{3}$/i.test(c) ? "#" + c.slice(1).split("").map((x) => x + x).join("") : "#000000");
const Color = ({ label, value, onChange }) => (
  <div className="ts-color"><input type="color" value={hex(value || "")} onChange={(e) => onChange(e.target.value)} /><span>{label}</span><input className="mono" value={value || ""} onChange={(e) => onChange(e.target.value)} /></div>
);
const upload = async (f) => { try { toast("Envoi…"); return (await uploadJournalImage(f)).url; } catch (_) { toast.error("Envoi impossible"); return ""; } };
function Upload({ accept, onDone, label = "Importer" }) {
  const r = useRef(null);
  return <><button className="ts-btn ghost sm" onClick={() => r.current?.click()}><IoCloudUploadOutline size={14} /> {label}</button><input ref={r} hidden type="file" accept={accept} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { const u = await upload(f); if (u) onDone(u); } }} /></>;
}

function ColorsTab({ t, sub }) {
  useHiddenLib(); const [rev, setRev] = useState(false);
  return (<>
    <h4>Palettes</h4>
    <div className="ts-pals">{PALETTES.map(([n, c]) => <HideWrap key={n} kind="palette" id={n} rev={rev}><button title={n} onClick={() => sub("colors", { bg: c[0], bg2: c[1], brand: c[2], brand2: c[3], text: c[4], text2: c[5] })}>{c.slice(0, 4).map((x) => <i key={x} style={{ background: x }} />)}<span>{n}</span></button></HideWrap>)}</div>
    <RevBtn kind="palette" rev={rev} setRev={setRev} />
    <h4>Sur mesure</h4>
    {COLORS.map(([k, l]) => <Color key={k} label={l} value={t.colors?.[k]} onChange={(v) => sub("colors", { [k]: v })} />)}
  </>);
}

function TypeTab({ t, set }) {
  useEffect(() => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = fontHref(FONTS); document.head.appendChild(l); return () => l.remove(); }, []);
  useHiddenLib(); const [rev, setRev] = useState(false);
  const pick = (k) => <Plus L={FONTS} n={10} on={t[k]} mot="Toutes les polices">{(L) => <div className="ts-fonts">{L.map((f) => <HideWrap key={f} kind="font" id={f} rev={rev}><button className={t[k] === f ? "on" : ""} style={{ fontFamily: `"${f}"` }} onClick={() => set({ [k]: f })}>{f}</button></HideWrap>)}</div>}</Plus>;
  return (<>
    <h4>Titres</h4>{pick("font_display")}
    <h4>Texte</h4>{pick("font_body")}
    <RevBtn kind="font" rev={rev} setRev={setRev} />
    <Field label="Casse des titres"><div className="ts-seg">{[["none", "Normale"], ["uppercase", "MAJUSCULES"]].map(([v, l]) => <button key={v} className={t.transform === v ? "on" : ""} onClick={() => set({ transform: v })}>{l}</button>)}</div></Field>
    <Range label="Espacement des lettres" value={t.spacing ?? 0} min={-0.05} max={0.3} step={0.01} unit="em" onChange={(v) => set({ spacing: v })} />
    <h4 className="ts-sub">Titres posés sur le décor</h4>
    <p className="ts-hint">Les titres et sous-titres de l'accueil, écrits directement sur le tableau ou le décor. En blanc, avec une ombre douce ; le décor prend un voile sombre (réglable dans Décor › Voile sombre).</p>
    <div className="ts-seg">{[["", "Selon le thème"], ["blanc", "En blanc"]].map(([v, l]) => <button key={v || "def"} className={(t.pages?.blancs || "") === v ? "on" : ""} onClick={() => set({ pages: { ...(t.pages || {}), blancs: v }, ...(v && t.bg?.type === "compose" && !t.bg?.dim ? { bg: { ...t.bg, dim: 35 } } : {}) })} data-testid={`theme-blancs-${v || "def"}`}>{l}</button>)}</div>
  </>);
}

function ShapeTab({ t, set }) {
  return (<>
    <Range label="Arrondis" value={t.radius ?? 10} max={32} unit="px" onChange={(v) => set({ radius: v })} />
    <Range label="Épaisseur des bordures" value={t.border_w ?? 1} max={4} unit="px" onChange={(v) => set({ border_w: v })} />
    <Range label="Flou des panneaux (verre)" value={t.blur ?? 12} max={40} unit="px" onChange={(v) => set({ blur: v })} />
    <Range label="Ombres et halo" value={t.shadow ?? 40} onChange={(v) => set({ shadow: v })} />
    <Field label="Effet de souris"><div className="ts-seg ts-cursors">{WT_CURSORS.map(([k, l, dsc]) => <button key={k} title={dsc} className={(t.cursor_fx || "none") === k ? "on" : ""} onClick={() => set({ cursor_fx: k })} data-testid={`theme-cfx-${k}`}>{l}</button>)}</div></Field>
    <Field label="Curseur"><div className="ts-seg ts-cursors">{CURSORS.map(([k, l]) => <button key={k} className={(t.cursor || "default") === k ? "on" : ""} onClick={() => set({ cursor: k })} data-testid={`theme-cursor-${k}`}>{l}</button>)}</div></Field>
    <div className="ts-demo"><div className="ts-demo-card">Aperçu d'une carte</div><button className="ts-btn">Bouton</button></div>
  </>);
}

// Nexus OS : l'accueil en blocs. Ordre, blocs affichés, présentation et habillage de chacun, comportement des objets.
const Seg2 = ({ o, value, onPick, tid }) => <div className="ts-seg ts-wrap">{o.map(([v, l]) => <button key={v} className={(value || "") === v ? "on" : ""} onClick={() => onPick(v)} data-testid={tid ? `${tid}-${v || "def"}` : undefined}>{l}</button>)}</div>;
function BlocsTab({ t, set }) {
  const r = resolveBlocs(t.blocs || {}, t.origine || t.key || "", t); const [open, setOpen] = useState(null);
  const save = (p) => set({ blocs: toRaw({ ...r, ...p }) }), pick = (k, v) => save({ v: { ...r.v, [k]: v } }), hab = (k, h, v) => save({ hab: { ...r.hab, [k]: { ...r.hab[k], [h]: v } } }), habAll = (h, v) => save({ hab: Object.fromEntries(r.order.map((k) => [k, { ...r.hab[k], [h]: v }])) });
  return (<>
    <p className="ts-hint">À quoi ressemble chaque bloc. Leur ordre, et ceux que tu montres : dans Composer.</p>
    <h4 className="ts-sub">Tous les blocs d'un coup</h4>
    {["fond", "titre", "entree"].map((hk) => <Field key={hk} label={HAB[hk].label}><Seg2 o={HAB[hk].o} value={r.order.every((k) => (r.hab[k]?.[hk] || "") === (r.hab[r.order[0]]?.[hk] || "")) ? r.hab[r.order[0]]?.[hk] : "~"} onPick={(v) => habAll(hk, v)} /></Field>)}
    <h4 className="ts-sub">Bloc par bloc</h4>
    <div className="ts-bls">{r.order.map((k) => { const b = blocOf(k), h = r.hab[k] || {}, o = open === k; return (
      <div key={k} className={"ts-bl" + (o ? " on" : "")} data-testid={`theme-bloc-${k}`}>
        <button type="button" className="ts-bl-h" aria-expanded={o} onClick={() => setOpen(o ? null : k)} data-testid={`theme-bloc-hab-${k}`}><span className="ts-bl-k" lang="ja">{b.kj}</span><b>{b.label}</b><IoPlusBas size={20} aria-hidden="true" style={o ? { transform: "rotate(180deg)" } : undefined} /></button>
        {o && <div className="ts-bl-c">{b.v.length > 1 && <Field label="Présentation"><div className="ts-vs">{b.v.map(([v, l, d]) => <button key={v} className={r.v[k] === v ? "on" : ""} aria-pressed={r.v[k] === v} onClick={() => pick(k, v)} data-testid={`theme-bloc-${k}-${v}`}><b>{l}</b><small>{d}</small></button>)}</div></Field>}
          {Object.entries(HAB).map(([hk, { label, o: L }]) => <Field key={hk} label={label}><Seg2 o={L} value={h[hk]} onPick={(v) => hab(k, hk, v)} tid={`theme-hab-${k}-${hk}`} /></Field>)}</div>}
      </div>); })}</div>
    <h4 className="ts-sub">Objets d'Accès rapide et de la une</h4>
    <Field label="Au repos"><Seg2 o={OBJ_REPOS} value={r.repos} onPick={(v) => save({ repos: v })} tid="theme-repos" /></Field>
    <button className="ts-btn ghost ts-reset" onClick={() => save({ v: {}, hab: {} })}>Revenir à la présentation d'origine</button>
  </>);
}
// l'arrivée choisie se joue tout de suite, dans l'aperçu et sur l'accueil derrière
const rejouer = () => setTimeout(() => document.querySelectorAll(".xp-c").forEach((e) => e.getAnimations().forEach((a) => { if (/^xp/.test(a.animationName || "")) { a.cancel(); a.play(); } })), 80);
// Les cartes, les objets et le rayon, chacun chez soi. Chaque choix est une vraie petite rangée, avec les œuvres de la Station.
function CartesTab({ t, set, part }) {
  const cle = t.origine || t.key || "", r = resolveBlocs(t.blocs || {}, cle, t); const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() }); const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories }); const objs = useObjs(all, cats);
  const L = useMemo(() => [...objs].sort((a, b) => !!b.cover - !!a.cover).slice(0, 5), [objs]), covers = useMemo(() => Object.fromEntries(L.map((x) => [x.id, x.cover])), [L]);
  const pose = (p) => set({ blocs: toRaw({ ...r, ...p }) }), O = part === "objets", cur = O ? r.objet : r.carte, cl = O ? "choixO" : "choix", v = O ? "tranche" : "face";
  const met = (k, x) => { pose({ [cl]: { ...r[cl], [k]: x } }); if (k === "arrivee") rejouer(); };
  const vide = !L.length && <p className="ts-hint">Les aperçus arrivent avec ta première œuvre.</p>;
  const Vues = (k, titre, o = CARTE[k].o, vv = v) => <><h4 className="ts-sub">{titre}</h4><div className={"cpo-ts" + (k === "reflet" ? " ts-anim" : "")}>{o.map(([x, l]) => <button key={x} type="button" className={"cpo-t" + (cur[k] === x ? " on" : "")} aria-pressed={cur[k] === x} onClick={() => met(k, x)} data-testid={`theme-${O ? "objet" : "carte"}-${k}-${x}`}><Mini list={L} covers={covers} look={{ ...r, [O ? "objet" : "carte"]: { ...cur, [k]: x } }} objets={O} v={vv} /><b>{l}</b></button>)}</div></>;
  const Mots = (k, titre) => <Field key={k} label={titre || CARTE[k].label}><Seg2 o={CARTE[k].o} value={cur[k]} onPick={(x) => met(k, x)} tid={`theme-${O ? "objet" : "carte"}-${k}`} /></Field>;
  const mien = cleStyle(cle, { style: r.style }, t);
  if (part === "pret") return (<><p className="ts-hint">Un style règle d'un coup les cartes, les objets et le rayon de ce thème.</p>{vide}
    <Plus L={Object.keys(STYLES_CARTE)} n={8} on={mien} mot="Tous les styles">{(K) => <div className="cpo-ts">{K.map((k) => { const l2 = resolveBlocs({ carte: { style: k } }, cle, t), on = mien === k && !Object.keys(r.choix).length; return <button key={k} type="button" className={"cpo-t" + (on ? " on" : "")} aria-pressed={on} onClick={() => pose({ style: k, choix: {}, choixO: {}, etagereMis: "", toucheMis: undefined })} data-testid={`theme-style-${k}`}><Mini list={L} covers={covers} look={l2} objets={false} /><b>{STYLES_CARTE[k].nom}</b></button>; })}</div>}</Plus>
    <button className="ts-btn ghost ts-reset" onClick={() => pose({ style: "", choix: {}, choixO: {}, etagereMis: "", toucheMis: undefined })} data-testid="theme-cartes-origine">Revenir au style du thème</button></>);
  if (part === "rayon") return (<><h4 className="ts-sub">Matière du rayon</h4>
    <div className="cpo-ts">{ETAGERES.map(([k, l]) => { const on = (r.etagere || "origine") === k; return <button key={k} type="button" className={"cpo-t" + (on ? " on" : "")} aria-pressed={on} onClick={() => pose({ etagereMis: k })} data-testid={`theme-bloc-etagere-${k}`}><span className={"ts-ray sx-exp et-" + k} inert>{["planche", "aucune"].includes(k) ? <span className={"ts-ray-n " + k} /> : <span className="nx-root xp-nr"><span className="ax-rack xp-bac" style={{ "--bh": "96px" }} /></span>}<i>{L.slice(0, 3).map((x) => (x.cover ? <img key={x.id} src={x.cover} alt="" /> : null))}</i></span><b>{l}</b></button>; })}</div>
    {r.etagere === "planche" && <Field label="Matière de la planche"><Seg2 o={PLANCHES} value={r.planche} onPick={(x) => pose({ planche: x })} tid="theme-planche" /></Field>}
    <Field label="Taille des œuvres"><Seg2 o={CARTE.taille.o} value={r.carte.taille} onPick={(x) => pose({ choix: { ...r.choix, taille: x }, choixO: { ...r.choixO, taille: x } })} tid="theme-carte-taille" /></Field></>);
  return (<div data-testid={"theme-" + part}>{vide}
    {O ? Vues("dessin", "Couleur des objets", [["nue", "Vraies couleurs"], ["signal", "Signal"]]) : Vues("dessin", "Dessin de la carte")}
    {Vues("marque", "Repère sur l'œuvre choisie")}
    {Vues("reflet", "Lumière qui passe")}
    {O && Vues("angle", "Objets vus", CARTE.angle.o, "face")}
    <Affiner>
      {!O && r.carte.dessin === "nue" && <>{Vues("matiere", "Matière du bord")}{Vues("forme", "Forme")}{Mots("contour")}</>}
      {Mots("vedette")}{Mots("fond")}{!O && Mots("miroir")}{!O && r.carte.dessin === "nue" && Mots("titre")}
      {Mots("lumiere")}{cur.lumiere !== "aucune" && <>{Mots("couleur")}{Mots("force")}</>}{!O && Mots("image")}{Mots("arrivee")}
      <Field label="Quand on touche"><Seg2 o={OBJ_SURVOL} value={r.touche} onPick={(x) => pose({ toucheMis: x, survol: x })} tid="theme-survol" /></Field>
    </Affiner></div>);
}
// Menu et Mouvement : une liste de réglages à choix
function OptsTab({ t, set, k, opts, hint }) {
  const cur = t[k] || {};
  return (<>
    <p className="ts-hint">{hint}</p>
    {Object.entries(opts).map(([ok, { label, o }]) => <Field key={ok} label={label}><Seg2 o={o} value={cur[ok]} onPick={(v) => set({ [k]: { ...cur, [ok]: v } })} tid={`theme-${k}-${ok}`} /></Field>)}
  </>);
}

// La clé du thème en cours d'édition (pour savoir quel décor est affiché maintenant)
const themeKeyOf = () => { try { return document.documentElement.getAttribute("data-theme-key") || ""; } catch (_) { return ""; } };
// Scène composée : chaque calque se règle séparément
function ComposeEditor({ L, put }) {
  const a = { ...DEFAULT_LAYERS.astre, ...(L.astre || {}) };
  const sky = L.ciel || DEFAULT_LAYERS.ciel;
  const [fam, setFam] = useState(() => DECORS.find((d) => d.id === L.decor)?.fam || "ete");
  const coll = decorList(L);
  const { data: stR } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const jm = useJournal();
  const fermes = verrouilles("fond", stR, jm); // les fonds promis à une quête pas encore finie : on les voit après la récompense
  const toggleCol = (id) => { const cur = (L.decors || []).filter((x) => x !== L.decor); put({ decors: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }); };
  return (<>
    <p className="ts-hint">Un décor peint à la main, en calques qui bougent en profondeur, ou un simple ciel en dégradé. Par-dessus : un astre et l'atmosphère. Les particules se règlent dans l'partie Effets.</p>
    <h4 className="ts-sub">Décor</h4>
    <Seg2 o={[...FAMILLES, ["", "Ciel seul"]]} value={L.decor ? fam : ""} onPick={(v) => { if (!v) put({ decor: "" }); else { setFam(v); if (!L.decor || DECORS.find((d) => d.id === L.decor)?.fam !== v) put({ decor: DECORS.find((d) => d.fam === v)?.id || "" }); } }} tid="theme-decor-fam" />
    {L.decor && <div className="ts-decors">{DECORS.filter((d) => d.fam === fam && (!fermes.has(d.id) || d.id === L.decor)).map((d) => { const inCol = coll.includes(d.id); return (
      <div key={d.id} className={"ts-decor" + (L.decor === d.id ? " on" : "") + (inCol ? " col" : "")}>
        <button onClick={() => put({ decor: d.id })} title={d.label} data-testid={`theme-decor-${d.id}`} {...pressMenu(() => ({ title: d.label, entries: [{ label: "Décor principal", onClick: () => put({ decor: d.id }) }, { label: inCol ? "Retirer de la collection" : "Ajouter à la collection", onClick: () => toggleCol(d.id) }] }))}>
          <img src={d.thumb} alt="" /><span>{d.label.split(" · ")[1] || d.label}</span>
        </button>
        {L.decor !== d.id && <button className="ts-decor-add" onClick={() => toggleCol(d.id)} title={inCol ? "Retirer de la collection" : "Ajouter à la collection du thème"} aria-label={inCol ? "Retirer de la collection" : "Ajouter à la collection"} data-testid={`theme-decor-col-${d.id}`}>{inCol ? "✓" : "+"}</button>}
      </div>); })}</div>}
    {L.decor && <>
      <h4 className="ts-sub">Collection du thème {coll.length > 1 ? `· ${coll.length} décors` : ""}</h4>
      <p className="ts-hint">Un thème peut porter plusieurs décors : touche « + » sur une miniature (ou clic droit) pour l'ajouter. Le thème garde ses couleurs, sa typo et ses blocs ; seul le décor change.</p>
      {coll.length > 1 && (() => { const now = decorNowIdx(themeKeyOf(L), L); const HEURES = ["Matin", "Journée", "Crépuscule", "Nuit"];
        const move = (i, d) => { const l = [...coll]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; put({ decor: l[0], decors: l.slice(1) }); };
        return <div className="ts-coll ord">{coll.map((id, i) => { const d = DECORS.find((x) => x.id === id); return d && (
        <span key={id} className={(i === 0 ? "on" : "") + (i === now ? " now" : "")}>
          <em className="ts-ord">{L.decorMode === "heure" ? HEURES[i % 4] : `${i + 1}`}{i === now ? " · maintenant" : ""}</em>
          <img src={d.thumb} alt="" title={d.label} onClick={() => move(i, -i)} />
          <span className="ts-ordb"><button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Plus tôt">‹</button><button onClick={() => move(i, 1)} disabled={i === coll.length - 1} aria-label="Plus tard">›</button></span>
          {i !== 0 && <button onClick={() => toggleCol(id)} aria-label={`Retirer ${d.label}`}>×</button>}</span>); })}</div>; })()}
      {coll.length > 1 && <>
        <Seg2 o={DECOR_MODES} value={L.decorMode || ""} onPick={(v) => put({ decorMode: v })} tid="theme-decor-mode" />
        {L.decorMode === "minutes" && <Range label="Changer toutes les" min={1} max={60} unit=" min" value={L.decorMin ?? 10} onChange={(v) => put({ decorMin: v })} />}
        <p className="ts-hint">{({ "": "Fixe : toujours le n° 1. Range l'ordre avec ‹ ›, ou touche une miniature pour la mettre en premier.", visite: "À chaque visite, un décor au hasard dans la collection, gardé jusqu'à la fin de la visite.", minutes: "Chaque visite commence par le n° 1, puis passe au suivant toutes les X minutes, en fondu.", heure: "Le 1er au matin, le 2e en journée, le 3e au crépuscule, le 4e la nuit." })[L.decorMode || ""]}</p>
        <label className="ts-check"><input type="checkbox" checked={L.decorPublic !== false} onChange={(e) => put({ decorPublic: e.target.checked })} data-testid="theme-decor-public" /> Le public peut choisir le décor (pastille sur l'accueil)</label>
      </>}
    </>}
    {L.decor ? <>
      <Range label="Teinte" min={0} max={360} unit="°" value={L.teinte ?? 0} onChange={(v) => put({ teinte: v })} />
      <Range label="Lumière" min={30} max={150} unit="%" value={L.lum ?? 100} onChange={(v) => put({ lum: v })} />
      <Range label="Saturation" min={0} max={180} unit="%" value={L.sat ?? 100} onChange={(v) => put({ sat: v })} />
    </> : <>
      <h4 className="ts-sub">Ciel</h4>
      {[0, 1, 2].map((i) => <Color key={i} label={["Haut", "Milieu", "Horizon"][i]} value={sky[i]} onChange={(v) => { const c = [...sky]; c[i] = v; put({ ciel: c }); }} />)}
    </>}
    <h4 className="ts-sub">Astre</h4>
    <Seg2 o={ASTRES} value={a.f} onPick={(v) => put({ astre: { ...a, f: v } })} tid="theme-astre" />
    {a.f && <><Color label="Couleur" value={a.c} onChange={(v) => put({ astre: { ...a, c: v } })} />
      <Range label="Position" value={a.x} onChange={(v) => put({ astre: { ...a, x: v } })} unit="%" />
      <Range label="Hauteur" value={a.y} onChange={(v) => put({ astre: { ...a, y: v } })} unit="%" />
      <Range label="Taille" min={30} max={420} value={a.t} onChange={(v) => put({ astre: { ...a, t: v } })} unit="px" />
      <Range label="Halo" value={a.h} onChange={(v) => put({ astre: { ...a, h: v } })} unit="%" /></>}
    <h4 className="ts-sub">Atmosphère</h4>
    {[L.decor, ...(L.decors || [])].some(vieDe) && <Range label="Mouvement du décor" value={L.vie ?? 100} onChange={(v) => put({ vie: v })} unit="%" />}
    {[["nuages", "Nuages qui passent"], ["brume", "Brume"], ["rayons", "Rayons de lumière"], ["grain", "Grain"], ["vignette", "Vignette"]].map(([k, l]) => <Range key={k} label={l} value={L[k] ?? 0} onChange={(v) => put({ [k]: v })} unit="%" />)}
  </>);
}

function BgTab({ t, sub, set }) {
  const b = t.bg || {}, r = resolveBlocs(t.blocs, t.origine || t.key, t), pose = Object.values(r.hab).some((h) => ["plein", "verre", "papier", "couleur"].includes(h.fond)), so = r.sol ?? (pose ? (r.hab.explorer?.fond === "verre" ? 80 : 90) : 0);
  return (<>
    {/* la dalle (31 déc., Brichel) : ce qui sépare le décor des rangées, de rien du tout à un fond plein */}
    <div data-testid="theme-dalle"><Range label="Opacité de la dalle" value={so} max={100} step={5} unit=" %" onChange={(v) => set({ blocs: toRaw({ ...r, sol: v }) })} /><p className="ts-hint">La dalle, c'est le fond posé derrière tes rangées. Plus elle est légère, plus ton décor se voit.</p></div>
    <div className="ts-seg ts-wrap">{[["scene", "Scène"], ["compose", "Décor"], ["gradient", "Dégradé"], ["image", "Image"], ["video", "Vidéo"]].map(([v, l]) => <button key={v} className={b.type === v ? "on" : ""} onClick={() => sub("bg", v === "compose" && !b.layers ? { type: v, layers: DEFAULT_LAYERS } : { type: v })} data-testid={`theme-bg-${v}`}>{l}</button>)}</div>
    {b.type === "scene" && <>
      <Field label="Scène animée d'un thème d'origine"><select value={b.scene || t.base} onChange={(e) => sub("bg", { scene: e.target.value })} data-testid="theme-scene">{THEMES.map((x) => <option key={x.key} value={x.key}>{x.kanji} {x.name}</option>)}</select></Field>
      <h4 className="ts-sub">Régler la scène</h4>
      {[["teinte", "Teinte", 0, 360, "°", 0], ["sat", "Saturation", 0, 200, "%", 100], ["lum", "Lumière", 30, 160, "%", 100], ["op", "Présence", 0, 100, "%", 100], ["vit", "Vitesse", 20, 300, "%", 100]].map(([k, l, mn, mx, u, d]) =>
        <Range key={k} label={l} min={mn} max={mx} unit={u} value={b.tune?.[k] ?? d} onChange={(v) => sub("bg", { tune: { ...(b.tune || {}), [k]: v } })} />)}
      {b.tune && <button className="ts-btn ghost ts-reset" onClick={() => sub("bg", { tune: undefined })}>Remettre la scène d'origine</button>}
    </>}
    {b.type === "compose" && <ComposeEditor L={{ ...DEFAULT_LAYERS, ...(b.layers || {}) }} put={(p) => sub("bg", { layers: { ...DEFAULT_LAYERS, ...(b.layers || {}), ...p } })} />}
    {b.type === "compose" && <>
      <h4 className="ts-sub">Lumière</h4>
      <p className="ts-hint">Le même décor au jour, à l'aube, à l'heure dorée ou la nuit. Pour que la Station change avec le moment de la journée, mets plusieurs décors dans la collection, en mode « Suit l'heure ».</p>
      <Seg2 o={LUM_MODES} value={t.lumiere === "heure" ? "" : t.lumiere || ""} onPick={(v) => set({ lumiere: v })} tid="theme-lumiere" />
    </>}
    {b.type === "gradient" && <>
      <div className="ts-grads">{GRADIENTS.map((g) => <button key={g.join()} style={{ background: `linear-gradient(160deg,${g.join(",")})` }} onClick={() => sub("bg", { g })} />)}</div>
      {[0, 1, 2].map((i) => <Color key={i} label={`Teinte ${i + 1}`} value={(b.g || [])[i]} onChange={(v) => { const g = [...(b.g || ["#000", "#333", "#666"])]; g[i] = v; sub("bg", { g }); }} />)}
      <Range label="Angle" value={b.angle ?? 160} max={360} unit="°" onChange={(v) => sub("bg", { angle: v })} />
    </>}
    {(b.type === "image" || b.type === "video") && <>
      <Field label={b.type === "image" ? "Lien de l'image" : "Lien vidéo (MP4 ou YouTube)"}><input value={b.url || ""} onChange={(e) => sub("bg", { url: e.target.value })} placeholder="https://…" /></Field>
      <Upload accept={b.type === "image" ? "image/*" : "video/*"} onDone={(url) => sub("bg", { url })} label={b.type === "image" ? "Importer une image" : "Importer une vidéo"} />
      {b.type === "image" && <Range label="Flou de l'image" value={b.blur ?? 0} max={30} unit="px" onChange={(v) => sub("bg", { blur: v })} />}
    </>}
    {b.type !== "scene" && <Range label="Voile sombre" value={b.dim ?? (b.type === "compose" ? 0 : 30)} max={90} unit="%" onChange={(v) => sub("bg", { dim: v })} />}
    <h4 className="ts-sub">Réaction à la souris</h4>
    <p className="ts-hint">Sur n'importe quel fond. « Profondeur » fait suivre la souris aux calques d'un décor.</p>
    <Seg2 o={SOURIS} value={t.souris} onPick={(v) => set({ souris: v })} tid="theme-souris" />
  </>);
}

function FxTab({ t, set, sub }) {
  useHiddenLib(); const [rev, setRev] = useState(false);
  return (<>
    <Color label="Couleur des effets" value={t.fx_color} onChange={(v) => set({ fx_color: v })} />
    {FX.map(([k, l]) => <HideWrap key={k} kind="fx" id={k} rev={rev} block><Range label={l} value={t.fx?.[k] || 0} onChange={(v) => sub("fx", { [k]: v })} /></HideWrap>)}
    <RevBtn kind="fx" rev={rev} setRev={setRev} />
  </>);
}

const Son = ({ on, onClick, l, d, tid }) => <button type="button" className={on ? "on" : ""} aria-pressed={!!on} onClick={onClick} data-testid={tid}><IoVolumeHighOutline size={24} aria-hidden="true" /><span><b>{l}</b>{d && <small>{d}</small>}</span></button>;
function SoundTab({ t, set, part }) {
  const [ambs, setAmbs] = useState([]);
  useHiddenLib(); const [rev, setRev] = useState(false);
  useEffect(() => { listAmbiences().then((a) => setAmbs(Array.isArray(a) ? a : a?.items || [])).catch(() => {}); }, []);
  if (part === "clavier") return (<>
    <input className="ts-try" placeholder="Tape ici pour entendre ton clavier" />
    <div className="ts-sons">{KEY_SOUNDS.map(([k, l]) => <HideWrap key={k} kind="key" id={k} rev={rev} block><Son on={t.key_sound === k} l={l} onClick={() => { set({ key_sound: k }); keySound(k, 0.6); }} tid={`theme-key-${k}`} /></HideWrap>)}{t.key_url && <Son on={t.key_sound === "file"} l="Ton fichier" onClick={() => set({ key_sound: "file" })} />}</div>
    <RevBtn kind="key" rev={rev} setRev={setRev} />
    <Upload accept="audio/*" onDone={(u) => set({ key_url: u, key_sound: "file" })} label="Importer un son de touche" /></>);
  if (part === "bruitages") return (<>
    <p className="ts-hint">Les petits sons quand on touche la Station. Touche un paquet pour l'entendre.</p>
    <div className="ts-sons">{[{ key: "auto", label: "Selon la scène", hint: "Celui qui va avec le fond" }, ...SOUND_PACKS].map((p) => <Son key={p.key} on={(t.sfx_pack || "auto") === p.key} l={p.label} d={p.hint} onClick={() => { set({ sfx_pack: p.key }); try { playUiSound("select", p.key === "auto" ? undefined : p.key); } catch (_) { /* rien */ } }} tid={`theme-sfx-${p.key}`} />)}</div>
    <Field label="Un son de clic à toi"><div className="ts-inline"><Upload accept="audio/*" onDone={(u) => set({ click_url: u })} label={t.click_url ? "Changer" : "Importer"} />{t.click_url && <button className="ts-btn ghost sm" onClick={() => set({ click_url: "" })}>Retirer</button>}</div></Field></>);
  if (part === "ambiance") return (<><p className="ts-hint">Des sons mélangés sous la musique. Tu peux en mettre plusieurs.</p><AmbientLayers t={t} set={set} /></>);
  return (<>
    <h4 className="ts-sub">L'album du thème</h4><ThemeAlbum t={t} set={set} />
    <h4 className="ts-sub">Ou une musique d'ambiance</h4>
    <select value={t.ambience_id && t.ambience_id !== "-" && !isAlbumId(t.ambience_id) ? t.ambience_id : ""} onChange={(e) => set({ ambience_id: e.target.value })} data-testid="theme-ambience">
      <option value="">Garder celle choisie par le visiteur</option>
      {ambs.map((a) => <option key={a.id} value={a.id}>{a.title || a.name || a.id}</option>)}
    </select>
    <p className="ts-hint">Les ambiances se gèrent dans Réglages › Musique de la Station.</p></>);
}

// L'album que le thème lance quand on le choisit : automatique (le lien d'origine), aucun, ou n'importe quel album
function ThemeAlbum({ t, set }) {
  useAlbumsMeta();
  const id = t.ambience_id || ""; const def = defaultAlbumForTheme(t.key); const cur = albumForTheme(t.key, t);
  const pick = (v) => set({ ambience_id: v });
  return (<>
    <div className="ts-alb">
      <button type="button" className={!id ? "on" : ""} onClick={() => pick("")} data-testid="theme-album-auto"><span className="ts-alb-c auto" style={def ? { backgroundImage: `url(${albumCover(albumOf(def))})` } : undefined}><em>Auto</em></span><small>{def ? albumOf(def)?.title : "Automatique"}</small></button>
      <button type="button" className={id === "-" ? "on" : ""} onClick={() => pick("-")} data-testid="theme-album-none"><span className="ts-alb-c none"><em>Aucun</em></span><small>Pas d'album</small></button>
      {ALBUMS_TOUS.map((a) => <button type="button" key={a.key} className={isAlbumId(id) && cur === a.key ? "on" : ""} onClick={() => pick("album:" + a.key)} data-testid={`theme-album-${a.key}`}><span className="ts-alb-c" style={{ backgroundImage: `url(${albumCover(a)})` }} /><small>{a.title}</small></button>)}
    </div>
    <p className="ts-hint">L'album part tout seul quand un visiteur choisit ce thème. « Auto » garde le lien d'origine.</p>
  </>);
}

function AmbientLayers({ t, set }) {
  const L = t.ambient || [];
  const same = (a, b) => a.id === b.id && (a.url || "") === (b.url || "");
  const has = (id) => L.find((l) => l.id === id);
  const put = (l) => set({ ambient: L.some((x) => same(x, l)) ? L.map((x) => (same(x, l) ? l : x)) : [...L, l] });
  const drop = (l) => set({ ambient: L.filter((x) => !same(x, l)) });
  return (<>
    <div className="ts-sons">{AMBIENTS.map(([id, label]) => <button key={id} className={has(id) ? "on" : ""} aria-pressed={!!has(id)} onClick={() => (has(id) ? drop(has(id)) : put({ id, vol: 0.7 }))} data-testid={`theme-amb-${id}`}><IoVolumeHighOutline size={24} aria-hidden="true" /><span><b>{label}</b></span></button>)}</div>
    {L.map((l) => (
      <div key={l.id + (l.url || "")} className="ts-amb-row">
        <span>{l.name || AMBIENTS.find((a) => a[0] === l.id)?.[1]}</span>
        <input type="range" min="0" max="1" step="0.01" value={l.vol ?? 0.7} onChange={(e) => put({ ...l, vol: +e.target.value })} />
        <button onClick={() => drop(l)} title="Retirer">×</button>
      </div>
    ))}
    <Upload accept="audio/*" onDone={(url) => put({ id: "file", url, name: "Mon son", vol: 0.7 })} label="Ajouter ton propre son d'ambiance" />
  </>);
}

function InfoTab({ t, set }) {
  return (<>
    <Field label="Phrase d'accroche"><input value={t.tagline || ""} onChange={(e) => set({ tagline: e.target.value })} /></Field>
    <Field label="Thème de base (scène et bruitages auto)"><select value={t.base} onChange={(e) => set({ base: e.target.value })}>{THEMES.map((x) => <option key={x.key} value={x.key}>{x.kanji} {x.name}</option>)}</select></Field>
    <div className="ts-seg"><button className={t.public ? "on" : ""} onClick={() => set({ public: true })} data-testid="theme-set-public">Public</button><button className={!t.public ? "on" : ""} onClick={() => set({ public: false })}>Privé</button></div>
    <p className="ts-hint">Public : les visiteurs peuvent le choisir dans la Station. Privé : visible seulement par toi.</p>
    <div className="ts-seg"><button className={t.enabled !== false ? "on" : ""} onClick={() => set({ enabled: true })}>Activé</button><button className={t.enabled === false ? "on" : ""} onClick={() => set({ enabled: false })}>Désactivé</button></div>
  </>);
}
