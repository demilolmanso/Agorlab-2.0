// ==================== 5c. muebles que se abren ====================
// Cerrados son los del catálogo. Al abrirse se cambian por uno hueco, con estantes, y las puertas giran: respetan la pintura.
// CONSTRUIR.puertas(clave, k): k de 0 (cerrada) a 1. CONSTRUIR.gabinete(id): los estantes, o null
// puertas: [x, y, z de la bisagra, para qué lado va, las cajas medidas desde ahí]. estantes: [x0, x1, y, alto libre, z del fondo, z de adelante, cuántas cosas a lo ancho]
const D_ = '#e6edf0',
  D2 = '#cddbe2',
  VID = '#b9d2de',
  hojaHeladera = (s, w, h, g, manija) => [
    [(s * w) / 2, h / 2, -g / 2, w, h, g, 'c'],
    [(s * w) / 2, h / 2, -g - 0.006, w - 0.06, h - 0.06, 0.012, D_],
    // los estantes de la puerta, con su baranda
    ...(h > 1 ? [0.1, 0.34, 0.58, 0.8] : [0.12, 0.55]).flatMap(k => [
      [(s * w) / 2, h * k, -g - 0.045, w - 0.12, 0.012, 0.075, D2],
      [(s * w) / 2, h * k + 0.04, -g - 0.08, w - 0.12, 0.035, 0.008, VID],
    ]),
    ...manija,
  ],
  GABINETES = {
    heladera: {
      caja: [-0.35, 0.35, 0, 1.8, -0.35, 0.35],
      partes: [
        [-0.33, 0.9, -0.0325, 0.04, 1.8, 0.635, 'c'],
        [0.33, 0.9, -0.0325, 0.04, 1.8, 0.635, 'c'],
        [0, 0.9, -0.33, 0.62, 1.8, 0.04, 'c'],
        [0, 1.785, -0.0325, 0.62, 0.03, 0.635, 'c'],
        [0, 0.035, -0.0325, 0.62, 0.07, 0.635, 'c'],
        [0, 0.99, -0.0325, 0.62, 0.05, 0.635, 'c'],
        [0, 0.99, 0.31, 0.666, 0.03, 0.05, '#424242'],
        [0, 0.52, -0.306, 0.62, 0.89, 0.008, D_],
        [0, 1.39, -0.306, 0.62, 0.75, 0.008, D_],
        ...[-1, 1].flatMap(s => [
          [s * 0.307, 0.52, -0.02, 0.006, 0.89, 0.57, D_],
          [s * 0.307, 1.39, -0.02, 0.006, 0.75, 0.57, D_],
        ]),
        [0, 0.075, -0.02, 0.61, 0.008, 0.57, D_],
        [0, 1.02, -0.02, 0.61, 0.008, 0.57, D_],
        // los estantes de vidrio, y la luz arriba de todo
        ...[0.37, 0.66, 1.38].flatMap(y => [
          [0, y, -0.03, 0.606, 0.01, 0.52, VID],
          [0, y, 0.234, 0.606, 0.02, 0.012, D2],
        ]),
        [0, 0.958, -0.05, 0.2, 0.012, 0.12, '#fff6dc', 1],
        [0, 1.764, -0.05, 0.2, 0.012, 0.12, '#fff6dc', 1],
      ],
      puertas: [
        [-0.35, 1.008, 0.35, 1, hojaHeladera(1, 0.7, 0.789, 0.062, [[0.644, 0.396, 0.036, 0.03, 0.63, 0.028, '#424242']])],
        [-0.35, 0.02, 0.35, 1, hojaHeladera(1, 0.7, 0.952, 0.062, [[0.644, 0.484, 0.036, 0.03, 0.63, 0.028, '#424242']])],
      ],
      estantes: [
        [-0.3, 0.3, 0.665, 0.28, -0.28, 0.22, 2],
        [-0.3, 0.3, 0.375, 0.28, -0.28, 0.22, 2],
        [-0.3, 0.3, 0.08, 0.28, -0.28, 0.22, 2],
        [-0.3, 0.3, 1.025, 0.34, -0.28, 0.22, 2],
        [-0.3, 0.3, 1.385, 0.36, -0.28, 0.22, 2],
      ],
    },
    heladerados: {
      caja: [-0.455, 0.455, 0, 1.78, -0.375, 0.35],
      partes: [
        [-0.435, 0.89, -0.0575, 0.04, 1.78, 0.635, 'c'],
        [0.435, 0.89, -0.0575, 0.04, 1.78, 0.635, 'c'],
        [0, 0.89, -0.355, 0.83, 1.78, 0.04, 'c'],
        [0, 1.765, -0.0575, 0.83, 0.03, 0.635, 'c'],
        [0, 0.035, -0.0575, 0.83, 0.07, 0.635, 'c'],
        [0, 0.035, 0.29, 0.91, 0.07, 0.07, 'c'],
        [0, 0.035, 0.327, 0.87, 0.042, 0.006, '#263238'],
        [-0.055, 0.91, -0.0575, 0.04, 1.68, 0.635, D_],
        [0, 0.91, -0.331, 0.83, 1.68, 0.008, D_],
        [0, 0.075, -0.045, 0.82, 0.008, 0.57, D_],
        ...[-1, 1].map(s => [s * 0.412, 0.91, -0.045, 0.006, 1.68, 0.57, D_]),
        ...[0.41, 0.74, 1.07, 1.4].flatMap(y => [
          [-0.243, y, -0.055, 0.33, 0.01, 0.52, VID],
          [0.188, y, -0.055, 0.44, 0.01, 0.52, VID],
          [-0.243, y, 0.209, 0.33, 0.02, 0.012, D2],
          [0.188, y, 0.209, 0.44, 0.02, 0.012, D2],
        ]),
        [-0.243, 1.744, -0.07, 0.16, 0.012, 0.12, '#fff6dc', 1],
        [0.188, 1.744, -0.07, 0.2, 0.012, 0.12, '#fff6dc', 1],
      ],
      puertas: [
        [
          -0.455,
          0.07,
          0.35,
          1,
          hojaHeladera(1, 0.4, 1.7, 0.07, [
            [0.355, 0.935, 0.02, 0.022, 0.93, 0.02, '#cfd8dc'],
            [0.199, 0.962, 0.003, 0.2, 0.3, 0.006, '#263238'],
          ]),
        ],
        [0.455, 0.07, 0.35, -1, hojaHeladera(-1, 0.506, 1.7, 0.07, [[-0.465, 0.935, 0.02, 0.022, 0.93, 0.02, '#cfd8dc']])],
      ],
      estantes: [
        [-0.03, 0.4, 1.075, 0.3, -0.3, 0.2, 2],
        [-0.03, 0.4, 0.745, 0.3, -0.3, 0.2, 2],
        [-0.03, 0.4, 1.405, 0.3, -0.3, 0.2, 2],
        [-0.03, 0.4, 0.415, 0.3, -0.3, 0.2, 2],
        [-0.03, 0.4, 0.08, 0.3, -0.3, 0.2, 2],
        [-0.4, -0.085, 1.075, 0.3, -0.3, 0.2, 1],
        [-0.4, -0.085, 0.745, 0.3, -0.3, 0.2, 1],
        [-0.4, -0.085, 1.405, 0.3, -0.3, 0.2, 1],
        [-0.4, -0.085, 0.415, 0.3, -0.3, 0.2, 1],
        [-0.4, -0.085, 0.08, 0.3, -0.3, 0.2, 1],
      ],
    },
  };
for (const [id, g] of Object.entries(GABINETES)) {
  g.hueco = { id: id + '@hueco', partes: g.partes, caja: g.caja };
  g.hojas = g.puertas.map(([, , , , partes], i) => ({ id: id + '@hoja' + i, partes, caja: [-0.8, 0.8, 0, 1.8, -0.8, 0.8] }));
  g.lista = true;
}
// ---------- los de puertitas y cajones ----------
// El frente es el mismo dibujo del catálogo, despegado: así no cambia nada al abrir. Lo macizo se cambia por tablas.
// cuerpo: la caja maciza. z: dónde arranca el frente. f: ['p', x0, x1, y0, y1, lado de la bisagra] o ['c', x0, x1, y0, y1]
// ('q': una puerta que mira para el costado). e: a qué altura van los estantes. m: con vetas. c: su color, si no se pinta. ex: entre qué y qué
const M_ = '#e9e6df',
  MD = '#c8ab82';
Object.assign(GABINETES, {
  mesada: { zocalo: '#2b2b2b', cuerpo: [-0.6, 0.6, 0, 0.828, -0.3, 0.265], z: 0.268, c: '#f5f5f5', f: [['p', -0.598, -0.002, 0.1, 0.824, 1], ['p', 0.002, 0.598, 0.1, 0.824, -1]], e: [0.1, 0.47] },
  pileta: { zocalo: '#2b2b2b', cuerpo: [-0.45, 0.45, 0, 0.855, -0.3, 0.265], z: 0.268, f: [['p', -0.448, -0.002, 0.1, 0.851, 1], ['p', 0.002, 0.448, 0.1, 0.851, -1]], e: [0.1, 0.47] },
  lavatorio: { zocalo: '#2b2b2b', cuerpo: [-0.3, 0.3, 0, 0.808, -0.225, 0.19], z: 0.193, f: [['p', -0.298, 0.298, 0.1, 0.803, 1]], e: [0.1, 0.45] },
  alacena: { cuerpo: [-0.4, 0.4, 1.45, 2.15, -0.165, 0.14], z: 0.141, f: [['p', -0.398, -0.002, 1.452, 2.148, 1], ['p', 0.002, 0.398, 1.452, 2.148, -1]], e: [1.468, 1.7, 1.93] },
  ropero: { cuerpo: [-0.7, 0.7, 0, 2.1, -0.3, 0.3], z: 0.3, m: 1, f: [['p', -0.679, -0.007, 0.084, 2.016, 1], ['p', 0.007, 0.679, 0.084, 2.016, -1]], e: [0.084, 0.5, 0.9, 1.3, 1.7] },
  comoda: { cuerpo: [-0.6, 0.6, 0, 0.9, -0.25, 0.25], z: 0.247, m: 1, f: [['c', -0.54, 0.54, 0.59, 0.814], ['c', -0.54, 0.54, 0.319, 0.544], ['c', -0.54, 0.54, 0.05, 0.274]] },
  cajonera: { cuerpo: [-0.39, 0.39, 0.06, 1.07, -0.225, 0.185], z: 0.1865, m: 1, f: [['c', -0.368, 0.368, 0.815, 1.058], ['c', -0.368, 0.368, 0.567, 0.81], ['c', -0.368, 0.368, 0.32, 0.563], ['c', -0.368, 0.368, 0.072, 0.315]] },
  mesaluz: { cuerpo: [-0.25, 0.25, 0, 0.6, -0.2, 0.2], z: 0.18, m: 1, f: [['c', -0.213, 0.213, 0.285, 0.495], ['c', -0.213, 0.213, 0.045, 0.255]] },
  aparador: {
    cuerpo: [-0.8, 0.8, 0.192, 0.8, -0.225, 0.175],
    z: 0.1765,
    m: 1,
    f: [['p', -0.767, -0.259, 0.214, 0.778, 1], ['p', 0.259, 0.767, 0.214, 0.778, -1], ['c', -0.254, 0.254, 0.498, 0.778], ['c', -0.254, 0.254, 0.214, 0.493]],
    div: [-0.2565, 0.2565],
    e: [0.214, 0.5],
    ex: [[-0.767, -0.27], [0.27, 0.767]],
  },
  isla: {
    zocalo: '#2b2b2b',
    cuerpo: [-0.86, 0.86, 0, 0.88, -0.15, 0.415],
    z: 0.4155,
    f: [
      ['p', -0.858, -0.289, 0.102, 0.678, 1],
      ['p', -0.285, 0.285, 0.102, 0.678, 1],
      ['p', 0.289, 0.858, 0.102, 0.678, -1],
      ['c', -0.858, -0.289, 0.682, 0.878],
      ['c', -0.285, 0.285, 0.682, 0.878],
      ['c', 0.289, 0.858, 0.682, 0.878],
    ],
    div: [-0.287, 0.287],
    e: [0.102, 0.4],
    ex: [[-0.84, -0.3], [-0.275, 0.275], [0.3, 0.84]],
    techo: 0.678,
  },
  vanitory: {
    zocalo: '#2b2b2b',
    cuerpo: [-0.7, 0.7, 0, 0.787, -0.25, 0.215],
    z: 0.2155,
    m: 1,
    f: [['p', -0.698, -0.002, 0.081, 0.491, 1], ['p', 0.002, 0.698, 0.081, 0.491, -1], ['c', -0.698, -0.002, 0.495, 0.785], ['c', 0.002, 0.698, 0.495, 0.785]],
    e: [0.081],
    techo: 0.491,
    mas: [[0, 0.802, 0, 1.4, 0.03, 0.5, '#f5f5f5']],
  },
  mesadaesquina: {
    cuerpo: [-0.5, 0.5, 0, 0.86, -0.5, 0.5],
    z: 0.066,
    c: '#f5f5f5',
    f: [['p', 0.102, 0.498, 0.102, 0.858, -1], ['q', 0.102, 0.498, 0.102, 0.858, 1]],
    tablas: c => [
      [0, 0.43, -0.49, 1, 0.86, 0.02, c],
      [-0.49, 0.43, 0.01, 0.02, 0.86, 0.98, c],
      [0.49, 0.43, -0.2175, 0.02, 0.86, 0.525, c],
      [-0.2175, 0.43, 0.49, 0.525, 0.86, 0.02, c],
      ...[0.092, 0.462].flatMap(y => [
        [0, y, -0.2225, 0.96, 0.016, 0.515, M_],
        [-0.2225, y, 0.2575, 0.515, 0.016, 0.445, M_],
      ]),
      [0.3, 0.05, 0.055, 0.4, 0.1, 0.02, '#2b2b2b'],
      [0.055, 0.05, 0.3, 0.02, 0.1, 0.4, '#2b2b2b'],
      // el rinconcito donde se juntan las dos puertas
      [0.07, 0.43, 0.07, 0.06, 0.86, 0.06, c],
      [0, 0.88, -0.2, 1, 0.04, 0.6, 'c'],
      [-0.2, 0.88, 0.3, 0.6, 0.04, 0.4, 'c'],
    ],
    e: [0.1, 0.47],
    lugares: [
      [-0.1, 0.45, -0.45, 0.02, 2],
      [-0.45, -0.1, 0.02, 0.45, 1],
    ],
  },
  // las de vidrio, de arriba: adentro ya tiene su vajilla
  vitrina: { cuerpo: null, z: 0.1695, f: [['p', -0.417, -0.002, 0.795, 1.845, 1], ['p', 0.002, 0.417, 0.795, 1.845, -1]], e: [] },
});
// las piezas sueltas de un mueble del catálogo: por cada punto, la caja de su pieza
const PIEZAS = new Map();
function piezasDe(def) {
  if (PIEZAS.has(def.id)) return PIEZAS.get(def.id);
  const D = new DataView(GEO),
    q = def.desde,
    nv = def.v,
    padre = new Map(),
    raiz = k => {
      while (padre.has(k)) k = padre.get(k);
      return k;
    },
    p = Array.from({ length: nv }, (_, i) => [0, 1, 2].map(a => D.getInt16(q + a * nv * 2 + i * 2, true) / 1000)),
    k = p.map((v, i) => v.join() + '/' + D.getUint8(q + nv * 9 + i));
  let a = 0,
    t = [];
  for (let i = 0; i < def.i; i++) {
    a = (a + D.getInt16(q + nv * 10 + i * 2, true)) & 65535;
    t.push(a);
    if (t.length < 3) continue;
    const r = raiz(k[t[0]]);
    for (const j of [1, 2]) {
      const s = raiz(k[t[j]]);
      if (s !== r) padre.set(s, r);
    }
    t = [];
  }
  const cajas = new Map(),
    de = k.map(raiz);
  p.forEach((v, i) => {
    const c = cajas.get(de[i]) || cajas.set(de[i], [9, -9, 9, -9, 9, -9]).get(de[i]);
    v.forEach((n, j) => ((c[j * 2] = Math.min(c[j * 2], n)), (c[j * 2 + 1] = Math.max(c[j * 2 + 1], n))));
  });
  const l = de.map(d => cajas.get(d));
  PIEZAS.set(def.id, l);
  return l;
}
// arma el hueco y los frentes, la primera vez que se abre uno
function prepararGabinete(id) {
  const g = GABINETES[id];
  if (!g || g.lista) return g;
  if (!GEO) return null;
  const def = MUEBLES.get(id),
    B = g.cuerpo,
    c = g.c || 'c',
    e_ = 0.004,
    // de qué frente es una pieza: -1 de ninguno, -2 es lo macizo
    dueño = b => {
      for (const [i, [t, x0, x1, y0, y1]] of g.f.entries()) {
        const [u0, u1, w0] = t === 'q' ? [b[4], b[5], b[0]] : [b[0], b[1], b[4]];
        if (w0 >= g.z - e_ && u0 >= x0 - e_ && u1 <= x1 + e_ && b[2] >= y0 - e_ && b[3] <= y1 + e_) return i;
      }
      // lo macizo, y la chapita negra que tiene pegada atrás del frente
      if (B && b[0] >= B[0] - e_ && b[1] <= B[1] + e_ && b[2] >= B[2] - e_ && b[3] <= B[3] + 0.045 && b[4] >= B[4] - e_ && b[5] <= B[5] + 0.04 && b[3] - b[2] > (B[3] - B[2]) * 0.7) return -2;
      return -1;
    },
    de = piezasDe(def).map(dueño),
    partes = [],
    T = 0.02;
  if (g.tablas) partes.push(...g.tablas(c));
  else if (B) {
    const [x0, x1, y0, y1, z0, z1] = B,
      w = x1 - x0,
      h = y1 - y0,
      d = z1 - z0,
      zm = (z0 + z1) / 2,
      ym = (y0 + y1) / 2,
      X0 = Math.min(...g.f.map(q => q[1])),
      X1 = Math.max(...g.f.map(q => q[2])),
      Y0 = Math.min(...g.f.map(q => q[3])),
      Y1 = Math.max(...g.f.map(q => q[4])),
      ad = g.m ? 'c' : M_;
    partes.push(
      [x0 + T / 2, ym, zm, T, h, d, c],
      [x1 - T / 2, ym, zm, T, h, d, c],
      [0, ym, z0 + T / 2, w - T * 2, h, T, ad],
      [0, y1 - T / 2, zm, w - T * 2, T, d, c],
      [0, Math.max(y0 + 0.01, Y0 - 0.008), zm - 0.002, w - T * 2, 0.016, d - 0.004, ad],
    );
    // por adentro, los costados claros
    if (!g.m) for (const s of [x0 + T + 0.002, x1 - T - 0.002]) partes.push([s, ym, zm - 0.003, 0.004, h - 0.05, d - 0.006, ad]);
    // lo que se ve del frente alrededor de las puertas
    if (Y0 - y0 > 0.01) partes.push([0, (y0 + Y0) / 2, z1 - 0.01, w - 0.002, Y0 - y0, 0.02, g.zocalo || c]);
    if (y1 - Y1 > 0.01) partes.push([0, (y1 + Y1) / 2, z1 - 0.01, w - 0.002, y1 - Y1, 0.02, c]);
    if (X0 - x0 > T) partes.push([(x0 + X0) / 2, ym, z1 - 0.01, X0 - x0, h - 0.002, 0.02, c], [(x1 + X1) / 2, ym, z1 - 0.01, x1 - X1, h - 0.002, 0.02, c]);
    // entre un cajón y el otro
    for (const q of g.f) {
      if (q[0] !== 'c') continue;
      const abajo = g.f.filter(o => o[1] < q[2] && o[2] > q[1] && o[4] <= q[3]).map(o => o[4]);
      if (!abajo.length) continue;
      const y = Math.max(...abajo),
        x = (q[1] + q[2]) / 2;
      partes.push([x, (y + q[3]) / 2, z1 - 0.012, q[2] - q[1], Math.max(0.012, q[3] - y), 0.022, c], [x, (y + q[3]) / 2, zm - 0.012, q[2] - q[1], 0.01, d - 0.05, ad]);
    }
    for (const x of g.div || []) partes.push([x, ym, zm, 0.012, h - T * 2, d - 0.006, ad]);
    for (const y of (g.e || []).slice(1)) for (const [a, b] of g.ex || [[x0 + T, x1 - T]]) partes.push([(a + b) / 2, y - 0.008, zm - 0.015, b - a, 0.016, d - 0.05, ad]);
    partes.push(...(g.mas || []));
  }
  g.hueco = { ...def, molde: undefined, id: id + '@hueco', deja: de.map(i => i === -1), partes, madera: !!g.m };
  g.hojas = g.f.map(([t, x0, x1, y0, y1, lado], i) => {
    const eje = t === 'c' ? [0, 0, 0] : t === 'q' ? [g.z, 0, x1] : [lado > 0 ? x0 : x1, 0, g.z],
      p = [];
    if (t === 'c') {
      // el cajón, por dentro
      const a = x0 + 0.02,
        b = x1 - 0.02,
        x = (a + b) / 2,
        h = Math.min(0.17, y1 - y0 - 0.05),
        y = y0 + 0.02,
        z0 = B[4] + 0.03,
        z = (z0 + g.z) / 2,
        d = g.z - z0,
        m = g.m ? MD : M_;
      p.push([x, y, z, b - a, 0.01, d, m], [x, y + h / 2, z0 + 0.005, b - a, h, 0.01, m], [a + 0.005, y + h / 2, z, 0.01, h, d, m], [b - 0.005, y + h / 2, z, 0.01, h, d, m]);
    }
    return { ...def, molde: undefined, id: id + '@hoja' + i, deja: de.map(d => d === i), mueve: eje, partes: p, eje };
  });
  // los lugares: detrás de las puertas y en cada cajón. [x0, x1, y, alto, z del fondo, z de adelante, cuántos a lo ancho]
  const E = g.e || [],
    tope = g.techo || (B ? B[3] - T : 0),
    ex = g.lugares || (B ? (g.ex || [[B[0] + 0.03, B[1] - 0.03]]).map(([a, b]) => [a, b, B[4] + 0.03, B[5] - 0.03, Math.max(1, Math.round((b - a) / 0.3))]) : []);
  g.estantes = [];
  // primero el estante que queda más a mano
  for (const i of E.map((_, i) => i).sort((a, b) => Math.abs(E[a] - 1) - Math.abs(E[b] - 1)))
    for (const [a, b, z0, z1, por] of ex) g.estantes.push([a, b, E[i] + 0.002, (E[i + 1] ?? tope) - E[i] - 0.02, z0, z1, por]);
  g.cajones = g.f.map(([t, x0, x1, y0, y1]) =>
    t === 'c' ? [[x0 + 0.035, x1 - 0.035, y0 + 0.028, y1 - y0 - 0.04, B[4] + 0.045, g.z - 0.015, Math.max(1, Math.round((x1 - x0) / 0.27))]] : null,
  );
  g.sale = B ? (B[5] - B[4]) * 0.68 : 0;
  g.lista = true;
  return g;
}
// el rayo de la mirada, visto desde un mueble
function miradaEn(m) {
  const v = MOTOR.ojo;
  if (!v) return null;
  m = enMundoM(m);
  const s = Math.sin(m.a),
    c = Math.cos(m.a),
    X = v.eye[0] + JUG[0].WR.x - m.x,
    Z = v.eye[2] + JUG[0].WR.z - m.z;
  return { o: [X * c - Z * s, v.eye[1] - m.y, X * s + Z * c], d: [v.F[0] * c - v.F[2] * s, v.F[1], v.F[0] * s + v.F[2] * c] };
}
// a cuál de los frentes se le está apuntando: el número de un cajón, o -1 si son puertas, que se abren todas juntas
function frenteDe(clave) {
  const m = MUE.get(clave),
    g = m && m.def && GABINETES[m.def.id],
    r = g && g.f && miradaEn(m);
  if (!r) return -1;
  const { o, d } = r,
    t = d[2] < -0.05 ? (g.z - o[2]) / d[2] : 0,
    x = o[0] + d[0] * t,
    y = o[1] + d[1] * t;
  let mejor = 0,
    n = 1e9;
  g.f.forEach(([, x0, x1, y0, y1], i) => {
    const e = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
    if (e < n - 0.001) [mejor, n] = [i, e];
  });
  return g.f[mejor][0] === 'c' ? mejor : -1;
}
const girado = (m, x, z) => {
  const s = Math.sin(m.a),
    c = Math.cos(m.a);
  return [m.x + x * c + z * s, m.z - x * s + z * c];
};
// las copias que van en lugar del mueble cerrado
function gabineteAbierto(m, q, { k, que }) {
  const g = prepararGabinete(m.def.id),
    f = firmaDe(m.v[6]);
  if (!g) return [null];
  const l = [{ ...q, clave: g.hueco.id + f, def: g.hueco }];
  g.hojas.forEach((def, i) => {
    let x, y, z, a;
    if (g.f) {
      const [t, , , , , lado] = g.f[i],
        cajon = t === 'c',
        kk = cajon ? (que === i ? k : 0) : que < 0 ? k : 0;
      [x, y, z] = def.eje;
      if (cajon) z += g.sale * kk;
      a = m.a - (cajon ? 0 : lado * 1.85 * kk);
    } else {
      const [px, py, pz, lado] = g.puertas[i];
      [x, y, z, a] = [px, py, pz, m.a - lado * 1.95 * k];
    }
    const [X, Z] = girado(m, x, z);
    l.push({ ...q, clave: def.id + f, def, x: X, y: m.y + y, z: Z, a });
  });
  return l;
}
const ABIERTOS = new Map(); // clave -> { k: cuánto está abierto, que: qué cajón, o -1 las puertas }
function moverPuertas(clave, k, que = -1) {
  const m = MUE.get(clave),
    antes = ABIERTOS.get(clave);
  if (!m || !m.def || !GABINETES[m.def.id] || (antes ? antes.k === k && antes.que === que : !k)) return;
  k > 0 ? ABIERTOS.set(clave, { k, que }) : ABIERTOS.delete(clave);
  trozoEn(m.n, m.x, m.z).sucioM = true;
}
// los lugares que se ven con eso abierto, y cuánto sale el cajón
function estantesDe(id, que = -1) {
  const g = prepararGabinete(id);
  if (!g) return null;
  return que < 0 || !g.cajones ? { l: g.estantes, sale: 0 } : { l: g.cajones[que] || [], sale: g.sale };
}
// ---------- en qué se puede apoyar algo: arriba de cualquier mueble ----------
// lo primero que toca la mirada: { t, x, y, z, clave, mueble, giro, nivel, caja, asiento, plano: si es una parte de arriba }, o null
const CAJAS_M = new Map();
function cajasDe(def) {
  if (def.horneado && !GEO) return [def.caja];
  let l = CAJAS_M.get(def.id);
  if (l) return l;
  if (def.horneado) l = [...new Set(piezasDe(def))];
  else {
    l = (def.partes || []).map(([x, y, z, w, h, d]) => [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]);
    if (!l.length) l = [def.caja];
  }
  CAJAS_M.set(def.id, l);
  return l;
}
function apoyoEn(max = 3) {
  const j = JUG[0],
    x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z,
    y = j.P.y + j.P.g,
    n = Math.round(y / H);
  let mejor = null;
  const cerca = (a, b) => [...mueblesEn(n, a - 4, b - 4, a + 4, b + 4)];
  for (const m of n >= MINN && n < NIVELES && NIV[n] ? [...cerca(x, z), ...cercaG(x, z, 4).flatMap(G => cerca(...aLaCasaG(G, x, z)).map(enMundoM))] : []) {
    if (!m.def || !m.def.caja || Math.hypot(m.x - x, m.z - z) > 4) continue;
    const { o, d } = miradaEn(m) || {};
    if (!o) return null;
    for (const b of cajasDe(m.def)) {
      let a = 0,
        f = max,
        cara = -1;
      for (const i of [0, 1, 2]) {
        if (Math.abs(d[i]) < 1e-6) {
          if (o[i] < b[i * 2] || o[i] > b[i * 2 + 1]) f = -1;
          continue;
        }
        const u = (b[i * 2] - o[i]) / d[i],
          v = (b[i * 2 + 1] - o[i]) / d[i];
        if (Math.min(u, v) > a) [a, cara] = [Math.min(u, v), i];
        f = Math.min(f, Math.max(u, v));
      }
      if (a > f || cara < 0 || (mejor && a >= mejor.t)) continue;
      const [X, Z] = girado(m, o[0] + d[0] * a, o[2] + d[2] * a);
      mejor = { t: a, x: X, z: Z, y: m.y + b[3], plano: cara === 1 && d[1] < 0, clave: m.k, mueble: m.def.id, nombre: m.def.nombre, giro: m.a, nivel: m.n, caja: m.def.caja, sup: m.def.sup, en: m.def.en, asiento: m.def.asiento, X: m.x, Z: m.z };
    }
  }
  return mejor;
}
