// ==================== Domus Vermium, el planeta de los gusanos ====================
// (1/1/2027, pedido de Demián: traer de Astrágora, otro juego suyo, "solamente el planeta de los gusanos", y pelear "como lo tenemos nosotros".)
// Mide lo mismo que la luna, y su mapa es otro pedazo del mismo plano (28-espacio): caminar, manejar, construir y el mapa andan igual. Lo que cambia
// va acá: el relieve (arenales con dunas, mesetas escalonadas y cañones), la piel, el cielo anaranjado y la luz. Siempre le da el sol del mismo lado.
// Los gusanos, en 63-gusanos. Como en la luna, la altura se calcula dos veces con la misma cuenta: acá, y en la placa (ALTURA_D)
// cuánto de meseta hay: 0 es arenal, 1 es roca. En la roca no hay gusanos
const zonaD = (x, z) => suaveR(0.44, 0.58, ruL(x, z, 1536, 85) * 0.66 + ruL(x, z, 512, 86) * 0.34);
function alturaDomus(x, z) {
  x -= X_DOMUS;
  const a = ruL(x, z, 768, 81),
    b = ruL(x, z, 256, 82),
    c = ruL(x, z, 96, 83),
    fb = a - 0.5 + (b - 0.5) * 0.5 + (c - 0.5) * 0.22,
    zo = zonaD(x, z);
  // las mesetas, cortadas por cañones y en escalones
  let h = zo * (24 + 50 * ruL(x, z, 384, 87)) * (0.1 + 0.9 * suaveR(0.02, 0.15, Math.abs(fb))) * (0.85 + 0.5 * fb);
  const q = (h + (c - 0.5) * 7) / 15,
    i = Math.floor(q);
  h += (15 * (i + suaveR(0.3, 0.8, q - i)) - h) * 0.8 * suaveR(3, 14, h);
  // las dunas, todas para el mismo lado del viento
  const s = (x * 205 + z * 154) * 0.000511326929 + 5 * a + 3 * b,
    d = 0.5 + 0.5 * Math.sin(s + 0.55 * Math.sin(s));
  h += (1 - 0.8 * zo) * (0.3 + 2.9 * ruL(x, z, 384, 88)) * d * d;
  return clamp(h, 0, 98) * suaveR(LUNA_M.POLO, LUNA_M.POLO - 260, Math.abs(z));
}
// ---------- la luz ----------
// hor y top: el motor, dibujando el espacio, cambia los suyos
const SOL_D = { dia: 1, hor: [0, 0, 0], top: [0, 0, 0] };
function luzDomus() {
  const d = (SOL_D.dia = suaveR(-0.14, 0.22, SUN[1])),
    bajo = 1 - suaveR(0.05, 0.5, SUN[1]),
    mez = (a, b) => a.map((v, i) => v + (b[i] - v) * d);
  TOP = mez([0.012, 0.01, 0.016], [0.36, 0.23, 0.19]);
  HOR = mez([0.03, 0.02, 0.022], [0.78, 0.5 - 0.1 * bajo, 0.35 - 0.14 * bajo]);
  Object.assign(SOL_D, { hor: HOR, top: TOP });
  HORB = mez([0.02, 0.014, 0.018], [0.66, 0.42, 0.3]);
  CLC = [0, 0, 0];
  SUNC = mez([0.1, 0.11, 0.16], [1.06, 0.86 - 0.16 * bajo, 0.66 - 0.26 * bajo]);
  AMB = mez([0.085, 0.085, 0.12], [0.42, 0.33, 0.29]);
  NIGHT = 1 - d;
  // la bruma del motor, del color del cielo: si queda en negro, oscurece todo lo que está lejos
  VB = HOR.map(v => v * 0.95);
  VF = HOR.map((v, i) => v * [1.25, 1.1, 0.95][i]);
  VS = HOR.map(v => v * 0.7);
}
// el sol no se mueve en el cielo: se mueve uno. Al caminar o volar, la luz tiene que ir cambiando
{
  let era = 9;
  MOTOR.cuando(
    'cuadro',
    () => {
      if (!MUNDO_P || !enDomus()) return void (era = 9);
      const a = MUNDO.alturaSolEn(...aca());
      if (Math.abs(a - era) < 0.006) return;
      era = a;
      setHour(HOUR);
    },
    4.1,
  );
}
// ---------- la piel, la misma de cerca y de lejos ----------
const ALTURA_D =
    ALTURA_GL.slice(0, ALTURA_GL.indexOf('highp float altura(')) +
    `highp float zonaG(highp vec2 p){return su(.44,.58,ru(p,1536.,85)*.66+ru(p,512.,86)*.34);}
highp float altura(highp vec2 p){highp float a=ru(p,768.,81),b=ru(p,256.,82),c=ru(p,96.,83),fb=a-.5+(b-.5)*.5+(c-.5)*.22,zo=zonaG(p);
 highp float h=zo*(24.+50.*ru(p,384.,87))*(.1+.9*su(.02,.15,abs(fb)))*(.85+.5*fb),q=(h+(c-.5)*7.)/15.,i=floor(q);h+=(15.*(i+su(.3,.8,q-i))-h)*.8*su(3.,14.,h);
 highp float s=(p.x*205.+p.y*154.)*.000511326929+5.*a+3.*b,d=.5+.5*sin(s+.55*sin(s));h+=(1.-.8*zo)*(.3+2.9*ru(p,384.,88))*d*d;
 return clamp(h,0.,98.)*su(${LUNA_M.POLO}.,${LUNA_M.POLO - 260}.,abs(p.y));}`,
  FOTO_D = { w: 2048, h: 1024, U: FOTO_G.U, fila: 0, de: null, t: null },
  // zo: cuánto de roca. al: la altura, para las capas de las paredes
  PIEL_D =
    PIEL_L.slice(0, PIEL_L.indexOf('vec3 pielLuna(')) +
    `vec3 pielDomus(highp vec2 bp,float dist,float px,vec3 ng,float zo,float al,out vec3 n){
 float f0=vnP(bp*.015625+11.,64.,px),f1=vnP(bp*.03125+7.,32.,px),f2=vnP(bp*.171875+3.,6.,px);
 vec3 are=mix(vec3(.67,.42,.29),vec3(.83,.59,.42),f0*.55+f1*.45)*(.93+.14*f2);
 // las paredes, en capas de colores
 float e=al*.30+f1*1.4,s=fract(e),k=fract(floor(e)*.618);vec3 ro=mix(vec3(.47,.235,.17),vec3(.66,.39,.27),k)*(.82+.30*f2)*mix(.72,1.,smoothstep(.02,.16,s));
 float la=smoothstep(.93,.80,ng.y+(f2-.5)*.08);
 vec3 c=mix(mix(are,vec3(.60,.345,.245)*(.86+.28*f2),zo*.6),ro,la);
 vec2 g=vec2(0.);
 // las ondas del viento, y el grano
 if(dist<110.){float w=(1.-smoothstep(45.,110.,dist))*(1.-la)*(1.-zo*.8),f=bp.x*2.3562+bp.y*.98175+3.*vn(bp*.0625);float r=sin(f+.5*sin(f));g+=vec2(.92,.38)*cos(f)*.16*w;c*=1.+.075*r*w;}
 if(dist<50.){float k1=1.-smoothstep(14.,50.,dist),k2=1.-smoothstep(4.,16.,dist);c*=1.+(vn(bp*3.125)-.5)*.14*k1+(vn(bp*17.)-.5)*.18*k2;
  highp vec2 q=bp*1.5;vec4 a=azL(floor(q)+31.);float pi=smoothstep(.10+.10*a.z,.05+.08*a.z,length(fract(q)-.2-.6*a.xy))*step(.90-.12*zo,a.w)*(1.-smoothstep(20.,40.,dist));c=mix(c,vec3(.40,.215,.16),pi*.8);g+=(fract(q)-.2-.6*a.xy)*pi*2.;}
 n=normalize(ng-vec3(g.x,0.,g.y));return c;}
// el aire, que tapa de a poco lo que está lejos
vec3 aireD(vec3 c,vec3 h,float d,float k){return mix(c,h,(1.-exp(-d/2600.))*.6*k);}
`,
  cambiar = (t, l) => {
    for (const [a, b] of l) {
      if (!t.includes(a)) throw new Error('Domus: falta ' + a.slice(0, 60));
      t = t.replaceAll(a, () => b);
    }
    return t;
  },
  FOTO_D_FS = [FOTO_FS[0].replace(ALTURA_GL, () => ALTURA_D), cambiar(FOTO_FS[1].replace(ALTURA_GL, () => ALTURA_D), [['clamp((ru(p,1536.,71)*.55+ru(p,512.,72)*.3+ru(p,256.,73)*.15-.5)*1.5+.5-al(c)*.004,0.,1.)', 'zonaG(p)']])];
let P_FOTO_D = null;
// el mapa, una sola vez por partida y de a franjas, cuando se está llegando
MOTOR.pase('', 104.3, () => {
  if (!MUNDO_P || !BOLA.ojo || FOTO_G.fila < FOTO_G.h * 2) return;
  const F = FOTO_D;
  if (F.de !== MUNDO_P) Object.assign(F, { de: MUNDO_P, fila: 0 });
  if (F.fila >= F.h * 2) return;
  semillaP();
  F.t ||= [0, 1].map(i => {
    const t = gl.createTexture(),
      f = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0 + F.U);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, i ? 11 : 1, gl.RGBA8, F.w, F.h);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, i ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  });
  const i = F.fila >= F.h ? 1 : 0,
    { p, u } = (P_FOTO_D ||= FOTO_D_FS.map((fs, i) => prog(VQ, fs, 'foto de domus ' + i)))[i];
  gl.activeTexture(gl.TEXTURE0 + F.U);
  gl.bindTexture(gl.TEXTURE_2D, i ? F.t[0].t : null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.t[i].f);
  gl.viewport(0, 0, F.w, F.h);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, F.fila % F.h, F.w, 32);
  gl.useProgram(p);
  gl.uniform1ui(u.uSem, BOS.sem);
  if (i) gl.uniform1i(u.uH, F.U);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST);
  F.fila += 32;
  gl.bindTexture(gl.TEXTURE_2D, F.t[1].t);
  if (F.fila >= F.h * 2) gl.generateMipmap(gl.TEXTURE_2D);
  // en ese lugar va siempre la de la luna
  gl.bindTexture(gl.TEXTURE_2D, FOTO_G.t[1].t);
  gl.activeTexture(gl.TEXTURE0);
});
const conFotoD = f => {
    gl.activeTexture(gl.TEXTURE0 + FOTO_D.U);
    gl.bindTexture(gl.TEXTURE_2D, FOTO_D.t[1].t);
    gl.activeTexture(gl.TEXTURE0);
    f();
    gl.activeTexture(gl.TEXTURE0 + FOTO_D.U);
    gl.bindTexture(gl.TEXTURE_2D, FOTO_G.t[1].t);
    gl.activeTexture(gl.TEXTURE0);
  },
  hayFotoD = () => FOTO_D.de === MUNDO_P && FOTO_D.fila >= FOTO_D.h * 2;
// ---------- el suelo ----------
const SUELO_D_FS = liv =>
    cambiar(SUELO_L_FS(liv), [
      [PIEL_L, PIEL_D],
      ['c=pielLuna(bp,dist,px,ng,fo.w,n);', 'c=pielDomus(bp,dist,px,ng,fo.w,vW.y,n);'],
      ['uniform highp vec4 uCv;', 'uniform highp vec4 uCv;uniform vec4 uHz;'],
      ['/*FOCO c;al;vW*/', '/*FOCO c;al;vW*/c=aireD(c,uHz.rgb,dist,uHz.w);'],
    ]),
  P_DOMUS = [];
MOTOR.reemplazar('suelo', antes => v => {
  if (!vistaL(v) || !enD(v.eye[0] + WR.x)) return antes(v);
  if (!RE.hay[1].size || !FOTO_D.t) return;
  const h = altoDeL(v);
  if (h > 680) return;
  const l = liviano() ? 1 : 0,
    { p, u } = (P_DOMUS[l] ||= prog(SUELO_L_VS, SUELO_D_FS(l), 'suelo de domus'));
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNz, 2);
  gl.uniform4f(u.uCv, 1200 * (1 - suaveR(360, 680, h)), (2 * v.ty) / bh, WR.x - X_DOMUS, WR.z);
  gl.uniform4f(u.uHz, ...SOL_D.hor, aireAlto(v.eye[1]));
  conFotoD(() => {
    let ant = [0, 0, 0];
    for (let k = 0; k < 6; k++) {
      const s = 2 << k,
        x = Math.round((v.eye[0] + WR.x) / (s * 2)) * s * 2 - WR.x,
        z = Math.round((v.eye[2] + WR.z) / (s * 2)) * s * 2 - WR.z,
        m = MALLA_R[k ? 1 : 0];
      gl.uniform4f(u.uGr, x, z, s, k < 5 ? 1 : 0);
      gl.uniform4f(u.uGa, ...ant, 0);
      gl.bindVertexArray(m.v);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
      ant = [x, z, s * 24];
    }
    gl.bindVertexArray(null);
  });
});
// ---------- la bola, vista desde donde sea, y su cielo ----------
// Un solo pase para las dos cosas: cada punto de la pantalla mira si le pega a la bola; si no, pinta el aire
window.DOMUS = { zona: zonaD, alto: alturaDomus };
const aireAlto = y => 1 - suaveR(140, 1000, y), // cuánto cielo tiene uno encima
  BOLA_D = prog(
    `#version 300 es
precision highp float;/*SIN_CURVA*/layout(location=0) in vec3 aP;uniform vec2 uT;out vec2 vQ;void main(){vQ=aP.xy*uT;gl_Position=vec4(aP.xy,.9999999,1.);}`,
    `#version 300 es
precision highp float;precision highp int;in vec2 vQ;out vec4 o;uniform mat3 uOj,uEj;uniform highp vec3 uC,uSo;uniform vec4 uTa[3],uQ;uniform vec3 uHo,uTo;uniform highp sampler2D uLh;
${GLSL.ruido}${LADO_L}${PIEL_D}
// uQ: cuánto cielo hay encima, cuánto se ve, lo que mide un punto, y el tamaño del sol
void main(){highp vec3 d=normalize(uOj*vec3(vQ,1.));highp float b=dot(uC,d),r2=max(dot(uC,uC)-b*b,0.),q=1.-r2,t=-1.;float k=uQ.x;
 if(q>0.){highp float a=b-sqrt(q);if(a>0.)t=a;else if(dot(uC,uC)>1.)t=-1.;}
 highp float lim=t>0.?t:b;if(lim<=0.&&k<=0.)discard;
 for(int i=0;i<3;i++){highp vec3 c=uTa[i].xyz;float e=dot(c,d),f=dot(c,c)-e*e;if(e>0.&&f<uTa[i].w*uTa[i].w&&(t>0.||k<=0.)&&e<lim)discard;}
 vec3 s=uSo;
 if(t>0.){highp vec3 P=normalize(d*t-uC),p=vec3(dot(P,uEj[0]),dot(P,uEj[1]),dot(P,uEj[2]));
  highp vec2 w=vec2(atan(p.z,p.x),asin(clamp(p.y,-1.,1.)))*${LUNA_M.RP.toFixed(4)};
  vec3 X=normalize(-p.z*uEj[0]+p.x*uEj[2]+1e-6),Z=normalize(uEj[1]-P*p.y+1e-6);
  float px=t*uQ.z*${LUNA_M.RP.toFixed(1)}*1.3,di=t*${LUNA_M.RP.toFixed(1)};vec4 f=fotoL(w,px);vec3 ng=inclina(f,px),n,c=pielDomus(mod(w,4096.),di,px,ng,f.w,f.z*100.,n);
  vec3 N=P*n.y+X*n.x+Z*n.z,G=P*ng.y+X*ng.x+Z*ng.z;float a=dot(P,s),dia=smoothstep(-.14,.22,a),l=pow(max(dot(N,s),0.),.75)*smoothstep(-.02,.10,dot(G,s));
  c*=mix(vec3(.085,.085,.12),vec3(.42,.33,.29),dia)*.35+mix(vec3(.10,.11,.16),vec3(1.06,.86,.66),dia)*1.05*l;
  // de afuera, el aire se nota en el borde; de adentro, con la distancia
  float bo=pow(1.-max(dot(P,-d),0.),3.);c=mix(c,vec3(.86,.55,.38)*(.04+.96*dia),bo*.75*(1.-k));c=aireD(c,uHo,di,k);
  o=vec4(c,1.)*uQ.y;return;}
 // el cielo
 vec3 c=vec3(0.);float a=0.;
 if(k>0.){float y=max(d.y,0.),di=dot(d,s),dia=smoothstep(-.14,.22,s.y);c=mix(uHo,uTo,1.-exp(-y*3.4))+vec3(.55,.30,.14)*(pow(max(di,0.),9.)*.45+pow(max(di,0.),90.)*.5)*dia;
  a=k*mix(.30*exp(-y*5.),.985,dia);float su=smoothstep(uQ.w*1.06,uQ.w*.94,acos(min(di,1.)));c=mix(c,vec3(1.7,1.45,1.1),su*(.35+.65*dia));a=max(a,su);}
 // y el resplandor que tiene alrededor, de afuera
 if(b>0.){vec3 P=normalize(d*b-uC);float e=sqrt(r2),h=exp(-max(e-1.,0.)*26.)*smoothstep(-.25,.35,dot(P,s))*(1.-.7*k)*.7;c=mix(c,vec3(.95,.55,.34),h/(h+a*(1.-h)+1e-4));a=h+a*(1.-h);}
 o=vec4(c*a,a)*uQ.y;}`,
    'bola de domus',
  );
MOTOR.pase('domus', 303.3, v => {
  if (!MUNDO_P || !BOLA.ojo) return;
  const aca_ = !!BOLA.luna && enD(v.eye[0] + WR.x),
    L = !!BOLA.luna,
    F = L ? BOLA.luna.G : marcoEn(...BOLA.ojo),
    p = L ? BOLA.luna.p : lugarEnPlaneta(F, BOLA.H),
    ver = L ? 1 : Math.max(sube_(...BOLA.vacio, BOLA.H), NIGHT * NIGHT * 0.9);
  if (ver <= 0.02 || !hayFotoD()) return;
  const R = LUNA_M.R,
    en = c => deAca(F, c.map((q, i) => (q - p[i]) / R)),
    c = en(lugarDe_('domus')),
    l = Math.hypot(...c),
    t = [v.ty * v.asp, v.ty];
  if (!aca_) {
    // afuera de la pantalla no se dibuja
    const z = dot(c, v.F),
      m = (1.25 / l) * 1.3;
    if (z < 0 || Math.abs(dot(c, v.R)) > z * (t[0] + m * 2) || Math.abs(dot(c, v.U)) > z * (t[1] + m * 2)) return;
  }
  const sol = en(lugarDe_('sol')),
    { p: pr, u } = BOLA_D;
  gl.useProgram(pr);
  gl.uniform2f(u.uT, ...t);
  gl.uniformMatrix3fv(u.uOj, false, [...v.R, ...v.U, ...v.F]);
  gl.uniformMatrix3fv(u.uEj, false, ejesLuna().flatMap(e => deAca(F, e)));
  gl.uniform3fv(u.uC, c);
  gl.uniform3fv(u.uSo, norm(sol.map((q, i) => q - c[i])));
  gl.uniform4fv(u['uTa[0]'] ?? u.uTa, [...en([0, 0, 0]), PL.R / R, ...en(lugarDe_('luna')), 1, ...sol, ASTROS.sol.R / R]);
  // desde la Tierra es un puntito: de noche, que igual se encuentre
  gl.uniform4f(u.uQ, aca_ ? aireAlto(BOLA.luna ? v.eye[1] : 9e9) : 0, ver, (2 * v.ty) / bh, Math.asin(ASTROS.sol.R / Math.hypot(...lugarDe_('sol').map((q, i) => q - p[i]))));
  gl.uniform3fv(u.uHo, SOL_D.hor);
  gl.uniform3fv(u.uTo, SOL_D.top);
  gl.uniform1i(u.uLh, FOTO_D.U);
  gl.uniform1i(u.uNz, 2);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.depthMask(false);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.colorMask(true, true, true, false);
  conFotoD(() => {
    gl.bindVertexArray(VAO_PANTALLA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  });
  gl.colorMask(true, true, true, true);
  gl.disable(gl.BLEND);
  gl.depthMask(true);
});
