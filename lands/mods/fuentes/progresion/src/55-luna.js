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
    const X0 = X_DE[cuL(P.x + W.x)];
    let x = P.x + W.x - X0,
      z = P.z + W.z,
      giro = false;
    if (Math.abs(z) > LUNA_M.POLO) {
      z = Math.sign(z) * 2 * LUNA_M.POLO - z;
      x += V / 2;
      giro = true;
    }
    const v = Math.round(x / V);
    if (!v && !giro) return;
    x += X0 - v * V;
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
          g = enLuna(j) && !enDomus(j) ? 3.6 : LOCFG.gravity;
        if (h && h.config.gravity !== g) h.setConfig({ gravity: g });
      }
      // el salto es de la casa: más alto y mucho más largo
      if (enLuna() && !enDomus()) {
        if (era === null) ((era = VEL.salto), (VEL.salto = 3));
      } else if (era !== null) ((VEL.salto = era), (era = null));
    },
    19,
  );
}
// ---------- la luz: sol blanco, sombras negras, y del lado oscuro, la luz del planeta ----------
MOTOR.reemplazar('setHour', antes => h => {
  antes(h);
  if (!MUNDO_P) return;
  if (enDomus()) return luzDomus();
  // en el espacio la luz es la misma que en la luna, desde lejos del planeta: si no, al llegar cambiaba el tono de golpe
  const l = enLuna(),
    e = l ? 1 : suaveR(12000, 22000, altoAca());
  if (!e) return;
  const k = l ? clamp(SUN[1] / 0.12 + 0.35, 0, 1) : 1,
    mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    va = (a, b) => mez(a, b, e);
  TOP = va(TOP, [0, 0, 0]);
  HOR = va(HOR, [0.01, 0.01, 0.014]);
  HORB = va(HORB, [0.01, 0.01, 0.014]);
  CLC = va(CLC, [0, 0, 0]);
  SUNC = va(SUNC, mez([0.13, 0.16, 0.22], [1.02, 0.99, 0.93], k));
  AMB = va(AMB, mez([0.1, 0.115, 0.15], [0.27, 0.275, 0.3], k));
  // y no es de noche porque abajo lo sea: de noche los brillos lavan la imagen
  if (!l) NIGHT *= 1 - e;
  VB = va(VB, [0, 0, 0]);
  VF = va(VF, [0, 0, 0]);
  VS = va(VS, [0, 0, 0]);
});
// el sol está quieto, pero al llegar o al irse cambia todo de golpe
let estabaL = false,
  blancoL = null;
MOTOR.cuando(
  'cuadro',
  () => {
    const l = enLuna() ? cuL(aca()[0]) : false;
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
    else if (p.nombre === 'rayos' || (!p.nombre && (p.orden === 99 || p.orden === 101) && /OJO/.test(antes.toString()))) p.fn = v => antes(vistaL(v) && !(p.nombre === 'rayos' && enD(v.eye[0] + WR.x)) ? alto(v) : v);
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
  if (u.uLa) gl.uniform1f(u.uLa, enDomus() ? 0.5 : enLuna() ? 1 : 0);
});
// ---------- el suelo ----------
// De cerca es un terreno de verdad; de lejos, la bola del fondo. A lo lejos se curva, y al subir se deshace en la bola.
// Se curva todo junto (MOTOR.curva): si no, las casas lejanas y sus marcas quedaban flotando en el cielo (28/12/2026, de Demián)
// En la Tierra vale lo mismo siempre, también caminando (UNA, en 26-mapa.js): R es el radio de la bola donde uno está
const CURVA_L = { libre: 0, x: 0, y: 0, z: 0, va: false, R: LUNA_M.R },
  altoDeL = v => v.eye[1] - relieve(v.eye[0] + WR.x, v.eye[2] + WR.z),
  // cuánto baja lo que está a esa distancia
  hundeL = d => (1 - Math.cos(Math.max(0, d - CURVA_L.libre) / CURVA_L.R)) * (CURVA_L.R + 60),
  // dónde se ve algo de la luna, estando en ella
  enBolaL = q => {
    const d = Math.hypot(q.x - CURVA_L.x, q.z - CURVA_L.z) || 1,
      A = Math.max(0, d - CURVA_L.libre) / CURVA_L.R,
      h = CURVA_L.R + q.y,
      k = A ? (CURVA_L.libre + h * Math.sin(A)) / d : 1;
    return { x: CURVA_L.x + (q.x - CURVA_L.x) * k, y: h * Math.cos(A) - CURVA_L.R, z: CURVA_L.z + (q.z - CURVA_L.z) * k, tapa: false };
  };
MOTOR.pase('', 199, v => {
  const l = !!vistaL(v),
    y = v.eye[1];
  CURVA_L.va = l || !!(MUNDO_P && y + ESPACIO.extra < LEJOS_T[0] + 200);
  if (!CURVA_L.va) return;
  const libre = l ? 250 * (1 - suaveR(20, 300, altoDeL(v))) : 0;
  Object.assign(CURVA_L, { libre, R: l ? LUNA_M.R : PL.R, x: v.eye[0] + WR.x, y, z: v.eye[2] + WR.z });
  MOTOR.curva?.({ v, R: CURVA_L.R, libre });
});
MOTOR.pase('', 398, () => MOTOR.curva?.(null));
// mirando el mar al ras, la vista entra al agua y vuelve a salir sin tocar el fondo: ahí atrás no hay nada dibujado, y se veía negro
MOTOR.pase('', 149, () => MUNDO_P && !enLuna() && gl.clearColor(HOR[0] * 0.8, HOR[1] * 0.84, HOR[2] * 0.86, 1));
MOTOR.pase('', 151, () => gl.clearColor(0, 0, 0, 0));
C.hunde = d => (CURVA_L.va ? hundeL(d) : 0);
// ---------- una sola luna ----------
// (28/12/2026, pedido de Demián: "como en No Man's Sky".) Antes, de lejos era una bola con pozos inventados, y al bajar aparecía otra. Ahora la
// bola se dibuja con el mapa de verdad: las alturas salen de la misma cuenta que el terreno (ALTURA_GL es alturaLuna, para la placa), y la piel es
// la misma función para los dos (PIEL_L). Al bajar solo se suma detalle. FOTO_G: { inclinación x, inclinación z, altura, cuánto de mar }
const FOTO_G = { w: 2048, h: 1024, U: 29, fila: 0, de: null, t: null },
  ALTURA_GL = `uniform highp uint uSem;
highp float az(highp int i,highp int k,highp int n){highp uint h=uint(i+1013)*374761393u^uint(k+7919)*668265263u^uint(n+3)*2147483629u^uSem;h=(h^(h>>13))*1274126177u;h=(h^(h>>16))*2246822519u;return float((h^(h>>15))>>8)/16777216.;}
highp float su(highp float a,highp float b,highp float x){highp float k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}
highp int mo(highp int a,highp int w){return ((a%w)+w)%w;}
highp float ru(highp vec2 p,highp float l,int n){highp int w=int(12288./l+.5);highp vec2 q=p/l,f=floor(q),e=q-f;e=e*e*(3.-2.*e);highp int i=int(f.x),k=int(f.y),a=mo(i,w),b=mo(i+1,w);return mix(mix(az(a,k,n),az(b,k,n),e.x),mix(az(a,k+1,n),az(b,k+1,n),e.x),e.y);}
highp float altura(highp vec2 p){highp float h=max(0.,ru(p,384.,51)*.62+ru(p,96.,52)*.38-.46)*26.+su(.6,.9,ru(p,768.,53))*(14.+40.*ru(p,192.,54)),bo=0.;
${CRATERES.map(
  ([c, r0, r1, hay, n]) => ` {const highp float C=${c.toFixed(1)};highp int w=${LUNA_M.VUELTA / c};highp ivec2 o=ivec2(floor(p/C));for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){highp int q=mo(o.x+a,w),k=o.y+b;if(az(q,k,${n})>${hay.toFixed(3)})continue;highp float z=az(q,k,${n + 10}),r=${r0.toFixed(1)}+${(r1 - r0).toFixed(1)}*z*z,d=length(p-(vec2(o+ivec2(a,b))+.25+.5*vec2(az(q,k,${n + 20}),az(q,k,${n + 30})))*C)/r;if(d>1.8)continue;h*=su(.45,1.,d);highp float g=d<1.?(d-1.)/.2:(d-1.)/.36;bo=max(bo,min(15.,r*.13)*exp(-g*g));}}`,
).join('\n')}
 return (h+bo)*su(${LUNA_M.POLO}.,${LUNA_M.POLO - 260}.,abs(p.y));}`,
  // la piel. bp: el lugar, vuelta de 4096 m. px: cuánto mide ahí un punto de la pantalla (lo más chico que eso se empareja). ng: la inclinación
  // del terreno. mar: de la foto. Devuelve el color, y en n la inclinación con los pozos chicos
  PIEL_L = `
vec4 azL(highp vec2 c){highp vec4 p=fract(mod(c,512.).xyxy*vec4(.1031,.1030,.0973,.1099));p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
// pozos chicos, uno por casillero: devuelve cuánto se inclina el suelo (xy) y cuánto se oscurece (z)
vec3 pozos(highp vec2 w,float e){highp vec2 p=w/e,c=floor(p);vec4 z=azL(c);if(z.w>.62)return vec3(0.);vec2 v=p-c-(.34+.32*z.xy);float r=.08+.24*z.z*z.z,l=length(v)/r;if(l>1.5)return vec3(0.);
 float f=l<.9?-smoothstep(.15,.8,l)*(1.-smoothstep(.8,1.,l)*.6):smoothstep(1.5,1.,l)*smoothstep(.88,1.05,l);return vec3(v/r/max(l,.1)*f,l<.95?-.12*(1.-l*.7):.10*smoothstep(1.5,1.,l));}
float vnP(highp vec2 p,float mide,float px){float k=smoothstep(.3,1.2,px/mide);return k>=1.?.5:mix(vn(p),.5,k);}
vec3 pielLuna(highp vec2 bp,float dist,float px,vec3 ng,float mar,out vec3 n){
 float f0=vnP(bp*.015625+11.,64.,px),f1=vnP(bp*.03125+7.,32.,px),f2=vnP(bp*.171875+3.,6.,px),ma=smoothstep(.40,.62,f0*.32+f1*.16+mar*.52);
 vec3 c=mix(vec3(.60,.61,.625),vec3(.41,.425,.455),ma*.8)*(.88+.24*f2);
 vec3 z=vec3(0.);if(dist<600.)z+=pozos(bp,16.)*(1.-smoothstep(260.,600.,dist));if(dist<240.)z+=pozos(bp+5.3,4.)*(1.-smoothstep(90.,240.,dist));if(dist<60.)z+=pozos(bp+1.7,1.)*.8*(1.-smoothstep(25.,60.,dist));
 vec2 g=vec2(0.);if(dist<70.){float gr=vn(bp*.75)*.5+vn(bp*3.125)*.5,k1=1.-smoothstep(20.,70.,dist),k2=1.-smoothstep(4.,16.,dist);
  g=vec2(vn(bp*3.125+vec2(.25,0.))-vn(bp*3.125),vn(bp*3.125+vec2(0.,.25))-vn(bp*3.125))*k1;c*=1.+(gr-.5)*.22*k1+(vn(bp*17.)-.5)*.20*k2;}
 c*=1.+z.z;
 // piedritas sueltas
 if(dist<40.){highp vec2 q=bp*2.;vec4 a=azL(floor(q)+77.);float pi=smoothstep(.10+.10*a.z,.05+.08*a.z,length(fract(q)-.2-.6*a.xy))*step(.80,a.w)*(1.-smoothstep(20.,40.,dist));c*=mix(1.,.62,pi);g+=(fract(q)-.2-.6*a.xy)*pi*2.;}
 // en las laderas asoma la roca
 c=mix(c,vec3(.50,.49,.475)*(.82+.36*f2),smoothstep(.90,.74,ng.y+(f2-.5)*.10)*.7);
 n=normalize(ng-vec3(z.x,0.,z.y)*.75-vec3(g.x,0.,g.y)*.5);return c;}
`,
  FOTO_FS = [
    `#version 300 es
precision highp float;precision highp int;in vec2 vU;out vec4 o;${'${A}'}
void main(){highp float h=clamp(altura(vec2(gl_FragCoord.x-.5+.5,gl_FragCoord.y)*6.-vec2(0.,3072.))/100.,0.,.9999)*255.;o=vec4(floor(h)/255.,fract(h),0.,1.);}`,
    `#version 300 es
precision highp float;precision highp int;in vec2 vU;uniform highp sampler2D uH;out vec4 o;${'${A}'}
highp float al(ivec2 c){highp vec4 v=texelFetch(uH,ivec2(mo(c.x,2048),clamp(c.y,0,1023)),0);return (v.r*255.+v.g)/2.55;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);highp vec2 p=gl_FragCoord.xy*6.-vec2(0.,3072.);vec3 n=normalize(vec3(al(c-ivec2(1,0))-al(c+ivec2(1,0)),12.,al(c-ivec2(0,1))-al(c+ivec2(0,1))));
 o=vec4(n.xz*.5+.5,al(c)*.01,clamp((ru(p,1536.,71)*.55+ru(p,512.,72)*.3+ru(p,256.,73)*.15-.5)*1.5+.5-al(c)*.004,0.,1.));}`,
  ].map(t => t.replace('${A}', () => ALTURA_GL)),
  LADO_L = `highp vec2 uvLuna(highp vec2 w){return vec2(w.x/12288.,w.y/6144.+.5);}
vec4 fotoL(highp vec2 w,float px){return textureLod(uLh,uvLuna(w),max(log2(px/6.),0.));}
// de lejos los pozos se promedian y se borrarían: ahí se marcan un poco más
vec3 inclina(vec4 f,float px){vec2 a=(f.xy*2.-1.)*(1.+.9*smoothstep(5.,40.,px));return vec3(a.x,sqrt(max(1.-dot(a,a),.05)),a.y);}`;
let P_FOTO_L = null;
// se hace una sola vez por planeta, de a franjas, apenas se entra
MOTOR.pase('', 104.2, () => {
  if (!MUNDO_P) return;
  semillaP();
  const F = FOTO_G,
    F_ALTO = 32;
  if (F.de !== MUNDO_P) Object.assign(F, { de: MUNDO_P, fila: 0 });
  if (F.fila >= F.h * 2) return;
  if (!F.t) {
    F.t = [0, 1].map(i => {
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
  }
  const i = F.fila >= F.h ? 1 : 0,
    y = F.fila % F.h,
    { p, u } = (P_FOTO_L ||= FOTO_FS.map((fs, i) => prog(VQ, fs, 'foto de la luna ' + i)))[i];
  gl.activeTexture(gl.TEXTURE0 + F.U);
  gl.bindTexture(gl.TEXTURE_2D, i ? F.t[0].t : null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.t[i].f);
  gl.viewport(0, 0, F.w, F.h);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, y, F.w, F_ALTO);
  gl.useProgram(p);
  gl.uniform1ui(u.uSem, BOS.sem);
  if (i) gl.uniform1i(u.uH, F.U);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST);
  F.fila += F_ALTO;
  gl.bindTexture(gl.TEXTURE_2D, F.t[1].t);
  if (F.fila >= F.h * 2) gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0);
});
MOTOR.luz(u => {
  if (!u.uLh) return;
  gl.uniform1i(u.uLh, FOTO_G.U);
  gl.uniform1i(u.uNz, 2);
  if (!u.uLe || !BOLA.le) return;
  const { x, y, z } = BOLA.le;
  // de cerca, el mapa plano envuelto desde abajo de uno, que es como se camina; de lejos, el globo entero
  gl.uniform4f(u.uLe, (x - LUNA_M.X) / LUNA_M.RP, z / LUNA_M.RP, suaveR(1000, 12000, y), MUNDO_P && FOTO_G.fila >= FOTO_G.h * 2 ? 1 : 0);
});
// la bola del fondo, con ese mapa
MOTOR.shader('icaro planeta', ({ fs }) => {
  const a = 'vec3 suelLuna(highp vec3 d,highp float t){';
  if (!fs.includes(a)) return {};
  return {
    fs: fs.replace(
      a,
      () => `uniform highp vec4 uLe;uniform highp sampler2D uLh;${GLSL.ruido}${LADO_L}${PIEL_L}
vec3 unaLuna(highp vec3 d,highp float t){const highp float R=${LUNA_M.RP.toFixed(4)};highp vec3 q=uLm*(d*t-uLu.xyz),P=normalize(vec3(q.x,q.z,-q.y)),s=uLm*normalize(uSo.xyz);s=vec3(s.x,s.z,-s.y);
 highp float ca=cos(uLe.x),sa=sin(uLe.x),cb=cos(uLe.y),sb=sin(uLe.y);highp vec3 E=vec3(cb*ca,sb,cb*sa),X=vec3(-sa,0.,ca),Z=vec3(-sb*ca,cb,-sb*sa);
 highp vec2 g=vec2(dot(P,X),dot(P,Z));highp float sn=length(g),A=atan(sn,dot(P,E));vec2 e=sn>1e-6?g/sn:vec2(1.,0.);highp vec2 w=uLe.xy+e*A;
 highp vec3 r=(X*e.x+Z*e.y)*cos(A)-E*sin(A),v=Z*e.x-X*e.y,ex=r*e.x-v*e.y,ez=r*e.y+v*e.x;
 if(uLe.z>0.){highp vec2 b=vec2(atan(P.z,P.x),asin(clamp(P.y,-1.,1.)));b.x+=6.2831853*floor((w.x-b.x)/6.2831853+.5);w=mix(w,b,uLe.z);highp vec3 bx=normalize(vec3(-P.z,0.,P.x)+1e-6);ex=normalize(mix(ex,bx,uLe.z));ez=normalize(mix(ez,cross(bx,P),uLe.z));}
 // del otro lado de un polo se sigue por el meridiano de enfrente
 float gi=1.;if(abs(w.y)>1.5707963){w.y=sign(w.y)*3.1415927-w.y;w.x+=3.1415927;gi=-1.;}
 w*=R;float px=t*uA.w*R*1.3,di=t*R;vec4 f=fotoL(w,px);vec3 ng=inclina(f,px),n,c=pielLuna(mod(w,4096.),di,px,ng,f.w,n);
 vec3 N=P*n.y+(ex*n.x+ez*n.z)*gi,G=P*ng.y+(ex*ng.x+ez*ng.z)*gi;float k=clamp(dot(P,s)/.12+.35,0.,1.),l=pow(max(dot(N,s),0.),.75)*smoothstep(-.02,.10,dot(G,s));
 return c*(mix(vec3(.1,.115,.15),vec3(.27,.275,.3),k)*.35+mix(vec3(.13,.16,.22),vec3(1.02,.99,.93),k)*1.05*l);}
${a}if(uLe.w>.5)return unaLuna(d,t);`,
    ),
  };
});
const SUELO_L_VS = SUELO_R_VS,
  SUELO_L_FS = liv => `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;in vec3 vW;in highp vec3 vNr;in highp vec4 vRe;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform highp vec4 uCv;uniform highp sampler2DArray uHu;uniform highp vec3 uHc;uniform highp sampler2D uLh;out vec4 o;
${GLSL.aire}${liv ? GLSL.sombrasLiv : GLSL.sombras}${GLSL.nubes}${GLSL.ruido}${LADO_L}${PIEL_L}
void main(){highp float dist=length(vW-uEye);highp vec2 bp=mod(vW.xz,4096.);
 if(dist>uCv.x*(.80+.20*vn(bp*.171875+dist*.01)))discard;
 // lejos, el terreno es más grueso que el mapa: la inclinación sale de él, igual que en la bola
 float px=dist*uCv.y*1.3;vec4 fo=fotoL(vW.xz+uCv.zw,px);vec3 ng=normalize(mix(normalize(vNr),inclina(fo,px),smoothstep(140.,380.,dist))),n,c=pielLuna(bp,dist,px,ng,fo.w,n);
 // las pisadas y las huellas: el mismo mapa que usa la arena
 highp vec2 hu=vec2(0.);if(uHc.z>.5&&dist<30.){highp vec2 kH=abs(vW.xz-uHc.xy);float bH=(1.-smoothstep(14.,15.8,max(kH.x,kH.y)))*(1.-smoothstep(18.,30.,dist));
  if(bH>0.){highp vec2 qH=vW.xz/32.;const float tH=.0014;vec2 h0=textureLod(uHu,vec3(qH,0.),0.).rb*bH,a=textureLod(uHu,vec3(qH+vec2(tH,0.),0.),0.).rb-textureLod(uHu,vec3(qH-vec2(tH,0.),0.),0.).rb,e=textureLod(uHu,vec3(qH+vec2(0.,tH),0.),0.).rb-textureLod(uHu,vec3(qH-vec2(0.,tH),0.),0.).rb,pH=vec2(-.085,.035)*bH/(2.*tH*32.);
   hu=vec2(dot(a,pH),dot(e,pH));c*=mix(1.,.70,h0.x);}}
 n=normalize(n-vec3(hu.x,0.,hu.y));
 float l=pow(max(dot(n,uSun),0.),.75)*smoothstep(-.02,.10,dot(ng,uSun)),ch=1.;if(dist<${liv ? 40 : 130}.){ch=chSh(vW);c*=chAo(vW);}
 vec3 al=c;c*=uAmb*.35+uSunC*1.05*l*ch;
 /*FOCO c;al;vW*/o=vec4(c,1.);}`,
  P_LUNA = [];
MOTOR.reemplazar('suelo', antes => v => {
  if (!vistaL(v)) return antes(v);
  if (!RE.hay[1].size) return;
  const h = altoDeL(v);
  if (h > 680) return;
  const l = liviano() ? 1 : 0,
    { p, u } = (P_LUNA[l] ||= prog(SUELO_L_VS, SUELO_L_FS(l), 'suelo de la luna'));
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNz, 2);
  // hasta dónde llega, lo que mide un punto de la pantalla a un metro, y cómo se pasa al mapa. Más allá sigue la bola, que es igual
  gl.uniform4f(u.uCv, 1200 * (1 - suaveR(360, 680, h)), (2 * v.ty) / bh, WR.x - LUNA_M.X, WR.z);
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
// ---------- la gravedad de cada lugar, para el que vuela y se suelta ----------
// (28/12/2026, pedido de Demián: "debería haber toda una zona intermedia en la que directamente quede flotando".) 1 es la del planeta.
// Cerca de cada uno tira ese; en el medio, nada
MUNDO.gravedad = () => {
  if (!MUNDO_P) return 1;
  const y = altoAca();
  return enLuna() ? (enDomus() ? 0.85 : 0.3) * (1 - suaveR(900, 2400, y)) : 1 - suaveR(1700, 3800, y);
};
MUNDO.sinAire = () => !!enLuna() && !enDomus();
// ---------- el fondo del celular: la luna, o el espacio ----------
MOTOR.reemplazar('fondo', antes => () => {
  const l = MUNDO_P && enLuna();
  if (!MUNDO_P || (!l && altoAca() < 1700)) return antes();
  const c = $('fo'),
    g = c.getContext('2d'),
    W = c.width,
    A = c.height,
    im = g.createImageData(W, A),
    // en la luna, el planeta chico arriba; en el espacio, enorme y abajo
    [px, py, r] = l ? [W * 0.15, A * 0.2, A * 0.12] : [W * 0.5, A * 1.55, A * 0.95],
    s = [-0.55, -0.5, 0.67], // de dónde le da el sol
    pozos = Array.from({ length: 16 }, (_, i) => {
      const k = azar(i, 7) ** 1.5;
      return [azar(i, 3) * W, A * (0.72 + 0.3 * k), 3 + 15 * k * (0.4 + azar(i, 5))];
    });
  for (let y = 0; y < A; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4,
        n = azar(x, y);
      let q = [0.012, 0.014, 0.03];
      if (n > 0.991) q = [0.55, 0.55, 0.6].map(v => v * (0.5 + azar(y, x)));
      const u = (x - px) / r,
        v = (y - py) / r,
        d = u * u + v * v;
      if (d < 1) {
        const z = Math.sqrt(1 - d),
          m = Math.sin(u * 5 + v * 3) + Math.sin(v * 7 - u * 2 + 1) + Math.sin(u * 11 + 2) * 0.5,
          nu = Math.sin(u * 4 - v * 9 + Math.sin(u * 6) * 1.5) + n * 0.4,
          b = nu > 0.95 ? [0.86, 0.9, 0.94] : m > 0.55 ? [0.3, 0.46, 0.22] : [0.1, 0.28, 0.52],
          k = clamp(u * s[0] + v * s[1] + z * s[2] + 0.12, 0.03, 1),
          a = (1 - z) ** 3;
        q = b.map((e, f) => (e * (1 - a) + [0.45, 0.68, 1][f] * a) * k);
      } else if (d < 1.12) q = q.map((e, f) => e + [0.1, 0.2, 0.42][f] * (1 - (d - 1) / 0.12) ** 2 * clamp(0.5 - u * 0.5 - v * 0.5, 0, 1));
      const y0 = A * 0.68 + Math.sin(x * 0.021 + 1) * 5 + Math.sin(x * 0.057) * 2;
      if (l && y > y0) {
        let k = 0.52 + 0.1 * Math.sin(x * 0.05 + y * 0.09) * Math.sin(x * 0.023 - y * 0.05) + (n - 0.5) * 0.09;
        for (const [a, b, R] of pozos) {
          const e = (x - a) / R,
            f = ((y - b) / R) * 2.4,
            t = Math.hypot(e, f);
          if (t < 1.15) k += t < 0.9 ? 0.13 * clamp(e * 0.7 + f * 0.7, -1, 1) - 0.07 : 0.13 * clamp(-e - f * 0.4, -0.6, 1);
        }
        k = clamp(Math.floor(k * 14 + n * 0.8) / 14, 0.1, 0.9);
        q = [k, k * 0.985, k * 0.95];
      }
      for (let k = 0; k < 3; k++) im.data[i + k] = clamp(q[k], 0, 1) * 255;
      im.data[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
});
