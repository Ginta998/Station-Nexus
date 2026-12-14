import { useEffect, useState, useRef } from "react";
import { bunnyHello } from "@/lib/social";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { IoClose, IoArrowForward } from "react-icons/io5";
import { toast } from "sonner";
import { getSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";

export const CB_PAGES = ["home", "detail", "reader", "cinema", "settings", "members", "novelties", "contact", "tutorial", "bunny_story", "planning", "support", "library", "about", "univers", "shelf", "salon", "legal"];
export const CB_PAGE_LABELS = {
  home: "Accueil", detail: "Fiche d'une création", reader: "Mode lecture", cinema: "Mode cinéma (film)", settings: "Paramètres",
  members: "Membres", novelties: "Nouveautés", contact: "Contact", tutorial: "Tutoriel",
  bunny_story: "Fiche Cosmic Bunny (son aventure)",
  planning: "Planning", support: "Soutien", library: "Bibliothèque", about: "À propos",
  univers: "Page d'un univers", shelf: "Étagère", salon: "Salon (chat)", legal: "Pages légales",
};

export const CB_DEFAULT_TIPS = {
  home: [
    { text: "Coucou toi ! Moi c'est Cosmic Bunny 🐰, ta copilote de l'espace. Je te fais le tour du vaisseau ?", button_label: "Personnaliser la station ⚙️", button_target: "/parametres" },
    { text: "Le bouton Aa en haut agrandit le texte. Fini de loucher comme un ninja myope !" },
    { text: "L'icône son 🔊 coupe ou remet la musique. Pratique quand mamie t'appelle. 😅" },
    { text: "L'icône plein écran ⛶ (à côté du son) agrandit l'appli sur tout l'écran pour une immersion totale, comme au cinéma ! Reclique dessus pour en sortir." },
    { text: "Clique sur une affiche pour ouvrir une création. Promis, ça mord pas (moi non plus)." },
  ],
  detail: [
    { text: "Le gros bouton LANCER démarre l'aventure. Accroche ta ceinture ! 🚀" },
    { text: "Le petit cœur ❤️ ajoute la fiche à tes Favoris. Collectionne-les comme des cartes rares." },
    { text: "Tu peux Partager la fiche à tes potes. Un peu de pub pour moi, hein ? 😏" },
  ],
  reader: [
    { text: "Mode lecture activé ! Le bouton Aa règle la taille et le confort du texte. 👓" },
    { text: "L'icône musique lance une ambiance. Immersion garantie, mouchoirs non fournis. 🥲" },
    { text: "Ta progression se sauvegarde toute seule. Reviens quand tu veux, je garde ta page au chaud !" },
  ],
  cinema: [
    { text: "Bienvenue dans la salle de ciné ! 🎬 Installe-toi, j'ai gardé le meilleur fauteuil pour toi." },
    { text: "Le bouton 💡 baisse les lumières pour une immersion totale, et l'icône ⛶ passe en plein écran. Popcorn conseillé ! 🍿" },
    { text: "Le bouton 🔊 coupe ou remet le son, comme dans le menu. Et Échap (ou la croix) pour sortir de la salle." },
  ],
  settings: [
    { text: "Ici tu personnalises TOUT : thèmes, couleurs, sons… Éclate-toi ! 🎨" },
    { text: "Plus de 13 thèmes t'attendent. Trouve celui qui te ressemble (le rose te va à ravir)." },
    { text: "Tu me trouves bavarde ? Tu peux régler mes conseils ou m'éteindre juste ici. Sans rancune ! 🙈" },
  ],
  members: [{ text: "Voici la communauté ! Crée ton profil pour rejoindre la bande. 🎉", button_label: "Voir les membres 👥", button_target: "/membres" }],
  planning: [
    { text: "Bienvenue sur le Planning des sorties ! 🗓️ C'est la feuille de route de la station : tout ce qui arrive, dans l'ordre du temps." },
    { text: "La timeline part d'Aujourd'hui et file vers le futur ➡️. Les affiches se rangent toutes seules dans l'ordre chronologique !" },
    { text: "Clique sur une affiche pour aller voir la création (si elle a déjà une fiche). Et le bouton 📅 ajoute la sortie à ton agenda pour ne rien manquer !" },
  ],
  support: [
    { text: "Ici, c'est le cœur de la station ! 💛 En t'abonnant, tu débloques TOUT le catalogue et tu aides le créateur à sortir de nouvelles œuvres." },
    { text: "3 paliers, 3 façons de soutenir : choisis celui qui te ressemble. Et tu peux résilier quand tu veux, promis !" },
    { text: "Être abonné·e = accès à tout, préférences et favoris sauvegardés, et prévenu·e des nouveautés en premier. La totale ! ✨" },
  ],
  library: [
    { text: "Ta bibliothèque perso ! 📚 Toutes tes créations débloquées et ton abonnement sont réunis ici." },
    { text: "Un achat = accès définitif, même aux futurs chapitres. Abonné·e = accès à tout le catalogue. Le luxe !" },
  ],
  about: [
    { text: "Envie de connaître l'histoire et la vision de Station Nexus ? Tu es au bon endroit ! 🪐" },
    { text: "Un univers connecté qui grandit œuvre après œuvre… et grâce à toi. Merci d'en faire partie !" },
  ],
  novelties: [{ text: "Toutes les dernières sorties sont ici. Fraîches du jour ! 🍡" }],
  contact: [{ text: "Envie de papoter avec le créateur ? C'est par ici. Sois adorable. 😇" }],
  tutorial: [{ text: "Le grand guide complet est là si tu veux tout savoir. Moi je résume, lui il raconte sa vie !" }],
  bunny_story: [
    { text: "Héhé, ça c'est MON histoire à moi ! *vrooom* je débarque en moto 🏍️" },
    { text: "Bienvenue dans mon aventure à travers les mondes hostiles. Accroche-toi, ça secoue !" },
    { text: "Lance la fiche pour me suivre. Et si tu vois des ennuis… c'est normal, moi je prends la fuite ! 😅" },
  ],
};

// Conseils ajoutés après coup (n: 2) : ils rejoignent aussi les listes que l'admin a déjà personnalisées
export const CB_MORE_TIPS = {
  home: [
    "La palette 🎨 en haut ouvre les thèmes ET les décors : change d'ambiance en un clic, sans quitter la page.",
    "Le bouton ♪ ouvre la musique : albums, pistes, et trois volumes séparés (bruitages, musique, ambiance). Touche l'icône d'une ligne pour la couper.",
    "« Ta pile » garde ta liste et tes coups de cœur côte à côte. Bascule d'un onglet à l'autre, je retiens ton choix ! 📌",
    "Un clic droit (ou un appui long sur téléphone) sur une affiche ouvre plein de raccourcis. Essaie, c'est magique ✨",
    "Si je m'endors (zzz…), bouge juste la souris : je me réveille en sursaut ! 😴",
  ],
  detail: [
    "Les épisodes peuvent s'afficher en liste ou en grille : choisis la vue qui te plaît au-dessus de la liste.",
    "Le bouton Aa règle la taille du texte de la fiche. Lis à ton aise ! 👓",
  ],
  settings: [
    "Dans Son, tu règles séparément les bruitages, la musique et l'ambiance. Le même réglage existe dans le menu ♪ en haut.",
    "Le thème se change aussi depuis la palette 🎨 en haut de chaque page, pas besoin de revenir ici.",
  ],
  planning: ["Un clic droit sur une sortie pour l'ouvrir ou l'ajouter à ton agenda. 📅"],
  support: ["Tu peux changer de palier plus tard sans rien perdre : tes favoris et ta progression te suivent. 💛"],
  library: ["Reprends là où tu t'étais arrêté·e : ta progression est gardée sur tous tes appareils."],
  about: ["Envie de voir l'univers en musique ? Ouvre le menu ♪ et lance un album de la Station. 🎶"],
  univers: [
    "Bienvenue dans un univers ! 🪐 Toutes les œuvres qui partagent ce monde sont réunies ici.",
    "Clique sur une œuvre pour plonger dedans, ou change de thème 🎨 pour coller à l'ambiance.",
  ],
  shelf: [
    "Ton étagère : tes œuvres rangées comme des livres et des jeux. Un clic pour en sortir une ! 📚",
    "L'habillage des rayons (bois, métal…) se règle dans le thème. Chaque Station a son mobilier !",
  ],
  salon: ["Le salon, c'est l'endroit pour papoter avec la communauté. Reste courtois·e, je surveille 👀"],
  legal: ["Les pages légales, c'est pas très fun… mais c'est important ! Je reste sage pendant que tu lis. 🤐"],
  novelties: ["Le Journal de bord raconte les coulisses : nouvelles sorties, croquis, avancées. Reviens souvent ! 📓"],
  contact: ["Un souci technique ? Dis-le ici avec un maximum de détails, le créateur te répondra. 🛠️"],
};

// Common navigation targets offered in the admin editor (label -> path)
export const CB_TARGETS = [
  { v: "", label: "Aucun bouton" },
  { v: "/", label: "Accueil" },
  { v: "/soutien", label: "Soutenir la station" },
  { v: "/bibliotheque", label: "Ma bibliothèque" },
  { v: "/a-propos", label: "À propos" },
  { v: "/membres", label: "Membres" },
  { v: "/journal", label: "Journal de bord" },
  { v: "/contact", label: "Contact" },
  { v: "/tutoriel", label: "Comment ça marche" },
  { v: "/parametres", label: "Paramètres" },
];

// Tips may be plain strings (legacy) or objects — normalize to { text, button_label, button_target }
export const normalizeTip = (t) => (typeof t === "string" ? { text: t } : { text: (t && t.text) || "", button_label: (t && t.button_label) || "", button_target: (t && t.button_target) || "" });

function pathToKey(pathname) {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/oeuvre/")) return "detail";
  if (pathname.startsWith("/parametres")) return "settings";
  if (pathname.startsWith("/membres")) return "members";
  if (pathname.startsWith("/nouveautes") || pathname.startsWith("/journal")) return "novelties";
  if (pathname.startsWith("/planning")) return "planning";
  if (pathname.startsWith("/contact")) return "contact";
  if (pathname.startsWith("/tutoriel")) return "tutorial";
  if (pathname.startsWith("/soutien")) return "support";
  if (pathname.startsWith("/bibliotheque")) return "library";
  if (pathname.startsWith("/a-propos")) return "about";
  if (pathname.startsWith("/univers/")) return "univers";
  if (pathname.startsWith("/etagere")) return "shelf";
  if (pathname.startsWith("/salon")) return "salon";
  if (pathname.startsWith("/legal") || pathname.startsWith("/resiliation") || pathname.startsWith("/retractation")) return "legal";
  return null;
}

const readSeen = () => { try { return JSON.parse(localStorage.getItem("sx_cb_seen") || "[]"); } catch { return []; } };

export default function CosmicBunny() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const { sfx, profile } = useApp();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });

  const [entered, setEntered] = useState(() => sessionStorage.getItem("sx_entered") === "1");
  const [hidden, setHidden] = useState(() => localStorage.getItem("sx_cb_hidden") === "1");
  const [tipsOff, setTipsOff] = useState(() => localStorage.getItem("sx_cb_tips_off") === "1");
  const [ctxKey, setCtxKey] = useState(null); // reader (modal) override
  const [open, setOpen] = useState(false);
  // Pendant qu'on fait défiler, le lapin s'efface sur le côté pour ne pas couvrir le texte ; il revient à l'arrêt
  const [away, setAway] = useState(false);
  useEffect(() => {
    let t = 0;
    const on = () => { setAway(true); clearTimeout(t); t = setTimeout(() => setAway(false), 1300); };
    window.addEventListener("scroll", on, { capture: true, passive: true });
    return () => { window.removeEventListener("scroll", on, { capture: true }); clearTimeout(t); };
  }, []);
  // Le bonjour : sa vraie bulle s'ouvre toute seule, une fois par visite, juste après l'écran d'entrée.
  // Elle « écrit » d'abord (trois points), puis dit un message des réglages avec le prénom, en faisant coucou.
  const [greet, setGreet] = useState(null); // { text, typing }
  const [snooze, setSnooze] = useState(false); // « Plus tard » : pas de conseils qui s'ouvrent seuls pendant cette visite
  useEffect(() => {
    if (!entered || !settings || hidden || !enabledGlobal) return undefined;
    try { if (sessionStorage.getItem("sx_cb_hello") === "1") return undefined; sessionStorage.setItem("sx_cb_hello", "1"); } catch (_) { /* rien */ }
    const text = bunnyHello(settings.welcome_messages, profile?.name);
    const ts = [];
    ts.push(setTimeout(() => { setGreet({ text, typing: true }); setOpen(true); setPose("wave"); try { sfx("select"); } catch (_) { /* rien */ } }, 700));
    ts.push(setTimeout(() => setGreet((g) => g && { ...g, typing: false }), 700 + 1100));
    ts.push(setTimeout(() => setPose("excited", 1800), 700 + 1100 + 400));
    return () => ts.forEach(clearTimeout);
  }, [entered, !!settings]); // eslint-disable-line react-hooks/exhaustive-deps -- une seule fois par visite
  const [idx, setIdx] = useState(0);
  const [bounce, setBounce] = useState(false);
  const [pose, setPoseState] = useState("neutral");
  const poseTimer = useRef(null);
  const setPose = (p, holdMs) => {
    setPoseState(p);
    if (poseTimer.current) clearTimeout(poseTimer.current);
    if (holdMs) poseTimer.current = setTimeout(() => setPoseState("neutral"), holdMs);
  };

  const enabledGlobal = settings ? settings.cosmic_bunny_enabled !== false : true;
  const tipsMap = (settings && settings.cosmic_bunny_tips) || CB_DEFAULT_TIPS;
  const key = ctxKey || pathToKey(pathname);
  const base = (key && ((tipsMap[key] && tipsMap[key].length ? tipsMap[key] : null) || CB_DEFAULT_TIPS[key])) || [];
  const seenTxt = new Set(base.map((t) => normalizeTip(t).text));
  const tips = [...base, ...((key && CB_MORE_TIPS[key]) || []).filter((t) => !seenTxt.has(t)).map((text) => ({ text }))];

  useEffect(() => {
    const onEntered = () => setEntered(true);
    const onPref = () => { setHidden(localStorage.getItem("sx_cb_hidden") === "1"); setTipsOff(localStorage.getItem("sx_cb_tips_off") === "1"); };
    const onCtx = (e) => setCtxKey(e.detail || null);
    // une annonce de la Station (ex. un module installé depuis le Nexus Shop) : Bunny l'écrit dans sa bulle
    const onSay = (e) => {
      const d = e.detail || {}; if (!d.text) return;
      if (localStorage.getItem("sx_cb_hidden") === "1") { toast.success(d.text); return; }
      setGreet({ text: d.text, typing: true, cta: d.cta || null }); setOpen(true); setPose("excited"); try { sfx("select"); } catch (_) { /* rien */ }
      setTimeout(() => setGreet((g) => g && { ...g, typing: false }), 900);
    };
    window.addEventListener("sx-entered", onEntered);
    window.addEventListener("sx-cb-pref", onPref);
    window.addEventListener("sx-cb-context", onCtx);
    window.addEventListener("sx-cb-say", onSay);
    return () => {
      window.removeEventListener("sx-cb-say", onSay);
      window.removeEventListener("sx-entered", onEntered);
      window.removeEventListener("sx-cb-pref", onPref);
      window.removeEventListener("sx-cb-context", onCtx);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const markSeen = (k) => { const s = readSeen(); if (!s.includes(k)) localStorage.setItem("sx_cb_seen", JSON.stringify([...s, k])); };

  // Auto-open on first visit of a context
  // Pendant la visite guidée, on masque Cosmic Bunny (on garde seulement le guide)
  const [tourActive, setTourActive] = useState(() => (typeof window !== "undefined" && !localStorage.getItem("sx_tour_done")));
  useEffect(() => {
    const onTour = (e) => setTourActive(!!(e && e.detail));
    window.addEventListener("sx-tour-active", onTour);
    return () => window.removeEventListener("sx-tour-active", onTour);
  }, []);


  useEffect(() => {
    if (!entered || hidden || tipsOff || !enabledGlobal || greet || snooze) return; // les conseils attendent la fin du bonjour
    if (!key || !tips.length || readSeen().includes(key)) return;
    const t = setTimeout(() => { setIdx(0); setOpen(true); setPose(key === "bunny_story" ? "moto" : "wave"); try { sfx("select"); } catch (_) {} }, ctxKey ? 500 : 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [entered, hidden, tipsOff, enabledGlobal, key, tips.length, !!greet, snooze]);

  // Gentle attention bounce when a context has unseen tips and the bubble is closed
  useEffect(() => {
    if (hidden || !enabledGlobal || !entered || open) { setBounce(false); return; }
    setBounce(!!(key && tips.length && !readSeen().includes(key)));
  }, [open, key, tips.length, hidden, enabledGlobal, entered]);

  if (hidden || !enabledGlobal || !entered) return null;
  if (tourActive) return null;                        // visite guidée en cours → seul le guide s'affiche
  if (pathname.startsWith("/salon")) return null;   // salon a sa propre UI, pas de Bunny

  const onHome = !ctxKey && pathToKey(pathname) === "home";

  const closeTips = () => { if (greet) { setGreet(null); setOpen(false); setPose("thumbs", 1800); return; } if (key) markSeen(key); setOpen(false); setPose("sad", 2400); };
  const pendingTips = !tipsOff && key && tips.length > 0 && !readSeen().includes(key);
  const afterGreet = (toTips) => { setGreet(null); if (toTips) { setIdx(0); setOpen(true); setPose("thumbs"); try { sfx("nav"); } catch (_) { /* rien */ } } else { setSnooze(true); setOpen(false); setPose("excited", 2200); } };
  const next = () => {
    if (idx < tips.length - 1) { setIdx(idx + 1); setPose("thumbs"); try { sfx("nav"); } catch (_) {} }
    else { if (key) markSeen(key); setOpen(false); setPose("excited", 2600); try { sfx("select"); } catch (_) {} }
  };
  const openManually = () => { setIdx(0); setOpen(true); setPose(key === "bunny_story" ? "moto" : "wave"); try { sfx("nav"); } catch (_) {} };
  const talkLess = () => {
    localStorage.setItem("sx_cb_tips_off", "1"); setTipsOff(true);
    if (key) markSeen(key); setOpen(false); setPose("sad", 2600);
    toast.success("Oh… d'accord, je me fais discrète ! Tape-moi quand tu veux un conseil. 🐰");
  };
  const goTo = (target) => { if (key) markSeen(key); setOpen(false); setPose("excited", 2000); try { sfx("select"); } catch (_) {} nav(target); };

  const cur = normalizeTip(tips[idx] || {});
  const customImg = settings && settings.cosmic_bunny_image;
  const spriteSrc = customImg || `/cosmic-bunny/${pose}.png`;

  return (
    <div className={`cb-root ${onHome ? "cb-home" : ""}${away && !open ? " cb-away" : ""}`} data-testid="cosmic-bunny">
      {open && greet && (
        <div className="cb-bubble cb-greet" data-testid="cb-bubble">
          <button className="cb-close" onClick={closeTips} data-testid="cb-close" aria-label="Fermer"><IoClose size={18} /></button>
          <p className="cb-name"><span>COSMIC BUNNY</span><i>{greet.typing ? "ÉCRIT…" : "À L'INSTANT"}</i></p>
          {greet.typing
            ? <p className="cb-text cb-typing" aria-label="Cosmic Bunny écrit"><i /><i /><i /></p>
            : <p className="cb-text cb-say" data-testid="cb-hello">{greet.text}</p>}
          {!greet.typing && (
            <div className="cb-actions">
              {greet.cta
                ? <><button className="cb-next" onClick={() => { setGreet(null); setOpen(false); setPose("excited", 2000); try { sfx("select"); } catch (_) { /* rien */ } nav(greet.cta.to); }} data-testid="cb-say-go">{greet.cta.label} <IoArrowForward size={14} /></button>
                  <button className="cb-mute" onClick={() => { setGreet(null); setOpen(false); }}>Plus tard</button></>
                : pendingTips
                ? <><button className="cb-next" onClick={() => afterGreet(true)} data-testid="cb-greet-tips">Tu me fais visiter ? <IoArrowForward size={14} /></button>
                  <button className="cb-mute" onClick={() => afterGreet(false)} data-testid="cb-greet-later">Plus tard</button></>
                : <button className="cb-next" onClick={() => afterGreet(false)} data-testid="cb-greet-ok">Merci Bunny !</button>}
            </div>
          )}
        </div>
      )}
      {open && !greet && tips.length > 0 && (
        <div className="cb-bubble" data-testid="cb-bubble">
          <button className="cb-close" onClick={closeTips} data-testid="cb-close" aria-label="Fermer les conseils"><IoClose size={18} /></button>
          <p className="cb-name"><span>COSMIC BUNNY</span><i>CONSEIL{tips.length > 1 ? ` ${String(idx + 1).padStart(2, "0")} / ${String(tips.length).padStart(2, "0")}` : ""}</i></p>
          <p className="cb-text" data-testid="cb-text">{cur.text}</p>
          {cur.button_label && cur.button_target && (
            <button className="cb-cta" data-testid="cb-cta" onClick={() => goTo(cur.button_target)}>{cur.button_label}</button>
          )}
          <div className="cb-actions">
            <button className="cb-next" onClick={next} data-testid="cb-next">
              {idx < tips.length - 1 ? (<>Conseil suivant <IoArrowForward size={14} /></>) : "Compris"}
            </button>
            
          </div>
          <button className="cb-mute" onClick={talkLess} data-testid="cb-talk-less">Moins de conseils</button>
        </div>
      )}
      <div className="cb-mascot-wrap">
        <button className={`cb-mascot ${bounce ? "cb-bounce" : ""} ${customImg ? "cb-custom" : ""}`} onClick={() => (open ? closeTips() : openManually())} data-testid="cb-mascot" aria-label="Cosmic Bunny — conseils">
          {!customImg && <span className="cb-stage" aria-hidden="true" style={{ backgroundImage: `url(${process.env.PUBLIC_URL}/cosmic-bunny/alley.jpg)` }} />}
          <img className="cb-sprite" src={spriteSrc} alt="Cosmic Bunny" draggable="false" data-pose={pose} />
          {!customImg && <span className="cb-tint" aria-hidden="true" />}
        </button>
        {!open && <span className="cb-help" aria-hidden="true">?</span>}
      </div>
    </div>
  );
}
