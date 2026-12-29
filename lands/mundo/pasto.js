// PASTO: matas en parcelas de 4 m alrededor de la cámara, con viento, y las huellas de los que pasan.
MOTOR.pieza('pasto', ['graficos', 'hora', 'nubes', 'jugadores', 'camara']);

const GR = { TILE: 8, N: MOBILE ? 4400 : 9000, q: MOBILE ? 0.6 : 1 },
  GQ = GR.q;
const GRASS_VS = () => `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aV;
layout(location=1) in vec4 aI;
layout(location=2) in float aK;
uniform mat4 uVP; uniform float uN; uniform vec3 uRo; uniform vec2 uO; uniform float uT, uTile, uWide, uWet, uTrS; uniform vec3 uPl; uniform vec2 uWind; uniform vec4 uShk; uniform sampler2D uTr; uniform vec4 uPr[8]; uniform vec4 uBk[8]; uniform vec4 uPa[24]; uniform vec4 uCq; uniform vec3 uRc; uniform vec2 uPv; uniform float uLodQ, uFar, uHeli; uniform sampler2D uHT; uniform float uTer; uniform float uLod, uPx; uniform vec3 uEyeL, uEyeP; uniform vec4 uDr;
uniform vec3 uSunK; out float vS; out float vH; out vec3 vW; out vec3 vC; out vec3 vN; out float vF; out vec3 vB;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
uniform sampler2D uNz; float vn(vec2 p){ return textureLod(uNz, p / 64., 0.).r; }
float thA(ivec2 c){ return texelFetch(uHT, c & 511, 0).r; }
float slT(vec2 q){ ivec2 c = ivec2(floor(q)); float a = thA(c), b = thA(c + ivec2(1, 0)), e = thA(c + ivec2(0, 1)), d = thA(c + ivec2(1, 1)); return max(max(abs(b - a), abs(e - a)), max(abs(d - b), abs(d - e))); }
float ghT(vec2 q){ ivec2 c = ivec2(floor(q)); vec2 f = q - vec2(c); float a = thA(c), b = thA(c + ivec2(1, 0)), e = thA(c + ivec2(0, 1)); if (f.x + f.y <= 1.) return a + f.x * (b - a) + f.y * (e - a); float d = thA(c + ivec2(1, 1)); return d + (1. - f.x) * (e - d) + (1. - f.y) * (b - d); }
float pathM(vec2 p) { float m = 0.; for (int i = 0; i < 12; i++) { vec4 a = uPa[i * 2], b = uPa[i * 2 + 1]; if (b.x <= 0.) break; vec2 d = a.zw - a.xy, q = p - a.xy; float t = clamp(dot(q, d) / max(dot(d, d), 1e-4), 0., 1.); m = max(m, (1. - smoothstep(b.x * .35, b.x, length(q - d * t))) * b.y); } return m; }
void main(){
  float sd = aI.w, idf = (aK * 65535. + .5) / uN; vec2 lp = aI.xy - .5; if (uRo.z > .5) lp = lp.yx; vec2 bp = uO + (lp * uRo.xy + .5) * uTile;

  { float q = idf, k = pow(clamp(10. / max(length(bp - uEyeL.xz), .001), .07, 1.), 1.8) * uLodQ; vec4 v = uVP * vec4(bp.x, .3, bp.y, 1.);
    if (q >= k || abs(bp.x) < 7.2 || v.w < -1.5 || abs(v.x) > v.w + 1.6 || abs(v.y) > v.w + 1.6) { gl_Position = vec4(2., 2., 2., 1.); return; } }
  vec2 bq = mod(bp, 4096.); const float gy = 0.;
  float pat = vn(bq * .046875) * .65 + vn(bq * .171875 + 9.) * .35, dry = smoothstep(.42, .74, pat);
  float h = (.38 + sd * .32) * mix(1.15, .8, dry) * (.85 + vn(bq * .90625) * .3);
  // donde termina se va perdiendo de a manchones, cada mata a su distancia: cortado parejo se veía un círculo alrededor de uno
  float fe = smoothstep(1., .72, length(bp - uRc.xy) / uRc.z + (h1(aI.xy * 91.) - .5) * .34 + (vn(bq * .09 + 5.) - .5) * .5 + .12); h *= sqrt(fe); if (fe < .004) h = 0.; { float eg = smoothstep(7.1, 9.4, abs(bp.x) + (vn(bq * .75) - .5) * 1.1); h *= .18 + .82 * eg; if (eg < .12 && sd > .35) h = 0.; }
  if (bp.x > uCq.x && bp.x < uCq.z && bp.y > uCq.y && bp.y < uCq.w) h = 0.;


  float dE = length(bp - uEyeL.xz), lodB = uHeli > .5 ? uFar : pow(clamp(10. / max(dE, .001), .07, 1.), 1.8) * uLodQ;
  float fl = smoothstep(lodB, lodB * .8, idf); h *= fl; vF = fe * fl;
  // la que no llega a verse no sigue: en los médanos y en el borde son muchas
  if (h < .001) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float w = (.035 + sd * .02) * min(3.4, pow(lodB, -.5));
  w = max(w, length(vec3(bp.x, 0., bp.y) - uEyeP) * uPx * .75);
  float a = aI.z * 3.14159265, ca = cos(a), sa = sin(a);
  vec2 side = vec2(ca, sa); float t = aV.y;
  vec3 p = vec3(bp.x + side.x * aV.x * w * (1. - t * .85), t * h + gy, bp.y + side.y * aV.x * w * (1. - t * .85));

  float g = sin(uT * 1.3 + dot(bq, uWind) * .22) * .5 + .5, gust = g * g * (.6 + vn(bq * .046875 + uT * .15) * .8);
  float bend = (gust * .55 + sin(uT * 3.1 + sd * 40.) * .06 + .12) * t * t;
  p.xz += normalize(uWind) * bend * h;
  p.y -= bend * bend * h * .35;

  // lo que solo pasa cerca (huellas, lo que uno empuja) no se calcula para las matas de lejos: son casi todas
  if (dE < 26.) {
  float tr = textureLod(uTr, bp * uTrS, 0.).r * step(length(bp - uPl.xz), 22.);
  p.xz += vec2(cos(sd * 6.283), sin(sd * 6.283)) * tr * .55 * h * t; p.y -= tr * .6 * h * t * t; }

  p.y *= 1. - uWet * .18; p.xz += vec2(.15, .07) * uWet * h * t * t;

  if (dE < 14.) {

  vec2 d = bp - uPl.xz; float dl = length(d), near = step(abs(uPl.y - gy), 1.2);
  float pr = clamp(1. - dl / 1.15, 0., 1.); pr = pr * pr * (3. - 2. * pr) * near;
  p.xz += (dl > .001 ? d / dl : vec2(0.)) * pr * .75 * h * t; p.y -= pr * .55 * h * t * t;

  float sp = length(uPv); if (sp > .2) { vec2 vd = uPv / sp, rel = d; float ahead = dot(rel, vd), side = abs(rel.x * vd.y - rel.y * vd.x);
    float zone = clamp(1. - side / 1.4, 0., 1.) * smoothstep(-3.5, -.2, ahead) * smoothstep(1.8, .3, ahead) * near * min(1., sp / 6.);
    vec2 sideDir = normalize(rel - vd * ahead + vec2(1e-4));
    p.xz += (vd * (ahead < 0. ? .45 : .1) + sideDir * (ahead > 0. ? .5 : .2)) * zone * h * t; p.y -= zone * .3 * h * t * t; }

  p.xz += vec2(sin(uT * 9. + sd * 30.), cos(uT * 8. + sd * 21.)) * .05 * h * t * clamp(1. - dl / 1.6, 0., 1.) * step(.2, uPl.y - gy) * step(uPl.y - gy, 1.6); }
  vH = t; vW = p; vB = vec3(bp.x, .05 + gy, bp.y);
  vS = .72;
  if (dE < 30.) { float dy = max(h * .95 - vH * h, 0.), len = min(length(vec3(uSunK.x, 1., uSunK.z)), 4.); vec2 sp2 = mod(vB.xz + uSunK.xz * dy, 4096.);
    float den = .35 + 1.9 * smoothstep(.35, .75, vn(sp2 * 2.75) * .6 + vn(sp2 * 6.5 + 31.) * .4), pt = smoothstep(.40, .66, vn(mod(vB.xz + uSunK.xz * .22, 4096.) * 1.25) * .65 + vn(mod(vB.xz + uSunK.xz * .22, 4096.) * 3.5 + 13.) * .35);
    vS = exp(-dy * len * den * 1.45) * mix(1., .62, pt * (1. - .55 * vH)); vS = mix(.72, vS, smoothstep(30., 8., dE)); }
  vec3 green = mix(vec3(.25, .38, .13), vec3(.35, .45, .16), vn(bq * .296875));
  vec3 yel = vec3(.56, .50, .26);
  vec3 gg = mix(green, yel, dry * .85); gg = mix(vec3(dot(gg, vec3(.3, .59, .11))), gg, .80) * vec3(1.03, .97, .96); vC = gg * (.9 + sd * .2) * (1. - uWet * .22);
  vN = normalize(vec3(side.y * .08, 1., -side.x * .08));
  gl_Position = h < .001 ? vec4(2., 2., 2., 1.) : uVP * vec4(p, 1.);
}`;
const GRASS_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in float vS; in float vH; in vec3 vW; in vec3 vC; in vec3 vN; in float vF; in vec3 vB;

uniform vec3 uSun, uSunC, uAmb, uEye, uFogC, uPlF; uniform float uLv, uShR; uniform vec4 uFog;
uniform vec4 uHL, uHQ, uDs; uniform vec3 uHD, uHS; uniform float uHC; uniform float uT;
out vec4 o;

${GLSL.aire}${GLSL.sombras}${GLSL.nubes}float hlFog(vec3 e, vec3 w) {
  vec3 rd = w - e; float tm = min(length(rd), 16.), v = 0., j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); rd = normalize(rd);
  for (int i = 0; i < 12; i++) { vec3 q = e + rd * tm * (float(i) + j) / 12., L = q - uHL.xyz; float d = length(L), f = dot(L, uHD) / max(d, .001);
    if (f > 0.) { vec3 sd = cross(uHD, L / d); v += exp(-dot(sd, sd) / (f * f * .07)) / (1. + d * d * .12) * smoothstep(.05, .35, d); } }
  return v * tm / 12.;
}
float hlBeam(vec3 L, float d){
  vec3 R = normalize(cross(uHD, vec3(0., 1., 0.))), U = cross(R, uHD);
  float f = dot(L, uHD); if (f <= 0.) return 0.;
  vec2 a = vec2(dot(L, R), dot(L, U)) / f;
  float hot = exp(-(a.x * a.x / uHQ.x + a.y * a.y / uHQ.y)), spill = exp(-(a.x * a.x / uHQ.z + a.y * a.y / uHQ.w));
  float cut = mix(1., smoothstep(.06, .0, a.y), uHC);
  float att = 1. / (1. + d * d * .0016) * smoothstep(80., 35., d);
  return (hot * 1.5 + spill * .55) * cut * att;
}
uniform vec4 uLp[8];
vec3 lampL(vec3 w, vec3 n) { vec3 o = vec3(0.); for (int i = 0; i < 8; i++) { vec4 q = uLp[i]; if (q.w <= 0.) break; vec3 L = q.xyz - w; float dd = dot(L, L); if (dd > 196.) continue; float a = q.w * (1. - dd / 196.); a *= a; a = floor(a * 5. + .5) / 5.; o += vec3(1., .74, .44) * a * (.35 + .65 * max(0., dot(n, L * inversesqrt(dd + 1e-4)))); } return o; }
void main(){
  float sh = 1.;
  sh = chSh(vW);
  float d = dot(normalize(vN), uSun), g = mix(.55, 1., smoothstep(0., .5, d));
  float ao = mix(mix(.92, .66, vF), 1.06, smoothstep(0., .85, vH));
  vec3 c = vC * ao * (uAmb + uSunC * g * sh * vS * 1.12 * mix(.3, 1., cloudSun(vB)));
  c *= 1. - uDs.w * (1. - smoothstep(uDs.z * .35, uDs.z, length(vB.xz - uDs.xy))) * (1. - vH * .4);
  if (uHL.w > .01) for (int i = 0; i < 2; i++) { vec3 L = vW - (uHL.xyz + uHS * (i == 0 ? 1. : -1.)); float dl = length(L); L /= dl;
    float k = hlBeam(L, dl) * (.55 + .45 * vH) * uHL.w * .5;
    c += vC * ao * vec3(1., .9, .72) * k; }
  if (uHL.w > .01 && uHC < .5) c += vec3(1., .9, .7) * hlFog(uEye, vW) * .07 * uHL.w;
  if (uLp[0].w > 0.) c += vC * ao * lampL(vW, vec3(0., 1., 0.)) * (.6 + .4 * vH);
  /*FOCO c;vC*ao;vW*/if (uFog.z > .5) { float f = clamp((length(vW - uEye) - uFog.x) / (uFog.y - uFog.x), 0., 1.); c = mix(c, hz(vW - uEye), f); }
  c = floor(clamp(c, 0., 1.) * uLv + .5) / uLv;
  o = vec4(c, 1.);
}`;
// liviano: la luz se calcula por punta de cada mata, no por píxel, y con la mitad de las consultas. Las matas no reciben la sombra
// de personajes, cosas ni casas (el suelo de abajo sí): solo la de las nubes, con una consulta
const GRASS_VS_LIV = `#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0) in vec2 aV;layout(location=1) in vec4 aI;layout(location=2) in float aK;
uniform mat4 uVP;uniform float uN,uT,uTile,uTrS,uLodQ,uPx;uniform vec3 uRo,uPl,uRc,uEyeL,uSun,uSunC,uAmb,uFogC;uniform vec2 uO,uWind;uniform sampler2D uTr,uNz;out mediump vec3 vC;
uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;
float vn(vec2 p){return textureLod(uNz,p/64.,0.).r;}
void main(){
 float sd=aI.w,idf=(aK*65535.+.5)/uN;vec2 lp=aI.xy-.5;if(uRo.z>.5)lp=lp.yx;vec2 bp=uO+(lp*uRo.xy+.5)*uTile;
 float dE=length(bp-uEyeL.xz),rala=mix(1.,.4,smoothstep(8.,38.,dE)),lodB=pow(clamp(10./max(dE,.001),.07,1.),1.8)*uLodQ*rala,ax=abs(bp.x);vec4 v=uVP*vec4(bp.x,.3,bp.y,1.);
 if(idf>=lodB||ax<7.2||v.w<-1.5||abs(v.x)>v.w+3.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 bq=mod(bp,4096.);float n1=vn(bq*.046875),n2=vn(bq*.90625),dry=smoothstep(.42,.74,n1*.65+vn(bq*.171875+9.)*.35);
 float fe=smoothstep(1.,.6,dE/uRc.z+(sd-.5)*.4+(n1-.5)*.55+.12),fl=smoothstep(lodB,lodB*.8,idf),eg=smoothstep(7.1,9.4,ax+(n2-.5)*1.1);
 float h=(.38+sd*.32)*mix(1.15,.8,dry)*(.85+n2*.3)*sqrt(fe)*(.18+.82*eg)*fl;
 if(h<.001||(eg<.12&&sd>.35)){gl_Position=vec4(2.,2.,2.,1.);return;}
 float w=max((.035+sd*.02)*min(mix(3.2,6.,smoothstep(8.,38.,dE)),pow(lodB*16./(uTile*uTile),-.4)),dE*uPx*.75),a=aI.z*3.14159265,t=aV.y;
 vec2 side=vec2(cos(a),sin(a));vec3 p=vec3(bp.x+side.x*aV.x*w*(1.-t*.85),t*h,bp.y+side.y*aV.x*w*(1.-t*.85));
 float g=sin(uT*1.3+dot(bq,uWind)*.22)*.5+.5,bend=(g*g*(.6+n1*.8)*.55+sin(uT*3.1+sd*40.)*.06+.12)*t*t;
 p.xz+=normalize(uWind)*bend*h;p.y-=bend*bend*h*.35;
 if(dE<24.){float tr=texture(uTr,bp*uTrS).r;p.xz+=vec2(cos(sd*6.283),sin(sd*6.283))*tr*.55*h*t;p.y-=tr*.6*h*t*t;}
 vec2 d=bp-uPl.xz;float dl=length(d);if(dl<1.15&&uPl.y<1.2){float pr=1.-dl/1.15;pr*=pr*(3.-2.*pr);p.xz+=d/max(dl,.001)*pr*.75*h*t;p.y-=pr*.55*h*t*t;}
 float dy=max(h*.95-t*h,0.),len=min(length(vec3(uSunK.x,1.,uSunK.z)),4.),den=.35+1.9*smoothstep(.35,.75,vn(mod(bp+uSunK.xz*dy,4096.)*2.75));
 float vS=mix(.72,exp(-dy*len*den*1.45)*.88,smoothstep(30.,8.,dE));
 vec3 gg=mix(mix(vec3(.25,.38,.13),vec3(.35,.45,.16),n1),vec3(.56,.50,.26),dry*.85);gg=mix(vec3(dot(gg,vec3(.3,.59,.11))),gg,.80)*vec3(1.03,.97,.96)*(.9+sd*.2);
 float ao=mix(mix(.92,.66,fe*fl),1.06,smoothstep(0.,.85,t)),cl=textureLod(uCS,(bp-uSunK.xz*.05-uCM.xy)*uCM.z+.5,0.).r;
 ao=mix(ao,.95,.75*smoothstep(25.,80.,dE));
 vC=gg*ao*(uAmb+uSunC*mix(.55,1.,smoothstep(0.,.5,uSun.y))*vS*1.3*mix(.3,1.,cl));vC=mix(vC,uFogC,clamp((dE-24.)/265.,0.,1.));/*FOCO vC;gg*ao;p*/
 gl_Position=uVP*vec4(p,1.);
}`;
const GRASS_FS_LIV = `#version 300 es
precision mediump float;in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`;
// en Liviano va el simple también en compu: es uno solo, y se prepara recién al elegirlo
const PG_ = [],
  PG = () => (enLiviano() ? (PG_[1] ||= prog(GRASS_VS_LIV, GRASS_FS_LIV, 'pasto liviano')) : (PG_[0] ||= prog(GRASS_VS(), GRASS_FS, 'pasto')));
const CELL = 4,
  GRANDE = 16,
  CN = Math.round(GR.N / 4);
// las tres formas de una mata: siete, cinco o tres puntas
const FORMAS = {};
for (const [k, d] of Object.entries({
  near: [-1, 0, 1, 0, -1, 0.33, 1, 0.33, -1, 0.66, 1, 0.66, 0, 1],
  far: [-1, 0, 1, 0, -0.75, 0.45, 0.75, 0.45, 0, 1],
  punta: [-1, 0, 1, 0, 0, 1],
})) {
  FORMAS[k] = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, FORMAS[k]);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
}
function grupo(U) {
  const g = { n: U.length / 6, v: gl.createBuffer() };
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.v);
  gl.bufferData(gl.ARRAY_BUFFER, U, gl.STATIC_DRAW);
  return g;
}
// cada grupo se prepara para la forma que se le pide, recién cuando se le pide
function formaDe(g, cual) {
  if (g[cual]) return g[cual];
  const v = (g[cual] = gl.createVertexArray());
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, FORMAS[cual]);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.v);
  for (const [i, n, o] of [[1, 4, 0], [2, 1, 8]]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.UNSIGNED_SHORT, true, 12, o);
    gl.vertexAttribDivisor(i, 1);
  }
  return v;
}
function plot(edge) {
  const D = [];
  for (let k = 0; k < CN; k++) {
    const x = Math.random(),
      z = Math.random(),
      a = Math.random(),
      r = Math.random();
    if (edge > 0 && 4 + x * 4 < 7.2) continue;
    if (edge < 0 && 8 - x * 4 < 7.2) continue;
    // el último es qué número de mata es: de eso depende hasta qué distancia se ve
    D.push(x * 65535, z * 65535, a * 65535, r * 65535, D.length / 6, 0);
  }
  const U = new Uint16Array(D);
  return { ...grupo(U), U };
}
// En los médanos la mayoría de las matas de una parcela no crecen, y a la placa le costaba lo mismo descartarlas que dibujarlas.
// Acá se arma una sola vez, por parcela, la lista de las que sí. MUNDO.mata(x, z, sd) (la pone playa.js) dice si ahí puede crecer:
// deja pasar las dudosas, porque la última palabra la tiene el dibujo. MUNDO.matas(x, z, lado): si esa parcela tiene de las que no.
const RALAS = new Map();
let ralasDe = '',
  armadas = 0;
function rala(pl, i, j, C, rx, rz, gira) {
  const k = i + ',' + j + ',' + C;
  let g = RALAS.get(k);
  if (g || armadas >= 4) return g;
  armadas++;
  const U = pl.U,
    D = [];
  for (let q = 0; q < U.length; q += 6) {
    let a = U[q] / 65535 - 0.5,
      b = U[q + 1] / 65535 - 0.5;
    if (gira) [a, b] = [b, a];
    if (MUNDO.mata((i + a * rx + 0.5) * C, (j + b * rz + 0.5) * C, U[q + 3] / 65535)) for (let e = 0; e < 6; e++) D.push(U[q + e]);
  }
  const V = new Uint16Array(D);
  g = V.length ? { ...grupo(V), U: V } : { n: 0 };
  RALAS.set(k, g);
  if (RALAS.size > 2400) {
    const [viejo, h] = RALAS.entries().next().value;
    borrarRala(h);
    RALAS.delete(viejo);
  }
  return g;
}
function borrarRala(h) {
  if (h.v) gl.deleteBuffer(h.v);
  for (const c in FORMAS) if (h[c]) gl.deleteVertexArray(h[c]);
}
// cuántas de la lista tienen un número menor que m
function hasta(U, m) {
  let a = 0,
    b = U.length / 6;
  while (a < b) {
    const c = (a + b) >> 1;
    if (U[c * 6 + 4] < m) a = c + 1;
    else b = c;
  }
  return a;
}
const PLOTS = Array.from({ length: 12 }, () => plot(0)),
  EDR = Array.from({ length: 6 }, () => plot(1)),
  EDL = Array.from({ length: 6 }, () => plot(-1));
// sobre el pasto la cámara no baja tanto, para no quedar metida adentro
MUNDO.camaraMin = x => (Math.abs(x) > 7 && !MUNDO.sinRuta ? 0.85 : 0.3);

MOTOR.pase('pasto', 220, ({ t, eye, R, U, F, VP, ty, a, b }) => {
  // menos matas y más anchas, así alcanza para que llegue lejos
  const liv = enLiviano();
  GR.q = liv ? (MOBILE ? 0.24 : 0.15) : 0.4;
  const { p, u } = PG();
  gl.useProgram(p);
  luz(u);
  const ruta = !MUNDO.sinRuta;
  if (u.uCq) ruta ? gl.uniform4f(u.uCq, -7.2, -1e5, 7.2, 1e5) : gl.uniform4f(u.uCq, 0, 0, 0, 0);
  // hasta dónde llega, en metros
  const Rg = liv ? (MOBILE ? 80 : 120) : MOBILE ? 70 : 100,
    Ts = GR.TILE;
  const set1 = (k, v) => {
    if (u[k]) gl.uniform1f(u[k], v);
  };
  gl.uniformMatrix4fv(u.uVP, false, VP);
  gl.uniform1i(u.uNz, 2);
  gl.uniform1i(u.uTr, 1);
  gl.uniform1i(u.uShD, 0);
  if (u.uHT) gl.uniform1i(u.uHT, 3);
  set1('uT', t % 1000);
  set1('uTile', Ts);
  set1('uLodQ', GR.q);
  set1('uFar', 1);
  set1('uTrS', 1 / (TR.n * TR.c));
  set1('uPx', (2 * ty) / bh);
  set1('uLv', LV);
  gl.uniform3f(u.uPl, P.x, P.y, P.z);
  if (u.uPlF) gl.uniform3f(u.uPlF, P.x, P.y, P.z);
  gl.uniform2f(u.uPv, P.vx, P.vz);
  gl.uniform2f(u.uWind, 0.8, 0.45);
  gl.uniform3fv(u.uRc, [eye[0], eye[2], Rg]);
  gl.uniform3fv(u.uEyeL, eye);
  gl.uniform3fv(u.uEyeP, eye);
  gl.uniform3fv(u.uSun, LD);
  gl.uniform3fv(u.uSunC, SUNC);
  gl.uniform3fv(u.uAmb, AMB);
  gl.uniform3fv(u.uEye, eye);
  gl.uniform3fv(u.uFogC, HOR);
  gl.uniform4f(u.uFog, 24, 289, 1, 0); // la misma bruma que la tierra
  set1('uTile', CELL);
  const TL = [],
    adentro = MUNDO.desdeAdentro?.(eye[0] + WR.x, eye[1], eye[2] + WR.z), // metido en una casa, solo lo que se ve por las aberturas
    costa = window.AGUA?.costa,
    Fx = F[0],
    Fy = F[1],
    Fz = F[2],
    lx = Math.hypot(1 / a, 1),
    ly = Math.hypot(1 / b, 1),
    // a qué distancia está una parcela de ese lado, o -1 si no se ve
    ve = (x0, z0, C) => {
      const nx = Math.max(x0 - eye[0], eye[0] - x0 - C, 0),
        nz = Math.max(z0 - eye[2], eye[2] - z0 - C, 0),
        dn = Math.hypot(nx, nz);
      if (dn > Rg) return -1;
      const rr = C * 0.71 + 1.2 + (MUNDO.alto ? C * 0.3 : 0),
        dx = x0 + C / 2 - eye[0],
        dy = 0.3 + (MUNDO.alto?.(x0 + C / 2, z0 + C / 2) || 0) - eye[1],
        dz = z0 + C / 2 - eye[2],
        vz = dx * Fx + dy * Fy + dz * Fz,
        vx = Math.abs(dx * R[0] + dy * R[1] + dz * R[2]),
        vy = Math.abs(dx * U[0] + dy * U[1] + dz * U[2]);
      if (vz < -rr || (vx - vz / a) / lx > rr || (vy - vz / b) / ly > rr) return -1;
      if (adentro && !adentro.ve(x0 + C / 2 + WR.x, z0 + C / 2 + WR.z, C * 0.71 + 1.2)) return -1;
      // en la arena y en el mar no crece nada: esas parcelas ni se mandan. Mirando al mar eran casi todas (-26 es el mismo límite que usa playa.js)
      return costa && costa(x0 + C / 2 + WR.x, z0 + C / 2 + WR.z) - C * 0.8 > -26 ? -1 : dn;
    },
    // las de 4 m que entran en ese pedazo
    chicas = (i0, i1, j0, j1) => {
      for (let i = i0; i <= i1; i++) {
        if (ruta && (i === 0 || i === -1)) continue;
        for (let j = j0; j <= j1; j++) {
          const dn = ve(i * CELL, j * CELL, CELL);
          if (dn >= 0) TL.push([dn, i, j, CELL]);
        }
      }
    },
    entre = (e, C) => [Math.floor((eye[e] - Rg) / C), Math.floor((eye[e] + Rg) / C)];
  if (!liv) chicas(...entre(0, CELL), ...entre(2, CELL));
  else {
    // en Liviano, lo lejano va en parcelas de 16 m con las mismas matas: llega tres veces más lejos sin tener que dibujar más parcelas
    const [i0, i1] = entre(0, GRANDE),
      [j0, j1] = entre(2, GRANDE),
      k = GRANDE / CELL;
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const dn = ve(i * GRANDE, j * GRANDE, GRANDE);
        if (dn < 0) continue;
        if (dn < 26 || (ruta && (i === 0 || i === -1))) chicas(i * k, i * k + k - 1, j * k, j * k + k - 1);
        else TL.push([dn, i, j, GRANDE]);
      }
  }
  TL.sort((p, q) => p[0] - q[0]);
  armadas = 0;
  const de = WR.x + ',' + WR.z + ',' + (MUNDO.matasDe?.() ?? '');
  if (de !== ralasDe) {
    ralasDe = de;
    RALAS.forEach(borrarRala);
    RALAS.clear();
  }
  let lado = 0;
  for (const [dn, i, j, C] of TL) {
    const jm = ((j % 1024) + 1024) % 1024,
      im = ((i % 1024) + 1024) % 1024,
      hs = (Math.imul(im + 17, 73856093) ^ Math.imul(jm + 31, 19349663)) >>> 7,
      ed = !ruta || C > CELL ? null : i === 1 ? EDR : i === -2 ? EDL : null,
      pl = ed ? ed[hs % 6] : PLOTS[hs % 12],
      // lo mismo que hace el dibujo, para no mandar matas que no se van a ver
      m = clamp((dn - 8) / 30, 0, 1),
      q = GR.q * (C / CELL) ** 2,
      lod = Math.pow(clamp(10 / Math.max(0.001, dn), 0.07, 1), 1.8) * q * (liv ? 1 - 0.6 * m * m * (3 - 2 * m) : 1),
      // más allá de 18 m la mata mide pocos puntos: con la punta alcanza
      cual = dn < (liv ? 4 : 9) ? 'near' : dn > (liv ? 14 : 18) ? 'punta' : 'far';
    if (C !== lado) {
      lado = C;
      set1('uTile', C);
      set1('uLodQ', q);
    }
    gl.uniform2f(u.uO, i * C, j * C);
    gl.uniform1f(u.uN, pl.n);
    const rx = ed || hs & 64 ? 1 : -1,
      rz = hs & 128 ? 1 : -1,
      gira = !ed && hs & 256 ? 1 : 0,
      m1 = Math.min(pl.n, Math.ceil(pl.n * lod) + 1),
      ra = MUNDO.matas?.(i * C, j * C, C) ? rala(pl, i, j, C, rx, rz, gira) : null,
      cu = ra ? (ra.n ? hasta(ra.U, m1) : 0) : m1;
    if (!cu) continue;
    gl.uniform3f(u.uRo, rx, rz, gira);
    gl.bindVertexArray(formaDe(ra || pl, cual));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, { near: 7, far: 5, punta: 3 }[cual], cu);
  }
});

// ---------- huellas: pasto aplastado por todos los que estén. Mapa de 64 m en la unidad 1 ----------
const TR = { n: 128, c: 0.5, a: new Uint8Array(128 * 128) };
let trAcc = 0;
tex(1, gl.R8, TR.n, TR.n, gl.RED, gl.UNSIGNED_BYTE, TR.a, gl.LINEAR);
function huellas(dt) {
  trAcc += dt;
  if (trAcc < 1 / 30) return;
  const dec = Math.max(1, Math.round((trAcc * 255) / 7)),
    A = TR.a,
    n = TR.n;
  trAcc = 0;
  let vivo = 0;
  if (TR.v) for (let i = 0; i < A.length; i++) if (A[i]) vivo |= A[i] = A[i] > dec ? A[i] - dec : 0;
  let pisa = false;
  for (const { P: q } of TODOS())
    if (q.y < 0.5 && (Math.abs(q.x) > 6 || MUNDO.sinRuta)) {
      pisa = true;
      const rc = 0.7 / TR.c,
        cx = q.x / TR.c,
        cz = q.z / TR.c,
        add = 120 + Math.hypot(q.vx, q.vz) * 12;
      for (let dz = -2; dz <= 2; dz++)
        for (let dx = -2; dx <= 2; dx++) {
          const gx = Math.floor(cx) + dx,
            gz = Math.floor(cz) + dz,
            d = Math.hypot(gx + 0.5 - cx, gz + 0.5 - cz) / rc;
          if (d > 1) continue;
          const k = (((gz % n) + n) % n) * n + (((gx % n) + n) % n);
          A[k] = Math.min(255, Math.max(A[k], add * (1 - d * d)));
        }
    }
  if (!vivo && !pisa && !TR.v) return;
  TR.v = vivo || pisa;
  gl.activeTexture(gl.TEXTURE1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RED, gl.UNSIGNED_BYTE, A);
}
MOTOR.cuando('paso', huellas, 40);
// aplasta el pasto en un círculo: x, z relativos al jugador 1 (como P.x), radio en metros, fuerza de 0 a 1. Se levanta solo en unos segundos
MOTOR.aplastar = (x, z, radio, fuerza) => {
  const n = TR.n,
    r = radio / TR.c,
    cx = x / TR.c,
    cz = z / TR.c,
    l = Math.min(30, Math.ceil(r));
  for (let dz = -l; dz <= l; dz++)
    for (let dx = -l; dx <= l; dx++) {
      const gx = Math.floor(cx) + dx,
        gz = Math.floor(cz) + dz,
        d = Math.hypot(gx + 0.5 - cx, gz + 0.5 - cz) / r;
      if (d > 1) continue;
      const k = (((gz % n) + n) % n) * n + (((gx % n) + n) % n);
      TR.a[k] = Math.max(TR.a[k], Math.min(255, 255 * fuerza * (1 - d * d)));
    }
  TR.v = true;
};
