import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import AfficheVive from "@/components/affiche/AfficheVive";
import { enAffiche, imageUne, reglageDe } from "@/lib/une";

// La une en éventail (Brichel, 26 déc.) : la création en grand devant, celle d'avant dépasse à gauche, la suivante à droite.
// Passer à la suivante : elle vient de la droite et se pose sur le paquet. Rien n'est coupé, aucune ombre portée.
// À gauche, un point par création (comme Final Fantasy XIV) : le nombre se voit, et chacun se touche.
const place = (i, idx, n) => { const d = (i - idx + n) % n; return d === 0 ? "devant" : d === 1 ? "apres" : d === n - 1 ? "avant" : "loin"; };

export default function UneEventail({ heroes, idx, une, video, doigt, surMot, onAller, onOuvrir }) {
  const n = heroes.length; const aller = (d) => onAller((idx + d + n) % n);
  return (
    <div className="evt" data-testid="une-eventail" {...doigt}>
      {n > 1 && <div className="evt-n">
        <div className="evt-d">{heroes.map((h, i) => <button key={h.id} type="button" aria-label={`${i + 1} sur ${n} : ${h.title}`} aria-current={i === idx || undefined} onClick={() => i !== idx && onAller(i)} data-testid="une-point"><i /></button>)}</div>
        <button type="button" className="evt-a" onClick={() => aller(-1)} aria-label="Précédente" data-testid="une-avant"><IoChevronBack size={20} /></button>
        <button type="button" className="evt-a" onClick={() => aller(1)} aria-label="Suivante" data-testid="une-apres"><IoChevronForward size={20} /></button>
      </div>}
      <div className={"evt-p" + (n === 1 ? " seule" : n === 2 ? " deux" : "")}>
        {heroes.map((h, i) => {
          const p = place(i, idx, n), im = imageUne(h, une, 900), aff = enAffiche(h, une), devant = p === "devant";
          const entiere = !aff && (h.annonce ? !!im : !h.has_bg && h.has_poster); // une image debout se montre en entier
          return (
            <button key={h.id} type="button" className={`evt-c ${p}${entiere ? " debout" : ""}`} tabIndex={p === "loin" ? -1 : 0} aria-hidden={p === "loin" || undefined}
              aria-label={devant ? `Ouvrir ${h.title}` : `Voir ${h.title}`} onClick={() => (devant ? onOuvrir(h) : aller(p === "avant" ? -1 : 1))}>
              {im ? <><i className="evt-f" style={{ backgroundImage: `url("${im}")` }} />{entiere && <img src={im} alt="" />}</> : <span className="evt-k" aria-hidden="true">{h.kanji || h.title[0]}</span>}
              {devant && aff && !video && <AfficheVive it={h} kind="une" ajuste="contain" />}
              {!aff && reglageDe(une, h.id).titre !== "non" && !(devant && video) && <span className="evt-t"><small>{surMot(h)}</small><b>{h.title}</b></span>}
              {devant && video}
              <i className="evt-v" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
