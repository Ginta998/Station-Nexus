import { versServeur, depuisServeur } from "@/lib/reglagesServeur";
import { noterMission } from "@/lib/missions";
import axios from "axios";
import { brancherReponse } from "@/lib/reponse";
import { preuveGarde, prepareGarde, GARDE_URLS } from "@/lib/garde";
import { ICI, urlIci } from "@/lib/station";

// le lanceur (public/index.html) donne l'adresse du serveur : une version publiée depuis GitHub n'a pas la sienne
const BACKEND_URL = typeof window !== "undefined" && typeof window.__NX_BACKEND === "string" ? window.__NX_BACKEND : process.env.REACT_APP_BACKEND_URL;
// la Station de la page voyage dans l'adresse du serveur (/api/~ada/…) : images, sons et modules la portent tout seuls
export const API = `${BACKEND_URL}/api${ICI ? `/~${ICI}` : ""}`;
// les modules ouverts dans la Station (ex. le Carnet) lisent ici l'adresse du serveur, jamais dans leur URL
if (typeof window !== "undefined") window.__NX_API = API;
export const api = axios.create({ baseURL: API, timeout: 20000 });
brancherReponse(api);

// une adresse de Station qui n'existe pas (faute de frappe, Station fermée) : l'app affiche un message au lieu d'une page cassée
api.interceptors.response.use((r) => r, (e) => { if (e?.response?.status === 404 && e.response.data?.detail === "Station inconnue") { try { window.dispatchEvent(new Event("nx-station-inconnue")); } catch (_) { /* rien */ } }
  if (e?.response?.status === 403 && e.response.data?.quarantaine === true && !String(e.config?.url || "").includes("/auth/secours")) { try { window.dispatchEvent(new Event("nx-quarantaine")); } catch (_) { /* rien */ } } // Sayuri a fermé la porte : SayuriGarde affiche la quarantaine
  return Promise.reject(e); });

// attach auth token if present
api.interceptors.request.use((config) => {
  const t = localStorage.getItem("sx_token");
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});
// la garde anti-robot : les formulaires sensibles portent une preuve résolue en silence (lib/garde.js)
const defiGarde = () => axios.get(`${API}/garde/defi`, { timeout: 10000 }).then((r) => r.data);
api.interceptors.request.use(async (config) => {
  if ((config.method || "").toLowerCase() === "post" && GARDE_URLS.test(String(config.url || "").split("?")[0])) {
    try { config.headers["X-Garde"] = await preuveGarde(defiGarde); } catch (_) { /* sans preuve : le serveur répondra, et on réessaiera */ }
  }
  return config;
});
// les gestes de création : quand un enregistrement réussit, on le dit à la Station (les incursions des Effaceurs écoutent)
const NOMS = /^(character|place|lore)$/;
function gestes(c) {
  const m = (c.method || "").toLowerCase(); if (m !== "post" && m !== "put") return [];
  const u = String(c.url || "").split("?")[0]; let b = c.data;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (_) { b = null; } }
  if (/^\/atelier\/items(\/[^/]+)?$/.test(u)) { const g = ["brouillon"]; if (b && b.fields && b.fields.manuscrit) g.push(c.method.toLowerCase() === "post" ? "manuscrit_cree" : "manuscrit"); if (b && NOMS.test(b.kind || "")) g.push("nom"); if (b && (b.image || (b.media && b.media.length))) g.push("image"); return g; }
  if (/^\/atelier\/universes(\/[^/]+)?$/.test(u)) return ["nom"];
  if (u === "/atelier/files") { const f = b && typeof b.get === "function" ? b.get("file") : null; return f && /^image\//.test(f.type || "") ? ["image"] : []; }
  if (/^\/creations(\/[^/]+)?$/.test(u)) return b && (b.cover || b.image) ? ["oeuvre", "image"] : ["oeuvre"];
  if (/^\/(newsletters|announcements|journal)(\/[^/]+)?$/.test(u)) return ["porte"];
  return [];
}
api.interceptors.response.use((r) => {
  // les missions du public : un commentaire, un abonnement (lib/missions.js)
  try { const u = String((r.config || {}).url || "").split("?")[0]; if ((r.config || {}).method === "post") { if (u === "/comments") noterMission("commente"); if (u === "/subscribers") noterMission("abonne"); } } catch (_) { /* rien */ }
  try { const g = gestes(r.config || {}); if (g.length && typeof window !== "undefined") window.dispatchEvent(new CustomEvent("nx-geste", { detail: { g } })); } catch (_) { /* rien */ }
  return r;
});
// on prépare la première preuve tôt, en silence, quand la page est calme
if (typeof window !== "undefined") setTimeout(() => { try { (window.requestIdleCallback || setTimeout)(() => prepareGarde(defiGarde).catch(() => {})); } catch (_) { /* rien */ } }, 4000);

// auth
export const authRegister = (p) => api.post("/auth/register", p).then((r) => r.data);
export const authLogin = (p) => api.post("/auth/login", p).then((r) => r.data);
export const authGoogleSession = (session_id) => api.post("/auth/google/session", { session_id }).then((r) => r.data);
export const auth2faVerify = (ticket, code) => api.post("/auth/2fa/verify", { ticket, code }).then((r) => r.data);
export const get2fa = () => api.get("/auth/2fa").then((r) => r.data);
export const setup2fa = () => api.post("/auth/2fa/setup").then((r) => r.data);
export const enable2fa = (code) => api.post("/auth/2fa/enable", { code }).then((r) => r.data);
export const disable2fa = (code) => api.post("/auth/2fa/disable", { code }).then((r) => r.data);
export const getAdminJournal = () => api.get("/admin/journal").then((r) => r.data);
export const forgetDevice = (fp) => api.delete(`/admin/journal/devices/${encodeURIComponent(fp)}`).then((r) => r.data);
export const getTour = () => api.get("/admin/tour").then((r) => r.data);
// le registre des licences (tour de contrôle)
export const getLicences = () => api.get("/admin/licences").then((r) => r.data);
export const saveLicence = (l) => (l.id ? api.put(`/admin/licences/${l.id}`, l) : api.post("/admin/licences", l)).then((r) => r.data);
export const retirerLicence = (id) => api.delete(`/admin/licences/${id}`).then((r) => r.data);
export const addPreuve = (id, p) => api.post(`/admin/licences/${id}/preuves`, p).then((r) => r.data);
export const getPreuve = (pid) => api.get(`/admin/licences/preuves/${pid}`, { responseType: "blob" }).then((r) => r.data);
export const exportLicences = () => api.get("/admin/licences/export").then((r) => r.data);
export const getTourStockage = () => api.get("/admin/tour/stockage").then((r) => r.data);
export const getTourComptes = (q = "", skip = 0) => api.get("/admin/tour/comptes", { params: { q, skip } }).then((r) => r.data);
export const getNuke = () => api.get("/admin/station/nuke").then((r) => r.data);
export const askNuke = (station, phrase, code) => api.post("/admin/station/nuke", { station, phrase, code: code || null }).then((r) => r.data);
export const cancelNuke = () => api.delete("/admin/station/nuke").then((r) => r.data);
export const decodeFiligrane = (text) => api.post("/admin/filigrane/decode", { text }).then((r) => r.data);
export const videoLink = (id, kind = "film") => api.post(`/creations/${id}/video/link`, null, { params: { kind } }).then((r) => `${API}${r.data.url.replace(/^\/api/, "")}`);
// un titre d'album : un lien éphémère, entier si on y a droit, sinon l'extrait de 30 secondes
export const trackLink = (cid, tid) => api.post(`/creations/${cid}/tracks/${tid}/link`).then((r) => ({ ...r.data, url: /^(blob|data):/.test(r.data.url) ? r.data.url : `${API}${r.data.url.replace(/^\/api/, "")}` }));
export const authMe = () => api.get("/auth/me").then((r) => r.data);
export const authSync = (p) => api.put("/auth/sync", p).then((r) => r.data);
export const authClaimAdmin = (pin) => api.post("/auth/claim-admin", { pin }).then((r) => r.data);

// creations
export const listCreations = (category) =>
  api.get("/creations", { params: category ? { category } : {} }).then((r) => r.data);
export const getCreation = (id) => api.get(`/creations/${id}`).then((r) => r.data);
export const getCreationFull = (id) => api.get(`/creations/${id}`, { params: { media: 1 }, timeout: 120000 }).then((r) => r.data);
export const posterUrl = (id, v, w) => `${API}/creations/${id}/poster?${v ? `v=${encodeURIComponent(v)}` : ""}${w ? `&w=${w}` : ""}`;
export const bgUrl = (id, v) => `${API}/creations/${id}/bg${v ? `?v=${encodeURIComponent(v)}` : ""}`;
// l'affiche composée (24 déc.) : son image 16/9 pour la une, et sa fiche (réglages, images d'origine) pour l'artiste
export const uneUrl = (id, v) => `${API}/creations/${id}/une${v ? `?v=${encodeURIComponent(v)}` : ""}`;
// le même univers, sans texte, derrière la page de l'œuvre (« fond » couché, « fond_v » debout)
export const derriereUrl = (id, f, v) => `${API}/creations/${id}/une?f=${f}${v ? `&v=${encodeURIComponent(v)}` : ""}`;
export const getAffiche = (id) => api.get(`/creations/${id}/affiche`, { timeout: 120000 }).then((r) => r.data);
export const saveAffiche = (id, p) => api.put(`/creations/${id}/affiche`, p, { timeout: 120000 }).then((r) => r.data);
export const createCreation = (p) => api.post("/creations", p).then((r) => r.data);
// allowClear : uniquement quand l'éditeur a chargé la version complète (on peut alors vraiment vider une liste)
// sortie : le geste « Publier » ou « Dépublier » (une œuvre annoncée sort vraiment, ou se retire vraiment)
export const setBrouillon = (id, v, sortie = false) => api.put(`/creations/${id}/brouillon`, { brouillon: !!v, sortie: !!sortie }).then((r) => r.data);
// la date de sortie d'une œuvre encore en brouillon (ISO ; "" : plus de date) : le serveur la met en ligne ce jour-là
export const setSortie = (id, le, annonce = false) => { const d = le ? new Date(le) : null; const M = d ? d.toLocaleDateString("fr-FR", { month: "long" }) : "";
  return api.put(`/creations/${id}/sortie`, { le, annonce: !!annonce, mois: M && M[0].toUpperCase() + M.slice(1), annee: d ? String(d.getFullYear()) : "" }).then((r) => r.data); };
export const updateCreation = (id, p, allowClear = false) => api.put(`/creations/${id}`, p, { params: allowClear ? { allow_clear: 1 } : {}, timeout: 120000 }).then((r) => r.data);
export const deleteCreation = (id) => api.delete(`/creations/${id}`).then((r) => r.data);
export const uploadAudio = (id, file) => {
  const fd = new FormData(); fd.append("file", file);
  return api.post(`/creations/${id}/audio`, fd).then((r) => r.data);
};
export const deleteAudio = (id) => api.delete(`/creations/${id}/audio`).then((r) => r.data);
export const audioUrl = (id) => `${API}/creations/${id}/audio`;

export const uploadReadingAudio = (id, file) => {
  const fd = new FormData(); fd.append("file", file);
  return api.post(`/creations/${id}/reading-audio`, fd).then((r) => r.data);
};
export const deleteReadingAudio = (id) => api.delete(`/creations/${id}/reading-audio`).then((r) => r.data);
export const readingAudioUrl = (id) => `${API}/creations/${id}/reading-audio`;

// film / trailer video uploads (object storage). kind = "film" | "trailer" ; "affiche" | "une" : l'affiche animée, liée à sa version (v)
export const uploadVideo = (id, kind, file, onProgress, v = "") => {
  const fd = new FormData(); fd.append("kind", kind); if (v) fd.append("v", v); fd.append("file", file);
  return api.post(`/creations/${id}/video`, fd, {
    onUploadProgress: (e) => { if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100)); },
  }).then((r) => r.data);
};
export const deleteVideo = (id, kind) => api.delete(`/creations/${id}/video`, { params: { kind } }).then((r) => r.data);
// le film payant se vérifie côté serveur : la balise vidéo ne peut pas envoyer d'en-tête, le jeton passe dans l'adresse
const tokQ = () => { try { const t = localStorage.getItem("sx_token"); return t ? `&t=${encodeURIComponent(t)}` : ""; } catch (_) { return ""; } };
export const videoUrl = (id, kind, v) => `${API}/creations/${id}/video?kind=${kind}${v ? `&v=${encodeURIComponent(v)}` : ""}${kind === "film" ? tokQ() : ""}`;

export const uploadChapterAudio = (cid, chid, file) => {
  const fd = new FormData(); fd.append("file", file);
  return api.post(`/creations/${cid}/chapters/${chid}/audio`, fd).then((r) => r.data);
};
export const deleteChapterAudio = (cid, chid) => api.delete(`/creations/${cid}/chapters/${chid}/audio`).then((r) => r.data);
// Les planches d'un chapitre (manga, BD, webtoon) : envoi du document, liens de lecture signés
export const uploadPlanches = (cid, chid, files, mode = "ajouter", onProg) => {
  const fd = new FormData(); [...files].forEach((f) => fd.append("files", f)); fd.append("mode", mode);
  return api.post(`/creations/${cid}/chapters/${chid}/planches`, fd, { timeout: 0, onUploadProgress: (e) => onProg?.(e.total ? e.loaded / e.total : 0) }).then((r) => r.data);
};
export const deletePlanches = (cid, chid) => api.delete(`/creations/${cid}/chapters/${chid}/planches`).then((r) => r.data);
export const plancheLinks = (cid, chid) => api.post(`/creations/${cid}/chapters/${chid}/planches/lien`).then((r) => r.data);
export const chapterAudioUrl = (cid, chid) => `${API}/creations/${cid}/chapters/${chid}/audio`;

// inline media assets (images + music cues placed inside chapters)
export const uploadAsset = (cid, file, kind = "image", name = "") => {
  const fd = new FormData(); fd.append("file", file); fd.append("kind", kind); fd.append("name", name || file.name || "media");
  return api.post(`/creations/${cid}/assets`, fd).then((r) => r.data);
};
export const listAssets = (cid) => api.get(`/creations/${cid}/assets`).then((r) => r.data);
export const deleteAsset = (aid) => api.delete(`/assets/${aid}`).then((r) => r.data);
export const assetUrl = (aid) => `${API}/assets/${aid}`;
export const assetDownloadUrl = (aid) => `${API}/assets/${aid}?dl=1`;

// categories
export const listCategories = () => api.get("/categories").then((r) => r.data);
export const createCategory = (p) => api.post("/categories", p).then((r) => r.data);
export const updateCategory = (id, p) => api.put(`/categories/${id}`, p).then((r) => r.data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`).then((r) => r.data);

// comments
export const listComments = (cid) => api.get(`/creations/${cid}/comments`).then((r) => r.data);
export const addComment = (p) => api.post("/comments", p).then((r) => r.data);
export const deleteComment = (id) => api.delete(`/comments/${id}`).then((r) => r.data);

// ambiences
export const listAmbiences = () => api.get("/ambiences").then((r) => r.data);
export const createAmbience = (p) => api.post("/ambiences", p).then((r) => r.data);
export const updateAmbience = (id, p) => api.put(`/ambiences/${id}`, p).then((r) => r.data);
export const uploadAmbienceAudio = (id, file) => {
  const fd = new FormData(); fd.append("file", file);
  return api.post(`/ambiences/${id}/audio`, fd).then((r) => r.data);
};
export const deleteAmbience = (id) => api.delete(`/ambiences/${id}`).then((r) => r.data);
export const ambienceUrl = (id) => `${API}/ambiences/${id}/audio`;

// subscribers
export const listSubscribers = () => api.get("/subscribers").then((r) => r.data);
export const addSubscriber = (email) => api.post("/subscribers", { email }).then((r) => r.data);
export const deleteSubscriber = (id) => api.delete(`/subscribers/${id}`).then((r) => r.data);

// site settings
export const getSettings = () => api.get("/settings").then((r) => depuisServeur(r.data));
// « nx-reglages » : ce qui vient d'être choisi est tout de suite la version de référence, partout (index.js) ; aucun écran ne renvoie une vieille copie
export const updateSettings = (p) => { try { window.dispatchEvent(new CustomEvent("nx-reglages", { detail: p })); } catch (_) { /* rien */ }
  return api.put("/settings", versServeur(p)).then((r) => depuisServeur(r.data)).catch((e) => { try { window.dispatchEvent(new CustomEvent("nx-reglages", { detail: null })); } catch (_) { /* rien */ } throw e; }); };

// Planning / Roadmap des sorties
export const listRoadmap = () => api.get("/roadmap").then((r) => r.data);
export const createRoadmap = (p) => api.post("/roadmap", p).then((r) => r.data);
export const updateRoadmap = (id, p) => api.put(`/roadmap/${id}`, p).then((r) => r.data);
export const deleteRoadmap = (id) => api.delete(`/roadmap/${id}`).then((r) => r.data);

// intro / boot screen
export const uploadIntroVideo = (file) => {
  const fd = new FormData(); fd.append("file", file);
  return api.post("/intro/video", fd).then((r) => r.data);
};
export const deleteIntroVideo = () => api.delete("/intro/video").then((r) => r.data);
export const introVideoUrl = () => `${API}/intro/video`;

// profiles (visitor social profiles)
export const upsertProfile = (p) => api.post("/profiles", p).then((r) => r.data);
export const getProfile = (id) => api.get(`/profiles/${id}`).then((r) => r.data);
export const listProfiles = () => api.get("/profiles").then((r) => r.data);
export const deleteProfile = (id) => api.delete(`/profiles/${id}`).then((r) => r.data);
export const emailStatus = () => api.get("/email/status").then((r) => r.data);

// announcements (creator → visitors)
export const listAnnouncements = () => api.get("/announcements").then((r) => r.data);
export const createAnnouncement = (p) => api.post("/announcements", p).then((r) => r.data);
export const deleteAnnouncement = (id) => api.delete(`/announcements/${id}`).then((r) => r.data);

// monetization (Stripe)
export const startCheckout = (payload) => api.post("/payments/checkout", { ...payload, origin_url: window.location.origin }).then((r) => r.data);
export const paymentStatus = (sessionId) => api.get(`/payments/status/${sessionId}`).then((r) => r.data);
export const getEntitlements = () => api.get("/me/entitlements").then((r) => r.data);
export const getLibrary = () => api.get("/me/library").then((r) => r.data);
export const getMembershipPlan = () => api.get("/membership/plan").then((r) => r.data);
export const getAboutPage = () => api.get("/about").then((r) => r.data);
export const getAdminRevenue = () => api.get("/admin/revenue").then((r) => r.data);
export const cancelMembership = () => api.post("/membership/cancel").then((r) => r.data);

// community chat (salon)
export const chatStatus = () => api.get("/chat/status").then((r) => r.data);
export const chatMessages = (since, channel = "general") => api.get("/chat/messages", { params: { channel, ...(since ? { since } : {}) } }).then((r) => r.data);
export const chatWait = (since, channel = "general", signal) => api.get("/chat/wait", { params: { channel, ...(since ? { since } : {}) }, timeout: 32000, signal }).then((r) => r.data);
export const chatPost = (payload) => api.post("/chat/messages", payload).then((r) => r.data);
export const chatDelete = (id) => api.delete(`/chat/messages/${id}`).then((r) => r.data);
export const chatReact = (id, emoji) => api.post(`/chat/messages/${id}/react`, { emoji }).then((r) => r.data);
export const chatVote = (id, option) => api.post(`/chat/messages/${id}/vote`, { option }).then((r) => r.data);
export const chatPing = () => api.post("/chat/ping").then((r) => r.data);
export const chatModerate = (user_id, action) => api.post("/chat/moderate", { user_id, action }).then((r) => r.data);
export const chatUpload = (file) => { const fd = new FormData(); fd.append("file", file); return api.post("/chat/upload", fd).then((r) => r.data); };
export const chatPin = (id) => api.post(`/chat/messages/${id}/pin`).then((r) => r.data);
export const chatPinned = (channel = "general") => api.get("/chat/pinned", { params: { channel } }).then((r) => r.data);
export const chatChannels = () => api.get("/chat/channels").then((r) => r.data);
export const chatChannelCreate = (name) => api.post("/chat/channels", { name }).then((r) => r.data);
export const chatChannelDelete = (id) => api.delete(`/chat/channels/${id}`).then((r) => r.data);
export const chatUnread = (since) => api.get("/chat/unread", { params: since ? { since } : {} }).then((r) => r.data);
export const dmConversations = () => api.get("/chat/dm").then((r) => r.data);
export const dmThread = (partnerId, since) => api.get(`/chat/dm/${partnerId}`, { params: since ? { since } : {} }).then((r) => r.data);
export const dmSend = (partnerId, payload) => api.post(`/chat/dm/${partnerId}`, payload).then((r) => r.data);

// web push (notifications OS/système)
export const pushPublicKey = () => api.get("/push/public-key").then((r) => r.data);
export const pushSubscribe = (subscription, pref) => api.post("/push/subscribe", { subscription, pref }).then((r) => r.data);
export const pushPref = (pref) => api.post("/push/pref", { pref }).then((r) => r.data);
export const pushUnsubscribe = (endpoint) => api.post("/push/unsubscribe", endpoint ? { endpoint } : {}).then((r) => r.data);
export const pushTest = () => api.post("/push/test").then((r) => r.data);
// les notifications du créateur (un commentaire sur une création…)
export const mesNotifs = () => api.get("/notifications").then((r) => r.data);
export const notifsLues = (id) => api.post("/notifications/lues", id ? { id } : {}).then((r) => r.data);
export const notifsMail = (on) => api.put("/notifications/mail", { on }).then((r) => r.data);

// journal de bord
export const listJournal = (params = {}) => api.get("/journal", { params }).then((r) => r.data);
export const getJournalEntry = (id) => api.get(`/journal/${id}`).then((r) => r.data);
export const createJournalEntry = (p) => api.post("/journal", p).then((r) => r.data);
export const updateJournalEntry = (id, p) => api.put(`/journal/${id}`, p).then((r) => r.data);
export const deleteJournalEntry = (id) => api.delete(`/journal/${id}`).then((r) => r.data);
export const listJournalCategories = () => api.get("/journal/categories").then((r) => r.data);
export const createJournalCategory = (p) => api.post("/journal/categories", p).then((r) => r.data);
export const updateJournalCategory = (id, p) => api.put(`/journal/categories/${id}`, p).then((r) => r.data);
export const deleteJournalCategory = (id) => api.delete(`/journal/categories/${id}`).then((r) => r.data);
// la bêta-lecture côté lecteur : un lien privé (32 caractères), rien d'autre
export const betaRead = (token) => api.get(`/beta/${encodeURIComponent(token)}`).then((r) => r.data);
export const betaPost = (token, body) => api.post(`/beta/${encodeURIComponent(token)}/retours`, body).then((r) => r.data);
// une image trouvée ailleurs vient sur la Station (l'atelier de l'affiche peut alors la relire) ; un lien Pinterest donne ses images
export const prendreImage = (url) => api.post("/atelier/images/prendre", { url }, { timeout: 60000 }).then((r) => r.data);
export const pinterestDe = (u) => api.get("/atelier/images/pinterest", { params: { u }, timeout: 40000 }).then((r) => r.data.items || []);
export const uploadJournalImage = (file) => { const fd = new FormData(); fd.append("file", file); return api.post("/journal-files", fd, { timeout: 120000 }).then((r) => r.data); };
// les URLs d'images du journal sont relatives (/api/...) : on les rend absolues
export const mediaUrl = (u) => (u && u.startsWith("/api/") ? (u.startsWith("/api/~") ? `${BACKEND_URL}${u}` : `${API}${u.slice(4)}`) : u || "") // sur la Station de quelqu'un, ses fichiers sont chez lui (/api/~nom);

// ---- Légal / RGPD / signalements ----
export const setAge = (p) => api.put("/auth/age", p).then((r) => r.data);
export const sendRetractation = (p) => api.post("/legal/retractation", p).then((r) => r.data);
export const exportMyData = () => api.get("/me/export", { responseType: "blob" }).then((r) => r.data);
export const deleteMyAccount = (confirm) => api.delete("/me", { data: { confirm } }).then((r) => r.data);
export const reportContent = (p) => api.post("/reports", p).then((r) => r.data);
export const listReports = () => api.get("/reports").then((r) => r.data);
export const getDefense = () => api.get("/admin/defense").then((r) => r.data);
export const blockIp = (ip, hours) => api.post("/admin/defense/blocks", { ip, hours }).then((r) => r.data);
export const dismissIp = (ip) => api.post(`/admin/defense/dismiss/${encodeURIComponent(ip)}`).then((r) => r.data);
export const unblockIp = (ip) => api.delete(`/admin/defense/blocks/${encodeURIComponent(ip)}`).then((r) => r.data);
export const decideReport = (id, p) => api.put(`/reports/${id}`, p).then((r) => r.data);
export const getLegalInfo = () => api.get("/legal-info").then((r) => r.data);
export const saveLegalInfo = (p) => api.put("/legal-info", p).then((r) => r.data);

// ---- Newsletter : le studio de l'atelier, et le test d'envoi Resend
export const emailTest = (p = {}) => api.post("/email/test", p).then((r) => r.data);
export const listNewsletters = () => api.get("/newsletters").then((r) => r.data);
export const saveNewsletter = (n) => (n.id ? api.put(`/newsletters/${n.id}`, n) : api.post("/newsletters", n)).then((r) => r.data);
export const deleteNewsletter = (id) => api.delete(`/newsletters/${id}`).then((r) => r.data);
export const sendNewsletter = (id) => api.post(`/newsletters/${id}/send`).then((r) => r.data);

// ---- Alertes de sortie (« Me prévenir »)
export const getWatch = (cid) => api.get(`/creations/${cid}/watch`).then((r) => r.data);
export const watchCreation = (cid, email = "") => api.post(`/creations/${cid}/watch`, { email }).then((r) => r.data);
export const unwatchCreation = (cid) => api.delete(`/creations/${cid}/watch`).then((r) => r.data);

// ---- Tes chiffres : visites anonymes (un identifiant aléatoire par navigateur, rien d'autre)
const visitorId = () => { try { let v = localStorage.getItem("nx-vid"); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("nx-vid", v); } return v; } catch (_) { return "anon"; } };
export const hit = (kind, p = {}) => { try { api.post("/stats/hit", { kind, vid: visitorId(), ...p }).catch(() => {}); } catch (_) { /* jamais bloquant */ } };
export const getStats = (days = 30) => api.get(`/stats?days=${days}`).then((r) => r.data);

// ---- Sauvegarde complète (admin) : le fichier se télécharge
export const downloadBackup = async () => {
  const r = await api.get("/admin/backup", { responseType: "blob", timeout: 180000 });
  const url = URL.createObjectURL(r.data); const a = document.createElement("a");
  a.href = url; a.download = `station-nexus-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
};

// ---- Le lien à partager : il passe par la page d'aperçu du serveur (titre, texte et image dans WhatsApp, Messages, Discord…)
export const shareLink = (id, unitIndex) => {
  if (!id) return /^https?:\/\//.test(API) ? `${API}/s` : urlIci(); // la Station elle-même : son nom, son accroche, sa bannière
  if (/^https?:\/\//.test(API)) return `${API}/s/${id}${unitIndex != null && unitIndex >= 0 ? `?u=${unitIndex}` : ""}`;
  return `${urlIci()}/oeuvre/${id}`;
};
