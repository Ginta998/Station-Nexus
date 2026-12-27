import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoServerOutline, IoWarningOutline, IoBanOutline, IoFingerPrintOutline, IoCodeSlashOutline, IoLockClosedOutline, IoSpeedometerOutline, IoIdCardOutline, IoWaterOutline, IoCloudDownloadOutline, IoKeyOutline, IoListOutline, IoTimerOutline, IoShieldOutline, IoCheckmark, IoChevronDown, IoExtensionPuzzleOutline, IoSearchOutline, IoAlarmOutline, IoHelpBuoyOutline, IoBookOutline, IoHardwareChipOutline } from "react-icons/io5";
import { estPlateforme } from "@/lib/plateforme";
import { api, getDefense, blockIp, unblockIp, dismissIp, listCreations } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import Dialogue from "@/components/equipe/Dialogue";
import { EQUIPE, RULE_EQUIPE } from "@/data/equipe";
import { SAYURI_PAGE } from "@/data/equipe/sayuri";
import { useQuest } from "@/components/equipe/memoire";
import "@/components/atelier/securite.css";
import { DoubleCleReglage, Journal, Filigrane, useDoubleCle } from "@/components/atelier/SecuriteOutils";

// La page Sécurité : celle de Sayuri, la Sentinelle. Visible seulement par l'admin (dans l'Atelier).
// Elle ne fait qu'expliquer et régler : les défenses tournent même si la page est fermée ou masquée.
const DEFENSES = [
  { k: "serveur", I: IoServerOutline, on: true, t: "Le serveur décide de tout", fait: "Chapitres payants, bêta-lecture privée, œuvres 18+, liens de lecteurs : chaque accès est vérifié par le serveur, à chaque fois.", pas: "Il n'empêche pas une personne autorisée de lire, puis de recopier à la main ce qu'elle a lu." },
  { k: "pieges", I: IoWarningOutline, on: true, t: "Les adresses pièges", fait: "Des adresses que personne n'a de raison d'appeler, dont celles que tous les outils de scan essaient en premier (.env, .git, wp-login, phpmyadmin, swagger, graphql…). Elles répondent « introuvable », mais chaque visite est notée avec un niveau : Curieux, Fouille, Attaque.", pas: "Un curieux (une seule porte, depuis un navigateur) n'est jamais bloqué : il reste dans le rapport, et tu décides." },
  { k: "fouilleurs", I: IoSearchOutline, on: true, t: "Les fouilleurs repérés", fait: "Une adresse qui essaie vingt-cinq routes inexistantes de l'API en cinq minutes, c'est un outil qui fouille (ffuf, gobuster…) : c'est noté « énumération », et traité comme une attaque.", pas: "Une œuvre introuvable, même plusieurs fois, ne compte pas : seules les routes qui n'existent pas comptent." },
  { k: "quarantaine", I: IoAlarmOutline, on: true, t: "La quarantaine automatique", fait: "Une vraie attaque (niveau Attaque, ou une énumération) : Sayuri ferme la porte tout de suite, jusqu'à ce que tu la rouvres. À ta prochaine visite, l'alerte rouge te dit tout. La personne bloquée voit « Accès suspendu » et peut t'écrire un message (trois par jour, vérifiés par Punk).", pas: "Une adresse peut être partagée (opérateur mobile, école) : c'est pour ça qu'on peut t'écrire, et que la quarantaine attend toujours ta décision pour se lever." },
  { k: "blocage", I: IoBanOutline, on: true, t: "Le blocage sur décision", fait: "6 heures, 7 jours ou jusqu'à nouvel ordre, pour les visites que Sayuri n'a pas bloquées seule ; tu lèves un blocage quand tu veux. Ta propre adresse ne peut pas être bloquée, et ton compte passe toujours.", pas: "Une adresse peut être partagée : bloquer une adresse, c'est parfois bloquer plusieurs personnes." },
  { k: "secours", I: IoHelpBuoyOutline, on: true, t: "La question de secours", fait: "Chaque membre choisit une question à l'inscription (ou dans ses Paramètres). Si une connexion paraît suspecte (nouvel appareil, trois échecs dans l'heure, adresse déjà repérée), Sayuri coupe la parole et la pose : rien ne s'ouvre avant la bonne réponse. Une erreur : « Non, ce n'est pas ça. Réfléchis », et l'indice. Trois erreurs : le compte et l'adresse passent en quarantaine, jusqu'à ta décision. La réponse n'est jamais gardée en clair, et la changer demande le mot de passe.", pas: "Elle ne protège pas un compte sans question (Sayuri invite à en choisir une), ni quelqu'un qui connaît la réponse. Ton compte à toi a la double clé à la place." },
  { k: "punk", I: IoExtensionPuzzleOutline, on: true, t: "Punk, la garde anti-robot", fait: "Avant chaque inscription, connexion, commentaire, abonnement, signalement ou message de déblocage, Punk pose en silence une petite énigme à l'appareil (une preuve de travail). Un humain ne voit rien. Un robot qui réclame énigme sur énigme en reçoit de plus en plus dures, jusqu'à plusieurs secondes de calcul chacune. Plus un champ piège invisible que seuls les robots remplissent.", pas: "Il n'arrête pas un humain payé pour remplir des formulaires : il rend seulement les robots lents et chers." },
  { k: "plafond", I: IoBookOutline, on: true, t: "Le carnet qui ne déborde pas", fait: "Le journal de Sayuri garde au plus 600 traces en dix minutes, toutes adresses confondues : une attaque venue de milliers d'adresses ne peut pas remplir la base ni la ralentir.", pas: "Au-delà du plafond, les visites ne sont plus notées une par une (elles sont quand même refusées)." },
  { k: "sansia", I: IoHardwareChipOutline, on: true, t: "Aucune intelligence artificielle", fait: "Toutes ces défenses sont des règles écrites à la main : des comptes, des seuils, des énigmes. Aucune IA ne lit les visites, les messages ou les œuvres, et rien n'est envoyé à un service d'IA. Les robots d'IA (entraînement, agents) sont refusés à l'entrée par le fichier robots.txt.", pas: "Un robot d'IA malhonnête peut ignorer robots.txt : c'est alors aux pièges et à Punk de le repérer." },
  { k: "signature", I: IoFingerPrintOutline, on: true, t: "La signature", fait: "Un marqueur unique posé dans la page, les styles et les réponses du serveur. Une copie de la Station le porte : c'est une preuve.", pas: "Elle n'empêche pas la copie ; elle permet de la prouver." },
  { k: "sources", I: IoCodeSlashOutline, on: true, t: "Les sources cachées", fait: "Le site publié ne livre plus le code d'origine, avec ses commentaires, à qui le demande.", pas: "Le code qui tourne dans le navigateur reste lisible, en version compactée : c'est le cas de tous les sites." },
  { k: "mineurs", I: IoLockClosedOutline, on: true, t: "Les mineurs et le 18+", fait: "Un compte de moins de 18 ans ne reçoit rien d'une œuvre 18+ (texte, film, liens). Un adulte connecté passe sans redire son âge.", pas: "Un visiteur sans compte confirme son âge lui-même : c'est une déclaration, pas une vérification d'identité." },
  { k: "limites", I: IoSpeedometerOutline, on: true, t: "Les limites anti-abus", fait: "Tentatives de connexion, commentaires, retours de bêta-lecture : au-delà d'un certain rythme, le serveur ralentit l'expéditeur.", pas: "Elles ne distinguent pas une personne pressée d'un robot lent." },
  { k: "equipe", I: IoIdCardOutline, on: true, t: "Les portraits de l'Équipe", fait: "Personne ne peut prendre le portrait d'un membre de l'Équipe Nexus : le serveur le refuse.", pas: "Quelqu'un peut toujours écrire « je suis Sayuri » dans un message. " + RULE_EQUIPE },
  { k: "filigrane", I: IoWaterOutline, on: true, t: "Le filigrane", fait: "Une marque invisible dans chaque texte servi, propre au lecteur : collée ailleurs, elle te dit à qui le texte a été servi (outil plus bas). Une trame visible très pâle sur les extraits des œuvres payantes ; le pseudo du lecteur sur une œuvre payante si l'artiste coche « Filigrane visible ».", pas: "Il n'empêche pas une capture d'écran : il permet de savoir d'où elle vient." },
  { k: "aspiration", I: IoCloudDownloadOutline, on: true, t: "La détection d'aspiration", fait: "Une adresse qui enchaîne les pages de contenu à un rythme impossible pour un humain, ou un outil de copie connu, est ralentie une minute, puis signalée ici avec le niveau Fouille.", pas: "Elle ne bloque pas un lecteur qui lit vite : seulement les rythmes impossibles pour un humain." },
  { k: "2fa", I: IoKeyOutline, on: true, t: "La double clé", fait: "Un code de ton téléphone en plus du mot de passe pour entrer en admin (et dix codes de secours). Chaque connexion depuis un nouvel appareil est signalée dans le journal.", pas: "Elle ne protège pas un appareil déjà ouvert et laissé sans surveillance." },
  { k: "journal", I: IoListOutline, on: true, t: "Le journal des actions", fait: "Chaque modification faite en admin (créer, modifier, supprimer, exporter), chaque connexion et chaque code refusé, avec l'appareil et l'adresse.", pas: "Il raconte, il n'empêche pas." },
  { k: "liens", I: IoTimerOutline, on: true, t: "Les liens éphémères", fait: "Tes films se lisent par un lien signé pour ce spectateur et ce film, qui meurt après la séance (trois heures). Copié ailleurs, il ne sert à rien ; et plus aucun jeton de compte ne voyage dans les adresses.", pas: "Ils n'empêchent pas d'enregistrer l'écran pendant la lecture." },
  { k: "csp", I: IoShieldOutline, on: true, t: "Le bouclier du navigateur", fait: "Des consignes strictes pour le navigateur : connexion chiffrée imposée, ni plugins ni redirection de la page, l'API impossible à intégrer dans un autre site, caméra et micro jamais demandés.", pas: "Il ne bloque pas encore tous les scripts extérieurs (la Station lit des vidéos et des polices de services connus). Et il ne protège pas d'un appareil déjà infecté." },
];
const LVL = { 1: "Curieux", 2: "Fouille", 3: "Attaque" };
const when = (x) => new Date(typeof x === "number" ? x * 1000 : x).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Le rapport : chaque adresse suspecte, son niveau, et la décision (toujours la tienne)
function Rapport({ data, refetch }) {
  const qc = useQueryClient();
  const act = async (fn, ok) => { try { await fn(); toast.success(ok); refetch(); qc.invalidateQueries({ queryKey: ["defense"] }); } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); } };
  const sus = Array.isArray(data?.suspects) ? data.suspects : []; const blocks = Array.isArray(data?.blocks) ? data.blocks : [];
  const comptes = Array.isArray(data?.comptes) ? data.comptes : []; const msgs = (Array.isArray(data?.alertes) ? data.alertes : []).filter((a) => a.kind === "message").slice(0, 12);
  return (
    <div className="sec-rep">
      {sus.length === 0 ? <p className="sec-empty">Aucune visite suspecte. Les pièges n'ont pas bougé.</p> : sus.map((s) => (
        <article key={s.ip} className={"sec-sus l" + s.level} data-testid={`suspect-${s.ip}`}>
          <div className="sec-lv" aria-label={`Niveau ${LVL[s.level]}`}><i /><i /><i /><b>{LVL[s.level]}</b></div>
          <div className="sec-sus-b">
            <p className="sec-ip mono">{s.ip}{s.mine && <span className="sec-mine">ton adresse actuelle</span>}{s.blocked && <span className="sec-mine b">bloquée</span>}</p>
            <p className="sec-meta">{s.count} visite{s.count > 1 ? "s" : ""} · {s.count > 1 ? `du ${when(s.first)} au ${when(s.last)}` : when(s.last)}</p>
            <div className="sec-paths">{s.paths.map((p) => <span key={p} className="mono">{p}</span>)}</div>
            {s.ua && <p className="sec-ua mono">{s.ua}</p>}
            <div className="sec-acts">
              {!s.mine && !s.blocked && <>
                <button onClick={() => act(() => blockIp(s.ip, 6), "Bloquée 6 heures")}>Bloquer 6 h</button>
                <button onClick={() => act(() => blockIp(s.ip, 24 * 7), "Bloquée 7 jours")}>7 jours</button>
                <button className="hard" onClick={() => act(() => blockIp(s.ip, 0), "Bloquée jusqu'à nouvel ordre")} data-testid={`ban-${s.ip}`}>Jusqu'à nouvel ordre</button></>}
              <button className="soft" onClick={() => act(() => dismissIp(s.ip), "Ignorée : retirée de la liste, sans blocage")} title="La retire de la liste, sans la bloquer. Si elle revient, elle réapparaît.">Ignorer</button>
            </div>
          </div>
        </article>
      ))}
      {blocks.length > 0 && <div className="sec-blocks"><p className="mono">BLOQUÉES</p>{blocks.map((b) => <div key={b.ip} className="sec-blk"><span className="mono">{b.ip}</span><small>{b.auto ? `par Sayuri · ${b.raison || "attaque"}` : b.forever ? "jusqu'à nouvel ordre" : `jusqu'au ${when(b.until)}`}</small><button onClick={() => act(() => unblockIp(b.ip), "Quarantaine levée")}>Lever</button></div>)}</div>}
      {comptes.length > 0 && <div className="sec-blocks"><p className="mono">COMPTES EN QUARANTAINE</p>{comptes.map((u) => <div key={u.id} className="sec-blk"><span>{u.name}</span><small>{u.raison || "question de secours ratée"}{u.at ? ` · ${when(u.at)}` : ""}</small><button onClick={() => act(() => api.post(`/admin/defense/comptes/${u.id}/lever`), "Compte débloqué")}>Débloquer</button></div>)}</div>}
      {msgs.length > 0 && <div className="sec-blocks"><p className="mono">MESSAGES DES ADRESSES BLOQUÉES</p>{msgs.map((m) => <div key={m.id} className="sec-blk"><span className="mono">{m.ip}</span><small>« {m.texte} »{m.contact ? ` · ${m.contact}` : ""} · {when(m.at)}</small></div>)}</div>}
    </div>
  );
}

// utilisable partout (Atelier, ou en surimpression depuis la Station, les Paramètres ou le Marketplace) : elle lit la config elle-même
export default function SecuriteView({ onClose, vers = "" }) {
  // le rapport des attaques et le dépôt concernent toute la plateforme : un artiste voit ses défenses, sa sauvegarde, sa double clé
  const pf = estPlateforme();
  const qc = useQueryClient();
  const { data: cfg } = useQuery({ queryKey: ["atelier-config"], queryFn: atelierApi.config, staleTime: 60000 });
  const at = { config: cfg || {}, saveConfig: async (b) => { const c = await atelierApi.setConfig(b); qc.setQueryData(["atelier-config"], c); qc.setQueryData(["atelier"], (d) => (d ? { ...d, config: c } : d)); return c; } };
  const { data, refetch } = useQuery({ queryKey: ["defense"], queryFn: getDefense, enabled: pf, retry: 0, refetchInterval: 60000 });
  const sus = Array.isArray(data?.suspects) ? data.suspects : [];
  const nBlocks = Array.isArray(data?.blocks) ? data.blocks.length : 0;
  const sec = at.config?.securite || {};
  const fresh = sec.backup && Date.now() - new Date(sec.backup).getTime() < 30 * 864e5;
  const { data: dc } = useDoubleCle();
  const { data: allC = [] } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations(), staleTime: 300000 });
  const todo = (!pf || sec.repo ? 0 : 1) + (fresh ? 0 : 1) + (dc && !dc.on ? 1 : 0);
  const ctx = useMemo(() => ({ nb: allC.length, dc: !!dc?.on, h: new Date().getHours(), n: sus.length, max: sus.reduce((a, x) => Math.max(a, x.level || 0), 0), att: sus.filter((x) => x.level >= 3).length, top: sus[0], todo, repo: !pf || !!sec.repo, backup: fresh }), [data, sec.repo, sec.backup, dc, allC.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const state = ctx.max >= 3 ? "alert" : ctx.n ? "watch" : "calm";
  const go = (a) => document.getElementById("sec-" + a)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const tick = (k, v) => at.saveConfig({ securite: { ...sec, [k]: v } });
  const m = EQUIPE.sayuri; const [talk, setTalk] = useState(!vers); const quest = useQuest("sayuri", "securite", true, talk); const [open, setOpen] = useState("");
  const on = DEFENSES.filter((d) => d.on).length;
  useEffect(() => { if (!vers) return undefined; const t = setTimeout(() => go(vers), 120); return () => clearTimeout(t); }, [vers]); // eslint-disable-line react-hooks/exhaustive-deps
  let n = 0; const num = () => <span className="mono">{String((n += 1)).padStart(2, "0")}</span>;
  return (
    <section className="at-view sec" data-testid="atelier-securite">
      <header className={"sec-hero s-" + state}>
        <div className="sec-por"><img src={m.portrait} alt={m.nom} draggable="false" /><span className="sec-ring" aria-hidden="true" /><span className="sec-tag mono">{m.nom.toUpperCase()} · {m.role.toUpperCase()}</span></div>
        <div className="sec-console">
          <p className="at-eyebrow mono">// SÉCURITÉ · TOI SEUL VOIS CETTE PAGE</p>
          {onClose && <button className="sec-close" onClick={onClose} aria-label="Fermer la page Sécurité" data-testid="sec-close">✕</button>}
          <h1>Sécurité</h1>
          <div className="sec-state"><i className="sec-led" /><b>{!pf ? "Protégée" : state === "alert" ? "Alerte" : state === "watch" ? "À examiner" : "Calme"}</b><span>{!pf ? "jour et nuit" : state === "alert" ? "une attaque, porte fermée" : state === "watch" ? "des visites à regarder" : "rien à signaler"}</span></div>
          <div className="sec-nums">
            {pf && <>
            <button onClick={() => go("rapport")}><b>{sus.length}</b><span>suspecte{sus.length > 1 ? "s" : ""}</span></button>
            <button onClick={() => go("rapport")}><b>{nBlocks}</b><span>bloquée{nBlocks > 1 ? "s" : ""}</span></button>
            </>}
            <button onClick={() => go("controle")} className={todo ? "warn" : ""}><b>{todo}</b><span>à régler</span></button>
            <button onClick={() => go("defenses")}><b>{on}</b><span>défenses</span></button>
          </div>
          {!talk && <button className="at-btn" onClick={() => setTalk(true)} data-testid="sec-talk">Parler à Sayuri</button>}
        </div>
      </header>

      {createPortal(talk ? <div className="eq-float" data-testid="sec-float"><Dialogue who="sayuri" script={SAYURI_PAGE} ctx={ctx} place="securite" creator onAction={go} onClose={() => setTalk(false)} key={data ? "ok" : "wait"} testid="sec-sayuri" /></div>
        : <button className="eq-chip" style={{ "--eq": m.couleur }} onClick={() => setTalk(true)} aria-label="Parler à Sayuri" data-testid="sec-chip"><img src={m.portrait} alt="" />{quest && <span className="eq-quest" aria-label="Une quête">!</span>}</button>, document.body)}

      {pf && <><h2 className="sec-h" id="sec-rapport">{num()}Le rapport<small>Les visites suspectes et tes décisions. Une vraie attaque est bloquée tout de suite ; le reste attend ta décision.</small></h2>
      <Rapport data={data} refetch={refetch} /></>}

      <h2 className="sec-h" id="sec-controle">{num()}La liste de contrôle<small>{todo ? `${todo} point${todo > 1 ? "s" : ""} dépend${todo > 1 ? "ent" : ""} de toi.` : "Tout est vert."}</small></h2>
      <div className="sec-checks">
        {pf && <label className={"sec-chk" + (sec.repo ? " ok" : "")}><input type="checkbox" checked={!!sec.repo} onChange={(e) => tick("repo", e.target.checked)} data-testid="sec-repo" /><i className="sec-box">{sec.repo && <IoCheckmark />}</i><span><b>Dépôt GitHub privé</b><small>GitHub › Settings › Danger Zone › Change visibility. Avant, vérifie que le site sait toujours se mettre à jour.</small></span></label>}
        <label className={"sec-chk" + (fresh ? " ok" : "")}><input type="checkbox" checked={!!fresh} onChange={(e) => tick("backup", e.target.checked ? new Date().toISOString() : "")} data-testid="sec-backup" /><i className="sec-box">{fresh && <IoCheckmark />}</i><span><b>Sauvegarde de moins d'un mois</b><small>{sec.backup ? `Cochée le ${new Date(sec.backup).toLocaleDateString("fr-FR")}. ` : ""}Réglages › Admin › Sauvegarde, puis coche ici.</small></span></label>
      </div>

      <h2 className="sec-h" id="sec-defenses">{num()}Les défenses<small>{on} en place{DEFENSES.length > on ? ` · ${DEFENSES.length - on} à venir` : ""}. Touche une défense pour savoir ce qu'elle fait, et ce qu'elle ne fait pas.</small></h2>
      <div className="sec-defs">
        {DEFENSES.map((d) => { const o = open === d.k; return (
          <article key={d.k} className={"sec-def" + (d.on ? " on" : "") + (o ? " open" : "")} data-testid={`sec-def-${d.k}`}>
            <button className="sec-def-h" onClick={() => setOpen(o ? "" : d.k)} aria-expanded={o}><span className="sec-ic"><d.I size={20} /></span><span className="sec-dt"><b>{d.t}</b><small className="mono">{d.on ? "EN PLACE" : "À VENIR"}</small></span><IoChevronDown className="sec-chev" size={16} /></button>
            {o && <div className="sec-def-b"><p><b>Ce qu'elle fait</b>{d.fait}</p><p className="pas"><b>Ce qu'elle ne fait pas</b>{d.pas}</p></div>}
          </article>); })}
      </div>

      <h2 className="sec-h" id="sec-cle">{num()}La double clé<small>Un code de ton téléphone en plus du mot de passe.</small></h2>
      <DoubleCleReglage />

      <h2 className="sec-h" id="sec-journal">{num()}Le journal<small>Ce qui a été fait en admin, et depuis quels appareils.</small></h2>
      <Journal />

      <h2 className="sec-h" id="sec-filigrane">{num()}Retrouver un filigrane<small>D'où vient un texte copié ?</small></h2>
      <Filigrane />
    </section>
  );
}
