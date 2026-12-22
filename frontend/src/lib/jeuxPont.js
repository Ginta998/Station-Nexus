// 22 déc. : ce que la Station prête à ses jeux (public/modules/jeux) : ses sons et ses albums. Jamais les albums privés.
import { playSon } from "@/lib/sound";
import { ALBUMS, loadMusicStatus, hasTrack, trackUrl } from "@/lib/albums";

const dispo = (k) => (ALBUMS.find((a) => a.key === k)?.tracks || []).filter((t) => hasTrack(t.file));
// un morceau de l'album demandé ; s'il n'est pas là, un autre album calme ; rien si aucune musique n'est branchée
async function piste(album, i = 0) {
  await loadMusicStatus();
  const L = [album, "piano", "orient", "chill-cat"].map(dispo).find((x) => x.length); if (!L) return null;
  const u = await trackUrl(L[((i % L.length) + L.length) % L.length].file); return u ? new URL(u, document.baseURI).href : null;
}
try { window.NX_JEUX = Object.freeze({ son: (id, g = 1) => playSon(id, { gain: g }), piste, tenir: (oui) => window.dispatchEvent(new CustomEvent("nx-jeu-musique", { detail: !!oui })) }); } catch (_) { /* rien */ }
