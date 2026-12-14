import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { IoCheckmarkCircle, IoAlertCircle, IoPlayOutline, IoShieldCheckmarkOutline, IoPhonePortraitOutline, IoDesktopOutline } from "react-icons/io5";
import { api } from "@/lib/api";

/*
  Tour de contrôle › Sécurité › Vérifications : tout ce qui vérifie la Station, au même endroit.
  - Le Contrôle de la Station : lancé d'ici, il passe tes vraies créations sous le scanner (dans l'Atelier).
  - Les vérifications d'avant push : le test de sécurité et les parcours (un robot rejoue les gestes importants dans
    l'aperçu, au téléphone et à l'ordinateur). Leur dernier résultat arrive avec le push (backend/tour/verifications.json).
*/
const quand = (d) => { try { return new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }); } catch (_) { return d; } };

export default function TourVerifications() {
  const nav = useNavigate();
  const { data: v, isLoading } = useQuery({ queryKey: ["tour-verifs"], queryFn: () => api.get("/admin/vision/verifications").then((r) => r.data), staleTime: 60000 });
  const lancerControle = () => { try { sessionStorage.setItem("nx-at-view", "controle"); } catch (_) { /* rien */ } nav("/atelier"); };
  const P = v?.parcours || [];
  const noms = [...new Set(P.map((x) => x.nom))];
  const nomsStation = noms.filter((n) => !n.startsWith("artefact_")); const nomsArt = noms.filter((n) => n.startsWith("artefact_"));
  const ko = P.filter((x) => !x.ok);
  const s = v?.securite;
  return (
    <div className="tv" data-testid="tour-verifications">
      <section className="tc-card tv-ctl">
        <h3 className="tc-h">Le Contrôle de la Station</h3>
        <p>Chaque création de ta vraie Station passe sous le scanner : l'affiche, le contenu, le Manuscrit, l'objet, les liens des épisodes, les dates. Vert : en ordre. Orange : à regarder, avec « Aller voir ». Il ne change rien.</p>
        <button type="button" className="tv-go" onClick={lancerControle} data-testid="tour-controle-go"><IoPlayOutline /> Lancer le Contrôle</button>
        <small>À lancer après chaque push, ou quand tu veux.</small>
      </section>

      <section className="tc-card">
        <h3 className="tc-h">Les vérifications d'avant push</h3>
        {isLoading ? <p>…</p> : !v?.date ? <p>Pas encore de résultat : il arrive avec le prochain push.</p> : <>
          <p className="tv-date">Dernier passage : {quand(v.date)}</p>
          <div className="tv-scores">
            <div className={"tv-score" + (s && s.ok === s.total ? " ok" : " ko")}><IoShieldCheckmarkOutline /><b>{s ? `${s.ok} / ${s.total}` : "?"}</b><span>test de sécurité</span><small>Le « bunker » : chaque attaque connue est rejouée contre le serveur.</small></div>
            <div className={"tv-score" + (!ko.length ? " ok" : " ko")}>{!ko.length ? <IoCheckmarkCircle /> : <IoAlertCircle />}<b>{P.length - ko.length} / {P.length}</b><span>parcours</span><small>Un robot rejoue les gestes importants dans l'aperçu, au téléphone et à l'ordinateur.</small></div>
          </div>
          {[["La Station et l'Atelier", nomsStation], ["Les artefacts", nomsArt]].filter(([, L]) => L.length).map(([titre, L0]) => <div key={titre}><p className="tv-groupe">{titre}</p><ol className="tv-list">
            {L0.map((n) => { const L = P.filter((x) => x.nom === n); const tous = L.every((x) => x.ok); return (
              <li key={n} className={tous ? "ok" : "ko"}>
                <span className="tv-led" aria-hidden="true" />
                <div><b>{L[0].quoi}</b>
                  <span className="tv-tailles">{L.map((x) => <em key={x.taille} className={x.ok ? "ok" : "ko"} title={x.msg || "OK"}>{x.taille < 600 ? <IoPhonePortraitOutline /> : <IoDesktopOutline />} {x.ok ? "OK" : "échec"}</em>)}</span>
                  {L.filter((x) => !x.ok).map((x) => <small key={x.taille} className="tv-msg">{x.taille < 600 ? "Téléphone" : "Ordinateur"} : {x.msg}</small>)}
                </div>
              </li>); })}
          </ol></div>)}
        </>}
      </section>
    </div>
  );
}
