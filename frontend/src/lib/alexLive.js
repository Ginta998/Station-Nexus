import { useEffect, useSyncExternalStore } from "react";
import VERSIONS_BUNDLED from "@/data/alexandrie/versions.json";

// Alexandrie à jour sans republier la Station : « Actualiser la bibliothèque » va chercher les livres
// sur GitHub (branche main, fichier frontend/public/alexandrie/livres.json écrit par tools/dates_livres.py)
// et les garde dans ce navigateur (IndexedDB). Un livre plus récent remplace celui de la Station ;
// un livre nouveau s'ajoute aux rayons. Rien ne change sur le serveur.
const REPO = "Ginta998/Station-Nexus";
const BRANCH = "main";
const FILE = "frontend/public/alexandrie/livres.json";
const DB = "nx-alexandrie", STORE = "kv", KEY = "livres";

const idb = (mode, fn) => new Promise((res, rej) => {
  try {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onerror = () => rej(r.error);
    r.onsuccess = () => { const tx = r.result.transaction(STORE, mode); const q = fn(tx.objectStore(STORE)); tx.oncomplete = () => res(q?.result); tx.onerror = () => rej(tx.error); };
  } catch (e) { rej(e); }
});

let LIVE = null; // { at, sha, versions, books }
const subs = new Set(); const emit = () => subs.forEach((f) => f());
idb("readonly", (s) => s.get(KEY)).then((v) => { if (v?.books) { LIVE = v; emit(); } }).catch(() => {});

// Les livres rangés en cassette sont des textes : la VHS est pour les films, un texte se range en Codex
const asCodex = (b) => (b.format === "vhs" ? { ...b, format: "codex" } : b);
// 24 déc. : la bibliothèque pèse 4 Mo. Elle ne retarde plus l'ouverture de l'Atelier : elle vient quand un widget ou une page la demande
let BUNDLED = []; let demande = null;
export const donnerLivres = (RAW) => { if (BUNDLED.length) return; BUNDLED = RAW.map(asCodex); cache = { live: undefined, books: BUNDLED, versions: VERSIONS_BUNDLED }; emit(); };
export const chargerLivres = () => { if (!demande) demande = import("@/data/alexandrie").then((m) => donnerLivres(m.BOOKS)).catch(() => { demande = null; }); return demande; };
// Le catalogue : les livres de la Station, remplacés par leur version de GitHub quand elle est différente, puis les nouveaux
let cache = { live: undefined, books: BUNDLED, versions: VERSIONS_BUNDLED };
const compute = () => {
  if (cache.live === LIVE) return cache;
  if (!LIVE) { cache = { live: LIVE, books: BUNDLED, versions: VERSIONS_BUNDLED }; return cache; }
  const byId = new Map(LIVE.books.map((b) => [b.id, asCodex(b)]));
  // une copie gardée dans le navigateur ne remplace un livre de la Station que si elle est plus récente que lui
  // (avant : une vieille copie pouvait remplacer un livre rallongé depuis)
  const plusRecent = (id) => { const a = Date.parse(LIVE.versions?.[id]?.date || ""), b = Date.parse(VERSIONS_BUNDLED[id]?.date || ""); return !b || (a && a > b); };
  const books = BUNDLED.map((b) => (byId.has(b.id) && plusRecent(b.id) ? byId.get(b.id) : b));
  const known = new Set(BUNDLED.map((b) => b.id));
  LIVE.books.forEach((b) => { if (!known.has(b.id)) books.push(asCodex(b)); });
  cache = { live: LIVE, books, versions: { ...VERSIONS_BUNDLED, ...Object.fromEntries(Object.entries(LIVE.versions || {}).filter(([id]) => plusRecent(id))) } };
  return cache;
};
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const useAlexCatalog = () => { useEffect(() => { if (!BUNDLED.length) chargerLivres(); }, []); return useSyncExternalStore(sub, compute); };
export const alexCatalog = () => compute();
export const liveInfo = () => LIVE && { at: LIVE.at, sha: LIVE.sha };

// Va chercher la dernière version des livres. Renvoie { nouveaux, misAJour, total }.
export async function refreshLibrary() {
  const c = await fetch(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`, { headers: { Accept: "application/vnd.github+json" } });
  if (!c.ok) throw new Error(c.status === 403 ? "GitHub limite les demandes, réessaie dans quelques minutes" : "GitHub ne répond pas");
  const sha = (await c.json()).sha;
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${sha}/${FILE}`);
  if (!r.ok) throw new Error("Le fichier des livres n'est pas encore sur GitHub");
  const data = await r.json();
  if (!Array.isArray(data.books) || !data.books.length) throw new Error("Fichier des livres vide");
  await chargerLivres(); const before = compute();
  const prevV = before.versions;
  const ids = new Set(before.books.map((b) => b.id));
  const nouveaux = data.books.filter((b) => !ids.has(b.id)).length;
  const misAJour = data.books.filter((b) => ids.has(b.id) && data.versions?.[b.id]?.hash && prevV[b.id]?.hash !== data.versions[b.id].hash).length;
  const v = { at: new Date().toISOString(), sha, versions: data.versions || {}, books: data.books };
  await idb("readwrite", (s) => s.put(v, KEY));
  LIVE = v; emit();
  return { nouveaux, misAJour, total: data.books.length };
}

// Revenir aux livres livrés avec la Station
export async function resetLibrary() { await idb("readwrite", (s) => s.delete(KEY)).catch(() => {}); LIVE = null; emit(); }
