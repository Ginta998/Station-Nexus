import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoServerOutline, IoWarningOutline, IoBanOutline, IoFingerPrintOutline, IoCodeSlashOutline, IoLockClosedOutline, IoSpeedometerOutline, IoIdCardOutline, IoWaterOutline, IoCloudDownloadOutline, IoKeyOutline, IoListOutline, IoTimerOutline, IoShieldOutline, IoCheckmark, IoChevronDown } from "react-icons/io5";
import { getDefense, blockIp, unblockIp, dismissIp } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import Dialogue from "@/components/equipe/Dialogue";
import { EQUIPE, RULE_EQUIPE } from "@/data/equipe";
import { SAYURI_PAGE } from "@/data/equipe/sayuri";
import "@/components/atelier/securite.css";

// La page Sécurité : celle de Sayuri, la Sentinelle. Visible seulement par l'admin (dans l'Atelier).
// Elle ne fait qu'expliquer et régler : les défenses tournent même si la page est fermée ou masquée.
const DEFENSES = [
  { k: "serveur", I: IoServerOutline, on: true, t: "Le serveur décide de tout", fait: "Chapitres payants, bêta-lecture privée, œuvres 18+, liens de lecteurs : chaque accès est vérifié par le serveur, à chaque fois.", pas: "Il n'empêche pas une personne autorisée de lire, puis de recopier à la main ce qu'elle a lu." },
  { k: "pieges", I: IoWarningOutline, on: true, t: "Les adresses pièges", fait: "Des adresses que personne n'a de raison d'appeler. Chaque visite y est notée avec un niveau : Curieux, Fouille, Attaque.", pas: "Elles ne bloquent personne d'elles-mêmes : c'est toi qui décides, dans le rapport." },
  { k: "blocage", I: IoBanOutline, on: true, t: "Le blocage sur décision", fait: "6 heures, 7 jours ou jusqu'à nouvel ordre ; tu lèves un blocage quand tu veux. Ta propre adresse ne peut pas être bloquée.", pas: "Une adresse peut être partagée (opérateur mobile, école) : bloquer une adresse, c'est parfois bloquer plusieurs personnes." },
  { k: "signature", I: IoFingerPrintOutline, on: true, t: "La signature", fait: "Un marqueur unique posé dans la page, les styles et les réponses du serveur. Une copie de la Station le porte : c'est une preuve.", pas: "Elle n'empêche pas la copie ; elle permet de la prouver." },
  { k: "sources", I: IoCodeSlashOutline, on: true, t: "Les sources cachées", fait: "Le site publié ne livre plus le code d'origine, avec ses commentaires, à qui le demande.", pas: "Le code qui tourne dans le navigateur reste lisible, en version compactée : c'est le cas de tous les sites." },
  { k: "mineurs", I: IoLockClosedOutline, on: true, t: "Les mineurs et le 18+", fait: "Un compte de moins de 18 ans ne reçoit rien d'une œuvre 18+ (texte, film, liens). Un adulte connecté passe sans redire son âge.", pas: "Un visiteur sans compte confirme son âge lui-même : c'est une déclaration, pas une vérification d'identité." },
  { k: "limites", I: IoSpeedometerOutline, on: true, t: "Les limites anti-abus", fait: "Tentatives de connexion, commentaires, retours de bêta-lecture : au-delà d'un certain rythme, le serveur ralentit l'expéditeur.", pas: "Elles ne distinguent pas une personne pressée d'un robot lent." },
  { k: "equipe", I: IoIdCardOutline, on: true, t: "Les portraits de l'Équipe", fait: "Personne ne peut prendre le portrait d'un membre de l'Équipe Nexus : le serveur le refuse.", pas: "Quelqu'un peut toujours écrire « je suis Sayuri » dans un message. " + RULE_EQUIPE },
  { k: "filigrane", I: IoWaterOutline, on: false, t: "Le filigrane", fait: "Une marque invisible sur chaque lecture ; une marque visible très discrète sur les extraits et les essais ; visible sur les créations payantes si l'artiste le veut.", pas: "Il n'empêche pas une capture d'écran : il permet de savoir d'où elle vient." },
  { k: "aspiration", I: IoCloudDownloadOutline, on: false, t: "La détection d'aspiration", fait: "Un compte ou une adresse qui ouvre des dizaines de chapitres en quelques secondes est ralenti, puis signalé ici.", pas: "Elle ne bloque pas un lecteur qui lit vite : seulement les rythmes impossibles pour un humain." },
  { k: "2fa", I: IoKeyOutline, on: false, t: "La double clé", fait: "Un code en plus du mot de passe pour entrer en admin, et une alerte à chaque connexion depuis un nouvel appareil.", pas: "Elle ne protège pas un appareil déjà ouvert et laissé sans surveillance." },
  { k: "journal", I: IoListOutline, on: false, t: "Le journal des actions", fait: "Qui a supprimé, changé un prix, exporté, et quand.", pas: "Il raconte, il n'empêche pas." },
  { k: "liens", I: IoTimerOutline, on: false, t: "Les liens éphémères", fait: "Les vidéos et les sons servis par des liens qui expirent en quelques minutes.", pas: "Ils n'empêchent pas d'enregistrer l'écran pendant la lecture." },
  { k: "csp", I: IoShieldOutline, on: false, t: "Le bouclier du navigateur", fait: "Le navigateur refuse tout script qui ne vient pas de la Station.", pas: "Il ne protège pas d'un appareil déjà infecté." },
];
const LVL = { 1: "Curieux", 2: "Fouille", 3: "Attaque" };
const when = (x) => new Date(typeof x === "number" ? x * 1000 : x).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Le rapport : chaque adresse suspecte, son niveau, et la décision (toujours la tienne)
function Rapport({ data, refetch }) {
  const qc = useQueryClient();
  const act = async (fn, ok) => { try { await fn(); toast.success(ok); refetch(); qc.invalidateQueries({ queryKey: ["defense"] }); } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); } };
  const sus = Array.isArray(data?.suspects) ? data.suspects : []; const blocks = Array.isArray(data?.blocks) ? data.blocks : [];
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
      {blocks.length > 0 && <div className="sec-blocks"><p className="mono">BLOQUÉES</p>{blocks.map((b) => <div key={b.ip} className="sec-blk"><span className="mono">{b.ip}</span><small>{b.forever ? "jusqu'à nouvel ordre" : `jusqu'au ${when(b.until)}`}</small><button onClick={() => act(() => unblockIp(b.ip), "Blocage levé")}>Lever</button></div>)}</div>}
    </div>
  );
}

// utilisable partout (Atelier, ou en surimpression depuis la Station, les Paramètres ou le Marketplace) : elle lit la config elle-même
export default function SecuriteView({ onClose }) {
  const qc = useQueryClient();
  const { data: cfg } = useQuery({ queryKey: ["atelier-config"], queryFn: atelierApi.config, staleTime: 60000 });
  const at = { config: cfg || {}, saveConfig: async (b) => { const c = await atelierApi.setConfig(b); qc.setQueryData(["atelier-config"], c); qc.setQueryData(["atelier"], (d) => (d ? { ...d, config: c } : d)); return c; } };
  const { data, refetch } = useQuery({ queryKey: ["defense"], queryFn: getDefense, retry: 0, refetchInterval: 60000 });
  const sus = Array.isArray(data?.suspects) ? data.suspects : [];
  const nBlocks = Array.isArray(data?.blocks) ? data.blocks.length : 0;
  const sec = at.config?.securite || {};
  const fresh = sec.backup && Date.now() - new Date(sec.backup).getTime() < 30 * 864e5;
  const todo = (sec.repo ? 0 : 1) + (fresh ? 0 : 1);
  const ctx = useMemo(() => ({ h: new Date().getHours(), n: sus.length, max: sus.reduce((a, x) => Math.max(a, x.level || 0), 0), att: sus.filter((x) => x.level >= 3).length, top: sus[0], todo, repo: !!sec.repo, backup: fresh }), [data, sec.repo, sec.backup]); // eslint-disable-line react-hooks/exhaustive-deps
  const state = ctx.max >= 3 ? "alert" : ctx.n ? "watch" : "calm";
  const go = (a) => document.getElementById("sec-" + a)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const tick = (k, v) => at.saveConfig({ securite: { ...sec, [k]: v } });
  const m = EQUIPE.sayuri; const [talk, setTalk] = useState(true); const [open, setOpen] = useState("");
  const on = DEFENSES.filter((d) => d.on).length;
  return (
    <section className="at-view sec" data-testid="atelier-securite">
      <header className={"sec-hero s-" + state}>
        <div className="sec-por"><img src={m.portrait} alt={m.nom} draggable="false" /><span className="sec-ring" aria-hidden="true" /><span className="sec-tag mono">{m.nom.toUpperCase()} · {m.role.toUpperCase()}</span></div>
        <div className="sec-console">
          <p className="at-eyebrow mono">// SÉCURITÉ · TOI SEUL VOIS CETTE PAGE</p>
          {onClose && <button className="sec-close" onClick={onClose} aria-label="Fermer la page Sécurité" data-testid="sec-close">✕</button>}
          <h1>Sécurité</h1>
          <div className="sec-state"><i className="sec-led" /><b>{state === "alert" ? "Alerte" : state === "watch" ? "À examiner" : "Calme"}</b><span>{state === "alert" ? "une visite de niveau Attaque" : state === "watch" ? "des visites à regarder" : "rien à signaler"}</span></div>
          <div className="sec-nums">
            <button onClick={() => go("rapport")}><b>{sus.length}</b><span>suspecte{sus.length > 1 ? "s" : ""}</span></button>
            <button onClick={() => go("rapport")}><b>{nBlocks}</b><span>bloquée{nBlocks > 1 ? "s" : ""}</span></button>
            <button onClick={() => go("controle")} className={todo ? "warn" : ""}><b>{todo}</b><span>à régler</span></button>
            <button onClick={() => go("defenses")}><b>{on}</b><span>défenses</span></button>
          </div>
          {!talk && <button className="at-btn" onClick={() => setTalk(true)} data-testid="sec-talk">Parler à Sayuri</button>}
        </div>
      </header>

      {createPortal(talk ? <div className="eq-float" data-testid="sec-float"><Dialogue who="sayuri" script={SAYURI_PAGE} ctx={ctx} onAction={go} onClose={() => setTalk(false)} key={data ? "ok" : "wait"} testid="sec-sayuri" /></div>
        : <button className="eq-chip" style={{ "--eq": m.couleur }} onClick={() => setTalk(true)} aria-label="Parler à Sayuri" data-testid="sec-chip"><img src={m.portrait} alt="" /></button>, document.body)}

      <h2 className="sec-h" id="sec-rapport"><span className="mono">01</span>Le rapport<small>Les visites suspectes et tes décisions. Personne n'est bloqué sans toi.</small></h2>
      <Rapport data={data} refetch={refetch} />

      <h2 className="sec-h" id="sec-controle"><span className="mono">02</span>La liste de contrôle<small>{todo ? `${todo} point${todo > 1 ? "s" : ""} dépend${todo > 1 ? "ent" : ""} de toi.` : "Tout est vert."}</small></h2>
      <div className="sec-checks">
        <label className={"sec-chk" + (sec.repo ? " ok" : "")}><input type="checkbox" checked={!!sec.repo} onChange={(e) => tick("repo", e.target.checked)} data-testid="sec-repo" /><i className="sec-box">{sec.repo && <IoCheckmark />}</i><span><b>Dépôt GitHub privé</b><small>GitHub › Settings › Danger Zone › Change visibility. Avant, vérifie que le site sait toujours se mettre à jour.</small></span></label>
        <label className={"sec-chk" + (fresh ? " ok" : "")}><input type="checkbox" checked={!!fresh} onChange={(e) => tick("backup", e.target.checked ? new Date().toISOString() : "")} data-testid="sec-backup" /><i className="sec-box">{fresh && <IoCheckmark />}</i><span><b>Sauvegarde de moins d'un mois</b><small>{sec.backup ? `Cochée le ${new Date(sec.backup).toLocaleDateString("fr-FR")}. ` : ""}Réglages › Admin › Sauvegarde, puis coche ici.</small></span></label>
      </div>

      <h2 className="sec-h" id="sec-defenses"><span className="mono">03</span>Les défenses<small>{on} en place · {DEFENSES.length - on} à venir. Touche une défense pour savoir ce qu'elle fait, et ce qu'elle ne fait pas.</small></h2>
      <div className="sec-defs">
        {DEFENSES.map((d) => { const o = open === d.k; return (
          <article key={d.k} className={"sec-def" + (d.on ? " on" : "") + (o ? " open" : "")} data-testid={`sec-def-${d.k}`}>
            <button className="sec-def-h" onClick={() => setOpen(o ? "" : d.k)} aria-expanded={o}><span className="sec-ic"><d.I size={20} /></span><span className="sec-dt"><b>{d.t}</b><small className="mono">{d.on ? "EN PLACE" : "À VENIR"}</small></span><IoChevronDown className="sec-chev" size={16} /></button>
            {o && <div className="sec-def-b"><p><b>Ce qu'elle fait</b>{d.fait}</p><p className="pas"><b>Ce qu'elle ne fait pas</b>{d.pas}</p></div>}
          </article>); })}
      </div>
    </section>
  );
}
