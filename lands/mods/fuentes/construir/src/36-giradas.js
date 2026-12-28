// ==================== 4c. casas en cualquier ángulo ====================
// (27/12/2026, pedido de Demián, para armar pueblos.) Todo lo construido vive en una grilla derecha: cuartos, puertas, luz, choques, pintar.
// Una casa girada también: su contenido se guarda en un lugar apartado de la misma grilla (de GIRO_X para arriba, 256 m para cada una), y una clave más
//   g|lugar         dice dónde está de verdad. [x, z, ángulo]: ahí cae el medio de su lugar apartado
// Lo que mira el mundo (pisar, chocar, apuntar, dibujar) pasa los puntos de un lado al otro. Adentro de su lugar nada sabe que está girada.
const GIRO_X = 1048576, // múltiplo de 128: los mapas de luz se repiten cada 128 m, y así caen justo
  GIRO_P = 256,
  GIRO_MAX = 3000,
  GIRO_C = 64, // el medio de cada lugar
  enGiro = x => x >= GIRO_X - GIRO_C,
  lugarGiro = x => Math.floor((x - GIRO_X) / GIRO_P),
  baseGiro = s => GIRO_X + s * GIRO_P;
REVISAR.g = (k, v) => k.length === 2 && Number.isInteger(k[1]) && k[1] >= 0 && k[1] <= GIRO_MAX && v.length === 3 && v.every(NUM);
let GIRADAS = new Map(), // lugar -> { s, x, z, a, c, n, bx, caja, r, trozos, W }
  girosViejos = true,
  G_PRUEBA = null; // una que todavía no se puso: para saber qué suelo le toca
const NADA_G = [];
const marcoG = (s, [x, z, a]) => ({ s, x, z, a, c: Math.cos(a), n: Math.sin(a), bx: baseGiro(s) });
const casaG = s => {
  if (G_PRUEBA && G_PRUEBA.s === s) return G_PRUEBA;
  const v = DATOS.get('g|' + s);
  if (!v) return null;
  const G = GIRADAS.get(s);
  return G && G.x === v[0] && G.z === v[1] && G.a === v[2] ? G : marcoG(s, v);
};
// de su lugar apartado al mundo, y al revés. Las mismas cuentas que un mueble girado
const alMundoG = (G, x, z) => {
    const a = x - G.bx - GIRO_C,
      b = z - GIRO_C;
    return [G.x + a * G.c + b * G.n, G.z - a * G.n + b * G.c];
  },
  aLaCasaG = (G, x, z) => {
    const a = x - G.x,
      b = z - G.z;
    return [G.bx + GIRO_C + a * G.c - b * G.n, GIRO_C + a * G.n + b * G.c];
  },
  dirG = (G, d) => [d[0] * G.c - d[2] * G.n, d[1], d[0] * G.n + d[2] * G.c];
// dónde queda en el mundo un punto cualquiera de la grilla
const deVeras = (x, z) => {
  if (!enGiro(x)) return [x, z];
  const G = casaG(lugarGiro(x));
  return G ? alMundoG(G, x, z) : [0, 0];
};
function giradas() {
  if (!girosViejos) return GIRADAS;
  girosViejos = false;
  const antes = GIRADAS;
  GIRADAS = new Map();
  for (const [k, v] of DATOS) {
    if (k[0] !== 'g') continue;
    const s = +k.slice(2),
      G = Object.assign(marcoG(s, v), { caja: [1e9, 1e9, -1e9, -1e9], trozos: [], W: antes.get(s)?.W });
    GIRADAS.set(s, G);
  }
  if (GIRADAS.size) {
    for (const [k, v] of DATOS) {
      if (k[0] === 'g' || k[0] === 'l' || k[0] === 'c') continue;
      const r = lugarDe(k, v),
        G = r && enGiro(r[0]) && GIRADAS.get(lugarGiro(r[0]));
      if (!G) continue;
      G.caja = [Math.min(G.caja[0], r[0]), Math.min(G.caja[1], r[1]), Math.max(G.caja[2], r[2]), Math.max(G.caja[3], r[3])];
    }
    for (const T of TROZOS.values()) if (enGiro(T.cx * TR)) GIRADAS.get(lugarGiro(T.cx * TR))?.trozos.push(T);
  }
  for (const G of GIRADAS.values()) {
    if (G.caja[0] > G.caja[2]) G.caja = [G.bx + GIRO_C, GIRO_C, G.bx + GIRO_C, GIRO_C];
    const [a, b, c, d] = G.caja;
    G.r = Math.max(...[[a, b], [c, b], [a, d], [c, d]].map(([x, z]) => Math.hypot(x - G.bx - GIRO_C, z - GIRO_C)));
  }
  // el pasto y la lluvia de donde estaba y de donde está
  for (const G of [...antes.values(), ...GIRADAS.values()]) ventanaVieja(G.x - G.r - 2, G.z - G.r - 2, G.x + G.r + 2, G.z + G.r + 2, true, false);
  for (const [s, G] of antes) if (G.W && !GIRADAS.has(s)) for (const t of [G.W.tapa, G.W.af]) gl.deleteTexture(t);
  sombraVieja = true;
  return GIRADAS;
}
// las que están cerca de un lugar
const cercaG = (x, z, m = 1) => {
  if (!GIRADAS.size && !girosViejos) return NADA_G;
  const l = [];
  if (!enGiro(x)) for (const G of giradas().values()) if (Math.hypot(G.x - x, G.z - z) < G.r + m) l.push(G);
  return l;
};
// si ese lugar del mundo cae adentro de una casa girada, dónde es en su grilla
const enCasaG = (x, z, y) => {
  for (const G of cercaG(x, z)) {
    const q = aLaCasaG(G, x, z);
    if (habitacion(Math.floor((y + 0.3) / H), Math.floor(q[0]), Math.floor(q[1]))) return q;
  }
  return [x, z];
};
// un mueble de una casa girada, con el lugar y el giro del mundo
const enMundoM = m => {
  if (!enGiro(m.x)) return m;
  const G = casaG(lugarGiro(m.x));
  if (!G) return m;
  const [x, z] = alMundoG(G, m.x, m.z),
    w = Object.create(m);
  for (const [k, v] of [['x', x], ['z', z], ['a', m.a + G.a]]) Object.defineProperty(w, k, { value: v });
  return w;
};
// lo que se arma en su lugar apartado cuenta desde ahí: con números tan grandes la placa redondearía
const conOrigenG = (x, f) => {
  if (!enGiro(x)) return f();
  const o = ORIGEN;
  ORIGEN = [baseGiro(lugarGiro(x)), 0];
  try {
    return f();
  } finally {
    ORIGEN = o;
  }
};
// lo que tapan del mundo: pasto, lluvia, y dónde es adentro. D: la casilla que se está armando
function taparG(X0, Z0, D) {
  let algo = false;
  for (const G of giradas().values()) {
    if (Math.abs(G.x - X0 / 2 - 8) > G.r + 12 || Math.abs(G.z - Z0 / 2 - 8) > G.r + 12) continue;
    for (let i = 0; i < 1024; i++) {
      const [x, z] = aLaCasaG(G, (X0 + (i & 31) + 0.5) / 2, (Z0 + (i >> 5) + 0.5) / 2);
      if (x < G.caja[0] - 1 || z < G.caja[1] - 1 || x > G.caja[2] + 1 || z > G.caja[3] + 1) continue;
      const cx = Math.floor(x),
        cz = Math.floor(z),
        c = claveC(cx, cz),
        q = i * 4;
      // pegado a la pared de afuera tampoco crece
      if ([-0.6, 0.6].some(e => NIV[0].piso.has(claveC(Math.floor(x + e), cz)) || NIV[0].piso.has(claveC(cx, Math.floor(z + e))))) (algo = true), (D[q + 1] = Math.max(D[q + 1], 128));
      for (let n = 0; n <= TOPN; n++) {
        const N = NIV[n];
        if (N.piso.has(c)) (algo = true), n ? (D[q] = Math.max(D[q], (altoDe(n) - LOSA / 2) * 10)) : (D[q + 1] = Math.max(D[q + 1], 128));
        if (!N.cuarto.has(c)) continue;
        const te = abiertoArriba(n, cx, cz),
          y = te ? te.forma.alto(x, z) + 0.4 : 0;
        if (!D[q + 2]) D[q + 3] = n * H * 10;
        D[q + 2] = Math.max(D[q + 2], te && esCasaT(te) ? y * 10 : Math.max((n + 1) * H * 10 - 1, y * 10));
        algo = true;
      }
      for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) {
        const y = t.n < 0 || t.def.plano ? null : t.forma.alto(x, z);
        if (y !== null) (algo = true), (D[q] = Math.max(D[q], y * 10));
      }
    }
  }
  return algo;
}
