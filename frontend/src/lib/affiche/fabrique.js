// Une affiche composée part en deux temps : ses images tout de suite, puis ses films, fabriqués derrière pendant qu'on continue.
import { toast } from "sonner";
import { getAffiche, saveAffiche, uploadVideo } from "@/lib/api";
import { pret, enPaysage, enFilm, derriere, DEBOUT, UNE, FOND, FOND_V } from "./atelier";

const TOURS = new Map(); // une œuvre -> la fabrication en cours (une nouvelle affiche arrête l'ancienne)
export const enCours = (id) => TOURS.has(id);
if (typeof window !== "undefined") window.addEventListener("beforeunload", (e) => { if (TOURS.size) { e.preventDefault(); e.returnValue = ""; } });

export async function poserAffiche(id, r, onFini) { // r : ce que rend l'atelier { poster, une, reglages, sources, oeuvre }
  const { affiche } = await saveAffiche(id, { poster: r.poster, une: r.une, fond: r.fond, fond_v: r.fond_v, reglages: { ...r.reglages, _o: { ...r.oeuvre, images: undefined } }, sources: r.sources });
  animer(id, affiche, { reglages: r.reglages, sources: r.sources, oeuvre: r.oeuvre }, onFini); return affiche;
}
// l'artiste revient alors que les films manquent (page fermée trop tôt) : on les refait
export async function reprendre(id, affiche, onFini) { if (enCours(id)) return; try { const g = await getAffiche(id); if (g?.reglages && g.v === affiche.v) animer(id, affiche, { reglages: g.reglages, sources: g.sources, oeuvre: g.reglages._o || {} }, onFini); } catch (_) { /* une autre fois */ } }

export async function animer(id, affiche, { reglages, sources, oeuvre }, onFini) {
  if (reglages?.fixe) { TOURS.delete(id); return; } // une affiche qui ne bouge pas : son image suffit
  const moi = {}; TOURS.set(id, moi); const mort = () => TOURS.get(id) !== moi, tid = "affiche-" + id; let dit = -1;
  const dire = (k) => { const n = Math.floor(k * 20) * 5; if (n !== dit) { dit = n; toast.loading(`L'affiche s'anime · ${n} %`, { id: tid }); } };
  dire(0); let veille = null; try { veille = await navigator.wakeLock?.request("screen"); } catch (_) { /* rien */ }
  try {
    const O = { ...oeuvre, images: sources }, S = await pret(reglages, O), P = await pret(enPaysage(reglages), O), D = derriere(S), L = [["une", UNE, P], ["affiche", DEBOUT, S], ["fond_v", FOND_V, D], ["fond", FOND, derriere(P)]], poids = ([, f]) => f.film.w * f.film.h * f.film.tours, tot = L.reduce((n, x) => n + poids(x), 0); let fait = 0;
    for (const x of L) {
      const [kind, f, Si] = x, a = fait / tot, b = (fait += poids(x)) / tot, film = await enFilm(Si, f.film, (k) => dire(a + (b - a) * k * 0.97), mort); if (!film || mort()) return;
      await uploadVideo(id, kind, new File([film], `${kind}.${film.type.includes("webm") ? "webm" : "mp4"}`, { type: film.type }), null, affiche.v);
      if (mort()) return; onFini?.(kind);
    }
    toast.success("L'affiche bouge : à la une et sur la page de l'œuvre", { id: tid });
  } catch (e) { if (!mort()) toast.info(e?.response ? "L'affiche est en place, sans mouvement : la vidéo n'est pas partie. Rouvre l'œuvre pour réessayer." : "L'affiche est en place, sans mouvement : cet appareil ne sait pas fabriquer la vidéo.", { id: tid }); }
  finally { if (!mort()) TOURS.delete(id); veille?.release?.().catch?.(() => {}); }
}
