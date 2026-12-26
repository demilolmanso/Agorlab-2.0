
// ==================== el relieve: lomas y montañas ====================
// Todo sale de una sola pregunta: ¿a qué altura está el suelo acá? alturaNat(x, z), en metros arriba del pasto de siempre. Sale del lugar del
// planeta y de un azar fijo: no se guarda ni se manda nada, y los que juegan juntos ven lo mismo. La costa sigue plana, y alrededor de lo
// construido el suelo queda a la altura del piso de lo construido.
// Las alturas se calculan en puntos cada 4 m (cerca) y cada 32 m (lejos). La placa y las piernas leen los mismos: en el medio van derecho
const RE = { P: [4, 32], N: 8, L: 32, u: [26, 28], t: [], hay: [new Map(), new Map()], v: 0, de: null, cola: null, centro: null },
  RE_T = [new Map(), new Map()], // pedazos de 32 x 32 puntos: [altura, bosque, roca, 0]
  FIN_RE = 3000; // hasta dónde se ve el terreno
const suaveR = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
// a cuánto está la orilla, con la cuenta gruesa (puntos cada 40 m): para lo que está lejos
function costaLejos(x, z) {
  const u = x / 40,
    v = z / 40,
    i = Math.floor(u),
    k = Math.floor(v),
    a = u - i,
    b = v - k,
    q = (i, k) => tejaEn(1, i >> 6, k >> 6)[((k & 63) * LADO_T + (i & 63)) * 2];
  return (q(i, k) * (1 - a) + q(i + 1, k) * a) * (1 - b) + (q(i, k + 1) * (1 - a) + q(i + 1, k + 1) * a) * b;
}
function ponerRelieve() {
  semillaP();
  if (RE.de === MUNDO_P) return;
  RE.de = MUNDO_P;
  RE_T.forEach(t => t.clear());
  RE.hay.forEach(t => t.clear());
  RE.cola = null;
  RE.v++;
  // desde el campamento siempre se tiene que ver una montaña: va en el lugar más tierra adentro que haya cerca
  let m = null;
  for (let r = 700; r <= 2400; r += 170)
    for (let a = 0; a < 40; a++) {
      const x = ANCLA[0] - Math.cos((a / 40 - 0.5) * Math.PI * 1.1) * r,
        z = ANCLA[1] + Math.sin((a / 40 - 0.5) * Math.PI * 1.1) * r,
        d = -costaLejos(x, z) - 60,
        p = Math.min(d, 800) - Math.abs(r - 1250) * 0.25;
      if (d > 260 && (!m || p > m.p)) m = { p, x, z, r: clamp(d * 1.1, 420, 900) };
    }
  RE.centro = m;
}
// la altura de la naturaleza, sin contar lo construido
function alturaNat(x, z, lejos) {
  const D = -costaLejos(x, z) - 56,
    d = lejos ? D : Math.min(D + 30, -AGUA.costa(x, z) - AGUA.anchoEn(x, z));
  if (d < 12) return 0;
  const [lon, lat] = aPlaneta(x, z),
    n = (l, k) => ruB(lon, lat, l, k),
    costa = suaveR(12, 95, d);
  // lomas suaves, y cada tanto una más alta
  let h = Math.max(0, n(320, 21) - 0.28) * 13 + n(160, 22) * 5 * n(640, 23) + (n(80, 24) - 0.5) * 2.6 + (n(40, 25) - 0.5) * 0.9 + suaveR(0.72, 0.95, n(320, 26)) * 13;
  h = Math.max(0, h) * costa;
  // montañas, tierra adentro
  let m = suaveR(0.52, 0.68, n(2560, 27) * 0.65 + n(640, 28) * 0.35) * suaveR(180, 700, D);
  const c = RE.centro;
  if (c) m = Math.max(m, suaveR(1, 0.15, Math.hypot(x - c.x, z - c.z) / c.r + (n(320, 29) - 0.5) * 0.5) * suaveR(60, 300, D));
  if (m > 0) {
    // las crestas van torcidas: derechas, el azar se notaba en redondeles
    const tx = (n(320, 34) - 0.5) * 260 + (n(80, 35) - 0.5) * 40,
      tz = (n(320, 36) - 0.5) * 260 + (n(80, 37) - 0.5) * 40,
      filo = (l, k) => 1 - Math.abs(ruB(lon + tx, lat + tz, l, k) * 2 - 1),
      a = filo(1280, 30),
      b = filo(512, 31),
      e = filo(160, 32),
      cumbre = c ? suaveR(0.7, 0, Math.hypot(x - c.x + tx * 0.6, z - c.z + tz * 0.6) / c.r) : 0;
    h += m * (18 + 70 * a * a) + m * m * (95 * b * b * (0.35 + 0.65 * a) + 235 * cumbre ** 1.35 * (0.72 + 0.28 * b) + 46 * e * e * (0.25 + 0.75 * b) * (0.4 + 0.6 * m)) + m * 9 * filo(80, 33) * b;
  }
  return h;
}
// ---- lo construido manda: alrededor, el suelo queda a su altura, y de ahí sale una pendiente ----
let OBRA_R = new Map(), // casillero de 4 m -> [distancia, altura]
  obrasDe = '';
const RADIO_O = 13;
function obrasRelieve(lista) {
  const S = new Map(),
    H = 2.7,
    sumar = (x, z, y) => {
      if (AGUA.costa(x, z) > -40) return;
      const k = Math.floor(x / 4) + ',' + Math.floor(z / 4);
      if (!S.has(k) || S.get(k) > y) S.set(k, y);
    };
  for (const [k, v] of lista) {
    const q = k.split('|');
    // un mueble apoyado en una loma no la aplana: solo los que ya estaban, a la altura del pasto de antes
    if (q[0] === 'm') {
      if (+v[1] === 0 && Math.abs(+v[3]) < 0.25) sumar(+v[2], +v[4], 0);
    } else if (q[0] === 't') {
      for (let x = +q[2]; x <= +q[4]; x += 3) for (let z = +q[3]; z <= +q[5]; z += 3) sumar(x, z, Math.max(0, +q[1]) * H);
    } else if (q.length >= 4 && isFinite(+q[1]) && isFinite(+q[2]) && isFinite(+q[3]) && +q[1] >= 0) sumar(+q[2], +q[3], +q[1] * H);
  }
  const de = [...S].map(q => q.join()).sort().join(';');
  if (de === obrasDe) return;
  obrasDe = de;
  const O = new Map();
  for (const [k, y] of S) {
    const [i, j] = k.split(',').map(Number),
      nat = alturaNat(i * 4 + 2, j * 4 + 2);
    // un piso alto sobre algo más bajo (un balcón, un segundo piso) no levanta la tierra
    if (y > 0.5 && nat < y - 1.8) continue;
    for (let a = -RADIO_O; a <= RADIO_O; a++)
      for (let b = -RADIO_O; b <= RADIO_O; b++) {
        const d = Math.hypot(a, b) * 4;
        if (d > RADIO_O * 4) continue;
        const c = i + a + ',' + (j + b),
          o = O.get(c);
        if (!o || o[0] > d) O.set(c, [d, y]);
      }
  }
  const antes = OBRA_R;
  OBRA_R = O;
  // solo se rehacen los pedazos donde cambió algo
  const L = RE.P[0] * RE.L,
    toca = new Set();
  for (const [A, B] of [[antes, O], [O, antes]])
    for (const [k, q] of A) {
      const p = B.get(k);
      if (p && p[0] === q[0] && p[1] === q[1]) continue;
      const [i, j] = k.split(',').map(Number);
      for (const a of [-1, 1]) for (const b of [-1, 1]) toca.add(Math.floor((i * 4 + 2 + a * 4) / L) + ',' + Math.floor((j * 4 + 2 + b * 4) / L));
    }
  for (const k of toca) {
    RE_T[0].delete(k);
    RE.hay[0].forEach((q, s) => q === k && RE.hay[0].delete(s));
  }
  if (toca.size) {
    RE.cola = null;
    BOS.v++;
    FB.v = -1;
  }
}
function alturaEn(x, z) {
  const h = alturaNat(x, z);
  if (!OBRA_R.size) return h;
  const o = OBRA_R.get(Math.floor(x / 4) + ',' + Math.floor(z / 4));
  if (!o) return h;
  const s = Math.max(0, o[0] - (o[1] ? 5 : 9)) * 0.42;
  return clamp(h, o[1] - s, o[1] + s);
}
// ---- los pedazos ----
// se pueden ir haciendo de a filas. Devuelve el pedazo cuando está listo
function* hacerPedazo(n, i, k) {
  const L = RE.L,
    P = RE.P[n],
    f = n ? (x, z) => alturaNat(x, z, true) : alturaEn,
    A = new Float32Array((L + 1) * (L + 1)),
    T = new Float32Array(L * L * 4);
  for (let b = 0; b <= L; b++) {
    for (let a = 0; a <= L; a++) A[b * (L + 1) + a] = f((i * L + a) * P, (k * L + b) * P);
    if (b & 1) yield null;
  }
  for (let b = 0; b < L; b++) {
    for (let a = 0; a < L; a++) {
      const o = b * (L + 1) + a,
        h = A[o],
        x = (i * L + a) * P,
        z = (k * L + b) * P,
        s = Math.hypot(A[o + 1] - h, A[o + L + 1] - h) / P;
      T.set([h, n ? (h > 0.5 ? bosqueEn(x, z) : 0) : 0, clamp((s - 0.62) / 0.3, 0, 1) + clamp((h - 135) / 45, 0, 1), 0], (b * L + a) * 4);
    }
    if (n && b & 1) yield null;
  }
  return T;
}
function pedazo(n, i, k) {
  const c = i + ',' + k;
  let t = RE_T[n].get(c);
  if (t) return t;
  const g = hacerPedazo(n, i, k);
  for (let r = g.next(); ; r = g.next())
    if (r.done) {
      t = r.value;
      break;
    }
  guardarPedazo(n, c, t);
  return t;
}
function guardarPedazo(n, c, t) {
  RE_T[n].set(c, t);
  if (RE_T[n].size > 260) RE_T[n].delete(RE_T[n].keys().next().value);
}
let reU = null,
  reC = '';
const puntoRe = (i, k, e) => {
  const c = (i >> 5) + ',' + (k >> 5);
  if (c !== reC || !RE_T[0].has(c)) ((reU = pedazo(0, i >> 5, k >> 5)), (reC = c));
  return reU[((k & 31) * 32 + (i & 31)) * 4 + e];
};
// lo que pisan los pies, igual que lo que se dibuja. e: 0 la altura, 2 cuánta roca
function relieve(x, z, e = 0) {
  if (!MUNDO_P) return 0;
  ponerRelieve();
  const u = x / 4,
    w = z / 4,
    i = Math.floor(u),
    k = Math.floor(w),
    a = u - i,
    b = w - k;
  return (puntoRe(i, k, e) * (1 - a) + puntoRe(i + 1, k, e) * a) * (1 - b) + (puntoRe(i, k + 1, e) * (1 - a) + puntoRe(i + 1, k + 1, e) * a) * b;
}
// ---- para la placa ----
const GLSL_RE = `uniform highp sampler2D uRe,uRf;uniform highp vec4 uReO;
highp vec4 reN(highp vec2 w){highp vec2 q=(w+uReO.xy)*.25,i=floor(q),f=q-i;ivec2 c=ivec2(i);return mix(mix(texelFetch(uRe,c&255,0),texelFetch(uRe,(c+ivec2(1,0))&255,0),f.x),mix(texelFetch(uRe,(c+ivec2(0,1))&255,0),texelFetch(uRe,(c+1)&255,0),f.x),f.y);}
highp vec4 reL(highp vec2 w){highp vec2 q=(w+uReO.xy)*.03125,i=floor(q),f=q-i;ivec2 c=ivec2(i);return mix(mix(texelFetch(uRf,c&255,0),texelFetch(uRf,(c+ivec2(1,0))&255,0),f.x),mix(texelFetch(uRf,(c+ivec2(0,1))&255,0),texelFetch(uRf,(c+1)&255,0),f.x),f.y);}
highp float reH(highp vec2 w){return uReO.w<.5?0.:reN(w).x;}
`;
for (const n of [0, 1]) {
  RE.t[n] = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + RE.u[n]);
  gl.bindTexture(gl.TEXTURE_2D, RE.t[n]);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 256, 256);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
}
gl.activeTexture(gl.TEXTURE0);
function subirPedazo(n, i, k, t) {
  gl.activeTexture(gl.TEXTURE0 + RE.u[n]);
  gl.bindTexture(gl.TEXTURE_2D, RE.t[n]);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, (i & 7) * 32, (k & 7) * 32, 32, 32, gl.RGBA, gl.FLOAT, t);
  gl.activeTexture(gl.TEXTURE0);
  RE.hay[n].set((i & 7) + ',' + (k & 7), i + ',' + k);
}
// los pedazos que faltan alrededor de quien mira, los más cercanos primero, un rato por cuadro
MOTOR.pase('', 97, v => {
  if (!MUNDO_P || v.vi || v.eye[1] > 1950) return;
  ponerRelieve();
  const x = v.eye[0] + WR.x,
    z = v.eye[2] + WR.z,
    lista = [];
  for (const n of [0, 1]) {
    const L = RE.P[n] * RE.L,
      ci = Math.round(x / L),
      ck = Math.round(z / L);
    for (let i = ci - 4; i < ci + 4; i++)
      for (let k = ck - 4; k < ck + 4; k++)
        if (RE.hay[n].get((i & 7) + ',' + (k & 7)) !== i + ',' + k) lista.push([(Math.hypot((i + 0.5) * L - x, (k + 0.5) * L - z) / L) * (n ? 1.3 : 1), n, i, k]);
  }
  if (!lista.length) return;
  lista.sort((a, b) => a[0] - b[0]);
  // recién llegado: lo de cerca, de una
  const ya = lista[0][0] < 1.2,
    fin = performance.now() + (MOBILE ? 1 : 1.6);
  for (const [d, n, i, k] of lista) {
    const c = i + ',' + k;
    let t = RE_T[n].get(c);
    if (!t) {
      if (ya && d < 2.6) t = pedazo(n, i, k);
      else {
        if (!RE.cola || RE.cola.c !== n + c) RE.cola = { c: n + c, g: hacerPedazo(n, i, k) };
        do {
          const r = RE.cola.g.next();
          if (r.done) {
            guardarPedazo(n, c, (t = r.value));
            RE.cola = null;
          }
        } while (!t && performance.now() < fin);
      }
    }
    if (!t) return;
    subirPedazo(n, i, k, t);
    if (!ya && performance.now() > fin) return;
  }
});
MOTOR.luz(u => {
  if (!u.uReO) return;
  if (u.uRe) gl.uniform1i(u.uRe, RE.u[0]);
  if (u.uRf) gl.uniform1i(u.uRf, RE.u[1]);
  const m = q => ((q % 8192) + 8192) % 8192;
  gl.uniform4f(u.uReO, m(WR.x), m(WR.z), 0, MUNDO_P && RE.hay[0].size ? 1 : 0);
});
// ==================== el suelo, con relieve ====================
// Siete cuadrados uno adentro del otro, cada uno con casilleros del doble que el anterior: de 2 m al lado de uno a 128 m en el fondo.
// Cada cuadrado se corre de a saltos justos, así las lomas no tiemblan al caminar
const MALLA_R = (() => {
  const N = 48,
    hacer = hueco => {
      const V = [],
        I = [],
        id = (a, b) => (b + N / 2) * (N + 1) + a + N / 2;
      for (let b = -N / 2; b <= N / 2; b++) for (let a = -N / 2; a <= N / 2; a++) V.push(a, b);
      for (let b = -N / 2; b < N / 2; b++)
        for (let a = -N / 2; a < N / 2; a++) {
          // el hueco es un poco más chico que el cuadrado de adentro: se pisan, y ahí el de afuera va más abajo
          if (hueco && a >= -N / 4 + 1 && a < N / 4 - 1 && b >= -N / 4 + 1 && b < N / 4 - 1) continue;
          const q = [id(a, b), id(a + 1, b), id(a, b + 1), id(a + 1, b + 1)];
          (a + b) & 1 ? I.push(q[0], q[2], q[1], q[1], q[2], q[3]) : I.push(q[0], q[2], q[3], q[0], q[3], q[1]);
        }
      const v = vao(V, 2),
        e = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { v, n: I.length };
    };
  return [hacer(false), hacer(true)];
})();
const SUELO_R_VS = `#version 300 es
precision highp float;precision highp sampler2D;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec2 uC;/* 1200. (icaro busca estos dos) */uniform highp vec4 uGr,uGa;uniform highp vec3 uEye;out vec3 vW;out highp vec3 vNr;out highp vec4 vRe;
${GLSL_RE}
highp vec4 alto(highp vec2 w){highp float d=max(abs(w.x-uEye.x),abs(w.y-uEye.z)),k=smoothstep(300.,400.,d);if(k<=0.)return reN(w);highp vec4 l=reL(w);return k>=1.?l:mix(reN(w),l,k);}
void main(){highp vec2 w=uGr.xy+aP*uGr.z;highp vec4 h;
 // en el borde, los puntos del medio van a la mitad de sus vecinos: si no, quedarían rendijas con el cuadrado de afuera
 vec2 e=step(23.5,abs(aP)),im=mod(aP,2.);if(uGr.w>.5&&e.x>.5&&im.y>.5)h=(alto(w+vec2(0.,uGr.z))+alto(w-vec2(0.,uGr.z)))*.5;else if(uGr.w>.5&&e.y>.5&&im.x>.5)h=(alto(w+vec2(uGr.z,0.))+alto(w-vec2(uGr.z,0.)))*.5;else h=alto(w);
 float q=max(4.,uGr.z);vNr=vec3(alto(w-vec2(q,0.)).x-alto(w+vec2(q,0.)).x,2.*q,alto(w-vec2(0.,q)).x-alto(w+vec2(0.,q)).x);vRe=h;
 highp float y=h.x-.02,d=length(w-uEye.xz);
 // de lejos, el bosque se ve como una loma oscura
 y+=h.y*13.*smoothstep(150.,260.,d);
 // abajo del cuadrado de adentro, más hundido
 if(uGa.z>0.){highp vec2 g=abs(w-uGa.xy);if(max(g.x,g.y)<uGa.z-.01)y-=uGr.z*.5;}
 vW=vec3(w.x,y,w.y);gl_Position=uVP*vec4(vW,1.);}`;
{
  const que = 'uSunC*chSh(vW)*',
    liv = 'uSunC*(ch*';
  for (const n of ['suelo', 'suelo liviano'])
    MOTOR.shader(n, ({ vs, fs }) => {
      if (!vs.includes('uGr')) return {};
      const b = n === 'suelo' ? 'base*=chAo(vW)' : 'mediump float ch=1.;',
        c = n === 'suelo' ? 'base' : 'c',
        s = n === 'suelo' ? que : liv,
        f = n === 'suelo' ? 'float f=clamp((dist-24.)/(220.-24.),0.,1.);c=mix(c,hz(vW-uEye)*mix(1.,.86,f),f*.74);' : 'mediump float f=clamp((dist-24.)/196.,0.,1.);c=mix(c,hz(vW-uEye)*mix(1.,.86,f),f*.74);';
      for (const q of [b, s, f, 'if(uEye.y>8.)c=mix', 'in vec3 vW;']) if (!fs.includes(q)) throw new Error('relieve: no encontré ' + q);
      return {
        fs: fs
          .replace('in vec3 vW;', 'in vec3 vW;in highp vec3 vNr;in highp vec4 vRe;')
          // la roca de las laderas, la nieve de las puntas, y de lejos el color del bosque
          .replace(b, () => `highp vec3 nR=normalize(vNr);float alR=vW.y,roR=clamp(vRe.z+(vn(vW.xz*.11)-.5)*.7*step(.03,vRe.z)+(vn(vW.xz*.45)-.5)*.35*step(.03,vRe.z),0.,1.),niR=0.;
 if(dist>120.)${c}=mix(${c},vec3(.115,.165,.085)*(.8+.5*vn(vW.xz*.09)),vRe.y*smoothstep(120.,230.,dist)*.92);
 if(roR>.01){float e1=vn(vec2(vW.x*.35+vW.z*.2,vW.y*.9)),e2=vn(vec2(vW.x+vW.z,vW.y*1.6)*1.3)*.55+vn(vec2(vW.x-vW.z,vW.y*2.1)*4.3)*.45;e2=smoothstep(.2,.8,e2);${c}=mix(${c},mix(vec3(.37,.355,.335),vec3(.54,.52,.49),e1*.65+e2*.35)*(.82+.3*e2),smoothstep(.35,.62,roR));}
 niR=smoothstep(165.,205.,alR+(vn(vW.xz*.05)-.5)*60.)*smoothstep(.52,.72,nR.y+(vn(vW.xz*.3)-.5)*.2);${c}=mix(${c},vec3(.86,.89,.94),niR);
 float luR=clamp(dot(nR,uSun)/max(uSun.y,.2),.04,1.7);luR=mix(1.,luR,smoothstep(1.,.985,nR.y)*.9);
 ${b}`)
          .replace(s, () => (n === 'suelo' ? 'uSunC*luR*chSh(vW)*' : 'uSunC*luR*(ch*'))
          // la bruma: cerca, la de siempre; de lejos sigue de a poco, azulada, así las montañas quedan en capas
          .replace(f, () => `float f=clamp((dist-24.)/196.,0.,1.),fL=1.-exp(-max(dist-220.,0.)/2100.);vec3 hR=hz(vW-uEye);float aR=smoothstep(15.,80.,alR)*smoothstep(260.,700.,dist);c=mix(c,hR*mix(1.,.86,f),f*mix(.74,.16,aR));c=mix(c,hR*vec3(.80,.87,.98),fL*mix(.7,.22,aR));c=mix(c,hR,smoothstep(${(FIN_RE * 0.8).toFixed(1)},${(FIN_RE * 0.98).toFixed(1)},dist));`)
          .replace('if(uEye.y>8.)c=mix', 'if(false)c=mix'),
      };
    });
}
let P_SUELO_R = [];
MOTOR.reemplazar('suelo', antes => v => {
  if (!MUNDO_P || v.eye[1] > 1900 || !RE.hay[1].size) return antes(v);
  const l = liviano() ? 1 : 0,
    { p, u } = (P_SUELO_R[l] ||= l ? prog(SUELO_R_VS, GROUND_FS_LIV, 'suelo liviano') : prog(SUELO_R_VS, GROUND_FS, 'suelo'));
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNz, 2);
  gl.uniform1f(u.uT, v.t % 1000);
  let ant = [0, 0, 0];
  for (let k = 0; k < 7; k++) {
    const s = 2 << k,
      x = Math.round((v.eye[0] + WR.x) / (s * 2)) * s * 2 - WR.x,
      z = Math.round((v.eye[2] + WR.z) / (s * 2)) * s * 2 - WR.z,
      m = MALLA_R[k ? 1 : 0];
    // si todo el cuadrado queda atrás, no va
    gl.uniform4f(u.uGr, x, z, s, k < 6 ? 1 : 0);
    gl.uniform4f(u.uGa, ...ant, 0);
    gl.bindVertexArray(m.v);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    ant = [x, z, s * 24];
  }
  gl.bindVertexArray(null);
});
// ==================== los demás dibujos que apoyan en el suelo ====================
MOTOR.shader('pasto', ({ vs }) => {
  const a = 'highp float gy=plD>-plAn?plTerr(plD,bp.y):0.;';
  if (!vs.includes(a)) return {};
  return {
    vs: vs
      .replace(/void main\(\) ?\{/, m => GLSL_RE + m)
      .replace('vec4(bp.x, .3, bp.y, 1.)', 'vec4(bp.x, .3 + reH(bp), bp.y, 1.)')
      .replace(a, 'highp vec4 reG=uReO.w<.5?vec4(0.):reN(bp);if(reG.z>.12+.3*sd){gl_Position=vec4(2.,2.,2.,1.);return;}highp float gy=plD>-plAn?plTerr(plD,bp.y):reG.x,gyP=gy-reG.x;')
      .replaceAll('uPl.y - gy', 'uPl.y - gyP')
      .replace('length(vec3(bp.x, 0., bp.y) - uEyeP) * uPx', 'length(vec3(bp.x, gy, bp.y) - uEyeP) * uPx')
      .replace('smoothstep(22., 58., uEyeP.y)', 'smoothstep(22., 58., uEyeP.y - reH(uEyeP.xz))'),
  };
});
MOTOR.shader('pasto liviano', ({ vs }) => {
  const a = 'gl_Position=uVP*vec4(p,1.);',
    b = 'vec4(bp.x,.3,bp.y,1.)';
  if (!vs.includes(a) || !vs.includes(b)) return {};
  return { vs: vs.replace(/void main\(\) ?\{/, m => GLSL_RE + m).replace(b, 'vec4(bp.x,.3+reH(bp),bp.y,1.)').replace('smoothstep(16.,45.,uEyeL.y)', 'smoothstep(16.,45.,uEyeL.y-reH(uEyeL.xz))').replace(a, 'highp vec4 reG=uReO.w<.5?vec4(0.):reN(bp);if(reG.z>.3+.4*sd){gl_Position=vec4(2.,2.,2.,1.);return;}p.y+=reG.x;' + a) };
});
window.RELIEVE = { nat: (x, z) => alturaNat(x, z), en: relieve, get centro() { return ponerRelieve(), RE.centro; } };
MUNDO.alto = (x, z) => (MUNDO_P ? relieve(x + WR.x, z + WR.z) : 0);
// ==================== pisar, chocar y mirar ====================
{
  const { piso, natural } = AGUA,
    adentro = (x, z) => MUNDO_P && AGUA.costa(x, z) <= -AGUA.anchoEn(x, z);
  AGUA.relieve = (x, z) => (adentro(x, z) ? relieve(x, z) : 0);
  AGUA.piso = (x, z) => (adentro(x, z) ? relieve(x, z) : piso(x, z));
  AGUA.natural = (x, z) => (adentro(x, z) ? relieve(x, z) : natural(x, z));
  const antes = MUNDO.camaraMin;
  MUNDO.camaraMin = (x, z) => {
    const h = MUNDO_P ? AGUA.relieve(x + WR.x, z + WR.z) : 0;
    return h > 0.05 ? Math.max(antes(x, z), h + 0.35) : antes(x, z);
  };
  MOTOR.vista(c => {
    if (!MUNDO_P) return;
    c.fondo = Math.max(c.fondo, FIN_RE * 1.2);
    // la cámara de atrás no se mete adentro de una loma
    if (c.lejos < 0.1) return;
    const cp = Math.cos(c.pitch),
      x = c.j.P.x + c.j.WR.x,
      z = c.j.P.z + c.j.WR.z,
      y = c.j.P.y + (c.j.P.g || 0) + 1.52;
    for (let d = 0.6; d < c.lejos + 0.3; d += 0.6)
      if (y - Math.sin(c.pitch) * d < AGUA.piso(x - Math.sin(c.yaw) * cp * d, z + Math.cos(c.yaw) * cp * d) + 0.25) {
        c.lejos = Math.max(0.6, d - 0.6);
        break;
      }
  });
  // volando sin nada construido: la altura se cuenta desde el suelo que se tiene abajo (con algo construido lo hace Construir)
  let hv = null;
  MOTOR.cuando('paso', () => (hv = MUNDO_P && window.ICARO?.volando && !CONSTRUIR.algo() ? AGUA.relieve(P.x + WR.x, P.z + WR.z) : null), 19.4);
  MOTOR.cuando(
    'paso',
    () => {
      if (hv === null || !window.ICARO?.volando) return;
      const h = AGUA.relieve(P.x + WR.x, P.z + WR.z);
      P.y = Math.max(0, P.y + hv - h);
      P.g = h;
    },
    25.7,
  );
  // las laderas muy paradas no se suben: se resbala para el costado
  let ax = null,
    az = 0;
  MOTOR.cuando(
    'paso',
    () => {
      const x = P.x + WR.x,
        z = P.z + WR.z,
        l = ax === null ? 99 : Math.hypot(x - ax, z - az);
      if (MUNDO_P && l > 1e-4 && l < 1.5 && P.y < 0.4 && !window.ICARO?.volando && adentro(x, z)) {
        const h = AGUA.relieve(x, z);
        if ((h - AGUA.relieve(ax, az)) / l > 0.95) {
          const e = 0.8,
            gx = AGUA.relieve(x + e, z) - AGUA.relieve(x - e, z),
            gz = AGUA.relieve(x, z + e) - AGUA.relieve(x, z - e),
            g = Math.hypot(gx, gz);
          if (g / (2 * e) > 1.05) {
            const s = (((x - ax) * gx + (z - az) * gz) / (g * g)) * 0.94;
            if (s > 0) ((P.x -= gx * s), (P.z -= gz * s));
          }
        }
      }
      ax = P.x + WR.x;
      az = P.z + WR.z;
    },
    24.5,
  );
}
