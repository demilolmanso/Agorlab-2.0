// ==================== talar: la pesca de quien prefiere la tierra ====================
// Pedido el 27/12/2026. Con el hacha se corta cualquier árbol del bosque: cae de verdad, y quedan los troncos en el suelo. Se llevan a mano o
// en la carretilla, y lo que quede al lado de un baúl o contenedor se lo lleva la camioneta. También sirven para el fuego.
// Qué árboles faltan lo sabe quien creó la partida (TALADOS, en 50-bosque) y se guarda con el día. Qué hay en cada montón: CUENTA.tro
const MADERAS = {
    // [nombre, créditos por tronco, tinte de la corteza, color de adentro]
    p: ['pino', 40, '#a98a6c', '#d8b27c'],
    a: ['pino de montaña', 60, '#8f8078', '#c98f5e'],
    b: ['abedul', 45, '', '#ecd9b0'],
    r: ['roble', 80, '#8b7763', '#b9824c'],
    c: ['arce rojo', 200, '#7d5548', '#b5523a'],
    s: ['madera seca', 20, '#b3aba0', '#c9b795'],
  },
  ESPECIES = Object.keys(MADERAS),
  LARGO_T = 1,
  RADIO_T = 0.125,
  EN_CARRO = 8,
  EN_PILA = 30,
  MADERA_CERCA = 6, // a cuánto de un baúl o contenedor se lo lleva la camioneta
  HA = new Map(), // jugador -> cómo va su golpe
  HERIDOS = new Map(), // árbol -> { n: golpes, cosa, t }
  CAEN_A = [], // los que están cayendo
  LARGO_H = 0.66; // de la mano de arriba al filo
const especieDe = (f, x, z) => (/^pin/.test(f) ? (AGUA.relieve(x, z) > 28 ? 'a' : 'p') : f[0] === 'b' || /^abedul/.test(f) ? 'b' : f === 'rojo' ? 'c' : f === 'seco' ? 's' : 'r'),
  altoArbol = q => (ALTO_B[q[0]] % 100) * q[3],
  // el ancho del tronco a la altura del corte
  radioArbol = q => Math.max(0.09, { pino0: 0.5, pino1: 0.45, pino2: 0.57, abedul0: 0.235, abedul1: 0.185, arbol0: 0.53, arbol1: 0.51, rojo: 1, seco: 0.46, pinito1: 0.21 }[q[0]] * q[3]),
  corteDeA = r => 0.42 + 0.55 * Math.min(r, 0.8),
  troncosDe = q => {
    const h = altoArbol(q);
    return h < 5 ? 1 : h < 9 ? 2 : h < 13 ? 3 : h < 18 ? 4 : h < 23 ? 5 : 6;
  },
  golpesDe = q => [5, 6, 8, 10, 13, 17][troncosDe(q) - 1],
  tieneHacha = j => [1, 0].find(i => (MANOS.get(j) || [])[i] && MANOS.get(j)[i][0] === 'hacha'),
  maderaDe = k => CUENTA.tro[k] || '',
  enManoT = () => [1, 0].find(i => manos()[i] && manos()[i][0] === 'troncos'),
  conCarro = () => manos()[0] && manos()[0][0] === 'carretilla',
  valeMadera = s => [...s].reduce((n, c) => n + MADERAS[c][1], 0),
  nombreMadera = s => (s.length === 1 ? 'Tronco de ' + MADERAS[s][0] : s.length + ' troncos');

// ---------- cómo se ven ----------
// Una imagen con una franja por madera: la corteza (la misma que tienen los árboles) y, en la punta, los anillos
const MADERA_IM = document.createElement('canvas');
let maderaLista = false;
MADERA_IM.width = 256;
MADERA_IM.height = 64 * ESPECIES.length;
abrirIm(BOSQUE.im).then(im => {
  const g = MADERA_IM.getContext('2d');
  ESPECIES.forEach((e, i) => {
    const [, , tinte, adentro] = MADERAS[e],
      y = i * 64;
    g.drawImage(im, e === 'b' ? 256 : 384, e === 'b' ? 384 : 256, 128, 128, 0, y, 190, 64);
    if (tinte) {
      g.globalCompositeOperation = 'soft-light';
      g.fillStyle = tinte;
      g.fillRect(0, y, 190, 64);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.35;
      g.fillRect(0, y, 190, 64);
      g.globalAlpha = 1;
    }
    g.fillStyle = e === 'b' ? '#d9d4c6' : '#5d4a3a';
    g.fillRect(190, y, 66, 64);
    g.fillStyle = adentro;
    g.beginPath();
    g.arc(224, y + 32, 28, 0, 7);
    g.fill();
    // los anillos, desparejos
    g.strokeStyle = '#6b431f';
    for (let k = 0; k < 8; k++) {
      g.globalAlpha = 0.18 + 0.22 * ((k * 7) % 3 === 0);
      g.lineWidth = 0.8 + ((k * 5) % 3) * 0.4;
      g.beginPath();
      for (let a = 0; a <= 24; a++) {
        const t = (a / 24) * 6.283,
          r = 2.5 + k * 3.4 + Math.sin(t * 2 + k) * 0.5 + Math.sin(t * 5 + i) * 0.35;
        g.lineTo(224 + Math.cos(t) * r, y + 32 + Math.sin(t) * r * 0.96);
      }
      g.stroke();
    }
    g.globalAlpha = 0.35;
    for (const a of [0.4, 2.7, 4.4]) (g.beginPath(), g.moveTo(224, y + 32), g.lineTo(224 + Math.cos(a) * 20, y + 32 + Math.sin(a) * 20), g.stroke());
    g.globalAlpha = 1;
  });
  maderaLista = true;
});
// un rollo de madera: va de A a B, con r0 y r1 de radio. Las puntas muestran los anillos
function rollo(o, e, A, B, r0, r1, giro = 0, lados = 10, tapas = [1, 1]) {
  const d = norm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]),
    u = norm(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : BOS.ik.cruz([0, 1, 0], d)),
    w = BOS.ik.cruz(d, u),
    fila = ESPECIES.indexOf(e),
    V = v => (fila * 64 + 1.5 + v * 61) / MADERA_IM.height,
    p = (C, r, a) => [0, 1, 2].map(k => C[k] + (u[k] * Math.cos(a) + w[k] * Math.sin(a)) * r),
    n = a => [0, 1, 2].map(k => u[k] * Math.cos(a) + w[k] * Math.sin(a)),
    pon = (q, N, s, t) => (o.puntos.push(...q), o.normales.push(...N), o.uv.push(s, t));
  for (let i = 0; i < lados; i++) {
    const a = giro + (i / lados) * 6.2832,
      b = giro + ((i + 1) / lados) * 6.2832,
      // la corteza está dibujada de arriba para abajo: a lo largo del tronco va la altura de la franja
      U = [((i / lados) * 186 + 2) / 256, (((i + 1) / lados) * 186 + 2) / 256];
    pon(p(A, r0, a), n(a), U[0], V(1)), pon(p(A, r0, b), n(b), U[1], V(1)), pon(p(B, r1, b), n(b), U[1], V(0));
    pon(p(A, r0, a), n(a), U[0], V(1)), pon(p(B, r1, b), n(b), U[1], V(0)), pon(p(B, r1, a), n(a), U[0], V(0));
    for (const [C, r, s, si] of [[A, r0, -1, tapas[0]], [B, r1, 1, tapas[1]]]) {
      if (!si) continue;
      const N = d.map(v => v * s),
        q = a => [(224 + Math.cos(a) * 30) / 256, (fila * 64 + 32 + Math.sin(a) * 30) / MADERA_IM.height],
        l = s > 0 ? [a, b] : [b, a];
      pon(C, N, 224 / 256, (fila * 64 + 32) / MADERA_IM.height);
      for (const k of l) pon(p(C, r, k), N, ...q(k));
    }
  }
  return o;
}
const vacioT = () => ({ puntos: [], normales: [], uv: [] });
// un montón: los troncos acostados a lo largo de z, en filas cada vez más cortas
const mallaTroncos = (s, ancho) =>
  malla('troncos' + (ancho || '') + s, () => {
    const o = vacioT(),
      paso = RADIO_T * 2.04;
    let base = ancho || 1;
    if (!ancho) while ((base * (base + 1)) / 2 < s.length || base * 1.45 < s.length / 3) base++;
    let i = 0;
    for (let f = 0, n = Math.min(base, s.length); i < s.length; f++, n = Math.max(1, Math.min(n - (ancho && f % 2 ? 0 : 1), s.length - i)))
      for (let k = 0; k < n && i < s.length; k++, i++) {
        const x = (k - (n - 1) / 2) * paso,
          y = RADIO_T + f * paso * 0.87,
          h = Math.sin(i * 12.9) * 0.05,
          r = RADIO_T * (0.94 + 0.1 * Math.abs(Math.sin(i * 7.3))),
          L = LARGO_T / 2;
        rollo(o, s[i], [x, y, h - L], [x, y, h + L], r, r * 0.97, i * 1.7);
      }
    return MOTOR.modelo({ ...o, imagen: MADERA_IM });
  });
// lo que queda en la tierra: el pie del tronco, con el corte a la vista
const mallaTocon = (e, r) =>
  malla('tocon' + e + Math.round(r * 20), () => {
    const o = vacioT(),
      R = Math.round(r * 20) / 20,
      h = corteDeA(R);
    rollo(o, e, [0, -0.5, 0], [0, 0.16, 0], R * 1.45, R * 1.12, 0.3, 12, [0, 0]);
    rollo(o, e, [0, 0.16, 0], [0, h, 0], R * 1.12, R * 1.02, 0.3, 12, [0, 1]);
    return MOTOR.modelo({ ...o, imagen: MADERA_IM });
  });
// la boca que va abriendo el hacha: madera clara a la vista, más grande con cada golpe. Mira a +z
const mallaBoca = (e, r, k) =>
  malla('boca' + e + Math.round(r * 20) + '-' + k, () => {
    const R = Math.round(r * 20) / 20,
      puntos = [],
      colores = [],
      A = 0.35 + 0.28 * k,
      H = (0.05 + 0.045 * k) * (0.7 + R),
      N = 8,
      claro = MADERAS[e][3],
      oscuro = '#8d6538',
      p = (i, s) => {
        const t = (i / N) * 2 - 1,
          a = t * A,
          q = R * 1.09;
        return [Math.sin(a) * q, (s * H + (s ? 0 : H * 0.25)) * Math.sqrt(Math.max(0, 1 - t * t)), Math.cos(a) * q];
      };
    for (let i = 0; i < N; i++)
      for (const s of [1, -1]) {
        const a = p(i, s, 0),
          b = p(i + 1, s, 0),
          c = p(i, 0, 1),
          d = p(i + 1, 0, 1),
          l = s > 0 ? [c, d, b, c, b, a] : [c, b, d, c, a, b];
        puntos.push(...l.flat());
        // arriba el corte entra al sesgo y queda en sombra
        colores.push(s > 0 ? oscuro : claro, s > 0 ? oscuro : claro);
      }
    return conColores({ puntos, colores });
  });
// el hacha: el mango va para arriba, y el filo mira a +z
const mallaHacha = () =>
  malla('hacha', () => {
    const l = [],
      M = ['#a9743f', '#a06c39', '#ad7843'];
    // el mango, apenas curvo y más gordo abajo
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      l.push(cajaB([0, -0.2 + t * 0.9, -0.012 * Math.sin(t * 3.1) + 0.012], [0.03 - 0.004 * Math.sin(t * 3), 0.135, 0.042 + (i ? 0 : 0.012)], 0.009, M[i % 3]));
    }
    const o = pegar(...l),
      quad = (a, b, c, d, col) => (o.puntos.push(...a, ...b, ...c, ...a, ...c, ...d), o.colores.push(col, col)),
      G = '#5f666b',
      F = '#c9d0d3',
      // la cabeza: [z, medio alto, medio ancho]
      P_ = [[-0.075, 0.034, 0.021], [0.03, 0.036, 0.022], [0.085, 0.047, 0.014], [0.125, 0.064, 0.007], [0.148, 0.072, 0.0008]],
      y = LARGO_H;
    for (let i = 0; i + 1 < P_.length; i++) {
      const [z0, h0, a0] = P_[i],
        [z1, h1, a1] = P_[i + 1],
        col = i === 3 ? F : G;
      quad([a0, y - h0, z0], [a0, y + h0, z0], [a1, y + h1, z1], [a1, y - h1, z1], col);
      quad([-a0, y + h0, z0], [-a0, y - h0, z0], [-a1, y - h1, z1], [-a1, y + h1, z1], col);
      quad([-a0, y + h0, z0], [-a1, y + h1, z1], [a1, y + h1, z1], [a0, y + h0, z0], col);
      quad([-a0, y - h0, z0], [a0, y - h0, z0], [a1, y - h1, z1], [-a1, y - h1, z1], col);
    }
    const [z, h, a] = P_[0];
    quad([-a, y - h, z], [-a, y + h, z], [a, y + h, z], [a, y - h, z], G);
    return conColores(o);
  });
const FOTO_HACHA = (() => {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = 160;
  c.height = 120;
  g.translate(80, 62);
  g.rotate(0.8);
  g.lineCap = 'round';
  for (const [w, col] of [[10, '#7d5328'], [7, '#b07c47']]) ((g.strokeStyle = col), (g.lineWidth = w), g.beginPath(), g.moveTo(0, 58), g.quadraticCurveTo(-4, 10, 0, -50), g.stroke());
  g.fillStyle = '#5f666b';
  g.beginPath();
  g.moveTo(-12, -52), g.lineTo(12, -52), g.quadraticCurveTo(24, -56, 34, -64), g.quadraticCurveTo(40, -42, 34, -20), g.quadraticCurveTo(24, -30, 12, -33), g.lineTo(-12, -33), g.closePath(), g.fill();
  g.strokeStyle = '#dfe5e7';
  g.lineWidth = 4;
  g.beginPath(), g.moveTo(34, -62), g.quadraticCurveTo(39, -42, 34, -22), g.stroke();
  return c.toDataURL();
})();
// ---------- las cosas ----------
for (const [id, nombre] of [['hacha', 'Hacha'], ['troncos', 'Troncos']]) mueble({ id, nombre, pasa: true, caja: id === 'hacha' ? [-0.12, 0.12, 0, 0.1, -0.4, 0.5] : [-0.35, 0.35, 0, 0.45, -0.52, 0.52], usos: [id === 'hacha' ? AGARRAR[0] : { texto: m => textoTroncos(m), hacer: m => usarTroncos(m) }] });
PARTES['progresion:hacha'] = () => [[mallaHacha(), 0, 0.03, -0.22, 0, Math.PI / 2 - 0.04]];
PARTES['progresion:troncos'] = m => {
  const s = maderaDe(m.clave);
  if (!s || !maderaLista) return [null];
  // acostados como está el suelo
  const e = 0.45,
    dx = Math.sin(m.giro) * e,
    dz = Math.cos(m.giro) * e,
    h = AGUA.piso(m.x, m.z);
  let c = 0;
  if (Math.abs(h - m.y) < 0.3) c = -Math.atan((AGUA.piso(m.x + dx, m.z + dz) - AGUA.piso(m.x - dx, m.z - dz)) / (2 * e));
  return [[mallaTroncos(s), 0, -0.02, 0, 0, c]];
};
window.PESCA.llevar('hacha', { mueble: 'progresion:hacha', nombre: 'Hacha', radio: 0.3, enMano: () => ({ mover() {}, quitar() {} }) }); // la dibuja moverHachas
window.PESCA.llevar('troncos', {
  mueble: 'progresion:troncos',
  nombre: 'Troncos',
  radio: 0.4,
  enMano(k) {
    let c = null,
      de = '';
    return {
      mover(x, y, z, giro) {
        const s = maderaDe(k);
        if (!maderaLista || !s) return;
        if (de !== s) (c?.quitar(), (c = MOTOR.cosa({ malla: mallaTroncos(s, s.length > 1 ? 3 : 0), sombra: false })), (de = s));
        Object.assign(c, { x, y: y - (s.length > 1 ? 0.06 : 0.02), z, giro });
      },
      quitar: () => c?.quitar(),
    };
  },
});
VALE.troncos = 4;
PRECIOS['progresion:hacha'] = 150;
DE_MANO['progresion:hacha'] = 'hacha';
QUE_HACE['progresion:hacha'] = 'Para talar. Con el hacha en la mano y la otra libre, apuntale a un árbol. Los troncos se venden al lado del baúl o de un contenedor, y también sirven para el fuego. ';
DIBUJADAS.set('progresion:hacha', FOTO_HACHA);
// ---------- agarrar, apilar y cargar ----------
function textoTroncos(m) {
  const s = maderaDe(m.clave),
    i = enManoT();
  if (!s) return '';
  if (conCarro()) {
    const l = manos()[1];
    if (l && l[0] !== 'troncos') return 'Bajá primero lo que llevás en la carretilla';
    return l && maderaDe(l[1]).length >= EN_CARRO ? 'La carretilla está llena' : 'Cargar en la carretilla';
  }
  if (i !== undefined && (!T.manoLibre() || agachado())) return s.length + 1 > EN_PILA ? 'No entra más' : 'Apilar';
  return T.manoLibre() ? 'Agarrar uno de ' + MADERAS[s.at(-1)][0] : 'Tenés las manos ocupadas';
}
// pasa n troncos de un montón a otro. Quien lo hace saca el mueble si quedó vacío
PEDIDOS.pasaT = (de, a, n) => {
  const s = CUENTA.tro[de];
  if (typeof s !== 'string' || typeof a !== 'string' || !/^m\|[a-z0-9]{4,24}$/.test(a) || !(n > 0)) return;
  const v = s.slice(-n),
    q = s.slice(0, -n);
  CUENTA.tro[a] = ((CUENTA.tro[a] || '') + v).slice(0, 60);
  if (q) CUENTA.tro[de] = q;
  else delete CUENTA.tro[de];
};
PEDIDOS.quemaT = k => void (typeof k === 'string' && delete CUENTA.tro[k]);
function usarTroncos(m) {
  const s = maderaDe(m.clave),
    h = manos().slice();
  if (!s) return;
  const sacar = n => {
    if (n >= s.length) C.cambiar([[m.clave, null]]);
    T.mirarMuebles();
    miraT = 0;
  };
  if (conCarro()) {
    const l = h[1];
    if (l && l[0] !== 'troncos') return suena('sordo', 0.5);
    const n = Math.min(s.length, EN_CARRO - (l ? maderaDe(l[1]).length : 0));
    if (n <= 0) return suena('sordo', 0.5);
    const k = l ? l[1] : claveNueva();
    pedir('pasaT', m.clave, k, n);
    sacar(n);
    if (!l) T.cambiarManos(casa, [h[0], ['troncos', k]]);
    for (let i = 0; i < Math.min(n, 5); i++) suena('madera', 0.9, i * 0.11);
    return;
  }
  const i = enManoT();
  if (i !== undefined && (!T.manoLibre() || agachado())) {
    if (s.length + 1 > EN_PILA) return suena('sordo', 0.5);
    pedir('pasaT', h[i][1], m.clave, 60);
    h[i] = 0;
    T.cambiarManos(casa, h);
    miraT = 0;
    return void (suena('madera', 0.9), suena('sordo', 0.5));
  }
  if (!T.manoLibre()) return suena('sordo', 0.5);
  const k = claveNueva();
  pedir('pasaT', m.clave, k, 1);
  sacar(1);
  T.cambiarManos(casa, h[1] ? [['troncos', k], h[1]] : [h[0] || 0, ['troncos', k]]);
  suena('mano', 0.5);
  suena('madera', 0.6);
}
// al lado de un baúl o contenedor: ahí los junta la camioneta
function lugarMadera(b, n) {
  const M = C.muebles(),
    cerca = M.filter(m => m.mueble === 'progresion:troncos' && Math.hypot(m.x - b.x, m.z - b.z) < MADERA_CERCA - 1.5 && maderaDe(m.clave).length + n <= EN_PILA);
  if (cerca.length) return { m: cerca[0] };
  for (const [x, z] of [[0, -1.25], [0, -2.4], [1.1, -1.25], [-1.1, -1.25], [-1.7, 0], [1.7, 0], [0, -3.5]]) {
    const [X, , Z] = alMundo(b, x, 0, b.caja[4] + 0.31 + z);
    if (M.some(m => m.clave !== b.clave && Math.hypot(m.x - X, m.z - Z) < 0.85) || CONSTRUIR.solido(X, b.y + 0.3, Z)) continue;
    return { x: X, z: Z, y: b.nivel ? b.y : AGUA.piso(X, Z) };
  }
  return null;
}
C.blancos.push(r => {
  const i = enManoT();
  if (i === undefined || agachado() || casa.paso) return null;
  const h = Math.hypot(r.F[0], r.F[2]) || 1,
    b = C.muebles()
      .filter(esBaul)
      .map(m => [Math.hypot(m.x - r.x, m.z - r.z), m])
      .filter(([d, m]) => d < 3 && ((m.x - r.x) * r.F[0] + (m.z - r.z) * r.F[2]) / (h * (d || 1)) > 0.6 && Math.abs(m.y - r.y) < 1.5)
      .sort((a, c) => a[0] - c[0])[0];
  if (!b) return null;
  const s = maderaDe(manos()[i][1]);
  if (!s) return null;
  return {
    t: Math.max(0.2, Math.min(b[0], r.tapa - 0.1)),
    margen: 9,
    texto: 'Dejar para vender',
    nombre: nombreMadera(s),
    hacer() {
      const l = lugarMadera(b[1], s.length),
        q = manos().slice(),
        k = q[i][1];
      if (!l) return aviso('No hay lugar al lado para apilarlos', 2500);
      if (l.m) pedir('pasaT', k, l.m.clave, 60);
      else if (C.cambiar([[k, ['progresion:troncos', b[1].nivel, num(l.x), +l.y.toFixed(3), num(l.z), (Math.round(b[1].giro / (Math.PI / 4)) + 8) % 8, 0, 0, 0]]]) === false) return aviso('Acá no se puede', 2500);
      q[i] = 0;
      T.cambiarManos(casa, q);
      T.mirarMuebles();
      miraT = 0;
      for (let n = 0; n < Math.min(5, s.length); n++) (suena('madera', 0.9, n * 0.12), suena('sordo', 0.5, n * 0.12));
    },
  };
});
// al soltar la carretilla, la carga no se puede tener en una mano: queda en el piso
MOTOR.cuando('cuadro', () => {
  const i = enManoT();
  if (i !== undefined && !conCarro() && maderaDe(manos()[i][1]).length > 1 && !casa.paso && !AGUA.nada(casa)) {
    const h = manos().slice(),
      [, k] = h[i],
      x = casa.P.x + casa.WR.x + Math.cos(casa.P.yaw) * 1.15,
      z = casa.P.z + casa.WR.z + Math.sin(casa.P.yaw) * 1.15,
      y = casa.P.g || 0;
    if (C.cambiar([[k, ['progresion:troncos', Math.max(0, Math.round(y / 3)), num(x), +(Math.abs(AGUA.piso(x, z) - y) < 0.8 ? AGUA.piso(x, z) : y).toFixed(3), num(z), ((Math.round(-casa.P.yaw / (Math.PI / 4)) % 8) + 8) % 8, 0, 0, 0]]]) === false) return;
    h[i] = 0;
    T.cambiarManos(casa, h);
    T.mirarMuebles();
    miraT = 0;
    for (let n = 0; n < 4; n++) (suena('madera', 0.9, n * 0.1), suena('sordo', 0.5, n * 0.1));
  }
});
// lo que se lleva la camioneta: los montones que haya al lado de lo que carga. Lo usa vender()
function maderaDeLosDe(b) {
  let n = 0,
    c = 0;
  const ops = [];
  for (const m of C.muebles()) {
    if (m.mueble !== 'progresion:troncos' || Math.hypot(m.x - b.x, m.z - b.z) > MADERA_CERCA) continue;
    const s = maderaDe(m.clave);
    n += s.length;
    c += valeMadera(s);
    delete CUENTA.tro[m.clave];
    ops.push([m.clave, null]);
  }
  if (ops.length) C.cambiar(ops);
  return [n, c];
}
// ---------- los ruidos ----------
// el golpe del hacha, la madera que cruje cuando empieza a ceder, y el árbol contra el suelo
const RUIDOS_T = {};
function ruidoT(que, v, cuando = 0) {
  if (!(v > 0.01)) return;
  try {
    const a = MOTOR.audio(),
      sr = a.sampleRate,
      az = () => Math.random() * 2 - 1;
    if (!RUIDOS_T[que]) {
      const d = new Float32Array(sr * { golpe: 0.5, cruje: 3.2, cae: 2.6 }[que]),
        tono = (t0, f, k, dura) => {
          const i0 = Math.floor(t0 * sr);
          for (let i = 0; i + i0 < d.length && i < dura * 7 * sr; i++) d[i + i0] += Math.sin((6.283 * f * i) / sr) * k * Math.exp(-i / (dura * sr)) * Math.min(1, i / 40);
        },
        soplo = (t0, dura, corte, k, forma) => {
          const i0 = Math.floor(t0 * sr),
            n = dura * sr;
          let b = 0,
            c = 0;
          for (let i = 0; i < n && i + i0 < d.length; i++) {
            const g = 1 - Math.exp((-6.283 * corte) / sr);
            b += (az() - b) * g;
            c += (b - c) * g;
            d[i + i0] += c * k * forma(i / n);
          }
        };
      if (que === 'golpe') {
        for (const [f, k, s] of [[92, 0.7, 0.05], [168, 0.55, 0.045], [289, 0.4, 0.032], [476, 0.24, 0.02], [820, 0.13, 0.012]]) tono(0.001, f, k, s);
        soplo(0, 0.02, 5200, 1.6, t => (1 - t) ** 2);
        soplo(0.003, 0.09, 1300, 1.1, t => (1 - t) ** 2.5);
      } else if (que === 'cruje') {
        // chasquidos de fibras que se cortan, cada vez más seguidos
        for (let t = 0.05; t < 3; t += (0.03 + Math.random() * 0.3) * (1.1 - t * 0.3)) {
          const f = 240 + Math.random() * 900;
          tono(t, f, 0.2 + 0.25 * Math.random(), 0.006 + Math.random() * 0.014);
          soplo(t, 0.012 + Math.random() * 0.03, 2600, 0.8 * Math.random() + 0.3, q => (1 - q) ** 2);
        }
        let f = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / d.length;
          f += (6.283 * (62 + 26 * Math.sin(t * 9) + 9 * Math.sin(t * 61))) / sr;
          d[i] += Math.sign(Math.sin(f)) * Math.max(0, Math.sin(f * 0.5)) ** 8 * 0.1 * Math.sin(Math.PI * t);
        }
      } else {
        for (const [f, k, s] of [[38, 0.9, 0.16], [57, 0.7, 0.12], [83, 0.4, 0.08]]) tono(0.01, f, k, s);
        soplo(0, 0.5, 420, 3.4, t => (1 - t) ** 2.2);
        soplo(0, 1.5, 3800, 0.75, t => Math.min(1, t * 20) * (1 - t) ** 2.4 * (0.6 + 0.4 * Math.random()));
        tono(0.24, 47, 0.4, 0.1);
        for (let i = 0; i < 26; i++) soplo(0.02 + Math.random() ** 1.6 * 1.1, 0.01 + Math.random() * 0.03, 3000, 0.9 * Math.random(), q => (1 - q) ** 2);
      }
      const mx = d.reduce((m, q) => Math.max(m, Math.abs(q)), 0.01);
      for (let i = 0; i < d.length; i++) d[i] *= (0.85 / mx) * Math.min(1, (d.length - i) / 600);
      (RUIDOS_T[que] = a.createBuffer(1, d.length, sr)).copyToChannel(d, 0);
    }
    const s = a.createBufferSource(),
      g = a.createGain();
    s.buffer = RUIDOS_T[que];
    s.playbackRate.value = 0.92 + Math.random() * 0.14;
    g.gain.value = Math.min(1, v);
    s.connect(g).connect(a.destination);
    s.start(a.currentTime + cuando);
  } catch (_) {}
}
const oigo = (x, z, r) => clamp(1 - Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z) / r, 0, 1) ** 1.6;
// ---------- el árbol que se tiene adelante ----------
function arbolAdelante(j, lejos = 1.7) {
  const x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z,
    a = j === casa ? j.P.yaw : j.AC.by,
    L = BOS.C * BOS.T;
  let mejor = null;
  if (!MUNDO_P) return null;
  for (let i = Math.floor((x - 4) / L); i <= Math.floor((x + 4) / L); i++)
    for (let k = Math.floor((z - 4) / L); k <= Math.floor((z + 4) / L); k++)
      for (const q of PARCELAS_B.get(i + ',' + k) || []) {
        if (q[9] === undefined || !FORMAS_B[q[0]].tronco || Math.abs(q[1] - x) > 4 || Math.abs(q[2] - z) > 4) continue;
        const r = radioArbol(q),
          dx = q[1] - x,
          dz = q[2] - z,
          ad = dx * Math.sin(a) - dz * Math.cos(a),
          la = Math.abs(dx * Math.cos(a) + dz * Math.sin(a)),
          d = Math.hypot(dx, dz) - r;
        if (ad < 0 || la > r + 0.3 || d > lejos || Math.abs(q[7] - (j.P.g || 0)) > 1.6) continue;
        if (!mejor || d < mejor.d) mejor = { q, r, d, dx, dz };
      }
  return mejor;
}
// ---------- los golpes ----------
const DURA_G = 0.6, // segundos por golpe
  PEGA = 0.6; // en qué parte del golpe llega el filo
const golpeDe = j => {
  let g = HA.get(j);
  if (!g) HA.set(j, (g = { t: 1, on: 0, k: 0, pego: true, dist: 1 }));
  return g;
};
let CLIC_H = false,
  SOLO_H = null; // con la E o el dedo sigue solo, hasta que cae o uno se mueve
const puedeTalar = () => tieneHacha(casa) !== undefined && !casa.paso && !AGUA.nada(casa) && !C.ocupado && !document.body.classList.contains('obra') && !MOTOR.menuAbierto?.() && !(AC.roll > 0),
  otraLibre = () => !manos()[tieneHacha(casa) ? 0 : 1];
addEventListener('pointerdown', e => e.pointerType === 'mouse' && e.button === 0 && document.pointerLockElement && puedeTalar() && otraLibre() && (CLIC_H = true), true);
addEventListener('pointerup', e => e.button === 0 && (CLIC_H = false), true);
addEventListener('blur', () => (CLIC_H = false));
C.blancos.push(r => {
  if (!puedeTalar() || SOLO_H || CLIC_H) return null;
  const a = arbolAdelante(casa);
  if (!a) return null;
  return {
    t: Math.min(1.5, r.tapa - 0.1),
    margen: 0.2,
    texto: otraLibre() ? 'Talar' : 'Necesitás la otra mano libre',
    nombre: MADERAS[especieDe(a.q[0], a.q[1], a.q[2])][0].replace(/^./, c => c.toUpperCase()),
    hacer() {
      if (!otraLibre()) return suena('sordo', 0.5);
      SOLO_H = { id: a.q[9], x: casa.P.x + casa.WR.x, z: casa.P.z + casa.WR.z };
    },
  };
});
// la E de nuevo, y para
MOTOR.tecla('KeyE', e => (SOLO_H && !(e && e.repeat) ? ((SOLO_H = null), 'alto') : undefined), 1);
MOTOR.cuando(
  'paso',
  dt => {
    const g = HA.get(casa);
    if (SOLO_H) {
      const a = arbolAdelante(casa, 2.2);
      if (!puedeTalar() || !otraLibre() || !a || a.q[9] !== SOLO_H.id || Math.hypot(P.vx || 0, P.vz || 0) > 1.4) SOLO_H = null;
    }
    if (tieneHacha(casa) === undefined) return void (CLIC_H = false);
    const quiere = (CLIC_H || SOLO_H) && puedeTalar() && otraLibre();
    if (quiere && (!g || g.t >= 1)) {
      const n = golpeDe(casa),
        a = arbolAdelante(casa, 2.2);
      n.t = 0;
      n.pego = false;
      n.a = a;
      n.dist = a ? clamp(a.d, 0.6, 1.25) : 1.1;
      enviar(['progresion-hacha', a ? a.q[9] : 0, num(n.dist)]);
    }
    // se acomoda a la distancia justa: ni encima del tronco ni estirado
    if (g && g.a && g.t < 1) {
      const { q, r } = g.a,
        dx = q[1] - P.x - WR.x,
        dz = q[2] - P.z - WR.z,
        d = Math.hypot(dx, dz) || 1,
        va = clamp(d - r - 1.02, -1.3 * dt, 1.3 * dt);
      if (Math.abs(d - r - 1.02) > 0.02) ((P.x += (dx / d) * va), (P.z += (dz / d) * va));
      g.dist = clamp(d - r, 0.6, 1.25);
      // y se pone de frente
      if (SOLO_H || CAM.c > 0.75) ((AC.rd = Math.atan2(dx, -dz)), (AC.fin = true));
    }
  },
  26.6,
);
MOTOR.mensaje('progresion-hacha', (m, id) => {
  const j = porId(id);
  if (!j || j === casa || !Number.isFinite(m[1]) || !Number.isFinite(m[2])) return;
  const g = golpeDe(j);
  Object.assign(g, { t: 0, pego: false, dist: clamp(m[2], 0.6, 1.25), a: m[1] ? arbolPorId(m[1], j.P.x + j.WR.x, j.P.z + j.WR.z) : null });
});
function arbolPorId(id, x, z) {
  const L = BOS.C * BOS.T;
  for (let i = Math.floor((x - 9) / L); i <= Math.floor((x + 9) / L); i++)
    for (let k = Math.floor((z - 9) / L); k <= Math.floor((z + 9) / L); k++) {
      const q = (PARCELAS_B.get(i + ',' + k) || []).find(q => q[9] === id);
      if (q) return { q, r: radioArbol(q), d: 1, dx: q[1] - x, dz: q[2] - z };
    }
  return null;
}
// el filo llegó: astillas, ruido, la boca que se agranda, y si era el último, se cae
function pegar_(j, g) {
  g.pego = true;
  if (!g.a) return j === casa && T.ruido(0.16, 700, 0.05, 0.06);
  const { q, r } = g.a,
    e = especieDe(q[0], q[1], q[2]),
    x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z,
    d = Math.hypot(q[1] - x, q[2] - z) || 1,
    // pega del lado derecho de quien corta
    nx = (x - q[1]) / d,
    nz = (z - q[2]) / d,
    y = q[7] + 1.02,
    v = oigo(q[1], q[2], 60);
  let H = HERIDOS.get(q[9]);
  if (!H) HERIDOS.set(q[9], (H = { n: 0, q, r, cosa: null, g: Math.atan2(nx, nz) }));
  H.n++;
  H.t = 0;
  ruidoT('golpe', 0.85 * v);
  MOTOR.chispas({ x: q[1] + nx * r, y, z: q[2] + nz * r, cuantas: 9, brilla: false, color: [225, 185, 130], color2: [190, 145, 95], vel: 2.4, dir: [nx * 0.8, 0.7, nz * 0.8], abre: 0.6, vida: 0.9, tam: 0.032, peso: 9 });
  // de vez en cuando cae alguna hoja
  if (Math.random() < 0.6) MOTOR.chispas({ x: q[1], y: q[7] + 3.4, z: q[2], cuantas: 3, disperso: 3, brilla: false, color: e === 'c' ? [190, 70, 35] : [96, 118, 52], vel: 0.4, dir: [0, -1, 0], abre: 0.9, vida: 2.4, tam: 0.05, peso: 1.1, roce: 1.6 });
  const k = clamp(Math.ceil((H.n / golpesDe(q)) * 3), 1, 3);
  if (H.k !== k) (H.cosa?.quitar(), (H.k = k), (H.cosa = MOTOR.cosa({ malla: mallaBoca(e, r, k), sombra: false, x: q[1], y: q[7] + 1.02, z: q[2], giro: H.g, escala: r / (Math.round(r * 20) / 20) })));
  if (H.n === golpesDe(q) - 2) ruidoT('cruje', 0.35 * v);
  if (j === casa && H.n >= golpesDe(q)) {
    // para el otro lado de quien corta, y si hay pendiente, más bien para abajo
    const [gx, gz] = window.ESCALAR.cuesta(q[1], q[2], 3),
      a = Math.atan2(-nx - gx * 1.1 + (Math.random() - 0.5) * 0.3, -nz - gz * 1.1 + (Math.random() - 0.5) * 0.3);
    pedir('tala', q[9], num(q[1]), num(q[2]), num(a));
    SOLO_H = null;
  }
}
PEDIDOS.tala = (id, x, z, a) => {
  if (![id, x, z, a].every(Number.isFinite) || faltaArbol(id)) return;
  // lo hace caer quien lo cortó en el momento, y los demás cuando avisa quien lleva la cuenta
  empezarCaida(id, x, z, a, !visita());
  if (!visita()) enviar(['progresion-cae', id, x, z, a, DIA.n]);
};
MOTOR.mensaje('progresion-cae', m => visita() && m.slice(1, 6).every(Number.isFinite) && (faltaArbol(m[1]) || empezarCaida(m[1], m[2], m[3], m[4], false)), { permiso: () => false });
function empezarCaida(id, x, z, a, dueno) {
  BOS.faltan = Math.max(BOS.faltan, 4);
  const L = BOS.C * BOS.T;
  parcelaB(Math.floor(x / L), Math.floor(z / L)); // por si quien lleva la cuenta está lejos y no la tenía
  const A = arbolPorId(id, x, z);
  TALADOS.set(id, DIA.n);
  HERIDOS.get(id)?.cosa?.quitar();
  HERIDOS.delete(id);
  if (!A) return;
  const q = A.q.slice(),
    dx = Math.sin(a),
    dz = Math.cos(a),
    l = Math.min(12, altoArbol(q) * 0.7),
    h = corteDeA(A.r),
    // hasta dónde llega: acostado en el suelo que haya de ese lado
    fin = clamp(Math.PI / 2 - Math.atan2(AGUA.relieve(q[1] + dx * l, q[2] + dz * l) - q[7] - h + A.r * 0.6, l), 0.5, 2.3);
  CAEN_A.push({ id, q, r: A.r, e: especieDe(q[0], q[1], q[2]), dx, dz, a, h, th: 0.015, om: 0.07, fin, t: 0, toco: 0, dueno, alto: altoArbol(q) });
  for (const p of PARCELAS_B.values()) if (p.todo.some(o => o[9] === id)) sacarObras(p);
  ruidoT('cruje', 0.9 * oigo(x, z, 90));
}
function moverCaidas(dt) {
  for (let i = CAEN_A.length - 1; i >= 0; i--) {
    const c = CAEN_A[i],
      [, x, z] = c.q;
    c.t += dt;
    if (!c.toco || c.om) {
      // un palo parado que se va de costado: arranca lento y termina rápido. Los altos tardan más
      c.om += Math.sin(Math.max(c.th, 0.03)) * (34 / Math.max(6, c.alto)) * dt;
      c.th += c.om * dt;
      if (c.th >= c.fin) {
        c.th = c.fin;
        if (!c.toco) {
          c.toco = c.t;
          const v = oigo(x + c.dx * 6, z + c.dz * 6, 130);
          ruidoT('cae', v);
          for (let k = 1; k < 8; k++) {
            const d = (c.alto * k) / 8,
              X = x + c.dx * d,
              Z = z + c.dz * d,
              y = AGUA.relieve(X, Z) + 0.3;
            MOTOR.chispas({ x: X, y, z: Z, cuantas: 7, disperso: 2.2, brilla: false, color: [150, 128, 98], vel: 1.5, dir: [0, 1, 0], abre: 0.9, vida: 1.5, tam: 0.07, peso: 1.5, roce: 2 });
            if (k > 2) MOTOR.chispas({ x: X, y: y + 0.8, z: Z, cuantas: 12, disperso: 3.4, brilla: false, color: c.e === 'c' ? [196, 72, 34] : c.e === 'b' ? [150, 158, 62] : [86, 108, 50], vel: 1.6, dir: [0, 1, 0], abre: 1, vida: 2.6, tam: 0.06, peso: 1.6, roce: 1.7 });
          }
        }
        c.om = c.om > 0.25 ? -c.om * 0.13 : 0;
      }
    }
    // un ratito acostado, y después las ramas se deshacen y quedan los troncos
    const s = c.toco ? c.t - c.toco : 0;
    c.quita = clamp((s - 1.1) / 1.5, 0, 1);
    if (c.toco && !c.dejo && s > 2.35) {
      c.dejo = true;
      if (c.dueno) dejarTroncos(c);
    }
    if (s > 2.7) CAEN_A.splice(i, 1);
  }
}
function dejarTroncos(c) {
  const [, x, z] = c.q,
    n = troncosDe(c.q),
    ops = [];
  for (let i = 0; i < n; i++) {
    const d = 1.1 + i * 1.22,
      la = (Math.random() - 0.5) * 0.5,
      X = x + c.dx * d + c.dz * la,
      Z = z + c.dz * d - c.dx * la,
      y = AGUA.piso(X, Z),
      k = claveNueva();
    CUENTA.tro[k] = c.e;
    ops.push([k, ['progresion:troncos', Math.max(0, Math.round(y / 3)), num(X), +y.toFixed(3), num(Z), ((Math.round(c.a / (Math.PI / 4)) % 8) + 8) % 8, 0, 0, 0]]);
  }
  C.cambiar(ops);
  contarCuenta();
  miraT = 0;
}
// el dibujo de los que caen, con el mismo shader que los demás. Lo llama el pase del bosque
function dibujarCaidas(u) {
  for (const c of CAEN_A) {
    const [f, x, z, e, g, cl, am] = c.q,
      m = FORMAS_B[f].l[enLiviano() ? 1 : 0];
    if (c.quita >= 1) continue;
    gl.bindVertexArray(m.v);
    gl.uniform1f(u.uE, m.e);
    gl.uniform4f(u.uCa, c.dx, c.dz, Math.sin(c.th), Math.cos(c.th));
    gl.uniform1f(u.uCh, c.h);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x - WR.x, inclinar(f, g, 0), z - WR.z, e, Math.sin(g), Math.cos(g), cl + Math.round(c.quita * 20) * 4, am]), gl.STREAM_DRAW);
    gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, 1);
  }
}
// ---------- los tocones ----------
const TOCONES = new Map();
let tocT = 0;
function verTocones(dt) {
  if ((tocT -= dt) > 0) return;
  tocT = 0.4;
  const hay = new Set(),
    x = casa.P.x + casa.WR.x,
    z = casa.P.z + casa.WR.z,
    L = BOS.C * BOS.T;
  if (MUNDO_P && TALADOS.size && maderaLista)
    for (let i = Math.floor((x - 90) / L); i <= Math.floor((x + 90) / L); i++)
      for (let k = Math.floor((z - 90) / L); k <= Math.floor((z + 90) / L); k++)
        for (const q of PARCELAS_B.get(i + ',' + k)?.tocones || []) {
          hay.add(q[9]);
          if (TOCONES.has(q[9])) continue;
          const r = radioArbol(q);
          TOCONES.set(q[9], { r, x: q[1], z: q[2], y: q[7], c: MOTOR.cosa({ malla: mallaTocon(especieDe(q[0], q[1], q[2]), r), x: q[1], y: q[7], z: q[2], giro: q[4], sombra: false }) });
        }
  for (const [k, t] of TOCONES) if (!hay.has(k)) (t.c.quitar(), TOCONES.delete(k));
}
MOTOR.cuando(
  'paso',
  () => {
    for (const t of TOCONES.values()) {
      const X = P.x + WR.x - t.x,
        Z = P.z + WR.z - t.z,
        d = Math.hypot(X, Z),
        r = t.r + 0.22;
      if (d >= r || (P.g || 0) + P.y > t.y + corteDeA(t.r) - 0.1 || d < 0.001) continue;
      P.x = t.x - WR.x + (X * r) / d;
      P.z = t.z - WR.z + (Z * r) / d;
    }
  },
  24,
);
// ---------- el cuerpo y el hacha ----------
// Todo en los ejes del cuerpo: x a la izquierda, y arriba, z adelante, desde los pies. De ahí salen los brazos y el hacha
// cada momento: [mano derecha], [para dónde va el mango], [para dónde mira el filo], torso
const HACHA_P = {
    hombro: [[-0.27, 1.12, 0.2], [-0.1, 0.72, -0.62], [0, 0.6, 0.72], 0],
    lista: [[-0.16, 1.02, 0.4], [0.12, 0.62, 0.72], [0.9, 0, -0.1], -0.1],
    atras: [[-0.4, 1.3, 0.02], [-0.66, 0.62, -0.42], [0.35, 0.3, 0.9], -0.85],
    pega: [[-0.14, 1.1, 0.5], [0.02, -0.13, 0.98], [0.98, -0.08, 0.1], 0.3],
  },
  mezclaV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
  mezclaP = (a, b, k) => [mezclaV(a[0], b[0], k), norm(mezclaV(a[1], b[1], k)), norm(mezclaV(a[2], b[2], k)), a[3] + (b[3] - a[3]) * k];
function momentoDe(g) {
  const p = HACHA_P,
    // el filo tiene que llegar justo a la corteza
    pega = [p.pega[0].slice(), p.pega[1], p.pega[2], p.pega[3]];
  pega[0][2] = clamp(g.dist - LARGO_H + 0.06, 0.2, 0.58);
  let q;
  if (g.t < 0.38) q = mezclaP(g.t0 || p.lista, p.atras, suaveR(0, 1, g.t / 0.38));
  else if (g.t < PEGA) q = mezclaP(p.atras, pega, ((g.t - 0.38) / (PEGA - 0.38)) ** 1.9);
  else if (g.t < 0.76) q = pega;
  else q = mezclaP(pega, p.lista, suaveR(0, 1, (g.t - 0.76) / 0.24) * 0.6);
  return q;
}
function llevarHacha(g, dt) {
  const antes = g.t;
  if (g.t < 1) {
    if (!antes) g.t0 = g.q;
    g.t = Math.min(1, g.t + dt / DURA_G);
    g.quieta = 0;
  } else g.quieta = (g.quieta || 0) + dt;
  const meta = g.t < 1 ? momentoDe(g) : mezclaP(mezclaP(momentoDe({ ...g, t: 0.9999 }), HACHA_P.lista, 0.5), HACHA_P.hombro, suaveR(0.35, 1, g.quieta));
  g.q = g.t < 1 ? meta : g.q ? mezclaP(g.q, meta, 1 - Math.exp(-dt * 14)) : HACHA_P.hombro;
}
MOTOR.cuando('pose', (j, Q) => {
  const g = HA.get(j);
  if (!g || !g.q || !g.ver) return;
  const { giroDe, codoDe, sumaV, menosV } = BOS.ik,
    [m, dir, , tor] = g.q,
    trabaja = 1 - suaveR(0.35, 1, g.quieta || 0),
    cad = [Q[44], Q[45], Q[46]],
    s = Math.sin(tor),
    c = Math.cos(tor),
    yc = [0, 1, 0],
    // el torso gira con el golpe y se echa un poco adelante
    xh = [c, 0, s],
    yh = norm([-Math.sin(tor) * 0.1, 1, 0.16 * trabaja]),
    cin = sumaV([cad, 1], [yc, 6 * PXL]),
    poner = (i, q) => {
      for (let k = 0; k < 4; k++) Q[i * 4 + k] = q[k];
    };
  if (trabaja > 0.02) poner(1, giroDe(xh, yh));
  const derecha = sumaV([m, 1], [[0, Q[45] - 12 * PXL, 0], 1]),
    izquierda = sumaV([derecha, 1], [dir, -0.17]);
  for (const i of trabaja > 0.3 ? [0, 1] : [1]) {
    const l = i ? -1 : 1,
      S = sumaV([cin, 1], [trabaja > 0.02 ? xh : [1, 0, 0], 5.5 * PXL * l], [yh, 4 * PXL]),
      [k, f] = codoDe(S, i ? derecha : izquierda, 4 * PXL, 6 * PXL, [0.55 * l, -0.85, -0.25]);
    poner(3 + i * 2, giroDe(xh, menosV(S, k)));
    poner(4 + i * 2, giroDe(xh, menosV(k, f)));
    if (i) g.mano = f;
  }
});
// el hacha se dibuja recién al final, cuando ya se sabe dónde quedaron las manos y la cámara
let hachaDt = 0;
MOTOR.cuando('cuadro', dt => {
  hachaDt += dt;
  moverCaidas(dt);
  verTocones(dt);
  // creció, o cambió el día
  if (BOS.dia !== DIA.n) {
    BOS.dia = DIA.n;
    if (TALADOS.size) for (const p of PARCELAS_B.values()) sacarObras(p);
  }
  // un árbol a medio cortar que quedó lejos se olvida
  for (const [k, h] of HERIDOS) if ((h.t += dt) > 240) (h.cosa?.quitar(), HERIDOS.delete(k));
  for (const j of JUG) {
    const con = tieneHacha(j) !== undefined && !(j.AC.roll > 0) && !AGUA.nada(j) && (j.red ? !/Otro$/.test(j.paso?.name || '') : !j.paso);
    if (!con) {
      const g = HA.get(j);
      if (g) (g.cosa?.quitar(), HA.delete(j));
      continue;
    }
    const g = golpeDe(j),
      a = g.t;
    // empujando la carretilla, el hacha va en la batea
    g.ver = MANOS.get(j)?.[0]?.[0] !== 'carretilla';
    llevarHacha(g, dt);
    if (!g.pego && a < PEGA && g.t >= PEGA) pegar_(j, g);
  }
  for (const [j, g] of HA) if (!JUG.includes(j)) (g.cosa?.quitar(), HA.delete(j));
});
MOTOR.pase('', 1.2, v => {
  if (v.vi) return;
  for (const [j, g] of HA) {
    if (!g.q) continue;
    g.cosa ||= MOTOR.cosa({ malla: mallaHacha(), sombra: false });
    const primera = j === casa && CAM.c < 0.75;
    let [m, dir, filo] = g.q,
      o,
      X,
      Y,
      Z;
    if (!g.ver) {
      const a = j.AC.by;
      Object.assign(g.cosa, { x: j.P.x + j.WR.x + Math.sin(a) * 1.05, y: (j.P.g || 0) + j.P.y + 0.5, z: j.P.z + j.WR.z - Math.cos(a) * 1.05, giro: Math.PI - a, cabeceo: Math.PI / 2, vuelco: 0 });
      continue;
    }
    if (primera) {
      // en primera persona, delante de los ojos: abajo a la derecha cuando descansa
      const des = suaveR(0.35, 1, g.quieta || 0);
      if (des > 0) ((m = mezclaV(m, [-0.33, 1.16, 0.5], des)), (dir = norm(mezclaV(dir, [0.22, 0.86, 0.3], des))), (filo = norm(mezclaV(filo, [0.35, -0.2, 0.9], des))));
      X = v.R.map(q => -q);
      Y = v.U;
      Z = v.F;
      o = [0, 1, 2].map(k => v.eye[k] + (k === 0 ? WR.x : k === 2 ? WR.z : 0) - Y[k] * (1.26 + 0.14 * des));
    } else {
      const a = j.AC.by;
      X = [-Math.cos(a), 0, -Math.sin(a)];
      Y = [0, 1, 0];
      Z = [Math.sin(a), 0, -Math.cos(a)];
      o = [j.P.x + j.WR.x, (j.P.g || 0) + j.P.y, j.P.z + j.WR.z];
      if (g.mano) m = g.mano;
    }
    const al = q => [0, 1, 2].map(k => X[k] * q[0] + Y[k] * q[1] + Z[k] * q[2]),
      // en primera persona la cámara va un poco adelante del cuerpo
      adel = primera ? 0.2 : 0,
      p = al([m[0], m[1], m[2] - adel]),
      ey = norm(al(dir)),
      f = al(filo),
      ez = norm(f.map((q, k) => q - ey[k] * (f[0] * ey[0] + f[1] * ey[1] + f[2] * ey[2]))),
      ex = BOS.ik.cruz(ey, ez);
    Object.assign(g.cosa, { x: o[0] + p[0], y: o[1] + p[1], z: o[2] + p[2], giro: Math.atan2(ez[0], ez[2]), cabeceo: -Math.asin(clamp(ez[1], -1, 1)), vuelco: Math.atan2(ex[1], ey[1]) });
  }
});
// ---------- en línea ----------
MOTOR.cuando('bienvenida', mandarle => {
  const l = [...TALADOS];
  for (let i = 0; i < l.length || !i; i += 400) mandarle(['progresion-talados', i ? 0 : 1, l.slice(i, i + 400)]);
});
MOTOR.mensaje(
  'progresion-talados',
  m => {
    if (!visita() || !Array.isArray(m[2])) return;
    leerTala(m[2], !m[1]);
  },
  { permiso: () => false },
);
window.TALAR = { arbol: () => arbolAdelante(casa), heridos: HERIDOS, talados: TALADOS, caen: CAEN_A, tocones: TOCONES, hacha: HA, maderas: MADERAS, golpes: golpesDe, da: troncosDe, cuenta: CUENTA };
