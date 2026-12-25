import { useEffect, useMemo, useRef, useState } from "react";
import { IoChevronDown, IoPlay, IoSearchOutline, IoAdd } from "react-icons/io5";
import { api } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { QUETES } from "@/data/equipe/quetes";
import { mem, questProposer, setReglagesQuetes } from "@/components/equipe/memoire";
import { TYPES_QUETE, typeDe } from "@/lib/questTypes";
import { CATALOGUE, SORTES, nomDe, recompenseDe } from "@/lib/recompenses";
import { Lecteur } from "@/pages/TourEquipe";

// Tour › Quêtes : deux volets. Les quêtes (une ligne chacune, par type et par couleur ; le détail s'ouvre en tiroir) et les cinématiques.
// Les quêtes d'origine se lisent et se lancent ici ; leurs répliques se réécrivent dans l'atelier d'écriture (onglet Équipe).
// Les quêtes créées ici sont enregistrées dans les réglages (quetes_perso) et vivent avec les autres, partout.
const HOTES = [["rei", "Rei (à l'Atelier)"], ["ines", "Inès (depuis la bulle)"], ["sayuri", "Sayuri (Sécurité, tour, Paramètres)"]];
const PARLE = ["rei", "ines", "sayuri", "elise", "mina", "punk", "sans_signature", "collectionneuse", "archiviste", "chapeau", "relieur", "sans_couleur"];
const EXPRS = ["neutre", "sourire", "heureuse", "serieuse", "inquiete", "surprise", "rougit"];
const vide = () => ({ id: "perso_" + Date.now().toString(36), actif: true, type: "secondaire", titre: "", resume: "", quand: "", cond: { who: "rei", n: 0, apres: "" }, temp: null, recompense: { type: "aucune", id: "", souvenir: "" },
  steps: [{ who: "rei", lignes: [{ who: "rei", expr: "sourire", say: "" }], reponses: [] }] });

function Editeur({ q0, onSave, onCancel, onDelete }) {
  const [q, setQ] = useState(() => JSON.parse(JSON.stringify(q0)));
  const up = (f) => setQ((x) => { const y = JSON.parse(JSON.stringify(x)); f(y); return y; });
  const tempMode = !q.temp ? "non" : q.temp.du ? "saison" : "periode";
  return (
    <div className="tqe" data-testid="tq-editeur">
      <div className="tqe-row"><label>Titre<input value={q.titre} onChange={(e) => up((y) => { y.titre = e.target.value; })} maxLength={80} placeholder="Le titre de la quête" data-testid="tqe-titre" /></label>
        <label>Type<select value={q.type} onChange={(e) => up((y) => { y.type = e.target.value; })}>{Object.entries(TYPES_QUETE).filter(([k]) => k !== "temporaire").map(([k, t]) => <option key={k} value={k}>{t.nom}</option>)}</select></label>
        <label className="tqe-chk"><input type="checkbox" checked={q.actif} onChange={(e) => up((y) => { y.actif = e.target.checked; })} />Active</label></div>
      <label>Résumé (sur la carte)<textarea value={q.resume} onChange={(e) => up((y) => { y.resume = e.target.value; })} rows={2} maxLength={400} /></label>
      <div className="tqe-row">
        <label>Elle arrive après…<select value={q.cond.who} onChange={(e) => up((y) => { y.cond.who = e.target.value; })}><option value="">(personne en particulier)</option>{["rei", "ines", "sayuri", "elise", "mina"].map((w) => <option key={w} value={w}>{EQUIPE[w].nom}</option>)}</select></label>
        <label>conversations<input type="number" min={0} max={200} value={q.cond.n} onChange={(e) => up((y) => { y.cond.n = +e.target.value; })} /></label>
        <label>et la quête<select value={q.cond.apres} onChange={(e) => up((y) => { y.cond.apres = e.target.value; })}><option value="">(aucune)</option>{QUETES.filter((x) => x.id !== q.id).map((x) => <option key={x.id} value={x.id}>{x.titre}</option>)}</select></label>
      </div>
      <div className="tqe-row">
        <label>Temporaire ?<select value={tempMode} onChange={(e) => up((y) => { y.temp = e.target.value === "non" ? null : e.target.value === "saison" ? { du: "12-01", au: "12-31" } : { periode: 30, dure: 3, decal: 0 }; })}><option value="non">Non</option><option value="periode">Quelques jours, régulièrement</option><option value="saison">Une période de l'année</option></select></label>
        {tempMode === "periode" && <><label>tous les (jours)<input type="number" min={2} max={400} value={q.temp.periode} onChange={(e) => up((y) => { y.temp.periode = +e.target.value; })} /></label><label>pendant (jours)<input type="number" min={1} max={60} value={q.temp.dure} onChange={(e) => up((y) => { y.temp.dure = +e.target.value; })} /></label></>}
        {tempMode === "saison" && <><label>du (MM-JJ)<input value={q.temp.du} onChange={(e) => up((y) => { y.temp.du = e.target.value; })} maxLength={5} /></label><label>au (MM-JJ)<input value={q.temp.au} onChange={(e) => up((y) => { y.temp.au = e.target.value; })} maxLength={5} /></label></>}
      </div>
      <div className="tqe-row">
        <label>Récompense<select value={q.recompense.type} onChange={(e) => up((y) => { y.recompense.type = e.target.value; y.recompense.id = ""; })}>{Object.entries(SORTES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        {q.recompense.type !== "aucune" && <label>laquelle<select value={q.recompense.id} onChange={(e) => up((y) => { y.recompense.id = e.target.value; })}><option value="">(choisir)</option>{(CATALOGUE[q.recompense.type] || []).map((x) => <option key={x.id} value={x.id}>{x.nom}</option>)}</select></label>}
        <label>Souvenir (journal)<input value={q.recompense.souvenir} onChange={(e) => up((y) => { y.recompense.souvenir = e.target.value; })} maxLength={80} placeholder="Une lanterne de papier" /></label>
      </div>
      <p className="tqe-aide">Chaque étape se joue chez une personne. Écris les répliques dans l'ordre ; la dernière termine l'étape. Les gestes entre astérisques (*pose sa tasse*), ⟨tu¦vous⟩ pour s'adapter au tutoiement. Si tu ajoutes des réponses, elles s'affichent juste avant la dernière réplique.</p>
      {q.steps.map((st, si) => (
        <div key={si} className="tqe-step">
          <div className="tqe-row"><b>Étape {si + 1}</b><label>chez<select value={st.who} onChange={(e) => up((y) => { y.steps[si].who = e.target.value; })}>{HOTES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            {q.steps.length > 1 && <button className="tc-btn" onClick={() => up((y) => { y.steps.splice(si, 1); })}>Retirer l'étape</button>}</div>
          {st.lignes.map((l, li) => (
            <div key={li} className="tqe-ligne">
              <select value={l.who} onChange={(e) => up((y) => { y.steps[si].lignes[li].who = e.target.value; })}>{PARLE.map((w) => <option key={w} value={w}>{EQUIPE[w]?.nom || w}</option>)}</select>
              <select value={l.expr} onChange={(e) => up((y) => { y.steps[si].lignes[li].expr = e.target.value; })}>{EXPRS.map((x) => <option key={x}>{x}</option>)}</select>
              <label className="tqe-chk" title="Elles sont dans la même pièce (pas d'oreillette)"><input type="checkbox" checked={!!l.ici} onChange={(e) => up((y) => { y.steps[si].lignes[li].ici = e.target.checked; })} />ici</label>
              <textarea value={l.say} onChange={(e) => up((y) => { y.steps[si].lignes[li].say = e.target.value; })} rows={2} maxLength={1500} placeholder={li === st.lignes.length - 1 ? "Dernière réplique (termine l'étape)" : "Réplique"} data-testid={`tqe-say-${si}-${li}`} />
              {st.lignes.length > 1 && <button className="tqe-x" onClick={() => up((y) => { y.steps[si].lignes.splice(li, 1); })} aria-label="Retirer">✕</button>}
              <details className="tqe-si" open={!!l.si}><summary>Changer cette réplique selon un choix passé</summary>
                <div className="tqe-row"><label>Si, dans la quête<select value={l.si?.q || ""} onChange={(e) => up((y) => { y.steps[si].lignes[li].si = e.target.value ? { q: e.target.value, c: "0" } : null; })}><option value="">(toujours la même)</option>{[q, ...QUETES.filter((x) => x._perso && x.id !== q.id)].map((x) => <option key={x.id} value={x.id}>{x.titre || "cette quête"}</option>)}</select></label>
                  {l.si && <label>la réponse n°<select value={l.si.c} onChange={(e) => up((y) => { y.steps[si].lignes[li].si.c = e.target.value; })}>{[0, 1, 2].map((n) => <option key={n} value={String(n)}>{n + 1}</option>)}</select></label>}</div>
                {l.si && <textarea value={l.sinon || ""} onChange={(e) => up((y) => { y.steps[si].lignes[li].sinon = e.target.value; })} rows={2} maxLength={1500} placeholder="Sinon, elle dit… (si une autre réponse a été donnée)" />}
              </details>
            </div>))}
          <div className="tqe-row"><button className="tc-btn" onClick={() => up((y) => { y.steps[si].lignes.push({ who: st.who, expr: "neutre", say: "" }); })}>+ Une réplique</button>
            {st.reponses.length < 3 && <button className="tc-btn" onClick={() => up((y) => { y.steps[si].reponses.push(""); })}>+ Une réponse possible</button>}</div>
          {st.reponses.map((r0, ri) => { const r = typeof r0 === "string" ? { me: r0, say: "" } : r0; const set = (f) => up((y) => { const x = typeof y.steps[si].reponses[ri] === "string" ? { me: y.steps[si].reponses[ri], say: "" } : y.steps[si].reponses[ri]; f(x); y.steps[si].reponses[ri] = x; }); return (
            <div key={ri} className="tqe-repb"><div className="tqe-rep"><span>TOI ▸ {ri + 1}</span><input value={r.me} onChange={(e) => set((x) => { x.me = e.target.value; })} maxLength={200} placeholder="Ta réponse" /><button className="tqe-x" onClick={() => up((y) => { y.steps[si].reponses.splice(ri, 1); })}>✕</button></div>
              <textarea value={r.say} onChange={(e) => set((x) => { x.say = e.target.value; })} rows={2} maxLength={1500} placeholder={`Ce qu'elle répond à la réponse ${ri + 1} (facultatif : sinon, on passe à la dernière réplique)`} /></div>); })}
          {st.reponses.length > 0 && <p className="tqe-aide">Le choix est retenu : plus tard (dans cette quête ou une autre), une réplique peut changer selon la réponse donnée ici.</p>}
        </div>))}
      <div className="tqe-row"><button className="tc-btn" onClick={() => up((y) => { y.steps.push({ who: "rei", lignes: [{ who: "rei", expr: "neutre", say: "" }], reponses: [] }); })}>+ Une étape</button></div>
      <div className="tc-acts"><button className="tc-btn pri" disabled={!q.titre.trim() || !q.steps.every((s) => s.lignes.some((l) => l.say.trim()))} onClick={() => onSave(q)} data-testid="tqe-save">Enregistrer la quête</button>
        <button className="tc-btn" onClick={onCancel}>Annuler</button>{onDelete && <button className="tc-btn danger" onClick={onDelete}>Supprimer</button>}</div>
    </div>
  );
}

// les cinématiques (version tour : sans rien de privé), à revoir quand on veut
export function Cinematiques() {
  const { data, isLoading, isError } = useQuery({ queryKey: ["vision-cine"], queryFn: () => api.get("/admin/vision/cinematiques").then((r) => r.data.html), staleTime: 10 * 60 * 1000 });
  if (isLoading) return <p className="tc-muted">Chargement…</p>;
  if (isError || !data) return <p className="tc-muted">Les cinématiques n'ont pas pu être lues.</p>;
  // dans la tour, la page prend les couleurs et les polices de la tour (plus de bleu) ; les deux animations de quête y entrent, en tête des moments
  const pal = (() => { try { const t = document.querySelector(".tc"); const cs = t && getComputedStyle(t); return { br: (cs && cs.getPropertyValue("--brand").trim()) || "#e2453a" }; } catch (_) { return { br: "#e2453a" }; } })();
  const html = String(data) + TOUR_STYLE(pal.br) + TOUR_SCRIPT;
  return <CineCadre html={html} />;
}

// la page des cinématiques, cousue dans la tour : l'iframe prend la hauteur de son contenu (pas de défilement à part)
// et passe en plein écran le temps d'un film
function CineCadre({ html }) {
  const ref = useRef(null); const [h, setH] = useState(900); const [plein, setPlein] = useState(false);
  useEffect(() => {
    const f = ref.current; if (!f) return undefined; let ro = null; let mo = null;
    const prendre = () => {
      const d = f.contentDocument; if (!d || !d.body) return;
      const w = d.querySelector(".wrap") || d.body;
      const mesure = () => { const cs = f.contentWindow.getComputedStyle(d.body); const b = w.getBoundingClientRect().bottom + (f.contentWindow.scrollY || 0) + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(f.contentWindow.getComputedStyle(w).marginBottom) || 0); if (b > 50) setH(Math.ceil(b + 8)); };
      mesure(); ro = new ResizeObserver(mesure); ro.observe(w);
      mo = new MutationObserver(() => setPlein(d.body.classList.contains("en-film"))); mo.observe(d.body, { attributes: true, attributeFilter: ["class"] });
    };
    f.addEventListener("load", prendre); if (f.contentDocument?.readyState === "complete") prendre();
    return () => { f.removeEventListener("load", prendre); ro && ro.disconnect(); mo && mo.disconnect(); };
  }, [html]);
  useEffect(() => { document.body.classList.toggle("nx-cine-plein", plein); return () => document.body.classList.remove("nx-cine-plein"); }, [plein]);
  return (
    <div className={"tqq-cine" + (plein ? " plein" : "")} data-testid="tq-cine" style={{ "--cine-h": h + "px" }}>
      <iframe ref={ref} title="Cinématiques" srcDoc={html} allow="fullscreen" scrolling="no" />
    </div>
  );
}

const TOUR_STYLE = (br) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Michroma&family=Lexend:wght@400;600;700&family=JetBrains+Mono:wght@500;700&display=swap"><style id="nx-tour-cine">
:root,[data-th]{--bg:#0a0a0a!important;--bg2:#121212!important;--acc:${br}!important;--acc2:${br}!important;--ink:#f1ebe0!important;--ink2:rgba(241,235,224,.66)!important;--hair:rgba(241,235,224,.14)!important;--glass:#111!important;--glass2:#141414!important;--on:#0a0a0a!important;--glow:none!important;--sky:#0a0a0a!important;--fd:"Michroma","Lexend",sans-serif!important;--fb:"Lexend",system-ui,sans-serif!important;--r:2px!important}
#thsw,#haut,.reibtn,.reib,.perfb,.perfm{display:none!important}
html,body{min-height:0!important;overflow:hidden}
body.en-film{overflow:hidden}
.cartouche{position:absolute!important;top:calc(var(--vt,0px) + 14px)!important}
.toast{position:absolute!important;top:calc(var(--vt,0px) + var(--vh,600px) - 90px)!important;bottom:auto!important}
.glass,.panel{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
h1{letter-spacing:.04em}.k,.k2{font-family:"JetBrains Mono",monospace!important}
.seg,.seg button,.chip,.tag,.btn{border-radius:2px!important}
.seg button.on,.btn{clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%)}
.film{clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%)}
.film.nxa{--c:${br}}
</style>`;

const TOUR_SCRIPT = `<script>(()=>{try{
const P=document.querySelector('[data-p="moments"]');if(!P)return;
const jouer=(sorte)=>{try{parent.dispatchEvent(new parent.CustomEvent("nx-quest-banner",{detail:{sorte,titre:"Le garçon sans couleur",recompense:{type:"theme",id:"supernova"},souvenir:sorte==="fin"?"Un trait de crayon bleu":undefined,essai:true}}))}catch(e){}};
const k=document.createElement("p");k.className="k2";k.textContent="Les quêtes · ce qui s'affiche dans la Station";
const g=document.createElement("div");g.className="films";g.dataset.testid="tq-anims";
[["accepte","Quête acceptée","Le bandeau qui part quand on dit oui à une fille."],["fin","Quête accomplie","Le sceau des Sentinelles, le titre, la récompense."]].forEach(([s,n,t],i)=>{const b=document.createElement("button");b.className="film nxa";b.dataset.testid="tq-anim-"+(s==="fin"?"fin":"acc");b.innerHTML='<span class="n">Q'+(i+1)+' · QUÊTE</span><b></b><small></small><span class="lire">Jouer</span>';b.querySelector("b").textContent=n;b.querySelector("small").textContent=t;b.onclick=()=>jouer(s);g.append(b)});
P.prepend(k,g);
const fe=frameElement;const vis=()=>{try{const r=fe.getBoundingClientRect();document.documentElement.style.setProperty("--vt",Math.max(0,-r.top)+"px");document.documentElement.style.setProperty("--vh",parent.innerHeight+"px")}catch(e){}};
vis();parent.addEventListener("scroll",vis,true);parent.addEventListener("resize",vis);new MutationObserver(vis).observe(document.body,{childList:true});
}catch(e){}})();<\/script>`;


export default function TourQuetes({ go }) {
  const qc = useQueryClient(); const nav = useNavigate(); const { setSpectator } = useApp();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  setReglagesQuetes(settings);
  const [filtre, setFiltre] = useState(""); const [type, setType] = useState(""); const [edit, setEdit] = useState(null); const [play, setPlay] = useState(null); const [ouvert, setOuvert] = useState(null);
  const perso = settings?.quetes_perso || [];
  const m = mem();
  const liste = useMemo(() => QUETES.filter((q) => (!type || typeDe(q) === type) && (!filtre || (q.titre + " " + q.resume).toLowerCase().includes(filtre.toLowerCase()))), [type, filtre, settings]); // eslint-disable-line react-hooks/exhaustive-deps
  const enregistrer = async (q) => {
    const next = [...perso.filter((x) => x.id !== q.id), q];
    try { await updateSettings({ ...settings, quetes_perso: next }); await refetch(); qc.invalidateQueries({ queryKey: ["settings"] }); setEdit(null); toast.success("Quête enregistrée : elle vit avec les autres"); }
    catch (e) { toast.error(e?.response?.data?.detail || "Enregistrement impossible"); }
  };
  const supprimer = async (id) => { try { await updateSettings({ ...settings, quetes_perso: perso.filter((x) => x.id !== id) }); await refetch(); setEdit(null); toast.success("Quête supprimée"); } catch (_) { toast.error("Suppression impossible"); } };
  const lancer = (q) => { questProposer(q.id); setSpectator?.(false); const who = q.steps[0].who;
    if (who === "rei") { try { sessionStorage.setItem("nx-ouvrir-rei", "1"); } catch (_) { /* rien */ } nav("/atelier"); } else if (who === "ines") { nav("/"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-parler", { detail: "ines" })), 1800); } else go?.("vue"); };
  const reecrire = (q) => { try { sessionStorage.setItem("nx-tq-cible", `q_${q.id}_0`); } catch (_) { /* rien */ } go?.("equipe"); };
  const parType = Object.fromEntries(Object.keys(TYPES_QUETE).map((k) => [k, QUETES.filter((q) => typeDe(q) === k).length]));
  const TYPES = [["", "Toutes", null, QUETES.length], ...Object.entries(TYPES_QUETE).map(([k, t]) => [k, t.nom, t.couleur, parType[k] || 0])];
  return (
    <div className="tqq" data-testid="tour-quetes">
      <div className="tqq-top">
        <p className="tqq-compte">{QUETES.length} quêtes · touche ▶ pour en proposer une</p>
        {!edit && <button className="tc-btn pri tqq-creer" onClick={() => setEdit(vide())} data-testid="tq-creer"><IoAdd />Créer</button>}
      </div>
      {<>
        {edit && <Editeur q0={edit} onSave={enregistrer} onCancel={() => setEdit(null)} onDelete={perso.some((x) => x.id === edit.id) ? () => supprimer(edit.id) : null} />}
        <div className="tqq-barre">
          <nav className="nx-seg tqq-types" aria-label="Types de quêtes">{TYPES.map(([k, n, c, nb]) => <button key={k || "tout"} className={type === k ? "on" : ""} style={c ? { "--qt": c } : undefined} onClick={() => setType(k)}>{c && <span className="tqq-pt" />}{n}<b>{nb}</b></button>)}</nav>
          <label className="tqq-cherche"><IoSearchOutline /><input value={filtre} onChange={(e) => setFiltre(e.target.value)} placeholder="Chercher" aria-label="Chercher une quête" /></label>
        </div>
        <ul className="tqq-liste">{liste.map((q) => { const t = TYPES_QUETE[typeDe(q)]; const st = (m.q || {})[q.id]; const r = recompenseDe(q, settings); const o = ouvert === q.id;
          const etat = st === "fin" ? ["Finie", "fin"] : typeof st === "number" ? [`Étape ${st + 1}/${q.steps.length}`, "cours"] : null;
          const hotes = [...new Set(q.steps.map((s) => s.who))].filter((w) => EQUIPE[w]);
          return (
          <li key={q.id} className={"tqq-q" + (o ? " ouvert" : "")} style={{ "--qt": t.couleur }} data-testid={`tqq-${q.id}`}>
            <div className="tqq-tete">
              <button className="tqq-ouvre" onClick={() => setOuvert(o ? null : q.id)} aria-expanded={o}>
                <span className="tqq-type">{t.nom}{q._perso ? " · à toi" : ""}</span>
                <b>{q.titre}</b>
                <span className="tqq-bas"><span className="tqq-visages">{hotes.map((w) => <img key={w} src={faceUrl(w)} alt={EQUIPE[w].nom} title={EQUIPE[w].nom} />)}</span>{etat && <span className={"tqq-etat " + etat[1]}>{etat[0]}</span>}</span>
                <IoChevronDown className="tqq-chev" />
              </button>
              <button className="tqq-lance" onClick={() => lancer(q)} aria-label={`Lancer ${q.titre}`} title="Lancer" data-testid={`tqq-lancer-${q.id}`}><IoPlay /></button>
            </div>
            {o && <div className="tqq-corps">
              <p>{q.resume}</p>
              <dl>{r && r.type !== "aucune" && <><dt>Récompense</dt><dd>{SORTES[r.type]} · {nomDe(r)}</dd></>}{q.quand && <><dt>Quand</dt><dd>{q.quand}</dd></>}</dl>
              <div className="tqq-a"><span>Lire</span>{q.steps.map((s, i) => <button key={i} onClick={() => setPlay({ who: s.who, nodes: s.nodes, start: "a", kp: `q_${q.id}_${i}` })}>{i + 1}</button>)}
                {q._perso ? <button className="tqq-txt" onClick={() => setEdit(perso.find((x) => x.id === q.id))} data-testid={`tqq-edit-${q.id}`}>Modifier</button> : <button className="tqq-txt" onClick={() => reecrire(q)}>Réécrire</button>}</div>
            </div>}
          </li>); })}</ul>
        {!liste.length && <p className="tc-muted">Aucune quête ici.</p>}
      </>}
      {play && <Lecteur {...play} onClose={() => setPlay(null)} />}
    </div>
  );
}
