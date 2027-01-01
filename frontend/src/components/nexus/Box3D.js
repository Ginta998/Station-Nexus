import { Lumiere } from "@/components/nexus/lumiere";
import Phrases, { jusqua } from "@/components/Phrases";
import { Face, Volume, hue, cxCls, sizeOf } from "@/components/atelier/AlexCore";
import { cxTex, CODEX_TEX, modOf } from "@/lib/jaquette";
import { Dos, EditionSpine, Etui3D, edOf, edCls, edVars, estArt } from "@/components/atelier/AlexEdition";
import "@/components/nexus/objets3d.css";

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
  // le Codex s'ouvre sur sa première lame : le verre, et le titre gravé dans son cœur
  if (b.format === "codex") return (
    <div className="nx-box-inner in-codex" aria-hidden="true">
      <div className="nx-cxpage"><small>{b.house || "STATION NEXUS"}</small><b>{b.title}</b>{b.sub && <em>{b.sub}</em>}<i>{b.cote || "SN-000"}</i></div>
    </div>
  );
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

// Le dos : propre à chaque objet. Une quatrième de couverture (livre), un plat cartonné avec sa vignette (BD),
// le dos blanc d'un tankōbon et ses deux codes-barres (manga), une jaquette VHS avec ses images du film,
// le verso d'une pochette avec ses faces A et B (vinyle), le livret arrière d'un boîtier et ses deux rabats (CD),
// et pour un tableau : le lin brut, le châssis et ses clés, ou le dos alu, ou le kraft d'un cadre, selon le support.
const TB_TECH = { "": "Impression sur toile · châssis bois", caisse: "Toile en caisse américaine", plexi: "Tirage sous plexiglas", dibond: "Tirage sur aluminium dibond", papier: "Tirage d'art sous passe-partout" };
function TableauBack({ b, sp }) {
  const sup = TB_TECH[sp.support || ""] !== undefined ? (sp.support || "") : "";
  const kind = sup === "plexi" || sup === "dibond" ? "alu" : sup === "papier" ? "kraft" : "toile";
  const framed = kind === "toile" && sup === "" && sp.cadre !== "aucun";
  const label = (
    <span className="tb-lab">
      <small>{b.house || "STATION NEXUS"}</small>
      <b>{b.title}</b>
      <em>{TB_TECH[sup]}{sup === "" ? ` ${sp.chassis === "4" ? 4 : 2} cm` : ""}</em>
      <span>{b.cote || "SN-000"}</span>
    </span>
  );
  if (kind === "alu") return (
    <div className={"nx-box-back f-tableau tbk-alu tbs-" + sup}><i className="tb-rail" /><i className="tb-rail h" />{label}</div>
  );
  if (kind === "kraft") return (
    <div className="nx-box-back f-tableau tbk-kraft"><i className="tb-tape t" /><i className="tb-tape b" /><i className="tb-tape l" /><i className="tb-tape r" /><i className="tb-saw" />{label}</div>
  );
  return (
    <div className={"nx-box-back f-tableau tbk-toile" + (framed ? " tbk-fr" : "") + (sup === "caisse" ? " tbk-caisse" : "")}>
      <div className="tb-in">
        <i className="tb-lin" />
        <i className="tb-bar t" /><i className="tb-bar b" /><i className="tb-bar l" /><i className="tb-bar r" /><i className="tb-bar x" />
        {["k1", "k2", "k3", "k4", "k5", "k6", "k7", "k8"].map((k) => <i key={k} className={"tb-key " + k} />)}
        <i className="tb-wire" />
        {label}
      </div>
    </div>
  );
}
const Bar = ({ cls = "" }) => <i className={"nx-bk-bar " + cls} />;
function Back({ b, cover }) {
  const it = b.it || {};
  const list = (b.chapters || it.chapters || it.episodes || []).map((c) => c?.title || c?.name || "").filter(Boolean).slice(0, 12);
  const text = jusqua(it.synopsis || b.about || b.sub || "", 260);
  const em = b.emblem || "核";
  const sp = b.spine || {};
  const house = b.house || "STATION NEXUS"; const cote = b.cote || "SN-000";
  if (estArt(b)) return (
    <div className={"nx-box-back is-ed" + edCls(b)}><span className={"ed-cv ra ra-dosplat ra-" + edOf(b).style} style={edVars(b.spine)}><Dos sp={b.spine} cover={cover} /><span className="ra-pli" /><small className="nx-bk-house">{house}</small><span className="ed-foil" /></span></div>
  );
  if (edOf(b)) return (
    <div className={"nx-box-back is-ed" + edCls(b)}>
      <span className="ed-cv" style={edVars(b.spine)}><span className="ed-pat" /><span className="nx-bk-emb">{em}</span><small className="nx-bk-house">{house}</small><span className="ed-foil" /></span>
    </div>
  );
  const f = b.format;
  if (f === "tableau") return <TableauBack b={b} sp={sp} />;
  if (f === "codex") { const t = CODEX_TEX.find((x) => x.k === cxTex(sp)); return (
    <div className="nx-box-back f-codex">
      <div className="nx-bk-in">
        <small className="nx-bk-house">{house}</small>
        <b className="nx-bk-t">{b.title}</b>
        {text && <Phrases className="nx-bk-p" texte={text} />}
        {list.length > 0 && <ol className="nx-bk-l">{list.slice(0, 6).map((x, i) => <li key={i}>{x}</li>)}</ol>}
        <div className="nx-bk-foot"><span className="cx-spec">◈ CODEX · {String(t?.label || "").toUpperCase()}<br />{list.length || 1} LAME{list.length > 1 ? "S" : ""} · {cote}</span><Bar /></div>
      </div>
    </div>
  ); }
  if (f === "bd") return (
    <div className="nx-box-back f-bd">
      <div className="nx-bk-in">
        {cover && <i className="bd-vign" style={{ backgroundImage: `url(${cover})` }} />}
        <b className="nx-bk-t">{b.title}</b>
        {text && <Phrases className="nx-bk-p" texte={text} />}
        <div className="nx-bk-foot"><span className="bd-logo"><i>{em}</i><small>{house}</small></span><span className="nx-bk-cote">{cote}</span><Bar /></div>
      </div>
    </div>
  );
  if (f === "manga") return (
    <div className="nx-box-back f-manga">
      <div className="mg-band"><b>{b.title}</b><span>{b.sub || house}</span></div>
      <div className="nx-bk-in">
        {cover && <i className="mg-vign" style={{ backgroundImage: `url(${cover})` }} />}
        {text && <Phrases className="nx-bk-p" texte={text} />}
        <div className="nx-bk-foot"><span className="mg-bars"><Bar /><Bar cls="s" /></span><span className="nx-bk-cote">{cote}<br />{house}</span><span className="nx-bk-em">{em}</span></div>
      </div>
    </div>
  );
  if (f === "vhs") return (
    <div className="nx-box-back f-vhs">
      <div className="nx-bk-in">
        <small className="nx-bk-house">{house}</small>
        <b className="nx-bk-t">{b.title}</b>
        {cover && <div className="vhs-stills">{["18% 30%", "50% 55%", "82% 40%"].map((pos) => <i key={pos} style={{ backgroundImage: `url(${cover})`, backgroundPosition: pos }} />)}</div>}
        {text && <Phrases className="nx-bk-p" texte={text} />}
        <span className="vhs-info">COULEUR · PAL · STÉRÉO · 1 CASSETTE</span>
        <div className="nx-bk-foot"><span className="vhs-logo">VHS</span><span className="nx-bk-cote">{cote}</span><Bar /></div>
      </div>
    </div>
  );
  if (f === "vinyle" || f === "cd") {
    const half = Math.ceil(list.length / 2); const a = list.slice(0, half); const bb = list.slice(half);
    const tracks = f === "vinyle"
      ? <div className="vy-faces"><div><span>FACE A</span><ol>{a.map((t, i) => <li key={i}>{t}</li>)}</ol></div>{bb.length > 0 && <div><span>FACE B</span><ol>{bb.map((t, i) => <li key={i}>{t}</li>)}</ol></div>}</div>
      : list.length > 0 && <ol className="cd-tracks">{list.map((t, i) => <li key={i}><i>{String(i + 1).padStart(2, "0")}</i>{t}</li>)}</ol>;
    return (
      <div className={"nx-box-back f-" + f}>
        {cover && <i className="nx-bk-img" style={{ backgroundImage: `url(${cover})` }} />}
        {f === "cd" && <><span className="cd-flap l"><b>{b.title}</b><small>{cote}</small></span><span className="cd-flap r"><b>{b.title}</b><small>{cote}</small></span><i className="cd-glare" /></>}
        <div className="nx-bk-in">
          <b className="nx-bk-t">{b.title}</b>
          {tracks || (text && <Phrases className="nx-bk-p" texte={text} />)}
          <div className="nx-bk-foot"><span className="nx-bk-em">{em}</span><span className="nx-bk-cote">{f === "vinyle" ? "33 ⅓ TOURS · STÉRÉO" : "DISQUE COMPACT · AUDIO NUMÉRIQUE"}<br />{house} · {cote}</span><Bar /></div>
        </div>
      </div>
    );
  }
  return (
    <div className={"nx-box-back f-" + f}>
      {cover && <i className="nx-bk-img" style={{ backgroundImage: `url(${cover})` }} />}
      <div className="nx-bk-in">
        <small className="nx-bk-house">{house}</small>
        <b className="nx-bk-t">{b.title}</b>
        {text && <Phrases className="nx-bk-p" texte={text} />}
        {list.length > 0 && <ol className="nx-bk-l">{list.slice(0, 6).map((t, i) => <li key={i}>{t}</li>)}</ol>}
        <div className="nx-bk-foot"><span className="nx-bk-em">{em}</span><span className="nx-bk-cote">{cote}</span><Bar /></div>
      </div>
    </div>
  );
}

// Le tableau : support, châssis, bord et cadre deviennent des classes ; l'image sert aussi aux bords d'une toile nue
const tbCls = (b) => { if (b.format !== "tableau") return ""; const sp = b.spine || {}; const sup = TB_TECH[sp.support || ""] !== undefined ? (sp.support || "toile") : "toile"; return ` tbs-${sup} tb-${sp.cadre || "dore"} tbc-${sp.chassis === "4" ? 4 : 2} tbb-${sp.bord || "plie"}`; };
const hueOf = (t = "") => hue(String(t)); // la même teinte que sur l'étagère

// la tranche est la même que sur l'étagère : même matière, même titre, même couleur ; pour un disque, la pochette qui tourne le coin
const Tranche = ({ b, cover }) => (b.format === "vinyle" ? <div className="nx-box-side imp">{cover && <i style={{ backgroundImage: `url(${cover})` }} />}</div>
  : <div className="nx-box-side vrai" aria-hidden="true"><Volume b={b} cover={cover} muet /></div>);
export default function Box3D({ b, cover, className = "", open = false, full = false, leger = false, etui = !full }) {
  // rangé dans un étui, il se présente dans son étui, partout
  if (etui && !open && edOf(b)?.etui) return <Etui3D b={b} em={b.emblem || "書"} cover={cover} sort className={className}>{leger && <Lumiere />}</Etui3D>;
  const front = <div className="nx-box-front"><Face b={b} cover={cover} />{leger && <Lumiere />}</div>;
  const lid = open && b.format !== "vinyle" && b.format !== "tableau";
  return (
    <div className={`nx-box f-${b.format}${edOf(b) ? " is-ed" + (estArt(b) ? " is-art is-" + edOf(b).style : "") : ""}${modOf(b.spine, b.format) ? " mod-" + modOf(b.spine, b.format) : ""}${tbCls(b)}${b.format === "codex" ? cxCls(b.spine) : ""} sz-${sizeOf(b)} ${open ? "opening" : ""} ${className}`}
      style={{ "--n": Math.max(6, (b.title || "").length), "--bh": b.spine?.color ? undefined : hueOf(b.title), ...(b.spine?.color ? { "--jq": b.spine.color } : {}), ...(cover && b.format === "tableau" ? { "--tbimg": `url(${cover})` } : {}), ...(b.spine?.bordC ? { "--tbbc": b.spine.bordC } : {}), ...(b.dim ? { "--w": `calc(${b.dim.w}px * var(--z))`, "--h": `calc(${b.dim.h}px * var(--z))`, ...(b.dim.th ? { "--th": b.dim.th + "px" } : {}) } : {}) }}>
      <div className="nx-box-in">
        {open && <Inside b={b} cover={cover} />}
        {lid ? <div className="nx-box-lid">{front}<div className="nx-lid-in" /></div> : front}
        {edOf(b)
          ? <div className={"nx-box-side ed-side" + edCls(b)}><EditionSpine b={b} em={b.emblem || "書"} cover={cover}>{b.title}</EditionSpine></div>
          : b.format === "codex"
            ? <div className={"nx-box-side cx-side" + (cover ? " cx-img" : "")}>{cover && <i className="cx-side-art" style={{ backgroundImage: `url(${cover})` }} />}<u className="j" /><u className="v a" /><u className="v b" /><u className="rim" /><em /><span>{b.title}</span><small>{b.cote || "SN"}</small></div>
            : ["livre", "vhs", "vinyle", "bd", "manga"].includes(b.format) ? <Tranche b={b} cover={cover} /> : <div className="nx-box-side"><span>{b.title}</span></div>}
        {!leger && <Back b={b} cover={cover} />}
        {/* les autres faces, toujours : sans elles, l'objet a l'air d'une feuille de papier quand il tourne */}
        {b.format === "codex"
          ? <><div className="nx-box-edge"><u className="lm" /><u className="lg" /><u className="jt" /></div><div className="nx-box-top"><u className="lm" /></div><div className="nx-box-bot" /></>
          : <><div className="nx-box-edge" /><div className="nx-box-top" /><div className="nx-box-bot" /></>}
        {edOf(b) && !estArt(b) && !leger && <i className="nx-ribbon" style={b.spine?.bandeC ? { "--rib": b.spine.bandeC } : undefined} aria-hidden="true" />}
      </div>
    </div>
  );
}
