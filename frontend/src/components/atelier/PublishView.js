import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCloudUploadOutline, IoJournalOutline, IoEyeOutline, IoOpenOutline, IoRefresh, IoDownloadOutline, IoLinkOutline, IoBookOutline, IoFilmOutline, IoImageOutline, IoSparklesOutline, IoCreateOutline, IoDiscOutline, IoAdd } from "react-icons/io5";
import { getCreation, getJournalEntry, listJournal, listCreations, listCategories } from "@/lib/api";
import { Face } from "@/components/atelier/AlexCore";
import { useObjs } from "@/components/nexus/HomeBlocs";
import ChapterQuickEdit from "@/components/nexus/ChapterQuickEdit";
import JournalOverlay from "@/components/journal/JournalOverlay";
import { isOeuvre, stripHtml } from "@/lib/atelier";
import { pressMenu, showMenu } from "@/components/atelier/ContextMenu";
import { askPublish, goStation, oeuvreFromCreation } from "@/components/atelier/StationLink";
import { canPublish } from "@/components/atelier/itemActions";
import { relLabel, syncState, SYNC_LABEL, republish, pullRemote, stationUrl, linkFromChapter, linkFromEntry } from "@/lib/publish";
import { msChapters, msSaveNode } from "@/components/atelier/Manuscrit";
import "@/components/atelier/station.css";
import "@/components/atelier/publishView.css";

/*
  Le panneau de publication : tout ce qui relie l'atelier à la station, au même endroit.
  - À traiter : ce qui a bougé depuis la publication (dans l'atelier, en ligne, ou les deux), réglé en un geste.
  - Œuvres : reliées à leur création ou pas encore.
  - En ligne : chaque élément publié, rangé par création puis le journal, avec son état.
  - Prêts à partir : les documents des œuvres reliées qui ne sont pas encore en ligne.
*/
const pubsOf = (it) => [it.fields?.published && { it, p: it.fields.published }, it.fields?.published_j && { it, p: it.fields.published_j }].filter(Boolean);
// le voyant : l'état d'un coup d'œil (vert à jour, ambre à traiter, rouge en conflit, bleu programmé, gris rien d'ici, éteint pas reliée)
const LV = { ok: "À jour", todo: "Retouché", alert: "Modifié en ligne", sched: "Programmé", idle: "Hors atelier", off: "Pas reliée", wait: "Lecture…" };
const lvOfRow = (x) => (x.st === "?" ? "wait" : x.st === "local" ? "todo" : ["remote", "both", "gone"].includes(x.st) ? "alert" : x.p.release_at && new Date(x.p.release_at) > new Date() ? "sched" : "ok");
const lvOfRows = (rs) => (!rs.length ? "idle" : ["alert", "todo", "wait", "sched"].find((l) => rs.some((x) => lvOfRow(x) === l)) || "ok");
// un témoin de vaisseau : bague vissée, verre bombé, ampoule allumée ou éteinte (les couleurs du métal suivent le thème)
const Led = ({ l, big }) => <i className={"pbx-lamp l-" + l + (big ? " big" : "")} aria-hidden="true"><i /></i>;
// la petite plaque gravée sous un témoin
const Plate = ({ children, l }) => <span className={"pbx-plate mono" + (l ? " l-" + l : "")}>{children}</span>;
const FIC = { serie: IoFilmOutline, film: IoFilmOutline, court: IoFilmOutline, livre: IoBookOutline, bd: IoImageOutline, autre: IoSparklesOutline };
const JIC = { vhs: IoFilmOutline, cassette: IoFilmOutline, vinyle: IoDiscOutline, codex: IoSparklesOutline };
const norm = (t) => String(t || "").toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const OEF = { serie: "vhs", film: "vhs", court: "vhs", livre: "livre", bd: "livre", autre: "livre" };
const where = (p, cTitle) => (p.target === "journal" ? "JOURNAL DE BORD" : `${p.unit === "episodes" ? "ÉP." : "CH."} ${(p.index ?? 0) + 1}${cTitle ? ` · ${cTitle.toUpperCase()}` : ""}${p.release_at && new Date(p.release_at) > new Date() ? ` · SORTIE ${relLabel(p.release_at).toUpperCase()}` : ""}`);

function Fiche({ children, onClose }) {
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  return createPortal(<div className="st-dlg-wrap" onClick={onClose} data-testid="pub-fiche"><div className="pbx-fiche" role="dialog" aria-label="Fiche de la création" onClick={(e) => e.stopPropagation()}><button className="at-icon pbx-fx" onClick={onClose} aria-label="Fermer">×</button>{children}</div></div>, document.querySelector(".at-root") || document.body);
}

export default function PublishView({ at, go, open }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState("");
  const oeuvres = at.items.filter(isOeuvre);
  // les chapitres des manuscrits : publiés par la même fenêtre, suivis ici comme le reste (leur brouillon s'ouvre dans le Manuscrit)
  const all = at.allItems || at.items;
  const msChs = useMemo(() => { const sc = new Map(all.filter((i) => i.kind === "scene" && i.fields?.ms).map((i) => [i.id, i]));
    return at.items.filter((i) => i.kind === "document" && i.fields?.manuscrit && i.fields.manuscrit.kind !== "scenario").flatMap((ms) => msChapters(ms, sc)); }, [all, at.items]); // eslint-disable-line react-hooks/exhaustive-deps
  const pubs = useMemo(() => [...at.items.flatMap(pubsOf), ...msChs.flatMap((x) => pubsOf(x.it))], [at.items, msChs]);
  const isMs = (it) => !!it.ms;
  const virtOf = (it) => ({ it, save: msSaveNode(at, it.ms.id), creation_id: it.ms.fields.manuscrit.creation_id || "", rating: it.ms.fields.manuscrit.rating ? { rating: it.ms.fields.manuscrit.rating, topics: it.ms.fields.manuscrit.ratingTopics || [], blur: !!it.ms.fields.manuscrit.ratingBlur } : null });
  const ask = (it, dest) => (isMs(it) ? askPublish(it.id, dest, virtOf(it)) : askPublish(it.id, dest));
  const openIt = (it) => (isMs(it) ? go({ name: "manuscrit", id: it.ms.id, ch: String(it.id).replace(/^msch-/, "") }) : open(it.id));
  const cids = useMemo(() => [...new Set([...oeuvres.map((o) => o.fields?.creation_id), ...pubs.filter((x) => x.p.target === "chapter").map((x) => x.p.creation_id)].filter(Boolean))].sort(), [oeuvres, pubs]);
  const eids = useMemo(() => [...new Set(pubs.filter((x) => x.p.target === "journal").map((x) => x.p.entry_id))].sort(), [pubs]);
  // ce qui est en ligne, lu sur la station (une lecture par création, une par entrée du journal)
  const { data: R = { c: {}, e: {} }, isFetching, refetch } = useQuery({
    queryKey: ["pub-panel", cids.join(","), eids.join(",")],
    queryFn: async () => {
      const c = {}; const e = {};
      await Promise.all([
        ...cids.map(async (id) => { try { c[id] = await getCreation(id); } catch (err) { c[id] = err?.response?.status === 404 ? null : undefined; } }),
        ...eids.map(async (id) => { try { e[id] = await getJournalEntry(id); } catch (err) { e[id] = err?.response?.status === 404 ? null : undefined; } }),
      ]);
      return { c, e };
    },
    staleTime: 15000,
  });
  const remoteOf = (p) => {
    if (p.target === "journal") return R.e[p.entry_id];
    const c = R.c[p.creation_id]; if (c === undefined) return undefined; if (c === null) return null;
    return (c[p.unit || "chapters"] || []).find((x) => x.id === p.chapter_id) || null;
  };
  const rows = pubs.map((x) => ({ ...x, st: isFetching && !R.c[x.p.creation_id] && !R.e[x.p.entry_id] ? "?" : syncState(x.it, x.p, remoteOf(x.p)) }));
  const todo = rows.filter((x) => ["local", "remote", "both", "gone"].includes(x.st));
  const linkedOf = (it) => at.items.find((o) => o.id === it.fields?.oeuvre_id)?.fields?.creation_id;
  const ready = [...at.items.filter((it) => canPublish(it) && !it.fields?.published && !it.fields?.published_j && linkedOf(it) && stripHtml(it.content || "").trim()),
    ...msChs.map((x) => x.it).filter((it) => it.ms.fields.manuscrit.creation_id && !it.fields.published && !it.fields.published_j && stripHtml(it.content || "").trim())];
  const linked = oeuvres.filter((o) => o.fields?.creation_id);
  const reload = () => { refetch(); qc.invalidateQueries({ queryKey: ["creation-atelier"] }); qc.invalidateQueries({ queryKey: ["journal"] }); };

  const run = async (key, fn, ok) => { setBusy(key); try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(e?.response?.data?.detail || "Action impossible"); } setBusy(""); };
  const doRepublish = (x) => run(x.it.id + x.p.target, () => republish(at, x.it, x.p, isMs(x.it) ? msSaveNode(at, x.it.ms.id) : undefined), x.p.target === "journal" ? "Entrée du journal mise à jour" : `${x.p.unit === "episodes" ? "Épisode" : "Chapitre"} ${(x.p.index ?? 0) + 1} mis à jour`);
  const doPull = (x) => run(x.it.id + x.p.target, () => pullRemote(at, x.it, x.p), "Version en ligne récupérée dans le brouillon");
  const forget = (x) => (isMs(x.it) ? msSaveNode(at, x.it.ms.id) : at.saveItem)({ ...x.it, fields: { ...x.it.fields, [x.p.target === "journal" ? "published_j" : "published"]: null } }).then(() => toast.success("Lien oublié (rien n'a changé en ligne)"));
  const rowMenu = (x) => ({ title: x.it.title, entries: [
    { id: "open", label: isMs(x.it) ? "Ouvrir dans le Manuscrit" : "Ouvrir le brouillon", icon: <IoOpenOutline size={14} />, onClick: () => openIt(x.it) },
    { id: "see", label: "Voir sur la Station (quitte l’atelier)", icon: <IoEyeOutline size={14} />, onClick: () => goStation(stationUrl(x.p)) },
    { id: "re", label: x.p.target === "journal" ? "Republier dans le journal…" : "Republier le chapitre…", icon: <IoCloudUploadOutline size={14} />, onClick: () => ask(x.it, x.p.target) },
    ...((x.st === "remote" || x.st === "both") && !isMs(x.it) ? [{ id: "pull", label: "Récupérer la version en ligne", icon: <IoDownloadOutline size={14} />, onClick: () => doPull(x) }] : []),
    "-",
    { id: "forget", label: "Oublier le lien (garder en ligne)", danger: true, onClick: () => forget(x) },
  ] });
  const cTitle = (id) => R.c[id]?.title || "";
  // l'étagère : chaque création de la Station reliée à l'atelier, sous la forme de son objet, avec son voyant
  const { data: allC = [] } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations() });
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const objs = useObjs(allC, cats); const objOf = (cid) => objs.find((o) => o.id === cid);
  const ORD = { alert: 0, todo: 1, wait: 2, sched: 3, ok: 4, idle: 5 };
  const shelf = useMemo(() => [...new Set([...allC.map((c) => c.id), ...cids])].map((cid) => {
    const rs = rows.filter((x) => x.p.target === "chapter" && x.p.creation_id === cid); const o = oeuvres.find((w) => w.fields?.creation_id === cid); const c = R.c[cid]; const lc = allC.find((x) => x.id === cid);
    const linkedHere = !!o || rs.length > 0;
    const lv = c === null ? "alert" : !linkedHere ? "idle" : isFetching && c === undefined ? "wait" : lvOfRows(rs);
    return { k: cid, cid, o, b: objOf(cid) || { id: cid, title: c?.title || lc?.title || o?.title || "…", format: "livre", emblem: (c?.title || lc?.title || o?.title || "·").trim()[0].toUpperCase(), house: "STATION NEXUS" }, lv, n: rs.length, linkedHere,
      total: c ? (c.chapters || []).length + (c.episodes || []).length : lc ? lc.chapters_count ?? null : null };
  }).sort((x, y) => ORD[x.lv] - ORD[y.lv] || (y.linkedHere ? 1 : 0) - (x.linkedHere ? 1 : 0)), [allC, cids, rows, oeuvres, R, isFetching, objs]); // eslint-disable-line react-hooks/exhaustive-deps
  const loose = oeuvres.filter((o) => !o.fields?.creation_id);
  // relier une œuvre du Drive à une création (un seul lien, dans les deux sens)
  const link = async (o, cid, title) => { await at.saveItem({ ...o, fields: { ...o.fields, creation_id: cid } }); toast.success(`« ${o.title} » reliée à « ${title} »`); reload(); };
  const twinOf = (x) => loose.find((o) => norm(o.title) && norm(o.title) === norm(x.b.title));
  const relMenu = (x, ev, then) => { const done = (o) => { if (then && o?.id) { setFiche(null); go({ name: "oeuvre", id: o.id }); } }; const r = ev.currentTarget.getBoundingClientRect(); const c = allC.find((y) => y.id === x.cid) || { id: x.cid, title: x.b.title };
    showMenu(r.left, r.bottom + 4, [...loose.map((o) => ({ id: o.id, label: o.title || "Sans titre", icon: <IoLinkOutline size={14} />, onClick: () => link(o, x.cid, x.b.title).then(() => done(o)) })), ...(loose.length ? ["-"] : []),
      { id: "new", label: "Créer l'œuvre dans le Drive", icon: <IoAdd size={14} />, onClick: () => oeuvreFromCreation(at, c).then((d) => { reload(); done(d); }) }], `Relier « ${x.b.title} »`); };
  const freeC = shelf.filter((x) => !x.o);
  const looseMenu = (o, ev) => { const r = ev.currentTarget.getBoundingClientRect();
    showMenu(r.left, r.bottom + 4, [{ id: "open", label: "Ouvrir l'œuvre", icon: <IoOpenOutline size={14} />, onClick: () => go({ name: "oeuvre", id: o.id }) }, ...(freeC.length ? ["-"] : []),
      ...freeC.map((x) => ({ id: x.cid, label: `Relier à « ${x.b.title} »`, icon: <IoLinkOutline size={14} />, onClick: () => link(o, x.cid, x.b.title) }))], o.title); };
  const lvN = (l) => shelf.filter((x) => x.lv === l).length;
  // toucher une création ouvre sa fiche dans l'atelier : celle de son œuvre du Drive si elle en a une, sinon la fiche de la création ici ; on ne quitte jamais l'atelier sans le demander
  const [fiche, setFiche] = useState(null);
  const goCard = (x) => (x.o ? go({ name: "oeuvre", id: x.o.id }) : setFiche(x.cid));

  // ---- écrit directement sur la station (pas parti de l'atelier) : modifiable ici sans copie, ou ramené dans l'atelier si on veut
  const { data: jall = [] } = useQuery({ queryKey: ["journal", "atelier"], queryFn: () => listJournal({ limit: 500 }) });
  const [edCh, setEdCh] = useState(null); const [readJ, setReadJ] = useState(""); const [allJ, setAllJ] = useState(false);
  const chIds = new Set(pubs.filter((x) => x.p.target === "chapter").map((x) => x.p.chapter_id));
  const jIds = new Set(pubs.filter((x) => x.p.target === "journal").map((x) => x.p.entry_id));
  const stCh = linked.flatMap((o) => ["chapters", "episodes"].flatMap((unit) => (R.c[o.fields.creation_id]?.[unit] || []).map((ch, i) => ({ o, cid: o.fields.creation_id, ch, i, unit })))).filter((x) => !chIds.has(x.ch.id));
  const stJ = jall.filter((e) => !jIds.has(e.id));
  const bringCh = (x) => { const { html, link } = linkFromChapter(x.ch, x.cid, x.i, x.unit); return at.createItem({ kind: "document", title: x.ch.title || `${x.unit === "episodes" ? "Épisode" : "Chapitre"} ${x.i + 1}`, universe_id: x.o.universe_id || null, content: html, fields: { oeuvre_id: x.o.id, published: link } }).then(() => toast.success("Ramené dans l'atelier, déjà relié au chapitre")); };
  const bringJ = async (e) => { const full = await getJournalEntry(e.id); const { html, link } = linkFromEntry(full); const o = oeuvres.find((w) => w.fields?.creation_id && w.fields.creation_id === full.creation_id);
    await at.createItem({ kind: "document", title: full.title, universe_id: o?.universe_id || null, image: full.cover || "", content: html, fields: { ...(o ? { oeuvre_id: o.id } : {}), published_j: link } }); toast.success(o ? `Ramenée dans l'œuvre « ${o.title} », déjà reliée` : "Ramenée dans l'Inbox de l'atelier, déjà reliée"); };
  const chMenu = (x) => ({ title: x.ch.title || `Chapitre ${x.i + 1}`, entries: [
    { id: "edit", label: "Modifier le chapitre", icon: <IoOpenOutline size={14} />, onClick: () => setEdCh({ cid: x.cid, index: x.i, unit: x.unit }) },
    { id: "see", label: "Voir sur la Station (quitte l’atelier)", icon: <IoEyeOutline size={14} />, onClick: () => goStation(`/oeuvre/${x.cid}`) },
    { id: "bring", label: "Ramener dans l'atelier (brouillon relié)", icon: <IoDownloadOutline size={14} />, onClick: () => bringCh(x) },
  ] });
  const jMenu = (e) => ({ title: e.title, entries: [
    { id: "read", label: "Consulter", icon: <IoEyeOutline size={14} />, onClick: () => setReadJ(e.id) },
    { id: "edit", label: "Modifier", icon: <IoOpenOutline size={14} />, onClick: () => go({ name: "journal", edit: e.id }) },
    { id: "see", label: "Voir sur la Station (quitte l’atelier)", icon: <IoEyeOutline size={14} />, onClick: () => goStation(`/journal/${e.id}`) },
    { id: "bring", label: "Ramener dans l'atelier (brouillon relié)", icon: <IoDownloadOutline size={14} />, onClick: () => bringJ(e) },
  ] });
  const MoreBtn = ({ m }) => <button className="pb-more" aria-label="Plus d'actions" onClick={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); showMenu(r.left, r.bottom + 4, m.entries, m.title); }}>⋯</button>;

  const Row = ({ x, actions = true }) => (
    <div className={"pb-row s-" + x.st} {...pressMenu(() => rowMenu(x))} data-testid={`pub-row-${x.it.id}-${x.p.target}`}>
      <button className="pb-main" onClick={() => openIt(x.it)}>
        <span className="pb-ic">{x.p.target === "journal" ? <IoJournalOutline size={15} /> : <IoCloudUploadOutline size={15} />}</span>
        <span className="pb-txt"><b>{x.it.title || "Sans titre"}</b><small className="mono">{isMs(x.it) ? `MANUSCRIT « ${(x.it.ms.title || "").toUpperCase()} » · ` : ""}{where(x.p, x.p.target === "chapter" ? cTitle(x.p.creation_id) : "")} · {new Date(x.p.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small></span>
        <em className={"pb-st pbx-st mono l-" + lvOfRow(x)}><Led l={lvOfRow(x)} />{x.st === "?" ? "…" : lvOfRow(x) === "sched" ? "Programmé" : SYNC_LABEL[x.st]}</em>
      </button>
      {actions && <span className="pb-acts">
        {(x.st === "local" || x.st === "gone") && <button className="at-btn" disabled={!!busy} onClick={() => doRepublish(x)} data-testid={`pub-update-${x.it.id}`}><IoRefresh size={14} /> {x.st === "gone" ? "Recréer" : "Mettre à jour"}</button>}
        {(x.st === "remote" || x.st === "both") && <>
          {!isMs(x.it) && <button className="at-btn ghost" disabled={!!busy} onClick={() => doPull(x)} data-testid={`pub-pull-${x.it.id}`}><IoDownloadOutline size={14} /> Récupérer</button>}
          {isMs(x.it) && <button className="at-btn ghost" onClick={() => openIt(x.it)}><IoOpenOutline size={14} /> Ouvrir</button>}
          <button className="at-btn ghost" disabled={!!busy} onClick={() => ask(x.it, x.p.target)}>Écraser…</button>
        </>}
        <button className="pb-more" aria-label="Plus d'actions" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); const m = rowMenu(x); showMenu(r.left, r.bottom + 4, m.entries, m.title); }}>⋯</button>
      </span>}
    </div>
  );

  const groups = [...new Set(rows.filter((x) => x.p.target === "chapter").map((x) => x.p.creation_id))];
  const jrows = rows.filter((x) => x.p.target === "journal");

  return (
    <section className="at-view pb" data-testid="atelier-publish">
      <header className="at-head pbx-head">
        <p className="at-eyebrow mono">// ATELIER → STATION</p>
        <h1>Publication</h1>
        <p className="at-sub">Tes créations sur la Station, leur objet et leur témoin. Vert : à jour. Ambre : retouché dans l'atelier. Rouge : modifié en ligne. Bleu : sortie programmée.</p>
      </header>
      <div className="pbx-console" role="group" aria-label="État de la publication">
        <i className="pbx-scr a" /><i className="pbx-scr b" /><i className="pbx-scr c" /><i className="pbx-scr d" />
        <div><Led l={linked.length ? "ok" : "off"} /><b>{linked.length}<small>/{oeuvres.length}</small></b><Plate>Reliées</Plate></div>
        <div><Led l={rows.length ? "ok" : "idle"} /><b>{rows.length}</b><Plate>En ligne</Plate></div>
        <div className={todo.length ? "hot" : ""}><Led l={todo.some((x) => lvOfRow(x) === "alert") ? "alert" : todo.length ? "todo" : "idle"} /><b>{todo.length}</b><Plate>À traiter</Plate></div>
        <div><Led l={ready.length ? "sched" : "idle"} /><b>{ready.length}</b><Plate>Prêts</Plate></div>
        <button className="pb-sync" onClick={() => refetch()} disabled={isFetching} title="Relire la station" aria-label="Relire la station"><IoRefresh size={15} className={isFetching ? "spin" : ""} /></button>
      </div>

      <p className="ar-sec mono pbx-sec"><b>01</b> TES CRÉATIONS <i>{shelf.length} sur la Station{lvN("todo") + lvN("alert") ? ` · ${lvN("todo") + lvN("alert")} à regarder` : ""}</i></p>
      {shelf.length === 0 ? <p className="st-note">Aucune création sur ta Station pour l'instant.</p> : (
        <div className="pbx-shelf" data-testid="pub-shelf">
          {shelf.map((x) => { const tw = !x.o && twinOf(x); return (
            <article key={x.k} className={"pbx-card l-" + x.lv} data-testid={`pub-card-${x.cid}`}>
              <button className="pbx-bay" onClick={() => goCard(x)} title={LV[x.lv]}>
                <span className="pbx-stage"><span className="pbx-obj"><Face b={x.b} cover={x.b.cover} /></span><i className="pbx-floor" /></span>
                <span className="pbx-mount"><Led l={x.lv} big /></span>
                <span className="pbx-meta">
                  <b>{x.b.title}</b>
                  <span className="pbx-mrow"><Plate l={x.lv}>{LV[x.lv]}</Plate><small className="mono">{x.total == null ? "…" : x.total} en ligne{x.n ? ` · ${x.n} d'ici` : ""}</small></span>
                </span>
              </button>
              {x.o ? <button className="pbx-cart" style={{ "--u": x.o.fields?.color }} onClick={() => go({ name: "oeuvre", id: x.o.id })} data-testid={`pub-cart-${x.cid}`}><IoLinkOutline size={13} /><span><small className="mono">ŒUVRE DU DRIVE</small>{x.o.title}</span></button>
                : tw ? <button className="pbx-cart sug" onClick={() => link(tw, x.cid, x.b.title)} data-testid={`pub-twin-${x.cid}`}><IoLinkOutline size={13} /><span><small className="mono">MÊME TITRE DANS LE DRIVE</small>Relier « {tw.title} »</span></button>
                : <button className="pbx-cart off" onClick={(ev) => relMenu(x, ev)} data-testid={`pub-rel-${x.cid}`}><IoLinkOutline size={13} /><span><small className="mono">PAS D'ŒUVRE DANS LE DRIVE</small>Relier une œuvre</span></button>}
            </article>); })}
        </div>
      )}
      {loose.length > 0 && <div className="pbx-loose" data-testid="pub-loose">
        <p className="mono"><Led l="off" /> {loose.length} ŒUVRE{loose.length > 1 ? "S" : ""} DU DRIVE PAS ENCORE RELIÉE{loose.length > 1 ? "S" : ""}</p>
        <div>{loose.map((o) => { const Ic = FIC[o.fields?.format] || IoSparklesOutline; return <button key={o.id} onClick={(ev) => looseMenu(o, ev)} style={{ "--u": o.fields?.color }} data-testid={`pub-work-${o.id}`}><span className="k"><Ic size={13} /></span>{o.title || "Sans titre"}</button>; })}</div>
      </div>}

      {todo.length > 0 && <>
        <p className="ar-sec mono pbx-sec"><b>02</b> À TRAITER <i>ce qui a bougé depuis la publication</i></p>
        <div className="pb-list pbx-todo">{todo.map((x) => <Row key={x.it.id + x.p.target} x={x} />)}</div>
      </>}

      {ready.length > 0 && <>
        <p className="ar-sec mono pbx-sec"><b>{todo.length ? "03" : "02"}</b> PRÊTS À PARTIR <i>documents des œuvres reliées, pas encore en ligne</i></p>
        <div className="pb-list">
          {ready.map((it) => (
            <div key={it.id} className="pb-row" data-testid={`pub-ready-${it.id}`}>
              <button className="pb-main" onClick={() => openIt(it)}>
                <span className="pb-ic"><IoOpenOutline size={15} /></span>
                <span className="pb-txt"><b>{it.title || "Sans titre"}</b><small className="mono">{stripHtml(it.content).split(/\s+/).filter(Boolean).length} MOTS · {(isMs(it) ? `MANUSCRIT « ${it.ms.title} »` : at.items.find((o) => o.id === it.fields?.oeuvre_id)?.title || "").toUpperCase()}</small></span>
              </button>
              <span className="pb-acts">
                <button className="at-btn" onClick={() => ask(it, "chapter")} data-testid={`pub-ready-ch-${it.id}`}><IoCloudUploadOutline size={14} /> Chapitre</button>
                <button className="at-btn ghost" onClick={() => ask(it, "journal")}><IoJournalOutline size={14} /> Journal</button>
              </span>
            </div>
          ))}
        </div>
      </>}

      <p className="ar-sec mono pbx-sec"><b>{["01", "02", "03", "04"][(todo.length ? 1 : 0) + (ready.length ? 1 : 0) + 1]}</b> EN LIGNE <i>{rows.length} élément{rows.length > 1 ? "s" : ""} publié{rows.length > 1 ? "s" : ""} depuis l'atelier</i></p>
      {rows.length === 0 ? <p className="st-note">Rien n'est encore parti de l'atelier. Clic droit sur un document → « Publier comme chapitre… » ou « Mettre dans le journal de bord… ».</p> : <>
        {groups.map((cid) => (
          <div key={cid} className="pb-group" id={"pb-g-" + cid}>
            <p className="pb-gt mono"><Led l={lvOfRows(rows.filter((x) => x.p.target === "chapter" && x.p.creation_id === cid))} />{(cTitle(cid) || "Création").toUpperCase()}</p>
            <div className="pb-list">{rows.filter((x) => x.p.target === "chapter" && x.p.creation_id === cid).sort((a, b) => (a.p.index ?? 0) - (b.p.index ?? 0)).map((x) => <Row key={x.it.id + "c"} x={x} actions={!todo.includes(x)} />)}</div>
          </div>
        ))}
        {jrows.length > 0 && <div className="pb-group">
          <p className="pb-gt mono">JOURNAL DE BORD</p>
          <div className="pb-list">{jrows.map((x) => <Row key={x.it.id + "j"} x={x} actions={!todo.includes(x)} />)}</div>
        </div>}
      </>}
      {(stCh.length > 0 || stJ.length > 0) && <>
        <p className="ar-sec mono pbx-sec"><b>·</b> ÉCRIT SUR LA STATION <i>{stCh.length} chapitre{stCh.length > 1 ? "s" : ""} · {stJ.length} entrée{stJ.length > 1 ? "s" : ""} du journal · modifiables ici, sans copie</i></p>
        {linked.filter((o) => stCh.some((x) => x.o.id === o.id)).map((o) => (
          <div key={o.id} className="pb-group">
            <p className="pb-gt mono">{(cTitle(o.fields.creation_id) || o.title).toUpperCase()}</p>
            <div className="pbx-log">{stCh.filter((x) => x.o.id === o.id).map((x) => (
              <div key={x.unit + (x.ch.id || x.i)} className="pbx-entry" {...pressMenu(() => chMenu(x))} data-testid={`pub-st-ch-${x.i}`}>
                <span className="pbx-stamp mono"><small>{x.unit === "episodes" ? "ÉP." : "CH."}</small><b>{String(x.i + 1).padStart(2, "0")}</b></span>
                <button className="pbx-etxt" onClick={() => setEdCh({ cid: x.cid, index: x.i, unit: x.unit })}><b>{x.ch.title || `Chapitre ${x.i + 1}`}</b><small className="mono">Écrit sur la Station{x.ch.release_at && new Date(x.ch.release_at) > new Date() ? ` · sortie ${relLabel(x.ch.release_at)}` : ""}</small></button>
                <span className="pbx-eacts"><Led l={x.ch.release_at && new Date(x.ch.release_at) > new Date() ? "sched" : "ok"} /><button className="at-btn ghost" onClick={() => setEdCh({ cid: x.cid, index: x.i, unit: x.unit })}><IoCreateOutline size={14} /> Modifier</button><MoreBtn m={chMenu(x)} /></span>
              </div>
            ))}</div>
          </div>
        ))}
        {stJ.length > 0 && <div className="pb-group pbx-journal">
          <p className="pb-gt mono">JOURNAL DE BORD</p>
          <div className="pbx-log">{(allJ ? stJ : stJ.slice(0, 8)).map((e) => { const d = new Date(e.date); const Ic = JIC[e.format] || IoBookOutline; return (
            <div key={e.id} className={"pbx-entry" + (e.published ? "" : " draft")} {...pressMenu(() => jMenu(e))} data-testid={`pub-st-j-${e.id}`}>
              <span className="pbx-stamp mono"><b>{String(d.getDate()).padStart(2, "0")}</b><small>{d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "").toUpperCase()} {d.getFullYear()}</small></span>
              <span className="pbx-thumb">{e.cover ? <img src={e.cover} alt="" loading="lazy" /> : <Ic size={18} />}</span>
              <button className="pbx-etxt" onClick={() => setReadJ(e.id)}><b>{e.title}</b><small className="mono">{({ livre: "Livre", codex: "Codex", vhs: "Cassette", cassette: "Cassette", vinyle: "Vinyle" })[e.format || "livre"] || e.format}</small></button>
              <span className="pbx-eacts"><span className="pbx-lp"><Led l={e.published ? "ok" : "idle"} /><Plate l={e.published ? "ok" : "idle"}>{e.published ? "Publiée" : "Brouillon"}</Plate></span>
                <button className="at-btn ghost" onClick={() => setReadJ(e.id)}><IoEyeOutline size={14} /> Lire</button>
                <button className="at-btn ghost" onClick={() => go({ name: "journal", edit: e.id })}><IoCreateOutline size={14} /> Modifier</button>
                <MoreBtn m={jMenu(e)} /></span>
            </div>); })}</div>
          {stJ.length > 8 && <button className="at-link pb-all" onClick={() => setAllJ(!allJ)}>{allJ ? "Réduire" : `Afficher les ${stJ.length} entrées`}</button>}
        </div>}
      </>}
      {fiche && (() => { const x = shelf.find((y) => y.cid === fiche); if (!x) return null; const tw = twinOf(x); const rs = rows.filter((r) => r.p.target === "chapter" && r.p.creation_id === x.cid); return (
        <Fiche onClose={() => setFiche(null)}>
          <div className="pbx-fstage"><span className="pbx-obj big"><Face b={x.b} cover={x.b.cover} /></span><i className="pbx-floor" /></div>
          <div className="pbx-fbody">
            <p className="mono pbx-fk">CRÉATION DE LA STATION</p>
            <h2>{x.b.title}</h2>
            <p className="pbx-fst"><Led l={x.lv} big /><Plate l={x.lv}>{LV[x.lv]}</Plate><small className="mono">{x.total == null ? "…" : x.total} en ligne{x.n ? ` · ${x.n} d'ici` : ""}</small></p>
            <p className="pbx-fnote">Cette création n'a pas encore de fiche dans l'atelier. Relie-la à une œuvre du Drive, ou crée l'œuvre : sa fiche s'ouvre aussitôt, avec la création, ses infos et les documents du Drive.</p>
            {rs.length > 0 && <div className="pb-list">{rs.map((r) => <Row key={r.it.id + "f"} x={r} />)}</div>}
            <div className="pbx-facts">
              {tw ? <button className="at-btn" onClick={() => link(tw, x.cid, x.b.title).then(() => { setFiche(null); go({ name: "oeuvre", id: tw.id }); })}><IoLinkOutline size={14} /> Relier « {tw.title} »</button>
                : <button className="at-btn" onClick={(ev) => relMenu(x, ev, true)}><IoLinkOutline size={14} /> Relier une œuvre</button>}
              <button className="at-btn ghost" onClick={() => { const c = allC.find((y) => y.id === x.cid) || { id: x.cid, title: x.b.title }; oeuvreFromCreation(at, c).then((d) => { reload(); setFiche(null); if (d?.id) go({ name: "oeuvre", id: d.id }); }); }}><IoAdd size={14} /> Créer l'œuvre dans le Drive</button>
              <button className="at-btn ghost pbx-out" onClick={() => goStation(`/oeuvre/${x.cid}`)} title="Ouvre la page publique : tu quittes l'atelier"><IoOpenOutline size={14} /> Voir sur la Station <small>· quitte l'atelier</small></button>
            </div>
          </div>
        </Fiche>); })()}
      {edCh && <ChapterQuickEdit creationId={edCh.cid} unitKey={edCh.unit || "chapters"} index={edCh.index} onClose={() => setEdCh(null)} onSaved={reload} />}
      {readJ && <JournalOverlay id={readJ} onClose={() => setReadJ("")} onEdit={() => { const id = readJ; setReadJ(""); go({ name: "journal", edit: id }); }} />}
    </section>
  );
}
