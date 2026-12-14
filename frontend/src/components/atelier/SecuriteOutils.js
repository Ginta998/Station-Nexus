import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { get2fa, setup2fa, enable2fa, disable2fa, getAdminJournal, forgetDevice, decodeFiligrane } from "@/lib/api";

// Les outils de la page Sécurité : la double clé, le journal (actions et connexions), et la recherche d'un filigrane.
const when = (x) => new Date(x).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const err = (e) => toast.error(e?.response?.data?.detail || "Erreur");

export function useDoubleCle() { return useQuery({ queryKey: ["2fa"], queryFn: get2fa, retry: 0 }); }

export function DoubleCleReglage() {
  const { data, refetch } = useDoubleCle();
  const [setup, setSetup] = useState(null); const [code, setCode] = useState(""); const [backup, setBackup] = useState(null); const [off, setOff] = useState(false);
  if (backup) return (
    <div className="sec-tool" data-testid="dc-backup">
      <p><b>La double clé est active.</b> Voici tes dix codes de secours : chacun ouvre la porte une seule fois, si tu n'as pas ton téléphone. Note-les sur papier ou dans ton gestionnaire de mots de passe. Ils ne seront plus affichés.</p>
      <div className="sec-codes mono">{backup.map((c) => <span key={c}>{c}</span>)}</div>
      <button className="at-btn" onClick={() => { setBackup(null); refetch(); }}>Je les ai notés</button>
    </div>);
  if (data?.on) return (
    <div className="sec-tool ok" data-testid="dc-on">
      <p><b>Active.</b> Pour entrer en admin, il faut ton mot de passe et le code de ton téléphone. Codes de secours restants : {data.backup_left}.</p>
      {!off ? <button className="at-btn ghost" onClick={() => setOff(true)}>Retirer la double clé</button> : (
        <form className="sec-row" onSubmit={async (e) => { e.preventDefault(); try { await disable2fa(code); toast.success("Double clé retirée"); setOff(false); setCode(""); refetch(); } catch (x) { err(x); } }}>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code à 6 chiffres" inputMode="numeric" />
          <button className="at-btn">Confirmer</button><button type="button" className="at-btn ghost" onClick={() => setOff(false)}>Annuler</button>
        </form>)}
    </div>);
  if (setup) return (
    <div className="sec-tool" data-testid="dc-setup">
      <p>1. Ouvre ton application d'authentification (Google Authenticator, Authy, 1Password, Bitwarden…) et ajoute un compte avec cette clé :</p>
      <p className="sec-secret mono">{setup.secret.replace(/(.{4})/g, "$1 ").trim()}</p>
      <p className="sec-small">Sur téléphone, tu peux aussi toucher : <a href={setup.uri}>ajouter à mon application</a>.</p>
      <p>2. Tape le code à 6 chiffres qu'elle affiche :</p>
      <form className="sec-row" onSubmit={async (e) => { e.preventDefault(); try { const r = await enable2fa(code); setBackup(r.backup); setSetup(null); setCode(""); } catch (x) { err(x); } }}>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" inputMode="numeric" data-testid="dc-enable-code" />
        <button className="at-btn">Activer</button><button type="button" className="at-btn ghost" onClick={() => setSetup(null)}>Annuler</button>
      </form>
    </div>);
  return (
    <div className="sec-tool" data-testid="dc-off">
      <p><b>Pas encore activée.</b> Avec elle, voler ton mot de passe ne suffit plus pour entrer en admin. Il faut aussi ton téléphone.</p>
      <button className="at-btn" onClick={async () => { try { setSetup(await setup2fa()); } catch (x) { err(x); } }} data-testid="dc-start">Activer la double clé</button>
    </div>);
}

const KIND = { action: "Action", connexion: "Connexion", nouvel_appareil: "Nouvel appareil", connexion_refusee: "Mot de passe refusé", double_cle_refusee: "Code refusé",
  double_cle_activee: "Double clé activée", double_cle_retiree: "Double clé retirée", code_secours: "Code de secours utilisé", appareil_oublie: "Appareil oublié", filigrane_recherche: "Recherche de filigrane" };
const WARN = new Set(["nouvel_appareil", "connexion_refusee", "double_cle_refusee", "double_cle_retiree", "code_secours"]);
const VERB = { POST: "a créé", PUT: "a modifié", PATCH: "a modifié", DELETE: "a supprimé" };
const ua = (s = "") => (/iphone|ipad/i.test(s) ? "iPhone / iPad" : /android/i.test(s) ? "Android" : /mac os/i.test(s) ? "Mac" : /windows/i.test(s) ? "Windows" : /linux/i.test(s) ? "Linux" : "Appareil inconnu") + (/edg\//i.test(s) ? " · Edge" : /chrome/i.test(s) ? " · Chrome" : /firefox/i.test(s) ? " · Firefox" : /safari/i.test(s) ? " · Safari" : "");

export function Journal() {
  const { data, refetch } = useQuery({ queryKey: ["admin-journal"], queryFn: getAdminJournal, retry: 0 });
  const [all, setAll] = useState(false);
  const items = Array.isArray(data?.items) ? data.items : []; const devices = Array.isArray(data?.devices) ? data.devices : [];
  const shown = all ? items : items.slice(0, 12);
  return (
    <div className="sec-tool" data-testid="sec-journal">
      {devices.length > 0 && <><p className="sec-sub mono">TES APPAREILS</p>
        <div className="sec-devs">{devices.map((d) => <div key={d.fp} className="sec-dev"><b>{ua(d.ua)}</b><small>vu le {when(d.last)} · {d.ip}</small>
          <button onClick={async () => { try { await forgetDevice(d.fp); toast.success("Appareil oublié : sa prochaine connexion sera signalée"); refetch(); } catch (x) { err(x); } }}>Oublier</button></div>)}</div></>}
      <p className="sec-sub mono">CE QUI S'EST PASSÉ</p>
      {items.length === 0 ? <p className="sec-empty">Rien encore : chaque modification faite en admin, et chaque connexion, s'inscrira ici.</p> : (
        <ul className="sec-log">{shown.map((x) => (
          <li key={x.id} className={WARN.has(x.kind) ? "warn" : ""}><span className="mono">{when(x.at)}</span>
            <b>{x.kind === "action" ? `${VERB[x.method] || x.method} ${x.path.replace(/^\/api\//, "")}` : KIND[x.kind] || x.kind}</b>
            <small>{x.kind === "action" && x.status >= 400 ? `refusé (${x.status}) · ` : ""}{ua(x.ua)} · {x.ip}</small></li>))}</ul>)}
      {items.length > 12 && <button className="at-btn ghost" onClick={() => setAll((a) => !a)}>{all ? "Moins" : `Tout voir (${items.length})`}</button>}
    </div>);
}

export function Filigrane() {
  const [txt, setTxt] = useState(""); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  return (
    <div className="sec-tool" data-testid="sec-filigrane">
      <p>Tu as trouvé un de tes textes publié ailleurs ? Copie-le depuis la page où il est, colle-le ici : si la marque invisible a survécu, Sayuri te dit à qui il a été servi, et quand.</p>
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={4} placeholder="Colle le texte ici…" />
      <button className="at-btn" disabled={!txt.trim() || busy} onClick={async () => { setBusy(true); try { setRes((await decodeFiligrane(txt)).marks || []); } catch (x) { err(x); } setBusy(false); }}>Chercher la marque</button>
      {res && (res.length === 0 ? <p className="sec-empty">Aucune marque dans ce texte. Il a peut-être été retapé à la main, ou copié avant la mise en place du filigrane.</p>
        : <ul className="sec-log">{res.map((m) => <li key={m.code} className={m.inconnu ? "" : "warn"}><span className="mono">{m.code}</span>
          <b>{m.inconnu ? "Marque inconnue" : `Servi à ${String(m.who || "").startsWith("ip:") ? "un visiteur sans compte (" + m.who.slice(3) + ")" : "le compte " + m.who}`}</b>
          {!m.inconnu && <small>œuvre {m.cid} · le {m.day} · adresse {m.ip}</small>}</li>)}</ul>)}
    </div>);
}
