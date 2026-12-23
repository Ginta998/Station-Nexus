import { themeDef } from "@/lib/themeStore";
import { decorOf } from "@/lib/decors";

// le décor d'un thème (sa vignette et son image entière), ou null s'il n'en a pas
export const decorTheme = (key, st) => { const d = themeDef(key, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null; return L?.decor ? decorOf(L.decor) : null; };
