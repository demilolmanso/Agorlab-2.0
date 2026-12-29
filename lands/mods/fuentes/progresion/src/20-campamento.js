
// ==================== 2. el campamento ====================
/*MODELOS*/
// x, y, z y el lugar en el dibujo de cada punto. cambio: para achicarlos o correrlos
const triangulos = (n, cambio = (x, y, z) => [x, y, z]) => {
  const I = new Int16Array(Uint8Array.from(atob(MODELOS[n].t), c => c.charCodeAt(0)).buffer),
    puntos = [],
    uv = [];
  for (let i = 0; i < I.length; i += 5) {
    puntos.push(...cambio(I[i] / 10000, I[i + 1] / 10000, I[i + 2] / 10000));
    uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
  }
  return { puntos, uv };
};
const sumar = l => ({ puntos: l.flatMap(q => q.puntos), uv: l.flatMap(q => q.uv) }),
  malla = (id, f) => T.hacer('prog-' + id, f),
  mallaDe = (id, im, f) => malla(id, () => MOTOR.modelo({ ...f(), imagen: MODELOS.im[im] })),
  simple = (n, im) => mallaDe(n, im, () => triangulos(n));
const TRONCOS = 12, // los que entran en la leñera
  // un leño para llevar, y una rama para los atados: el mismo tronco, más chico
  leno = (largo, ancho, dx = 0, dy = 0, dz = 0, g = 0) =>
    triangulos('tronco2', (x, y, z) => {
      const X = x * largo,
        Y = (y - 0.11) * ancho,
        Z = z * ancho;
      return [X * Math.cos(g) + Z * Math.sin(g) + dx, Y + dy, Z * Math.cos(g) - X * Math.sin(g) + dz];
    }),
  mallaLeno = () => mallaDe('leno', 'madera', () => leno(0.5, 0.42, 0, 0.045)),
  mallaAtado = () =>
    mallaDe('atado', 'madera', () =>
      sumar([
        leno(0.6, 0.24, 0, 0.026, -0.05, 0.05),
        leno(0.52, 0.28, 0.03, 0.03, 0.012, -0.06),
        leno(0.62, 0.22, -0.02, 0.024, 0.066, 0.02),
        leno(0.56, 0.25, 0.02, 0.072, -0.02, 0.1),
        leno(0.5, 0.22, -0.03, 0.07, 0.036, -0.09),
        leno(0.44, 0.2, 0.01, 0.105, 0.008, 0.04),
      ]),
    ),
  HIERRO = '#5b5550',
  OXIDO = '#8a5a3e',
  // la parrillita: una reja vieja, con los fierros desparejos y apenas torcida, apoyada en las piedras
  mallaReja = () =>
    malla('reja', () => {
      const l = [];
      for (let i = 0; i < 13; i++) {
        const u = (i / 12) * 2 - 1,
          r = Math.sin(i * 12.9) * 0.5;
        l.push(cajaB([u * 0.42 + r * 0.008, -0.012 * (1 - u * u) + r * 0.003, r * 0.012], [0.017, 0.014, 0.5 + r * 0.05], 0.004, i % 3 ? HIERRO : OXIDO));
      }
      for (const s of [-1, 1]) l.push(cajaB([0, -0.008, s * 0.2], [1.06, 0.018, 0.02], 0.004, s > 0 ? OXIDO : HIERRO));
      return conColores(pegar(...l));
    }),
  // las brasas prendidas, que brillan solas
  mallaBrasas = () =>
    malla('brasas', () => {
      const l = [];
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i / 26) * 0.24,
          t = 0.02 + (Math.sin(i * 7.7) + 1) * 0.011;
        l.push([Math.cos(a) * r, 0.035, Math.sin(a) * r, t * 1.5, t, t, i % 3]);
      }
      return MOTOR.malla(l, [
        [255, 96, 24, 1],
        [255, 150, 50, 1],
        [190, 46, 16, 1],
      ]);
    }),
  mallaPila = n => mallaDe('pila' + n, 'madera', () => sumar([triangulos('postes'), ...Array.from({ length: n }, (_, i) => triangulos('tronco' + i))]));

// ---------- la leña ----------
// Un leño arde tres horas del juego (tres minutos). En el estado del fogón, el 1 es si está prendido y lo demás, cuánto le queda de a cuarto de hora
const LENO = 12,
  CABE = 48, // cuatro leños
  VALE = { leno: 1, atado: 3 },
  queda = m => m.estado >> 1,
  prendido = m => !!(m.estado & 1);
const manos = () => MANOS.get(casa) || [],
  manoLena = () => [1, 0].find(i => manos()[i] && VALE[manos()[i][0]]);
function gastarMano(i) {
  const h = manos().slice();
  if (h[i] && h[i][0] === 'troncos') pedir('quemaT', h[i][1]);
  h[i] = 0;
  T.cambiarManos(casa, h);
}
const poneLena = m => {
  const i = manoLena();
  if (i === undefined) return;
  const n = VALE[manos()[i][0]] * LENO;
  gastarMano(i);
  m.cambiar((Math.min(CABE, queda(m) + n) << 1) | (m.estado & 1));
  suena('madera', 0.9);
  suena('madera', 0.5, 0.09);
};
// la sartén va en el medio de la reja
T.SITIOS['progresion:fogon'] = { l: [[0, 0]], solo: ['sarten'] };
window.COCINA.fogon('progresion:fogon', {
  w: 0.27,
  d: 0.19,
  y: 0.245,
  max: 5,
  que(m, comida) {
    if (manoLena() !== undefined) return queda(m) > CABE - LENO ? ['No entra más leña', ''] : ['Poner leña', () => poneLena(m)];
    if (comida) return null;
    return queda(m) ? null : ['Le falta leña', ''];
  },
});
for (const [tipo, nombre, dibujo, radio] of [
  ['leno', 'Leño', mallaLeno, 0.2],
  ['atado', 'Atado de ramas', mallaAtado, 0.24],
])
  window.PESCA.llevar(tipo, {
    mueble: 'progresion:' + tipo,
    nombre,
    radio,
    enMano: () => {
      const c = MOTOR.cosa({ malla: dibujo(), sombra: false });
      return { mover: (x, y, z, giro) => Object.assign(c, { x, y: y - 0.03, z, giro: giro + 0.25 }), quitar: c.quitar };
    },
  });
const vacio = { puntos: [], colores: [] },
  SIN_DIBUJO = new Set(), // los que dibuja este mod, no Construir
  mueble = o => {
    if (!o.modelo) SIN_DIBUJO.add('progresion:' + o.id);
    return C.mueble({ categoria: 'campamento', escondido: true, en: 'p', modelo: vacio, ...o });
  },
  AGARRAR = [{ texto: () => (T.manoLibre() ? 'Agarrar' : ''), hacer: m => T.tomar(m) }];
mueble({ id: 'fogon', nombre: 'Fogón', pelado: 3.2, sup: 0.245, caja: [-0.62, 0.62, 0, 0.25, -0.56, 0.56], usos: [window.COCINA.uso] });
mueble({ id: 'leno', nombre: 'Leño', pasa: true, caja: [-0.28, 0.28, 0, 0.09, -0.06, 0.06], usos: AGARRAR });
mueble({ id: 'atado', nombre: 'Atado de ramas', pasa: true, caja: [-0.34, 0.34, 0, 0.14, -0.1, 0.1], usos: AGARRAR });
const claveNueva = () => 'm|g' + Math.random().toString(36).slice(2, 12);
function usarPila(m) {
  const i = manoLena();
  if (i !== undefined) {
    const n = VALE[manos()[i][0]];
    if (m.estado >= TRONCOS) return;
    gastarMano(i);
    m.cambiar(Math.min(TRONCOS, m.estado + n));
    return suena('madera', 0.9);
  }
  if (!m.estado || !T.manoLibre()) return;
  const [a = 0, d = 0] = manos(),
    q = ['leno', claveNueva()];
  m.cambiar(m.estado - 1);
  T.cambiarManos(casa, d ? [q, d] : [a, q]);
  suena('madera', 0.7);
}
mueble({
  id: 'lena',
  nombre: 'Leña',
  pelado: 1.5,
  caja: [-0.6, 0.6, 0, 0.6, -0.58, 0.58],
  usos: [
    {
      texto: m => (manoLena() !== undefined ? (m.estado < TRONCOS ? 'Dejar' : 'No entra más') : m.estado ? (T.manoLibre() ? 'Agarrar un leño' : '') : 'No queda'),
      hacer: usarPila,
    },
  ],
});
mueble({ id: 'carpa', nombre: 'Carpa', pelado: 2.7, caja: [-1.25, 1.25, 0, 1.6, -1.4, 1.5], usos: [{ texto: () => queDormir(), hacer: m => acostarse(m) }] });
// ya con casa, se duerme en cualquier cama
// cualquier cama sirve, también las que traiga un pack
const CAMAS = new Set(),
  verCamas = () => {
    for (const id of C.hay().muebles) {
      if (CAMAS.has(id) || !/^(cama|cucheta|litera|catre|colch[oó]n)/i.test(id.split(':').pop() + '') && !/^(cama|cucheta|litera|catre|colch[oó]n)/i.test(C.ficha('mueble', id)?.nombre || '')) continue;
      CAMAS.add(id);
      C.uso(id, { texto: () => queDormir(), hacer: m => acostarse(m) });
    }
  },
  esCama = m => m.mueble === 'progresion:carpa' || CAMAS.has(m.mueble);
verCamas();
MOTOR.cuando('listo', verCamas);
// donde pasa a buscar la camioneta: el baúl, o el contenedor que lo reemplaza
const esBaul = m => m.mueble === 'progresion:baul' || m.mueble === 'progresion:contenedor',
  // el del campamento, aunque haya más contenedores: ahí va la camioneta y al lado quedan las cajas
  baulDeCasa = l => l.find(m => m.clave === 'm|baul' && esBaul(m)) || l.find(esBaul),
  // Una base es un contenedor con una cama a menos de 80 metros. Lo que se compra llega a la base donde se durmió
  CERCA_BASE = 80,
  elBaul = l => {
    const b = baulDeCasa(l),
      // la base donde se durmió. En el barco, la que tenga al lado, y si está en medio del mar, la última de tierra
      cerca = c => {
        const a = m => Math.hypot(m.x - c.x, m.z - c.z);
        return c && (a(b) < CERCA_BASE ? b : l.filter(m => esBaul(m) && a(m) < CERCA_BASE).sort((p, q) => a(p) - a(q))[0]);
      };
    return b && (cerca(camaDe(DIA.cama)) || cerca(camaBase()) || b);
  },
  // todas las bases: [{ m: el contenedor que la nombra, l: todos los de ahí }]. La primera, la del campamento
  lasBases = l => {
    const camas = l.filter(esCama),
      casa_ = baulDeCasa(l),
      B = [];
    for (const m of l.filter(esBaul).sort((p, q) => (q === casa_) - (p === casa_))) {
      const b = B.find(b => b.l.some(o => Math.hypot(o.x - m.x, o.z - m.z) < CERCA_BASE * 1.5));
      b ? b.l.push(m) : B.push({ m, l: [m] });
    }
    return B.filter(b => b.l.some(m => camas.some(c => Math.hypot(c.x - m.x, c.z - m.z) < CERCA_BASE)));
  };
mueble({ id: 'baul', nombre: 'Baúl', pelado: 1.1, caja: [-0.51, 0.51, 0, 0.66, -0.31, 0.31] });
window.PESCA.guarda('progresion:baul', {
  nombre: 'Baúl',
  kg: 120,
  n: 40,
  suena: 'puerta',
  dura: [12, 12, 24, 12],
  hueco: { l: [0.075, 0.18, 0.28].map(y => [-0.44, 0.44, y, 0.13, -0.24, 0.24, 3]), sale: 0 },
});

// ---------- dibujarlo ----------
const PARTES = {
    'progresion:carpa': m => [
      [simple('carpa', 'carpa')],
      [simple('palos', 'palos')],
      // una bolsa por persona
      ...(gente() > 1 ? [-0.46, 0.46] : [0]).map(x => [simple('bolsa', 'bolsa'), x, 0.02, 0.1]),
    ],
    'progresion:fogon': m => [[simple('piedras', 'madera')], queda(m) || prendido(m) ? [simple('lenos', 'madera'), 0, 0, 0] : null, [mallaReja(), 0, 0.236, 0, 0.07, 0.02], prendido(m) ? [mallaBrasas()] : null],
    'progresion:lena': m => [[mallaPila(Math.min(TRONCOS, m.estado))]],
    'progresion:leno': () => [[mallaLeno()]],
    'progresion:atado': () => [[mallaAtado()]],
    'progresion:baul': m => [[mallaCont('baul')], [mallaCont('baultapa'), 0, 0.46, -0.3, 0, -1.45 * window.PESCA.abierto(m.clave)]],
  },
  VEO = new Map(); // mueble -> { cosas, foco, t }
let VA_ = '', // qué mueble se está por poner desde Construir
  DE_ACA = [], // los muebles de este mod
  miraT = 0;
const gente = () => JUG.length;
function dibujar(dt) {
  if ((miraT -= dt) <= 0) {
    miraT = 0.25;
    DE_ACA = C.muebles().filter(m => PARTES[m.mueble]);
  }
  const [x, z] = lugarDe(casa),
    hay = new Set();
  // lo que se está por poner desde Construir, si Construir no tiene cómo dibujarlo
  const nuevo = C.poniendo?.(),
    va = nuevo && PARTES[nuevo.mueble] && SIN_DIBUJO.has(nuevo.mueble) ? { estado: 0, nivel: 0, caja: [0, 0, 0, 0, 0, 0], ...nuevo, clave: '_va' } : null;
  VA_ = va?.mueble;
  if (VEO.has('_va') && VEO.get('_va').que !== VA_) borrarVisto('_va');
  for (const q of va ? [...DE_ACA, va] : DE_ACA) {
    // levantado en Construir, se lo ve por donde se lo lleva
    const s = C.levantado?.(q.clave),
      m = s ? { ...q, ...s } : q,
      lejos = Math.hypot(m.x - x, m.z - z);
    if (lejos > 150) continue;
    hay.add(m.clave);
    let v = VEO.get(m.clave);
    if (!v) VEO.set(m.clave, (v = { que: m.mueble, cosas: [], t: Math.random() * 9, k: prendido(m) ? 1 : 0 }));
    PARTES[m.mueble](m).forEach((p, i) => {
      let c = v.cosas[i];
      if (!p) return c && (c.visible = false);
      const [q, px = 0, py = 0, pz = 0, g = 0, cab = 0, esc = 1] = p;
      c ||= v.cosas[i] = MOTOR.cosa({ malla: q, sombra: !i && !/atado|trampapuesta/.test(m.mueble), proyecta: !/leno|atado|trampapuesta/.test(m.mueble) });
      c.malla = q;
      c.visible = true;
      [c.x, c.y, c.z] = alMundo(m, px, py, pz);
      c.giro = m.giro + g;
      c.cabeceo = cab;
      c.escala = esc;
    });
    if (m.mueble === 'progresion:fogon') arder(m, v, dt, lejos);
  }
  for (const k of [...VEO.keys()]) if (!hay.has(k)) borrarVisto(k);
}
function borrarVisto(k) {
  const v = VEO.get(k);
  if (!v) return;
  for (const c of v.cosas) c && c.quitar();
  v.foco?.quitar();
  VEO.delete(k);
}
// las llamas, la luz y el ruido del fuego
function arder(m, v, dt, lejos) {
  const on = prendido(m);
  v.t += dt;
  v.k = clamp(v.k + (on ? dt / 1.6 : -dt / 0.9), 0, 1);
  v.foco ||= MOTOR.foco({ color: [1, 0.5, 0.18], alcance: 12, fuerza: 0 });
  [v.foco.x, v.foco.y, v.foco.z] = alMundo(m, 0, 0.75, 0);
  v.foco.fuerza = v.k * (0.35 + 1.1 * NIGHT) * (2 + 0.22 * Math.sin(v.t * 7.3) + 0.12 * Math.sin(v.t * 17) + 0.08 * Math.sin(v.t * 29));
  if (v.k < 0.05 || lejos > 60) return;
  const cerca = lejos < 25 ? 1 : 0.4,
    r = () => Math.random() - 0.5;
  if (Math.random() < dt * 30 * v.k * cerca) window.COCINA.humear(...alMundo(m, r() * 0.34, 0.07 + Math.random() * 0.06, r() * 0.34), -1, 0.7, 0.13 + Math.random() * 0.08);
  if (Math.random() < dt * 1.6 * cerca) window.COCINA.humear(...alMundo(m, r() * 0.2, 0.5, r() * 0.2), 0.62, 0.1, 0.16);
  if (Math.random() < dt * 2.5 * cerca)
    MOTOR.chispas({
      x: m.x + r() * 0.3,
      y: 0.2 + m.y,
      z: m.z + r() * 0.3,
      cuantas: 2,
      color: [255, 176, 70],
      color2: [200, 40, 10],
      vel: 1.1,
      abre: 0.3,
      vida: 1,
      tam: 0.012,
      peso: -1.4,
    });
  // chasquidos de la madera, y el soplo parejo de abajo
  const vol = clamp(1 - lejos / 16, 0, 1) ** 2 * v.k;
  if (vol > 0.02) {
    if (Math.random() < dt * 5) T.ruido(0.02 + Math.random() * 0.03, 1300 + Math.random() * 2600, 0.1 * vol * (0.3 + Math.random() ** 3), 0.001);
    if ((v.s = (v.s || 0) - dt) <= 0) {
      v.s = 0.45;
      T.ruido(1, 240 + Math.random() * 90, 0.03 * vol, 0.4);
    }
  }
}
// quien creó la partida lleva la cuenta: cada cuarto de hora del juego se quema un poco
let quema = 0;
function gastarLena(dt) {
  if (visita()) return;
  quema += dt;
  if (quema < 15) return;
  quema -= 15;
  for (const m of DE_ACA)
    if (m.mueble === 'progresion:fogon' && prendido(m)) {
      const n = queda(m) - 1;
      m.cambiar(n > 0 ? (n << 1) | 1 : 0);
    }
}

// ---------- dónde arranca todo ----------
// del lado del mar, donde la playa llega más cerca de la ruta: la carpa se abre a la arena, y el baúl queda a un costado, con lugar para que baje la camioneta
const LEJOS_MAR = 100,
  X0 = 36.5, // donde termina el pasto
  Z0 = -645,
  BAUL = [X0 + 3.4, 0, Z0 + 8.6];
function mundoNuevo() {
  const m = [
    ['m|carpa', ['progresion:carpa', 0, X0, 0, Z0, 2, 0, 0, 0]],
    ['m|fogon', ['progresion:fogon', 0, X0 + 4.4, 0, Z0 + 0.7, 2, 0, 0, 0]],
    // sin leñera desde el 27/12/2026: la primera leña es la que trae el mar, y después, los árboles. En las partidas de antes sigue estando
    ['m|cana1', ['pesca:cana', 0, X0 + 2.5, 0, Z0 + 2.6, 3, 0, 0, 0]],
    // la misma que se vende en la Tienda (27/12/2026)
    ['m|hacha1', ['progresion:hacha', 0, X0 + 2.7, 0, Z0 + 4.1, 1, 0, 0, 0]],
    // para la luna (29/12/2026)
    ['m|pico1', ['progresion:pico', 0, X0 + 3.4, 0, Z0 + 4.5, 1, 0, 0, 0]],
    // para la huerta (28/12/2026)
    ['m|azada1', ['progresion:azada', 0, X0 + 1.5, 0, Z0 + 4.3, 1, 0, 0, 0]],
    ['m|regadera1', ['progresion:regadera', 0, X0 + 1.1, 0, Z0 + 3.2, 1, 0, 0, 0]],
    ['m|semillas1', ['progresion:semillapapa', 0, X0 + 0.4, 0, Z0 + 3.6, 1, 0, 0, 0]],
    ['m|balde', ['pesca:balde', 0, X0 + 3.6, 0, Z0 + 3.4, 1, 0, 0, 0]],
    ['m|baul', ['progresion:baul', 0, ...BAUL, 2, 0, 0, 0]],
    // la camioneta, por tierra (29/12/2026): para volar le falta el motor. El séptimo número es para dónde mira, en décimas de grado
    ['m|camioneta', ['progresion:nave', 0, X0 + 2.4, 0, Z0 - 7.6, 0, 0, 650, 0]],
  ];
  return {
    'construir-mundo': JSON.stringify(m),
    'playa-cfg': JSON.stringify({ lado: 1, lejos: LEJOS_MAR, olas: 1, agua: 0 }),
    'progresion-mundo': JSON.stringify({ dia: 1, hora: 7, cama: 'm|carpa', gente: 1, nuevo: 1 }),
  };
}
