
// ==================== los créditos: la tienda, las cajas y lo que cuesta construir ====================
// Todo esto es de la partida: lo lleva quien la creó y lo ven igual los demás. Un invitado le pide a él
const CUENTA = {
  cred: 0,
  gana: 0, // lo vendido hoy: se cobra a la mañana
  ventas: [], // [cuántos pescados, créditos], de hoy
  ayer: [0, 0],
  pide: [], // lo comprado, que llega mañana
  inv: {}, // muebles sin poner: id -> cuántos
  den: {}, // de esos, lo que trae cada uno: la carga de una batería, o las letras de un montón. id -> [el último en entrar es el primero en salir]
  cajas: {}, // cajas sin abrir: clave -> qué trae
  bat: {}, // baterías que alguien lleva en la mano: clave -> cuánto tienen, en diezmilésimos
  bb: {}, // las que lleva cada barco: clave del barco -> [[clave, cuánto, en qué lugar, pintura], ...]
  mb: {}, // lo que tiene puesto cada barco: [panel, panel, molino]
  av: {}, // las camionetas que ya tienen el motor antigravedad: clave -> 1 (54-nave)
  tro: {}, // cada montón de troncos o de cosas encontradas: clave -> una letra por cada una (52-talar y 53-hallazgos)
  hu: {}, // la huerta: 'x|z' -> [qué hay plantado o '', cuántos días creció, qué día se regó, 1 si ya dio y vuelve a dar] (56-huerta)
  huD: 0, // si ya se dieron la azada y la regadera
  piD: 0, // y el pico
  tr: {}, // cada trampa puesta: clave -> cuánto hace que no cae nada, en centésimas de hora
};
const creditos = n => Math.round(n).toLocaleString('es-AR') + (Math.round(n) === 1 ? ' crédito' : ' créditos');
function leerCuenta(q) {
  q = q || {};
  const n = v => (Number.isFinite(v) ? clamp(Math.round(v), 0, 1e9) : 0),
    par = v => (Array.isArray(v) ? [n(v[0]), n(v[1])] : [0, 0]),
    textos = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).slice(0, 400));
  Object.assign(CUENTA, {
    cred: n(q.cred),
    gana: n(q.gana),
    ventas: Array.isArray(q.ventas) ? q.ventas.slice(0, 4).map(par) : [],
    ayer: par(q.ayer),
    pide: Array.isArray(q.pide) ? q.pide.filter(t => typeof t === 'string').slice(0, 200) : [],
    inv: Object.fromEntries(Object.entries(textos(q.inv)).map(([k, v]) => [k, n(v)])),
    den: Object.fromEntries(Object.entries(textos(q.den)).map(([k, l]) => [k, (Array.isArray(l) ? l : []).filter(v => Number.isFinite(v) || (typeof v === 'string' && /^[pabrcsA-Z]{0,60}$/.test(v))).slice(-300)])),
    cajas: Object.fromEntries(Object.entries(textos(q.cajas)).filter(([, v]) => typeof v === 'string')),
    hu: Object.fromEntries(
      Object.entries(q.hu && typeof q.hu === 'object' ? q.hu : {})
        .filter(([k, v]) => /^-?\d{1,7}\|-?\d{1,7}$/.test(k) && Array.isArray(v) && ['', 'R', 'J'].includes(v[0]))
        .slice(0, 600)
        .map(([k, v]) => [k, [v[0], Math.min(40, n(v[1])), n(v[2]), v[3] ? 1 : 0]]),
    ),
    huD: q.huD ? 1 : 0,
    piD: q.piD ? 1 : 0,
    av: q.av && typeof q.av === 'object' ? Object.fromEntries(Object.keys(q.av).slice(0, 50).map(k => [k, 1])) : {},
    // los revólveres: qué hay en cada lugar del tambor, cuál está arriba, y las de repuesto (58-revolver)
    rev: Object.fromEntries(Object.entries(q.rev && typeof q.rev === 'object' ? q.rev : {}).filter(([k, v]) => /^m\|\w{1,30}$/.test(k) && /^[012]{6}\|[0-5]\|\d{1,2}\|\d{1,2}$/.test(v)).slice(-60)),
    tr: Object.fromEntries(Object.entries(textos(q.tr)).map(([k, v]) => [k, n(v)])),
    tro: Object.fromEntries(Object.entries(q.tro && typeof q.tro === 'object' ? q.tro : {}).filter(([, v]) => typeof v === 'string' && /^[pabrcsA-Z]{1,60}$/.test(v)).slice(-1500)),
    // baterías sueltas: cuánto tienen, en diezmilésimos. Y las que lleva cada barco: [[cuál, cuánto], ...]
    bat: Object.fromEntries(Object.entries(textos(q.bat)).map(([k, v]) => [k, Math.min(1e4, n(v))])),
    mb: Object.fromEntries(Object.entries(textos(q.mb)).map(([k, l]) => [k, [0, 1, 2].map(i => (Array.isArray(l) && typeof l[i] === 'string' ? l[i] : 0))])),
    bb: Object.fromEntries(
      Object.entries(textos(q.bb)).map(([k, l]) => [k, (Array.isArray(l) ? l : []).filter(b => Array.isArray(b) && typeof b[0] === 'string').slice(0, LUGAR_B).map(b => [b[0], Math.min(1e4, n(b[1])), n(b[2]) % LUGAR_B, b[3] || 0])]),
    ),
  });
  MOTOR.pintar('tienda');
}
const contarCuenta = () => {
  // en libre lo único que hay que recordar son las baterías y las mejoras de los barcos
  if (!progresion() && !visita() && ACTUAL) poner('progresion-libre', JSON.stringify({ bat: CUENTA.bat, bb: CUENTA.bb, mb: CUENTA.mb, rev: CUENTA.rev, duerme: LIBRE_D }));
  enviar(['progresion-cuenta', CUENTA]);
  MOTOR.pintar('tienda');
};
const ficha = id => C.ficha('mueble', id);
// ---------- cuánto sale cada cosa ----------
const PRECIOS = {
    'progresion:conservadora': 360,
    'progresion:trampa': 1500,
    'progresion:dron': 3000,
    'progresion:contenedor': 2200,
    'progresion:barco': 25000,
    // pedido por él el 29/12/2026: la camioneta se tiene desde el principio, y lo que se compra es el motor para volar
    'progresion:motorav': 50000,
    'progresion:nave': 50000,
    'progresion:panelbarco': 1500,
    'progresion:molinobarco': 2200,
    'pesca:cuchillo': 110,
    'pesca:tabla': 80,
    'cocina:sarten': 140,
    'cocina:plato': 25,
    'pesca:balde': 70,
    'pesca:carretilla': 800,
    'pesca:cana': 180,
    'pesca:freezer': 1600,
    'pesca:mesa': 420,
    'cocina:parrilla': 700,
    heladera: 1200,
    heladerados: 1900,
    cocina: 1100,
    cama1: 260,
    cama2: 420,
    cucheta: 460,
    compu: 1500,
    piano: 2400,
    auto: 6000,
    'electrical:solar': 520,
    'electrical:bateria': 460,
    'electrical:molino': 1100,
    'electrical:generador': 900,
    'electrical:transformador': 800,
    'electrical:poste': 160,
  },
  POR_TIPO = { living: 190, comedor: 130, cocina: 210, dormitorio: 170, 'baño': 160, luces: 45, deco: 75, 'jardín': 90, pesca: 100 },
  precio = id => {
    if (PRECIOS[id]) return PRECIOS[id];
    const f = ficha(id);
    if (!f || !f.caja) return 100;
    const [a, b, c, d, e, g] = f.caja,
      grande = Math.sqrt(Math.max(0.001, (b - a) * (d - c) * (g - e)));
    return Math.max(10, Math.round(((POR_TIPO[f.categoria] || 120) * (0.35 + Math.min(2.6, grande))) / 5) * 5);
  },
  // las luces se ponen y se pagan en el momento, como las paredes
  enElMomento = f => !!f && f.categoria === 'luces',
  // lo que se lleva en la mano sale de la caja a la mano; lo demás, a Construir
  DE_MANO = {
    'progresion:conservadora': 'conservadora',
    'progresion:trampa': 'trampa',
    'progresion:dron': 'dron',
    'electrical:bateria': 'bateria',
    'progresion:panelbarco': 'panelbarco',
    'progresion:molinobarco': 'molinobarco',
    'progresion:motorav': 'motorav',
    'pesca:cuchillo': 'cuchillo',
    'pesca:tabla': 'tabla',
    'cocina:sarten': 'sarten',
    'cocina:plato': 'plato',
    'pesca:balde': 'balde',
    'pesca:carretilla': 'carretilla',
    'pesca:cana': 'cana',
  };
// lo que vale cada pedazo de obra. La diferencia entre lo que había y lo que queda es lo que se paga, o lo que se devuelve
function valorObra(k, v) {
  if (!v) return 0;
  const t = k[0];
  if (t === 'p') return C.ficha('pared', v[0])?.baja ? 12 : 30;
  if (t === 'a') return 45 * (C.ficha('abertura', v[0])?.ancho || 1);
  if (t === 's') return 10 + (v[2] === 1 || v[2] === 2 ? 5 : 0);
  if (t === 'e') return 120;
  if (t === 'q') return 60;
  if (t === 'j') return 40;
  if (t === 't') {
    const [, , x0, z0, x1, z1] = k.split('|').map(Number);
    return 8 * (x1 - x0) * (z1 - z0);
  }
  if (t === 'm') return enElMomento(ficha(v[0])) ? precio(v[0]) : 0;
  return 0;
}
// Desde Construir se guarda cualquier cosa (28/12/2026, pedido de Demián), menos la camioneta y el barco, que se manejan
const guardadoComo = (id, k) => (id === 'progresion:caja' ? CUENTA.cajas[k] : id === 'progresion:trampapuesta' ? 'progresion:trampa' : id);
function cobrarObra(cambios) {
  if (!progresion()) return true;
  let n = 0;
  const inv = {},
    van = []; // [clave, qué es, 1 si se guarda o -1 si se pone]
  for (const [k, a, b] of cambios) {
    n += valorObra(k, b) - valorObra(k, a);
    if (k[0] !== 'm') continue;
    if (a && b && a[0] === 'progresion:barco') return 'El barco se mueve manejándolo';
    if (a && b && a[0] === 'progresion:nave') return 'La camioneta se mueve manejándola';
    if (a && !b) {
      if (a[0] === 'progresion:barco') return 'El barco no se guarda';
      if (a[0] === 'progresion:nave') return 'La camioneta no se guarda';
      if (a[0] === 'progresion:dron' && window.DRONES_VIAJAN?.(k)) return 'El dron está juntando: esperá a que vuelva';
      if (window.PESCA.cuantas(k) || window.COCINA.plato(k).length || window.COCINA.fuego(k).length) return 'Tiene cosas: vacialo primero, o movelo así como está';
    }
    for (const [q, s] of [
      [a, 1],
      [b, -1],
    ])
      if (q && !enElMomento(ficha(q[0]))) {
        // una caja sin abrir se guarda como lo que trae
        const id = s > 0 ? guardadoComo(q[0], k) : q[0];
        if (!id) continue;
        inv[id] = (inv[id] || 0) + s;
        if (!(a && b)) van.push([k, q[0], s]);
      }
  }
  for (const id in inv)
    if ((CUENTA.inv[id] || 0) + inv[id] < 0) {
      const f = ficha(id);
      return 'No te queda ' + (f ? f.nombre.toLowerCase() : 'eso') + ' para poner. Se compra en la Tienda del celular';
    }
  if (n > CUENTA.cred) return 'Sale ' + creditos(n) + ' y tenés ' + creditos(CUENTA.cred);
  pedir('obra', n, inv, van);
  return true;
}
C.caja = {
  guarda: () => progresion(),
  cobrar: cobrarObra,
  muestra(id) {
    const f = ficha(id);
    // en libre, todo lo de la Tienda que se pone. La camioneta y el barco se piden desde ella
    if (!progresion()) return !f?.escondido || (seVende(f) && !/^progresion:(nave|barco)$/.test(id));
    return enElMomento(f) || (CUENTA.inv[id] || 0) > 0;
  },
  rotulo(que, id) {
    if (!progresion()) return '';
    if (que === 'mueble') return enElMomento(ficha(id)) ? ' · ' + precio(id) : ' · tenés ' + (CUENTA.inv[id] || 0);
    if (que === 'pared') return ' · ' + (C.ficha('pared', id)?.baja ? 12 : 30);
    return ' · ' + 45 * (C.ficha('abertura', id)?.ancho || 1);
  },
  pista(h) {
    if (!progresion()) return '';
    const cuanto = { pared: '30 el metro', cuarto: 'pared 30 el metro, piso 10', piso: '10 cada metro', techo: '8 cada metro', escalera: '120', pileta: '60 cada metro' }[h];
    return 'Tenés ' + creditos(CUENTA.cred) + (cuanto ? ' · ' + cuanto : '') + ' · ';
  },
};

// ---------- lo que pide cada uno, y lo hace quien creó la partida ----------
const PEDIDOS = {
  compra(id) {
    const f = typeof id === 'string' && ficha(id);
    if (!f || !seVende(f) || window.NAVE.sobra(id) || precio(id) > CUENTA.cred || CUENTA.pide.length > 150) return;
    CUENTA.cred -= precio(id);
    CUENTA.pide.push(id);
  },
  // mientras no llegó, se devuelve lo que salió
  cancela(id) {
    const i = CUENTA.pide.lastIndexOf(id);
    if (i < 0) return;
    CUENTA.pide.splice(i, 1);
    CUENTA.cred += precio(id);
  },
  // las baterías: agarrar una, ponerla en un barco, sacarla, y lo que gasta navegando
  // la carga la dice quien lleva la cuenta: todavía la ve apoyada
  bat(k) {
    const m = C.muebles().find(m => m.clave === k && m.mueble === BATE);
    if (m && window.ELECTRICAL) CUENTA.bat[k] = Math.round(window.ELECTRICAL.carga(m) * 1e4);
  },
  alBarco(b, k, lugar, pinta) {
    const l = CUENTA.bb[b];
    if (!l || typeof k !== 'string' || l.some(q => q[0] === k)) return;
    // si justo otro puso una ahí, va al primero que esté libre
    if (!(lugar >= 0 && lugar < LUGAR_B && Number.isInteger(lugar)) || l.some(q => q[2] === lugar)) lugar = libreB(l);
    if (lugar < 0) return;
    l.push([k, CUENTA.bat[k] || 0, lugar, pinta || 0]);
    delete CUENTA.bat[k];
  },
  delBarco(b, k) {
    const l = CUENTA.bb[b],
      i = l ? l.findIndex(q => q[0] === k) : -1;
    if (i >= 0) CUENTA.bat[k] = l.splice(i, 1)[0][1];
  },
  gastaBarco(b, c) {
    if (!CUENTA.bb[b] || !(Number.isInteger(c) && c > 0)) return;
    // primero la que menos tiene: se van vaciando de a una
    for (const q of [...CUENTA.bb[b]].sort((p, r) => p[1] - r[1])) {
      const s = Math.min(q[1], c);
      q[1] -= s;
      if ((c -= s) <= 0) break;
    }
  },
  obra(n, inv, van) {
    if (!Number.isFinite(n) || !inv || typeof inv !== 'object') return;
    CUENTA.cred = Math.max(0, Math.round(CUENTA.cred - n));
    for (const id in inv)
      if (Number.isInteger(inv[id])) {
        CUENTA.inv[id] = Math.max(0, (CUENTA.inv[id] || 0) + inv[id]);
        if (!CUENTA.inv[id]) delete CUENTA.inv[id];
      }
    // lo que trae cada uno va con él
    for (const [k, id, s] of Array.isArray(van) ? van : []) {
      if (typeof k !== 'string' || typeof id !== 'string') continue;
      const l = (CUENTA.den[id] ||= []);
      if (s > 0) {
        if (id === BATE) {
          const m = C.muebles().find(m => m.clave === k);
          l.push(m && window.ELECTRICAL ? Math.round(window.ELECTRICAL.carga(m) * 1e4) : 0);
        } else if (CUENTA.tro[k]) {
          l.push(CUENTA.tro[k]);
          delete CUENTA.tro[k];
        }
        delete CUENTA.cajas[k];
      } else if (l.length) {
        const v = l.pop();
        if (id === BATE) CUENTA.bat[k] = v;
        else if (v) CUENTA.tro[k] = v;
      }
      if (!l.length) delete CUENTA.den[id];
    }
  },
  abre(k, aConstruir) {
    const id = CUENTA.cajas[k];
    if (!id) return;
    delete CUENTA.cajas[k];
    if (aConstruir) CUENTA.inv[id] = (CUENTA.inv[id] || 0) + 1;
  },
};
function pedir(que, ...datos) {
  AUSENTE.encargo = AUSENTE.lejos;
  try {
    PEDIDOS[que](...datos);
  } finally {
    AUSENTE.encargo = false;
  }
  if (visita()) enviar(['progresion-pide', que, ...datos]);
  else contarCuenta();
  MOTOR.pintar('tienda');
}
MOTOR.mensaje(
  'progresion-pide',
  m => {
    if (!NET.host || !progresion() || !Object.hasOwn(PEDIDOS, m[1])) return;
    PEDIDOS[m[1]](...m.slice(2));
    contarCuenta();
  },
  { soloCentro: true },
);
MOTOR.mensaje('progresion-cuenta', m => visita() && leerCuenta(m[1]), { permiso: () => false });

// ---------- las cajas ----------
/*GOC*/
const CARTON = '#b98d5f',
  CARTON2 = '#a87d51',
  dibujoCaja = () =>
    pegar(
      cajaB([0, 0.2, 0], [0.5, 0.4, 0.4], 0.008, CARTON),
      cajaB([0, 0.402, 0], [0.505, 0.006, 0.405], 0.002, CARTON2),
      // la cinta, y la etiqueta
      cajaB([0, 0.406, 0], [0.07, 0.005, 0.412], 0.001, '#d9c39a'),
      cajaB([0, 0.35, 0.201], [0.07, 0.12, 0.006], 0.001, '#d9c39a'),
      cajaB([0.14, 0.2, 0.201], [0.13, 0.09, 0.005], 0.001, '#f1ece0'),
      cajaB([0.14, 0.215, 0.204], [0.09, 0.012, 0.003], 0.001, '#2f6f7c'),
      cajaB([0.14, 0.19, 0.204], [0.09, 0.008, 0.003], 0.001, '#8c8778'),
    ),
  mallaCaja = () => malla('caja', () => conColores(dibujoCaja())),
  // el sello del Gremio Orbital de Comercio, impreso en los cuatro lados: [centro, hacia dónde es la derecha, medio lado]
  mallaSello = () =>
    malla('sello', () => {
      const puntos = [],
        uv = [];
      for (const [[x, y, z], [dx, dz], r] of [
        [[0.2515, 0.19, 0], [0, -1], 0.145],
        [[-0.2515, 0.19, 0], [0, 1], 0.145],
        [[0, 0.17, -0.2015], [-1, 0], 0.14],
        [[-0.085, 0.16, 0.2015], [1, 0], 0.125],
      ])
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          puntos.push(x + dx * a * r, y + b * r, z + dz * a * r);
          uv.push(0.5 + a * 0.495, 0.5 - b * 0.495);
        }
      return MOTOR.modelo({ puntos, uv, imagen: GOC_CAJA });
    }),
  AZUL = '#2c6f9e',
  AZUL2 = '#25608a',
  BLANCO = '#eceae2',
  mallaConserv = () =>
    malla('conserv', () =>
      conColores(
        pegar(
          // hueca: el fondo y las cuatro paredes, con el borde blanco
          cajaB([0, 0.02, 0], [0.56, 0.04, 0.36], 0.012, AZUL2),
          ...[-1, 1].map(s => cajaB([0, 0.165, s * 0.165], [0.56, 0.29, 0.034], 0.01, AZUL)),
          ...[-1, 1].map(s => cajaB([s * 0.264, 0.165, 0], [0.034, 0.29, 0.33], 0.01, AZUL)),
          ...[-1, 1].map(s => cajaB([0, 0.31, s * 0.165], [0.57, 0.022, 0.04], 0.006, BLANCO)),
          ...[-1, 1].map(s => cajaB([s * 0.264, 0.31, 0], [0.04, 0.022, 0.33], 0.006, BLANCO)),
          cajaB([0, 0.05, 0], [0.5, 0.012, 0.3], 0.003, '#dfe6e6'),
          // los costados con su manija
          ...[-1, 1].map(s => cajaB([s * 0.287, 0.22, 0], [0.018, 0.03, 0.13], 0.006, AZUL2)),
          cajaB([0, 0.17, 0.184], [0.2, 0.07, 0.006], 0.002, BLANCO),
        ),
      ),
    ),
  mallaTapaC = () =>
    malla('tapaC', () => conColores(pegar(cajaB([0, 0.026, 0.182], [0.578, 0.052, 0.376], 0.014, BLANCO), cajaB([0, 0.055, 0.182], [0.24, 0.016, 0.05], 0.006, '#cfccc2'), cajaB([0, 0.012, 0.372], [0.07, 0.04, 0.014], 0.004, AZUL2))));
const deMano = (dibujo, baja = 0.1) => k => {
    const l = dibujo().map(q => [MOTOR.cosa({ malla: q[0], sombra: false }), q[1] || 0, q[2] || 0]);
    return {
      mover: (x, y, z, giro) => {
        for (const [c, dy, dz] of l) Object.assign(c, { x: x + Math.sin(giro) * dz, y: y + dy - baja, z: z + Math.cos(giro) * dz, giro });
      },
      quitar: () => l.forEach(q => q[0].quitar()),
    };
  },
  agachado = () => !!casa.AC.cro;
window.PESCA.llevar('caja', { mueble: 'progresion:caja', nombre: 'Caja', radio: 0.3, enMano: deMano(() => [[mallaCaja()], [mallaSello()]], 0.4), detalle: k => ficha(CUENTA.cajas[k])?.nombre || '' });
window.PESCA.llevar('conservadora', {
  mueble: 'progresion:conservadora',
  nombre: 'Conservadora',
  radio: 0.32,
  enMano: deMano(() => [[mallaConserv()], [mallaTapaC(), 0.32, -0.184]], 0.36),
});
// lo que no va en la mano queda en Construir: se avisa, y por un rato se puede abrir desde el cartel con eso ya elegido
let UBICA = null; // { id, hasta }
function avisarUbicar(id) {
  const f = ficha(id);
  if (!f) return;
  UBICA = { id, hasta: performance.now() + 25000 };
  C.porUbicar = id;
  aviso(f.nombre + ': ahora está en el modo Construir. ' + (MOBILE ? 'Tocá el cartel' : 'Apretá la B') + ' para elegir dónde va', 8000);
}
C.blancos.push(r => {
  if (!UBICA) return null;
  if (performance.now() > UBICA.hasta || !(CUENTA.inv[UBICA.id] > 0)) return (UBICA = null);
  // lejos, para que gane cualquier otra cosa que se esté mirando
  return {
    t: Math.min(8, r.tapa - 0.01),
    margen: -9,
    texto: 'Ubicar',
    nombre: ficha(UBICA.id)?.nombre || '',
    hacer() {
      C.porUbicar = UBICA.id;
      UBICA = null;
      C.abrir();
    },
  };
});
const queTrae = m => ficha(CUENTA.cajas[m.clave])?.nombre;
mueble({
  id: 'caja',
  nombre: 'Caja',
  caja: [-0.25, 0.25, 0, 0.41, -0.2, 0.2],
  usos: [
    {
      texto: m => (agachado() ? (T.manoLibre() ? 'Agarrar' : '') : (DE_MANO[CUENTA.cajas[m.clave]] && !T.manoLibre() ? 'Necesitás una mano libre para abrir' : 'Abrir') + (queTrae(m) ? ': ' + queTrae(m) : '')),
      hacer(m) {
        if (agachado()) return T.tomar(m);
        const id = CUENTA.cajas[m.clave],
          tipo = DE_MANO[id];
        if (tipo && !T.manoLibre()) return suena('sordo', 0.5);
        C.cambiar([[m.clave, null]]);
        T.mirarMuebles();
        suena('caja', 0.9);
        if (!id) return;
        pedir('abre', m.clave, !tipo);
        if (!tipo) return avisarUbicar(id);
        const [a = 0, d = 0] = manos(),
          q = [tipo, claveNueva()];
        // la caña va en la derecha; lo demás, en la que esté libre
        T.cambiarManos(casa, tipo === 'cana' ? (d ? [d, q] : [a, q]) : d ? [q, d] : [a, q]);
      },
    },
  ],
});
mueble({
  id: 'conservadora',
  nombre: 'Conservadora',
  caja: [-0.29, 0.29, 0, 0.38, -0.19, 0.19],
  colores: ['#2c6f9e'],
  usos: [
    {
      texto: () => (agachado() ? (T.manoLibre() ? 'Agarrar' : '') : 'Abrir'),
      hacer: m => (agachado() ? T.tomar(m) : window.PESCA.abrir(m)),
    },
  ],
});
window.PESCA.guarda('progresion:conservadora', {
  nombre: 'Conservadora',
  kg: 25,
  n: 14,
  suena: 'puerta',
  dura: [36, 12, 48, 12],
  hueco: { l: [0.06, 0.15, 0.23].map(y => [-0.24, 0.24, y, 0.1, -0.145, 0.145, 2]), sale: 0 },
});
PARTES['progresion:caja'] = () => [[mallaCaja()], [mallaSello()]];
PARTES['progresion:conservadora'] = m => [[mallaConserv()], [mallaTapaC(), 0, 0.32, -0.184, 0, -1.7 * window.PESCA.abierto(m.clave)]];
// llegan a la mañana, una por cada cosa, al lado del baúl
function llegaron() {
  mejorarBaul();
  ponerEnFila();
  // el barco no viene en una caja. Si no hay agua honda cerca, se queda esperando
  const barcos = [...amarrarBarcos(), ...window.NAVES_LLEGAN()];
  llegaronCajas();
  CUENTA.pide.push(...barcos);
}
function llegaronCajas() {
  const b = elBaul(C.muebles()) || camaBase();
  if (!b || !CUENTA.pide.length) return;
  const ops = [],
    ocupado = C.muebles().filter(m => m.mueble === 'progresion:caja' && Math.hypot(m.x - b.x, m.z - b.z) < 8);
  let i = 0;
  for (const id of CUENTA.pide.splice(0)) {
    let x, z;
    do {
      // en filas de cuatro, del otro lado de donde baja la camioneta
      [x, , z] = alMundo(b, 1.15 + Math.floor(i / 4) * 0.68, 0, 0.1 + (i % 4) * 0.62);
      i++;
    } while (i < 80 && ocupado.some(m => Math.hypot(m.x - x, m.z - z) < 0.45));
    const k = claveNueva();
    CUENTA.cajas[k] = id;
    ops.push([k, ['progresion:caja', b.nivel, num(x), +Math.max(AGUA.piso(x, z), b.nivel ? b.y : -9).toFixed(3), num(z), (((Math.round(b.giro / (Math.PI / 4)) % 8) + 8) % 8), 0, 0, 0]]);
  }
  C.cambiar(ops);
}

// ---------- la Tienda, en el celular ----------
const NO_SE_VENDE = /^(lona|huerta|pesca:canapared|progresion:(?!hacha$|pico$|azada$|regadera$|semilla|conservadora|contenedor|barco$|nave$|dron$|trampa$|telepuerto$|revolver$|panelbarco$|molinobarco$|motorav$))/;
// las mejoras del barco cargan sus baterías: sin Electrical no harían nada
const seVende = f => !!f && f.id !== (progresion() ? 'progresion:nave' : 'progresion:motorav') && !(/^progresion:(panel|molino)barco$/.test(f.id) && !window.ELECTRICAL) && !NO_SE_VENDE.test(f.id) && !enElMomento(f);
const SECCIONES = [
  ['Para empezar', ['progresion:hacha', 'progresion:pico', 'progresion:azada', 'progresion:regadera', 'progresion:semillapapa', 'progresion:semillatomate', 'progresion:conservadora', 'progresion:trampa', 'progresion:revolver', 'electrical:solar', 'electrical:bateria', 'progresion:dron', 'progresion:contenedor', 'progresion:barco', 'progresion:nave', 'progresion:motorav', 'progresion:telepuerto', 'progresion:panelbarco', 'progresion:molinobarco', 'pesca:cuchillo', 'pesca:tabla', 'cocina:sarten', 'cocina:plato', 'pesca:balde', 'pesca:carretilla', 'pesca:cana', 'cama1']],
];
let TI = { sec: 0, ver: null, carro: false };
function secciones() {
  const o = new Map();
  for (const id of C.hay().muebles) {
    const f = ficha(id);
    if (!seVende(f)) continue;
    if (!o.has(f.categoria)) o.set(f.categoria, []);
    o.get(f.categoria).push(id);
  }
  return [
    [SECCIONES[0][0], SECCIONES[0][1].filter(id => seVende(ficha(id)))],
    ...[...o].map(([c, l]) => [c[0].toUpperCase() + c.slice(1), l.sort((a, b) => precio(a) - precio(b))]),
  ].filter(q => q[1].length);
}
MOTOR.estilo(`#tiCab{display:flex;flex-direction:column;gap:3px}#tiCab b{font-size:20px}#tiCab p{margin:0}#tiSec{display:flex;flex:0 0 auto;min-height:46px;gap:6px;overflow-x:auto;padding-bottom:4px;touch-action:pan-x}#tiSec[hidden],#tiV[hidden],#tiL[hidden]{display:none}#tiSec .b{flex:0 0 auto;white-space:nowrap}
#tiL{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}#tiL button{display:flex;flex-direction:column;gap:3px;align-items:stretch;text-align:left;border:0;border-radius:8px;padding:8px;background:#ffffff1c;color:#fff;font:600 13px/1.2 system-ui,sans-serif;cursor:pointer;min-height:44px}#tiL button:hover{background:#ffffff30}
#tiL button:focus-visible{outline:2px solid #ffc56b}#tiL i,#tiV i{display:block;height:74px;background:center/contain no-repeat}#tiL small{color:#ffc56b;font:600 13px system-ui,sans-serif}#tiL .caro small{color:#c9d2de}#tiV{display:flex;flex-direction:column;gap:8px}#tiV .q{display:flex;gap:12px;align-items:center}#tiV .q i{flex:0 0 112px;height:88px}#tiV .q div{display:flex;flex-direction:column;gap:3px}#tiV p{margin:0}#tiV b{font-size:18px}#tiV .f{display:flex;gap:8px}#tiV .f .b{flex:1}`);
MOTOR.panel('tienda', {
  titulo: 'Tienda',
  orden: 6,
  icono: ['...........', '..#######..', '.#.#.#.#.#.', '###########', '.#.......#.', '.#.##.##.#.', '.#.##.##.#.', '.#.##....#.', '.#.##....#.', '.#########.', '...........'],
});
// las fotos se sacan de a poco: si falta alguna, se vuelve a pintar
let fotosFaltan = 0;
const LUZ_DE = () => (ficha('electrical:bateria') ? 'Se enchufa a una batería: sin energía no enfría. ' : '');
const DIBUJADAS = new Map(),
  QUE_HACE = {
    'pesca:balde': 'Entran 15 kilos de pescado. ',
    'pesca:carretilla': 'Como un balde, pero entran 60 kilos. Se empuja con las dos manos, y lo que lleves en la otra va arriba. ',
    'progresion:conservadora': 'El pescado crudo dura fresco un día y medio. Se lleva en la mano. ',
    get heladera() {
      return 'El pescado crudo dura fresco 3 días. ' + LUZ_DE();
    },
    get heladerados() {
      return 'El pescado crudo dura fresco 3 días. ' + LUZ_DE();
    },
    get 'pesca:freezer'() {
      return 'El pescado dura fresco 30 días. ' + LUZ_DE();
    },
    'progresion:panelbarco': 'Va en el techo del barco y carga sus baterías de a poco, de día. Entran dos. Llevalo a bordo, mirá el techo y ponelo. ',
    'progresion:molinobarco': 'Va en el arco de atrás del barco y carga sus baterías con el viento, también de noche. Entra uno. Llevalo a bordo, mirá el arco y ponelo. ',
    'electrical:solar': 'Con el sol carga la batería que tenga pegada, sin cables. Va al aire libre. Uno alcanza para un dron. ',
    'electrical:bateria': 'Guarda la energía de los paneles. De ahí se enchufan los drones, la heladera y el freezer. Ponela pegada a los paneles. Cargada, también se lleva al barco: es lo que lo mueve. ',
    get 'progresion:dron'() {
      return 'Vacía las trampas solo, también mientras dormís. ' + (ficha('electrical:bateria') ? 'Su base se enchufa a una batería: ahí se carga solo cada vez que vuelve. ' : '') + 'Junta hasta 15 kilos por viaje y sigue saliendo mientras quede pescado. Si hay varios contenedores, los llena parejos. Con muchas trampas, conviene más de uno. ';
    },
    'progresion:trampa':
      'Pesca sola: algo cada tres horas, y queda vivo adentro. Se engancha al borde de un muelle o de cualquier piso que esté arriba del agua. Cuanto más hondo, más grande lo que saca. ',
    'progresion:barco':
      'Lo manejás vos: con él se llega a otras costas. Atrás lleva una red, que se tira y se sube a mano, tiene una bodega para 250 cosas y 2.000 kilos, y una cucheta para dormir en el mar. Anda a batería: trae dos cargadas y entran diez. Mañana está en el agua, cerca de donde dormís. ',
    'progresion:nave':
      'Tiene dos modos. En tierra es una camioneta común, para andar tranqui. Volando, las ruedas se acuestan y tiran para abajo, y la de auxilio es un propulsor: con ella se llega al espacio. Van cuatro, y atrás tiene un baúl para 160 cosas y 160 kilos. Mañana está cerca de donde dormís. ',
    'progresion:motorav':
      'Se le pone a tu camioneta, y con él vuela: las ruedas se acuestan y tiran para abajo, y la de auxilio es un propulsor. Con ella se llega al espacio. Sacalo de la caja, llevalo hasta la camioneta y ponelo. ',
    get 'progresion:contenedor'() {
      return (
        'Entran 160 cosas y 160 kilos. ' +
        (hayBaul() && !CUENTA.pide.includes('progresion:contenedor')
          ? 'Reemplaza al baúl: mañana está en su lugar, con todo lo que tenías adentro. '
          : 'Mañana está puesto al lado del otro, en fila. La camioneta para en cada uno. ')
      );
    },
  };
function fotoDe(id) {
  if (id === 'progresion:hacha') return FOTO_HACHA;
  // lo que dibuja este mod se retrata con su malla de verdad
  if (id === 'progresion:conservadora') {
    if (!DIBUJADAS.has(id)) DIBUJADAS.set(id, CONSERV_FOTO);
    return DIBUJADAS.get(id);
  }
  if (id === 'progresion:contenedor') return CONT_FOTO();
  if (id === 'progresion:barco') return BARCO.foto;
  if (id === 'progresion:nave') return NAVE.foto;
  if (/^progresion:(panelbarco|molinobarco|motorav)$/.test(id)) return fotoMejora(id);
  if (id === 'progresion:trampa') {
    if (!DIBUJADAS.has(id)) DIBUJADAS.set(id, fotoTrampa());
    return DIBUJADAS.get(id);
  }
  const f = C.foto(id);
  if (!f) fotosFaltan++;
  return f;
}
function fotoTrampa() {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    // tres cuartos: x para el costado, y para arriba, z para adelante
    p = (x, y, z) => [80 + x * 92 - z * 44, 74 - y * 92 + x * 14 + z * 30],
    raya = (a, b, col, w) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...p(...a));
      g.lineTo(...p(...b));
      g.stroke();
    };
  c.width = 160;
  c.height = 120;
  g.lineCap = 'round';
  const X = 0.55,
    H = 0.5,
    Z = 0.36;
  for (const [z, col] of [
    [-Z, '#6f777b'],
    [Z, '#a3abaf'],
  ]) {
    for (let i = 1; i < 11; i++) raya([-X + i * 0.1, 0, z], [-X + i * 0.1, H, z], col, 1);
    for (let i = 1; i < 5; i++) raya([-X, i * 0.1, z], [X, i * 0.1, z], col, 1);
  }
  for (let i = 1; i < 11; i++) raya([-X + i * 0.1, H, -Z], [-X + i * 0.1, H, Z], '#949ca0', 1);
  for (const y of [0, H])
    for (const s of [-1, 1]) {
      raya([-X, y, s * Z], [X, y, s * Z], '#3f474a', 4);
      raya([s * X, y, -Z], [s * X, y, Z], '#3f474a', 4);
    }
  for (const a of [-1, 1]) for (const b of [-1, 1]) raya([a * X, 0, b * Z], [a * X, H, b * Z], '#3f474a', 4);
  raya([-0.12, H, 0], [-0.08, H + 0.16, 0], '#c9b48a', 4);
  raya([0.12, H, 0], [0.08, H + 0.16, 0], '#c9b48a', 4);
  raya([-0.08, H + 0.16, 0], [0.08, H + 0.16, 0], '#c9b48a', 4);
  return c.toDataURL();
}
// dibujada a mano, como las demás fotos: de tres cuartos y sobre nada
const CONSERV_FOTO = (() => {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    cara = (col, ...p) => {
      g.fillStyle = col;
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
    };
  c.width = 160;
  c.height = 120;
  cara('#2c6f9e', [22, 52], [100, 66], [100, 104], [26, 88]);
  cara('#1f5377', [100, 66], [140, 46], [136, 82], [100, 104]);
  cara('#eceae2', [18, 40], [101, 53], [101, 68], [20, 54]);
  cara('#cfccc2', [101, 53], [144, 34], [143, 47], [101, 68]);
  cara('#f7f5ee', [18, 40], [62, 23], [144, 34], [101, 53]);
  cara('#d8d5ca', [62, 36], [74, 31], [104, 35], [92, 41]);
  cara('#eceae2', [46, 68], [78, 74], [78, 86], [47, 80]);
  return c.toDataURL();
})();
MOTOR.seccion('tienda', 10, '<div id="tiCab"><div><b id="tiC"></b><button id="tiCar" class="b" type="button"></button></div><p id="tiP"></p></div>', () => {
  const q = $('tiCar');
  q.hidden = !progresion();
  q.textContent = 'Carrito' + (CUENTA.pide.length ? ' (' + CUENTA.pide.length + ')' : '');
  q.classList.toggle('g', CUENTA.pide.length > 0);
  q.setAttribute('aria-pressed', String(TI.carro));
  const v = CUENTA.ventas.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], [0, 0]),
    t = [];
  $('tiC').textContent = progresion() ? 'Tenés ' + creditos(CUENTA.cred) : 'Todo gratis';
  if (progresion()) {
    if (v[0]) t.push(`Hoy vendiste ${v[0]} ${v[0] > 1 ? 'cosas' : 'cosa'}: mañana cobrás ${creditos(v[1])}.`);
    else if (CUENTA.ayer[0]) t.push(`Ayer vendiste ${CUENTA.ayer[0]} ${CUENTA.ayer[0] > 1 ? 'cosas' : 'cosa'} y cobraste ${creditos(CUENTA.ayer[1])}.`);
    else t.push('Dejá pescado fresco en el baúl, o troncos al lado. La camioneta pasa al mediodía y a las ocho de la noche.');
  } else t.push('En el modo libre agarrás lo que quieras y lo tenés en el momento.');
  $('tiP').textContent = t.join(' ');
});
MOTOR.seccion('tienda', 20, '<div id="tiSec"></div><div id="tiV" hidden></div><div id="tiL"></div>', () => {
  const S = $('tiSec'),
    L = $('tiL'),
    V = $('tiV'),
    p = progresion();
  const ve = !!TI.ver || TI.carro;
  S.hidden = L.hidden = ve;
  V.hidden = !ve;
  if (!p) TI.carro = false;
  if (TI.carro) return verCarro(V);
  if (TI.ver) return verCosa(V, TI.ver);
  const s = secciones();
  if (TI.sec >= s.length) TI.sec = 0;
  const x = S.scrollLeft;
  S.replaceChildren(
    ...s.map(([t], i) => {
      const b = nodo('button', 'b', t, () => ((TI.sec = i), MOTOR.pintar('tienda')));
      b.setAttribute('aria-pressed', String(i === TI.sec));
      return b;
    }),
  );
  S.scrollLeft = x;
  fotosFaltan = 0;
  L.replaceChildren(
    ...s[TI.sec][1].map(id => {
      const b = nodo('button', p && precio(id) > CUENTA.cred ? 'caro' : '', '', () => ((TI.ver = id), MOTOR.pintar('tienda'))),
        i = nodo('i'),
        f = fotoDe(id);
      if (f) i.style.backgroundImage = `url(${f.src || f})`;
      b.append(i, nodo('span', '', ficha(id).nombre), ...(p ? [nodo('small', '', creditos(precio(id)))] : []));
      return b;
    }),
  );
});
// el carrito: lo que ya se pagó y llega mañana. Se puede cancelar hasta que llegue
function verCarro(V) {
  const n = new Map(),
    l = [];
  for (const id of CUENTA.pide) n.set(id, (n.get(id) || 0) + 1);
  fotosFaltan = 0;
  for (const [id, c] of n) {
    const f = ficha(id);
    if (!f) continue;
    const e = nodo('div', 'q'),
      i = nodo('i'),
      d = nodo('div'),
      s = fotoDe(id);
    if (s) i.style.backgroundImage = `url(${s.src || s})`;
    d.append(nodo('b', '', (c > 1 ? c + ' × ' : '') + f.nombre), nodo('p', '', creditos(precio(id) * c) + (c > 1 ? ', ' + precio(id) + ' cada uno' : '')));
    e.append(
      i,
      d,
      nodo('button', 'b', c > 1 ? 'Cancelar uno' : 'Cancelar', () => {
        pedir('cancela', id);
        suena('interruptor', 0.5);
      }),
    );
    l.push(e);
  }
  const t = CUENTA.pide.reduce((s, id) => s + precio(id), 0);
  V.replaceChildren(
    nodo('p', '', l.length ? 'Ya está pagado y llega mañana a la mañana: ' + creditos(t) + ' en total. Si cancelás algo, te devolvemos todo.' : 'No compraste nada para mañana.'),
    ...l,
    nodo('button', 'b', 'Volver a la Tienda', () => ((TI.carro = false), MOTOR.pintar('tienda'))),
  );
}
$('tiCar').addEventListener('click', () => {
  TI.carro = !TI.carro;
  TI.ver = null;
  MOTOR.pintar('tienda');
});
MOTOR.estilo('#tiCab>div{display:flex;align-items:center;justify-content:space-between;gap:10px}#tiCar{flex:none;white-space:nowrap}#tiV .q>.b{flex:none;align-self:center;margin-left:auto}#tiV .q>.b+*{min-width:0}');
// lo que en libre no hace nada, porque no pasan los días
const CON_DIAS = /^progresion:(azada|regadera|semilla|trampa$|dron$)/;
// en el modo libre (28/12/2026, pedido de Demián): lo de la Tienda, gratis y en el momento
function traerGratis(id) {
  const tipo = DE_MANO[id],
    f = ficha(id),
    yo = { x: casa.P.x + casa.WR.x, z: casa.P.z + casa.WR.z },
    listo = t => {
      suena('interruptor', 0.7);
      TI.ver = null;
      MOTOR.menu(true);
      aviso(t, 6000);
    };
  if (id === 'progresion:nave') {
    if (!window.NAVE.traer(yo)) return aviso('Acá no hay lugar para la camioneta: probá en un sitio más parejo');
    return listo('La camioneta está a unos pasos. Apuntale a la puerta y ' + (MOBILE ? 'tocá Usar' : 'apretá la E'));
  }
  if (id === 'progresion:barco') {
    const q = enL(yo.x) ? null : window.BARCO_TRAER(yo);
    if (!q) return aviso('No hay agua cerca para el barco: andá a la costa');
    return listo('El barco está en el agua, a ' + Math.round(Math.hypot(q[0] - yo.x, q[1] - yo.z)) + ' metros');
  }
  if (tipo) {
    if (!T.manoLibre()) return aviso('Necesitás una mano libre');
    const [a = 0, d = 0] = manos(),
      q = [tipo, claveNueva()];
    if (id === BATE) ((CUENTA.bat[q[1]] = 1e4), contarCuenta());
    T.cambiarManos(casa, tipo === 'cana' ? (d ? [d, q] : [a, q]) : d ? [q, d] : [a, q]);
    return listo(f.nombre + ': en la mano');
  }
  suena('interruptor', 0.7);
  TI.ver = null;
  MOTOR.menu(true);
  C.porUbicar = id;
  C.abrir();
}
function verCosa(V, id) {
  const f = ficha(id),
    i = nodo('i'),
    s = fotoDe(id),
    q = nodo('div', 'f'),
    libre = !progresion(),
    tengo = !libre && window.NAVE.sobra(id),
    alcanza = libre || (!tengo && precio(id) <= CUENTA.cred),
    b = nodo('button', 'b g', libre ? (DE_MANO[id] ? 'Agarrar' : /^progresion:(nave|barco)$/.test(id) ? 'Traer' : 'Poner') : tengo ? 'Ya tenés uno' : alcanza ? 'Comprar por ' + creditos(precio(id)) : 'Te faltan ' + creditos(precio(id) - CUENTA.cred), () => {
      if (libre) return traerGratis(id);
      pedir('compra', id);
      suena('interruptor', 0.7);
      TI.ver = null;
      MOTOR.pintar('tienda');
    });
  b.disabled = !alcanza;
  if (s) i.style.backgroundImage = `url(${s.src || s})`;
  q.append(nodo('button', 'b', 'Volver', () => ((TI.ver = null), MOTOR.pintar('tienda'))), b);
  const c = nodo('div', 'q'),
    d = nodo('div');
  c.append(i, d);
  d.append(
    nodo('b', '', f.nombre),
    nodo('p', '', (QUE_HACE[id] || '').replace(libre ? /(Mañana está|Reemplaza al baúl|Llegan? mañana)[^]*$/ : /^$/, '') + (libre ? (CON_DIAS.test(id) ? 'En el modo libre no trabaja: necesita que pasen los días.' : '') : /^progresion:(contenedor|barco|nave)$/.test(id) ? '' : 'Llega mañana en una caja, al lado del contenedor donde dormiste. ' + (DE_MANO[id] ? 'Al abrirla la tenés en la mano.' : 'Al abrirla la ponés desde Construir.'))),
  );
  V.replaceChildren(c, q);
}
let fotoT = 0;
MOTOR.cuando('cuadro', dt => {
  if (!fotosFaltan || (fotoT += dt) < 0.6) return;
  fotoT = 0;
  if (MOTOR.menuAbierto?.()) MOTOR.pintar('tienda');
});
