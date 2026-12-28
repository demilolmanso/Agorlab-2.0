// ==================== 4b. la arena, el agua y las piletas ====================
// Todo esto se apoya en la playa del motor (window.AGUA). Claves nuevas:
//   s|...           puede llevar un tercer valor: cómo se apoya. 1 pilotes de madera, 2 columnas de cemento, 3 a ras (la arena se empareja abajo)
//   q|nivel|x|z     en un cuarto abajo del mar, el hueco del piso por donde se sale nadando. En la planta baja,
//   q|0|x|z         un metro de pileta. [hondo en cm, acabado, color, 1 si tiene agua]
//   j|nivel|x|z|d   una bajada enganchada en ese borde (x, z, d como una pared). ['baja' o 'mano', color, lado: 0 sale hacia + y 1 hacia -]
// al mar se le pregunta por el lugar de verdad: lo de una casa girada está guardado en otro lado
const marDeVeras = A => {
  const M = Object.create(A);
  for (const f of ['costa', 'piso', 'relieve', 'natural', 'altura', 'anchoEn']) if (typeof A[f] === 'function') Object.defineProperty(M, f, { value: (x, z, ...r) => (enGiro(x) ? A[f](...deVeras(x, z), ...r) : A[f](x, z, ...r)) });
  Object.defineProperty(M, 'drenar', { get: () => A.drenar, set: v => (A.drenar = v) });
  return M;
};
const MAR = window.AGUA && AGUA.version >= 2 ? marDeVeras(AGUA) : null,
  P_AGUA = -0.12, // a qué altura queda el agua de una pileta
  HONDO_MAX = 4.2, // hasta cuánto se puede rellenar con arena
  ESC_ALTO = 0.18,
  ESC_LARGO = 0.29;
Object.assign(REVISAR, {
  q: (k, v) => k.length === 4 && k[1] <= 0 && v.length === 4 && ENT(v[0]) && v[0] >= 30 && v[0] <= 290 && ID(v[1]) && COL(v[2]) && (v[3] === 0 || v[3] === 1),
  // un tubo con escalerita, de ese nivel hasta otro. [hasta cuál, color, de qué lado va la escalerita]
  u: (k, v) => k.length === 4 && v.length === 3 && ENT(v[0]) && v[0] > k[1] && v[0] - k[1] < 12 && v[0] < NIVELES && COL(v[1]) && [0, 1, 2, 3].includes(v[2]),
  j: (k, v) => k.length === 5 && (k[4] === 0 || k[4] === 1) && v.length === 3 && (v[0] === 'baja' || v[0] === 'mano') && COL(v[1]) && (v[2] === 0 || v[2] === 1),
});
const enPlaya = (x, z) => !!MAR && MAR.costa(x, z) > -MAR.ancho;
// a qué altura está el suelo del mundo, sin contar lo construido
const mundoY = (x, z) => (MAR && MAR.costa(x, z) > -MAR.ancho ? MAR.piso(x, z) : MAR?.relieve ? MAR.relieve(x, z) : 0);
const pileEn = (x, z) => NIV[0].pil.get(claveC(Math.floor(x), Math.floor(z)));
// ¿ese lugar, más abajo del pasto, está igual al aire libre? (la arena, el mar o adentro de una pileta)
const alAire = (x, y, z) => {
  const p = pileEn(x, z);
  if (p && y > -p[0] / 100 - 0.2) return true;
  return enPlaya(x, z) && y > MAR.piso(x, z) - 0.4;
};
// ---------- lo que está abajo del mar ----------
const NATU = new Map(); // celda -> a qué altura está el fondo, sin tocar
const natural = (x, z) => {
  const c = claveC(x, z);
  let v = NATU.get(c);
  if (v === undefined) NATU.set(c, (v = enPlaya(x + 0.5, z + 0.5) ? MAR.natural(x + 0.5, z + 0.5) : 1));
  if (NATU.size > 40000) NATU.clear();
  return v;
};
// ese metro de ese nivel, ¿está en el agua? Si no, abajo de la planta baja hay tierra
const enMar = (n, x, z) => n < 0 && !!MAR && natural(x, z) <= n * H + 1.5;
// los metros por donde pasa una escalera o un tubo, si no son parte de un cuarto: quedan secos, con vidrio alrededor
const solito = (n, x, z) => {
  const N = NIV[n],
    c = claveC(x, z);
  return !!N && n < 0 && (N.escC.has(c) || N.agujero.has(c) || N.tubo.has(c)) && !N.cuarto.has(c) && enMar(n, x, z);
};
const seco = (n, x, z) => n < 0 && !!NIV[n] && enMar(n, x, z) && (cerrado(NIV[n].cuarto.get(claveC(x, z))) || solito(n, x, z));
// un cuarto abajo del agua queda seco si tiene piso y techo
let cerradosDe = null,
  CERRADOS = new Map();
function cerrado(id) {
  if (id === undefined) return false;
  if (cerradosDe !== secos()) (cerradosDe = secosV), (CERRADOS = new Map());
  let v = CERRADOS.get(id);
  if (v === undefined) CERRADOS.set(id, (v = tapado_(CUARTOS.get(id))));
  return v;
}
function tapado_(q) {
  if (!q) return false;
  const N = NIV[q.n],
    A = NIV[q.n + 1],
    alto = MAR && (q.n + 1) * H > MAR.nivel + 0.4; // el techo queda afuera del agua: puede no tener
  for (const [x, z] of q.celdas) {
    const c = claveC(x, z);
    if (!enMar(q.n, x, z)) continue;
    if (!alto && !A.piso.has(c) && !A.agujero.has(c) && !A.tubo.has(c) && !A.pil.has(c)) return false;
    if (!N.piso.has(c) && !N.pozo.has(c) && !N.agujero.has(c) && !N.tubo.has(c) && !N.escC.has(c)) return false;
  }
  return true;
}
// si con ese cambio un cuarto abajo del mar quedó con agua, decir por qué
function avisarInundado(ops) {
  if (!MAR || MINN >= 0) return;
  for (const [k] of ops) {
    const c = partir(k);
    if (c[0] !== 's' && c[0] !== 'p' && c[0] !== 'q') continue;
    for (const n of [c[1], c[1] - 1]) {
      const q = n < 0 && NIV[n] && CUARTOS.get(NIV[n].cuarto.get(claveC(c[2], c[3])));
      if (q && q.celdas.some(e => enMar(n, ...e)) && !tapado_(q)) return aviso('Ese cuarto está lleno de agua: le falta una parte del piso o del techo', 5000);
    }
  }
}
const vidriosDe = (n, x, z) =>
  [
    [x, z, 0, x, z - 1],
    [x, z, 1, x - 1, z],
    [x + 1, z, 1, x + 1, z],
    [x, z + 1, 0, x, z + 1],
  ].filter(([X, Z, d, i, j]) => !solito(n, i, j) && !NIV[n].pared.has(claveP(X, Z, d)));
// los cuartos secos, en cajas
let secosV = null;
function secos() {
  if (secosV) return secosV;
  secosV = [];
  const suma = (M, n, vidrio) => {
    for (const [x0, z0, x1, z1] of rectangulos(M)) secosV.push({ x0, z0, x1, z1, y0: n * H, y1: (n + 1) * H, vidrio });
  };
  for (const q of CUARTOS.values()) {
    if (q.n >= 0 || !tapado_(q)) continue;
    const M = new Map();
    let muros = 0,
      vid = 0,
      arriba = 0;
    for (const [x, z] of q.celdas) {
      if (!enMar(q.n, x, z)) continue;
      M.set(claveC(x, z), [x, z]);
      if (NIV[q.n + 1].piso.get(claveC(x, z))?.f === 'cristal') arriba++;
      for (const k of [claveP(x, z, 0), claveP(x, z, 1), claveP(x + 1, z, 1), claveP(x, z + 1, 0)]) {
        const v = NIV[q.n].pared.get(k);
        if (v) muros++, (vid += v[0] === 'cristal' ? 1 : NIV[q.n].hueco.has(k) ? 0.4 : 0);
      }
    }
    if (M.size) suma(M, q.n, clamp((0.5 * vid) / (muros || 1) + (0.7 * arriba) / M.size, 0, 1));
  }
  for (let n = MINN; n < 0; n++) {
    const M = new Map();
    for (const S of ['escC', 'agujero', 'tubo'])
      for (const c of NIV[n][S].keys()) {
        const [x, z] = c.split('|').map(Number);
        if (solito(n, x, z)) M.set(c, [x, z]);
      }
    if (M.size) suma(M, n, 0.9);
  }
  return secosV;
}
// un piso de vidrio: dos hojas y su marco
function vidrioPiso(M, V, n, x, z, q, suelto) {
  const y = altoDe(n),
    f = acab('piso', 'cristal'),
    e = { capa: 255, col: rgb(q.c || f.colores[0]), m1: 0, m2: 0, n, hab: 0 },
    m = { capa: 255, col: [70, 80, 90], m1: 0, m2: 2, n, hab: 0 },
    es = (X, Z) => !suelto && NIV[n].piso.get(claveC(X, Z))?.f === 'cristal',
    T = V || M;
  if (V) e.luzDe = (p, N) => luzSuelta(...p, ...N, [0, 0, 0], SUEL.get(tc(p[0]) + '|' + tc(p[2])) || []);
  T.poli([[x, y - 0.02, z], [x, y - 0.02, z + 1], [x + 1, y - 0.02, z + 1], [x + 1, y - 0.02, z]], [0, 1, 0], e, p => uvDe(p[0], p[2]));
  if (V) T.poli([[x, y - 0.08, z + 1], [x, y - 0.08, z], [x + 1, y - 0.08, z], [x + 1, y - 0.08, z + 1]], [0, -1, 0], e, p => uvDe(p[0], p[2]));
  const par = v => ((v % 2) + 2) % 2 === 0;
  // el marco: grueso en los bordes, y uno finito cada dos metros
  for (const [X, Z, d, i, j] of [
    [x, z, 0, x, z - 1],
    [x, z, 1, x - 1, z],
    [x + 1, z, 1, x + 1, z],
    [x, z + 1, 0, x, z + 1],
  ]) {
    const borde = !es(i, j),
      a = borde ? 0.06 : 0.025;
    if (!borde && (!par(d ? X : Z) || i > x || j > z)) continue;
    const b = borde ? LOSA : 0.1;
    d ? M.caja(X - a, X + a, y - b, y + 0.004, z, z + 1, m) : M.caja(x, x + 1, y - b, y + 0.004, Z - a, Z + a, m);
  }
}
// el tubo: vidrio alrededor donde está en el agua, y la escalerita adentro
function tubo(M, V, n, x, z, e) {
  const [dx, dz] = RUMBO[e.v[2]],
    y0 = n === e.n ? altoDe(n) : n * H,
    y1 = n === e.v[0] ? altoDe(n) + 0.85 : (n + 1) * H,
    q = { capa: acab('pared', 'tablas').capa, col: rgb(e.v[1] || '#b9854f'), m1: 0, m2: 0, n, hab: 0 },
    cx = x + 0.5 + dx * 0.38,
    cz = z + 0.5 + dz * 0.38,
    caja = (w0, w1, a, b, r) => M.caja(cx - (dx ? r : 0) + (dx ? 0 : w0), cx + (dx ? r : 0) + (dx ? 0 : w1), a, b, cz - (dz ? r : 0) + (dz ? 0 : w0), cz + (dz ? r : 0) + (dz ? 0 : w1), q);
  if (y1 > y0) for (const w of [-0.24, 0.24]) caja(w - 0.035, w + 0.035, y0, y1, 0.035);
  // los travesaños, parejos con los de arriba de todo: de ahí se agarran las manos
  const tope_ = altoDe(e.v[0]) - 0.22;
  for (let y = tope_ - Math.ceil((tope_ - y0) / 0.29) * 0.29 + 0.29; y < Math.min(y1, tope_ + 0.01); y += 0.29) if (y > y0 + 0.05) caja(-0.24, 0.24, y - 0.02, y + 0.02, 0.03);
}
// el vidrio que rodea a escaleras y tubos cuando pasan por el agua
function solitos(M, V, T) {
  const C = new Map();
  for (const e of T.escaleras) for (const [x, z] of celdasDe(e)) C.set(claveC(x, z), [x, z]);
  for (const e of trozo(T.n - 1, T.cx, T.cz)?.escaleras || []) for (const [x, z] of celdasDe(e)) C.set(claveC(x, z), [x, z]);
  for (const c of T.tubos) C.set(c, c.split('|').map(Number));
  for (const [x, z] of C.values()) if (solito(T.n, x, z)) for (const [X, Z, d] of vidriosDe(T.n, x, z)) pared(M, V, T.n, X, Z, d, ['cristal', 'liso', '#8f9aa3', 'liso', 0], true);
}
// el hueco del piso por donde se sale al mar
function pozo(M, n, x, z) {
  const y = n * H,
    e = { capa: 255, col: [150, 160, 168], m1: 0, m2: 2, n, hab: habitacion(n, x, z) },
    N = NIV[n];
  for (const [X, Z, d, i, j] of [
    [x, z, 0, x, z - 1],
    [x, z, 1, x - 1, z],
    [x + 1, z, 1, x + 1, z],
    [x, z + 1, 0, x, z + 1],
  ])
    if (!N.pozo.has(claveC(i, j))) d ? M.caja(X - 0.06, X + 0.06, y - LOSA, y + 0.07, z - 0.06, z + 1.06, e) : M.caja(x - 0.06, x + 1.06, y - LOSA, y + 0.07, Z - 0.06, Z + 0.06, e);
}

// lo más bajo del suelo en un metro
const bajoCelda = (x, z) => Math.min(mundoY(x, z), mundoY(x + 1, z), mundoY(x, z + 1), mundoY(x + 1, z + 1));
const naturalCelda = (x, z) => (enPlaya(x + 0.5, z + 0.5) ? Math.min(MAR.natural(x, z), MAR.natural(x + 1, z), MAR.natural(x, z + 1), MAR.natural(x + 1, z + 1)) : 0);

// ---------- la arena emparejada ----------
const LLANAS = new Map(); // celda -> [x, z]: lo que va a ras, las piletas, y los pisos que quedarían tapados por un médano
let llanasViejas = false,
  playaDe = '';
function fijarLlana(c, x, z) {
  const era = LLANAS.get(c);
  let es = null;
  if (enPlaya(x + 0.5, z + 0.5)) {
    // una casa abajo del agua: si el fondo queda más alto que su piso, se cava; a ras, también se rellena
    for (let n = -1; n >= MINN && !es; n--) {
      const N = NIV[n];
      if (!N.piso.has(c) || !enMar(n, x, z)) continue;
      const ras = N.suelo.get(c)?.[2] === 3;
      if (ras || altoCelda(x, z) > n * H - 0.08) es = [x, z, n * H - 0.06, ras ? 0 : 1];
    }
    const v = NIV[0].suelo.get(c);
    if (!es && (NIV[0].pil.has(c) || (v && (v[2] === 3 || altoCelda(x, z) > -0.02)))) es = [x, z, 0, 0];
  }
  if (es) LLANAS.set(c, es);
  else LLANAS.delete(c);
  if (String(es) !== String(era ?? null)) llanasViejas = true;
}
const altoCelda = (x, z) => Math.max(MAR.natural(x, z), MAR.natural(x + 1, z), MAR.natural(x, z + 1), MAR.natural(x + 1, z + 1));
// de metros sueltos [x, z, ...lo que sea] a pocos rectángulos: se juntan los que tienen lo mismo
function rectangulos(M, mas = 0) {
  const falta = new Map(),
    l = [];
  for (const [c, q] of M) falta.set(c, q.slice(2).join());
  for (const [x, z, ...que] of [...M.values()].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    const k = que.join(),
      hay = (X, Z) => falta.get(claveC(X, Z)) === k;
    if (!hay(x, z)) continue;
    let x1 = x + 1,
      z1 = z + 1;
    while (hay(x1, z)) x1++;
    const llena = Z => {
      for (let X = x; X < x1; X++) if (!hay(X, Z)) return false;
      return true;
    };
    while (llena(z1)) z1++;
    for (let X = x; X < x1; X++) for (let Z = z; Z < z1; Z++) falta.delete(claveC(X, Z));
    l.push([x - mas, z - mas, x1 + mas, z1 + mas, ...que]);
  }
  return l;
}
let playaT = 0;
function mirarPlaya() {
  if (!MAR) return;
  const t = performance.now();
  if (t > playaT) {
    playaT = t + 400;
    const c = MAR.config(),
      k = c.lado + '|' + c.lejos;
    if (k !== playaDe) {
      const primera = !playaDe;
      playaDe = k;
      NATU.clear();
      secosV = null;
      if (!primera && HAY) {
        NATU.clear();
        // corrieron el mar: todo lo que se apoya en la arena se mide de nuevo
        for (const [c, v] of NIV[0].suelo) fijarLlana(c, ...c.split('|').map(Number)), void v;
        for (const c of NIV[0].pil.keys()) fijarLlana(c, ...c.split('|').map(Number));
        for (const T of TROZOS.values()) ensuciar(T);
        for (const c of CASILLAS) c.tapa = true;
        llanasViejas = true;
      }
    }
  }
  if (!llanasViejas) return;
  llanasViejas = false;
  // un poco más ancho, para que el filo no quede en el aire
  MAR.allanar(rectangulos(LLANAS, 0.5));
  // la arena de alrededor cambió de altura: los pilotes y las bajadas de cerca llegan a otro lado
  for (const T of TROZOS.values()) if ((T.n >= 0 || T.mar) && (T.bajadas.size || [...T.pisos.keys()].some(c => NIV[T.n].suelo.get(c)?.[2]))) ensuciar(T);
  suelosV++;
}
let suelosV = 0; // sube cuando cambia la arena
MOTOR.cuando('cuadro', mirarPlaya, 74);

// ---------- pilotes y columnas ----------
let APOYO_F = null; // mientras se arma lo que se muestra antes de ponerlo
const apoyoDe = (n, x, z) => {
  if (APOYO_F) return APOYO_F.get(n + '|' + x + '|' + z) || 0;
  const a = NIV[n]?.suelo.get(claveC(x, z))?.[2] || 0;
  return a === 3 ? 0 : a;
};
// ¿hay un poste en esa esquina de la grilla? Devuelve { tipo, dx, dz (para qué lado se corre), de: la celda que lo dibuja }
function posteEn(n, X, Z) {
  const l = [
      [X - 1, Z - 1],
      [X, Z - 1],
      [X - 1, Z],
      [X, Z],
    ].map(([x, z]) => [apoyoDe(n, x, z), x, z]),
    s = l.filter(q => q[0]);
  if (!s.length) return null;
  const tres = v => ((v % 3) + 3) % 3 === 0,
    [a, b, c, d] = l.map(q => !!q[0]);
  if (s.length === 4 && !(tres(X) && tres(Z))) return null;
  if (s.length === 2 && ((a && b) || (c && d)) && !tres(X)) return null;
  if (s.length === 2 && ((a && c) || (b && d)) && !tres(Z)) return null;
  let dx = 0,
    dz = 0;
  for (const q of s) (dx += q[1] + 0.5 - X), (dz += q[2] + 0.5 - Z);
  return { tipo: Math.max(...s.map(q => q[0])), dx: Math.sign(dx) * 0.13, dz: Math.sign(dz) * 0.13, de: s[0] };
}
// hasta dónde baja: el suelo, o el primer piso que haya abajo
function pieDe(n, X, Z) {
  for (let m = n - 1; m >= Math.max(MINN, -6); m--)
    for (const [x, z] of [
      [X - 1, Z - 1],
      [X, Z - 1],
      [X - 1, Z],
      [X, Z],
    ])
      if (NIV[m].piso.has(claveC(x, z))) return altoDe(m) - 0.02;
  return mundoY(X, Z) - 0.4;
}
// un caño de ocho lados, parado
function cano(M, x, z, r, y0, y1, e) {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      b = ((i + 1) * Math.PI) / 4,
      p = [x + Math.cos(a) * r, z + Math.sin(a) * r],
      q = [x + Math.cos(b) * r, z + Math.sin(b) * r],
      m = (a + b) / 2;
    M.poli([[p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], [q[0], y0, q[1]]], [Math.cos(m), 0, Math.sin(m)], e, v => uvDe(v[1], (i + Math.hypot(v[0] - p[0], v[2] - p[1]) / 0.77) * r * 0.77));
  }
}
// oscuro donde lo moja la marea
const tramosPoste = (y0, y1, col) => {
  const m = clamp(MAR ? MAR.nivel + 0.35 : y0, y0, y1),
    osc = col.map((q, i) => q * [0.66, 0.74, 0.64][i]);
  return m > y0 + 0.02 && y0 < (MAR ? MAR.nivel : -99) ? [[y0, m, osc], [m, y1, col]] : [[y0, y1, col]];
};
function apoyos(M, n, x, z) {
  const tipo = apoyoDe(n, x, z);
  if (!tipo) return;
  const y1 = altoDe(n) - (n ? LOSA : 0.2),
    f = acab('pared', tipo === 1 ? 'tablas' : 'hormigon'),
    col = rgb(tipo === 1 ? '#8a6a4a' : '#a9a7a1'),
    e = { capa: f.capa, col, m1: 0, m2: 0, n, hab: 0 };
  for (const [X, Z] of [
    [x, z],
    [x + 1, z],
    [x, z + 1],
    [x + 1, z + 1],
  ]) {
    const p = posteEn(n, X, Z);
    if (!p || p.de[1] !== x || p.de[2] !== z) continue;
    const y0 = pieDe(n, X, Z);
    if (y1 - y0 < 0.12) continue;
    for (const [a, b, c] of tramosPoste(y0, y1, col))
      p.tipo === 1 ? cano(M, X + p.dx, Z + p.dz, 0.12, a, b, { ...e, col: c }) : M.caja(X + p.dx - 0.15, X + p.dx + 0.15, a, b, Z + p.dz - 0.15, Z + p.dz + 0.15, { ...e, col: c });
  }
  // las vigas de abajo, a lo largo de x: en los bordes y cada tres metros
  if (tipo !== 1 || y1 - pieDe(n, x, z) < 0.3) return;
  const v = (Z, s) => M.caja(x, x + 1, y1 - 0.17, y1, Z + s - 0.06, Z + s + 0.06, { ...e, col: col.map(q => q * 0.85) });
  if (!apoyoDe(n, x, z - 1)) v(z, 0.13);
  else if (((z % 3) + 3) % 3 === 0) v(z, 0);
  if (!apoyoDe(n, x, z + 1)) v(z + 1, -0.13);
}
// el piso de la planta baja (los seis centímetros de arriba ya los dibuja la baldosa), donde la arena quedó más abajo, se ve también de costado y de abajo
function panza(M, x, z, suelto, n = 0) {
  const y = altoDe(n) - LOSA,
    y1 = n * H,
    e = { capa: 255, col: [150, 134, 112], m1: 0, m2: 0, n, hab: 0 },
    P = (a, Y, b) => [x + a, Y, z + b],
    falta = (X, Z) => suelto || !NIV[n].piso.has(claveC(X, Z));
  // si abajo hay un cuarto, esa cara es su cielorraso
  if (suelto || !NIV[n - 1]?.cuarto.has(claveC(x, z))) M.poli([P(0, y, 0), P(1, y, 0), P(1, y, 1), P(0, y, 1)], [0, -1, 0], e, p => uvDe(p[0], p[2]));
  const uv = p => uvDe(p[0] + p[2], -p[1]);
  if (falta(x, z - 1)) M.poli([P(1, y, 0), P(0, y, 0), P(0, y1, 0), P(1, y1, 0)], [0, 0, -1], e, uv);
  if (falta(x, z + 1)) M.poli([P(0, y, 1), P(1, y, 1), P(1, y1, 1), P(0, y1, 1)], [0, 0, 1], e, uv);
  if (falta(x - 1, z)) M.poli([P(0, y, 0), P(0, y, 1), P(0, y1, 1), P(0, y1, 0)], [-1, 0, 0], e, uv);
  if (falta(x + 1, z)) M.poli([P(1, y, 1), P(1, y, 0), P(1, y1, 0), P(1, y1, 1)], [1, 0, 0], e, uv);
}

// ---------- piletas ----------
function pileta(M, x, z, v, suelto) {
  const N = NIV[0],
    p = v[0] / 100,
    hab = suelto ? 0 : habitacion(0, x, z),
    f = acab('piso', v[1]),
    e = { capa: f.capa, col: rgb(v[2] || f.colores[0]), m1: 0, m2: 2 | 16 | (v[3] ? 8 : 0), n: 0, hab },
    borde = { capa: acab('piso', 'marmol').capa, col: [226, 219, 206], m1: 0, m2: 2, n: 0, hab: 0 },
    otra = (X, Z) => (suelto ? suelto.get(claveC(X, Z)) : N.pil.get(claveC(X, Z))),
    piso = (X, Z) => N.piso.has(claveC(X, Z));
  const pared = (dx, dz) => !otra(x + dx, z + dz);
  // el fondo, en cuatro, un poco más oscuro contra las paredes
  for (const [a, b] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]])
    M.poli(
      [[a, b], [a, b + 0.5], [a + 0.5, b + 0.5], [a + 0.5, b]].map(([u, w]) => [x + u, -p, z + w]),
      [0, 1, 0],
      e,
      q => uvDe(q[0], q[2]),
      [[a, b], [a, b + 0.5], [a + 0.5, b + 0.5], [a + 0.5, b]].map(([u, w]) => ((u === 0 && pared(-1, 0)) || (u === 1 && pared(1, 0)) || (w === 0 && pared(0, -1)) || (w === 1 && pared(0, 1)) ? 0.72 : 1)),
    );
  for (const [dx, dz] of RUMBO) {
    const w = otra(x + dx, z + dz),
      c = dx ? (dx > 0 ? x + 1 : x) : dz > 0 ? z + 1 : z,
      P = (u, y) => (dx ? [c, y, z + u] : [x + u, y, c]),
      hay = piso(x + dx, z + dz) && !suelto,
      y1 = w ? -w[0] / 100 : hay ? PISO0 : -0.13; // más arriba está el borde de piedra
    if (y1 > -p + 0.001) {
      const cortes = [-p, ...[-0.9, P_AGUA].filter(q => q > -p + 0.05 && q < y1 - 0.02), y1];
      for (let i = 1; i < cortes.length; i++) {
        const [a, b] = [cortes[i - 1], cortes[i]];
        M.poli([P(0, a), P(1, a), P(1, b), P(0, b)], [-dx, 0, -dz], e, q => uvDe(dx ? q[2] : q[0], -q[1]), [a, a, b, b].map(y => (y <= -p + 0.01 ? 0.72 : 1)));
      }
    }
    // el borde de piedra, por afuera
    if (w || hay) continue;
    const A = 0.3,
      q = [c, dx + dz > 0 ? c + A : c - A].sort((a, b) => a - b),
      largo = dx ? z : x,
      // en las esquinas de afuera llega hasta la punta
      s0 = dx && !otra(x, z - 1) && !otra(x + dx, z - 1) ? A : 0,
      s1 = dx && !otra(x, z + 1) && !otra(x + dx, z + 1) ? A : 0;
    dx ? M.caja(q[0], q[1], -0.14, 0.055, largo - s0, largo + 1 + s1, borde) : M.caja(largo, largo + 1, -0.14, 0.055, q[0], q[1], borde);
  }
}
// de qué color es por adentro: el agua, que es transparente, toma algo de ese tono
const colorPile = v => rgb(v[2] || acab('piso', v[1]).colores[0]).map(q => q / 255);
// la superficie, en cuadraditos de medio metro para que las ondas la muevan
function armarAgua(T) {
  const l = [],
    P_AGUA_ = T.n * H + P_AGUA;
  for (const [x, z, v] of [...T.piletas.values(), ...T.pozos.values()]) {
    if (!v[3]) continue;
    for (let i = 0; i < 16; i++) {
      const a = x - ORIGEN[0] + (i & 3) / 4,
        b = z - ORIGEN[1] + (i >> 2) / 4,
        s = 0.25;
      l.push(a, P_AGUA_, b, a, P_AGUA_, b + s, a + s, P_AGUA_, b + s, a, P_AGUA_, b, a + s, P_AGUA_, b + s, a + s, P_AGUA_, b);
    }
  }
  if (T.agua) {
    gl.deleteVertexArray(T.agua.v);
    gl.deleteBuffer(T.agua.b);
    T.agua = null;
  }
  if (!l.length) return;
  const v = gl.createVertexArray(),
    b = gl.createBuffer();
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const C = [...T.piletas.values()].filter(q => q[2][3]).map(q => colorPile(q[2]));
  T.agua = { v, b, n: l.length / 3, col: C.length ? [0, 1, 2].map(i => C.reduce((s, q) => s + q[i], 0) / C.length) : null, mar: !C.length };
}

// ---------- bajadas: escalones hasta la arena o el agua, y escaleritas de mano ----------
// desde el medio del borde: hacia dónde sale, de qué altura y hasta cuál
function medidas(e) {
  if (e.m && e.mv === suelosV) return e.m;
  const s = e.v[2] ? -1 : 1,
    dx = e.d ? s : 0,
    dz = e.d ? 0 : s,
    cx = e.d ? e.x : e.x + 0.5,
    cz = e.d ? e.z + 0.5 : e.z,
    fuera = [e.d ? (s > 0 ? e.x : e.x - 1) : e.x, e.d ? e.z : s > 0 ? e.z : e.z - 1],
    dentro = [fuera[0] - dx, fuera[1] - dz],
    pil = e.n ? null : NIV[0].pil.get(claveC(...fuera)),
    y0 = e.n ? altoDe(e.n) : NIV[0].piso.has(claveC(...dentro)) ? PISO0 : pil ? 0.055 : mundoY(cx, cz),
    piso = u => {
      const X = cx + dx * u,
        Z = cz + dz * u;
      if (!e.n || NIV[0].pil.size) {
        const p = pileEn(X, Z);
        if (p) return -p[0] / 100;
      }
      for (let m = e.n - 1; m >= 0; m--) if (NIV[m].piso.has(claveC(Math.floor(X), Math.floor(Z)))) return altoDe(m);
      return mundoY(X, Z);
    };
  const agua = pil ? P_AGUA : MAR && MAR.costa(cx, cz) > 0 ? MAR.nivel : -99;
  let n = 0;
  if (e.v[0] === 'baja') {
    while (n < 60) {
      const y = y0 - (n + 1) * ESC_ALTO;
      if (y <= piso((n + 0.5) * ESC_LARGO) + 0.03 || y < agua - 1.75) break;
      n++;
    }
  }
  const abajo = e.v[0] === 'baja' ? y0 - n * ESC_ALTO : Math.max(piso(0.25), agua - 1.35);
  e.mv = suelosV;
  return (e.m = { dx, dz, cx, cz, y0, y1: abajo, n, largo: n * ESC_LARGO, pil: !!pil });
}
function bajada(M, e) {
  const m = medidas(e),
    { dx, dz, cx, cz } = m,
    // u: hacia afuera; w: a lo ancho, con 0 en el medio
    caja = (u0, u1, y0, y1, w0, w1, q) => {
      const X = dx ? [cx + dx * u0, cx + dx * u1] : [cx + w0, cx + w1],
        Z = dz ? [cz + dz * u0, cz + dz * u1] : [cz + w0, cz + w1];
      M.caja(Math.min(...X), Math.max(...X), y0, y1, Math.min(...Z), Math.max(...Z), q);
    };
  const pil = m.pil ? { m2: 16 | (pileEn(cx + dx * 0.3, cz + dz * 0.3)?.[3] ? 8 : 0) } : {};
  if (e.v[0] === 'baja') {
    const f = acab('piso', m.pil ? 'marmol' : 'deck'),
      col = rgb(e.v[1] || (m.pil ? '#e2dbce' : f.colores[0])),
      q = { capa: f.capa, col, m1: 0, m2: 0, n: e.n, hab: 0, ...pil },
      lado = { ...q, col: col.map(v => v * 0.72) },
      junta = s => {
        const v = NIV[e.n].baja.get(claveP(e.x + (e.d ? 0 : s), e.z + (e.d ? s : 0), e.d));
        return !!v && v.v[0] === 'baja' && v.v[2] === e.v[2];
      },
      a = junta(-1) ? 0.5 : 0.48,
      b = junta(1) ? 0.5 : 0.48;
    for (let i = 0; i < m.n; i++) {
      const y = m.y0 - (i + 1) * ESC_ALTO,
        u = i * ESC_LARGO;
      if (m.pil) {
        caja(u, u + ESC_LARGO, m.y1 - 0.2, y, -a, b, q);
        continue;
      }
      caja(u - 0.02, u + ESC_LARGO, y - 0.05, y, -a, b, q);
      for (const w of [-a + 0.02, b - 0.08]) caja(u, u + ESC_LARGO + 0.02, y - 0.3, y - 0.05, w, w + 0.06, lado);
    }
    return;
  }
  // de mano: dos parantes que pasan para arriba y se doblan hacia el piso, y los travesaños
  const metal = m.pil,
    q = { capa: metal ? 255 : acab('pared', 'tablas').capa, col: rgb(e.v[1] || (metal ? '#cfd6da' : '#8a6a4a')), m1: 0, m2: metal ? 2 : 0, n: e.n, hab: 0 },
    r = metal ? 0.022 : 0.035,
    u = 0.14,
    abajo = m.y1 + (metal ? 0.1 : -0.2);
  for (const w of [-0.24, 0.24]) {
    if (metal && abajo < P_AGUA) {
      caja(u - r, u + r, abajo, P_AGUA, w - r, w + r, { ...q, ...pil, m2: q.m2 | (pil.m2 || 0) });
      caja(u - r, u + r, P_AGUA, m.y0 + 0.62, w - r, w + r, q);
    } else caja(u - r, u + r, abajo, m.y0 + 0.85, w - r, w + r, q);
    if (metal) {
      caja(-0.34, u + r, m.y0 + 0.62, m.y0 + 0.62 + r * 2, w - r, w + r, q);
      caja(-0.34, -0.34 + r * 2, m.y0, m.y0 + 0.62, w - r, w + r, q);
    }
  }
  for (let y = m.y0 - 0.22; y > abajo + 0.1; y -= 0.29) caja(u - 0.03, u + 0.03, y - 0.02, y + 0.02, -0.24, 0.24, metal && y < P_AGUA ? { ...q, ...pil, m2: q.m2 | (pil.m2 || 0) } : q);
}
// las bajadas que hay cerca de un punto
function* bajadasEn(x, z) {
  if (!HAYB) return;
  for (const c of new Set([tc(x - 12) + '|' + tc(z), tc(x + 12) + '|' + tc(z), tc(x) + '|' + tc(z - 12), tc(x) + '|' + tc(z + 12), tc(x) + '|' + tc(z)])) {
    const s = BAJ_C.get(c);
    if (s) yield* s;
  }
}
let HAYB = 0;
const BAJ_C = new Map(); // "cx|cz" -> las que arrancan ahí
// a qué altura se pisa en los escalones de una bajada, o null
function altoBajada(e, x, z) {
  if (e.v[0] !== 'baja') return null;
  const m = medidas(e),
    u = (x - m.cx) * m.dx + (z - m.cz) * m.dz,
    w = Math.abs((x - m.cx) * m.dz + (z - m.cz) * m.dx);
  if (w > 0.56 || u < 0 || u > m.largo + 0.05) return null;
  return m.y0 - (Math.min(u + 0.1, m.largo) / ESC_LARGO) * ESC_ALTO;
}
// la escalerita de mano que se puede agarrar desde ahí, yendo para ese lado
function manoEn(x, z, vx, vz, y, lejos) {
  for (const e of bajadasEn(x, z)) {
    if (e.v[0] !== 'mano') continue;
    const m = medidas(e),
      X = m.cx + m.dx * 0.42,
      Z = m.cz + m.dz * 0.42;
    if (Math.hypot(X - x, Z - z) > lejos || y > m.y0 - 0.45 || y < m.y1 - 1.7 || vx * m.dx + vz * m.dz > -0.35) continue;
    return { x: m.cx - m.dx * 0.42, z: m.cz - m.dz * 0.42, g: m.y0, px: X, pz: Z, mano: 1 };
  }
  return null;
}

// en un tubo: si va para la escalerita sube, y si se cae por el hueco se agarra y baja
function tuboEn(x, z, vx, vz, y, cae) {
  const X = Math.floor(x),
    Z = Math.floor(z),
    c = claveC(X, Z),
    n = Math.floor((y + 0.3) / H),
    e = NIV[n]?.tubo.get(c) || NIV[n + 1]?.tubo.get(c);
  if (!e) return null;
  const [dx, dz] = RUMBO[e.v[2]],
    abajo = altoDe(e.n),
    arriba = altoDe(e.v[0]),
    px = X + 0.5 + dx * 0.08,
    pz = Z + 0.5 + dz * 0.08,
    b = { x: X + 0.5 + dx * 0.95, z: Z + 0.5 + dz * 0.95, px, pz, mano: 1 };
  if (y > abajo + 0.6 && (cae || y > arriba - 0.3)) return Math.max(Math.abs(x - X - 0.5), Math.abs(z - Z - 0.5)) < 0.4 ? { ...b, g: abajo, tope: arriba, vel: 2.8 } : null;
  if (y < arriba - 0.45 && vx * dx + vz * dz > 0.5) return { ...b, g: arriba, vel: 2.1 };
  return null;
}

// ---------- lo que le contamos al motor ----------
if (MAR)
  MAR.sumar({
    en(x, z, y) {
      if (!HAY) return null;
      const p = pileEn(x, z);
      if (p) {
        const g = suelo(x, z, y);
        return p[3] && g < P_AGUA ? { g, s: P_AGUA, col: colorPile(p) } : { g };
      }
      if (y < 0.3 && MINN < 0 && enPlaya(x, z)) {
        const X = Math.floor(x),
          Z = Math.floor(z),
          n = Math.min(-1, Math.floor((y + 0.15) / H));
        if (seco(n, X, Z) && !(NIV[n].pozo.has(claveC(X, Z)) && y < n * H + 0.02)) return { g: suelo(x, z, y), seco: true };
        // abajo de un hueco del piso, el agua llega hasta él
        for (let m = Math.max(n, MINN); m < 0; m++) {
          const c = claveC(X, Z);
          if (NIV[m].pozo.has(c)) return { g: suelo(x, z, y), s: m * H + P_AGUA, mar: true };
          if (NIV[m].piso.has(c)) break;
        }
      }
      return hayCerca(x, z) && enPlaya(x, z) ? { g: suelo(x, z, y) } : null;
    },
    // con algo construido, aunque esté lejos, la altura de todos la lleva el paso de este mod: si la contaran los dos, se sumaría dos veces
    manda: () => HAY,
    caida: j => pies(j).v,
    // los cuartos secos, los más cercanos primero
    secos(x, z) {
      if (!HAY || MINN >= 0) return null;
      const l = [];
      for (const q of secos()) {
        const d = Math.hypot(Math.max(q.x0 - x, x - q.x1, 0), Math.max(q.z0 - z, z - q.z1, 0));
        if (d < 120) l.push([d, q]);
      }
      return l.sort((a, b) => a[0] - b[0]).map(q => q[1]);
    },
    // las lámparas al aire libre, para que se reflejen en el agua
    luces: v => {
      const x = v.eye[0] + WR.x,
        z = v.eye[2] + WR.z,
        l = [];
      for (const q of SUELTAS.values()) if (q.y > P_AGUA && Math.hypot(q.x - x, q.z - z) < 70) l.push(q);
      return l;
    },
    cerca: (x, z) => {
      if (!HAY) return false;
      for (let n = Math.max(MINN, -6); n < 1; n++) if (NIV[n].pil.size || NIV[n].pozo.size) for (let i = -4; i < 5; i++) for (let k = -4; k < 5; k++) if (trozo(n, tc(x) + i, tc(z) + k)?.agua) return true;
      return false;
    },
    mallas(v) {
      const l = [],
        ox = ORIGEN[0] - WR.x,
        oz = ORIGEN[1] - WR.z;
      for (const T of TROZOS.values()) {
        if (!T.agua || (ED.on && T.n > ED.nivel)) continue;
        const x = T.cx * TR - ORIGEN[0] + ox,
          z = T.cz * TR - ORIGEN[1] + oz,
          d = Math.hypot(Math.max(x - v.eye[0], v.eye[0] - x - TR, 0), Math.max(z - v.eye[2], v.eye[2] - z - TR, 0));
        planosDe(v.VP);
        if (d < 400 && entra_(x, T.n * H - 0.6, z, x + TR, T.n * H + 0.4, z + TR)) {
          // más allá de donde se recorta el pasto, el agua va apenas arriba de él, como una tapa
          const lejos = !T.n && Math.max(Math.abs(x + TR / 2 - CO.C[0]), Math.abs(z + TR / 2 - CO.C[1])) > 54;
          l.push([d, { v: T.agua.v, n: T.agua.n, col: T.agua.col, mar: T.agua.mar, of: [ox, lejos ? 0.17 : 0, oz] }]);
        }
      }
      return l.sort((a, b) => b[0] - a[0]).map(q => q[1]);
    },
    borde(x, z, dx, dz, s, salta) {
      if (!HAY || !hayCerca(x, z)) return null;
      const m = manoEn(x, z, dx, dz, s - 1.2, 0.75);
      if (m) return m;
      if (!salta) return null;
      // apoyándose en un borde que esté apenas arriba del agua
      const aca = suelo(x, z, s - 0.6);
      // el más cercano, sin contar los que quedan a la espalda
      for (const l of [0.35, 0.6, 0.85, 1.15]) for (const [a, b] of [...RUMBO].sort((p, q) => q[0] * dx + q[1] * dz - p[0] * dx - p[1] * dz)) {
        if (a * dx + b * dz < -0.3) continue;
        const ex = !!a,
          X = x + a * l,
          Z = z + b * l,
          g = suelo(X, Z, s + 0.4);
        if (g < s - 0.05 || g > s + 0.9 || g - aca < 0.6) continue;
        // el filo: donde cambia la altura
        const c = ex ? (a > 0 ? Math.floor(X) : Math.ceil(X)) : b > 0 ? Math.floor(Z) : Math.ceil(Z),
          Q = ex ? c + a * 0.45 : x,
          W = ex ? z : c + b * 0.45;
        if (tope(Q, W, g) - g < 1.7) continue;
        return { x: Q, z: W, g: suelo(Q, W, g), px: ex ? c - a * 0.34 : x, pz: ex ? z : c - b * 0.34 };
      }
      return null;
    },
  });
// parado abajo de un tubo, con Espacio también se sube
if (MAR)
  MOTOR.cuando(
    'paso',
    () => {
      const j = JUG[0],
        q = j.P;
      if (!q.jq || j.paso || ED.on || MINN >= 0 || q.y > 0.05) return;
      const x = q.x + j.WR.x,
        z = q.z + j.WR.z,
        d = RUMBO.map(([a, b]) => tuboEn(x, z, a, b, pies(j).g, false)).find(Boolean);
      if (d && d.tope === undefined) (q.jq = false), MAR.trepar(j, d);
    },
    13,
  );
// a pie, contra una escalerita: también se sube
let bajado = '';
MOTOR.cuando(
  'paso',
  () => {
    const j = JUG[0],
      q = j.P;
    if (!MAR || j.paso || ED.on) return;
    if (MINN < 0) {
      const v = Math.hypot(q.vx, q.vz) || 1,
        c = claveC(Math.floor(q.x + j.WR.x), Math.floor(q.z + j.WR.z));
      // recién bajó: que no vuelva a subir hasta que se corra de ahí
      if (bajado && bajado !== c) bajado = '';
      const b = bajado ? null : tuboEn(q.x + j.WR.x, q.z + j.WR.z, q.vx / v, q.vz / v, pies(j).g + q.y, pies(j).v > 1 || q.y > 0.5);
      if (b && (b.tope !== undefined || v > 0.3)) {
        if (b.tope !== undefined) bajado = c;
        return MAR.trepar(j, b);
      }
    }
    if (!HAYB || q.y > 0.6) return;
    const v = Math.hypot(q.vx, q.vz);
    if (v < 0.3) return;
    const b = manoEn(q.x + j.WR.x, q.z + j.WR.z, q.vx / v, q.vz / v, pies(j).g + q.y, 0.5);
    if (b) MAR.trepar(j, b);
  },
  26.5,
);
