import { useEffect, useMemo, useRef, useState } from "react";
import { IoClose, IoAdd, IoCloudUploadOutline, IoDownloadOutline, IoCopyOutline, IoPencil, IoTrashOutline, IoEyeOutline, IoEyeOffOutline, IoGlobeOutline, IoLockClosedOutline, IoRefresh, IoEllipsisHorizontal } from "react-icons/io5";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { THEMES } from "@/lib/themes";
import { useThemeState, saveTheme, deleteTheme, setDraft, isCustomKey, newTheme, MODELES, osList, osTheme, DEFAULT_MASKED } from "@/lib/themeStore";
import ThemeEditor, { readBuiltin } from "@/components/ThemeEditor";
import { useQuery } from "@tanstack/react-query";
import { listCategories, listCreations } from "@/lib/api";
import { resolveBlocs } from "@/lib/blocs";
import { useObjs } from "@/components/nexus/HomeBlocs";
import { Mini } from "@/components/nexus/Explorer";
import { showMenu } from "@/components/atelier/ContextMenu";
import { cssVars } from "@/lib/themeStore";
import { imgSrc } from "@/lib/atelier";
import { decorOf } from "@/lib/decors";
import "@/components/themeStudio.css";

const strip = ({ updated_at, ...t }) => t;
const newKey = () => "c-" + Date.now().toString(36);
const download = (t) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(strip(t), null, 2)], { type: "application/json" })); a.download = `theme-${(t.name || t.key).replace(/\W+/g, "-").toLowerCase()}.nexustheme.json`; a.click(); };

export default function ThemeStudio({ onClose, section }) {
  const { theme, setTheme } = useApp();
  const s = useThemeState();
  const [edit, setEdit] = useState(null);
  const prev = useRef(theme);
  const file = useRef(null);
  useEffect(() => { const h = document.documentElement; h.dataset.ts = "oui"; return () => { delete h.dataset.ts; }; }, []);
  const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() }), { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories }); const objs = useObjs(all, cats);
  const L = useMemo(() => [...objs].sort((a, b) => !!b.cover - !!a.cover).slice(0, 3), [objs]), covers = useMemo(() => Object.fromEntries(L.map((x) => [x.id, x.cover])), [L]);
  const docOf = (k) => s.docs.find((d) => d.key === k);

  const open = (t) => { prev.current = theme; setDraft(t); setTheme(t.key, true); setEdit(t); };
  const create = (over = {}) => open(newTheme({ ...over, key: newKey(), public: false, enabled: true }));
  const editBuiltin = (k) => { const d = docOf(k); open(d?.colors ? { ...newTheme(d), ...d } : { ...newTheme(readBuiltin(k)), ...(d || {}), key: k, base: k }); };
  const close = (saved) => { setDraft(null); if (!saved) setTheme(prev.current, true); else if (edit?.key) setTheme(edit.key); setEdit(null); };
  const upsert = async (t) => { try { await saveTheme(t); } catch (_) { toast.error("Enregistrement impossible"); } };
  const flag = (k, patch) => upsert({ ...(docOf(k) || { key: k }), ...patch });
  const dup = (k) => { const d = docOf(k); const src = d?.colors ? d : { ...readBuiltin(k), base: k }; const t = isCustomKey(k) ? d : THEMES.find((x) => x.key === k); create({ ...strip(src), origine: src.origine || k, name: `${(d || t).name} (copie)`, kanji: d?.kanji || t?.kanji }); };
  const exp = (k) => { const d = docOf(k); download(d?.colors ? d : { ...newTheme(readBuiltin(k)), ...(d || {}), key: k, base: k, name: THEMES.find((x) => x.key === k)?.name }); };
  const imp = async (f) => {
    try { const t = JSON.parse(await f.text()); if (!t.colors) throw new Error(); await saveTheme({ ...newTheme(t), ...t, key: newKey(), public: false }); toast.success(`Thème « ${t.name} » importé`); }
    catch (_) { toast.error("Fichier de thème invalide"); }
  };
  const editOs = (k) => { const d = docOf(k); open({ ...newTheme(osTheme(k)), ...osTheme(k), ...(d || {}), key: k }); };
  // Supprimer un thème d'origine (Nexus OS ou classique) : il quitte toutes les listes, la Corbeille le garde pour le remettre
  const nameOf = (k) => docOf(k)?.name || osList(s).find((t) => t.key === k)?.name || THEMES.find((t) => t.key === k)?.name || k;
  const drop = async (k) => { if (!window.confirm(`Supprimer « ${nameOf(k)} » ? Il disparaît des listes de la Station. Tu pourras le remettre depuis la Corbeille, en bas de cette liste.`)) return;
    await flag(k, { deleted: true, enabled: false }); if (theme === k) setTheme(osList(s).find((t) => t.key !== k && !t.deleted)?.key || "abysse"); toast.success(`« ${nameOf(k)} » supprimé`); };
  const restore = async (k) => { await flag(k, { deleted: false, enabled: true }); toast.success(`« ${nameOf(k)} » remis`); };
  // Supprimer définitivement (depuis la Corbeille) : il ne revient plus, nulle part
  const purge = async (k) => { if (!window.confirm(`Supprimer « ${nameOf(k)} » définitivement ? Il ne pourra plus être remis.`)) return; await flag(k, { deleted: true, enabled: false, purged: true }); toast.success(`« ${nameOf(k)} » supprimé définitivement`); };
  const isGone = (k) => !!docOf(k)?.deleted;
  const del = async (k) => { if (!window.confirm(isCustomKey(k) ? "Supprimer définitivement ce thème ?" : "Revenir à la version d'origine ?")) return; if (theme === k && isCustomKey(k)) setTheme("abysse"); await deleteTheme(k); };

  // « Modifier Tengoku », depuis la barre du haut : le thème en cours s'ouvre tout de suite, et l'on revient à la Station en sortant
  const direct = section === "editer", ouvert = useRef(false);
  useEffect(() => { if (!direct || ouvert.current) return; ouvert.current = true; const d = docOf(theme); if (isCustomKey(theme) && d) open({ ...newTheme(d), ...d }); else if (osList(s).some((t) => t.key === theme)) editOs(theme); else editBuiltin(theme); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (edit) return <ThemeEditor section={direct ? undefined : section} initial={edit} onCancel={() => { close(false); if (direct) onClose(); }} onSaved={async (t) => { await upsert(t); toast.success("Thème enregistré"); close(true); if (direct) onClose(); }} />;

  const customs = s.docs.filter((d) => isCustomKey(d.key));
  return (
    <aside className="ts-panel" data-testid="theme-studio">
      <header className="ts-head">
        <h2>Éditeur de thème</h2>
        <button className="ts-x" onClick={onClose} aria-label="Fermer" data-testid="theme-studio-close"><IoClose size={26} /></button>
      </header>
      <div className="ts-scroll">
        <p className="ts-hint">À quoi ressemble ta Station. Tes rangées ne bougent pas : elles se règlent dans <button type="button" className="ts-lien" onClick={() => { onClose(); window.dispatchEvent(new Event("nx-composer")); }}>Composer</button>.</p>
        <div className="ts-actions">
          <button className="ts-btn" onClick={() => create()} data-testid="theme-new"><IoAdd size={22} /> Nouveau thème</button>
          <button className="ts-btn ghost" onClick={() => file.current?.click()} data-testid="theme-import"><IoCloudUploadOutline size={20} /> Importer</button>
          <input ref={file} hidden type="file" accept=".json,application/json" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) imp(f); }} />
        </div>
        <h3>Tes créations</h3>
        {!customs.length && <p className="ts-empty">Aucun thème perso. Pars de zéro, d'un modèle ou copie un thème d'origine.</p>}
        <div className="ths">{customs.map((d) => <Row L={L} covers={covers} key={d.key} t={d} doc={d} on={theme === d.key} acts={{ apply: () => setTheme(d.key), edit: () => open({ ...newTheme(d), ...d }), dup: () => dup(d.key), flag, exp: () => exp(d.key), del: () => del(d.key) }} />)}</div>
        <h3>Les thèmes de la Station</h3>
        <div className="ths">{osList(s).filter((t) => !t.deleted).map((t) => <Row L={L} covers={covers} key={t.key} t={t} doc={docOf(t.key)} on={theme === t.key} os acts={{ drop: () => drop(t.key), apply: () => setTheme(t.key), edit: () => editOs(t.key), dup: () => create({ ...strip(osTheme(t.key)), origine: t.key, key: undefined, name: `${t.name} (copie)` }), flag, exp: () => download({ ...osTheme(t.key), ...(docOf(t.key) || {}) }), del: () => del(t.key) }} />)}</div>
        <h3>Modèles, pour démarrer un thème à toi</h3>
        <div className="ths">{MODELES.map((p) => <button key={p.key} type="button" className="tht tht-v tht-m" onClick={() => create({ ...p, origine: p.key, key: undefined, from: undefined })} data-testid={`theme-preset-${p.key}`}><VueTheme cle={p.key} def={p} L={L} covers={covers} /><span className="tht-n"><b>{p.name}</b><small>{p.tagline}</small></span></button>)}</div>
        <h3>Les anciens thèmes</h3>
        <div className="ths">{THEMES.filter((t) => !isGone(t.key)).map((t) => <Row L={L} covers={covers} key={t.key} t={t} doc={docOf(t.key)} on={theme === t.key} builtin acts={{ drop: () => drop(t.key), apply: () => setTheme(t.key), edit: () => editBuiltin(t.key), dup: () => dup(t.key), flag, exp: () => exp(t.key), del: () => del(t.key) }} />)}</div>
        {s.docs.some((d) => d.deleted && !d.purged) && <>
          <h3>Corbeille</h3>
          {s.docs.filter((d) => d.deleted && !d.purged).map((d) => <div key={d.key} className="ts-row off" data-testid={`theme-gone-${d.key}`} onContextMenu={(e) => { e.preventDefault(); restore(d.key); }}>
            <div className="ts-info"><b>{nameOf(d.key)}</b><small>supprimé</small></div>
            <div className="ts-ra"><button onClick={() => restore(d.key)} title="Remettre" data-testid={`theme-restore-${d.key}`}><IoRefresh size={14} /> Remettre</button><button onClick={() => purge(d.key)} title="Supprimer définitivement" data-testid={`theme-purge-${d.key}`}><IoTrashOutline size={14} /> Supprimer définitivement</button></div>
          </div>)}
        </>}
      </div>
    </aside>
  );
}

// Un thème en grand : son vrai fond, et une vraie petite rangée avec ses cartes à lui. L'aperçu se construit quand il approche de l'écran.
export function VueTheme({ cle, def, L, covers }) {
  const ref = useRef(null), [la, setLa] = useState(false);
  useEffect(() => { const e = ref.current; if (!e || !("IntersectionObserver" in window)) { setLa(true); return undefined; } const o = new IntersectionObserver((E) => { if (E.some((x) => x.isIntersecting)) { setLa(true); o.disconnect(); } }, { rootMargin: "300px" }); o.observe(e); return () => o.disconnect(); }, []);
  const look = useMemo(() => resolveBlocs(def?.blocs || {}, def?.origine || cle, def), [def, cle]);
  const b = def?.bg || {}, ly = b.layers || {}, d = b.type === "compose" && decorOf(ly.decor);
  const fond = d ? `url(${JSON.stringify(d.thumb)})` : b.type === "image" && b.url ? `url(${JSON.stringify(imgSrc(b.url))})` : b.type === "gradient" ? `linear-gradient(${b.angle ?? 160}deg,${(b.g || []).join(",")})` : "radial-gradient(120% 90% at 75% 0,color-mix(in srgb,var(--brand) 42%,transparent),transparent),radial-gradient(90% 90% at 0 100%,color-mix(in srgb,var(--brand-2) 26%,transparent),transparent)";
  return <span className="thv" ref={ref} {...(def?.colors ? {} : { "data-theme": cle })} style={def?.colors ? cssVars(def) : undefined}>{la && <><i style={{ backgroundImage: fond }} />{L.length > 0 && <Mini list={L} covers={covers} look={look} objets={false} />}</>}</span>;
}
function Row({ t, doc, on, builtin, os, acts, L, covers }) {
  const enabled = builtin ? (doc ? doc.enabled !== false && (doc.enabled === true || !DEFAULT_MASKED.includes(t.key)) : !DEFAULT_MASKED.includes(t.key)) : doc?.enabled !== false;
  const pub = builtin || os ? doc?.public !== false : !!doc?.public, touche = (builtin || os) && (doc?.colors || doc?.blocs);
  const def = useMemo(() => (os ? { ...osTheme(t.key), ...(doc || {}) } : doc?.colors ? doc : null), [os, t.key, doc]);
  const plus = (e) => { const q = e.currentTarget.getBoundingClientRect(); showMenu(q.left, q.bottom + 6, [
    { label: "Copier ce thème", icon: <IoCopyOutline size={18} />, onClick: acts.dup },
    { label: enabled ? "Masquer des listes" : "Remettre dans les listes", icon: enabled ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />, onClick: () => acts.flag(t.key, { enabled: !enabled }) },
    { label: pub ? "Rendre privé" : "Rendre public", icon: pub ? <IoLockClosedOutline size={18} /> : <IoGlobeOutline size={18} />, onClick: () => acts.flag(t.key, { public: !pub }) },
    { label: "Exporter en fichier", icon: <IoDownloadOutline size={18} />, onClick: acts.exp }, "-",
    ...((builtin || os) && (doc?.colors || doc?.blocs) ? [{ label: "Revenir à l'original", icon: <IoRefresh size={18} />, onClick: acts.del }] : []),
    { label: "Supprimer", icon: <IoTrashOutline size={18} />, danger: true, onClick: builtin || os ? acts.drop : acts.del },
  ], doc?.name || t.name); };
  return (
    <div className={"tht" + (on ? " on" : "") + (enabled ? "" : " off")} data-testid={`theme-row-${t.key}`}>
      <button type="button" className="tht-v" onClick={acts.apply} aria-pressed={on} data-testid={`theme-apply-${t.key}`}><VueTheme cle={t.key} def={def} L={L} covers={covers} />
        <span className="tht-n"><b>{doc?.name || t.name}</b><small>{[on && "En place", !enabled && "Masqué", !pub && "Privé", touche && "Retouché"].filter(Boolean).join(", ") || " "}</small></span></button>
      <div className="tht-b"><button type="button" onClick={acts.edit} data-testid={`theme-edit-${t.key}`}><IoPencil size={19} aria-hidden="true" />Modifier</button><button type="button" className="tht-p" onClick={plus} aria-label={`Autres actions pour ${doc?.name || t.name}`} data-testid={`theme-plus-${t.key}`}><IoEllipsisHorizontal size={24} /></button></div>
    </div>
  );
}
