
// ==================== el relieve: lomas y montañas ====================
// Todo sale de una sola pregunta: ¿a qué altura está el suelo acá? alturaNat(x, z), en metros arriba del pasto de siempre. Sale del lugar del
// planeta y de un azar fijo: no se guarda ni se manda nada, y los que juegan juntos ven lo mismo. La costa sigue plana, y alrededor de lo
// construido el suelo queda a la altura del piso de lo construido.
// Las alturas se calculan en puntos cada 4 m (cerca) y cada 32 m (lejos). La placa y las piernas leen los mismos: en el medio van derecho
const RE = { P: [4, 32], N: 8, L: 32, u: [26, 28], t: [], hay: [new Map(), new Map()], v: 0, de: null, cola: null, centro: null },
  RE_T = [new Map(), new Map()], // pedazos de 32 x 32 puntos: [altura, bosque, roca, hondo]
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
let hondoR = 0.5; // la última cuenta: 0 en el fondo de un barranco, 1 arriba de un filo
const FILOS_R = [[640, 30, 0.62], [320, 31, 0.34], [160, 32, 0.24], [80, 33, 0.12], [40, 38, 0.055]]; // [tamaño, azar, cuánto]
function alturaNat(x, z, lejos) {
  if (enL(x)) return (hondoR = 0.5), alturaLuna(x, z);
  const D = -costaLejos(x, z) - 56,
    d = lejos ? D : Math.min(D + 30, -AGUA.costa(x, z) - AGUA.anchoEn(x, z));
  if (d < 12) return (hondoR = 0.5), 0;
  const [lon, lat] = aPlaneta(x, z),
    n = (l, k) => ruB(lon, lat, l, k),
    costa = suaveR(12, 95, d);
  // lomas suaves, y cada tanto una más alta
  let h = Math.max(0, n(320, 21) - 0.28) * 13 + n(160, 22) * 5 * n(640, 23) + (n(80, 24) - 0.5) * 2.6 + (n(40, 25) - 0.5) * 0.9 + suaveR(0.72, 0.95, n(320, 26)) * 13;
  h = Math.max(0, h) * costa;
  // montañas, tierra adentro
  hondoR = 0.5;
  const m = montesEn(x, z, D, n);
  if (m > 0) {
    const c = RE.centro,
      N = (l, k, X, Z) => ruB(lon + X, lat + Z, l, k),
      // todo va torcido: derecho, el azar se notaba en redondeles
      tx = (n(320, 34) - 0.5) * 220 + (n(80, 35) - 0.5) * 46,
      tz = (n(320, 36) - 0.5) * 220 + (n(80, 37) - 0.5) * 46,
      filo = v => 1 - Math.abs(v * 2 - 1);
    // los filos: grandes, y arriba de ellos otros más chicos. En los barrancos, el terreno queda liso
    let r = 0,
      w = 1;
    for (const [l, k, a] of FILOS_R) {
      if (lejos && l < 80) break;
      const s = filo(N(l, k, tx, tz)) ** 2 * w;
      w = Math.min(1, 0.25 + s * 1.6);
      r += s * a;
    }
    // la montaña del campamento: un pico, y las aristas que bajan de él para todos lados
    let E = 0,
      esp = 0,
      muro = 0;
    if (c) {
      const dx = x - c.x + tx * 0.45,
        dz = z - c.z + tz * 0.45,
        q = Math.hypot(dx, dz);
      E = Math.max(0, 1 - q / c.r / 0.84);
      if (E > 0 && q > 1) {
        const u = dx / q,
          v = dz / q,
          a = filo(N(320, 40, c.x - x + u * 430 + q * 0.16, c.z - z + v * 430)),
          b = filo(N(160, 41, c.x - x + u * 470, c.z - z + v * 470 + q * 0.22));
        esp = ((a * a - 0.42) * 100 + (b * b - 0.4) * 50) * suaveR(45, 230, q) * Math.min(1, E * 2.6) * (1 - 0.35 * E);
        // el murallón: una pared de piedra que da toda la vuelta. A la cima se llega escalando
        const w0 = 0.5 + (n(160, 46) - 0.5) * 0.16;
        muro = 34 * suaveR(-0.017, 0.017, E - w0);
      }
    }
    h += m * 14 + m * m * (r * (150 - 60 * E) + E ** 1.4 * (95 + 160 * filo(n(320, 45)) * (0.4 + 0.6 * E) + 60 * E)) + esp * m + muro;
    // paredones de piedra, cortados a cada rato para que haya por dónde subir
    const p = h / 44 + n(320, 42) * 2.2 + n(80, 44) * 0.7,
      f = p - Math.floor(p);
    h = Math.max(0, h + (suaveR(0.36, 0.62, f) - f) * 18.5 * suaveR(0.3, 0.6, m) * suaveR(0.46, 0.7, n(160, 43)));
    hondoR = 0.5 + (clamp(r * 0.75 + esp / 110 + 0.12, 0, 1) - 0.5) * Math.min(1, m * 3);
  }
  return h;
}
// cuánto de montaña tiene un lugar, de 0 a 1
function montesEn(x, z, D, n) {
  let m = suaveR(0.52, 0.68, n(2560, 27) * 0.65 + n(640, 28) * 0.35) * suaveR(180, 700, D);
  const c = RE.centro;
  if (c) m = Math.max(m, suaveR(1, 0.15, Math.hypot(x - c.x, z - c.z) / c.r + (n(320, 29) - 0.5) * 0.5) * suaveR(60, 300, D));
  return m;
}
// ---- lo construido manda: alrededor, el suelo queda a su altura, y de ahí sale una pendiente ----
let OBRA_R = new Map(), // casillero de 4 m -> [distancia, altura]
  OBRA_M = new Map(), // punto de la grilla de 4 m -> altura: los pisos al aire libre arriba de la montaña
  obrasDe = '';
const RADIO_O = 13;
function obrasRelieve(lista) {
  const S = new Map(),
    M = new Map(),
    H = CONSTRUIR.altura, // de piso a piso
    sumar = (x, z, y, piso) => {
      if (AGUA.costa(x, z) > -40) return;
      // En la montaña no se aplana alrededor: la casa queda metida en la roca. Adentro de los cuartos la roca no se dibuja ni se pisa, y para
      // un piso al aire libre se excava justo lo que ocupa
      const nat = alturaNat(x + 0.5, z + 0.5);
      if (nat > 13) {
        if (!piso || CONSTRUIR.cuarto(x + 0.5, z + 0.5, y)) return;
        for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const i = Math.floor(x / 4) + a,
            k = Math.floor(z / 4) + b,
            c = i + ',' + k,
            t = alturaNat(i * 4, k * 4);
          // si el piso queda en el aire, la tierra sube nada más que un poco
          if (t > y - 0.25 || y - t < 1.8) M.set(c, Math.min(M.get(c) ?? 1e9, y - 0.25));
        }
        return;
      }
      const k = Math.floor(x / 4) + ',' + Math.floor(z / 4);
      if (!S.has(k) || S.get(k) > y) S.set(k, y);
    };
  for (const [k, v] of lista) {
    const q = k.split('|');
    // un mueble apoyado en una loma no la aplana: solo los que ya estaban, a la altura del pasto de antes
    if (q[0] === 'm') {
      if (+v[1] === 0 && Math.abs(+v[3]) < 0.25 && !SUELTO_B.test(v[0])) sumar(+v[2], +v[4], 0);
    } else if (q[0] === 't') {
      for (let x = +q[2]; x <= +q[4]; x += 3) for (let z = +q[3]; z <= +q[5]; z += 3) sumar(x, z, Math.max(0, +q[1]) * H);
    } else if (q.length >= 4 && isFinite(+q[1]) && isFinite(+q[2]) && isFinite(+q[3]) && +q[1] >= 0) sumar(+q[2], +q[3], +q[1] * H, q[0] === 's' || q[0] === 'e' || q[0] === 'q');
  }
  const de = [...S].map(q => q.join()).sort().join(';') + '#' + [...M].map(q => q.join()).sort().join(';');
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
  const antes = OBRA_R,
    antesM = OBRA_M;
  OBRA_R = O;
  OBRA_M = M;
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
  for (const [A, B] of [[antesM, M], [M, antesM]])
    for (const [k, y] of A) {
      if (B.get(k) === y) continue;
      const [i, j] = k.split(',').map(Number);
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) toca.add(Math.floor((i + a) / RE.L) + ',' + Math.floor((j + b) / RE.L));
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
  if (OBRA_M.size) {
    const y = OBRA_M.get(Math.round(x / 4) + ',' + Math.round(z / 4));
    if (y !== undefined) return y;
  }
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
    O = new Float32Array((L + 1) * (L + 1)),
    T = new Float32Array(L * L * 4);
  for (let b = 0; b <= L; b++) {
    for (let a = 0; a <= L; a++) ((A[b * (L + 1) + a] = f((i * L + a) * P, (k * L + b) * P)), (O[b * (L + 1) + a] = hondoR));
    if (b & 1) yield null;
  }
  for (let b = 0; b < L; b++) {
    for (let a = 0; a < L; a++) {
      const o = b * (L + 1) + a,
        h = A[o],
        x = (i * L + a) * P,
        z = (k * L + b) * P,
        s = Math.hypot(A[o + 1] - h, A[o + L + 1] - h) / P;
      T.set([h, n ? (h > 0.5 ? bosqueEn(x, z) : 0) : 0, clamp((s - 0.62) / 0.3, 0, 1) + clamp((h - 125) / 130, 0, 1) * 0.75, O[o]], (b * L + a) * 4);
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
// uReC: construyendo en la montaña, lo que está más alto que el piso elegido se rebaja, así se ve la obra. [x, z, hasta dónde, altura]
const GLSL_RE = `uniform highp sampler2D uRe,uRf;uniform highp vec4 uReO,uReC;
highp vec4 reN0(highp vec2 w){highp vec2 q=(w+uReO.xy)*.25,i=floor(q),f=q-i;ivec2 c=ivec2(i);return mix(mix(texelFetch(uRe,c&255,0),texelFetch(uRe,(c+ivec2(1,0))&255,0),f.x),mix(texelFetch(uRe,(c+ivec2(0,1))&255,0),texelFetch(uRe,(c+1)&255,0),f.x),f.y);}
highp vec4 reL(highp vec2 w){highp vec2 q=(w+uReO.xy)*.03125,i=floor(q),f=q-i;ivec2 c=ivec2(i);return mix(mix(texelFetch(uRf,c&255,0),texelFetch(uRf,(c+ivec2(1,0))&255,0),f.x),mix(texelFetch(uRf,(c+ivec2(0,1))&255,0),texelFetch(uRf,(c+1)&255,0),f.x),f.y);}
highp vec4 reN(highp vec2 w){highp vec4 v=reN0(w);if(uReC.z>0.&&max(abs(w.x-uReC.x),abs(w.y-uReC.y))<uReC.z&&v.x>uReC.w){v.x=uReC.w;v.z=1.;}return v;}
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
  const O = MUNDO_P && CONSTRUIR.obra();
  RE.corte = O && O.n > 0 ? [Math.round(O.x / 8) * 8, Math.round(O.z / 8) * 8, O.y - 0.06] : null;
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
  if (u.uReC) gl.uniform4f(u.uReC, ...(RE.corte ? [RE.corte[0] - WR.x, RE.corte[1] - WR.z, 46, RE.corte[2]] : [0, 0, 0, 0]));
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
precision highp float;precision highp sampler2D;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec2 uC;/* 1200. (icaro busca estos dos) */uniform highp vec4 uGr,uGa;uniform highp vec3 uEye;out vec3 vW;out highp vec3 vNr;out highp vec4 vRe;flat out float vAi;
${GLSL_RE}
highp vec4 alto(highp vec2 w){highp float d=max(abs(w.x-uEye.x),abs(w.y-uEye.z)),k=smoothstep(300.,400.,d);if(d<100.)return reN(w);highp vec4 l=reL(w),n;if(k>=1.)return l;n=mix(reN(w),l,k);n.y=l.y;return n;} // el bosque lejano (y) solo está en la foto grande
void main(){highp vec2 w=uGr.xy+aP*uGr.z;highp vec4 h;
 // en el borde, los puntos del medio van a la mitad de sus vecinos: si no, quedarían rendijas con el cuadrado de afuera
 vec2 e=step(23.5,abs(aP)),im=mod(aP,2.);if(uGr.w>.5&&e.x>.5&&im.y>.5)h=(alto(w+vec2(0.,uGr.z))+alto(w-vec2(0.,uGr.z)))*.5;else if(uGr.w>.5&&e.y>.5&&im.x>.5)h=(alto(w+vec2(uGr.z,0.))+alto(w-vec2(uGr.z,0.)))*.5;else h=alto(w);
 float q=max(4.,uGr.z);vNr=vec3(alto(w-vec2(q,0.)).x-alto(w+vec2(q,0.)).x,2.*q,alto(w-vec2(0.,q)).x-alto(w+vec2(0.,q)).x);vRe=h;vAi=uReO.w<.5?0.:smoothstep(25.,100.,uEye.y-reH(uEye.xz));
 highp float y=h.x-.02,d=length(w-uEye.xz);
 // de lejos, el bosque se ve como una loma oscura
 y+=h.y*13.*smoothstep(150.,260.,d);
 // abajo del cuadrado de adentro, más hundido
 if(uGa.z>0.){highp vec2 g=abs(w-uGa.xy);if(max(g.x,g.y)<uGa.z-.01)y-=uGr.z*.5;}
 vW=vec3(w.x,y,w.y);gl_Position=uVP*vec4(vW,1.);}`;
// abajo de la arena no hay tierra. Se descartaba punto por punto, y costaba tanto como dibujarla: los pedazos que caen enteros en la playa no se mandan
if (window.AGUA?.glsl)
  MOTOR.shader('suelo', ({ vs, fs }) =>
    vs.includes('uGr') && !vs.includes('plCosta')
      ? { fs, vs: vs.replace('void main()', () => AGUA.glsl.forma + 'void main()').replace(/gl_Position=uVP\*vec4\(vW,1\.\);\}\s*$/, 'gl_Position=uVP*vec4(vW,1.);if(uGr.z<20.&&d<900.&&plCosta(w)>-plAn+1.+uGr.z*2.2)gl_Position=vec4(2.,2.,2.,1.);}') }
      : {},
  );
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
          .replace('in vec3 vW;', 'in vec3 vW;in highp vec3 vNr;in highp vec4 vRe;flat in float vAi;uniform highp sampler2DArray uHu;uniform highp vec3 uHc;')
          // en lo parado, el dibujo de la piedra va de costado: visto desde arriba quedaba estirado y borroso
          .replace(/void main\(\) ?\{/, m => 'float triR(highp vec3 p,vec2 w,float k){float a=w.x<1.?vn(p.xz*k):0.;if(w.x<=0.)return a;return mix(a,mix(vn(p.xy*k),vn(p.zy*k),w.y),w.x);}\n' + m)
          // la roca de las laderas, la nieve de las puntas, y de lejos el color del bosque
          .replace(b, () => `highp vec3 nR=normalize(vNr);float alR=vW.y,hoR=vRe.w,niR=0.,reR=0.;highp vec2 xR=vW.xz;
 if(dist>120.)${c}=mix(${c},vec3(.115,.165,.085)*(.35+.5*vn(xR*.09)+.9*smoothstep(.25,.75,vn(xR*.21))),vRe.y*smoothstep(120.,230.,dist)*.92);
 ${c}*=1.+(hoR-.5)*.55;
 if(vRe.z>.02||alR>85.){
  // lo fino solo cerca: de lejos titilaría
  vec2 wR=vec2(1.-smoothstep(.74,.90,nR.y),smoothstep(.35,.65,nR.x*nR.x/max(1e-4,1.-nR.y*nR.y)));
  float k1=1.-smoothstep(30.,90.,dist),k2=1.-smoothstep(8.,28.,dist),f0=vn(xR*.11),f1=triR(vW,wR,.45),f2=triR(vW,wR,1.7),f3=mix(.5,triR(vW,wR,5.)*.6+triR(vW,wR,13.)*.4,k2);
  float ma=vRe.z+(f0-.5)*.6+(f1-.5)*.4+(f2-.5)*.45*k1+(f3-.5)*.3*k2,roR=smoothstep(.43,.55,ma)*step(.02,vRe.z);
  highp vec2 b1=vec2(vn((xR+vec2(3.5,0.))*.11)-f0,vn((xR+vec2(0.,3.5))*.11)-f0),b2=vec2(triR(vW+vec3(.3,.12,0.),wR,1.7)-f2,triR(vW+vec3(0.,.12,.3),wR,1.7)-f2)*k1+vec2(triR(vW+vec3(.09,.04,0.),wR,5.)-triR(vW,wR,5.),triR(vW+vec3(0.,.04,.09),wR,5.)-triR(vW,wR,5.))*k2*.8;float g0=vn(xR*.03);b1+=vec2(vn((xR+vec2(13.,0.))*.03)-g0,vn((xR+vec2(0.,13.))*.03)-g0)*mix(.9,2.,smoothstep(120.,400.,dist));
  // las capas de la piedra: franjas a lo largo de la ladera, grietas, y vetas que bajan
  float sy=alR+(vn(xR*.03)-.5)*26.+(f1-.5)*2.6,k4=1.-smoothstep(150.,450.,dist),c1=mix(vn(vec2(sy*.045,3.5)),smoothstep(.25,.75,vn(vec2(sy*.17,3.5))),k4*.75),c2=mix(.5,vn(vec2(sy*.75,9.5)),k4),ve=vn(vec2((xR.x+xR.y)*.45,alR*.06)),gr=smoothstep(.0,.06,abs(vn(vec2(xR.x*.7+xR.y*.4,sy*.55))-.5)+max(0.,f2-.42)*.5);
  vec3 pi=mix(vec3(.34,.325,.315),vec3(.68,.645,.59),c1*.42+c2*.12+ve*.14+f1*.32);pi=mix(pi,vec3(.46,.37,.28),smoothstep(.55,.85,vn(vec2(sy*.09,21.5)))*.4);
  float k5=1.-smoothstep(3.,10.,dist);if(k5>0.){float q1=triR(vW,wR,27.),q2=triR(vW+vec3(9.),wR,3.1),q3=triR(vW+vec3(3.),wR,8.);pi*=1.+k5*((q1-.5)*.55+(smoothstep(.35,.6,q3)-.6)*.28)*(1.)-k5*.42*(1.-smoothstep(.0,.045,abs(q2-.5)))*smoothstep(.4,.6,q3);}
  pi*=mix(1.,mix(.55,1.,gr),k4*(.35+.65*k1))*(1.+(f2-.5)*.7*k1+(f3-.5)*.9*k2)*mix(.55,1.25,hoR);
  // antes de la nieve, pasto de altura: seco y ralo, así no pasa de golpe del verde al blanco
  ${c}=mix(${c},vec3(.36,.335,.235)*(.72+.35*f1+.3*(f2-.5)*k1),smoothstep(85.,165.,alR+(f0-.5)*50.)*.85);
  // la nieve se junta en los barrancos y no se agarra en lo parado. Empieza en manchones sueltos y se va cerrando de a poco
  float az=(vn(xR*.05)-.5)*.75+(f0-.5)*.75+(f1-.5)*.6+(f2-.5)*.45*k1+(f3-.5)*.3*k2,nn=(alR+(1.-hoR)*80.-190.)/95.+az,pa=(nR.y-.60)/.13+az*.9;
  niR=smoothstep(-.10,.30,nn)*smoothstep(-.35,.35,pa);
  // el viento la deja en ondas
  highp vec2 vi=vec2(dot(xR,vec2(.8,.6)),dot(xR,vec2(-.6,.8)));float o1=vn(vec2(vi.x*.9,vi.y*.22)),o2=vn(vec2((vi.x+.4)*.9,vi.y*.22)),k3=1.-smoothstep(25.,70.,dist);
  vec3 ni=mix(vec3(.70,.77,.88),vec3(.93,.95,.98),clamp(.25+f0*.4+(o1-.5)*.6*k3+hoR*.45,0.,1.))*(1.+(f3-.5)*.12*k2);
  // las pisadas: el mismo mapa que usa la arena (playa.js). r: qué tan hundida, b: el bordecito que se levanta
  highp vec2 hu=vec2(0.);
  if(uHc.z>.5&&dist<30.&&niR>.01){highp vec2 kH=abs(xR-uHc.xy);float bH=(1.-smoothstep(14.,15.8,max(kH.x,kH.y)))*(1.-smoothstep(18.,30.,dist));
   if(bH>0.){highp vec2 qH=xR/32.;const float tH=.0014;vec2 h0=textureLod(uHu,vec3(qH,0.),0.).rb*bH,a=textureLod(uHu,vec3(qH+vec2(tH,0.),0.),0.).rb-textureLod(uHu,vec3(qH-vec2(tH,0.),0.),0.).rb,e=textureLod(uHu,vec3(qH+vec2(0.,tH),0.),0.).rb-textureLod(uHu,vec3(qH-vec2(0.,tH),0.),0.).rb,pH=vec2(-.085,.035)*bH/(2.*tH*32.);
    hu=vec2(dot(a,pH),dot(e,pH));ni*=mix(vec3(1.),vec3(.66,.72,.83),h0.x);}}
  reR=max(roR,niR);${c}=mix(mix(${c},pi,roR),ni,niR);
  nR=normalize(nR-vec3(b1.x,0.,b1.y)*mix(1.5,.8,niR)*max(roR,niR)-vec3(b2.x,0.,b2.y)*1.5*roR*(1.-niR)-vec3(.8,0.,.6)*(o2-o1)*.9*niR*k3-vec3(hu.x,0.,hu.y)*niR);}
 float luR=clamp(dot(nR,uSun)/max(uSun.y,.2),.16,1.7);luR=mix(1.,luR,smoothstep(1.,.985,nR.y)*.9);
 ${b}`)
          .replace(s, () => (n === 'suelo' ? 'uSunC*luR*chSh(vW)*' : 'uSunC*luR*(ch*'))
          // la bruma: cerca, la de siempre; de lejos sigue de a poco, azulada, así las montañas quedan en capas
          .replace(f, () => `float f=clamp((dist-24.)/196.,0.,1.),fL=1.-exp(-max(dist-220.,0.)/2100.);vec3 hR=hz(vW-uEye);float aR=smoothstep(15.,80.,alR)*smoothstep(260.,700.,dist);c=mix(c,hR*mix(1.,.86,f),f*mix(.74,.10,aR)*(1.-.62*vAi));c=mix(c,hR*vec3(.80,.87,.98),fL*mix(.7,.15,aR)*(1.-.3*vAi));c=mix(c,hR,smoothstep(${(FIN_RE * 0.8).toFixed(1)},${(FIN_RE * 0.98).toFixed(1)},dist));`)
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
  // ¿hay nieve? Es la cuenta del dibujo sin el azar fino, tirando a que sí: lo que no es nieve no muestra la marca
  // el polvo de la luna marca las pisadas igual
  AGUA.nieve = (x, z) => MUNDO_P && (enL(x) || adentro(x, z)) && (enL(x) || (relieve(x, z) + (1 - relieve(x, z, 3)) * 80 - 190) / 95 > -0.9);
  // ¿está más abajo que la montaña? (en un cuarto metido en la roca)
  const enCueva = () => casa.P.g > 1 && CONSTRUIR.algo() && casa.P.g < relieve(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z) - 0.5;
  MOTOR.cuando('paso', () => (RE.pisaba = casa.P.g), 19.6);
  AGUA.relieve = (x, z) => (adentro(x, z) ? relieve(x, z) : 0);
  AGUA.piso = (x, z) => (adentro(x, z) ? relieve(x, z) : piso(x, z));
  AGUA.natural = (x, z) => (adentro(x, z) ? relieve(x, z) : natural(x, z));
  const antes = MUNDO.camaraMin;
  MUNDO.camaraMin = (x, z) => {
    const h = MUNDO_P ? AGUA.relieve(x + WR.x, z + WR.z) : 0;
    return h > 0.05 && !enCueva() ? Math.max(antes(x, z), h + 0.35) : antes(x, z);
  };
  MOTOR.vista(c => {
    if (!MUNDO_P) return;
    c.fondo = Math.max(c.fondo, FIN_RE * 1.2);
  });
  // la cámara de atrás no se mete adentro de una loma. Va última, con la misma cuenta que hace el motor (también el corrimiento al hombro)
  const LEJOS_R = new WeakMap(),
    SUBE_R = new WeakMap();
  MOTOR._sumar(MOTOR.vistas, { orden: 95, fn: c => {
    if (!MUNDO_P || c.lejos < 0.1 || enCueva() || (RE.camara && c.j === casa)) return; // escalando, de eso se ocupa 51-escalar
    const j = c.j,
      cp = Math.cos(c.pitch),
      F = [Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp],
      R = [Math.cos(c.yaw), Math.sin(c.yaw)],
      x = j.P.x + j.WR.x,
      z = j.P.z + j.WR.z,
      y = j.P.y + (j.P.g || 0) + 1.52;
    let l = c.lejos,
      sube = 0;
    if (AGUA.piso(x, z) > 0.3 || AGUA.piso(x - F[0] * l, z - F[2] * l) > 0.3) {
      // cuánto tendría que subir para que a tantos metros no toque nada, ella ni los costados de lo que muestra
      for (let k = 0, d = 0.2; ; d += 0.2) {
        const e = Math.min(d, c.lejos),
          s = Math.min(1, e / 2) * 0.42,
          X = x - F[0] * e + R[0] * s,
          Z = z - F[2] * e + R[1] * s,
          h = Math.max(AGUA.piso(X, Z), AGUA.piso(X + R[0] * 0.35, Z + R[1] * 0.35), AGUA.piso(X - R[0] * 0.35, Z - R[1] * 0.35), AGUA.piso(X - F[0] * 0.35, Z - F[2] * 0.35)) + 0.3 - (y - F[1] * e);
        k = Math.max(k, h / e);
        if (k > 0.32) {
          l = Math.max(0.02, e - 0.2);
          break;
        }
        sube = k * e;
        if (d >= c.lejos) break;
      }
    }
    const v = SUBE_R.get(j) || 0,
      w = sube > v ? sube : v + (sube - v) * 0.12;
    SUBE_R.set(j, w);
    if (w > 0.01) c.mover = (c.mover || [0, 0, 0]).map((q, i) => (i === 1 ? q + w : q));
    const a = LEJOS_R.get(j) ?? l,
      n = l < a ? l : a + (l - a) * 0.12;
    LEJOS_R.set(j, n);
    c.lejos = Math.min(c.lejos, n);
    // pegada a la espalda, el cuerpo taparía todo: así el motor no lo dibuja
    if (n < 1.3) j.CAM.c = Math.min(j.CAM.c, 0.7);
  } });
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
      if (MUNDO_P && l > 1e-4 && l < 1.5 && P.y < 0.4 && Math.abs((RE.pisaba ?? 0) - AGUA.relieve(ax, az)) < 0.7 && !window.ICARO?.volando && adentro(x, z)) {
        const h = AGUA.relieve(x, z);
        // lo muy parado no se sube caminando, tampoco en zigzag: para eso está escalar
        if (!casa.paso && h > AGUA.relieve(ax, az)) {
          const e = 0.8,
            gx = AGUA.relieve(x + e, z) - AGUA.relieve(x - e, z),
            gz = AGUA.relieve(x, z + e) - AGUA.relieve(x, z - e),
            g = Math.hypot(gx, gz);
          if (g / (2 * e) > 1.05) {
            const s = ((x - ax) * gx + (z - az) * gz) / (g * g);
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
