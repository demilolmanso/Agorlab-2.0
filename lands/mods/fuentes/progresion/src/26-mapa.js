
// ==================== el planeta ====================
// Cada partida nueva es un planeta pintado a mano. Es mil veces más chico que la Tierra: 40.960 m de vuelta y 20.480 m de polo a polo.
// Lo pintado son 512 x 256 casilleros de 80 m (tierra o agua). De ahí sale a cuánto está la orilla en cada lugar, con recovecos.
// Para caminar es un mapa plano que se repite; desde el espacio se ve redondo.
// Lugar en el planeta: [lon, lat] en metros. lon va de 0 a 40960 y da la vuelta; lat va de -10240 (polo norte) a 10240
const PL = { AN: 512, AL: 256, C: 80, VUELTA: 40960, POLO: 10240, R: 40960 / (2 * Math.PI) },
  TOPE_LAT = 238 / 256; // más cerca de los polos siempre es mar
// ---- guardar lo pintado: cuántos casilleros seguidos hay de cada cosa, empezando por agua ----
function apretar(m) {
  const b = [];
  let v = 0,
    n = 0;
  const soltar = () => {
    while (n > 127) {
      b.push((n & 127) | 128);
      n >>>= 7;
    }
    b.push(n);
  };
  for (let i = 0; i < m.length; i++) {
    if (m[i] === v) n++;
    else {
      soltar();
      v = m[i];
      n = 1;
    }
  }
  soltar();
  let s = '';
  for (const c of b) s += String.fromCharCode(c);
  return btoa(s);
}
function estirar(t) {
  const s = atob(t),
    m = new Uint8Array(PL.AN * PL.AL);
  let i = 0,
    v = 0;
  for (let k = 0; k < s.length; v ^= 1) {
    let n = 0,
      d = 0,
      c;
    do {
      c = s.charCodeAt(k++);
      n += (c & 127) * 2 ** d;
      d += 7;
    } while (c & 128 && k < s.length);
    if (v) m.fill(1, i, Math.min(m.length, i + n));
    i += n;
  }
  return m;
}
// ---- a cuántos casilleros está la orilla: positivo en el mar, negativo en la tierra ----
const distancias = (() => {
  const { AN, AL } = PL,
    M = AN * 2, // media vuelta de más de cada lado, porque el mapa da la vuelta
    f = new Float32Array(M),
    d = new Float32Array(M),
    v = new Int32Array(M),
    z = new Float32Array(M + 1);
  // la cuenta de Felzenszwalb: distancia al cuadrado, primero por columnas y después por filas
  function una(n) {
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
      } while (s <= z[k] && --k > -1);
      v[++k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) ** 2 + f[v[k]];
    }
  }
  const hasta = (m, que) => {
    const o = new Float32Array(AN * AL);
    for (let x = 0; x < AN; x++) {
      for (let y = 0; y < AL; y++) f[y] = m[y * AN + x] === que ? 0 : 1e7;
      una(AL);
      for (let y = 0; y < AL; y++) o[y * AN + x] = d[y];
    }
    for (let y = 0; y < AL; y++) {
      for (let x = 0; x < M; x++) f[x] = o[y * AN + ((x + AN / 2) % AN)];
      una(M);
      for (let x = 0; x < AN; x++) o[y * AN + x] = d[AN / 2 + x];
    }
    return o;
  };
  return m => {
    const a = hasta(m, 1),
      b = hasta(m, 0),
      s = new Float32Array(AN * AL);
    for (let i = 0; i < s.length; i++) s[i] = Math.min(m[i] ? 0.5 - Math.sqrt(b[i]) : Math.sqrt(a[i]) - 0.5, 300);
    return s;
  };
})();
// ---- los recovecos: tres mantas de azar, que en la vuelta entera entran justas ----
const MANTAS = (() => {
  let q = 77;
  const az = () => (q = (q * 48271) % 2147483647) / 2147483647;
  return [
    [2048, 95],
    [512, 40],
    [160, 8],
  ].map(([lado, fuerza]) => {
    const w = PL.VUELTA / lado,
      h = PL.VUELTA / 2 / lado + 2;
    return { lado, fuerza, w, h, t: Float32Array.from({ length: w * h }, () => az() * 2 - 1) };
  });
})();
function manta(m, x, y) {
  x = x / m.lado;
  y = Math.max(0, (y + PL.POLO) / m.lado);
  let i = Math.floor(x),
    k = Math.floor(y),
    a = x - i,
    b = y - k;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  i = ((i % m.w) + m.w) % m.w;
  k = Math.min(k, m.h - 2);
  const j = (i + 1) % m.w,
    t = m.t,
    p = k * m.w,
    r = p + m.w;
  return (t[p + i] * (1 - a) + t[p + j] * a) * (1 - b) + (t[r + i] * (1 - a) + t[r + j] * a) * b;
}
// un planeta para preguntarle cosas. en(lon, lat): metros hasta la orilla
function hacerPlaneta(m) {
  const { AN, AL, C: c } = PL,
    S = distancias(m);
  function en(lon, lat, fino = true) {
    // suavizado con los nueve casilleros de alrededor: sin esquinas
    const u = lon / c,
      v = (lat + PL.POLO) / c,
      i = Math.floor(u),
      k = Math.floor(v),
      a = u - i,
      b = v - k,
      a0 = ((1 - a) * (1 - a)) / 2,
      a2 = (a * a) / 2,
      a1 = 1 - a0 - a2,
      b0 = ((1 - b) * (1 - b)) / 2,
      b2 = (b * b) / 2,
      x1 = ((i % AN) + AN) % AN,
      x0 = x1 ? x1 - 1 : AN - 1,
      x2 = x1 === AN - 1 ? 0 : x1 + 1,
      f0 = Math.max(0, Math.min(AL - 1, k - 1)) * AN,
      f1 = Math.max(0, Math.min(AL - 1, k)) * AN,
      f2 = Math.max(0, Math.min(AL - 1, k + 1)) * AN;
    let s =
      (S[f0 + x0] * a0 + S[f0 + x1] * a1 + S[f0 + x2] * a2) * b0 +
      (S[f1 + x0] * a0 + S[f1 + x1] * a1 + S[f1 + x2] * a2) * (1 - b0 - b2) +
      (S[f2 + x0] * a0 + S[f2 + x1] * a1 + S[f2 + x2] * a2) * b2;
    s = s * c + manta(MANTAS[0], lon, lat) * MANTAS[0].fuerza + manta(MANTAS[1], lon, lat) * MANTAS[1].fuerza;
    return fino ? s + manta(MANTAS[2], lon, lat) * MANTAS[2].fuerza : s;
  }
  return { m, S, en, arena: (lon, lat) => 56 + 13 * manta(MANTAS[1], lon + 9000, lat) };
}
// la costa más parecida a la que hace falta para el campamento, cerca de donde se tocó: el mar para un lado parejo, y bastante derecha.
// Devuelve { lon, lat, k }: el lugar de la orilla, y para qué lado queda el mar (0 este, 1 sur, 2 oeste, 3 norte)
const RUMBOS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
function buscarCosta(pl, lon, lat) {
  const { AN, AL, C: c } = PL,
    ci = Math.floor(lon / c),
    ck = Math.floor((lat + PL.POLO) / c);
  for (const radio of [14, 40, 130, 400]) {
    let mejor = null;
    const paso = radio > 100 ? 3 : 1;
    for (let k = Math.max(16, ck - radio); k <= Math.min(AL - 17, ck + radio); k += paso)
      for (let i = -Math.min(radio, AN / 2); i < Math.min(radio, AN / 2); i += paso) {
        const col = (((ci + i) % AN) + AN) % AN;
        if (Math.abs(pl.S[k * AN + col]) > 1.6) continue;
        let x = (col + 0.5) * c,
          y = (k + 0.5) * c - PL.POLO,
          nx = 0,
          ny = 0;
        for (let n = 0; n < 3; n++) {
          nx = pl.en(x + 110, y) - pl.en(x - 110, y);
          ny = pl.en(x, y + 110) - pl.en(x, y - 110);
          const l = Math.hypot(nx, ny) || 1;
          nx /= l;
          ny /= l;
          const d = pl.en(x, y);
          x -= nx * d;
          y -= ny * d;
        }
        let g = 0;
        for (let q = 1; q < 4; q++) if (nx * RUMBOS[q][0] + ny * RUMBOS[q][1] > nx * RUMBOS[g][0] + ny * RUMBOS[g][1]) g = q;
        const [rx, ry] = RUMBOS[g],
          torcida = 1 - (nx * rx + ny * ry),
          // a los costados tiene que seguir siendo orilla; para adentro, tierra; para afuera, mar
          curva = Math.abs(pl.en(x - ry * 260, y + rx * 260)) + Math.abs(pl.en(x + ry * 260, y - rx * 260)) + Math.abs(pl.en(x, y)) * 3,
          chica = Math.max(0, 200 + pl.en(x - rx * 260, y - ry * 260)) + Math.max(0, 200 - pl.en(x + rx * 260, y + ry * 260)),
          p = Math.hypot(x - lon - Math.round((x - lon) / PL.VUELTA) * PL.VUELTA, y - lat) / 1500 + torcida * 3 + curva / 260 + chica / 130;
        if (!mejor || p < mejor.p) mejor = { p, lon: x, lat: y, k: g };
      }
    if (mejor) return { lon: +((mejor.lon % PL.VUELTA) + (mejor.lon < 0 ? PL.VUELTA : 0)).toFixed(1), lat: +mejor.lat.toFixed(1), k: mejor.k };
  }
  return null;
}

// ---- el planeta donde se está jugando ----
// El campamento está siempre en el mismo lugar del mundo, con el mar para el mismo lado: lo que se corre y se gira es el planeta
const ANCLA = [100, -645], // LEJOS_MAR y Z0: ese punto de la orilla es { lon, lat } del planeta
  LADO_MAPA = 512,
  LADO_T = 64;
let MUNDO_P = null; // { d: lo guardado, pl, ... }
const aPlaneta = (x, z) => {
    const { lon, lat, k } = MUNDO_P.d,
      [c, s] = RUMBOS[k],
      a = x - ANCLA[0],
      b = z - ANCLA[1];
    return [lon + a * c - b * s, lat + a * s + b * c];
  },
  deCorrida = (a, b) => {
    const [c, s] = RUMBOS[MUNDO_P.d.k];
    return [a * c + b * s, b * c - a * s];
  };
const vaivenPlaya = z => {
  const w = (z * Math.PI * 2) / 4096;
  return 15 * Math.sin(w * 5 + 0.6) + 7 * Math.sin(w * 13 + 2) + 2.4 * Math.sin(w * 41 + 4);
};
// los números que ven la placa y las piernas son los mismos: se calculan en puntos cada 8 m (cerca) o cada 40 m (lejos), y en el medio van derecho
const PASO_P = [8, 40],
  TEJAS = new Map();
function tejaEn(n, tx, tz) {
  const k = n + '|' + tx + '|' + tz;
  let t = TEJAS.get(k);
  if (t) return t;
  if (TEJAS.size > 520) for (const q of [...TEJAS.keys()].slice(0, 200)) TEJAS.delete(q);
  t = new Float32Array(LADO_T * LADO_T * 2);
  const p = PASO_P[n],
    { pl } = MUNDO_P;
  for (let k = 0, o = 0; k < LADO_T; k++)
    for (let i = 0; i < LADO_T; i++, o += 2) {
      const x = (tx * LADO_T + i) * p,
        z = (tz * LADO_T + k) * p,
        [lon, lat] = aPlaneta(x, z);
      if (enL(x)) {
        // en la luna no hay agua
        t[o] = -5000;
        t[o + 1] = 56;
        continue;
      }
      let d = pl.en(lon, lat, !n),
        a = pl.arena(lon, lat);
      // alrededor del campamento la orilla es la de siempre, así todo queda bien apoyado
      const r = Math.hypot(x - ANCLA[0] + 30, z - ANCLA[1]);
      if (r < 440) {
        const w = clamp((440 - r) / 270, 0, 1),
          q = w * w * (3 - 2 * w);
        d += (x - ANCLA[0] + vaivenPlaya(z) - d) * q;
        a += (56 - a) * q;
      }
      t[o] = clamp(d, -20000, 20000);
      t[o + 1] = a;
    }
  TEJAS.set(k, t);
  return t;
}
let ultT = null,
  ultX = 0,
  ultZ = 0;
function punto(i, k, c) {
  const tx = i >> 6,
    tz = k >> 6;
  if (!ultT || tx !== ultX || tz !== ultZ) ((ultT = tejaEn(0, tx, tz)), (ultX = tx), (ultZ = tz));
  return ultT[((k & 63) * LADO_T + (i & 63)) * 2 + c];
}
function entre(x, z, c) {
  const u = x / 8,
    v = z / 8,
    i = Math.floor(u),
    k = Math.floor(v),
    a = u - i,
    b = v - k;
  return (punto(i, k, c) * (1 - a) + punto(i + 1, k, c) * a) * (1 - b) + (punto(i, k + 1, c) * (1 - a) + punto(i + 1, k + 1, c) * a) * b;
}
// ---- las fotos para la placa: dos de cerca, dos de lejos (mientras se ve una se arma la otra) y la del planeta entero ----
const FOTOS = [
  { n: 0, capa: 0, o: null, sig: null },
  { n: 1, capa: 2, o: null, sig: null },
];
let texP = null;
function subirTeja(capa, x, y, d) {
  gl.activeTexture(gl.TEXTURE0 + 10);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texP);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, capa, LADO_T, LADO_T, 1, gl.RG, gl.FLOAT, d);
  gl.activeTexture(gl.TEXTURE0);
}
function sacarFotos(x, z, ya) {
  const fin = performance.now() + (MOBILE ? 1.5 : 2.5);
  for (const f of FOTOS) {
    const p = PASO_P[f.n],
      lado = LADO_MAPA * p,
      // en pedazos de teja, así las que ya están hechas sirven
      tx = Math.round(x / p / LADO_T) - 4,
      tz = Math.round(z / p / LADO_T) - 4,
      lejos = f.o && Math.max(Math.abs(x - f.o[0] - lado / 2), Math.abs(z - f.o[1] - lado / 2));
    if (!f.o || lejos > lado * 0.35 || ya) {
      f.sig = { tx, tz, i: 0 };
    } else if (!f.sig && lejos > lado * 0.09 && (tx * LADO_T * p !== f.o[0] || tz * LADO_T * p !== f.o[1])) f.sig = { tx, tz, i: 0 };
    if (!f.sig) continue;
    const s = f.sig,
      capa = f.o ? f.capa ^ 1 : f.capa,
      apuro = !f.o || lejos > lado * 0.35 || ya;
    while (s.i < 64 && (apuro || performance.now() < fin)) {
      const a = s.i & 7,
        b = s.i >> 3;
      subirTeja(capa, a * LADO_T, b * LADO_T, tejaEn(f.n, s.tx + a, s.tz + b));
      s.i++;
    }
    if (s.i < 64) continue;
    f.capa = capa;
    f.o = [s.tx * LADO_T * p, s.tz * LADO_T * p];
    f.sig = null;
  }
}
// pone un planeta { t, lon, lat, k }, o lo saca con null
function ponerPlaneta(d) {
  if (!d && !MUNDO_P) return;
  // el que viene volando sigue en el mismo lugar del universo, con otro planeta abajo
  const sigue = window.UNIVERSO?.cambia();
  TEJAS.clear();
  ultT = null;
  for (const f of FOTOS) f.o = f.sig = null;
  if (!d) {
    MUNDO_P = null;
    AGUA.mapear(null);
    document.body.classList.remove('planeta');
    return void sigue?.();
  }
  MUNDO_P = { d, pl: hacerPlaneta(estirar(d.t)) };
  if (!texP) {
    texP = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + 10);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texP);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RG16F, LADO_MAPA, LADO_MAPA, 5);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b);
    gl.activeTexture(gl.TEXTURE0);
  }
  // el planeta entero, para verlo desde el espacio
  const t = new Float32Array(LADO_T * LADO_T * 2);
  for (let b = 0; b < 8; b++)
    for (let a = 0; a < 8; a++) {
      for (let k = 0, o = 0; k < LADO_T; k++)
        for (let i = 0; i < LADO_T; i++, o += 2)
          t[o] = MUNDO_P.pl.en(((a * LADO_T + i + 0.5) / LADO_MAPA) * PL.VUELTA, ((b * LADO_T + k + 0.5) / LADO_MAPA - 0.5) * 2 * PL.POLO, false);
      subirTeja(4, a * LADO_T, b * LADO_T, t);
    }
  document.body.classList.add('planeta');
  AGUA.mapear({
    hay: () => true,
    costa: (x, z) => entre(x, z, 0),
    ancho: (x, z) => entre(x, z, 1),
    vista() {
      const [c, l] = FOTOS;
      if (!c.o) return null;
      const lc = LADO_MAPA * PASO_P[0],
        ll = LADO_MAPA * PASO_P[1];
      return {
        // el punto 0 está en el medio del primer cuadradito de la foto
        cerca: [WR.x - c.o[0] + PASO_P[0] / 2, WR.z - c.o[1] + PASO_P[0] / 2, lc, 1],
        lejos: [WR.x - l.o[0] + PASO_P[1] / 2, WR.z - l.o[1] + PASO_P[1] / 2, ll, 0],
        centro: [c.o[0] + lc / 2 - WR.x, c.o[1] + lc / 2 - WR.z, c.capa, l.capa],
        giro: [1, 0],
      };
    },
  });
  sigue?.();
}
MOTOR.estilo('body.planeta #plIr,body.planeta #plL,body.planeta #plaDist,body.planeta label[for=plaDist],body.planeta #plTodo>p:nth-of-type(3){display:none}');
// las fotos siguen a quien mira
MOTOR.pase('', 103, v => {
  if (MUNDO_P) sacarFotos(v.eye[0] + WR.x, v.eye[2] + WR.z);
});
// dar la vuelta al mundo: por el costado se sale del otro lado; por un polo, se baja por el otro lado del planeta
MOTOR.cuando(
  'paso',
  () => {
    if (!MUNDO_P || enLuna()) return;
    const P = casa.P,
      W = casa.WR,
      { d } = MUNDO_P,
      x = P.x + W.x,
      z = P.z + W.z;
    let [lon, lat] = aPlaneta(x, z),
      giro = false;
    if (Math.abs(lat) > PL.POLO) {
      lat = Math.sign(lat) * 2 * PL.POLO - lat;
      lon += PL.VUELTA / 2;
      giro = true;
    }
    const v = Math.round((lon - d.lon) / PL.VUELTA);
    if (!v && !giro) return;
    lon -= v * PL.VUELTA;
    const [a, b] = deCorrida(lon - d.lon, lat - d.lat);
    // el mundo se repite cada 4096 m: lo que se corre es siempre un múltiplo
    W.x = Math.round((a + ANCLA[0] - P.x) / 4096) * 4096;
    W.z = Math.round((b + ANCLA[1] - P.z) / 4096) * 4096;
    P.x = a + ANCLA[0] - W.x;
    P.z = b + ANCLA[1] - W.z;
    if (giro) {
      P.yaw += Math.PI;
      P.vx = -P.vx;
      P.vz = -P.vz;
      casa.AC.rd += Math.PI;
    }
  },
  19,
);
// ---- los dibujos ----
{
  // en la orilla de un mapa el pasto terminaba de golpe: acá se va perdiendo de a matas, como en la playa de siempre
  const CORTE = 'if(uCi.w>.5)return -1.;';
  MOTOR.shader('*', ({ vs, fs }) => (vs.includes(CORTE) || fs.includes(CORTE) ? { vs: vs.replace(CORTE, ''), fs: fs.replace(CORTE, '') } : {}));

  // el agua y la arena lejanas se perdían en el color del horizonte; si atrás está la bola, no (uKb)
  const ALTO = 'smoothstep(8.,60.,uEye.y)';
  MOTOR.shader('*', ({ fs }) => (fs.includes(ALTO) && !fs.includes('uKb') ? { fs: fs.split(ALTO).join('(' + ALTO + '*(1.-uKb))').replace(/^(#version 300 es\s*\n)/, '$1uniform mediump float uKb;\n') } : {}));
  // desde el espacio: uPz es { 1 si hay planeta pintado, lon, lat, para dónde está girado }, uPw { altura en radios, radio, cuánto es ya una bola, cuánta bruma }
  const DE = [
    ['float a=uA.x,R=uA.y,', 'highp float a=uPz.x>.5?uPw.x:uA.x,R=uPz.x>.5?uPw.y:uA.y;float '],
    // lo que se ve es chico: los colores de los campos y las nubes, también
    ['430000.', '52000.'],
    ['510000.', '61000.'],
    ['30000.;float g1', '3600.;float g1'],
    ['340000.', '27000.'],
    ['83000.', '9000.'],
    ['410000.', '31000.'],
    ['57000.', '6500.'],
    ['390000.', '43000.'],
    ['120000.', '15000.'],
    ['150000.', '21000.'],
    ['170000.', '23000.'],
    ['7000.;}', '1100.;}'],
  ];
  MOTOR.shader('icaro planeta', ({ fs }) => {
    const mar = /plD=uMw\.y\*.*?\*plF,/;
    if (!mar.test(fs) || !fs.includes(DE[0][0])) return {};
    // la versión de siempre queda para los mundos sin planeta: se elige con un si
    let t = fs;
    for (const [a, b] of DE.slice(1)) t = t.split(a).join('(uPz.x>.5?' + b.replace(/;.*/, '') + ':' + a.replace(/;.*/, '') + ')' + (/;.*/.exec(a)?.[0] || ''));
    t = t.replace(DE[0][0], () => DE[0][1]).replace(mar, q => 'plD=uPz.x>.5?plBola(ra,s):' + q.slice(4, -1) + ',');
    t = t.replace('smoothstep(100.,9000.,plD)', '(uPz.x>.5?smoothstep(20.,1500.,plD):smoothstep(100.,9000.,plD))');
    for (const [a, b] of [
      // el sol es el mismo que se ve desde abajo
      ['k=mix(hr,uTop,max(pow(sin(min(el,1.5707)),.45)-.06,0.));', 'k=mix(hr,uTop,max(pow(sin(min(el,1.5707)),.45)-.06,0.));if(uPz.x>.5){float sq=acos(clamp(dot(d,uSun),-1.,1.));k=mix(k,mix(vec3(1.,.62,.38),vec3(1.,.95,.82),smoothstep(0.,.25,uSun.y))*vec3(1.,.985,.95)+.03,clamp(exp(-sq*sq/.012)*.55+exp(-sq/.16)*.45,0.,1.)*smoothstep(-.06,.04,uSun.y));}'],
    ]) {
      if (!t.includes(a)) throw new Error('la bruma no encontró: ' + a);
      t = t.replace(a, () => b);
    }
    // de día y desde el aire, el suelo de la bola es el que se pisa; y el aire que tapa, el justo
    for (const [a, b] of [
      ['uMg*vec3(1.6,.80,.84)', '(uPz.x>.5?uMg*vec3(1.6,.80,.84)*1.12:uMg*vec3(1.6,.80,.84))'],
      ['gc=mix(gc,vec3(.62,.55,.36),(1.-smoothstep(60.+plW,90.+plW*2.,abs(plD+40.)))*.8);', 'if(uPz.x>.5){gc=plTierra(gc,ra,fo);gc=mix(gc,vec3(.70,.60,.42),smoothstep(-plAnB-plW-10.,-plAnB+plW+4.,plD));}else gc=mix(gc,vec3(.62,.55,.36),(1.-smoothstep(60.+plW,90.+plW*2.,abs(plD+40.)))*.8);'],
      // las nubes son las mismas de cerca y de lejos: antes, al alejarse aparecían otras
      ['float x=smoothstep(.04,.34,e),', 'float x=uPz.x>.5?0.:smoothstep(.04,.34,e),'],
      ['exp(-mix(.55,.15,', 'exp(-mix(uPz.x>.5?.26:.55,.15,'],
    ]) {
      if (!t.includes(a)) throw new Error('el planeta no encontró: ' + a);
      t = t.replace(a, () => b);
    }
    return {
      fs: t.replace(
        'void main(){',
        () => `${GLSL_RE}float plAnB;uniform highp vec4 uPz,uPw,uCi,uCj,uCk;uniform highp vec2 uPq;uniform highp sampler2DArray uPt;
highp float plBola(highp vec2 ra,highp float s){highp float r=max(length(ra),1e-4),c=uPz.w<.5?1.:uPz.w<1.5?0.:uPz.w<2.5?-1.:0.,n=uPz.w<.5?0.:uPz.w<1.5?1.:uPz.w<2.5?0.:-1.;
 highp vec2 g=vec2(ra.x*c-ra.y*n,ra.x*n+ra.y*c),e=g/r,q=g;highp float A=s/${PL.R.toFixed(2)},L=uPz.z/${PL.R.toFixed(2)};
 // el punto de la bola: para arriba, para el este y para el sur de quien mira
 highp vec3 p=vec3(cos(L),sin(L),0.)*cos(A)+(vec3(0.,0.,1.)*e.x+vec3(-sin(L),cos(L),0.)*e.y)*sin(A);
 highp vec2 b=vec2(atan(p.z,p.x)*${PL.R.toFixed(2)},asin(clamp(p.y,-1.,1.))*${PL.R.toFixed(2)}-uPz.z);q=mix(q,b,uPw.z);
 highp vec2 l=vec2(fract((uPz.y+q.x)/${PL.VUELTA}.),clamp((uPz.z+q.y)/${2 * PL.POLO}.+.5,0.,1.));highp float D=textureLod(uPt,vec3(l,4.),0.).r;
 // cerca, las mismas fotos de la costa que usa el suelo
 plAnB=22.; if(uPw.z<1.&&uCi.w>.5){highp vec2 w=uPq+ra,k=abs(w-uCk.xy);highp float m=max(k.x,k.y),f=1.-smoothstep(.34,.42,m/uCj.z);
  if(f>0.){highp vec2 c=textureLod(uPt,vec3((w+uCj.xy)/uCj.z,uCk.w),0.).rg;highp float h=1.-smoothstep(.36,.42,m/uCi.z);if(h>0.)c=mix(c,textureLod(uPt,vec3((w+uCi.xy)/uCi.z,uCk.z),0.).rg,h);f*=1.-uPw.z;D=mix(D,c.r,f);plAnB=mix(plAnB,c.g,f);}}return D;}
// y el mismo suelo: bosques, montañas y nieve salen de la foto grande del relieve (49-relieve.js)
vec3 plTierra(vec3 gc,highp vec2 ra,float px){if(uReO.w<.5||uPw.w<=0.)return gc;highp float r=max(abs(ra.x),abs(ra.y));float f=uPw.w*(1.-smoothstep(2900.,3900.,r));if(f<=0.)return gc;highp vec2 w=uPq+ra;vec4 h=reL(w);
 vec2 b=mod(w+uReO.xy,8192.);float s1=tx(b,5400.,1),s2=tx(b+300.,1900.,1),dr=smoothstep(.40,.62,s1*.6+s2*.4);vec3 c=mix(vec3(.27,.38,.15),vec3(.50,.46,.24),dr*.8);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.72)*vec3(1.06,.97,.92);
 c=mix(c,vec3(.115,.165,.085)*(.55+.7*s2),h.y*.92);c*=1.+(h.w-.5)*.55;c=mix(c,vec3(.36,.335,.235),smoothstep(85.,165.,h.x)*.85);
 vec3 n=normalize(vec3(reL(w-vec2(24.,0.)).x-reL(w+vec2(24.,0.)).x,48.,reL(w-vec2(0.,24.)).x-reL(w+vec2(0.,24.)).x));
 c=mix(c,vec3(.50,.475,.44),smoothstep(.40,.58,h.z+(s2-.5)*.3)*step(.02,h.z));c=mix(c,vec3(.85,.88,.93),smoothstep(-.1,.4,(h.x+(1.-h.w)*80.-190.)/95.)*smoothstep(.5,.75,n.y));
 float lu=clamp(dot(n,uSun)/max(uSun.y,.2),.16,1.7);c*=mix(1.,lu,smoothstep(1.,.985,n.y)*.8);return mix(gc,c*1.18,f);}
void main(){`,
      ),
    };
  });
  // las estrellas que tapa el planeta son las de la bola que se ve
  MOTOR.shader('icaro estrellas', ({ vs }) => {
    const q = 'void main(){vec3 d=aE.xyz;';
    return vs.includes(q)
      ? { vs: vs.replace('uniform float uA,', 'uniform highp float uPa;uniform float uA,').replace(q, 'void main(){float A=uPa>0.?uPa:uA;vec3 d=aE.xyz;').replace('c=2.*uA+uA*uA,b=-d.y*(1.+uA),el=asin(d.y)+asin(sqrt(c)/(1.+uA))', 'c=2.*A+A*A,b=-d.y*(1.+A),el=asin(d.y)+asin(sqrt(c)/(1.+A))') }
      : {};
  });
}
// Un solo planeta, como en "Dos planetas", el juego de Demián (28/12/2026: "pareciera que hubiera dos versiones del planeta Tierra, una más redonda y
// chica y otra que aparece cuando te acercas"). La bola tiene siempre su tamaño y se la ve desde bien abajo; lo de cerca (suelo, árboles, casas, agua)
// va apoyado encima con MOTOR.curva, y pasa a ser la bola según a cuánto está, no según la altura. Y es redonda siempre, también caminando:
// nada cambia de forma al subir ("tiene que ser exactamente como en mi juego, no quiero más transiciones raras").
// Hasta la 71 el suelo se curvaba entre los 1900 y los 7000 m, y se veía el planeta estirarse; hasta la 77, el cambio pasaba adentro de una bruma
const UNA = { sube: [110, 480] }, // entre qué alturas aparece la bola atrás del suelo cercano
  BOLA = { a: 0, R: 1, k: 1, lon: 0, lat: 0, H: 0, ojo: null, neb: 0, sube: UNA.sube, cerca: [1500, 2700], cielo: [520, 800], nubes: [2000, 3400], bruma: [300, 800], curvaNubes: 0, vacio: [560, 1600] }, // vacio: de acá a acá se apaga el celeste. Con 2200 a 8200 acompañaba demasiado a la nave (29/12/2026)
  ARRIBA = 7000;
MOTOR.pase('', 102, v => {
  if (!MUNDO_P) return;
  // lo que el motor no ve: con la nave se llega hasta el sol
  const y = Math.max(1, v.eye[1] + ESPACIO.extra);
  BOLA.a = y / PL.R;
  BOLA.R = PL.R;
  BOLA.neb = 0;
  BOLA.cercano = 1 - sube_(3000, 7000, y); // cuánto se le nota el suelo que se pisa
  // de cerca, el mapa tal cual se camina; de lejos, el de la bola (cerca de los polos son distintos)
  BOLA.k = sube_(1500, 7000, y);
  BOLA.curvaNubes = 1 / (2 * PL.R);
  BOLA.H = y;
  BOLA.ojo = [v.eye[0] + WR.x, v.eye[2] + WR.z];
  BOLA.luna = null;
  if (enL(BOLA.ojo[0])) {
    // en la luna: el fondo es el del espacio, visto desde ahí
    const o = (BOLA.luna = ojoLuna(BOLA.ojo[0], v.eye[1], BOLA.ojo[1]));
    Object.assign(BOLA, { a: o.s.y / PL.R, R: PL.R, neb: 0, k: 1, curvaNubes: 0, cercano: 0, H: o.s.y, ojo: [o.s.x, o.s.z] });
  }
  [BOLA.lon, BOLA.lat] = aPlaneta(...BOLA.ojo);
  // sobre qué lugar de la luna está el ojo, y a qué altura: con eso se dibuja con su mapa
  BOLA.le = BOLA.luna && !enD(v.eye[0] + WR.x) ? { x: v.eye[0] + WR.x, y: v.eye[1], z: v.eye[2] + WR.z } : aLuna(lugarEnPlaneta(marcoEn(...BOLA.ojo), y));
});
MOTOR.luz(u => {
  // hasta dónde bajan las estrellas: con la bruma, hasta el horizonte de siempre
  if (u.uPa) gl.uniform1f(u.uPa, MUNDO_P ? Math.max(0.0006, 1 / Math.cos(Math.acos(1 / (1 + BOLA.a)) * (1 - BOLA.neb)) - 1) : 0);
  if (u.uKb) gl.uniform1f(u.uKb, MUNDO_P && !BOLA.luna ? sube_(...BOLA.sube, BOLA.H) : 0);
  if (!u.uPz) return;
  gl.uniform1i(u.uPt, 10);
  if (u.uPq && BOLA.ojo) gl.uniform2f(u.uPq, BOLA.ojo[0] - WR.x, BOLA.ojo[1] - WR.z);
  gl.uniform4f(u.uPz, MUNDO_P ? 1 : 0, ((BOLA.lon % PL.VUELTA) + PL.VUELTA) % PL.VUELTA, BOLA.lat, MUNDO_P ? MUNDO_P.d.k : 0);
  gl.uniform4f(u.uPw, BOLA.a, BOLA.R, BOLA.k, BOLA.cercano);
});

// ---- cuál toca: el de esta partida, o el de quien la creó ----
const planetaGuardado = t => {
  try {
    const d = JSON.parse(t || 'null');
    return d && typeof d.t === 'string' && [d.lon, d.lat].every(Number.isFinite) && [0, 1, 2, 3].includes(d.k) ? { t: d.t, lon: d.lon, lat: d.lat, k: d.k } : null;
  } catch (_) {
    return null;
  }
};
const MI_PLANETA = PRESTADO ? null : planetaGuardado(leer('planeta'));
if (MI_PLANETA) ponerPlaneta(MI_PLANETA);
// a quien entra se le manda en pedazos
MOTOR.cuando('bienvenida', mandarle => {
  if (!MI_PLANETA) return;
  const { t, lon, lat, k } = MI_PLANETA,
    n = Math.ceil(t.length / 12000);
  for (let i = 0; i < n; i++) mandarle(['progresion-planeta', i, n, t.slice(i * 12000, (i + 1) * 12000), lon, lat, k]);
});
let llegando = [];
MOTOR.mensaje(
  'progresion-planeta',
  (m, de) => {
    if (!visita() || de !== 0 || typeof m[3] !== 'string' || !(m[2] > 0 && m[2] < 40)) return;
    if (!m[1]) llegando = [];
    llegando[m[1] | 0] = m[3];
    if (llegando.filter(q => q !== undefined).length < m[2]) return;
    const d = planetaGuardado(JSON.stringify({ t: llegando.join(''), lon: m[4], lat: m[5], k: m[6] }));
    llegando = [];
    if (d) ponerPlaneta(d);
  },
  { permiso: () => false },
);
MOTOR.cuando('red', () => {
  if (!NET.on && MUNDO_P?.d !== MI_PLANETA) ponerPlaneta(MI_PLANETA);
});
