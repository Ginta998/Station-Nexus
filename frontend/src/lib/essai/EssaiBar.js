import { ESSAI } from "@/lib/essai/boot";

// Le bandeau de l'essai : on sait qu'on essaie, et on peut installer ou fermer à tout moment.
const NAMES = { alex: "Alexandrie", net: "Réseau narratif", tpl: "Templates", radio: "Radio", cine: "Cinéma", yt: "YouTube & liens", news: "Newsletter", stats: "Chiffres", drive: "Drive", inbox: "Inbox", cock: "Cockpit", vis: "Vision", focus: "Bureau & Focus", emu: "Émulateur" };
const say = (nx) => { try { window.parent.postMessage({ nx, id: ESSAI }, window.location.origin); } catch (_) { /* rien */ } };
export default function EssaiBar() {
  if (!ESSAI) return null;
  return (
    <div className="nx-essai-bar" role="status" data-testid="essai-bar">
      <span><b>Essai · {NAMES[ESSAI]}</b> · contenus d'exemple, rien n'est gardé</span>
      <button className="pri" onClick={() => say("essai-install")}>Installer</button>
      <button onClick={() => say("essai-close")}>Fermer</button>
    </div>
  );
}
