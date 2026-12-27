// ==================== escalar y soltar el cuerpo ====================
// Escalar: al ir contra una pared de piedra de la montaña, se agarra solo. Las manos y los pies se apoyan de verdad en la piedra.
// En la nieve no hay de dónde agarrarse: se sube apenas, y quieto uno se va para abajo. La gracia es buscar el camino por la piedra.
// Soltar el cuerpo (el "trapo"): con el vuelo apagado, saltar y tocar Espacio otra vez en el aire afloja el cuerpo. Cae, rebota y resbala
// por lo que haya abajo, y en la nieve muchísimo, hasta volver a tocar Espacio
{
const NUDO = { P: null }, // el escalador de este aparato
  gxQ = a => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)],
  gzQ = a => [0, 0, Math.sin(a / 2), Math.cos(a / 2)],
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
// de una articulación a donde tiene que llegar la punta: los dos ángulos. dobla: 1 rodilla, -1 codo (como en playa.js)
function doblarQ(f, u, a, b, dobla) {
  const l = Math.hypot(f, u) || 1,
    d = clamp(l, Math.abs(a - b) + 0.02, a + b - 0.002),
    r = Math.atan2(-f, -u) - dobla * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  return [r, Math.atan2(-((f * d) / l + a * Math.sin(r)), -((u * d) / l + a * Math.cos(r)))];
}
// una pose nueva, mezclada con la de antes: w va de 0 a 1
function ponerPose(E, w, L, pies, alto) {
  const mezcla = (A, i, D, Q) => {
    const g = D[i] * Q[0] + D[i + 1] * Q[1] + D[i + 2] * Q[2] + D[i + 3] * Q[3] < 0 ? -1 : 1;
    let l = 0;
    for (let n = 0; n < 4; n++) l += (A[i + n] = D[i + n] * (1 - w) + Q[n] * g * w) ** 2;
    l = 1 / Math.sqrt(l || 1);
    for (let n = 0; n < 4; n++) A[i + n] *= l;
  };
  L.forEach((Q, i) => mezcla(AC.pose, i * 4, E.de, Q));
  pies.forEach((Q, i) => mezcla(AC.ft, i * 4, E.pies, Q));
  [0, alto, 0].forEach((v, i) => (AC.pose[44 + i] = E.de[44 + i] * (1 - w) + v * w));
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

// ---------- escalar ----------
const PZ = [0, 0.5, 0.5, 0]; // mano izquierda y pie derecho juntos, después los otros dos
const nuevoEscalar = () => ({ ...estabaAsi(), t: 0, fase: 0.1, ido: 0, lado: 0, salto: 0, ru: 0 });
// el cuerpo pegado a la pared. th: cuán parada es, de 0 (piso) a 90 grados
function poseEscalar(E, th, yaw, dt) {
  const w = suaveR(0, 0.28, E.t),
    ct = Math.cos(th),
    st = Math.sin(th),
    alto = Math.min(0.95, 0.25 / ct), // la cadera, medida derecho para arriba desde el suelo que tiene abajo
    lomo = (Math.PI / 2 - th) * 0.92,
    hf = 10 * PXL * Math.sin(lomo),
    hu = 10 * PXL * Math.cos(lomo),
    // un lugar de la piedra: a metros ladera arriba, y s separado de ella
    en = (a, s) => [a * ct - s * st, a * st - alto + s * ct],
    // cada mano y cada pie: apoyado mientras el cuerpo pasa, y después va a buscar otro lugar
    paso = i => {
      const p = (((E.fase + PZ[i]) % 1) + 1) % 1;
      if (p < 0.62) return [0.5 - p / 0.62, 0];
      const k = suaveR(0.62, 1, p);
      return [-0.5 + k, Math.sin(k * Math.PI)];
    },
    L = [gxQ(lomo), gxQ(lomo * 1.04), gxQ(lomo - 0.35)],
    largo = 0.17 + 0.16 * E.salto;
  for (const i of [0, 1]) {
    const [a, s] = paso(i),
      [f, u] = en(1.06 + a * largo * 1.5 + (i ? 0.04 : 0), 0.05 + s * 0.13),
      z = (i ? 1 : -1) * (0.2 + E.lado * (i ? 0.12 : -0.12));
    L.push(...doblarQ(f - hf, u - hu, 4 * PXL, 6 * PXL, -1).map(q => qmul(gzQ(z), gxQ(q))));
  }
  for (const i of [0, 1]) {
    const [a, s] = paso(i + 2),
      [f, u] = en(-0.36 + a * largo * 1.7 + (i ? -0.04 : 0.04), 0.06 + s * 0.12),
      z = (i ? -1 : 1) * 0.36;
    L.push(...doblarQ(f, u, 6 * PXL, 6 * PXL, 1).map((q, n) => qmul(gzQ(n ? z * 0.25 : z), gxQ(q))));
  }
  ponerPose(E, w, L, [gxQ(-0.35 * th), gxQ(-0.35 * th)], alto);
  AC.by = wrap(AC.by + wrap(yaw - AC.by) * suaveT(dt, 12));
  AC.k = 'escala';
  AC.hr += (0.6 - AC.hr) * suaveT(dt, 12);
  quietarCabeza(suaveT(dt, 12), 0.15);
  AC.cro = false;
  AC.emo = null;
}
// los golpecitos de las manos en la piedra, y lo que se desprende
function apoyo(E, x, y, z, nieve, cerca = 1) {
  const n = Math.floor(E.fase * 2);
  if (n === E.ru) return;
  E.ru = n;
  T.ruido(nieve ? 0.09 : 0.035 + Math.random() * 0.03, nieve ? 1500 : 420 + Math.random() * 500, (nieve ? 0.05 : 0.09) * cerca, 0.002);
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
  const [gx, gz, g] = cuesta(x, z),
    ux = gx / (g || 1),
    uz = gz / (g || 1),
    th = clamp(Math.atan(g), 0.5, 1.28),
    nieve = nieveEn(x + ux * 0.4, z + uz * 0.4),
    firme = 1 - nieve,
    lluvia = 1 - 0.35 * (window.CLIMA?.lluvia || 0),
    rapido = o.run || o.vel >= VEL.correr ? 1.6 : 1;
  if (P.jq && E.salto < 0.05 && firme > 0.5 && E.t > 0.25) {
    E.salto = 1;
    T.ruido(0.12, 300, 0.12, 0.01);
  }
  P.jq = false;
  E.salto = Math.max(0, E.salto - dt * 2.2);
  // en la nieve se sube apenas, y quieto uno se va para abajo
  const v = f * (f > 0 ? 0.45 + 1.05 * firme : 1.5) * rapido * lluvia + 4.6 * E.salto ** 2 - 0.75 * nieve * (f > 0 ? 0 : 1),
    c = s * (0.6 + 0.7 * firme) * rapido * lluvia,
    dh = v * Math.cos(th) * dt;
  x += ux * dh - uz * c * dt;
  z += uz * dh + ux * c * dt;
  P.vx = P.vz = 0;
  E.fase += ((v + Math.abs(c) * (v < -0.1 ? -1 : 1)) * dt) / 0.62;
  E.lado += (s - E.lado) * suaveT(dt, 8);
  P.x = x - WR.x;
  P.z = z - WR.z;
  envolver();
  const y = AGUA.relieve(x, z);
  apoyarEn(y);
  P.y = 0;
  apoyo(E, x - WR.x + ux * 0.4, y, z - WR.z + uz * 0.4, nieve > 0.5);
  poseEscalar(E, th, Math.atan2(ux, -uz), dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suaveT(dt, 9);
  // llegó arriba, o abajo, donde ya se puede estar parado
  const arriba = (AGUA.relieve(x + ux * 0.9, z + uz * 0.9) - y) / 0.9;
  if (g < 0.8 || (v > 0 && arriba < 0.7)) {
    if (v > 0) {
      P.x += ux * 0.35;
      P.z += uz * 0.35;
      apoyarEn(AGUA.relieve(P.x + WR.x, P.z + WR.z));
    }
    dejarPared();
    AC.rd = Math.atan2(ux, -uz);
    AC.fin = true;
    AC.hr = 0.22;
  }
}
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
  ponerPose(E, suaveR(0, 0.12, E.t), L, [L[8], L[10]], cad[1] - P.g - P.y);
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
  const E = { ...estabaAsi(), t: 0, p: [], a: [], ant: null, ruido: 0, cam: 0, m: 0 };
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
      if (k === 1) v -= 11 * d * d;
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
function trapo(j, dt) {
  const E = FLOJO,
    m = mandos(0, dt);
  if (!E) return void (j.paso = undefined);
  // Construir lo corrió (una pared): se corre entero
  if (E.ant) {
    const dx = P.x + WR.x - E.ant[0],
      dz = P.z + WR.z - E.ant[1];
    if (Math.hypot(dx, dz) > 0.005)
      for (let i = 0; i < E.p.length; i++) ((E.p[i][0] += dx), (E.p[i][2] += dz), (E.a[i][0] += dx * 1.15), (E.a[i][2] += dz * 1.15));
  }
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
  while (E.resto >= PASO_F) ((E.resto -= PASO_F), simular(E, o));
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
  const agua = AGUA.altura(X, Z);
  if (agua !== null && agua - AGUA.piso(X, Z) > 1.5 && y < agua - 0.1 && E.piso < agua) {
    AGUA.chapuzon?.(X, Z, clamp(E.v / 14, 0.1, 1));
    return pararseYa();
  }
  if (P.jq && E.t > 0.35 && y - E.piso < 0.9) {
    P.jq = true;
    return pararseYa(true);
  }
  P.jq = false;
}
function pararseYa(salta) {
  const E = FLOJO,
    v = Math.hypot(P.vx, P.vz);
  FLOJO = null;
  casa.paso = undefined;
  P.y = P.vy = 0;
  P.jq = !!salta;
  if (E) {
    apoyarEn(E.piso);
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
    T.ruido(0.09 + 0.08 * f, E.nieve > 0.4 ? 260 : 130 + Math.random() * 60, 0.35 * f * cerca, 0.004);
    if (E.nieve > 0.4) MOTOR.chispas({ x: x - WR.x, y: y + 0.05, z: z - WR.z, cuantas: 4 + 14 * f, brilla: false, disperso: 0.5, color: [238, 243, 252], vel: 1 + 2.4 * f, dir: [0, 1, 0], abre: 0.7, vida: 0.9, tam: 0.045, peso: 6 });
  }
  if (!E.toca || E.v < 1.6) return;
  // el roce de resbalar
  if ((E.sig = (E.sig || 0) - dt) <= 0) {
    E.sig = 0.16;
    const f = clamp(E.v / 13, 0, 1);
    T.ruido(0.3, E.nieve > 0.4 ? 900 + 1500 * f : 420 + 300 * f, (E.nieve > 0.4 ? 0.09 : 0.07) * f * cerca, 0.08);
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
    // si una pared lo corrió, los puntos van con él en el próximo paso
    E.ant = [(E.p[0][0] + E.p[1][0]) / 2, (E.p[0][2] + E.p[1][2]) / 2];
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
    y0 = P.g,
    [gx, gz, g] = cuesta(x, z);
  P.y = P.vx = P.vy = P.vz = 0;
  P.yaw += wrap(v[6] - P.yaw) * suaveT(dt, 12);
  P.g = q.y = AGUA.relieve(x, z);
  const ido = Math.hypot(x - x0, P.g - y0, z - z0);
  E.fase += (ido * (P.g < y0 - 1e-3 ? -1 : 1)) / 0.62;
  apoyo(E, P.x, P.g, P.z, nieveEn(x, z) > 0.5, clamp(1 - Math.hypot(P.x - casa.P.x, P.z - casa.P.z) / 25, 0, 1));
  poseEscalar(E, clamp(Math.atan(g), 0.5, 1.28), g > 0.2 ? Math.atan2(gx, -gz) : P.yaw, dt);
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
window.ESCALAR = { get escala() { return casa.paso === escalando; }, get flojo() { return FLOJO; }, soltar: () => soltarCuerpo(), nieve: nieveEn, cuesta };
}
