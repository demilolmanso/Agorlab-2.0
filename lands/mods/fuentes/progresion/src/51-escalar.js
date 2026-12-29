// ==================== escalar y soltar el cuerpo ====================
// Escalar: al ir contra una pared de piedra de la montaña, se agarra solo. Las manos y los pies se apoyan de verdad en la piedra.
// En la nieve no hay de dónde agarrarse: se sube apenas, y quieto uno se va para abajo. La gracia es buscar el camino por la piedra.
// Soltar el cuerpo (el "trapo"): con el vuelo apagado, saltar y tocar Espacio otra vez en el aire afloja el cuerpo. Cae, rebota y resbala
// por lo que haya abajo, y en la nieve muchísimo, hasta volver a tocar Espacio
{
const NUDO = { P: null }, // el escalador de este aparato
  suaveT = (dt, v) => 1 - Math.exp(-dt * v);
// el mismo azar que usa el dibujo del suelo (vn en los shaders), para saber si justo ahí hay nieve o piedra
function vnJS(x, y) {
  const u = x - 0.5,
    v = y - 0.5,
    i = Math.floor(u),
    k = Math.floor(v),
    a = u - i,
    b = v - k,
    q = (i, k) => nz[(k & 63) * 64 + (i & 63)] / 255;
  return (q(i, k) * (1 - a) + q(i + 1, k) * a) * (1 - b) + (q(i, k + 1) * (1 - a) + q(i + 1, k + 1) * a) * b;
}
// para dónde sube el terreno, y cuánto (metros por metro)
function cuesta(x, z, e = 0.8) {
  const gx = (AGUA.relieve(x + e, z) - AGUA.relieve(x - e, z)) / (2 * e),
    gz = (AGUA.relieve(x, z + e) - AGUA.relieve(x, z - e)) / (2 * e);
  return [gx, gz, Math.hypot(gx, gz)];
}
// cuánta nieve hay ahí, de 0 a 1: la cuenta del dibujo (niR), sin lo más fino. j: el dibujo cuenta desde donde está el jugador
function nieveEn(x, z) {
  if (!AGUA.nieve?.(x, z)) return 0;
  const h = relieve(x, z),
    [gx, gz, g] = cuesta(x, z, 2),
    ny = 1 / Math.sqrt(1 + g * g),
    X = x - WR.x,
    Z = z - WR.z,
    w = 1 - suaveR(0.74, 0.9, ny),
    l = suaveR(0.35, 0.65, g > 1e-3 ? (gx * gx) / (g * g) : 0.5),
    f0 = vnJS(X * 0.11, Z * 0.11),
    f1 = vnJS(X * 0.45, Z * 0.45) * (1 - w) + (vnJS(X * 0.45, h * 0.45) * (1 - l) + vnJS(Z * 0.45, h * 0.45) * l) * w,
    az = (vnJS(X * 0.05, Z * 0.05) - 0.5) * 0.75 + (f0 - 0.5) * 0.75 + (f1 - 0.5) * 0.6;
  return suaveR(-0.1, 0.3, (h + (1 - relieve(x, z, 3)) * 80 - 190) / 95 + az) * suaveR(-0.35, 0.35, (ny - 0.6) / 0.13 + az * 0.9);
}
// una pose nueva, mezclada con la de antes: w va de 0 a 1
function ponerPose(E, w, L, pies, lugar) {
  const mezcla = (A, i, D, Q) => {
    const g = D[i] * Q[0] + D[i + 1] * Q[1] + D[i + 2] * Q[2] + D[i + 3] * Q[3] < 0 ? -1 : 1;
    let l = 0;
    for (let n = 0; n < 4; n++) l += (A[i + n] = D[i + n] * (1 - w) + Q[n] * g * w) ** 2;
    l = 1 / Math.sqrt(l || 1);
    for (let n = 0; n < 4; n++) A[i + n] *= l;
  };
  L.forEach((Q, i) => mezcla(AC.pose, i * 4, E.de, Q));
  pies.forEach((Q, i) => mezcla(AC.ft, i * 4, E.pies, Q));
  lugar.forEach((v, i) => (AC.pose[44 + i] = E.de[44 + i] * (1 - w) + v * w));
}
const quietarCabeza = (k, cab = 0) => {
  AC.hy += -AC.hy * k;
  AC.hp += (cab - AC.hp) * k;
  AC.cy += -AC.cy * k;
  AC.cp += -AC.cp * k;
  AC.iw = AC.qb = 0;
  AC.ts = 0;
};
const estabaAsi = () => ({ de: Float32Array.from(AC.pose), pies: Float32Array.from(AC.ft) });

const menosV = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// el giro que lleva los ejes del cuerpo a estos: x para la izquierda, y para arriba, z para adelante
function giroDe(x, y) {
  y = norm(y);
  const z = norm(cruz(x, y));
  x = cruz(y, z);
  const t = x[0] + y[1] + z[2];
  let q;
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  } else if (x[0] > y[1] && x[0] > z[2]) {
    const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  } else if (y[1] > z[2]) {
    const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  } else {
    const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
    q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
  }
  return q;
}
// ---------- escalar ----------
// Se trepa por agarres: una mano se estira bien arriba mientras sube el pie contrario, se afirman, y el cuerpo sube tirando de ellos.
// Lo que está agarrado queda quieto en la piedra. Todo se calcula en tres ejes: x a la izquierda, y arriba, z contra la pared, desde P
const CICLO = 0.82, // metros que se suben con una vuelta entera: una mano y después la otra
  SUELTO = 0.4, // qué parte de la vuelta pasa cada mano buscando el agarre que sigue
  // dónde descansa cada uno, medido desde la cadera: [ladera arriba, al costado, en qué momento se mueve]
  AGARRES = [[0.84, 0.3, 0], [0.84, -0.3, 0.5], [-0.4, 0.19, 0.56], [-0.4, -0.19, 0.06]];
const nuevoEscalar = () => ({ ...estabaAsi(), t: 0, fase: 0.02, va: [1, 0], v: [0, 0], salto: 0, ru: 0, n: null, mira: 0, quieto: 0 });
const sumaV = (...l) => l.reduce((a, [v, k]) => [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k], [0, 0, 0]);
// el codo o la rodilla: a mitad de camino, y doblado para el lado que se le dice
function codoDe(A, B, a, b, polo) {
  let d = menosV(B, A);
  const l = clamp(Math.hypot(...d), Math.abs(a - b) + 0.03, a + b - 0.004);
  d = norm(d);
  const q = polo[0] * d[0] + polo[1] * d[1] + polo[2] * d[2],
    lado = norm([polo[0] - d[0] * q, polo[1] - d[1] * q, polo[2] - d[2] * q]),
    f = (a * a - b * b + l * l) / (2 * l),
    h = Math.sqrt(Math.max(0, a * a - f * f));
  return [sumaV([A, 1], [d, f], [lado, h]), sumaV([A, 1], [d, l])];
}
// la pared donde está, suavizada: para dónde sube y cuán parada es
function pared(E, x, z, dt) {
  const [gx, gz] = cuesta(x, z, 1.1),
    k = E.n ? suaveT(dt, 7) : 1;
  E.n ||= [gx, gz];
  E.n[0] += (gx - E.n[0]) * k;
  E.n[1] += (gz - E.n[1]) * k;
  const g = Math.hypot(...E.n) || 1e-3;
  return { ux: E.n[0] / g, uz: E.n[1] / g, g, th: clamp(Math.atan(g), 0.45, 1.36) };
}
function poseEscalar(E, Q, dt) {
  const w = suaveR(0, 0.32, E.t),
    st = Math.sin(Q.th),
    ct = Math.cos(Q.th),
    X = [1, 0, 0],
    A = [0, st, ct], // ladera arriba
    N = [0, ct, -st], // para afuera de la piedra
    s = E.salto > 0 ? Math.sin(Math.min(1, E.salto) * Math.PI) : 0,
    o = Math.cos(E.fase * 2 * Math.PI), // 1 cuando está de un lado, -1 del otro
    mueve = Math.min(1, Math.hypot(...E.v) / 0.5),
    // un lugar pegado a la piedra de verdad, con sus vueltas: a ladera arriba, b al costado, e separado
    en = (a, b, e) => {
      const q = sumaV([A, a], [X, b], [N, e]),
        h = AGUA.relieve(P.x + WR.x + Q.uz * q[0] + Q.ux * q[2], P.z + WR.z - Q.ux * q[0] + Q.uz * q[2]) - P.g;
      return sumaV([q, 1], [N, clamp(e - (q[1] - h) / Math.sqrt(1 + Q.g * Q.g), -0.3, 0.3)]);
    },
    base = 0.72 / st, // cuánto más arriba de los pies va la cadera
    // la cadera se va para el lado del pie que empuja, y se despega un poco cuando tira
    cad = en(base, -0.055 * o * mueve, 0.24 + 0.03 * Math.cos(E.fase * 4 * Math.PI) * mueve + 0.16 * s),
    rol = 0.13 * o * mueve + 0.1 * E.va[1] * mueve,
    ejes = (r, atras, gira) => {
      const y = norm(sumaV([A, Math.cos(r)], [X, -Math.sin(r)], [N, atras]));
      return [norm(sumaV([X, Math.cos(r)], [A, Math.sin(r)], [N, gira])), y];
    },
    [xc, yc] = ejes(-rol * 0.7, 0.05, 0.1 * o * mueve),
    [xh, yh] = ejes(rol, 0.2 - 0.12 * mueve, -0.16 * o * mueve),
    cin = sumaV([cad, 1], [yc, 6 * PXL]),
    cuello = sumaV([cin, 1], [yh, 6 * PXL]);
  const punta = i => {
    const [a, b, f] = AGARRES[i],
      p = (((E.fase + f) % 1) + 1) % 1,
      largo = CICLO * (1 - SUELTO);
    let t, sale;
    if (p < SUELTO) {
      const k = suaveR(0, 1, p / SUELTO);
      t = -0.5 + k;
      sale = Math.sin((p / SUELTO) * Math.PI);
    } else ((t = 0.5 - (p - SUELTO) / (1 - SUELTO)), (sale = 0));
    const mano = i < 2,
      // al impulsarse, las dos manos arriba y los pies colgando
      a1 = (a + E.va[0] * t * largo) * (1 - s) + (mano ? 1.08 : -0.62) * s,
      b1 = b + E.va[1] * t * largo * (mano ? 0.75 : 0.5) * (1 - s) + (mano ? Math.sign(b) * 0.06 * sale : 0);
    return en(base + a1, b1, (mano ? 0.045 : 0.07) + (mano ? 0.15 : 0.13) * sale + (mano ? 0.02 : 0.1) * s);
  };
  const L = [giroDe(xc, yc), giroDe(xh, yh), giroDe(sumaV([X, 1], [N, -0.35 * E.va[1] * mueve]), norm(sumaV([A, 1], [N, 0.12 + 0.34 * E.mira], [X, -0.12 * E.va[1] * mueve])))],
    pies = [];
  for (const i of [0, 1]) {
    const l = i ? -1 : 1,
      S = sumaV([cin, 1], [xh, 5.5 * PXL * l], [yh, 4 * PXL]),
      [c, m] = codoDe(S, punta(i), 4 * PXL, 6 * PXL, sumaV([X, 0.7 * l], [A, -0.85], [N, 0.3]));
    L.push(giroDe(xh, menosV(S, c)), giroDe(xh, menosV(c, m)));
  }
  for (const i of [0, 1]) {
    const l = i ? -1 : 1,
      S = sumaV([cad, 1], [xc, 2 * PXL * l]),
      [r, f] = codoDe(S, punta(i + 2), 6 * PXL, 6 * PXL, sumaV([X, 0.95 * l], [A, 0.35], [N, 0.75]));
    L.push(giroDe(xc, menosV(S, r)), giroDe(xc, menosV(r, f)));
    pies.push(giroDe(sumaV([X, 1], [N, 0.25 * l]), norm(sumaV([A, 0.6], [[0, 1, 0], 0.5]))));
  }
  ponerPose(E, w, L, pies, cad);
  AC.by = wrap(AC.by + wrap(Math.atan2(Q.ux, -Q.uz) - AC.by) * suaveT(dt, 10));
  AC.k = 'escala';
  AC.hr = 1;
  quietarCabeza(1);
  AC.cro = false;
  AC.emo = null;
}
// cuánto avanza por la pared en este paso, y de ahí por dónde van las manos y los pies
function trepada(E, up, lado, dt) {
  const v = Math.hypot(up, lado);
  if (v > 0.06) {
    const k = suaveT(dt, 9);
    E.va[0] += (up / v - E.va[0]) * k;
    E.va[1] += (lado / v - E.va[1]) * k;
    E.quieto = 0;
  } else {
    // quieto: termina de agarrarse con lo que tenía en el aire
    E.quieto += dt;
    // y descansa con una mano arriba y la otra más abajo
    const k = suaveT(dt, 3);
    E.va[0] += (0.75 - E.va[0]) * k;
    E.va[1] += -E.va[1] * k;
    const p = (((E.fase + 0) % 0.5) + 0.5) % 0.5;
    if (p > 0.01 && p < SUELTO) E.fase += Math.min(dt * 0.7, SUELTO - p);
  }
  E.fase += (v * dt) / CICLO;
  E.v = [up, lado];
  E.mira += ((up < -0.1 ? -1 : up > 0.1 ? 1 : 0.45) - E.mira) * suaveT(dt, 4);
}
// los golpecitos de las manos en la piedra, y lo que se desprende
function apoyo(E, x, y, z, nieve, cerca = 1) {
  // suena cuando la mano se afirma
  const n = Math.floor((E.fase - SUELTO) * 2);
  if (n === E.ru) return;
  E.ru = n;
  MOTOR.ruido(nieve ? 'pasoNieve' : 'piedrita', 0.4 * cerca, { x, z, alcance: 30 });
  MOTOR.ruido('mano', 0.35 * cerca, { x, z, alcance: 16 });
  if (Math.random() < 0.45)
    MOTOR.chispas({ x, y: y + 1.1, z, cuantas: 3, brilla: false, color: nieve ? [235, 240, 250] : [128, 122, 114], vel: 0.6, dir: [0, -1, 0], abre: 0.7, vida: 0.8, tam: nieve ? 0.025 : 0.02, peso: 8 });
}
let contadoE = 0;
function agarrarse() {
  if (AC.lleva) {
    if (performance.now() - contadoE > 9000) ((contadoE = performance.now()), aviso('Con las manos ocupadas no se puede escalar'));
    return;
  }
  NUDO.P = nuevoEscalar();
  AC.roll = 0;
  P.vx = P.vy = P.vz = P.y = 0;
  P.jq = false;
  casa.paso = escalando;
  enviar(['progresion-escala', 1]);
  if (!contadoE) {
    contadoE = 1;
    aviso(MOBILE ? 'Escalás hacia donde empujás. Saltar te impulsa para arriba, agacharte te suelta. En la nieve las manos resbalan' : 'Escalás con W, A, S, D. Espacio te impulsa para arriba, C te suelta. En la nieve las manos resbalan', 8000);
  }
}
function dejarPared() {
  NUDO.P = null;
  if (casa.paso === escalando) casa.paso = undefined;
  enviar(['progresion-escala', 0]);
}
// los pies quedan donde se dijo, también para Construir
const apoyarEn = y => {
  P.g = y;
  if (CONSTRUIR.algo()) CONSTRUIR.apoyar(y);
};
function escalando(j, dt) {
  const E = NUDO.P,
    o = mandos(0, dt),
    l = Math.max(1, Math.hypot(o.f, o.s)),
    f = o.f / l,
    s = o.s / l;
  if (!E) return void (j.paso = undefined);
  E.t += dt;
  let x = P.x + WR.x,
    z = P.z + WR.z;
  const Q = pared(E, x, z, dt),
    { ux, uz, th } = Q,
    nieve = nieveEn(x + ux * 0.4, z + uz * 0.4),
    firme = 1 - nieve,
    lluvia = 1 - 0.35 * (window.CLIMA?.lluvia || 0),
    rapido = o.run || o.vel >= VEL.correr ? 1.55 : 1;
  if (P.jq && E.salto <= 0 && firme > 0.5 && E.t > 0.35) {
    E.salto = 1;
    MOTOR.ruido('salto', 0.7);
  }
  P.jq = false;
  // el impulso: junta fuerza, salta y se vuelve a agarrar
  const salta = E.salto > 0 ? 3.6 * Math.sin(Math.min(1, E.salto) * Math.PI) ** 2 : 0;
  E.salto = Math.max(0, E.salto - dt * 1.9);
  // en la nieve se sube apenas, y quieto uno se va para abajo. Arranca y frena de a poco
  const k = suaveT(dt, 7),
    quiere = [f * (f > 0 ? 0.32 + 0.68 * firme : 1.1) * rapido * lluvia, s * (0.35 + 0.5 * firme) * rapido * lluvia];
  E.vu = (E.vu || 0) + (quiere[0] - (E.vu || 0)) * k;
  E.vs = (E.vs || 0) + (quiere[1] - (E.vs || 0)) * k;
  // se sube a tirones: rápido cuando tira de los brazos, casi quieto mientras busca de dónde agarrarse
  const tiron = 1 + 0.6 * Math.cos((E.fase - 0.38) * 4 * Math.PI),
    entra = suaveR(0.1, 0.4, E.t),
    up = E.vu * tiron * entra * (1 - Math.min(1, E.salto * 3)) + salta - 0.7 * nieve * (f > 0 ? 0 : 1),
    lado = E.vs * tiron * entra,
    dh = up * Math.cos(th) * dt;
  x += ux * dh - uz * lado * dt;
  z += uz * dh + ux * lado * dt;
  P.vx = P.vz = 0;
  trepada(E, E.salto > 0 ? 0 : up, -lado, dt);
  P.x = x - WR.x;
  P.z = z - WR.z;
  envolver();
  const y = AGUA.relieve(x, z);
  apoyarEn(y);
  P.y = 0;
  apoyo(E, x + ux * 0.4, y, z + uz * 0.4, nieve > 0.5);
  poseEscalar(E, Q, dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suaveT(dt, 9);
  // llegó arriba, o abajo, donde ya se puede estar parado. Arriba sale agachado y se endereza
  const g = cuesta(x, z)[2],
    arriba = (AGUA.relieve(x + ux * 0.9, z + uz * 0.9) - y) / 0.9;
  if (E.t > 0.5 && (g < 0.75 || (up > 0 && arriba < 0.6))) {
    const sube = up > 0;
    dejarPared();
    AC.rd = Math.atan2(ux, -uz);
    AC.fin = true;
    AC.hr = 0.22;
    if (sube) ((AC.cro = true), (AGACHA = 0.45));
  }
}
let AGACHA = 0;
MOTOR.cuando('paso', dt => AGACHA > 0 && (AGACHA -= dt) <= 0 && !casa.paso && (casa.AC.cro = false), 19);
// ir contra la pared es agarrarse
let empuja = 0;
MOTOR.cuando(
  'paso',
  dt => {
    if (NUDO.P && casa.paso !== escalando) (NUDO.P = null), enviar(['progresion-escala', 0]); // levantó vuelo, o lo llevó otra cosa
    if (!MUNDO_P || casa.paso || AC.roll > 0 || P.y > 1.6 || AGUA.nada(casa) || CONSTRUIR.sentado()) return void (empuja = 0);
    const x = P.x + WR.x,
      z = P.z + WR.z,
      h = AGUA.relieve(x, z);
    if (h < 3 || Math.abs(P.g - h) > 0.6 || AC.ts < 0.3) return void (empuja = 0);
    const [gx, gz, g] = cuesta(x, z);
    if (g < 1.03 || (Math.sin(AC.td) * gx - Math.cos(AC.td) * gz) / g < 0.35 || (AGUA.relieve(x + (gx / g) * 1.2, z + (gz / g) * 1.2) - h) / 1.2 < 0.88) return void (empuja = 0);
    if ((empuja += dt) > (P.y > 0.05 ? 0 : 0.12)) ((empuja = 0), agarrarse());
  },
  26, // con la altura ya acomodada
);
MOTOR.tecla('KeyC', () => (casa.paso === escalando ? (soltarCuerpo(), 'alto') : casa.paso === trapo ? 'alto' : undefined), 0);
document.getElementById('bc')?.addEventListener('pointerdown', () => casa.paso === escalando && soltarCuerpo());

// ---------- el cuerpo flojo ----------
// Catorce puntos unidos por palitos: caderas, hombros, cabeza, codos, manos, rodillas y pies. Cada uno cae, choca y roza por su cuenta,
// y de ahí sale para dónde queda cada hueso. [hueso, x, y] en píxeles de la skin
const PTS = [[0, 2, 12], [0, -2, 12], [1, 5.5, 22], [1, -5.5, 22], [2, 0, 30], [3, 5.5, 18], [5, -5.5, 18], [4, 5.5, 12.5], [6, -5.5, 12.5], [7, 2, 6], [9, -2, 6], [8, 2, 0.8], [10, -2, 0.8]],
  // [de, a, 0: siempre a esa distancia; 1: nunca más cerca que eso]
  PALOS = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [4, 2], [4, 3], [2, 5], [3, 6], [5, 7], [6, 8], [0, 9], [1, 10], [9, 11], [10, 12]].map(([a, b]) => [a, b, Math.hypot(PTS[a][1] - PTS[b][1], PTS[a][2] - PTS[b][2]) * PXL, 0]),
  TOPES = [[4, 0, 15], [4, 1, 15], [2, 7, 5], [3, 8, 5], [0, 11, 6], [1, 12, 6], [9, 10, 3.6], [11, 12, 3.6], [5, 0, 5], [6, 1, 5], [7, 0, 4], [8, 1, 4], [7, 4, 5], [8, 4, 5], [9, 2, 7], [10, 3, 7]].map(([a, b, d]) => [a, b, d * PXL, 1]),
  UNIONES = [...PALOS, ...TOPES],
  GORDO = [0.12, 0.12, 0.11, 0.11, 0.2, 0.09, 0.09, 0.08, 0.08, 0.1, 0.1, 0.08, 0.08];
let FLOJO = null;
// Cosas macizas contra las que choca, que se pueden mover: cada función da las que haya cerca de un lugar, { p, q, v, gira, formas }:
// dónde está, cómo está girada, a qué velocidad va, cuánto gira por segundo, y de qué formas está hecha. Una forma es una lista de caras
// [nx, ny, nz, d], con la normal para afuera
const CHOCAN = [];
function chocarCosas(E) {
  const d = PASO_F;
  E.encima = false;
  for (const c of E.cosas) {
    const Q = [-c.q[0], -c.q[1], -c.q[2], c.q[3]],
      // mientras se hacen estos pasos cortos, también avanza
      o = c.p.map((v, i) => v - c.v[i] * E.resto);
    for (let i = 0; i < E.p.length; i++) {
      const q = E.p[i],
        b = E.a[i];
      if (Math.abs(q[0] - o[0]) > 3 || Math.abs(q[1] - o[1] - 1) > 3 || Math.abs(q[2] - o[2]) > 3) continue;
      for (const F of c.formas) {
        const l = qrot(Q, q[0] - o[0], q[1] - o[1], q[2] - o[2]);
        let mas = -1e9,
          cara = null;
        for (const f of F) {
          const s = f[0] * l[0] + f[1] * l[1] + f[2] * l[2] - f[3];
          if (s > mas) ((mas = s), (cara = f));
          if (s >= GORDO[i]) break;
        }
        if (mas >= GORDO[i]) continue;
        const n = qrot(c.q, cara[0], cara[1], cara[2]),
          // lo que se mueve la cosa justo ahí
          w = [(c.v[0] + c.gira * (q[2] - o[2])) * d, c.v[1] * d, (c.v[2] - c.gira * (q[0] - o[0])) * d],
          v = [0, 1, 2].map(k => q[k] - b[k] - w[k]),
          vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2],
          t = v.map((u, k) => u - vn * n[k]),
          vt = Math.hypot(...t),
          fr = Math.max(0, 1 - (0.38 * (Math.max(0, -vn) + 11 * Math.max(0, n[1]) * d * d * 1.4)) / (vt || 1)),
          re = vn < 0 ? -vn * 0.25 : vn,
          h = Math.min(GORDO[i] - mas, 0.25);
        if (-vn / d > E.golpe) E.golpe = -vn / d;
        if (-vn / d > E.chapa) E.chapa = -vn / d;
        if (n[1] > 0.6) E.encima = true;
        E.toca++;
        for (let k = 0; k < 3; k++) {
          q[k] += n[k] * h;
          b[k] = q[k] - (t[k] * fr + n[k] * re + w[k]);
        }
      }
    }
  }
}
// de los puntos a los huesos
function poseFloja(E, dt) {
  const p = E.p,
    medio = (a, b) => [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2, (p[a][2] + p[b][2]) / 2],
    cad = medio(0, 1),
    hom = medio(2, 3),
    lomo = menosV(hom, cad),
    xc = menosV(p[0], p[1]),
    xh = menosV(p[2], p[3]),
    zc = norm(cruz(xc, lomo)),
    zh = norm(cruz(xh, lomo)),
    // un brazo o una pierna: el hueso cuelga para abajo, y mira para donde mira el cuerpo
    tubo = (a, b, z, x) => {
      const y = norm(menosV(a, b));
      let e = cruz(y, z);
      if (Math.hypot(...e) < 0.25) e = x;
      return giroDe(e, y);
    },
    h = medio(2, 3),
    Bc = [0, -Math.sin((Math.PI - AC.by) / 2), 0, Math.cos((Math.PI - AC.by) / 2)],
    aca = q => qmul(Bc, q),
    pierna = (k, r, f) => [tubo(p[k], p[r], zc, xc), tubo(p[r], p[f], zc, xc)],
    pi = pierna(0, 9, 11),
    pd = pierna(1, 10, 12);
  const L = [
    giroDe(xc, lomo),
    giroDe(xh, lomo),
    giroDe(xh, menosV(p[4], h)),
    tubo(p[2], p[5], zh, xh),
    tubo(p[5], p[7], zh, xh),
    tubo(p[3], p[6], zh, xh),
    tubo(p[6], p[8], zh, xh),
    ...pi,
    ...pd,
  ].map(aca);
  E.t += dt;
  ponerPose(E, suaveR(0, 0.12, E.t), L, [L[8], L[10]], [0, cad[1] - P.g - P.y, 0]);
  AC.k = 'trapo';
  AC.hr = 1;
  quietarCabeza(1);
  return cad;
}
// a qué altura está lo que se pisa ahí, viniendo desde y
const pisoEn = (x, z, y) => (CONSTRUIR.algo() ? CONSTRUIR.suelo(x, z, y + 0.35) : AGUA.piso(x, z));
function soltarCuerpo() {
  const era = casa.paso === escalando;
  if (era) dejarPared();
  // el piso arranca siendo el que pisaba: si se lo suelta en el medio del paso (la camioneta), la pose viene antes que la primera cuenta
  const E = { ...estabaAsi(), piso: P.g || 0, t: 0, p: [], a: [], ant: null, ruido: 0, cam: 0, m: 0 };
  let k = 0;
  const v = [P.vx, P.vy, P.vz];
  if (era) {
    // de la pared, un empujoncito para afuera
    const [gx, gz, g] = cuesta(P.x + WR.x, P.z + WR.z);
    v[0] = (-gx / (g || 1)) * 1.6;
    v[2] = (-gz / (g || 1)) * 1.6;
    v[1] = 0.8;
  }
  for (const [b, x, y] of PTS) {
    const q = b * 12,
      X = x * PXL,
      Y = y * PXL,
      u = [BN[q] * X + BN[q + 1] * Y + BN[q + 3] + WR.x, BN[q + 4] * X + BN[q + 5] * Y + BN[q + 7], BN[q + 8] * X + BN[q + 9] * Y + BN[q + 11] + WR.z],
      // la parte de arriba se va un poco para adelante: así se desarma y no cae parado
      alto = (y - 12) / 18,
      n = [v[0] * (1 + 0.12 * alto) + Math.sin(P.yaw) * 1.1 * alto + (Math.random() - 0.5) * 0.5, v[1] + (Math.random() - 0.5) * 0.4, v[2] * (1 + 0.12 * alto) - Math.cos(P.yaw) * 1.1 * alto + (Math.random() - 0.5) * 0.5];
    if (!u.every(Number.isFinite)) return;
    E.p.push(u);
    E.a.push(u.map((w, i) => w - n[i] * PASO_F));
    k++;
  }
  FLOJO = E;
  AC.roll = 0;
  AC.cro = false;
  AC.emo = null;
  P.jq = false;
  casa.paso = trapo;
}
const PASO_F = 1 / 100;
function simular(E, o) {
  const d = PASO_F,
    p = E.p,
    a = E.a,
    cx = (p[0][0] + p[1][0]) / 2,
    cz = (p[0][2] + p[1][2]) / 2,
    // lo que hay abajo se mira una vez para todo el cuerpo: para dónde baja, y cuánto agarra
    [gx, gz] = MUNDO_P ? cuesta(cx, cz, 0.6) : [0, 0],
    construido = Math.abs(E.piso - (MUNDO_P ? AGUA.relieve(cx, cz) : AGUA.piso(cx, cz))) > 0.25,
    n = construido ? [0, 1, 0] : norm([-gx, 1, -gz]);
  E.construido = construido;
  E.toca = 0;
  let vel = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i],
      b = a[i];
    for (let k = 0; k < 3; k++) {
      let v = (q[k] - b[k]) * 0.9992;
      v = clamp(v, -26 * d, 26 * d);
      if (k === 1) v -= (enL(cx) ? 2.5 : 11) * d * d;
      else v += (k ? o.z : o.x) * d * d;
      b[k] = q[k];
      q[k] += v;
      vel += v * v;
    }
  }
  E.v = Math.sqrt(vel / p.length) / d;
  for (let r = 0; r < 6; r++) {
    for (const [i, k, l, min] of UNIONES) {
      const A = p[i],
        B = p[k],
        x = B[0] - A[0],
        y = B[1] - A[1],
        z = B[2] - A[2],
        L = Math.sqrt(x * x + y * y + z * z) || 1e-4;
      if (min && L >= l) continue;
      const w = ((L - l) / L) * (min ? 0.25 : 0.5);
      A[0] += x * w;
      A[1] += y * w;
      A[2] += z * w;
      B[0] -= x * w;
      B[1] -= y * w;
      B[2] -= z * w;
    }
    // las rodillas no se doblan para el otro lado
    if (r === 5) {
      const f = norm(cruz(menosV(p[0], p[1]), menosV(p[2], p[0])));
      for (const [c, ro, pi] of [[0, 9, 11], [1, 10, 12]]) {
        const s = [0, 1, 2].reduce((t, k) => t + (p[ro][k] - (p[c][k] + p[pi][k]) / 2) * f[k], 0);
        if (s < 0) for (let k = 0; k < 3; k++) ((p[ro][k] -= f[k] * s * 0.3), (p[c][k] += f[k] * s * 0.08), (p[pi][k] += f[k] * s * 0.22));
      }
    }
  }
  for (let i = 0; i < p.length; i++) {
    const q = p[i],
      b = a[i],
      s = pisoEn(q[0], q[2], q[1]),
      hondo = (s - q[1]) * n[1] + GORDO[i];
    if (hondo <= 0) continue;
    // un escalón alto no es piso: es una pared (el borde de una pileta, un muro). Empujar para arriba lo pasaba para el otro lado
    if (E.obra && s - q[1] > 0.5 && !(MUNDO_P && AGUA.relieve(q[0], q[2]) - q[1] > 0.5 && !CONSTRUIR.cuarto(q[0], q[2], q[1]))) continue;
    E.toca++;
    const v = menosV(q, b),
      vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2],
      t = [v[0] - vn * n[0], v[1] - vn * n[1], v[2] - vn * n[2]],
      vt = Math.hypot(...t),
      // cuánto lo frena: el golpe, y el peso
      fr = Math.max(0, 1 - (E.roza * (Math.max(0, -vn) + 11 * n[1] * d * d * 1.4)) / (vt || 1)),
      re = vn < 0 ? -vn * 0.18 : vn;
    if (-vn / d > E.golpe) E.golpe = -vn / d;
    const h = Math.min(hondo, 0.12);
    for (let k = 0; k < 3; k++) {
      q[k] += n[k] * h;
      b[k] = q[k] - (t[k] * fr + n[k] * re);
    }
  }
}
// nada pasa del otro lado de lo construido: el que entra en una pared vuelve al último lugar libre donde estuvo
function noAtravesar(E) {
  if (!E.obra) return;
  E.p.forEach((q, i) => {
    const y = q[1] + 0.09,
      ok = (E.ok[i] ||= q.slice());
    if (!CONSTRUIR.solido(q[0], y, q[2])) return void ([ok[0], ok[1], ok[2]] = q);
    const a = E.a[i];
    // primero prueba deslizarse por la pared
    if (!CONSTRUIR.solido(q[0], y, ok[2])) ((q[2] = ok[2]), (a[2] = q[2]));
    else if (!CONSTRUIR.solido(ok[0], y, q[2])) ((q[0] = ok[0]), (a[0] = q[0]));
    else if (!CONSTRUIR.solido(ok[0], y, ok[2])) ((q[0] = ok[0]), (q[2] = ok[2]), (a[0] = q[0]), (a[2] = q[2]));
    else for (let k = 0; k < 3; k++) q[k] = a[k] = ok[k];
    [ok[0], ok[1], ok[2]] = q;
  });
}
function trapo(j, dt) {
  const E = FLOJO,
    m = mandos(0, dt);
  if (!E) return void (j.paso = undefined);
  const x = (E.p[0][0] + E.p[1][0]) / 2,
    z = (E.p[0][2] + E.p[1][2]) / 2,
    y = (E.p[0][1] + E.p[1][1]) / 2;
  E.piso = pisoEn(x, z, y);
  const nieve = MUNDO_P && Math.abs(E.piso - AGUA.relieve(x, z)) < 0.3 ? nieveEn(x, z) : 0,
    orilla = AGUA.costa(x, z),
    arena = orilla > -AGUA.anchoEn(x, z);
  E.nieve = nieve;
  E.roza = nieve > 0.4 ? 0.035 : arena ? 0.6 : 0.42;
  E.golpe = 0;
  // resbalando se puede doblar un poco, con el cuerpo
  const l = E.v > 2 && E.toca ? (nieve > 0.4 ? 3.2 : 1.2) : 0,
    s = clamp(m.s, -1, 1) * l,
    o = { x: Math.cos(P.yaw) * s, z: Math.sin(P.yaw) * s };
  E.resto = Math.min(0.12, (E.resto || 0) + dt);
  E.obra = CONSTRUIR.algo();
  E.ok ||= [];
  E.chapa = 0;
  E.cosas = CHOCAN.flatMap(f => f(x, y, z));
  while (E.resto >= PASO_F) ((E.resto -= PASO_F), simular(E, o), chocarCosas(E), noAtravesar(E));
  if (E.chapa > 2 && !(E.chapaT > performance.now())) {
    E.chapaT = performance.now() + 220;
    suena('chapa', clamp(E.chapa / 11, 0.15, 1));
  }
  // el último lugar donde uno se puede parar
  if ((E.cada = (E.cada || 0) - dt) <= 0) {
    E.cada = 0.12;
    if (CONSTRUIR.cabe(x, z, E.piso)) E.bien = [x, z, E.piso];
  }
  sonarTrapo(E, dt, x, y, z);
  const X = (E.p[0][0] + E.p[1][0]) / 2,
    Z = (E.p[0][2] + E.p[1][2]) / 2;
  P.vx = (E.p[0][0] - E.a[0][0]) / PASO_F;
  P.vz = (E.p[0][2] - E.a[0][2]) / PASO_F;
  P.vy = 0;
  P.x = X - WR.x;
  P.z = Z - WR.z;
  envolver();
  P.y = 0;
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suaveT(dt, 9);
  // al agua: que nade
  const agua = AGUA.aguaEn(X, Z, y);
  if (agua !== null && agua - E.piso > 1.3 && y < agua - 0.1) {
    AGUA.chapuzon?.(X, Z, clamp(E.v / 14, 0.1, 1));
    return pararseYa(false, y - 0.6);
  }
  E.quieto = E.v < 1.2 ? (E.quieto || 0) + dt : 0;
  if (P.jq && E.t > 0.35 && (y - E.piso < 0.9 || E.encima || E.quieto > 0.4)) {
    P.jq = true;
    return pararseYa(true);
  }
  P.jq = false;
}
// dónde pararse: ahí mismo si entra; si no, lo más cerca que se pueda sin cruzar nada
function lugarLibre(E) {
  const x = P.x + WR.x,
    z = P.z + WR.z,
    y = (E.p[0][1] + E.p[1][1]) / 2,
    sirve = (X, Z) => {
      const s = pisoEn(X, Z, y);
      if (Math.abs(s - E.piso) > 1.1 || !CONSTRUIR.cabe(X, Z, s)) return null;
      for (let k = 1; k <= 8; k++) if (CONSTRUIR.solido(x + ((X - x) * k) / 8, Math.max(y, s) + 0.45, z + ((Z - z) * k) / 8)) return null;
      return [X, Z, s];
    };
  if (!E.obra) return [x, z, E.piso];
  const aca = sirve(x, z);
  if (aca) return aca;
  for (let r = 0.15; r < 2.2; r += 0.15)
    for (let a = 0; a < 12; a++) {
      const q = sirve(x + Math.cos(a * 0.5236) * r, z + Math.sin(a * 0.5236) * r);
      if (q) return q;
    }
  return E.bien || [x, z, E.piso];
}
function pararseYa(salta, alto) {
  const E = FLOJO,
    v = Math.hypot(P.vx, P.vz);
  FLOJO = null;
  casa.paso = undefined;
  P.y = P.vy = 0;
  P.jq = !!salta;
  if (E) {
    const q = lugarLibre(E),
      y = (E.p[0][1] + E.p[1][1]) / 2;
    // si quedó arriba de algo que se pisa (la camioneta), se para ahí
    for (const f of CONSTRUIR.pisos) {
      const h = f(q[0], q[1], y);
      if (h !== null && h > q[2] && h < y + 0.2) q[2] = h;
    }
    P.x = q[0] - WR.x;
    P.z = q[1] - WR.z;
    envolver();
    if (alto !== undefined) P.y = Math.max(0, alto - q[2]);
    apoyarEn(q[2]);
    // queda mirando para donde venía
    AC.rd = v > 1.5 ? Math.atan2(P.vx, -P.vz) : AC.by;
  }
  AC.fin = true;
  AC.hr = 0.22;
  enviar(['progresion-trapo', 0]);
}
function sonarTrapo(E, dt, x, y, z, cerca = 1) {
  if (E.golpe > 2.2 && (E.ruido -= dt) <= 0) {
    E.ruido = 0.13;
    const f = clamp(E.golpe / 14, 0.08, 1);
    MOTOR.ruido(E.nieve > 0.4 ? 'caePasto' : 'cuerpo', (0.25 + 1.1 * f) * cerca, { x, z, alcance: 45, ritmo: 1.05 - 0.2 * f });
    if (E.nieve > 0.4) MOTOR.chispas({ x: x - WR.x, y: y + 0.05, z: z - WR.z, cuantas: 4 + 14 * f, brilla: false, disperso: 0.5, color: [238, 243, 252], vel: 1 + 2.4 * f, dir: [0, 1, 0], abre: 0.7, vida: 0.9, tam: 0.045, peso: 6 });
  }
  if (!E.toca || E.v < 1.6) return;
  // el roce de resbalar
  if ((E.sig = (E.sig || 0) - dt) <= 0) {
    E.sig = 0.16;
    const f = clamp(E.v / 13, 0, 1);
    if (Math.random() < 0.4) MOTOR.ruido(E.nieve > 0.4 ? 'pasoNieve' : 'arrastre', 0.7 * f * cerca, { x, z, alcance: 30 });
    if (E.nieve > 0.4)
      MOTOR.chispas({ x: x - WR.x, y: y - 0.05, z: z - WR.z, cuantas: 2 + 7 * f, brilla: false, disperso: 0.7, color: [238, 243, 252], vel: 0.8 + 2.2 * f, dir: norm([-P.vx * 0.1, 1, -P.vz * 0.1]), abre: 0.5, vida: 0.7, tam: 0.04, peso: 5 });
  }
}
// después de que cada mod acomodó las alturas: la pose, con el suelo que quedó
MOTOR.cuando(
  'paso',
  dt => {
    if (FLOJO && casa.paso !== trapo) FLOJO = null;
    if (!FLOJO) return;
    const E = FLOJO;
    apoyarEn(E.piso);
    poseFloja(E, dt);
    MOTOR.aplastar?.(P.x, P.z, 0.75, 1);
    if (NET.on && (E.m -= dt) <= 0) {
      E.m = 0.08;
      const c = E.p[0];
      enviar(['progresion-trapo', 1, ...c.map(v => Math.round(v * 100)), ...E.p.slice(1).flatMap(q => q.map((v, i) => Math.round((v - c[i]) * 100)))]);
    }
  },
  25.8,
);
// con el vuelo apagado, el segundo Espacio en el aire suelta el cuerpo. En el teléfono y el joystick, el segundo toque
let saltoE = -1e9;
const segundoSalto = () => {
  const t = performance.now(),
    listo = t - saltoE < 650 && !casa.paso && !casa.AC.lk && casa.P.y > 0.04;
  saltoE = casa.paso ? -1e9 : t;
  if (!listo || window.ICARO?.sePuede || AGUA.nada(casa) || CONSTRUIR.sentado() || DUERMEN.has(casa)) return;
  saltoE = -1e9;
  con(JUG[0]);
  soltarCuerpo();
};
MOTOR.tecla('Space', e => ((e && e.repeat) || segundoSalto(), undefined), 60);
MOTOR.cuando('paso', () => casa.P.jq && !K.Space && !casa.paso && segundoSalto(), 15.5);
// tirado en el piso, la vista baja con él
let bajaV = 0,
  inclina = 0;
MOTOR.vista(c => {
  if (c.j !== casa) return;
  let q = 0;
  if (FLOJO && c.lejos > 0.1) q = clamp((FLOJO.p[0][1] + FLOJO.p[1][1]) / 2 + 0.7 - (casa.P.g + casa.P.y + 1.52), -1.4, 60);
  // cuesta abajo la cámara mira para abajo, así no se lo pierde de vista
  let baja = 0;
  if (FLOJO && MUNDO_P && c.lejos > 0.1) {
    const [gx, gz] = cuesta(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z, 2.5);
    baja = Math.min(0, -Math.atan(Math.max(0, -(gx * Math.sin(c.yaw) - gz * Math.cos(c.yaw)))) * 0.85 - 0.22 - c.pitch);
  }
  inclina += (baja - inclina) * 0.09;
  if (inclina < -0.005) c.pitch = Math.max(-1.35, c.pitch + inclina);
  bajaV += (q - bajaV) * (q > 1 || q > bajaV + 0.6 ? 0.5 : 0.12);
  if (Math.abs(bajaV) > 0.01) c.mover = (c.mover || [0, 0, 0]).map((v, i) => (i === 1 ? v + bajaV : v));
});

// Escalando, la cámara se despega de la pared: pegada, la piedra tapaba todo apenas uno giraba la vista
let lejosP = 0;
MOTOR._sumar(MOTOR.vistas, { orden: 94, fn: c => {
  if (c.j !== casa) return;
  const E = NUDO.P;
  lejosP += ((E ? 1 : 0) - lejosP) * 0.09;
  RE.camara = lejosP > 0.02 && c.lejos > 0.1;
  if (!RE.camara) return;
  const n = (E && E.n) || RE.ult || [0, 0],
    g = Math.hypot(...n) || 1;
  RE.ult = n;
  const q = casa.P,
    cp = Math.cos(c.pitch),
    F = [Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp],
    fuera = (0.6 - 0.42 * ((-n[0] / g) * Math.cos(c.yaw) - (n[1] / g) * Math.sin(c.yaw))) * lejosP, // con el corrimiento al hombro, que nunca quede más lejos que eso
    s = Math.min(1, c.lejos / 2) * 0.42,
    m = [(-n[0] / g) * fuera, -0.25 * lejosP, (-n[1] / g) * fuera],
    // cuánto aire hay ahí, medido derecho desde la piedra
    aire = d => {
      const X = q.x + casa.WR.x + m[0] + Math.cos(c.yaw) * s - F[0] * d,
        Z = q.z + casa.WR.z + m[2] + Math.sin(c.yaw) * s - F[2] * d,
        [, , gg] = cuesta(X, Z, 0.5);
      return (q.g + q.y + 1.52 + m[1] - F[1] * d - AGUA.piso(X, Z)) / Math.sqrt(1 + gg * gg);
    };
  let l = c.lejos;
  for (let d = 0.3; d <= c.lejos; d += 0.3)
    if (aire(d) < 0.28) {
      l = Math.max(0.5, d - 0.3);
      break;
    }
  RE.corta = Math.min(l, (RE.corta ?? l) + (l - (RE.corta ?? l)) * 0.12);
  c.lejos = Math.min(c.lejos, RE.corta);
  c.mover = (c.mover || [0, 0, 0]).map((v, i) => v + m[i]);
} });

// ---------- los demás ----------
const OTROS_E = new Map(); // jugador -> { antes, E }
function volverOtro(j) {
  const q = OTROS_E.get(j);
  if (!q) return;
  OTROS_E.delete(j);
  if (j.paso === escalarOtro || j.paso === trapoOtro) {
    j.paso = q.antes;
    j.P.y = j.P.vy = 0;
    j.AC.rd = j.P.yaw;
    j.AC.fin = true;
    j.AC.hr = 0.22;
  }
}
function tomarOtro(j, paso, E) {
  const q = OTROS_E.get(j);
  if (q && j.paso === paso) return q;
  const antes = q ? q.antes : j.paso,
    n = { antes, E };
  OTROS_E.set(j, n);
  j.paso = paso;
  return n;
}
function escalarOtro(j, dt) {
  const q = OTROS_E.get(j),
    N = j.N;
  if (!q || !N) return;
  const E = q.E,
    v = N.v,
    x0 = P.x + WR.x,
    z0 = P.z + WR.z,
    k = Math.hypot(v[0] - x0, v[2] - z0) > 5 ? 1 : suaveT(dt, 9);
  E.t += dt;
  P.x += (v[0] - x0) * k;
  P.z += (v[2] - z0) * k;
  envolver();
  const x = P.x + WR.x,
    z = P.z + WR.z,
    Q = pared(E, x, z, dt),
    dx = (x - x0) / Math.max(dt, 1e-3),
    dz = (z - z0) / Math.max(dt, 1e-3);
  P.y = P.vx = P.vy = P.vz = 0;
  P.yaw += wrap(v[6] - P.yaw) * suaveT(dt, 12);
  P.g = q.y = AGUA.relieve(x, z);
  // de cuánto se corrió sale para dónde va
  trepada(E, clamp((dx * Q.ux + dz * Q.uz) / Math.cos(Q.th), -4, 4), clamp(dx * Q.uz - dz * Q.ux, -3, 3), dt);
  apoyo(E, P.x, P.g, P.z, nieveEn(x, z) > 0.5, clamp(1 - Math.hypot(P.x - casa.P.x, P.z - casa.P.z) / 25, 0, 1));
  poseEscalar(E, Q, dt);
}
function trapoOtro(j, dt) {
  const q = OTROS_E.get(j);
  if (!q || !q.meta) return;
  const E = q.E,
    k = suaveT(dt, 16),
    x0 = E.p[0][0];
  E.p.forEach((u, i) => u.forEach((w, n) => (u[n] += (q.meta[i][n] - w) * (Math.abs(q.meta[i][n] - w) > 6 ? 1 : k))));
  P.x = (E.p[0][0] + E.p[1][0]) / 2 - WR.x;
  P.z = (E.p[0][2] + E.p[1][2]) / 2 - WR.z;
  P.vx = P.vz = P.vy = 0;
  envolver();
  P.y = 0;
  E.v = Math.abs(E.p[0][0] - x0) / Math.max(dt, 1e-3);
}
MOTOR.cuando(
  'paso',
  dt => {
    for (const [j, q] of OTROS_E) {
      if (!JUG.includes(j)) {
        OTROS_E.delete(j);
        continue;
      }
      if (j.paso === escalarOtro && q.y !== undefined) j.P.g = q.y;
      if (j.paso !== trapoOtro || !q.meta) continue;
      con(j);
      const y = (q.E.p[0][1] + q.E.p[1][1]) / 2;
      P.g = Math.min(y, pisoEn(P.x + WR.x, P.z + WR.z, y));
      poseFloja(q.E, dt);
    }
    con(JUG[0]);
  },
  25.9,
);
MOTOR.mensaje('progresion-escala', (m, id) => {
  const j = porId(id);
  if (!j || !j.red) return;
  if (!m[1]) return j.paso === escalarOtro ? volverOtro(j) : undefined;
  con(j);
  tomarOtro(j, escalarOtro, nuevoEscalar());
  con(JUG[0]);
});
MOTOR.mensaje('progresion-trapo', (m, id) => {
  const j = porId(id);
  if (!j || !j.red) return;
  if (!m[1]) return j.paso === trapoOtro ? volverOtro(j) : undefined;
  const v = m.slice(2);
  if (v.length !== PTS.length * 3 || !v.every(Number.isFinite)) return;
  const c = v.slice(0, 3).map(q => q / 100),
    meta = PTS.map((_, i) => (i ? [0, 1, 2].map(k => c[k] + clamp(v[i * 3 + k] / 100, -2.5, 2.5)) : c));
  con(j);
  const q = tomarOtro(j, trapoOtro, { ...estabaAsi(), t: 0, p: meta.map(u => u.slice()) });
  con(JUG[0]);
  q.meta = meta;
});
MOTOR.cuando('entraJugador', () => casa.paso === escalando && enviar(['progresion-escala', 1]));
BOS.ik = { giroDe, codoDe, sumaV, menosV, cruz };
window.ESCALAR = { get escala() { return casa.paso === escalando; }, get flojo() { return FLOJO; }, soltar: () => soltarCuerpo(), chocan: CHOCAN, nieve: nieveEn, cuesta };
}
