import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { getDefense } from "@/lib/api";
import { DefenseAdmin } from "@/components/PrivacyTools";
import Dialogue from "@/components/equipe/Dialogue";
import { EQUIPE, RULE_EQUIPE } from "@/data/equipe";
import { SAYURI_PAGE } from "@/data/equipe/sayuri";
import "@/components/atelier/securite.css";

// La page Sécurité : celle de Sayuri, la Sentinelle. Visible seulement par l'admin (dans l'Atelier).
// Elle ne fait qu'expliquer et régler : les défenses tournent même si la page est fermée ou masquée.
const DEFENSES = [
  { k: "serveur", on: true, t: "Le serveur décide de tout", fait: "Chapitres payants, bêta-lecture privée, œuvres 18+, liens de lecteurs : chaque accès est vérifié par le serveur, à chaque fois.", pas: "Il n'empêche pas une personne autorisée de lire, puis de recopier à la main ce qu'elle a lu." },
  { k: "pieges", on: true, t: "Les adresses pièges", fait: "Des adresses que personne n'a de raison d'appeler. Chaque visite y est notée avec un niveau : Curieux, Fouille, Attaque.", pas: "Elles ne bloquent personne d'elles-mêmes : c'est toi qui décides, dans le rapport." },
  { k: "blocage", on: true, t: "Le blocage sur décision", fait: "Tu bloques une adresse 6 heures ou 7 jours, tu lèves un blocage, ou tu classes sans suite. Ta propre adresse ne peut pas être bloquée.", pas: "Une adresse peut être partagée (opérateur mobile, école) : bloquer une adresse, c'est parfois bloquer plusieurs personnes." },
  { k: "signature", on: true, t: "La signature de la Station", fait: "Un marqueur unique posé dans la page, les styles et les réponses du serveur. Une copie de la Station le porte : c'est une preuve.", pas: "Elle n'empêche pas la copie ; elle permet de la prouver." },
  { k: "sources", on: true, t: "Les cartes des sources coupées", fait: "Le site publié ne livre plus le code d'origine, avec ses commentaires, à qui le demande.", pas: "Le code qui tourne dans le navigateur reste lisible, en version compactée : c'est le cas de tous les sites." },
  { k: "mineurs", on: true, t: "Les mineurs et le 18+", fait: "Un compte de moins de 18 ans ne reçoit rien d'une œuvre 18+ (texte, film, liens). Un adulte connecté passe sans redire son âge.", pas: "Un visiteur sans compte confirme son âge lui-même : c'est une déclaration, pas une vérification d'identité." },
  { k: "limites", on: true, t: "Les limites anti-abus", fait: "Tentatives de connexion, commentaires, retours de bêta-lecture : au-delà d'un certain rythme, le serveur ralentit l'expéditeur.", pas: "Elles ne distinguent pas une personne pressée d'un robot lent." },
  { k: "equipe", on: true, t: "Les portraits de l'Équipe Nexus", fait: "Personne ne peut prendre le portrait d'un membre de l'Équipe : le serveur le refuse. Personne ne peut se faire passer pour elles.", pas: "Quelqu'un peut toujours écrire « je suis Sayuri » dans un message. " + RULE_EQUIPE },
  { k: "filigrane", on: false, t: "Le filigrane", fait: "Une marque invisible sur chaque lecture ; une marque visible très discrète sur les extraits et les essais ; visible sur les créations payantes si l'artiste le veut.", pas: "Il n'empêche pas une capture d'écran : il permet de savoir d'où elle vient." },
  { k: "aspiration", on: false, t: "La détection d'aspiration", fait: "Un compte ou une adresse qui ouvre des dizaines de chapitres en quelques secondes est ralenti, puis signalé ici.", pas: "Elle ne bloque pas un lecteur qui lit vite : seulement les rythmes impossibles pour un humain." },
  { k: "2fa", on: false, t: "La double clé de ton compte", fait: "Un code en plus du mot de passe pour entrer en admin, et une alerte à chaque connexion depuis un nouvel appareil.", pas: "Elle ne protège pas un appareil déjà ouvert et laissé sans surveillance." },
  { k: "journal", on: false, t: "Le journal des actions sensibles", fait: "Qui a supprimé, changé un prix, exporté, et quand.", pas: "Il raconte, il n'empêche pas." },
  { k: "liens", on: false, t: "Les liens médias éphémères", fait: "Les vidéos et les sons servis par des liens qui expirent en quelques minutes.", pas: "Ils n'empêchent pas d'enregistrer l'écran pendant la lecture." },
  { k: "csp", on: false, t: "La politique de sécurité du navigateur", fait: "Le navigateur refuse tout script qui ne vient pas de la Station.", pas: "Elle ne protège pas d'un appareil déjà infecté." },
];

export default function SecuriteView({ at }) {
  const { data } = useQuery({ queryKey: ["defense"], queryFn: getDefense, retry: 0, refetchInterval: 60000 });
  const sus = Array.isArray(data?.suspects) ? data.suspects : [];
  const sec = at.config?.securite || {};
  const fresh = sec.backup && Date.now() - new Date(sec.backup).getTime() < 30 * 864e5;
  const todo = (sec.repo ? 0 : 1) + (fresh ? 0 : 1);
  const ctx = useMemo(() => ({ h: new Date().getHours(), n: sus.length, max: sus.reduce((a, x) => Math.max(a, x.level || 0), 0), att: sus.filter((x) => x.level >= 3).length, top: sus[0], todo, repo: !!sec.repo, backup: fresh }), [data, sec.repo, sec.backup]); // eslint-disable-line react-hooks/exhaustive-deps
  const state = ctx.max >= 3 ? "alert" : ctx.n ? "watch" : "calm";
  const go = (a) => { const el = document.getElementById("sec-" + a); el?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const tick = (k, v) => at.saveConfig({ securite: { ...sec, [k]: v } });
  const m = EQUIPE.sayuri; const [talk, setTalk] = useState(true);
  return (
    <section className="at-view sec" data-testid="atelier-securite">
      <header className={"sec-head s-" + state}>
        <div className="sec-por"><img src={m.portrait} alt={m.nom} draggable="false" /><span className="sec-ring" aria-hidden="true" /></div>
        <div className="sec-talk">
          <p className="at-eyebrow mono">// SÉCURITÉ · TA PAGE, ET LA SIENNE</p>
          <h1>Sécurité</h1>
          <p className="sec-lead">{m.voix} Elle te parle dans sa bulle : le rapport, ce qu'il reste à régler, et chaque défense expliquée. Toi seul vois cette page.</p>
          {!talk && <button className="at-btn" onClick={() => setTalk(true)} data-testid="sec-talk">Parler à Sayuri</button>}
        </div>
      </header>

      {createPortal(talk ? <div className="eq-float" data-testid="sec-float"><Dialogue who="sayuri" script={SAYURI_PAGE} ctx={ctx} onAction={go} onClose={() => setTalk(false)} key={data ? "ok" : "wait"} testid="sec-sayuri" /></div>
        : <button className="eq-chip" style={{ "--eq": m.couleur }} onClick={() => setTalk(true)} aria-label="Parler à Sayuri" data-testid="sec-chip"><img src={m.portrait} alt="" /></button>, document.body)}

      <p className="ar-sec mono" id="sec-rapport"><b>01</b> LE RAPPORT <i>visites suspectes et blocages</i></p>
      <div className="sec-box"><DefenseAdmin /></div>

      <p className="ar-sec mono" id="sec-controle"><b>02</b> LA LISTE DE CONTRÔLE <i>{todo ? `${todo} point${todo > 1 ? "s" : ""} à régler` : "tout est vert"}</i></p>
      <div className="sec-checks">
        <label className={"sec-chk" + (sec.repo ? " ok" : "")}><input type="checkbox" checked={!!sec.repo} onChange={(e) => tick("repo", e.target.checked)} data-testid="sec-repo" /><span><b>Le dépôt GitHub est privé</b><small>Tant qu'il est public, tout le code s'y lit. GitHub › Settings › Danger Zone › Change visibility. Avant, vérifie que le site sait toujours se mettre à jour.</small></span></label>
        <label className={"sec-chk" + (fresh ? " ok" : "")}><input type="checkbox" checked={!!fresh} onChange={(e) => tick("backup", e.target.checked ? new Date().toISOString() : "")} data-testid="sec-backup" /><span><b>Une sauvegarde de moins d'un mois</b><small>{sec.backup ? `Dernière cochée le ${new Date(sec.backup).toLocaleDateString("fr-FR")}. ` : ""}Réglages › Admin › Sauvegarde, puis coche ici.</small></span></label>
        {DEFENSES.filter((d) => d.on).map((d) => <div key={d.k} className="sec-chk ok auto"><i aria-hidden="true">✓</i><span><b>{d.t}</b><small>En place.</small></span></div>)}
      </div>

      <p className="ar-sec mono" id="sec-defenses"><b>03</b> LES DÉFENSES <i>{DEFENSES.filter((d) => d.on).length} en place · {DEFENSES.filter((d) => !d.on).length} à venir</i></p>
      <div className="sec-defs">
        {DEFENSES.map((d) => (
          <article key={d.k} className={"sec-def" + (d.on ? " on" : "")} data-testid={`sec-def-${d.k}`}>
            <p className="mono sec-st">{d.on ? "EN PLACE" : "À VENIR"}</p>
            <h3>{d.t}</h3>
            <p><b>Ce qu'elle fait.</b> {d.fait}</p>
            <p className="pas"><b>Ce qu'elle ne fait pas.</b> {d.pas}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
