import { portraitUrl } from "@/lib/portraits";

// Le champ piège de la garde anti-robot : invisible et ignoré par un humain (et par les lecteurs d'écran), rempli par un robot.
// Et Punk, le robot de surveillance de Sayuri, qui fait la vérification en silence (lib/garde.js).
export default function Piege() {
  return (<>
    <input name="site_web" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" defaultValue="" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
    <p className="piege-punk" title="Punk, le robot de Sayuri, pose une petite énigme à ton appareil, en silence. Rien à cocher, rien n'est pisté. Un robot qui insiste reçoit des énigmes de plus en plus dures.">
      <img src={portraitUrl("mono", "r-default")} alt="" width="22" height="22" style={{ imageRendering: "pixelated", borderRadius: 4, background: "#0d0f12" }} />
      <span>Punk vérifie que tu n'es pas un robot. Rien à cocher.</span>
    </p>
  </>);
}
