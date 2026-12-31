// L'atelier de l'affiche, dans la publication. 29 déc. (Brichel : « reprendre le sens pour que ce soit beaucoup plus clair ») :
// les étapes dans l'ordre, toujours visibles en haut : l'image (entière ou détourée), le modèle, le style et ses couleurs, le texte ou le logo, le mouvement. Puis on valide.
// L'image n'est jamais retouchée d'office : l'effet d'un modèle et le grain sont des choix.
// Rien de React ici : de grandes toiles qu'on peint soixante fois par seconde. AfficheStudio.js l'ouvre et le ferme.
import { TOUR, POLICES, FAMILLES, signeP, lum, peindre, AMBIANCES, MOUVEMENTS, SIGNES_VIVANTS, SIGNE, MODELES, DECORS, stylesDe, CAM } from "@/lib/affiche/moteur";
import { pret, lue, logo, modeles, GROUPES, groupeDe, enImage, origines, derriere, enFilm, enFichier, lireFichier, surAppareil, SIGNES, decorSrc, FIXE, DEBOUT, UNE, FOND, FOND_V, PARTAGE } from "@/lib/affiche/atelier";
import { ICONES } from "@/lib/affiche/icones";
import { ecranDecoupe } from "./decoupe";

const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(o)) if (a === "html") e.innerHTML = v; else if (a.startsWith("on")) e[a] = v; else if (v != null && v !== false) e.setAttribute(a, v === true ? "" : v); e.append(...k.filter((x) => x != null && x !== false)); return e; };
const ico = (k) => el("i", { html: ICONES[k], "aria-hidden": "true", class: "ic" });
const FONDS = ["#d5180f", "#e8622a", "#f3b02a", "#2e6b52", "#2d4a6d", "#1f5fd0", "#5b3a86", "#df3e81", "#f3cfd4", "#ebe3d3", "#8a8f98", "#131318"];
const enTemps = (t) => (t < 3 * TOUR ? Math.max(0, t) : TOUR + (t % TOUR));
const calme = () => { const h = document.documentElement.classList; return matchMedia("(prefers-reduced-motion:reduce)").matches || h.contains("nx-calme"); };

export function ouvrirStudio(racine, { oeuvre, depart, fermer, garder, erreur, choisir }) {
  const o = { ...oeuvre, images: [...(oeuvre.images || [])] }; let a = depart ? { ...depart } : { entier: 1 }; // une nouvelle affiche part de l'image entière ; on détoure seulement si on le demande
  let mort = false, live = null, ecr = "", dernier = "", neufs = [], quitter = null, no = 0;
  const tete = el("header"), page = el("main"), fichier = el("input", { type: "file", accept: "image/*", hidden: true }), feuille = el("div", { class: "feuille", hidden: true }), reprise = el("input", { type: "file", accept: ".json,application/json", hidden: true });
  // les étapes : on avance avec « Continuer », ou on touche celle qu'on veut
  const ETAPES = [["image", "Image", () => lImage()], ["modele", "Modèle", () => choixModele()], ["style", "Style", () => leStyle()], ["texte", "Texte", () => leTexte()], ["mouvement", "Mouvement", () => leMouvement()], ["fini", "Valider", () => fini()]], pas = el("nav", { class: "pas", "aria-label": "Les étapes de l'affiche" }, ...ETAPES.map(([k, n, va]) => el("button", { "data-testid": "etape-" + k, "data-k": k, onclick: () => { if (k !== pas.dataset.k) va(); } }, n)));
  const etape = (k) => { pas.dataset.k = k; pas.hidden = !k; [...pas.children].forEach((b) => { const ici = b.dataset.k === k; if (ici) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); b.disabled = !a.modele && !["image", "modele"].includes(b.dataset.k); }); };
  racine.replaceChildren(tete, pas, page, fichier, reprise, feuille);
  let sortieEnCours = 0; const plier = () => { sortieEnCours++; feuille.hidden = true; if (live) live.gel = false; };
  const deplier = (titre, ...k) => { feuille.replaceChildren(el("div", { role: "dialog", "aria-label": titre }, el("div", { class: "tf" }, el("h2", {}, titre), el("button", { class: "rond", "aria-label": "Fermer", onclick: plier }, ico("ferme"))), ...k)); feuille.hidden = false; }; feuille.onclick = (e) => { if (e.target === feuille) plier(); };
  const ecran = (nom, titre, ret, outils, ...k) => { quitter?.(); quitter = null; ecr = nom; retour = ret; if (live) live.mort = true; live = null; tete.replaceChildren(el("button", { class: "rond", "aria-label": ret === fermer ? "Fermer" : "Revenir", onclick: () => retour(), "data-testid": "affiche-retour" }, ico(ret === fermer ? "ferme" : "retour")), el("h2", {}, titre), ...outils); page.className = "e-" + nom; page.replaceChildren(...k); racine.scrollTop = 0; };
  let retour = fermer;

  // le regard : le doigt ou la souris déplace un peu les plans
  let cx = 0, cy = 0; const bouge = (e) => { cx = (e.clientX / window.innerWidth) * 2 - 1; cy = (e.clientY / window.innerHeight) * 2 - 1; }; window.addEventListener("pointermove", bouge, { passive: true });
  const battement = (n) => { if (mort) return; requestAnimationFrame(battement); if (!live || live.mort || document.hidden || live.gel) return; CAM.x += (cx - CAM.x) * 0.06; CAM.y += (cy - CAM.y) * 0.06; live.tour(n); }; requestAnimationFrame(battement);
  const mesure = (b, cv, q = 1, max = 1000) => { const w = b.clientWidth, h = b.clientHeight, dp = Math.min(window.devicePixelRatio || 1, 2), d = dp * Math.min(1, max / (Math.max(w, h) * dp)) * q, W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };

  // le générique nomme l'auteur d'une image ou d'un fond qui le demande (CC BY), et l'oublie quand on en change
  const CC = /(\s·\s)?Décor : [^·]*\(CC BY 4\.0\)/g, seuls = (L) => [...new Set(L.filter(Boolean))];
  const nommer = (p) => { const g = a.credits ?? o.credits ?? "", c = { creditI: a.creditI || "", creditF: a.creditF ?? (g.match(CC)?.[0] || "").replace(/^\s·\s/, ""), ...p }; return { ...c, credits: [g.replace(CC, "").replace(/^\s*·\s*/, "").trim(), ...seuls([c.creditI, c.creditF])].filter(Boolean).join(" · ") }; };
  const parti = () => /Décor : ([^·]*) \(CC BY 4\.0\)/.exec(a.credits ?? "")?.[1];
  const ajouter = (u, quoi) => { for (const [q, k] of [["fond", "fondImg"], ["logo", "logo"], ["coupe", "coupe"]]) if (quoi === q && o.images[a[k]]) { o.images[a[k]] = u; return a[k]; } if (o.images.length < 8) return o.images.push(u) - 1; let i = 7; while ([a.img, a.fondImg, a.logo, a.coupe].includes(i)) i--; o.images[i] = u; return i; }; // huit images au plus : on ne jette jamais celle qui sert
  let credit = ""; async function demanderImage(quoi = "") { credit = ""; if (choisir) { const r = await choisir(quoi), x = r?.x; if (!x || mort) return -1; credit = r.credit || ""; const u = typeof x === "string" ? x : URL.createObjectURL(x); if (typeof x !== "string") neufs.push(u); if (!(await lue(u))) { erreur("Cette image ne se laisse pas relire : enregistre-la, puis prends-la dans « Mon appareil »."); return -1; } return ajouter(u, quoi); }
    return new Promise((ok) => { fichier.value = ""; fichier.onchange = async () => { const f = fichier.files[0]; if (!f) { ok(-1); return; } const u = URL.createObjectURL(f); neufs.push(u); if (!(await lue(u))) { erreur("Cette image ne s'ouvre pas : essaie un JPG, un PNG ou un WebP."); ok(-1); return; } ok(ajouter(u, quoi)); }; fichier.click(); }); }

  // ---------- la salle : de grandes affiches qu'on fait glisser ; celle du milieu vit ----------
  function salle(L, prendre, mot, debut = 0) {
    const rail = el("div", { class: "rail", tabindex: 0, "aria-label": "Les affiches" }), fil = el("div", { class: "fil" }), nom = el("b"), go = el("button", { class: "fort", onclick: () => k >= 0 && prendre(L[k]), "data-testid": "affiche-prendre" }, mot); let k = -1; const S = [];
    const aller = (i, doux = true) => { const b = L[i]?.b; if (b) rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: doux ? "smooth" : "instant" }); };
    L.forEach((x, i) => { x.cv = el("canvas", { "aria-hidden": "true" }); x.b = el("button", { class: "vue", "aria-label": x.nom, onclick: () => (i === k ? prendre(x) : aller(i)) }, x.cv); x.p = el("canvas", { width: 88, height: 132, "aria-hidden": "true" }); x.pb = el("button", { "aria-label": x.nom, onclick: () => aller(i) }, x.p); rail.append(x.b); fil.append(x.pb); });
    const me = { mort: false, q: 1, t0: 0, lent: 0, der: 0 };
    const fixe = (i) => { const x = L[i]; if (!S[i]) return; mesure(x.b, x.cv, 1, 760); const av = [CAM.x, CAM.y]; CAM.x = CAM.y = 0; peindre(x.cv.getContext("2d"), x.cv.width, x.cv.height, S[i], FIXE); [CAM.x, CAM.y] = av; x.p.getContext("2d").drawImage(x.cv, 0, 0, 88, 132); x.fait = 1; };
    const vise = () => { const c = rail.scrollLeft + rail.clientWidth / 2; let b = 0, d = 1e9; L.forEach((x, i) => { const e = Math.abs(x.b.offsetLeft + x.b.offsetWidth / 2 - c); if (e < d) { d = e; b = i; } }); if (b === k) return; const av = k; k = b; me.t0 = performance.now(); me.q = 1; L.forEach((x, i) => { x.b.classList.toggle("la", i === k); x.pb.setAttribute("aria-current", String(i === k)); }); nom.textContent = L[k].nom; const pb = L[k].pb; fil.scrollTo({ left: pb.offsetLeft - fil.clientWidth / 2 + 22, behavior: "smooth" }); if (L[av]?.fait) fixe(av); };
    rail.addEventListener("scroll", () => { me.bouge = performance.now(); vise(); }, { passive: true });
    rail.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); aller(Math.max(0, Math.min(L.length - 1, k + d))); } if (e.key === "Enter" && k >= 0) { e.preventDefault(); prendre(L[k]); } });
    me.tour = (n) => { if (!S[k] || calme() || n - (me.bouge || 0) < 90) return; const x = L[k]; if (me.vu !== k) { me.vu = k; me.t0 = n; } mesure(x.b, x.cv, me.q); const d = performance.now(); peindre(x.cv.getContext("2d"), x.cv.width, x.cv.height, S[k], enTemps((n - me.t0) / 1000)); me.lent = me.lent * 0.85 + (performance.now() - d) * 0.15; if (me.lent > 24 && me.q > 0.5 && n - me.der > 700) { me.q *= 0.8; me.der = n; } };
    const boite = el("div", { class: "salle" }, rail, fil, el("div", { class: "bas" }, nom, go));
    boite.vivre = async () => { live = me; await new Promise(requestAnimationFrame); aller(debut, false); vise(); const ordre = L.map((_, i) => i).sort((x, y) => Math.abs(x - debut) - Math.abs(y - debut)); const ro = new ResizeObserver(() => L.forEach((x, i) => i !== k && x.fait && fixe(i))); ro.observe(rail); for (const i of ordre) { if (me.mort || mort) break; S[i] = await pret({ ...a, ...L[i].a }, o); if (me.mort || mort) break; fixe(i); await new Promise((r) => setTimeout(r, 0)); } if (me.mort || mort) ro.disconnect(); };
    return boite;
  }

  const ouvrirFichier = () => { reprise.value = ""; reprise.onchange = async () => { const f = reprise.files[0]; if (!f) return; const r = await lireFichier(f); if (mort) return; if (!r) { erreur("Ce fichier n'est pas une affiche de la Station."); return; } o.images = r.sources; ["sous", "accroche", "genre", "credits", "signe"].forEach((k) => { if (!o[k]) o[k] = r.oeuvre[k]; }); if (a.titre === undefined && o.titre) delete r.a.titre; a = r.a; fini(); }; reprise.click(); };
  // retirer une image de la liste : les autres gardent leur place dans les réglages
  const oter = (n) => { o.images.splice(n, 1); for (const k of ["img", "fondImg", "logo", "coupe"]) { if (a[k] === n) a[k] = undefined; else if (a[k] > n) a[k]--; } };
  const mettreLogo = async () => { const i = await demanderImage("logo"); if (i < 0) return false; if (!(await logo(o.images[i]))) { oter(i); erreur("Je ne vois rien dans cette image : essaie un logo sur fond transparent ou uni."); return false; } a = { ...a, logo: i, logoT: 1, logoTeinte: undefined }; return true; };
  // une autre image : sa découpe et son cadrage repartent de zéro
  const poserImage = async (i) => { const m = a.coupe; a = { ...a, img: i, figT: undefined, figX: undefined, figY: undefined, ...(credit || parti() ? nommer({ creditI: credit }) : {}) }; if (o.images[m] && m !== i) oter(m); else a.coupe = undefined; const L = await lue(o.images[a.img]); a.sans = undefined; if (!L?.photo) a.entier = 0; else if (!a.entier && (!L.fig || L.fig.sale)) a.entier = 1; };
  const changerImage = async () => { const i = await demanderImage("image"); if (i < 0) return false; await poserImage(i); return true; };
  // ---------- détourer : la Station propose, le doigt corrige ----------
  async function detourer(S, apres, revenir) {
    const src = o.images[S.i0], L = src && (await lue(src)); if (mort) return; if (!L) { erreur("Mets d'abord une image."); return; }
    ecran("attente", "Détourer", revenir, [], el("p", { class: "att" }, "Je cherche les contours")); pas.hidden = true; await new Promise((r) => setTimeout(r, 60)); if (mort || ecr !== "attente") return;
    let d; try { d = ecranDecoupe({ el, ico, image: L.im, erreur, fini: async (b) => { const u = URL.createObjectURL(b); neufs.push(u); if (!(await lue(u))) { erreur("La découpe n'a pas marché. Réessaie."); return; } const i = ajouter(u, "coupe"); a = { ...a, coupe: i, entier: 0, sans: undefined }; apres(); } }); } catch (_) { erreur("Cette image ne se laisse pas détourer."); revenir(); return; }
    ecran("decoupe", "Détourer", revenir, [], ...d.noeuds); pas.hidden = true; quitter = d.fermer; }
  // ---------- 1. l'image : laquelle, et entière ou détourée ----------
  async function lImage() {
    const moi = ++no; ecran("attente", "L'image", leDepart, []); etape("image"); const S = await pret({ modele: "seule", fond: "#2d4a6d", police: "dela", img: a.img, entier: 1, coupe: a.coupe, fondImg: a.fondImg, logo: a.logo }, o); if (mort || moi !== no) return; if (!S.image) a.sans = 1;
    const g = groupeDe(a), src = o.images[g === "detoure" && o.images[a.coupe] ? a.coupe : S.i0], suite = () => choixModele(), decouper = () => detourer(S, lImage, lImage), propre = g === "detoure" && !o.images[a.coupe] && S.decoupable ? (await lue(src))?.fig : null; if (mort || moi !== no) return;
    const choisirImage = async () => { if (await changerImage()) lImage(); }, vue = el("button", { class: "img-v" + (g === "detoure" ? " damier" : ""), "aria-label": S.image ? "Changer l'image" : "Mettre une image", onclick: choisirImage, "data-testid": "image-vue" }); if (g === "sans") vue.append(el("span", {}, S.image ? "Affiche sans image" : "Mettre une image")); else vue.append(propre ? Object.assign(propre.c.cloneNode(), {}) : el("img", { src, alt: "Ton image" })); if (g !== "sans" && propre) vue.firstChild.getContext("2d").drawImage(propre.c, 0, 0);
    const mettre = (k) => { if (k === g) return; if (k !== "sans" && !S.image) { choisirImage(); return; } if (k === "detoure" && !S.propre) { decouper(); return; } a = { ...a, sans: k === "sans" ? 1 : undefined, entier: k === "entier" ? (S.decoupable ? 1 : 2) : k === "detoure" ? 0 : a.entier }; lImage(); };
    ecran("image", "L'image", leDepart, [el("button", { class: "calme", onclick: ouvrirFichier, "aria-label": "Ouvrir une affiche enregistrée", "data-testid": "affiche-ouvrir" }, "Ouvrir")], vue,
      el("div", { class: "img-o" }, el("div", { class: "groupes", role: "group", "aria-label": "Ton image" }, ...GROUPES.map(([k, nom]) => el("button", { "aria-pressed": String(k === g), "data-testid": "groupe-" + k, onclick: () => mettre(k) }, nom))), el("div", { class: "source" }, el("button", { class: "calme", onclick: choisirImage, "data-testid": "affiche-image" }, S.image ? "Changer l'image" : "Mettre une image"), g === "detoure" && S.decoupable && el("button", { class: "calme", onclick: decouper, "data-testid": "affiche-retoucher" }, "Retoucher la découpe"))),
      el("div", { class: "bas" }, el("button", { class: "fort", onclick: suite, "data-testid": "affiche-suite" }, "Choisir un modèle"))); etape("image");
  }
  // ---------- 0. le départ (31 déc., Brichel : « un choix clair au départ ») : ton image, ou un modèle ----------
  async function leDepart() {
    const moi = ++no; ecran("attente", "L'affiche", fermer, []); etape(""); const S = await pret({ modele: "signe", fond: "#2d4a6d", police: "dela", img: a.img, entier: 1 }, o); if (mort || moi !== no) return; const ai = !!S.image;
    const M = modeles(S.coul, ai ? "entier" : "sans", S.tous?.length || 1), trois = [0, Math.floor(M.length / 3), Math.floor((2 * M.length) / 3)].map((i) => M[i]).filter(Boolean), cvs = trois.map(() => el("canvas", { width: 300, height: 450, "aria-hidden": "true" }));
    const porte = (id, vue, t, m, f) => el("button", { class: "porte", onclick: f, "data-testid": "depart-" + id }, el("span", { class: "pv pv-" + id }, ...vue), el("b", {}, t), el("small", {}, m));
    ecran("depart", "Ton affiche", fermer, [el("button", { class: "calme", onclick: ouvrirFichier, "aria-label": "Ouvrir une affiche enregistrée" }, "Ouvrir")],
      el("div", { class: "portes" },
        porte("image", [ai ? el("img", { src: o.images[S.i0], alt: "" }) : ico("image")], ai ? "Partir de mon image" : "Envoyer mon image", ai ? "Celle de l'œuvre, ou une autre" : "Une photo, un dessin, une affiche déjà faite", async () => { if (ai || (await changerImage())) lImage(); }),
        porte("modele", cvs, "Partir d'un modèle", "Tout est composé, tu changes ce que tu veux", () => { if (!ai) a.sans = 1; choixModele(); }))); etape("");
    for (let i = 0; i < trois.length; i++) { const X = await pret({ ...a, ...trois[i].a, ...(ai ? {} : { sans: 1 }) }, o); if (mort || moi !== no) return; const av = [CAM.x, CAM.y]; CAM.x = CAM.y = 0; peindre(cvs[i].getContext("2d"), 300, 450, X, FIXE); [CAM.x, CAM.y] = av; cvs[i].classList.add("la"); }
  }
  // ---------- 2. le modèle : tous, avec cette image ----------
  async function choixModele() {
    const moi = ++no; ecran("attente", "Le modèle", lImage, []); etape("modele"); const S = await pret({ modele: "signe", fond: "#2d4a6d", police: "dela", img: a.img, entier: a.entier, coupe: a.coupe, fondImg: a.fondImg, logo: a.logo }, o); if (mort || moi !== no) return;
    if (!S.image) a.sans = 1; const L = modeles(S.coul, groupeDe(a), S.tous?.length || 1), s = salle(L, (x) => { dernier = x.cle; a = { ...a, tirage: undefined, vif: undefined, ...x.a, ...(a.modele === x.cle ? garde() : {}) }; leStyle(); }, "Choisir", Math.max(0, L.findIndex((x) => x.cle === (dernier || a.modele))));
    ecran("choix", "Le modèle", lImage, [el("span", { class: "nb" }, `${L.length} modèles`)], s); etape("modele"); s.vivre();
  }
  // reprendre le même modèle garde ses couleurs et ses lettres
  const garde = () => Object.fromEntries(["fond", "vif", "police", "decor", "tirage"].filter((k) => a[k] !== undefined).map((k) => [k, a[k]]));

  // ---------- une ou deux toiles qui vivent ensemble ----------
  function vivantes(vues, entree) {
    const me = { mort: false, t0: performance.now(), q: 1, lent: 0, der: 0, S: null, n: 0 };
    vues.forEach((v) => { v.cv = el("canvas", { "aria-hidden": "true" }); v.b.append(v.cv); }); const visibles = () => vues.filter((v) => v.b.clientWidth);
    const pose = () => visibles().forEach((v) => { mesure(v.b, v.cv, me.q); peindre(v.cv.getContext("2d"), v.cv.width, v.cv.height, me.S, FIXE); });
    me.maj = async () => { const n = ++me.n, S = await pret(a, o); if (n !== me.n || me.mort || mort) return; me.S = S; if (calme()) pose(); }; me.rejouer = () => { me.t0 = performance.now(); };
    let tr = 0; me.tour = (n) => { if (!me.S || calme()) return; const V = visibles(); if (!V.length) return; const d = performance.now(), t = enTemps((n - me.t0) / 1000), L = me.lent > 14 && V.length > 1 ? [V[tr++ % V.length]] : V; L.forEach((v) => { mesure(v.b, v.cv, me.q); peindre(v.cv.getContext("2d"), v.cv.width, v.cv.height, me.S, t); }); const ms = performance.now() - d; me.lent = me.lent * 0.88 + ms * 0.12; if (me.lent > 24 && me.q > 0.5 && n - me.der > 700) { me.q *= 0.8; me.der = n; } };
    const ro = new ResizeObserver(() => { if (me.mort || mort) ro.disconnect(); else if (me.S && calme()) pose(); }); vues.forEach((v) => ro.observe(v.b));
    live = me; me.maj().then(() => { me.t0 = performance.now() - (entree ? 0 : TOUR * 1000); }); return me;
  }

  // ---------- 6. valider : à l'étagère et à la une ----------
  function fini(ret = leMouvement, entree = true) {
    const u = el("button", { class: "toile large", "aria-label": "À la une. Rejouer" }), d = el("button", { class: "toile debout", "aria-label": "Sur l'étagère et la page de l'œuvre. Rejouer" });
    const ok = el("button", { class: "fort", "data-testid": "affiche-garder", onclick: async () => { ok.disabled = true; ok.textContent = "Un instant"; try { await rendre(); } catch (_) { erreur("L'affiche n'a pas pu se faire. Essaie une autre image."); } if (!mort) { ok.disabled = false; ok.textContent = "Garder cette affiche"; } } }, "Garder cette affiche");
    no++; ecran("fini", o.titre || "L'affiche", ret, [], el("div", { class: "vues" }, u, d), el("div", { class: "bas" }, el("button", { class: "calme", onclick: sortir, "aria-label": "Télécharger sur mon appareil", "data-testid": "affiche-sortir" }, ico("charger"), "Télécharger"), ok)); etape("fini");
    const v = vivantes([{ b: u }, { b: d }], entree); u.onclick = d.onclick = v.rejouer;
  }
  // ---------- la garder sur son appareil : des images, un fond de téléphone, ou le fichier qu'on pourra modifier ----------
  function sortir() {
    const nom = (a.titre ?? o.titre ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "affiche", bl = async (d) => (await fetch(d)).blob();
    const L = [["image", "Affiche debout", "Image", "debout.jpg", async (S) => bl(await enImage(S, DEBOUT))], ["image", "À la une", "Image en 16/9", "une.jpg", async (S) => bl(await enImage(S, UNE))], ["image", "Fond de téléphone", "Image", "telephone.jpg", async (S) => bl(await enImage(S, PARTAGE.story))], ["film", "Fond de téléphone animé", "Vidéo de 8 secondes, en boucle", "telephone", (S, p, stop) => enFilm(S, { ...PARTAGE.story, debit: 6e6, t0: TOUR, tours: 1 }, p, stop)], ["crayon", "Fichier modifiable", "Pour la rouvrir et tout changer, décor compris", "modifiable.json", async () => enFichier(a, o, await origines(o.images, a.fondImg))]];
    deplier("Télécharger", ...L.map(([ic, n, d, fin, faire]) => el("button", { class: "ligne", "data-testid": "sortie-" + fin.split(".")[0], onclick: async () => {
      const moi = ++sortieEnCours, j = el("i"); if (live) live.gel = true; deplier(n, el("div", { class: "jauge" }, j)); const stop = () => moi !== sortieEnCours || mort;
      try { const S = await pret(a, o), b = await faire(S, (k) => { j.style.transform = `scaleX(${k})`; }, stop); if (!b || stop()) return; const f = `${nom}-${fin}${fin === "telephone" ? (b.type.includes("webm") ? ".webm" : ".mp4") : ""}`; const g = el("button", { class: "fort", "data-testid": "sortie-garder", onclick: async () => { try { const r = await surAppareil(b, f); if (r === false) erreur("Impossible de l'enregistrer sur cet appareil."); else if (r) plier(); } catch (_) { erreur("L'enregistrement n'a pas marché. Réessaie."); } } }, "Enregistrer"); const u = URL.createObjectURL(b); neufs.push(u); const vu = b.type.startsWith("image") ? el("img", { src: u, alt: n }) : b.type.startsWith("video") ? el("video", { src: u, autoplay: true, loop: true, playsinline: true }) : el("p", {}, "Dans la Station : Composer, puis « Ouvrir »."); if (vu.tagName === "VIDEO") vu.muted = true; j.style.transform = "scaleX(1)"; deplier(n, vu, g); } catch (_) { if (!stop()) { plier(); erreur("Ça n'a pas marché sur cet appareil."); } } } }, ico(ic), el("span", {}, el("b", {}, n), el("small", {}, d)))));
  }
  async function rendre() {
    const S = await pret(a, o), poster = await enImage(S, DEBOUT), une = await enImage(S, UNE), fond = await enImage(derriere(S), FOND), fond_v = await enImage(derriere(S), FOND_V); const bons = []; let img = a.img, fi, li, co;
    const i0 = S.i0; for (let i = 0; i < o.images.length; i++) if (await lue(o.images[i])) { if (i === i0) img = bons.length; if (i === a.fondImg) fi = bons.length; if (i === a.logo) li = bons.length; if (i === a.coupe) co = bons.length; bons.push(o.images[i]); }
    const sources = await origines(bons, fi, img), { images, ...reste } = o; // eslint-disable-line no-unused-vars
    await garder({ poster, une, fond, fond_v, reglages: { ...a, ...(bons.length ? { img } : {}), fondImg: fi, logo: li, coupe: co }, sources, oeuvre: reste });
  }

  // ---------- 3, 4, 5 : l'affiche vivante, et dessous une seule chose à régler ----------
  function reglage(nom, titre, ret, suite, mot, contenu) {
    no++; const d = el("div", { class: "toile debout" }), u = el("div", { class: "toile large" }), bloc = el("div", { class: "bloc" }); ecran("regler", titre, ret, [], el("div", { class: "scene" }, d, u), el("div", { class: "outils", "data-page": nom }, bloc), el("div", { class: "bas" }, el("button", { class: "fort", onclick: suite, "data-testid": "affiche-suite" }, mot))); etape(nom);
    const v = vivantes([{ b: d }, { b: u }], false), h = { v, redire: null, pose: (x) => { Object.assign(a, x); return v.maj().then(() => h.redire?.()); }, refaire: async () => { await v.maj(); if (live !== v) return; const y = bloc.parentNode.scrollTop; h.redire = null; bloc.replaceChildren(...(await contenu(h)).filter(Boolean)); bloc.parentNode.scrollTop = y; } }; h.refaire(); return h; }
  const outilsDe = (h) => ({
    curseur: (nom, k, min, max, def) => { const i = el("input", { type: "range", min, max, step: 0.01, "data-k": k }); i.value = a[k] ?? def; i.oninput = () => h.pose({ [k]: +i.value }); return el("label", {}, nom, i); },
    groupe: (nom, cls, L, val, clic) => { const g = el("div", { class: "cases " + cls }); L.forEach((x) => { const b = el("button", { "aria-pressed": String(x.v === val()), "aria-label": x.nom, "data-v": x.v, style: x.style }, x.c ?? x.nom); b.onclick = () => { clic(x.v); [...g.querySelectorAll("button")].forEach((q, i) => q.setAttribute("aria-pressed", String(L[i] && L[i].v === val()))); }; g.append(b); }); return el("div", {}, el("p", {}, nom), g); },
    deux: (nom, L, val, clic, id) => el("div", { class: "deux", role: "group", "aria-label": nom }, ...L.map(([n, k]) => el("button", { "aria-pressed": String(val === k), "data-testid": `${id}-${k}`, onclick: () => val !== k && clic(k) }, n))),
    grand: (mot, id, clic) => el("button", { class: "calme choisir", "data-testid": id, onclick: clic }, ico("image"), mot),
    champ: (nom, k) => { const i = el("input", { type: "text", maxlength: 120, autocomplete: "off", "data-k": k }); i.value = a[k] ?? (k === "signe" ? "" : o[k]) ?? ""; i.oninput = () => h.pose({ [k]: i.value }); return el("label", {}, nom, i); },
  });
  // un réglage qui ne change rien à ce modèle ne se propose pas : on peint deux fois en petit, et on compare
  const petite = (S) => { const c = el("canvas", { width: 60, height: 90 }), x = c.getContext("2d", { willReadFrequently: true }); peindre(x, 60, 90, { ...S, amb: "", grain: 0 }, FIXE); return x.getImageData(0, 0, 60, 90).data; };
  const sert = async (A, B) => { const p = petite(await pret({ ...a, ...A }, o)), q = petite(await pret({ ...a, ...B }, o)); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 40) n++; return n > 12; };

  // ---------- 3. le style : une ambiance toute faite, puis ses couleurs et le cadrage ----------
  function leStyle() { let tuiles = null;
    reglage("style", "Le style", choixModele, () => leTexte(), "Continuer", async (h) => { const S = h.v.S, { curseur, groupe, deux, grand } = outilsDe(h), M = MODELES[a.modele], L = stylesDe(a.modele, S.coul);
      if (!tuiles || tuiles.m !== a.modele + S.i0) { const g = el("div", { class: "styles" }); tuiles = { m: a.modele + S.i0, g }; L.forEach((s, i) => { const c = el("canvas", { width: 132, height: 198, "aria-hidden": "true" }), b = el("button", { "data-testid": "style-" + i, "aria-label": s.nom, onclick: async () => { const { nom, amb, ...x } = s; await h.pose({ ...x, vif: x.vif }); h.refaire(); } }, c, el("span", {}, s.nom)); b.s = s; g.append(b); (async () => { const { nom, amb, ...x } = s, Q = await pret({ ...a, ...x }, o); if (!mort) peindre(c.getContext("2d"), 132, 198, { ...Q, mv: "", tv: "" }, FIXE); })(); }); } // eslint-disable-line no-unused-vars
      [...tuiles.g.children].forEach((b) => b.setAttribute("aria-pressed", String(b.s.fond === a.fond && b.s.police === a.police && (b.s.vif ?? undefined) === (a.vif ?? undefined))));
      const [f, vf] = [await sert({ fond: "#d5180f", vif: "#888888" }, { fond: "#f3cfd4", vif: "#888888" }), await sert({ vif: "#1f5fd0" }, { vif: "#f3b02a" })], T = [...new Set([...S.coul, ...FONDS])];
      const ligne = (nom, k, val) => { const b = groupe(nom, "teintes", T.map((c) => ({ v: c, nom: c, c: "", style: `background:${c};--m:${lum(c) > 150 ? "#111" : "#fff"}` })), val, (x) => h.pose({ [k]: x })); b.dataset.testid = "couleur-" + k; const i = el("input", { type: "color", "aria-label": nom + ", une autre couleur" }); i.value = val() || "#888888"; i.oninput = () => h.pose({ [k]: i.value }); b.lastChild.append(el("label", {}, ico("plus"), i)); return b; };
      const img = S.fig || S.photo, autres = o.images.map((s, i) => [s, i]).filter(([, i]) => ![a.fondImg, a.logo, a.coupe].includes(i));
      return [L.length > 1 && el("div", {}, el("h3", {}, "Une ambiance"), tuiles.g),
        img && el("div", { class: "quoi" }, el("h3", {}, "Taille et place de l'image"), autres.length > 1 && el("div", { class: "cases images" }, ...autres.map(([s, i]) => el("button", { "aria-label": "Image " + (i + 1), "aria-pressed": String((a.img ?? S.i0) === i), onclick: async () => { credit = ""; const g = groupeDe(a); await poserImage(i); if (groupeDe(a) !== g) { lImage(); return; } h.refaire(); } }, el("img", { src: s, alt: "" })))), curseur("Taille : plus petite, plus grande", "figT", 0.35, 1.8, S.taille), curseur("Gauche, droite", "figX", -0.5, 0.5, 0), curseur("Haut, bas", "figY", -0.5, 0.5, 0), (a.figT || a.figX || a.figY) && el("button", { class: "calme choisir", "data-testid": "recadrer", onclick: async () => { await h.pose({ figT: undefined, figX: undefined, figY: undefined }); h.refaire(); } }, "Revenir au départ")),
        el("div", { class: "quoi" }, el("h3", {}, "Les couleurs"), f && ligne("Fond", "fond", () => a.fond), vf && ligne("Couleur vive", "vif", () => a.vif || h.v.S?.c.vif), !f && !vf && el("p", { class: "dit" }, "Ce modèle prend les couleurs de ton image."), ((M.tirage && img) || (M.lumiere && S.fig)) && el("div", {}, el("p", {}, "Ton image"), deux("Ton image", [["Telle quelle", 0], [M.tirage ? "Imprimée" : "Éclairée", 1]], a.tirage ? 1 : 0, async (k) => { await h.pose({ tirage: k || undefined }); h.refaire(); }, "tirage")), el("div", {}, el("p", {}, "Le papier"), deux("Le papier", [["Lisse", 0], ["Avec du grain", 1]], a.grain ? 1 : 0, async (k) => { await h.pose({ grain: k || undefined }); h.refaire(); }, "grain"))),
        !S.photo || S.fig || o.images[a.fondImg] ? decor(h, curseur, grand) : null]; }); }
  function decor(h, curseur, grand) { const boite = el("div", { class: "quoi" }), g = el("div", { class: "cases decors" }), mot = el("p", { class: "dit", role: "status" }), cote = el("div"), v = h.v;
    const tracer = () => { const mien = o.images[a.fondImg]; g.replaceChildren(...(mien ? [el("button", { "aria-label": "Mon fond", "aria-pressed": "true" }, el("img", { src: mien, alt: "" }))] : []), ...[["", ["Aucun décor"]], ...Object.entries(DECORS)].map(([k, x]) => el("button", { "aria-label": x[0], "data-v": k, "aria-pressed": String(!mien && k === (a.decor || "")), onclick: () => { if (mien) oter(a.fondImg); h.pose({ decor: k, decorChoisi: 1, fondImg: undefined, ...(parti() ? nommer({ creditF: "" }) : {}) }); tracer(); } }, k ? el("img", { src: decorSrc(k), alt: "", loading: "lazy" }) : ico("ferme"))));
      cote.replaceChildren(...(mien ? [curseur("Décor : gauche, droite", "fondX", 0, 1, 0.5)] : [])); dire(); };
    const dire = () => { const L = [parti() && `Une image de ${parti()} : son nom est ajouté au générique.`, o.images[a.fondImg] && v.S && v.S.photo && !v.S.fig && "Ton image est entière, elle cache le décor. Détoure-la pour le voir derrière."].filter(Boolean); mot.textContent = L.join(" "); mot.hidden = !L.length; };
    h.redire = dire; tracer(); boite.append(el("h3", {}, "Le décor derrière"), grand("Choisir une image", "affiche-fond", async () => { const i = await demanderImage("fond"); if (i >= 0) { await h.pose({ fondImg: i, fondX: 0.5, decor: "", ...(credit || parti() ? nommer({ creditF: credit }) : {}) }); tracer(); } }), mot, cote, g); return boite; }

  // ---------- 4. le texte : le titre ou son logo d'abord, puis le reste ----------
  function leTexte() { let plus = false, fam = (POLICES.find((p) => p.id === a.police) || POLICES[0]).g;
    reglage("texte", "Le texte", leStyle, () => leMouvement(), "Continuer", async (h) => { const { curseur, groupe, deux, grand, champ } = outilsDe(h), mien = o.images[a.logo], P = signeP({ police: "mincho" }).replaceAll('"', "'"), signe = plus && (await sert({ signe: "" }, { signe: "月" }));
      const titre = el("div", { class: "quoi" }, el("h3", {}, "Le titre"), deux("Le titre", [["Écrit", 0], ["Un logo", 1]], mien ? 1 : 0, async (k) => { if (k) { if (await mettreLogo()) h.refaire(); } else { oter(a.logo); h.refaire(); } }, "titre"));
      if (mien) titre.append(el("div", { class: "logo-vu" }, el("img", { src: mien, alt: "Ton logo" }), el("button", { class: "calme", onclick: async () => { if (await mettreLogo()) h.refaire(); }, "data-testid": "affiche-logo-texte" }, "Changer")), deux("Les couleurs du logo", [["Ses couleurs", 0], ["Celle du titre", 1]], h.v.S?.logoTeinte ? 1 : 0, async (k) => { await h.pose({ logoTeinte: k }); h.refaire(); }, "logo-couleur"), curseur("Taille du logo", "logoT", 0.5, 1.6, 1)); else titre.append(champ("Vide : aucun titre", "titre"));
      const lettrages = () => { const b = el("div", { class: "lettrages" }), dire = () => ((a.titre ?? o.titre) || "").trim().slice(0, 16) || null; const tracer = () => b.replaceChildren(el("h3", {}, "Les lettres"), el("div", { class: "fam" }, ...FAMILLES.map(([k, n]) => el("button", { "aria-pressed": String(k === fam), "data-fam": k, onclick: () => { fam = k; tracer(); } }, n))), el("div", { class: "cases lettres" }, ...POLICES.filter((p) => p.g === fam).map((p) => el("button", { "aria-pressed": String(p.id === a.police), "aria-label": p.nom, "data-v": p.id, style: `font-family:${p.f.replaceAll('"', "'")}`, onclick: () => { h.pose({ police: p.id }); tracer(); } }, el("span", {}, p.maj ? (dire() || p.nom).toLocaleUpperCase("fr") : dire() || p.nom))))); tracer(); return b; };
      const num = MODELES[a.modele].fam === "Tome" ? champ("Numéro (tome, épisode)", "tome") : null; if (num) { num.lastChild.maxLength = 5; num.lastChild.placeholder = "01"; }
      const sg = () => { const l = champ("Un signe : un à quatre caractères", "signe"); l.lastChild.maxLength = 4; return [l, groupe("Ou choisis-le", "", [{ v: "", nom: "Aucun signe", c: ico("ferme") }, ...[...new Set([o.signe, ...SIGNES])].filter(Boolean).map((s) => ({ v: s, nom: s, style: `font-family:${P}` }))], () => a.signe ?? "", (x) => { h.pose({ signe: x }); l.lastChild.value = x; })]; };
      return [titre, el("div", { class: "quoi" }, el("h3", {}, "Autour du titre"), champ("Sous-titre", "sous"), champ("Phrase d'accroche", "accroche"), num), !mien && lettrages(), plus ? el("div", { class: "quoi" }, el("h3", {}, "Le reste"), champ("Générique", "credits"), ...(signe ? sg() : [])) : el("button", { class: "calme choisir", "data-testid": "affiche-plus", onclick: () => { plus = true; h.refaire(); } }, "Générique et signe")]; }); }

  // ---------- 5. le mouvement : bouger ou non, et comment ----------
  function leMouvement() {
    reglage("mouvement", "Le mouvement", leTexte, () => fini(), "Voir l'affiche finie", async (h) => { const S = h.v.S, { curseur, groupe, deux } = outilsDe(h); petite({ ...S, fixe: 0 }); const cases = (L) => L.map(([v, nom]) => ({ v, nom }));
      const vuSigne = SIGNE.vu, vuTitre = SIGNE.titre && (S.titre || S.logo);
      const b = deux("L'affiche", [["Elle bouge", 0], ["Elle ne bouge pas", 1]], a.fixe ? 1 : 0, async (k) => { await h.pose({ fixe: k || undefined }); h.refaire(); }, "fixe");
      if (a.fixe) return [b, el("p", { class: "dit" }, "L'affiche reste une image. Tu peux la faire bouger quand tu veux.")];
      return [b, S.photo || S.fig ? groupe("Ton image", "mots", cases(MOUVEMENTS), () => a.mv || "", (x) => h.pose({ mv: x })) : null, vuTitre && groupe("Le titre", "mots", cases(SIGNES_VIVANTS), () => a.tv || "", (x) => h.pose({ tv: x })), groupe("Dans l'air", "mots", cases(AMBIANCES), () => a.amb || "", (x) => h.pose({ amb: x })), vuSigne ? groupe("Le signe", "mots", cases(SIGNES_VIVANTS), () => a.kv || "", (x) => h.pose({ kv: x })) : null, curseur("Force du mouvement", "vie", 0.2, 2, 1), el("button", { class: "calme choisir", onclick: () => h.v.rejouer() }, ico("rejouer"), "Revoir l'entrée")]; }); }

  (async () => { // une image illisible (un autre site qui refuse) ne reste pas dans la liste
    ecran("attente", "L'affiche", fermer, []); const bons = []; for (const s of o.images) if (await lue(s)) bons.push(s); if (mort) return; if (o.images.length && !bons.length) erreur("Cette image vient d'un site qui ne la prête pas : ajoute-la depuis ton appareil."); o.images = bons;
    if (depart?.modele && MODELES[depart.modele]) fini(fermer); else leDepart();
  })().catch(() => { if (!mort) { erreur("L'atelier de l'affiche ne s'est pas ouvert."); fermer(); } });

  return { retour: () => { if (!feuille.hidden) { plier(); return false; } if (retour === fermer) return true; retour(); return false; }, detruire: () => { mort = true; quitter?.(); if (live) live.mort = true; window.removeEventListener("pointermove", bouge); setTimeout(() => neufs.forEach((u) => URL.revokeObjectURL(u)), 6e4); racine.replaceChildren(); }, get ecran() { return ecr; }, get reglages() { return a; } };
}
