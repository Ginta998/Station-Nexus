// Le tampon de Bunny : un rond d'encre, un mot autour, le lapin au milieu (au pinceau). Une seule couleur, comme un vrai tampon.
import { useId } from "react";
import { StationMark } from "@/components/StationLogo";
export default function TamponBunny({ mot = "Merci", expr = "doux", className = "" }) {
  const id = useId().replace(/:/g, ""); const t = `${mot} · Station Nexus · `.toUpperCase();
  return <span className={"tb " + className} aria-hidden="true"><svg viewBox="0 0 100 100"><defs><path id={id} d="M50,50 m-37.5,0 a37.5,37.5 0 1,1 75,0 a37.5,37.5 0 1,1 -75,0" /></defs>
    <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="2.6" /><circle cx="50" cy="50" r="31.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
    <text fill="currentColor" fontSize="8.6" fontWeight="700" style={{ fontFamily: "var(--font-body,inherit)" }}><textPath href={"#" + id} textLength="232" lengthAdjust="spacing">{t}</textPath></text></svg><StationMark expr={expr} wink={false} tex="pinceau" /></span>;
}
