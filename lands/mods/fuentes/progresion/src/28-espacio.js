// ==================== el espacio de verdad ====================
// (27/12/2026, pedido de Demián: como en No Man's Sky, que el espacio deje de ser un fondo pintado)
// El planeta, la luna y el sol son tres bolas con lugar. Todo se cuenta en metros desde el centro del planeta. El suelo sigue siendo
// plano para caminar, y al subir se apoya en la bola (UNA, en 26-mapa.js).
// Una posición es { x, z } del mundo más la altura de verdad (y). El motor nunca ve más de 12.000 m de altura (TOPE_Y): lo que sobra va en
// ESPACIO.extra, y con eso el fondo dibuja todo del tamaño que toca.
const TOPE_Y = 12000,
  // la luna mide justo lo que da la vuelta a su mapa: así, de lejos y de cerca, cada cosa tiene el mismo tamaño
  ASTROS = { sol: { D: 912000, R: 24000 }, luna: { D: 61000, R: 12288 / (2 * Math.PI) }, domus: { D: 260000, R: 12288 / (2 * Math.PI) } }, // domus: el planeta de los gusanos (61-domus.js)
  // la luna no está justo enfrente del sol: así, desde ella, el planeta se ve con su borde iluminado
  LADO_LUNA = (25 * Math.PI) / 180,
  ESPACIO = { extra: 0 },
  ORBITA_T = [800, 1000], // hasta acá, ir derecho es dar la vuelta a la Tierra; desde acá, alejarse
  LEJOS_T = [2800, 3600], // desde esta altura, las cosas de la Tierra se ubican en el espacio y no sobre el mapa
  sube_ = (a, b, x) => {
    const k = clamp((x - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
  },
  cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  mod24 = h => ((h % 24) + 24) % 24,
  // alrededor de qué gira el cielo, y el sol a las seis y a las doce, vistos desde el campamento
  EJE = norm(cruz(solDe(6), solDe(12))),
  SEIS = solDe(6),
  DOCE = cruz(EJE, SEIS),
  // hacia dónde queda cada uno, visto desde el campamento
  // domus queda casi de costado al sol: desde allá la Tierra se ve por la mitad
  haciaDe = { sol: h => solDe(h), domus: h => { const s = solDe(h), c = norm(cruz(s, EJE)); return norm(s.map((v, i) => v * 0.22 + EJE[i] * 0.16 + c[i])); }, luna: h => solDe(h).map((v, i) => EJE[i] * Math.sin(LADO_LUNA) - v * Math.cos(LADO_LUNA)) };
// para dónde quedan la x, el arriba y la z de un lugar, en el planeta
function marcoEn(x, z) {
  const [lon, lat] = aPlaneta(x, z),
    [c, s] = RUMBOS[MUNDO_P.d.k],
    a = lon / PL.R,
    b = lat / PL.R,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    E = [-sa, 0, ca],
    S = [-sb * ca, cb, -sb * sa];
  return [E.map((v, i) => v * c + S[i] * s), [cb * ca, sb, cb * sa], S.map((v, i) => v * c - E[i] * s)];
}
const alPlaneta = (F, v) => [0, 1, 2].map(i => F[0][i] * v[0] + F[1][i] * v[1] + F[2][i] * v[2]),
  deAca = (F, v) => F.map(e => dot(e, v)),
  marcoCampo = () => marcoEn(ANCLA[0], ANCLA[1]),
  aca = () => [casa.P.x + casa.WR.x, casa.P.z + casa.WR.z],
  altoAca = () => casa.P.y + (casa.P.g || 0) + ESPACIO.extra;
// ---- la luna, para caminarla ----
// Es otro pedazo del mismo mapa plano, lejísimos para el lado de la x: ahí todo (pisar, construir, la nave) anda igual que en el planeta.
// Da la vuelta cada 12.288 m en x, y en z llega hasta los polos, a 3072. enL(x): ¿eso queda en la luna?
const LUNA_M = { X: 204800, VUELTA: 12288, POLO: 3072, RP: 12288 / (2 * Math.PI), R: ASTROS.luna.R, ENTRA: 900, SALE: 1200 }, // hasta esa altura se la sobrevuela siguiendo su curva
  // y más lejos todavía, domus. Mide lo mismo que la luna y su mapa empieza a un número justo de vueltas: por eso casi todo lo de la luna le sirve
  // igual. enL(x): afuera de la Tierra, en cualquiera de los dos. enD(x): en domus
  X_DOMUS = LUNA_M.X + 12288 * 25,
  enL = x => x > 100000 && x < 900000,
  enD = x => x > 400000 && x < 900000,
  cuL = x => (enD(x) ? 'domus' : 'luna'),
  X_DE = { luna: LUNA_M.X, domus: X_DOMUS },
  enDomus = (j = casa) => MUNDO_P && enD(j.P.x + j.WR.x),
  enLuna = (j = casa) => MUNDO_P && enL(j.P.x + j.WR.x),
  LUGAR_L = n => alPlaneta(marcoCampo(), haciaDe[n](HOUR)).map(v => v * ASTROS[n].D);
// los ejes de la luna: el primero mira al sol, así que siempre le da del mismo lado; el segundo va a los polos
function ejesLuna(h = HOUR) {
  const C0 = marcoCampo(),
    A = alPlaneta(C0, solDe(h)),
    B = alPlaneta(C0, EJE);
  return [A, B, cruz(A, B)];
}
// lo mismo que marcoEn, parado en la luna
function marcoLuna(x, z) {
  const [A, B, C] = ejesLuna(),
    a = (x - LUNA_M.X) / LUNA_M.RP,
    b = z / LUNA_M.RP,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    q = (u, v, w) => A.map((e, i) => e * u + B[i] * v + C[i] * w);
  return [q(-sa, 0, ca), q(cb * ca, sb, cb * sa), q(-sb * ca, cb, -sb * sa)];
}
// del espacio (metros desde el centro del planeta) a un lugar de cada uno, y al revés
// x: en cuál de los dos
const deLuna = (G, y, x) => LUGAR_L(cuL(x)).map((v, i) => v + G[1][i] * (LUNA_M.R + y));
function aLuna(p, n_ = 'luna') {
  const c = LUGAR_L(n_),
    r = p.map((v, i) => v - c[i]),
    n = Math.hypot(...r),
    [a, b, d] = ejesLuna().map(e => dot(e, r) / n);
  return { x: X_DE[n_] + Math.atan2(d, a) * LUNA_M.RP, y: n - LUNA_M.R, z: Math.asin(clamp(b, -1, 1)) * LUNA_M.RP };
}
function deEspacio(p) {
  const n = Math.hypot(...p),
    lat = Math.asin(clamp(p[1] / n, -1, 1)) * PL.R,
    lon = Math.atan2(p[2], p[0]) * PL.R - MUNDO_P.d.lon,
    [dx, dz] = deCorrida(lon - Math.round(lon / PL.VUELTA) * PL.VUELTA, lat - MUNDO_P.d.lat);
  return { x: dx + ANCLA[0], y: n - PL.R, z: dz + ANCLA[1] };
}
// alguien parado en la luna, contado como si flotara en el espacio: { x, y, z } arriba del planeta, y los dos marcos
function ojoLuna(x, y, z) {
  const G = marcoLuna(x, z),
    p = deLuna(G, y, x),
    s = deEspacio(p);
  return { G, p, s, F: marcoEn(s.x, s.z) };
}
// el sol y la luna vistos desde un lugar: hacia dónde quedan, y a cuánto (en metros)
function astrosEn(F, H, h = HOUR) {
  const [s, l] = ['sol', 'luna'].map(n => deAca(F, alPlaneta(marcoCampo(), haciaDe[n](h)))),
    alto = (PL.R + H) * sube_(1900, ARRIBA, H),
    ver = (d, D) => [d[0] * D, d[1] * D - alto, d[2] * D];
  return { s, sol: ver(s, ASTROS.sol.D), luna: ver(l, ASTROS.luna.D) };
}
MUNDO.astros = s0 => {
  if (!MUNDO_P) return null;
  if (enLuna()) {
    // desde la luna: el sol, y en el lugar de ella, el planeta
    const [x, z] = aca(),
      { G, p } = ojoLuna(x, altoAca(), z);
    return [norm(deAca(G, LUGAR_L('sol').map((v, i) => v - p[i]))), norm(deAca(G, p.map(v => -v)))];
  }
  const q = astrosEn(marcoEn(...aca()), altoAca());
  return [norm(q.sol), norm(q.luna)];
};
// cuánto hay que girar el cielo del campamento para el lugar donde uno está
MUNDO.marco = () => {
  if (!MUNDO_P) return null;
  const [x, z] = aca(),
    F = enL(x) ? ojoLuna(x, altoAca(), z).F : marcoEn(x, z),
    C0 = marcoCampo();
  return F.map(f => C0.map(c => dot(f, c)));
};
MUNDO.bola = () => (MUNDO_P && BOLA.R > 1 ? BOLA : null);
MUNDO.cuerpos = () => {
  if (!MUNDO_P || !BOLA.ojo) return null;
  const F = marcoEn(...BOLA.ojo),
    C0 = marcoCampo(),
    q = astrosEn(F, BOLA.H),
    { sol, luna } = ASTROS,
    e1 = deAca(F, alPlaneta(C0, solDe(HOUR))),
    e3 = deAca(F, alPlaneta(C0, EJE)),
    e2 = cruz(e3, e1);
  return {
    sol: q.s,
    haciaSol: norm(q.sol),
    haciaLuna: norm(q.luna),
    uSol: [...q.sol.map(v => v / sol.R), sol.R / PL.R],
    uLuna: [...q.luna.map(v => v / luna.R), luna.R / PL.R],
    giroLuna: [0, 1, 2].flatMap(i => [e1[i], e2[i], e3[i]]),
  };
};

// ---------- la hora de cada lugar ----------
// HOUR es la del campamento donde empezó la partida. En otro lado del planeta es más temprano o más tarde, según por dónde le va el sol
function husoDe(x, z) {
  // en la luna el sol está quieto: vale la hora del campamento
  if (!MUNDO_P || enL(x)) return 0;
  const u = deAca(marcoCampo(), marcoEn(x, z)[1]);
  return (-wrap(Math.atan2(dot(u, DOCE), dot(u, SEIS)) - Math.atan2(DOCE[1], SEIS[1])) * 12) / Math.PI;
}
const horaEn = (x, z) => mod24(HOUR + husoDe(x, z));
// La hora es de la Tierra y de ningún otro lado (28/12/2026, de Demián: "la hora solamente existe en la Tierra y solamente se puede saber la de la
// Tierra"). Afuera no es de día ni de noche: el reloj muestra la de la última base de la Tierra, y dice que es de ahí
const fueraT = () => !!MUNDO_P && (enLuna() || altoAca() > 1700);
MUNDO.fuera = fueraT;
function husoAca() {
  if (!MUNDO_P || !progresion()) return 0;
  if (fueraT()) {
    const m = camaBase();
    return m && !enL(m.x) ? husoDe(m.x, m.z) : 0;
  }
  return husoDe(...aca());
}
const horaAca = () => mod24(HOUR + husoAca());
MUNDO.husos = husoAca;
// desde el espacio, por dónde se ve un lugar del suelo
MUNDO.verDesde = q => {
  const H = altoAca();
  if (!MUNDO_P) return null;
  if (enLuna() || enL(q.x)) {
    // las dos cosas en la luna: el mismo lugar, más abajo según lo lejos que esté
    const [a, b] = aca();
    if (enL(a) && enL(q.x) && cuL(a) === cuL(q.x)) return enBolaL(q);
    const
      yo = enL(a) ? ojoLuna(a, H, b) : { G: marcoEn(a, b), p: lugarEnPlaneta(marcoEn(a, b), H) },
      el = enL(q.x) ? deLuna(marcoLuna(q.x, q.z), q.y, q.x) : lugarEnPlaneta(marcoEn(q.x, q.z), q.y),
      d = deAca(yo.G, el.map((v, i) => v - yo.p[i]));
    return { x: a + d[0], y: H - ESPACIO.extra + d[1], z: b + d[2], tapa: H < LEJOS_T[0] && d[1] < 0 };
  }
  if (H < LEJOS_T[0]) return CURVA_L.va ? enBolaL(q) : null;
  const [x, y, z] = comoSeVe(q, H).p,
    [a, b] = aca();
  // detrás del planeta no se ve
  return { x, y, z, tapa: H > LEJOS_T[1] && Math.hypot(x - a, y - H + ESPACIO.extra, z - b) > Math.sqrt((PL.R + H) ** 2 - PL.R ** 2) * 1.01 || H > 3e5 };
  // de tan lejos, el planeta es un puntito: los carteles de sus lugares se enciman
};
MUNDO.alturaSolEn = (x, z) => (MUNDO_P && enL(x) ? Math.cos((x - LUNA_M.X) / LUNA_M.RP) * Math.cos(z / LUNA_M.RP) : MUNDO_P ? deAca(marcoEn(x, z), alPlaneta(marcoCampo(), solDe(HOUR)))[1] : SUN[1]);
// el sol también cambia de lugar cuando el que se mueve es uno, aunque la hora esté quieta
let solVisto = null;
MOTOR.cuando(
  'cuadro',
  () => {
    if (!MUNDO_P) return;
    const q = [...aca(), altoAca()];
    if (solVisto && Math.hypot(...q.map((v, i) => v - solVisto[i])) < 1) return;
    solVisto = q;
    setHour(HOUR);
  },
  5,
);

// ---------- moverse por el espacio ----------
const deMatriz = m => {
    // m: las tres columnas de un giro
    const [[a, d, g], [b, e, h], [c, f, i]] = m,
      t = a + e + i;
    let q;
    if (t > 0) q = [h - f, c - g, d - b, 1 + t];
    else if (a > e && a > i) q = [1 + a - e - i, b + d, c + g, h - f];
    else if (e > i) q = [b + d, 1 + e - a - i, f + h, c - g];
    else q = [c + g, f + h, 1 + i - a - e, d - b];
    const l = Math.hypot(...q);
    return q.map(v => v / l);
  },
  // una parte de un giro
  parteDe = (q, k) => {
    if (k >= 1) return q;
    const s = q[3] < 0 ? -1 : 1,
      a = Math.acos(clamp(q[3] * s, -1, 1)) * k,
      l = Math.hypot(q[0], q[1], q[2]) || 1,
      n = (Math.sin(a) * s) / l;
    return [q[0] * n, q[1] * n, q[2] * n, Math.cos(a)];
  },
  lugarEnPlaneta = (F, H) => F[1].map(v => v * (PL.R + H));
// N: { x, y, z, vx, vy, vz, giro, cab, rollo, hora }. Lo mueve dt segundos derecho en el espacio, y le corrige para dónde mira:
// abajo suyo el planeta es redondo, así que ir derecho es alejarse. Bien arriba deja de girar con el planeta, y lo ve girar
function moverEnEspacio(N, dt, girar) {
  const k = sube_(...ORBITA_T, N.y),
    R = PL.R,
    pasa = (wrap(((HOUR - (N.hora ?? HOUR)) * Math.PI) / 12) * 12) / Math.PI;
  N.hora = HOUR;
  if (k <= 0) {
    N.x += N.vx * dt;
    N.y += N.vy * dt;
    N.z += N.vz * dt;
    return;
  }
  const F = marcoEn(N.x, N.z),
    v = [N.vx, N.vy, N.vz];
  let gira = e => e;
  if (k < 1) {
    const [c, s] = RUMBOS[MUNDO_P.d.k],
      lat = aPlaneta(N.x, N.z)[1],
      g = (1 + (R / (R + N.y) - 1) * k) * dt,
      e = 1 + (1 / Math.max(0.2, Math.cos(lat / R)) - 1) * k,
      [dx, dz] = deCorrida((v[0] * c - v[2] * s) * g * e, (v[0] * s + v[2] * c) * g);
    N.x += dx;
    N.z += dz;
    N.y += v[1] * dt;
  } else {
    let p = lugarEnPlaneta(F, N.y);
    const d = alPlaneta(F, v);
    p = p.map((q, i) => q + d[i] * dt);
    // gira con el cielo y no con el planeta
    const a = (pasa * Math.PI * sube_(ARRIBA, 20000, N.y)) / 12;
    if (a) {
      const e = alPlaneta(marcoCampo(), EJE),
        q = [...e.map(w => w * Math.sin(a / 2)), Math.cos(a / 2)];
      gira = w => qrot(q, ...w);
      p = gira(p);
    }
    p = sinAtravesar(N, F, p, gira);
    if (window.UNIVERSO) p = UNIVERSO.borde(p);
    Object.assign(N, deEspacio(p));
  }
  const G = marcoEn(N.x, N.z),
    // adentro del aire, derecho es siguiendo la curva; afuera, en línea recta, como en su juego (29/12/2026)
    q = parteDe(deMatriz(F.map(e => deAca(G, gira(e)))), sube_(...ORBITA_T, N.y));
  [N.vx, N.vy, N.vz] = qrot(q, N.vx, N.vy, N.vz);
  girar(N, q);
}
// llegar a la luna y salir de ella: cambia de mapa sin que se note, con todo mirando para el mismo lado
function pasarLuna(N, girar) {
  if (!MUNDO_P) return;
  let F, G;
  if (enL(N.x)) {
    if (N.y < LUNA_M.SALE) return;
    const o = ojoLuna(N.x, N.y, N.z);
    [F, G] = [o.G, o.F];
    Object.assign(N, o.s);
  } else {
    if (N.y < 20000) return;
    F = marcoEn(N.x, N.z);
    const p = lugarEnPlaneta(F, N.y),
      l = ['luna', 'domus'].map(n => aLuna(p, n)).find(l => l.y <= LUNA_M.ENTRA);
    if (!l) return;
    Object.assign(N, l);
    G = marcoLuna(N.x, N.z);
  }
  const q = deMatriz(F.map(e => deAca(G, e)));
  [N.vx, N.vy, N.vz] = qrot(q, N.vx, N.vy, N.vz);
  N.hora = HOUR;
  girar(N, q);
}
const lugarDe_ = n => alPlaneta(marcoCampo(), haciaDe[n](HOUR)).map(v => v * ASTROS[n].D);
// ni la luna ni el sol se atraviesan: se los rodea
const PISO_ASTRO = { sol: ASTROS.sol.R * 1.2, luna: ASTROS.luna.R + 45, domus: ASTROS.domus.R + 120 };
function sinAtravesar(N, F, p, gira) {
  for (const n of ['sol', 'luna', 'domus']) {
    const c = lugarDe_(n),
      r = p.map((v, i) => v - c[i]),
      l = Math.hypot(...r),
      m = PISO_ASTRO[n];
    if (l > m * 3) continue;
    const e = r.map(v => v / l),
      v = gira(alPlaneta(F, [N.vx, N.vy, N.vz])),
      // cuanto más cerca, más despacio se le puede ir encima
      va = -dot(v, e),
      tope = Math.max(0, l - m) * 1.2;
    if (va > tope) {
      const w = v.map((q, i) => q + e[i] * (va - tope)),
        u = Math.hypot(...v),
        s = Math.min(1, u / (Math.hypot(...w) || 1));
      // lo que venía de frente se convierte en pasarle por al lado. Se guarda como se ve desde la nave
      const G = F.map(gira);
      [N.vx, N.vy, N.vz] = deAca(G, w.map(q => q * s));
    }
    if (l < m) p = c.map((q, i) => q + e[i] * m);
  }
  const n = Math.hypot(...p),
    fin = window.UNIVERSO?.abierto ? 6e7 : ASTROS.sol.D * 1.5;
  return n > fin ? p.map(v => (v * fin) / n) : p;
}
// a cuánto está de lo que tenga más cerca. De eso sale la velocidad: lejos de todo se va rapidísimo, y al llegar se frena solo
function lejosDeTodo(N, orbita) {
  if (MUNDO_P && enL(N.x)) return Math.max(0, N.y - 100);
  const h = N.y - orbita;
  if (!MUNDO_P || h <= 0) return Math.max(0, h);
  const F = marcoEn(N.x, N.z),
    p = lugarEnPlaneta(F, N.y),
    v = alPlaneta(F, [N.vx, N.vy, N.vz]),
    va = Math.hypot(...v);
  let l = h;
  for (const n of ['sol', 'luna', 'domus']) {
    const c = lugarDe_(n);
    const r = c.map((v, i) => v - p[i]),
      d = Math.hypot(...r);
    // al sol se le puede pasar por al lado sin frenar: solo cuenta si se va para él
    if (n === 'sol' && va > 100 && h > 1e5) {
      const t = dot(r, v) / va;
      if (t < 0 || d * d - t * t > (PISO_ASTRO.sol * 1.25) ** 2) {
        l = Math.min(l, Math.max(d * 1.5, 150000));
        continue;
      }
    }
    l = Math.min(l, Math.max(0, d - PISO_ASTRO[n]));
  }
  // más allá, los sistemas de los demás (60-universo.js)
  return Math.min(l, window.UNIVERSO?.cerca(p) ?? 1e9);
}
// dónde se ve a otro que también anda por el espacio: { p, q }, su lugar en el mundo y cuánto se lo ve girado. Cerca del suelo, tal cual
function comoSeVe(N, cuanto = N.y) {
  const H = altoAca(),
    [x, z] = aca(),
    k = MUNDO_P && !enL(x) && !enL(N.x) ? sube_(LEJOS_T[0], LEJOS_T[1], Math.min(cuanto, H)) : 0,
    p = [N.x, N.y - ESPACIO.extra, N.z];
  if (k <= 0) return { p, q: null };
  const F = marcoEn(x, z),
    G = marcoEn(N.x, N.z),
    yo = lugarEnPlaneta(F, H),
    r = deAca(F, lugarEnPlaneta(G, N.y).map((v, i) => v - yo[i])),
    w = [x + r[0], H - ESPACIO.extra + r[1], z + r[2]];
  return { p: p.map((v, i) => v + (w[i] - v) * k), q: parteDe(deMatriz(G.map(e => deAca(F, e))), k) };
}
