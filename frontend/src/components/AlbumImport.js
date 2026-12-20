import { useRef, useState } from "react";
import { unzipSync } from "fflate";
import { toast } from "sonner";
import { IoCloudUploadOutline, IoCheckmarkCircle, IoClose } from "react-icons/io5";
import { api } from "@/lib/api";
import { ALBUMS_TOUS as ALBUMS, AMBIANCES, loadMusicStatus, hasTrack } from "@/lib/albums";
import { PACKS_PRIVES } from "@/lib/sonsPrives";

// Import des albums : on glisse ses dossiers, ses zips ou des MP3 en vrac, et la Station range chaque morceau
// dans le bon album (d'après le nom du fichier et du dossier d'origine), puis l'envoie sur le serveur (ou R2).
// Marche avec les archives préparées (« cosmos/01-abandoned-outpost.mp3 ») comme avec les packs d'origine.
const slug = (s = "") => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const stem = (n) => n.replace(/\.[^.]+$/, "");
const EXACT = new Set(); const BY_SRC = new Map(); const WHERE = new Map();
const add = (src, file, pack, key, label) => { EXACT.add(file); WHERE.set(file, label); const k = slug(stem(src || "")); if (!k) return; if (!BY_SRC.has(k)) BY_SRC.set(k, []); BY_SRC.get(k).push({ file, pack: slug(pack), key }); };
ALBUMS.forEach((a) => a.tracks.forEach((t) => add(t.src, t.file, a.pack, a.key, a.title)));
AMBIANCES.forEach((x) => add(x.src, x.file, "weather-elements", "ambiance", "Sons d'ambiance"));
// les sons privés (packs d'interface de jeux, claviers enregistrés, musiques de menu) : l'archive « sons-prives-station.zip »
PACKS_PRIVES.forEach((p) => p.files.forEach((f) => { EXACT.add(f); WHERE.set(f, "Sons privés · " + p.label); }));

export function matchTrack(path) {
  const parts = path.replace(/\\/g, "/").split("/").filter(Boolean);
  const two = parts.slice(-2).join("/").toLowerCase();
  if (EXACT.has(two)) return two;
  const c = BY_SRC.get(slug(stem(parts[parts.length - 1] || "")));
  if (!c) return null;
  if (c.length === 1) return c[0].file;
  const segs = parts.slice(0, -1).map(slug);
  // le dossier le plus proche du pack gagne (« fantasy-rpg-music-pack-vol-3 » avant « fantasy-rpg-music-pack »)
  const score = (x) => (segs.includes(x.key) ? 1000 : Math.max(0, ...segs.map((s) => (s.includes(x.pack) ? x.pack.length - (s.length - x.pack.length) / 100 : x.pack.includes(s) && s.length > 6 ? s.length / 2 : 0))));
  const best = c.map((x) => [score(x), x]).sort((a, b) => b[0] - a[0])[0];
  return best && best[0] > 0 ? best[1].file : null;
}

// Les fichiers glissés : dossiers parcourus en entier, zips ouverts sur place
const readEntry = (entry, path = "") => new Promise((res) => {
  if (entry.isFile) entry.file((f) => res([{ path: path + f.name, blob: f }]), () => res([]));
  else if (entry.isDirectory) {
    const rd = entry.createReader(); const all = [];
    const next = () => rd.readEntries(async (ents) => { if (!ents.length) { const sub = await Promise.all(all.map((e) => readEntry(e, path + entry.name + "/"))); res(sub.flat()); return; } all.push(...ents); next(); }, () => res([]));
    next();
  } else res([]);
});
async function expand(items) {
  const out = [];
  for (const it of items) {
    if (/\.zip$/i.test(it.path)) {
      try {
        const z = unzipSync(new Uint8Array(await it.blob.arrayBuffer()), { filter: (f) => /\.mp3$/i.test(f.name) && !/__MACOSX/.test(f.name) });
        const zipName = stem(it.path.split("/").pop());
        Object.entries(z).forEach(([n, u8]) => out.push({ path: `${zipName}/${n}`, blob: new Blob([u8], { type: "audio/mpeg" }) }));
      } catch (_) { out.push({ path: it.path, blob: null, bad: "zip illisible" }); }
    } else out.push(it);
  }
  return out;
}

// 20 déc. : une archive de sons importée d'ailleurs (Ma galerie) : tout ce qui est reconnu part sur le serveur, sans écran de choix
export async function importerSonsArchive(file, onProg) {
  const flat = await expand([{ path: file.name, blob: file }]); const ok = new Map();
  flat.forEach((x) => { const name = x.path.split("/").pop(); if (!x.blob || !/\.mp3$/i.test(name)) return; const f = matchTrack(x.path); if (!f) return; if (!ok.has(f) || x.blob.size < ok.get(f).blob.size) ok.set(f, { file: f, blob: x.blob }); });
  await loadMusicStatus(true).catch(() => {});
  const L = [...ok.values()]; const todo = L.filter((x) => !hasTrack(x.file)); let n = 0, fail = 0;
  const one = async (x) => { const fd = new FormData(); fd.append("key", x.file); fd.append("file", x.blob, x.file.split("/").pop()); try { await api.post("/music/upload", fd); } catch (_) { fail++; } onProg?.(++n, todo.length); };
  const q = [...todo]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); }));
  await loadMusicStatus(true).catch(() => {});
  return { reconnus: L.length, envoyes: todo.length - fail, deja: L.length - todo.length, echecs: fail };
}

export default function AlbumImport({ sons = false }) {
  const [plan, setPlan] = useState(null); // { ok: [{file, blob, have}], other: [noms] }
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(0); const [drag, setDrag] = useState(false);
  const pick = useRef(null); const pickDir = useRef(null);
  const analyse = async (items) => {
    setBusy(true);
    try {
      // 20 déc. : une archive de galerie (images, galerie.json, profils.json) déposée ici est envoyée dans Ma galerie
      const autres = [];
      for (const it of items) {
        if (!/\.zip$/i.test(it.path) || !it.blob) { autres.push(it); continue; }
        const { genreArchive, importerArchive } = await import("@/components/atelier/nexusos/galerie");
        if (genreArchive(new Uint8Array(await it.blob.arrayBuffer())) !== "galerie") { autres.push(it); continue; }
        toast.info("C'est une archive de galerie : je l'envoie dans Ma galerie…");
        const r = await importerArchive(it.blob);
        toast.success(`Ma galerie : ${r.ajoutees} image${r.ajoutees > 1 ? "s" : ""} ajoutée${r.ajoutees > 1 ? "s" : ""}${r.deja ? `, ${r.deja} déjà là` : ""}${r.profils ? `, ${r.profils} profils dans Habiller › Profils` : ""}.`);
      }
      if (!autres.length) { setPlan(null); return; }
      items = autres;
      const flat = await expand(items); const ok = new Map(); const other = [];
      flat.forEach((x) => {
        const name = x.path.split("/").pop();
        if (!x.blob || !/\.mp3$/i.test(name)) { if (!/^\./.test(name) && !/\.(txt|pdf|md|ds_store)$/i.test(name)) other.push(x.bad ? `${name} (${x.bad})` : /\.wav$/i.test(name) ? `${name} (WAV : prends le MP3 des archives préparées)` : name); return; }
        const f = matchTrack(x.path); if (!f) { other.push(name); return; }
        if (!ok.has(f) || x.blob.size < ok.get(f).blob.size) ok.set(f, { file: f, blob: x.blob, have: hasTrack(f) });
      });
      setPlan({ ok: [...ok.values()], other }); setDone(0);
    } finally { setBusy(false); }
  };
  const onDrop = async (e) => {
    e.preventDefault(); setDrag(false);
    const ents = [...(e.dataTransfer.items || [])].map((i) => i.webkitGetAsEntry?.()).filter(Boolean);
    const items = ents.length ? (await Promise.all(ents.map((en) => readEntry(en)))).flat() : [...e.dataTransfer.files].map((f) => ({ path: f.name, blob: f }));
    analyse(items);
  };
  const onFiles = (list) => analyse([...list].map((f) => ({ path: f.webkitRelativePath || f.name, blob: f })));
  const send = async (replace) => {
    const todo = plan.ok.filter((x) => replace || !x.have); if (!todo.length) { toast.info("Tout est déjà sur le serveur"); return; }
    setBusy(true); setDone(0); let n = 0, fail = 0;
    const one = async (x) => { const fd = new FormData(); fd.append("key", x.file); fd.append("file", x.blob, x.file.split("/").pop()); try { await api.post("/music/upload", fd); } catch (_) { fail++; } setDone(++n); };
    const q = [...todo]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); }));
    await loadMusicStatus(true); setBusy(false);
    if (fail) toast.error(`${todo.length - fail} morceaux importés, ${fail} en échec : relance l'import, seuls les manquants repartiront.`);
    else { toast.success(`${todo.length} morceaux importés : ils jouent déjà sur la Station.`); setPlan(null); }
  };
  const byAlbum = plan ? Object.entries(plan.ok.reduce((m, x) => { const k = WHERE.get(x.file) || "?"; (m[k] = m[k] || []).push(x); return m; }, {})) : [];
  const total = (label) => (ALBUMS.find((a) => a.title === label)?.tracks.length) || PACKS_PRIVES.find((p) => "Sons privés · " + p.label === label)?.files.length || AMBIANCES.length;
  const fresh = plan ? plan.ok.filter((x) => !x.have).length : 0;
  return (
    <div className="aimp" data-testid="album-import">
      <div className={"aimp-drop" + (drag ? " on" : "")} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={onDrop}>
        <IoCloudUploadOutline size={26} />
        <b>{sons ? "Glisse ici ton archive de sons de jeux (sons-prives-station.zip)" : "Glisse ici tes dossiers d'albums, tes zips ou tes MP3"}</b>
        {sons ? <small>Les packs d'interface (Final Fantasy, NieR, Zelda…), les claviers et les musiques de menu : chacun est reconnu et rangé tout seul. Ils restent privés, seulement sur ta Station, et ne partent jamais sur GitHub.</small> : <small>Les archives préparées (musique-cosmos.zip…) comme les packs d'origine : chaque morceau est rangé tout seul dans le bon album. Rien ne part sur GitHub : les fichiers vont sur le serveur{" "}(ou sur R2 s'il est branché).</small>}
        <span className="aimp-btns">
          <button type="button" onClick={() => pick.current?.click()} disabled={busy}>Choisir des fichiers ou des zips</button>
          <button type="button" onClick={() => pickDir.current?.click()} disabled={busy}>Choisir un dossier</button>
        </span>
        <input ref={pick} type="file" multiple accept=".mp3,.zip,audio/mpeg,application/zip" hidden onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
        <input ref={pickDir} type="file" multiple hidden webkitdirectory="" directory="" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      </div>
      {busy && !plan && <p className="aimp-note">Lecture des fichiers…</p>}
      {plan && (
        <div className="aimp-plan" data-testid="album-import-plan">
          <div className="aimp-h"><b>{plan.ok.length} morceaux reconnus</b>{fresh < plan.ok.length && <small> · {plan.ok.length - fresh} déjà sur le serveur</small>}<button type="button" className="aimp-x" onClick={() => setPlan(null)} aria-label="Annuler"><IoClose size={16} /></button></div>
          <ul>{byAlbum.map(([label, xs]) => <li key={label}><IoCheckmarkCircle size={14} /> <span>{label}</span><em>{xs.length}/{total(label)}</em></li>)}</ul>
          {plan.other.length > 0 && <p className="aimp-note">Non reconnus ({plan.other.length}) : {plan.other.slice(0, 8).join(", ")}{plan.other.length > 8 ? "…" : ""}</p>}
          {busy ? <div className="aimp-prog"><i style={{ width: `${(done / Math.max(1, plan.ok.filter((x) => !x.have).length || plan.ok.length)) * 100}%` }} /><span>{done} envoyés…</span></div>
            : <span className="aimp-btns">
              <button type="button" className="main" onClick={() => send(false)} disabled={!fresh} data-testid="album-import-go">Importer {fresh} morceau{fresh > 1 ? "x" : ""}</button>
              {fresh < plan.ok.length && <button type="button" onClick={() => send(true)}>Tout remplacer</button>}
            </span>}
        </div>
      )}
    </div>
  );
}
