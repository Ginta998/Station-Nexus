import { useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { reprendreAccueil } from "@/lib/accueil";
import { loadThemes } from "@/lib/themeStore";

// Les thèmes de la Station, lus à l'arrivée. Le studio qui les fabrique (ThemeStudio) ne se charge que si on l'ouvre.
export default function ThemeLoader() {
  const { isAdmin } = useApp();
  useEffect(() => { loadThemes(isAdmin).then(() => { if (isAdmin) reprendreAccueil(); }); }, [isAdmin]);
  return null;
}
