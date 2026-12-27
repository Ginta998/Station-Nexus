import { useEffect, useRef } from "react";

// 23 déc. : le moteur des fonds vivants. Une seule image, un seul rectangle dessiné par la carte graphique : elle glisse,
// ondule et scintille dans le dessin lui-même (rien n'est recalculé par la page). L'image fixe reste dessous : si le téléphone
// n'a pas WebGL, ou s'il réduit les animations, le fond est simplement l'image d'avant.
const VS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;
varying vec2 v;uniform sampler2D T;uniform vec2 V;uniform vec4 C,K;uniform float t,force,sat,lum,teinte;uniform vec2 souris;
uniform vec3 A0,A1;uniform vec2 M0,M1;uniform vec4 F0,F1;uniform vec2 R;
uniform float coule,nuage,derive,flammes,ombres,etoiles,filantes,anneau,souffle;uniform vec3 E;uniform vec4 G;uniform float GI;uniform vec4 L;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float bruit(vec2 p){return n(p)*.62+n(p*2.1+7.)*.38;}
vec3 px(vec2 p){return texture2D(T,vec2((p.x-K.x)/K.z,1.-(p.y-K.y)/K.w)).rgb;}
vec2 danse(vec2 p,vec3 A,float d,float s){if(A.z<=0.||d<=0.)return p;float r=length(p-A.xy);
  float k=1.-smoothstep(A.z*(1.12+anneau*.75),A.z*(1.12+anneau*.75)+260.,r);vec2 q=vec2(sin(t*.17+s)*.7,cos(t*.23+s))*d*force+souris*d*1.6;
  float a=(1.-smoothstep(A.z,A.z+260.,r))*sin(t*.13+s)*.022*force*anneau;vec2 c=p-A.xy;c=mat2(cos(a),-sin(a),sin(a),cos(a))*c;return A.xy+c-q*k;}
vec3 flux(vec2 p,vec2 w,float T0){float a=fract(t/T0),b=fract(t/T0+.5);return mix(px(p-w*(a-.5)),px(p-w*(b-.5)),abs(a*2.-1.));}
float filante(vec2 p,float s,float T0){float k=floor(t/T0+s),u=fract(t/T0+s)*T0;if(h(vec2(k,s+3.))>.62*filantes+.02||u>1.5)return 0.;
  vec2 o=C.xy+vec2((h(vec2(k,s+1.))-.5)*C.z*.9,-C.w*(.12+.34*h(vec2(k,s+2.))));float g=h(vec2(k,s+5.))>.5?1.:-1.;vec2 d=normalize(vec2(g,.28+.4*h(vec2(k,s+4.))));
  vec2 q=p-(o+d*u*430.);float l=dot(q,d),e=abs(dot(q,vec2(-d.y,d.x)));float f=smoothstep(-190.,0.,l)*step(l,2.);return f*f*exp(-e*e/1.6)*sin(clamp(u/1.5,0.,1.)*3.1416)+exp(-dot(q,q)/9.)*sin(clamp(u/1.5,0.,1.)*3.1416);}
void main(){
  vec2 p=C.xy+(vec2(v.x,1.-v.y)-.5)*C.zw;vec2 p0=p;
  p=danse(p,A0,M0.y,0.);p=danse(p,A1,M1.y,2.);
  float r0=length(p-A0.xy),r1=length(p-A1.xy);
  float i0=A0.z>0.?smoothstep(A0.z-5.,A0.z-26.,r0):0.,i1=A1.z>0.?smoothstep(A1.z-5.,A1.z-26.,r1):0.;
  float hors=1.;if(A0.z>0.)hors*=smoothstep(A0.z+8.,A0.z+110.,r0);if(A1.z>0.)hors*=smoothstep(A1.z+8.,A1.z+110.,r1);
  if(F0.z>0.&&flammes<.5&&E.z<=0.)hors*=smoothstep(F0.z*.12,F0.z*.8,length(p-F0.xy));if(F1.z>0.)hors*=smoothstep(F1.z*.12,F1.z*.8,length(p-F1.xy));
  vec3 c;float dans=max(i0,i1);
  if(i0>0.||i1>0.){vec3 A=i0>i1?A0:A1;float s=i0>i1?M0.x:M1.x;vec2 q=p-A.xy;float big=step(1500.,A.z);
    vec2 w=big>.5?vec2(-q.y,q.x)/length(q):vec2(.97,.24)*sqrt(max(0.,1.-dot(q,q)/(A.z*A.z)));
    w*=s*force*(big>.5?1.6:1.)*(1.+.5*(bruit(p*.006+3.)-.5));
    vec2 b=flammes*vec2(bruit(p*.03+vec2(0.,t*.22)),bruit(p*.03+vec2(t*.19,9.)))*7.*force-flammes*3.5*force;
    c=mix(px(p+b*dans),flux(p+b*dans,w,26.),dans);}
  else c=px(p);
  if(nuage>0.&&dans<1.){vec2 w;if(E.z>0.){vec2 q=(p-E.xy)*vec2(1.,1./E.z);float l=length(q);w=vec2(-q.y,q.x*E.z)/max(l,60.)*smoothstep(20.,200.,l);w+=.35*vec2(bruit(p*.006+t*.02)-.5,bruit(p*.006+9.-t*.02)-.5);}
    else{float e=2.;vec2 s=p*.0046+vec2(t*.006,-t*.004);w=vec2(bruit(s+vec2(0.,e*.05))-bruit(s-vec2(0.,e*.05)),bruit(s-vec2(e*.05,0.))-bruit(s+vec2(e*.05,0.)))*5.;
      vec2 o=vec2(sin(p.y*.011+t*.31)+sin(p.x*.007-t*.23),cos(p.x*.009+t*.27)+sin(p.y*.008+t*.19))*nuage*.16*force*hors;p+=o;}
    c=mix(flux(p,w*nuage*force*hors*coule,22.),c,dans);}
  if(derive>0.&&dans<1.){vec2 o=vec2(sin(t*.11+p.y*.004),.28*sin(t*.09+p.x*.005))*derive*force*hors;c=mix(px(p-o),c,dans);}
  if(flammes>.5){float d=r0-A0.z;float m=smoothstep(-2.,14.,d)*(1.-smoothstep(120.,210.,d));if(m>0.){vec2 o=(vec2(bruit(vec2(p.x*.02,p.y*.02+t*.55)),bruit(vec2(p.x*.02+5.,p.y*.025+t*.6)))-.5)*vec2(16.,20.)*m*force;c=px(p+o);c*=1.+m*force*smoothstep(.02,.16,c.r-c.b)*1.5*(bruit(vec2(p.x*.008,t*.5))-.3);}}
  if(G.z>0.){vec2 q=p-G.xy;float ca=cos(GI),sa=sin(GI);q=mat2(ca,-sa,sa,ca)*q;q.y/=G.w;float l=length(q);if(l<G.z){float a=-t*.026*force;vec2 z=mat2(cos(a),-sin(a),sin(a),cos(a))*q;z.y*=G.w;z=mat2(ca,sa,-sa,ca)*z;c=mix(px(G.xy+z),c,smoothstep(G.z*.86,G.z,l));}}
  if(F0.z>0.){float d=length(p-F0.xy)/F0.z,b=.55*sin(t*1.7*R.x)+.3*sin(t*2.9*R.x+1.)+.45*(n(vec2(t*2.2*R.x,1.))*2.-1.);c*=1.+force*F0.w*max(b,-.06)*exp(-d*d*3.);}
  if(F1.z>0.){float d=length(p-F1.xy)/F1.z,b=.55*sin(t*1.5*R.y+2.)+.3*sin(t*3.3*R.y)+.45*(n(vec2(t*2.*R.y,8.))*2.-1.);c*=1.+force*F1.w*max(b,-.06)*exp(-d*d*3.);}
  float g=max(c.r,max(c.g,c.b));
  if(L.z>0.){vec2 q=p;q+=souffle*(q-L.xy)*sin(t*.5)*.006*force;float d=length(q-L.xy)/L.z;float b=n(vec2(t*2.6,3.))*.6+n(vec2(t*4.2,5.))*.4;b=(b-.42)*1.9+.25*sin(t*.7);
    vec3 x=px(q);float y=max(x.r,max(x.g,x.b)),z=max(x.r-x.b,x.b-x.r);float m=(1.-smoothstep(.55,1.,d))*smoothstep(.16,.5,y)*(.35+.65*smoothstep(.08,.3,z));c=x*(1.+L.w*b*m*force);c+=x*(1.-smoothstep(0.,1.,d))*L.w*.16*b*force;}
  if(ombres>0.){float o=bruit(p*.0032+vec2(t*.035,t*.012))*.6+bruit(p*.0055-vec2(t*.028,-t*.02)+4.)*.4;c*=1.+ombres*force*(o-.5)*2.;}
  if(etoiles>0.){float nuit=(1.-smoothstep(.12,.3,g))*(1.-dans);if(A0.z>0.)nuit*=smoothstep(A0.z-2.,A0.z+26.,r0);if(A1.z>0.)nuit*=smoothstep(A1.z-2.,A1.z+26.,r1);
    if(nuit>0.){vec2 q=p0+souris*4.;float s=0.;for(int k=0;k<2;k++){float z=k==0?46.:83.;vec2 i=floor(q/z+float(k)*17.),f=(fract(q/z+float(k)*17.)-.5)*z;float a=h(i),b=h(i+31.);vec2 o=(vec2(h(i+5.),h(i+9.))-.5)*z*.8;float d=dot(f-o,f-o);
      s+=step(1.-(k==0?.3:.42)*etoiles,a)*exp(-d/(k==0?.55:1.5))*(.25+.75*pow(.5+.5*sin(t*(.5+b*1.6)+b*40.),2.))*(k==0?.5:.95);}
      c+=s*nuit*vec3(.86,.93,1.)*force;}
    if(filantes>0.){float s=filante(p0,.13,13.)+filante(p0,.61,19.);c+=s*nuit*vec3(.9,.96,1.)*.9;}}
  if(teinte!=0.){float a=radians(teinte),x=cos(a),y=sin(a);c=mat3(.213+x*.787-y*.213,.213-x*.213+y*.143,.213-x*.213-y*.787,.715-x*.715-y*.715,.715+x*.285+y*.14,.715-x*.715+y*.715,.072-x*.072+y*.928,.072-x*.072-y*.283,.072+x*.928+y*.072)*c;}
  c=mix(vec3(dot(c,vec3(.213,.715,.072))),c,sat)*lum;
  c+=(h(gl_FragCoord.xy+fract(t))-.5)/255.;
  gl_FragColor=vec4(c,1.);}`;
const doux = (k) => k * k * (3 - 2 * k);

export default function DecorVivant({ src, vie, force = 1, sat = 100, lum = 100, teinte = 0, mouse = false, leger = false, onImpossible, onPerdu }) {
  const ref = useRef(null); const val = useRef({}); val.current = { force, sat, lum, teinte }; const dire = useRef({}); dire.current = { onImpossible, onPerdu };
  useEffect(() => {
    const hote = ref.current; if (!hote || window.matchMedia?.("(prefers-reduced-motion:reduce)").matches) { dire.current.onImpossible?.(); return undefined; }
    // 27 déc. : une toile neuve à chaque fois, ôtée de la page dès qu'elle s'arrête. Une toile dont le téléphone a coupé le dessin
    // est peinte en blanc par le navigateur (avec un petit visage triste) : elle ne doit jamais rester là.
    const c = document.createElement("canvas"); c.className = "scx-vie"; c.dataset.testid = "decor-vivant"; hote.append(c);
    let gl = null; try { gl = c.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: !window.__NX_ESSAI_FOND }); } catch (_) { gl = null; }
    if (!gl) { c.remove(); dire.current.onImpossible?.(); return undefined; }
    const doigt = window.matchMedia("(pointer:coarse)").matches; let raf = 0, mort = false, pret = false, der = 0, t = Math.random() * 240, defile = 0, couvert = false, sx = 0, sy = 0, mx = 0, my = 0, lent = 0, ech = 1, vu = 0;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o) || "shader"); return o; };
    const P = gl.createProgram();
    try { gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("lien"); } catch (e) { if (window.__NX_ESSAI_FOND) window.__NX_ESSAI_FOND = String(e); c.remove(); dire.current.onImpossible?.(); return undefined; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const lieu = {}; const u = (k, ...x) => { const l = lieu[k] || (lieu[k] = gl.getUniformLocation(P, k)); if (l) gl["uniform" + x.length + "f"](l, ...x); };
    const A = vie.astres || [], F = vie.feux || [], z4 = [0, 0, 0, 0];
    u("A0", ...(A[0] || z4).slice(0, 3)); u("A1", ...(A[1] || z4).slice(0, 3)); u("M0", ...(A[0] || [0, 0, 0, 0, 0]).slice(3, 5)); u("M1", ...(A[1] || [0, 0, 0, 0, 0]).slice(3, 5));
    u("F0", ...(F[0] || z4).slice(0, 4)); u("F1", ...(F[1] || z4).slice(0, 4)); u("R", F[0]?.[4] || 1, F[1]?.[4] || 1);
    ["nuage", "derive", "flammes", "ombres", "etoiles", "filantes", "anneau", "souffle"].forEach((k) => u(k, vie[k] || 0));
    u("coule", vie.coule ?? 1.5); u("E", ...(vie.ellipse || [0, 0, 0])); const g = vie.galaxie || [0, 0, 0, 1, 0]; u("G", ...g.slice(0, 4)); u("GI", g[4]); u("L", ...(vie.flamme || z4));
    let W = 0, H = 0;
    const taille = () => { const w = c.clientWidth || window.innerWidth, h = c.clientHeight || window.innerHeight; if (!w || !h) return; const d = Math.min(window.devicePixelRatio || 1, leger ? (doigt ? 1.4 : 1) : doigt ? 2 : 1.5) * ech * Math.min(1, (leger ? 1920 : 2560) / w); W = w; H = h; c.width = Math.round(w * d); c.height = Math.round(h * d); gl.viewport(0, 0, c.width, c.height); u("V", c.width, c.height); };
    const dessine = () => { const R = val.current, r = W / H, ir = 1600 / 900; let vw = r > ir ? 1600 : 900 * r, vh = r > ir ? 1600 / r : 900; const etroit = 1 - Math.min(1, vw / 1600);
      // le cadre : un zoom très lent, et une dérive qui ne sort jamais de l'image
      const z = 1.055 + 0.03 * Math.sin(t * 0.045) * R.force; vw /= z; vh /= z; const fx = 800 + (vie.foyer - 800) * doux(Math.min(1, etroit * 1.6)); const jx = (1600 - vw) / 2, jy = (900 - vh) / 2;
      const cx = 800 + Math.max(-jx, Math.min(jx, fx - 800 + (14 + 34 * etroit) * Math.sin(t * 0.031 + 1) * R.force + sx * 10)); const cy = 450 + Math.max(-jy, Math.min(jy, (r > ir ? jy * 0.9 : 0) + 8 * Math.sin(t * 0.037) * R.force + sy * 6));
      u("C", cx, cy, vw, vh); u("t", t); u("force", R.force); u("sat", R.sat / 100); u("lum", R.lum / 100); u("teinte", R.teinte || 0); u("souris", sx, sy); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const pas = 1000 / (doigt ? 24 : 30);
    const boucle = (n) => { if (mort) return; raf = requestAnimationFrame(boucle); if (n - der < pas - 3) return; const dt = Math.min(70, n - der || 16); der = n;
      if (document.hidden || couvert || (doigt && n < defile)) return; t += dt / 1000; sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05;
      const brut = n - vu; vu = n; dessine();
      // un appareil qui peine : le dessin devient plus petit
      lent = brut > pas * 1.8 && brut < 400 ? lent + 1 : Math.max(0, lent - 0.4); if (lent > 40 && ech > 0.55) { ech *= 0.75; lent = 0; taille(); }
      if (!pret) { pret = true; c.classList.add("la"); } };
    // la carte graphique ne reçoit que la partie de l'image que l'écran peut montrer (au téléphone, moins de la moitié) : même netteté, bien moins de mémoire
    let K = null, X = null, im = null;
    const besoin = () => { const r = (c.clientWidth || window.innerWidth) / (c.clientHeight || window.innerHeight); const vw = Math.min(1600, 900 * r), etroit = 1 - Math.min(1, vw / 1600); if (vw > 1000) return [0, 1600];
      const fx = 800 + (vie.foyer - 800) * doux(Math.min(1, etroit * 1.6)), l = Math.min(1600, vw + 260), x = Math.max(0, Math.min(1600 - l, Math.max(vw / 2, Math.min(1600 - vw / 2, fx)) - l / 2)); return [x, l]; };
    const charger = () => { if (im) return; im = new Image(); im.decoding = "async"; im.crossOrigin = "anonymous";
      im.onload = () => { const I = im; im = null; if (mort || gl.isContextLost()) return; const [x, l] = besoin(); const max = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), doigt ? 2160 : 3840);
        const e = I.naturalWidth / 1600, k = Math.min(1, max / (l * e), max / I.naturalHeight); const t2 = document.createElement("canvas"); t2.width = Math.round(l * e * k); t2.height = Math.round(I.naturalHeight * k);
        const o = t2.getContext("2d"); if (!o) return; o.drawImage(I, x * e, 0, l * e, I.naturalHeight, 0, 0, t2.width, t2.height); I.src = "";
        if (X) gl.deleteTexture(X); X = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, X); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, t2); } catch (_) { return; } t2.width = t2.height = 1;
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a1, b1]) => gl.texParameteri(gl.TEXTURE_2D, a1, b1));
        const debut = !K; K = [x, l]; u("K", x, 0, l, 900); taille(); if (debut) raf = requestAnimationFrame(boucle); };
      im.src = src; };
    charger();
    const surSouris = (e) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
    const surDefile = () => { defile = performance.now() + 160; }; const surPerte = () => { if (mort) return; mort = true; cancelAnimationFrame(raf); c.remove(); dire.current.onPerdu?.(document.hidden); };
    // au téléphone, une appli en plein écran ou la lecture cachent le fond : il se repose ; en « Calme », il ne bouge pas
    const voir = () => { const h = document.documentElement.classList; couvert = !!document.querySelector(".nxo-plein.on") || h.contains("ax-reading") || h.contains("nx-calme"); }; voir(); const guet = setInterval(() => { if (!mort && gl.isContextLost()) surPerte(); else voir(); }, 700);
    const ro = new ResizeObserver(() => { if (mort || !pret) return; const [x, l] = besoin(); if (x < K[0] - 1 || x + l > K[0] + K[1] + 1) charger(); taille(); dessine(); }); ro.observe(c);
    if (mouse && !doigt) window.addEventListener("pointermove", surSouris, { passive: true });
    window.addEventListener("scroll", surDefile, { capture: true, passive: true }); c.addEventListener("webglcontextlost", surPerte);
    if (window.__NX_ESSAI_FOND) window.__nxFond = { va: (s) => { t = s; dessine(); return c.toDataURL("image/jpeg", 0.9); }, mesure: () => { const q = performance.now(); dessine(); gl.finish(); return performance.now() - q; } };
    return () => { mort = true; cancelAnimationFrame(raf); clearInterval(guet); ro.disconnect(); window.removeEventListener("pointermove", surSouris); window.removeEventListener("scroll", surDefile, { capture: true }); c.removeEventListener("webglcontextlost", surPerte); try { gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch (_) { /* rien */ } c.remove(); };
  }, [src, vie, mouse, leger]);
  return <div ref={ref} className="scx-hote" />;
}
