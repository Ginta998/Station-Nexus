import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";

/* Overlay HUD type NieR / Stellar Blade : scanlines + micro-texte vertical
   + readout bas-gauche, dont le contenu change selon le thème. Global. */

// la micro-inscription qui défile : des lettres, des chiffres et des signes techniques (plus de kanji)
const MICRO = {
  abysse: "ABYS-3214·PSI·O2·DEEP", neptune: "NEPT·42M·TIDE·WAVE·0", yorha: "2B·9S·7G·A2·YRH·01", akira: "NEO·TOKYO·D3·89%·RED",
  tengoku: "SKY·07·2417·PETAL", supernova: "8600K·NOVA·+12%·FIRE", helios: "SOL·HELIOS·AU·LUX", biome: "BIO·+3.1·O2·LEAF",
  monolithe: "M-07·STEEL·100%·01", singularite: "VOID·GRAV·0·HOLE", glacier: "ICE·-40·CRYO·SNOW", megapole: "CITY·NIGHT·VOLT·SMOG",
  aurum: "AU·999·GOLD·PURE", blackhole: "NULL·DARK·GRAV·0", albatre: "LIME·WHITE·MOON·0", bunny: "BUNNY·SOFT·DREAM·<3",
  olympe: "OLYMP·MARBLE·LUX", olympia: "MOUNT·SILVER·CLOUD", neant: "0000·NULL·VOID", aincrad: "FLOOR·100·SWORD·SKY",
  aincradnight: "NIGHT·FLOOR·MOON·STAR", frontiere: "EDGE·SAND·WIND·BEAST", terra: "MOSS·RUIN·WOOD·END",
  labo: "X-001·ACCESS·LOG·0101", laboclair: "LAB·WHITE·ACCESS·LUX",
};
const READOUT = {
  abysse: ["PROFONDEUR <b>−3214 M</b>", "PRESSION 318 BAR", "ABYSSE"],
  neptune: ["IMMERSION <b>−42 M</b>", "COURANT 1,8 NŒUD", "NEPTUNE"],
  yorha: ["UNITÉ <b>2B · 9S</b>", "AVANT-POSTE 7G", "DÉSERT"],
  akira: ["NEO-TOKYO <b>DISTRICT 3</b>", "ÉNERGIE 89%", "ROUGE"],
  tengoku: ["SECTEUR <b>CIEL-07</b>", "PÉTALES 2 417/s", "SAKURA"],
  supernova: ["TEMPÉRATURE <b>8600 K</b>", "EXPANSION +12%", "BRASIER"],
  biome: ["BIOMASSE <b>+3.1%</b>", "O₂ 98%", "CANOPÉE"],
  monolithe: ["SYSTÈME <b>M-07</b>", "INTÉGRITÉ 100%", "ACIER"],
  singularite: ["HORIZON <b>r=0</b>", "DÉCALAGE ∞", "SINGULARITÉ"],
  albatre: ["RELEVÉ <b>STRATE IV</b>", "ÉROSION 0.2%", "SILENCE"],
  helios: ["FLUX <b>1.4 kW/m²</b>", "HEURE DORÉE", "LUMIÈRE"],
  glacier: ["TEMPÉRATURE <b>−41°C</b>", "GEL · 100%", "GLACIER"],
  megapole: ["POLLUTION <b>187 AQI</b>", "SMOG DENSE", "MÉGAPOLE"],
  aurum: ["RELIQUE <b>AU·79</b>", "PURETÉ 99.9%", "OR"],
  blackhole: ["HORIZON <b>Rs→0</b>", "MARÉE ∞", "ABÎME"],
  olympe: ["ORACLE <b>ΔXII</b>", "MARBRE 100%", "ELYSIUM"],
  olympia: ["SOMMET <b>2917 M</b>", "LUMIÈRE 100%", "OLYMPE"],
  neant: ["<b>NÉANT</b>", "PRÉSENCE ?", "VIDE"],
  aincrad: ["ÉTAGE <b>01 / 100</b>", "HP 100%", "LINK START"],
  aincradnight: ["ÉTAGE <b>74 / 100</b>", "ZONE SÛRE", "AINCRAD"],
  frontiere: ["MACHINE <b>DÉTECTÉE</b>", "VENT 34 KM/H", "FRONTIÈRE"],
  terra: ["AN <b>4099</b>", "HUMAINS 0", "VERDURE 100%"],
  labo: ["ARCHIVE <b>X-001</b>", "ACCÈS AUTORISÉ", "LABO"],
  laboclair: ["SALLE <b>BLANCHE</b>", "ACCÈS AUTORISÉ", "LABO"],
};

function microFor(t) {
  const set = MICRO[t] || "STATION·NEXUS·4026·0101";
  let s = "";
  for (let i = 0; i < 64; i++) s += set[Math.floor(Math.random() * set.length)];
  return s;
}

export default function CyberOverlay() {
  const { theme } = useApp();
  const [micro, setMicro] = useState("");
  const [, tick] = useState(0);

  useEffect(() => { setMicro(microFor(theme)); }, [theme]);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, []);

  const r = READOUT[theme] || ["SYS <b>NX</b> ONLINE", "N47.2° · E02.4°", "STATION"];
  const now = new Date();
  const tm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

  return (
    <div className="sx-cyber" aria-hidden="true">
      <div className="scan2" />
      <div className="micro">{micro}</div>
      <div className="readout">
        <span dangerouslySetInnerHTML={{ __html: r[0] }} /><br />
        <span dangerouslySetInnerHTML={{ __html: r[1] }} /><br />
        {tm} · {r[2]}
      </div>
    </div>
  );
}
