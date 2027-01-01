// ==================== cosas para encontrar ====================
// Pedido el 27/12/2026. En la orilla, en el bosque y en la montaña, cada mañana. Todo de la naturaleza: nada de alguien que haya vivido antes.
// Es un mueble solo, progresion:hallado, y qué hay adentro va en CUENTA.tro como los troncos, con una letra mayúscula por cosa
const HALLAZGOS = {
    // [nombre, créditos, en plural, dónde, cada cuánto sale]
    K: ['Caracola', 15, 'caracolas', 'playa', 5],
    E: ['Estrella de mar', 25, 'estrellas de mar', 'playa', 3],
    D: ['Dólar de arena', 35, 'dólares de arena', 'playa', 2],
    O: ['Coral', 60, 'corales', 'playa', 1.2],
    T: ['Diente de tiburón', 120, 'dientes de tiburón', 'playa', 0.4],
    P: ['Piña', 8, 'piñas', 'bosque', 5],
    H: ['Hongo', 20, 'hongos', 'bosque', 4],
    A: ['Ámbar', 150, 'ámbares', 'bosque', 0.4],
    Q: ['Cuarzo', 90, 'cuarzos', 'monte', 4],
    M: ['Amatista', 180, 'amatistas', 'monte', 1.7],
    G: ['Pepita de oro', 400, 'pepitas de oro', 'monte', 0.35],
    // lo de la huerta, a lo que vale en Stardew Valley
    R: ['Papa', 80, 'papas', 'huerta', 0],
    J: ['Tomate', 60, 'tomates', 'huerta', 0],
    // de las rocas de la luna (57-mineria). Los precios son de él: 29/12/2026
    // las piedras de la Tierra valen todas lo mismo (dicho por él, 29/12/2026)
    N: ['Piedra', 30, 'piedras', 'roca', 0],
    F: ['Hierro lunar', 150, 'hierros lunares', 'luna', 0],
    C: ['Cristal lunar', 500, 'cristales lunares', 'luna', 0],
    // lo que deja un gusano (62-gusanos)
    W: ['Escama de gusano', 200, 'escamas de gusano', 'domus', 0],
    B: ['Colmillo de gusano', 900, 'colmillos de gusano', 'domus', 0],
  },
  CUANTOS_H = { playa: 9, bosque: 9, monte: 7 },
  EN_MANO_H = 8,
  // cuánto pesa cada uno: solo cuenta en el baúl de la camioneta
  PESA_H = { F: 2, C: 2, N: 2 },
  GRANDE_H = 1.75, // de tamaño natural no se ven desde parado
  nombreHallado = s => (s.length === 1 ? HALLAZGOS[s][0] : new Set(s).size === 1 ? s.length + ' ' + HALLAZGOS[s[0]][2] : s.length + ' cosas');
// ---------- cómo son ----------
// cada uno, apoyado en y = 0 y mirando para arriba. t(a, b, c, color): una cara
const FORMA_H = {},
  HACER_H = {}; // con qué se arman: bola, palo, tono y az
{
  const { giroDe } = BOS.ik,
    tono = (h, k) => '#' + h.match(/\w\w/g).map(c => Math.max(0, Math.min(255, Math.round(parseInt(c, 16) * k))).toString(16).padStart(2, '0')).join(''),
    az = i => Math.abs(Math.sin(i * 78.233 + 1.3) * 43758.5453) % 1,
    // una bola de lados planos; f(dirección) cambia el radio, y col(dirección) el color
    bola = (t, [x, y, z], r, col, f = () => 1, n = 8, m = 6) => {
      const p = (i, k) => {
        const a = (i / n) * 6.2832,
          b = (k / m) * Math.PI,
          d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)],
          q = f(d);
        return [x + d[0] * r[0] * q, y + d[1] * r[1] * q, z + d[2] * r[2] * q];
      };
      for (let k = 0; k < m; k++)
        for (let i = 0; i < n; i++) {
          const c = typeof col === 'function' ? col(i, k) : tono(col, 0.94 + 0.12 * az(i * 7 + k));
          if (k) t(p(i, k), p(i + 1, k), p(i + 1, k + 1), c);
          if (k < m - 1) t(p(i, k), p(i + 1, k + 1), p(i, k + 1), c);
        }
    },
    // un palito de A a B, y con punta si r1 es 0
    palo = (t, A, B, r0, r1, col, n = 6) => {
      const d = norm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]),
        u = norm(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : BOS.ik.cruz([0, 1, 0], d)),
        w = BOS.ik.cruz(d, u),
        p = (C, r, i) => [0, 1, 2].map(k => C[k] + (u[k] * Math.cos((i / n) * 6.2832) + w[k] * Math.sin((i / n) * 6.2832)) * r);
      for (let i = 0; i < n; i++) {
        const c = tono(col, 0.82 + 0.34 * az(i * 3 + n));
        t(p(A, r0, i), p(A, r0, i + 1), p(B, r1, i + 1), c);
        if (r1) (t(p(A, r0, i), p(B, r1, i + 1), p(B, r1, i), c), t(B, p(B, r1, i), p(B, r1, i + 1), tono(col, 1.12)));
      }
    },
    cristales = (col, base) => t => {
      bola(t, [0, 0.012, 0], [0.085, 0.03, 0.07], base, d => 0.85 + 0.3 * az(Math.round(d[0] * 9 + d[2] * 5)));
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4,
          k = i ? 0.2 + 0.3 * az(i) : 0.05,
          l = i ? 0.055 + 0.055 * az(i + 9) : 0.15,
          r = i ? 0.011 + 0.008 * az(i + 4) : 0.023,
          A = [Math.cos(a) * 0.045 * (i ? 1 : 0), 0.015, Math.sin(a) * 0.04 * (i ? 1 : 0)],
          d = norm([Math.cos(a) * k * 1.6, 1, Math.sin(a) * k * 1.6]),
          B = A.map((q, e) => q + d[e] * l * 0.72);
        (palo(t, A, B, r, r * 0.95, col), palo(t, B, A.map((q, e) => q + d[e] * l), r * 0.95, 0, tono(col, 1.08)));
      }
    };
  Object.assign(HACER_H, { bola, palo, tono, az });
  Object.assign(FORMA_H, {
    R(t) {
      bola(t, [0, 0.034, 0], [0.062, 0.036, 0.044], (i, k) => ['#b88a55', '#c49861', '#a97b48'][(i * 2 + k) % 3], d => 0.9 + 0.16 * az(Math.round(d[0] * 3 + 9) * 7 + Math.round(d[2] * 3)), 9, 6);
      for (const [x, y, z] of [[0.03, 0.062, 0.012], [-0.025, 0.06, -0.016], [0.004, 0.05, 0.04]]) bola(t, [x, y, z], [0.006, 0.004, 0.006], '#7d5a34', undefined, 4, 3);
    },
    J(t) {
      bola(t, [0, 0.042, 0], [0.05, 0.043, 0.05], (i, k) => ['#c8301f', '#d63d28', '#bb2718'][(i + k * 2) % 3], d => (d[1] > 0.85 ? 0.88 : 1), 10, 7);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566;
        t([0, 0.084, 0], [Math.cos(a - 0.3) * 0.014, 0.085, Math.sin(a - 0.3) * 0.014], [Math.cos(a) * 0.036, 0.08, Math.sin(a) * 0.036], '#4d7a2c', 1);
      }
      palo(t, [0, 0.08, 0], [0.004, 0.1, 0.003], 0.004, 0.003, '#5d8a35', 5);
    },
    K(t) {
      // una espiral de vueltas cada vez más chicas, acostada
      for (let i = 0; i < 22; i++) {
        const k = 0.86 ** i,
          a = i * 0.72;
        bola(t, [-0.045 + 0.13 * (1 - k), 0.042 * k + 0.004 + 0.018 * (1 - k) + Math.sin(a) * 0.012 * k, Math.cos(a) * 0.024 * k], [0.034 * k, 0.04 * k, 0.04 * k], i % 3 === 1 ? '#b9805a' : i % 3 ? '#e9d3b4' : '#f3e6cf', undefined, 7, 5);
      }
      bola(t, [-0.062, 0.03, 0.022], [0.03, 0.017, 0.02], '#eab7a0', undefined, 7, 5);
    },
    E(t) {
      const c = [0, 0.024, 0],
        p = (i, r, y) => [Math.sin((i / 10) * 6.2832) * r, y, Math.cos((i / 10) * 6.2832) * r];
      for (let i = 0; i < 10; i++) {
        const l = i % 2 === 0,
          a = p(i, l ? 0.095 : 0.03, 0.003),
          b = p(i + 1, l ? 0.03 : 0.095, 0.003),
          brazo = l ? p(i, 0.055, 0.017) : p(i + 1, 0.055, 0.017),
          col = i % 2 ? '#d9713a' : '#c75f2d';
        (t(c, brazo, l ? b : a, col, 1), t(brazo, l ? a : b, l ? b : a, tono(col, 0.9), 1));
        // los puntitos claros del lomo
        if (l) for (let k = 1; k < 5; k++) bola(t, p(i, k * 0.017, 0.0235 - k * 0.0026), [0.0045, 0.0035, 0.0045], '#f2c9a0', undefined, 4, 3);
      }
    },
    D(t) {
      const n = 20,
        p = (i, r, y) => [Math.sin((i / n) * 6.2832) * r, y, Math.cos((i / n) * 6.2832) * r];
      for (let i = 0; i < n; i++) {
        const petalo = i % 4 < 2;
        t([0, 0.018, 0], p(i, 0.03, 0.017), p(i + 1, 0.03, 0.017), petalo ? '#b8a98c' : '#e3dac6', 1);
        t(p(i, 0.03, 0.017), p(i, 0.066, 0.008), p(i + 1, 0.066, 0.008), '#e6decb', 1);
        t(p(i, 0.03, 0.017), p(i + 1, 0.066, 0.008), p(i + 1, 0.03, 0.017), '#ded5c0', 1);
        t(p(i, 0.066, 0.008), p(i, 0.064, 0), p(i + 1, 0.064, 0), '#c9bfa8', 1);
        t(p(i, 0.066, 0.008), p(i + 1, 0.064, 0), p(i + 1, 0.066, 0.008), '#c9bfa8', 1);
      }
    },
    O(t) {
      const rama = (A, d, l, r, n, s) => {
        const B = A.map((q, e) => q + d[e] * l);
        palo(t, A, B, r, r * 0.8, n > 1 ? '#d98f86' : '#efb6a6', 6);
        if (!n) return;
        for (let i = 0; i < (n > 2 ? 3 : 2); i++) {
          const a = s * 2.1 + i * 2.3;
          rama(B, norm([d[0] + Math.cos(a) * 0.75, d[1] + 0.35, d[2] + Math.sin(a) * 0.45]), l * 0.8, r * 0.78, n - 1, s + i + 1);
        }
      };
      rama([0, 0, 0], [0, 1, 0], 0.04, 0.014, 3, 1);
    },
    T(t) {
      // acostado: la punta para +z
      const v = (x, z, y) => [x, y, z],
        b = [v(-0.042, -0.03, 0.006), v(0.042, -0.03, 0.006), v(0, 0.075, 0.006)],
        c = v(0, -0.01, 0.022);
      for (let i = 0; i < 3; i++) t(c, b[i], b[(i + 1) % 3], ['#47525c', '#5a6772', '#6b7985'][i], 1);
      bola(t, [-0.027, 0.01, -0.04], [0.024, 0.011, 0.018], '#6d5a49', undefined, 6, 4);
      bola(t, [0.027, 0.01, -0.04], [0.024, 0.011, 0.018], '#75614e', undefined, 6, 4);
      bola(t, [0, 0.01, -0.03], [0.03, 0.011, 0.012], '#6a5746', undefined, 6, 4);
    },
    P(t) {
      // acostada, con las escamas abiertas
      bola(t, [0, 0.04, 0], [0.032, 0.032, 0.055], '#4a3324');
      for (let k = 0; k < 8; k++)
        for (let i = 0; i < 9; i++) {
          const z = -0.05 + k * 0.0145,
            r = 0.033 * Math.sqrt(Math.max(0.12, 1 - (z / 0.062) ** 2)),
            a = ((i + (k % 2) / 2) / 9) * 6.2832,
            q = (g, R, Z) => [Math.cos(g) * R, 0.041 + Math.sin(g) * R, Z],
            c = tono('#8a6242', 0.82 + 0.36 * az(k * 11 + i));
          (t(q(a - 0.36, r, z), q(a, r + 0.014, z + 0.016), q(a + 0.36, r, z), c, 1), t(q(a - 0.36, r, z), q(a, r * 0.9, z + 0.024), q(a, r + 0.014, z + 0.016), tono(c, 0.7), 1));
          t(q(a + 0.36, r, z), q(a, r + 0.014, z + 0.016), q(a, r * 0.9, z + 0.024), tono(c, 0.7), 1);
        }
    },
    H(t) {
      palo(t, [0, 0, 0], [0, 0.05, 0], 0.021, 0.015, '#e6d8bc', 9);
      palo(t, [0, 0.05, 0], [0.003, 0.082, 0], 0.015, 0.014, '#eadfc8', 9);
      bola(t, [0.003, 0.083, 0], [0.056, 0.036, 0.056], (i, k) => (k > 2 ? '#d9c48e' : tono('#8a5230', 0.86 + 0.1 * (2 - k) + 0.08 * az(i))), d => (d[1] < 0 ? 1 - 0.75 * -d[1] : 1), 11, 6);
      palo(t, [0.05, 0, 0.022], [0.054, 0.034, 0.024], 0.01, 0.008, '#e6d8bc', 7);
      bola(t, [0.054, 0.036, 0.024], [0.026, 0.02, 0.026], '#96603a', d => (d[1] < 0 ? 1 - 0.7 * -d[1] : 1), 8, 5);
    },
    A(t) {
      bola(t, [0, 0.03, 0], [0.055, 0.034, 0.042], (i, k) => ['#d98a1e', '#e9a332', '#c4720f', '#f0b850'][(i * 3 + k * 5) % 4], d => 0.86 + 0.22 * az(Math.round(d[0] * 3 + 9) * 5 + Math.round(d[2] * 3)), 8, 6);
    },
    Q: cristales('#dfe6ea', '#8b8781'),
    M: cristales('#8d5fc0', '#6f6a70'),
    G(t) {
      for (let i = 0; i < 6; i++) bola(t, [(az(i) - 0.5) * 0.06, 0.018 + 0.012 * az(i + 6), (az(i + 12) - 0.5) * 0.05], [0.026 + 0.014 * az(i + 3), 0.02, 0.026], (a, k) => ['#d9a321', '#f0c445', '#b97f12', '#e4b233'][(a + k * 3 + i) % 4], d => 0.85 + 0.25 * az(Math.round(d[0] * 4) + Math.round(d[2] * 4) * 7 + i), 7, 5);
    },
  });
}
const CARAS_H = {},
  carasH = c =>
    (CARAS_H[c] ||= (() => {
      const l = [];
      // las que se dibujan de los dos lados: chatas, no se sabe de dónde se las mira
      FORMA_H[c]((a, b, d, col, doble) => (l.push([a, b, d, col]), doble && l.push([a, d, b, col])));
      return l;
    })());
// l: [[los tres puntos], color]. Un color con media transparencia (#rrggbb80) brilla solo
const mallaCaras = l => {
  // una rayita de color por cada uno que haya
  const cols = [...new Set(l.map(q => q[1]))],
    k = document.createElement('canvas'),
    g = k.getContext('2d');
  k.width = 32;
  k.height = Math.ceil(cols.length / 16) * 2;
  cols.forEach((c, i) => ((g.fillStyle = c), g.fillRect((i % 16) * 2, Math.floor(i / 16) * 2, 2, 2)));
  const de = new Map(cols.map((c, i) => [c, [((i % 16) * 2 + 1) / 32, (Math.floor(i / 16) * 2 + 1) / k.height]]));
  return MOTOR.modelo({ puntos: l.flatMap(q => q[0].flat()), uv: l.flatMap(q => [...de.get(q[1]), ...de.get(q[1]), ...de.get(q[1])]), imagen: k });
};
// un montoncito: en círculos, y de a ocho por piso
const mallaHallado = (s, enFila) =>
  malla('hallado' + (enFila || '') + s, () => {
    const l = [];
    [...s].forEach((c, i) => {
      const n = Math.min(8, s.length),
        piso = Math.floor(i / 8),
        a = (i % 8) * (6.2832 / Math.max(1, n - 1)) + piso,
        r = s.length === 1 || i % 8 === 0 ? 0 : 0.19,
        x = enFila ? (i - (s.length - 1) / 2) * 0.27 : Math.cos(a) * r,
        z = enFila ? 0 : Math.sin(a) * r,
        g = enFila ? 0.4 : i * 2.1,
        S = Math.sin(g) * GRANDE_H,
        C_ = Math.cos(g) * GRANDE_H;
      for (const [p, q, w, col] of carasH(c)) l.push([[p, q, w].map(([X, Y, Z]) => [x + X * C_ + Z * S, Y * GRANDE_H + piso * 0.1, z - X * S + Z * C_]), col]);
    });
    return mallaCaras(l);
  });
// ---------- agarrarlas ----------
const manoHallado = () => {
  const h = manos();
  if (conCarro()) return undefined;
  const ya = [1, 0].find(i => h[i] && h[i][0] === 'hallado' && maderaDe(h[i][1]).length < EN_MANO_H);
  return ya !== undefined ? ya : T.manoLibre() ? [1, 0].find(i => !h[i]) : undefined;
};
mueble({
  id: 'hallado',
  nombre: 'Para vender',
  pasa: true,
  caja: [-0.2, 0.2, 0, 0.18, -0.2, 0.2],
  usos: [
    {
      texto: m => (maderaDe(m.clave) ? (manoHallado() !== undefined ? 'Agarrar · ' + nombreHallado(maderaDe(m.clave)) + '\u200b' : 'Tenés las manos ocupadas') : ''),
      hacer(m) {
        const s = maderaDe(m.clave),
          d = manoHallado(),
          h = manos().slice();
        if (!s || d === undefined) return suena('sordo', 0.5);
        const k = h[d] ? h[d][1] : claveNueva(),
          n = Math.min(s.length, EN_MANO_H - (h[d] ? maderaDe(h[d][1]).length : 0));
        pedir('pasaT', m.clave, k, n);
        if (n >= s.length) C.cambiar([[m.clave, null]]);
        if (!h[d]) ((h[d] = ['hallado', k]), T.cambiarManos(casa, [h[0] || 0, h[1] || 0]));
        T.mirarMuebles();
        miraT = 0;
        suena('mano', 0.6);
      },
    },
  ],
});
PARTES['progresion:hallado'] = m => {
  const s = maderaDe(m.clave);
  return [s ? [mallaHallado(s), 0, -0.004, 0] : null];
};
window.PESCA.llevar('hallado', {
  mueble: 'progresion:hallado',
  nombre: 'Lo que juntaste',
  radio: 0.22,
  afuera: true,
  // cuánto pesa, cómo se llama y su foto, para el baúl de la camioneta
  kilos: k => [...maderaDe(k)].reduce((n, c) => n + (PESA_H[c] || 0.2), 0),
  detalle: k => nombreHallado(maderaDe(k) || 'K'),
  foto: k => fotoHallado(maderaDe(k)[0]),
  enMano(k) {
    let c = null,
      de = '';
    return {
      mover(x, y, z, giro) {
        const s = maderaDe(k);
        if (!s) return;
        if (de !== s) (c?.quitar(), (c = MOTOR.cosa({ malla: mallaHallado(s), sombra: false })), (de = s));
        Object.assign(c, { x, y: y + 0.01, z, giro });
      },
      quitar: () => c?.quitar(),
    };
  },
});
// ---------- dónde aparecen ----------
// cada mañana, hasta completar los que tiene que haber cerca de donde se duerme. Los que quedaron en otra costa se van
// buscar en la montaña cuesta (medio segundo): se hace de a poquito, cinco milésimas por cuadro
let buscaH = null;
const traerHallazgos = () => (buscaH = buscarHallazgos());
MOTOR.cuando('cuadro', () => {
  if (!buscaH) return;
  if (!progresion()) return void (buscaH = null);
  const t = performance.now();
  while (buscaH && performance.now() - t < 5) if (buscaH.next().done) buscaH = null;
});
function* buscarHallazgos() {
  if (visita() || !MUNDO_P) return;
  const c = camaBase();
  if (!c) return;
  const M = C.muebles(),
    baules = M.filter(esBaul),
    ops = [],
    hay = { playa: 0, bosque: 0, monte: 0 };
  for (const m of M) {
    const s = m.mueble === 'progresion:hallado' && maderaDe(m.clave);
    if (!s || s.length > 1 || !m.clave.startsWith('m|h') || baules.some(b => Math.hypot(b.x - m.x, b.z - m.z) < 12)) continue;
    if (Math.hypot(m.x - c.x, m.z - c.z) > 5000) ((delete CUENTA.tro[m.clave]), ops.push([m.clave, null]));
    else hay[HALLAZGOS[s][3]]++;
  }
  for (const donde in CUANTOS_H) {
    const l = Object.entries(HALLAZGOS).filter(([, h]) => h[3] === donde),
      total = l.reduce((n, [, h]) => n + h[4], 0);
    for (let i = hay[donde], intentos = 0; i < CUANTOS_H[donde] && intentos < 900; intentos++) {
      yield;
      let x = 0,
        z = 0;
      if (donde === 'playa') {
        const d = -(3 + Math.random() * 9);
        z = c.z + (Math.random() - 0.5) * 220;
        x = c.x - 150;
        // la orilla no es derecha: se busca el lugar a esa distancia del agua
        while (x < c.x + 700 && AGUA.costa(x, z) < d) x += 0.5;
        if (x >= c.x + 700) continue;
      } else {
        const a = Math.random() * 6.2832,
          r = donde === 'bosque' ? 40 + Math.random() * 330 : 150 + Math.random() * (900 + intentos * 4); // cada partida tiene la montaña a otra distancia: se busca cada vez más lejos
        x = c.x + Math.cos(a) * r;
        z = c.z + Math.sin(a) * r;
        const h = AGUA.relieve(x, z),
          [gx, gz] = window.ESCALAR.cuesta(x, z, 1.5);
        if (Math.hypot(gx, gz) > (donde === 'bosque' ? 0.5 : 0.75) || (donde === 'bosque' ? h > 28 || h < 0.4 || bosqueEn(x, z) < 0.45 : h < 45)) continue;
      }
      let t = Math.random() * total;
      const que = l.find(([, h]) => (t -= h[4]) <= 0) || l[0],
        k = 'm|h' + Math.random().toString(36).slice(2, 12),
        y = AGUA.piso(x, z);
      CUENTA.tro[k] = que[0];
      ops.push([k, ['progresion:hallado', Math.max(0, Math.round(y / 3)), num(x), +y.toFixed(3), num(z), Math.floor(Math.random() * 8), 0, 0, 0]]);
      i++;
    }
  }
  if (!ops.length) return;
  C.cambiar(ops);
  contarCuenta();
}
