// Les questions personnelles trop tôt : si on leur demande de parler d'elles avant de les connaître un peu,
// chacune répond selon son caractère (Rei s'ouvre vite, Sayuri et Inès beaucoup moins). niveau = niveau de lien (src/lib/lien.js) avant de se confier : 1 De passage, 2 Habitué·e.
export const RETICENCE = {
  rei: { niveau: 1, expr: "rougit", say: "*Elle se gratte la nuque, toute rouge.* Euh… on vient de se rencontrer, non ? D'habitude je raconte ma vie à tout le monde, mais là… laisse-moi ⟨te¦vous⟩ connaître un peu d'abord !" },
  elise: { niveau: 1, expr: "sourire", say: "*Elle sourit, doucement.* Ce sont de longues histoires, et on se connaît à peine. Prends un thé avec moi d'abord, un de ces jours. Après, je te raconterai." },
  mina: { niveau: 2, expr: "sourire", say: "*Un sourire parfait, très poli.* Je suis l'hôtesse du Marketplace. C'est tout ce qu'il y a à savoir pour l'instant. Le reste… quand nous nous connaîtrons mieux. De la tenue, voyez-vous." },
  ines: { niveau: 2, expr: "serieuse", say: "On se connaît à peine. Je ne raconte pas ma vie à quelqu'un que je viens de rencontrer. ⟨Reviens¦Revenez⟩ plus souvent. On verra." },
  sayuri: { niveau: 2, expr: "serieuse", say: ["*Elle remonte ses lunettes du majeur. Elle ne sourit pas.* Ces informations ne te sont pas nécessaires.", "*Elle ne lève même pas les yeux de l'écran.* Non. On ne se connaît pas.", "Accès refusé. *un temps* C'est une blague. À moitié. Reviens dans quelque temps."] },
};
