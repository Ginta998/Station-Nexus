import Visage from "@/components/equipe/Visage";

// Rei à la place de Bunny dans le terminal de bord (l'IA de l'Atelier) : mêmes poses qu'avant, traduites en expressions
const EXPR = { thumbs: "neutre", sad: "inquiete", excited: "heureuse", wave: "sourire", neutral: "sourire", happy: "heureuse" };
export default function ReiFace({ pose = "neutral", size = 66, talking = false, className = "", testid }) {
  return (
    <span className={"bn-rei " + className} style={{ width: size, height: size }} data-testid={testid} data-pose={pose} aria-label="Rei">
      <Visage who="rei" expr={EXPR[pose] || "sourire"} talking={talking} />
    </span>
  );
}
