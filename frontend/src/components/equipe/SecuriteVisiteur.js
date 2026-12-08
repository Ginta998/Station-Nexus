import { IoLockClosedOutline, IoPersonCircleOutline, IoChatbubblesOutline, IoFolderOpenOutline, IoFlagOutline } from "react-icons/io5";
import { MyData } from "@/components/PrivacyTools";
import { RULE_EQUIPE } from "@/data/equipe";

// Paramètres › Sécurité, pour tout le monde : ce qui protège les œuvres et le compte, en quatre cartes lisibles d'un coup d'œil.
// Rien sur les pièges ni sur la Sentinelle : un garde qui raconte ses rondes n'est plus un garde.
const CARTES = [
  { ic: IoLockClosedOutline, t: "Les œuvres sont protégées", p: "Ce qui est payant, privé ou réservé aux adultes est vérifié par le serveur à chaque accès. Une page ne peut pas « oublier » de demander." },
  { ic: IoPersonCircleOutline, t: "Ton compte", p: "Ton mot de passe ne voyage jamais en clair. Après trop d'essais, le serveur ralentit. Choisis un mot de passe que tu n'utilises nulle part ailleurs." },
  { ic: IoChatbubblesOutline, t: "Reconnaître l'Équipe", p: RULE_EQUIPE },
  { ic: IoFlagOutline, t: "Un problème ?", p: "Une œuvre qui te choque, un message étrange, une copie d'œuvre ailleurs : signale-le depuis la fiche ou le menu « … ». Une personne le lit." },
];
export default function SecuriteVisiteur() {
  return (
    <div className="secv" data-testid="secu-visiteur">
      <div className="secv-grid">
        {CARTES.map(({ ic: Ic, t, p }) => (
          <div key={t} className="secv-card"><span className="secv-ic"><Ic size={20} /></span><b>{t}</b><p>{p}</p></div>
        ))}
      </div>
      <div className="secv-card secv-data"><span className="secv-ic"><IoFolderOpenOutline size={20} /></span><b>Tes données</b><MyData /></div>
    </div>
  );
}
