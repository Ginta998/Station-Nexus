// Le champ piège de la garde anti-robot : invisible et ignoré par un humain (et par les lecteurs d'écran), rempli par un robot.
export default function Piege() {
  return <input name="site_web" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" defaultValue="" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />;
}
