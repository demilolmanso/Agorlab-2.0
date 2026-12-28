// ==================== la luna, para bajar, manejar, caminar y construir ====================
// (27/12/2026, pedido de Demián.) El lugar y la geometría están en 28-espacio.js. Acá, el terreno, cómo se ve, el cielo y la gravedad.
// No hay oxígeno ni casco: él dijo que ese concepto no exista.
// ---------- el terreno: llanos, lomas y cráteres ----------
// un azar que da la vuelta con la luna. lado: divide justo a 12288
function ruL(x, z, lado, n) {
  const w = LUNA_M.VUELTA / lado,
    u = x / lado,
    v = z / lado,
    i = Math.floor(u),
    k = Math.floor(v),
    s = t => t * t * (3 - 2 * t),
    a = s(u - i),
    b = s(v - k),
    q = t => ((t % w) + w) % w;
  return (azB(q(i), k, n) * (1 - a) + azB(q(i + 1), k, n) * a) * (1 - b) + (azB(q(i), k + 1, n) * (1 - a) + azB(q(i + 1), k + 1, n) * a) * b;
}
const CRATERES = [[768, 95, 250, 0.62, 61], [256, 26, 78, 0.5, 62], [96, 9, 24, 0.42, 63]]; // [casillero, radio de, a, cuántos hay, azar]
function alturaLuna(x, z) {
  x -= LUNA_M.X;
  // el piso de los llanos queda parejo, en cero: ahí se construye cómodo
  let h = Math.max(0, ruL(x, z, 384, 51) * 0.62 + ruL(x, z, 96, 52) * 0.38 - 0.46) * 26 + suaveR(0.6, 0.9, ruL(x, z, 768, 53)) * (14 + 40 * ruL(x, z, 192, 54));
  let borde = 0;
  for (const [c, r0, r1, hay, n] of CRATERES) {
    const w = LUNA_M.VUELTA / c,
      i = Math.floor(x / c),
      k = Math.floor(z / c);
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++) {
        const q = (((i + a) % w) + w) % w,
          e = azB(q, k + b, n);
        if (e > hay) continue;
        const r = r0 + (r1 - r0) * azB(q, k + b, n + 10) ** 2,
          d = Math.hypot(x - (i + a + 0.25 + 0.5 * azB(q, k + b, n + 20)) * c, z - (k + b + 0.25 + 0.5 * azB(q, k + b, n + 30)) * c) / r;
        if (d > 1.8) continue;
        // adentro, plano y hondo; el borde, levantado, y afuera cae de a poco
        h *= suaveR(0.45, 1, d);
        const g = d < 1 ? (d - 1) / 0.2 : (d - 1) / 0.36;
        borde = Math.max(borde, Math.min(15, r * 0.13) * Math.exp(-g * g));
      }
  }
  // en los polos se empareja, así se puede pasar de un lado al otro
  return (h + borde) * suaveR(LUNA_M.POLO, LUNA_M.POLO - 260, Math.abs(z));
}
// ---------- dar la vuelta ----------
MOTOR.cuando(
  'paso',
  () => {
    if (!enLuna()) return;
    const P = casa.P,
      W = casa.WR,
      V = LUNA_M.VUELTA;
    let x = P.x + W.x - LUNA_M.X,
      z = P.z + W.z,
      giro = false;
    if (Math.abs(z) > LUNA_M.POLO) {
      z = Math.sign(z) * 2 * LUNA_M.POLO - z;
      x += V / 2;
      giro = true;
    }
    const v = Math.round(x / V);
    if (!v && !giro) return;
    x += LUNA_M.X - v * V;
    W.x = Math.round((x - P.x) / 4096) * 4096;
    W.z = Math.round((z - P.z) / 4096) * 4096;
    P.x = x - W.x;
    P.z = z - W.z;
    if (!giro) return;
    P.yaw += Math.PI;
    P.vx = -P.vx;
    P.vz = -P.vz;
    casa.AC.rd += Math.PI;
    casa.AC.by += Math.PI;
  },
  22.5,
);
// ---------- la gravedad ----------
{
  let era = null;
  MOTOR.cuando(
    'paso',
    () => {
      for (const j of JUG) {
        const h = j.AC.L?.human,
          g = enLuna(j) ? 3.6 : LOCFG.gravity;
        if (h && h.config.gravity !== g) h.setConfig({ gravity: g });
      }
      // el salto es de la casa: más alto y mucho más largo
      if (enLuna()) {
        if (era === null) ((era = VEL.salto), (VEL.salto = 3));
      } else if (era !== null) ((VEL.salto = era), (era = null));
    },
    19,
  );
}
// ---------- la luz: sol blanco, sombras negras, y del lado oscuro, la luz del planeta ----------
MOTOR.reemplazar('setHour', antes => h => {
  antes(h);
  if (!MUNDO_P || !enLuna()) return;
  const k = clamp(SUN[1] / 0.12 + 0.35, 0, 1),
    mez = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
  TOP = [0, 0, 0];
  HOR = [0.01, 0.01, 0.014];
  HORB = [0.01, 0.01, 0.014];
  CLC = [0, 0, 0];
  SUNC = mez([0.13, 0.16, 0.22], [1.02, 0.99, 0.93]);
  AMB = mez([0.1, 0.115, 0.15], [0.27, 0.275, 0.3]);
  VB = VF = VS = [0, 0, 0];
});
// el sol está quieto, pero al llegar o al irse cambia todo de golpe
let estabaL = false,
  blancoL = null;
MOTOR.cuando(
  'cuadro',
  () => {
    const l = !!enLuna();
    if (l === estabaL) return;
    estabaL = l;
    setHour(HOUR);
    if (!l) MOTOR.pintar?.('hora');
  },
  4,
);
// ---------- qué se dibuja ----------
const vistaL = v => MUNDO_P && enL(v.eye[0] + WR.x),
  VACIO_Y = 12000, // con esto el motor entiende que está en el espacio
  // la mirada, girada a como se vería desde arriba del planeta
  vistaVacio = v => {
    const o = BOLA.luna;
    if (!o) return v;
    const g = w => deAca(o.F, alPlaneta(o.G, w));
    return { ...v, R: g(v.R), U: g(v.U), F: g(v.F), eye: [o.s.x - WR.x, VACIO_Y, o.s.z - WR.z] };
  };
// el cielo, las nubes, el pasto, el mar y la lluvia no van. El orden es el de cada pase en el motor
{
  const NO = new Set(['mapa del cielo', 'sombra de nubes', 'cielo', 'nubes', 'pasto', 'bosque', 'sombra del bosque', 'ruta', 'olitas', 'ondas del agua', 'playa arena', 'playa mar', 'playa piletas', 'playa telas']),
    LLUVIA = new Set([239, 301, 404, 410.5, 411, 411.4, 411.5, 503.5, 503.9, 504, 504.5]),
    alto = v => ({ ...v, eye: [v.eye[0], VACIO_Y, v.eye[2]] });
  for (const p of MOTOR.pases) {
    const antes = p.fn;
    if (NO.has(p.nombre) || (!p.nombre && LLUVIA.has(p.orden))) p.fn = v => (vistaL(v) ? undefined : antes(v));
    // el clima y las nubes creen que se está bien arriba: ni truenos ni bruma
    else if (p.nombre === 'rayos' || (!p.nombre && (p.orden === 99 || p.orden === 101) && /OJO/.test(antes.toString()))) p.fn = v => antes(vistaL(v) ? alto(v) : v);
    else if (p.nombre === 'planeta') p.fn = v => antes(vistaL(v) ? vistaVacio(v) : v);
    else if (!p.nombre && p.orden === 303)
      p.fn = v => {
        if (!vistaL(v) || !BOLA.luna) return antes(v);
        // las estrellas se dibujan como puntos lejanos: se gira el lugar de cada una, y no la mirada
        const { F, G } = BOLA.luna,
          C = [0, 1, 2].map(i => deAca(G, F[i])), // las columnas: a dónde va a parar cada eje
          M = new Float32Array(16),
          ojo = [0, VACIO_Y, 0];
        for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) M[i * 4 + k] = C[i][k];
        for (let k = 0; k < 3; k++) M[12 + k] = v.eye[k] - C[1][k] * VACIO_Y;
        M[15] = 1;
        const T = new Float32Array(16);
        for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) for (let e = 0; e < 4; e++) T[i * 4 + k] += v.VP[e * 4 + k] * M[i * 4 + e];
        antes({ ...v, VP: T, eye: ojo });
      };
  }
}
// las sombras de las nubes: un mapa todo blanco
MOTOR.pase('', 100.1, v => {
  const l = vistaL(v);
  if (l && !blancoL) {
    blancoL = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, blancoL);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  }
  if (!blancoL) return;
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, l ? blancoL : CSM.t);
  gl.activeTexture(gl.TEXTURE0);
});
// sin aire no hay bruma: lo que está lejos se ve igual de nítido
MOTOR.shader('*', ({ vs, fs }) => {
  const a = 'clamp((dist-24.)/196.,0.,1.)';
  if (!fs || !fs.includes(a)) return {};
  return { vs, fs: fs.replaceAll(a, '(' + a + '*(1.-uLa))').replace(/^(#version 300 es\n)/, '$1uniform highp float uLa;\n') };
});
MOTOR.luz(u => {
  if (u.uLa) gl.uniform1f(u.uLa, enLuna() ? 1 : 0);
});
// ---------- el suelo ----------
// De cerca es un terreno de verdad; de lejos, la bola del fondo. A lo lejos se curva, y al subir se deshace en la bola.
// Se curva todo junto (MOTOR.curva): si no, las casas lejanas y sus marcas quedaban flotando en el cielo (28/12/2026, de Demián)
const CURVA_L = { libre: 0, x: 0, z: 0, va: false },
  altoDeL = v => v.eye[1] - relieve(v.eye[0] + WR.x, v.eye[2] + WR.z),
  // cuánto baja lo que está a esa distancia
  hundeL = d => Math.max(0, d - CURVA_L.libre) ** 2 / (2 * LUNA_M.R);
MOTOR.pase('', 199, v => {
  CURVA_L.va = !!vistaL(v);
  if (!CURVA_L.va) return;
  Object.assign(CURVA_L, { libre: 250 * (1 - suaveR(20, 300, altoDeL(v))), x: v.eye[0] + WR.x, z: v.eye[2] + WR.z });
  MOTOR.curva?.({ v, R: LUNA_M.R, libre: CURVA_L.libre });
});
MOTOR.pase('', 398, () => MOTOR.curva?.(null));
C.hunde = d => (CURVA_L.va ? hundeL(d) : 0);
const SUELO_L_VS = SUELO_R_VS,
  SUELO_L_FS = liv => `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;in vec3 vW;in highp vec3 vNr;in highp vec4 vRe;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform highp vec2 uCv;uniform highp sampler2DArray uHu;uniform highp vec3 uHc;out vec4 o;
${GLSL.aire}${liv ? GLSL.sombrasLiv : GLSL.sombras}${GLSL.nubes}${GLSL.ruido}
vec4 azL(highp vec2 c){highp vec4 p=fract(mod(c,512.).xyxy*vec4(.1031,.1030,.0973,.1099));p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
// pozos chicos, uno por casillero: devuelve cuánto se inclina el suelo (xy) y cuánto se oscurece (z)
vec3 pozos(highp vec2 w,float e){highp vec2 p=w/e,c=floor(p);vec4 z=azL(c);if(z.w>.62)return vec3(0.);vec2 v=p-c-(.34+.32*z.xy);float r=.08+.24*z.z*z.z,l=length(v)/r;if(l>1.5)return vec3(0.);
 float f=l<.9?-smoothstep(.15,.8,l)*(1.-smoothstep(.8,1.,l)*.6):smoothstep(1.5,1.,l)*smoothstep(.88,1.05,l);return vec3(v/r/max(l,.1)*f,l<.95?-.12*(1.-l*.7):.10*smoothstep(1.5,1.,l));}
void main(){highp float dist=length(vW-uEye);highp vec2 bp=mod(vW.xz,4096.);
 float gr=vn(bp*.75)*.5+vn(bp*3.125)*.5;if(dist>uCv.y*(.86+.14*vn(bp*.171875+dist*.01)))discard;
 vec3 n=normalize(vNr);float f0=vn(bp*.0078125),f1=vn(bp*.03125+7.),f2=vn(bp*.171875+3.),ma=smoothstep(.40,.62,f0*.7+f1*.3);
 vec3 c=mix(vec3(.60,.61,.625),vec3(.41,.425,.455),ma*.8)*(.88+.24*f2);
 vec3 z=pozos(bp,16.)*(1.-smoothstep(260.,600.,dist));if(dist<240.)z+=pozos(bp+5.3,4.)*(1.-smoothstep(90.,240.,dist));if(dist<60.)z+=pozos(bp+1.7,1.)*.8*(1.-smoothstep(25.,60.,dist));
 float k1=1.-smoothstep(20.,70.,dist),k2=1.-smoothstep(4.,16.,dist);
 vec2 g=vec2(vn(bp*3.125+vec2(.25,0.))-vn(bp*3.125),vn(bp*3.125+vec2(0.,.25))-vn(bp*3.125))*k1;
 c*=1.+z.z+(gr-.5)*.22*k1+(vn(bp*17.)-.5)*.20*k2;
 // piedritas sueltas
 if(dist<40.){highp vec2 q=bp*2.;vec4 a=azL(floor(q)+77.);float pi=smoothstep(.10+.10*a.z,.05+.08*a.z,length(fract(q)-.2-.6*a.xy))*step(.80,a.w)*(1.-smoothstep(20.,40.,dist));c*=mix(1.,.62,pi);g+=(fract(q)-.2-.6*a.xy)*pi*2.;}
 // la roca de las laderas
 float ro=smoothstep(.25,.75,vRe.z+(f2-.5)*.6);c=mix(c,vec3(.50,.49,.47)*(.7+.6*vn(vec2(vW.y*.9+f2*3.,f1*9.))),ro);
 // las pisadas y las huellas: el mismo mapa que usa la arena
 highp vec2 hu=vec2(0.);if(uHc.z>.5&&dist<30.){highp vec2 kH=abs(vW.xz-uHc.xy);float bH=(1.-smoothstep(14.,15.8,max(kH.x,kH.y)))*(1.-smoothstep(18.,30.,dist));
  if(bH>0.){highp vec2 qH=vW.xz/32.;const float tH=.0014;vec2 h0=textureLod(uHu,vec3(qH,0.),0.).rb*bH,a=textureLod(uHu,vec3(qH+vec2(tH,0.),0.),0.).rb-textureLod(uHu,vec3(qH-vec2(tH,0.),0.),0.).rb,e=textureLod(uHu,vec3(qH+vec2(0.,tH),0.),0.).rb-textureLod(uHu,vec3(qH-vec2(0.,tH),0.),0.).rb,pH=vec2(-.085,.035)*bH/(2.*tH*32.);
   hu=vec2(dot(a,pH),dot(e,pH));c*=mix(1.,.70,h0.x);}}
 n=normalize(n-vec3(z.x,0.,z.y)*.75-vec3(g.x,0.,g.y)*.5-vec3(hu.x,0.,hu.y));
 float l=pow(max(dot(n,uSun),0.),.75)*smoothstep(-.02,.10,dot(normalize(vNr),uSun)),ch=1.;if(dist<${liv ? 40 : 130}.){ch=chSh(vW);c*=chAo(vW);}
 vec3 al=c;c*=uAmb*.35+uSunC*1.05*l*ch;
 /*FOCO c;al;vW*/o=vec4(c,1.);}`,
  P_LUNA = [];
MOTOR.reemplazar('suelo', antes => v => {
  if (!vistaL(v)) return antes(v);
  if (!RE.hay[1].size) return;
  const h = altoDeL(v);
  if (h > LUNA_M.ENTRA - 20) return;
  const l = liviano() ? 1 : 0,
    { p, u } = (P_LUNA[l] ||= prog(SUELO_L_VS, SUELO_L_FS(l), 'suelo de la luna'));
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNz, 2);
  gl.uniform2f(u.uCv, 0, 1150 * (1 - 0.45 * suaveR(300, LUNA_M.ENTRA - 60, h)) * (h > LUNA_M.ENTRA - 60 ? 0 : 1));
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
