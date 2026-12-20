import { useEffect, useRef, useState } from "react";
import { useSel, SelBtn, BulkBar } from "@/components/atelier/Bulk";
import { IoAdd, IoTrashOutline, IoPlay, IoContractOutline, IoCloudUploadOutline, IoOpenOutline, IoClose, IoListOutline, IoArrowUp, IoArrowDown, IoCreateOutline, IoLinkOutline, IoLogoYoutube, IoRefresh } from "react-icons/io5";
import { toast } from "sonner";
import { DEFAULT_APPS, toEmbed, popOut } from "@/lib/embed";
import { atelierApi } from "@/lib/atelier";
import { EmbedFrame } from "@/components/atelier/AppScreens";
import { YtSearch, ContinueRow } from "@/components/atelier/SalonExtras";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { addShortcut, appShortcut } from "@/components/atelier/Shortcuts";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import Videotheque from "@/components/atelier/Videotheque";

// Mode d'ouverture choisi par app (intégré / fenêtre / onglet), mémorisé en local — tu choisis, et tu changes quand tu veux.
const AMODE_KEY = "nexus-app-mode";
const loadModes = () => { try { return JSON.parse(localStorage.getItem(AMODE_KEY) || "{}"); } catch { return {}; } };
const MODE_LABEL = { embed: "INTÉGRÉ ▣", popup: "FENÊTRE ↗", tab: "ONGLET ⤢" };

// Le Bureau : tes applications et un lanceur universel. Chaque app s'ouvre comme TU veux (intégré, fenêtre, onglet).
export function BureauView({ at, launch }) {
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null); // {id?, title, url, color, mode}
  const [modes, setModes] = useState(loadModes);
  const custom = at.links.filter((l) => l.kind === "app");
  const hidden = at.config.hidden_apps || [];
  const setMode = (key, m) => { const n = { ...modes, [key]: m }; setModes(n); try { localStorage.setItem(AMODE_KEY, JSON.stringify(n)); } catch (_) {} };
  const smart = (url) => { const e = toEmbed(url); return e && !e.blocked && !e.maybe ? "embed" : "popup"; }; // par défaut : intègre seulement si c'est sûr, sinon fenêtre (pas de page morte)
  const modeOf = (a) => modes[a.key] || smart(a.url);
  const openWith = (a, m) => {
    if (m === "tab") return window.open(a.url, "_blank", "noopener");
    if (m === "embed") { const e = toEmbed(a.url); if (e?.blocked) { toast.message("Ce service bloque l'intégration — ouvert en fenêtre"); return popOut(a.url, "nexus-" + a.key); } return launch({ title: a.title, url: a.url }); }
    return popOut(a.url, "nexus-" + a.key);
  };
  const removeApp = async (a) => {
    if (!(await labConfirm(`Retirer « ${a.title} » du bureau ?`))) return;
    if (a.custom) await at.removeLink(a.custom.id); else await at.saveConfig({ hidden_apps: [...hidden, a.key] });
    toast.success(`${a.title} retiré du bureau`);
  };
  const save = async () => {
    if (!form.title.trim() || !/^https?:\/\//.test(form.url)) return toast.error("Nom et lien https:// requis");
    const doc = await at.saveLink({ id: form.id, title: form.title.trim(), url: form.url.trim(), color: form.color, kind: "app" });
    if (doc?.id && form.mode && form.mode !== "auto") setMode(doc.id, form.mode);
    setForm(null); toast.success(form.id ? "App modifiée" : "App ajoutée");
  };
  return (
    <section className="at-view" data-testid="atelier-bureau">
      <header className="at-head"><p className="at-eyebrow mono">// BUREAU NUMÉRIQUE</p><h1>Tes outils, à bord</h1><p className="at-sub">Colle n'importe quel lien. Pour chaque app tu choisis comment elle s'ouvre : intégrée dans la Station, en fenêtre à côté, ou dans un onglet — et tu peux changer d'avis (clic droit sur la tuile, ou le crayon).</p></header>
      <form className="at-capture" onSubmit={(e) => { e.preventDefault(); const u = q.trim(); if (u) { openWith({ title: "Lien", url: u, key: "launch" }, smart(u)); setQ(""); } }}>
        <textarea rows={1} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.form.requestSubmit(); } }} placeholder="Colle un lien à ouvrir dans la Station…" data-testid="atelier-bureau-launch" />
        <button className="at-btn" type="submit"><IoPlay size={14} /> Ouvrir</button>
      </form>
      <div className="at-apps">
        {[...DEFAULT_APPS.filter((a) => !hidden.includes(a.key)), ...custom.map((l) => ({ key: l.id, title: l.title, url: l.url, color: l.color || "var(--brand)", k: l.title[0], custom: l }))].map((a) => {
          const m = modeOf(a);
          const editApp = () => setForm({ id: a.custom.id, title: a.custom.title, url: a.custom.url, color: a.custom.color || "#ffb340", mode: modes[a.key] || "auto" });
          const menu = () => ({ title: a.title, entries: [
            { id: "embed", label: "Intégré ▣" + (m === "embed" ? "  ✓" : ""), onClick: () => { setMode(a.key, "embed"); openWith(a, "embed"); } },
            { id: "popup", label: "Fenêtre ↗" + (m === "popup" ? "  ✓" : ""), onClick: () => { setMode(a.key, "popup"); openWith(a, "popup"); } },
            { id: "tab", label: "Onglet ⤢" + (m === "tab" ? "  ✓" : ""), onClick: () => { setMode(a.key, "tab"); openWith(a, "tab"); } },
            "-",
            ...(a.custom ? [{ id: "edit", label: "Modifier (titre, lien…)", onClick: editApp }] : []),
            { id: "shortcut", label: "Ajouter aux raccourcis", onClick: () => addShortcut(at, appShortcut(a)) },
            { id: "remove", label: "Retirer du bureau", danger: true, onClick: () => removeApp(a) },
          ] });
          return (
            <div key={a.key} className="at-app-tile" style={{ "--c": a.color }} role="button" tabIndex={0} onClick={() => openWith(a, m)} onKeyDown={(e) => e.key === "Enter" && openWith(a, m)} data-testid={`atelier-app-${a.key}`} {...pressMenu(menu)}>
              <span className="ico">{a.k}</span><b>{a.title}</b>
              <small className="mono">{MODE_LABEL[m]}</small>
              {a.tip && <em>{a.tip}</em>}
              {a.custom && <button className="rm edit" onClick={(e) => { e.stopPropagation(); editApp(); }} aria-label="Modifier" title="Modifier (titre, lien)" data-testid={`atelier-app-edit-${a.key}`}><IoCreateOutline size={13} /></button>}
              <button className="rm" onClick={(e) => { e.stopPropagation(); removeApp(a); }} aria-label="Retirer" title="Retirer du bureau" data-testid={`atelier-app-remove-${a.key}`}><IoTrashOutline size={13} /></button>
            </div>
          );
        })}
        <button className="at-app-tile add" onClick={() => setForm({ title: "", url: "", color: "#ffb340", mode: "auto" })} data-testid="atelier-app-add"><span className="ico"><IoAdd size={22} /></span><b>Ajouter une app</b></button>
      </div>
      {hidden.length > 0 && <button className="at-btn ghost at-restore" onClick={() => at.saveConfig({ hidden_apps: [] })} data-testid="atelier-apps-restore">Réafficher les {hidden.length} app{hidden.length > 1 ? "s" : ""} retirée{hidden.length > 1 ? "s" : ""}</button>}
      {form && (
        <div className="at-panel at-inline" data-testid="atelier-app-form">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nom" />
          <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://…" style={{ flex: 1 }} data-testid="atelier-app-url" />
          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} aria-label="Mode d'ouverture" data-testid="atelier-app-mode">
            <option value="auto">Auto</option>
            <option value="embed">Intégré ▣</option>
            <option value="popup">Fenêtre ↗</option>
            <option value="tab">Onglet ⤢</option>
          </select>
          <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
          <button className="at-btn" onClick={save} data-testid="atelier-app-save">{form.id ? "Enregistrer" : "Ajouter"}</button>
          <button className="at-btn ghost" onClick={() => setForm(null)}>Annuler</button>
        </div>
      )}
    </section>
  );
}

const ytThumb = (url = "") => { const y = (url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1]; return y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : ""; };

// Playlists + ordre des rubriques persistés en local (le backend distant ne stocke pas encore ces champs).
const PL_KEY = "nexus-playlists";
const ORDER_KEY = "nexus-salon-order";
const DEFAULT_ORDER = ["playlists", "watch", "video", "listen", "integrations"];
const loadPls = (fallback) => { try { const v = JSON.parse(localStorage.getItem(PL_KEY) || "null"); if (Array.isArray(v)) return v; } catch (_) {} return Array.isArray(fallback) ? fallback : []; };
const loadOrder = () => { try { const v = JSON.parse(localStorage.getItem(ORDER_KEY) || "null"); if (Array.isArray(v)) return [...v.filter((k) => DEFAULT_ORDER.includes(k)), ...DEFAULT_ORDER.filter((k) => !v.includes(k))]; } catch (_) {} return DEFAULT_ORDER; };

// YouTube → Salon : une playlist YouTube synchronisée. Tu enregistres une vidéo dans ta playlist « Station »
// (depuis l'appli YouTube, un appui) ; en ouvrant le Salon, elle y est déjà, avec son titre, dans une playlist du même nom.
function YtSync({ at, onPlaylists }) {
  const sync = at.config?.yt_sync;
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false); const [st, setSt] = useState(sync || null);
  const run = async (body, quiet) => {
    setBusy(true);
    try {
      const r = await atelierApi.ytSync(body); await at.reload(); const cfg = await atelierApi.config(); onPlaylists(cfg.playlists || []); setSt(cfg.yt_sync || null);
      if (!quiet || r.added) toast.success(r.added ? `${r.added} nouvelle${r.added > 1 ? "s" : ""} vidéo${r.added > 1 ? "s" : ""} de « ${r.name} »` : `« ${r.name} » est à jour`);
      setUrl("");
    } catch (e) { if (!quiet) toast.error(e?.response?.data?.detail || "Synchronisation impossible"); }
    finally { setBusy(false); }
  };
  // en ouvrant le Salon : une synchro discrète si la dernière date de plus de 10 minutes
  useEffect(() => { if (sync?.list && (!sync.last || Date.now() - new Date(sync.last).getTime() > 10 * 60 * 1000)) run({}, true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = async () => { if (!(await labConfirm("Arrêter la synchronisation ? Les vidéos déjà ajoutées restent dans le Salon."))) return; await atelierApi.ytUnsync(); setSt(null); toast.success("Synchronisation arrêtée"); };
  if (st?.list) return (
    <div className="sx-ytsync on" data-testid="salon-ytsync">
      <IoLogoYoutube size={20} />
      <span><b>Synchronisé avec « {st.name} »</b><small className="mono">{st.count || 0} VIDÉOS · {st.last ? "VÉRIFIÉ À " + new Date(st.last).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}</small></span>
      <button className="at-btn" onClick={() => run({}, false)} disabled={busy} data-testid="salon-ytsync-now"><IoRefresh size={14} /> {busy ? "…" : "Synchroniser"}</button>
      <button className="at-btn ghost" onClick={stop}>Arrêter</button>
    </div>
  );
  return (
    <form className="sx-ytsync" onSubmit={(e) => { e.preventDefault(); if (url.trim()) run({ list: url.trim() }, false); }} data-testid="salon-ytsync">
      <IoLogoYoutube size={20} />
      <span><b>Une playlist YouTube qui remplit le Salon toute seule</b><small>Crée une playlist « Station » (non répertoriée) et enregistre-y tes vidéos. Colle son lien une fois : chaque nouvelle vidéo arrive ici avec son titre. (« À regarder plus tard » est privée : YouTube ne la montre à aucune application.)</small></span>
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/playlist?list=…" data-testid="salon-ytsync-url" />
      <button className="at-btn" type="submit" disabled={busy || !url.trim()} data-testid="salon-ytsync-go">{busy ? "…" : "Synchroniser"}</button>
      <button className="at-btn ghost" type="button" disabled={busy || !url.trim()} onClick={() => run({ list: url.trim(), keep: false }, false)} title="Importe toutes les vidéos d'une playlist, sans la suivre ensuite">Importer une fois</button>
    </form>
  );
}

// 20 déc. : la Vidéothèque (façon Canal+) remplace l'ancien Salon ; la synchronisation YouTube y vit dans « + »
export function SalonView(props) { return <Videotheque {...props} YtSync={YtSync} />; }
