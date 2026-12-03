import { Face } from "@/components/atelier/AlexCore";
import { EditionSpine, edOf, edCls, edVars } from "@/components/atelier/AlexEdition";

// L'objet en volume : la couverture d'Alexandrie devant, une vraie tranche sur le côté et un dos derrière.
// On le voit de trois quarts, il a une épaisseur : un livre relié, un boîtier VHS, une pochette de disque.
// Avec « open » (le lancement), il a aussi un dedans : la couverture s'ouvre comme un couvercle sur les pages du livre
// ou sur la cassette rangée dans son boîtier ; pour le disque, c'est le vinyle qui sort de sa pochette.
// Le disque d'un CD : sérigraphié avec l'image de l'œuvre (en couleurs), ou à l'encre seule (jaquette › disque « encre »)
export function CdDisc({ b, cover, className = "" }) {
  const sp = b.spine || {};
  return (
    <span className={"fx-cd-disc " + className + (sp.disque === "encre" ? " ink" : "")} style={{ ...(cover ? { "--cdart": `url(${cover})` } : {}), ...(sp.ink ? { "--dink": sp.ink } : {}) }} aria-hidden="true">
      {!cover && <em>{b.emblem || "音"}</em>}
      <small>{b.title}</small>
    </span>
  );
}
function Inside({ b, cover }) {
  if (b.format === "cd") return (
    <div className="nx-box-inner in-cd" aria-hidden="true"><div className="nx-cd-tray"><CdDisc b={b} cover={cover} /></div></div>
  );
  if (b.format === "tableau") return null;
  if (b.format === "vhs") return (
    <div className="nx-box-inner in-vhs" aria-hidden="true">
      {/* Une vraie cassette vue de dessus, debout : coque noire striée, deux fenêtres de bobine, l'étiquette au milieu */}
      <div className="nx-tape">
        <i className="nx-tape-rib l" /><i className="nx-tape-rib r" />
        <div className="nx-tape-win t"><i className="hub full" /></div>
        <div className="nx-tape-lab">
          <div className="nx-tl-top"><small>{b.house || "STATION NEXUS"}</small><b>{b.title}</b></div>
          <div className="nx-tl-band"><small>VIDEO CASSETTE</small></div>
          <div className="nx-tl-stripes"><i /><i /><i /></div>
          <div className="nx-tl-bot"><span>{b.cote || "SN-000"}<br />T-120</span><em>VHS</em></div>
        </div>
        <div className="nx-tape-win b"><i className="hub" /></div>
      </div>
    </div>
  );
  if (b.format === "vinyle") return null;
  return (
    <div className="nx-box-inner in-livre" aria-hidden="true">
      <div className="nx-bpage"><small>{b.house || "STATION NEXUS"}</small><b>{b.title}</b>{b.sub && <em>{b.sub}</em>}</div>
      <i className="nx-leaf l1" /><i className="nx-leaf l2" /><i className="nx-leaf l3" />
    </div>
  );
}

// Le dos : une vraie quatrième de couverture (résumé, sommaire, code-barres), un dos de jaquette VHS, ou le dos d'une pochette
function Back({ b, cover }) {
  const it = b.it || {};
  const list = (b.chapters || it.chapters || it.episodes || []).map((c) => c?.title || c?.name || "").filter(Boolean).slice(0, 6);
  const text = (it.synopsis || b.about || b.sub || "").slice(0, 260);
  const em = b.emblem || "核";
  if (edOf(b)) return (
    <div className={"nx-box-back is-ed" + edCls(b)}>
      <span className="ed-cv" style={edVars(b.spine)}><span className="ed-pat" /><span className="nx-bk-emb">{em}</span><small className="nx-bk-house">{b.house || "STATION NEXUS"}</small><span className="ed-foil" /></span>
    </div>
  );
  return (
    <div className={"nx-box-back f-" + b.format}>
      {cover && <i className="nx-bk-img" style={{ backgroundImage: `url(${cover})` }} />}
      <div className="nx-bk-in">
        <small className="nx-bk-house">{b.house || "STATION NEXUS"}</small>
        <b className="nx-bk-t">{b.title}</b>
        {text && <p className="nx-bk-p">{text}{text.length >= 260 ? "…" : ""}</p>}
        {list.length > 0 && <ol className="nx-bk-l">{list.map((t, i) => <li key={i}>{t}</li>)}</ol>}
        <div className="nx-bk-foot"><span className="nx-bk-em">{em}</span><span className="nx-bk-cote">{b.cote || "SN-000"}</span><i className="nx-bk-bar" /></div>
      </div>
    </div>
  );
}

export default function Box3D({ b, cover, className = "", open = false, full = false }) {
  const front = <div className="nx-box-front"><Face b={b} cover={cover} /></div>;
  const lid = open && b.format !== "vinyle" && b.format !== "tableau";
  return (
    <div className={`nx-box f-${b.format}${edOf(b) ? " is-ed" : ""} ${open ? "opening" : ""} ${className}`}>
      <div className="nx-box-in">
        {open && <Inside b={b} cover={cover} />}
        {lid ? <div className="nx-box-lid">{front}<div className="nx-lid-in" /></div> : front}
        {edOf(b)
          ? <div className={"nx-box-side ed-side" + edCls(b)}><EditionSpine b={b} em={b.emblem || "書"}>{b.title}</EditionSpine></div>
          : <div className="nx-box-side" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>
            <span>{b.title}</span>
          </div>}
        <Back b={b} cover={cover} />
        {/* les autres faces, toujours : sans elles, l'objet a l'air d'une feuille de papier quand il tourne */}
        <div className="nx-box-edge" /><div className="nx-box-top" /><div className="nx-box-bot" />
        {edOf(b) && <i className="nx-ribbon" style={b.spine?.bandeC ? { "--rib": b.spine.bandeC } : undefined} aria-hidden="true" />}
      </div>
    </div>
  );
}
