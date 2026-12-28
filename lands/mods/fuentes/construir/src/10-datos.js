MOTOR.pieza('construir', ['jugadores', 'interfaz', 'cosas', 'focos', 'red', 'pasto', 'rayos', 'camara', 'teclado', 'pnj', 'musica', 'pantallas']);

// ==================== 1. lo construido ====================
// Todo lo que hay es una lista de "clave: valor". Construir, deshacer, guardar y mandar por la red es siempre lo mismo: cambiar valores.
//   p|nivel|x|z|d   una pared de 1 m: d 0 va de (x,z) a (x+1,z), d 1 a (x,z+1). [tipo, acabado, color, acabado, color] (primero la cara de + z o + x)
//   a|nivel|x|z|d   una puerta o ventana en esa pared. [tipo, pintura, giro]
//   s|nivel|x|z     una baldosa de piso. [acabado, color]
//   h|nivel|x|z     la pintura del cielorraso de ese metro, visto desde ese nivel. [acabado, color]
//   e|nivel|x|z     una escalera que arranca ahí. [hacia dónde (0 a 3), acabado, color] y, si están pintados los costados, [..., acabado, color]
//   t|nivel|x0|z0|x1|z1   un techo. [tipo, acabado, color, sentido, pendiente] y, si está pintado por abajo, [..., acabado, color]
//                          sentido: 0 a 3, y 4 más si está apoyado en el piso de ese nivel (una casa que es todo techo)
//   m|id            un mueble. [tipo, nivel, x, y, z, giro (0 a 7; con Alt, también en el medio), pintura, prendido, contra pared]
//   l|id            una parcela. [x0, z0, x1, z1, nombre, dueño, nombre del dueño, [invitados], [sus nombres]]
//   c|modo          cómo se juega. [0 libre o 1 con parcelas, 1 si cualquiera puede tomar una libre]
const DATOS = new Map(),
  H = 3, // de piso a piso
  GRUESO = 0.14,
  NIVELES = 150, // más de 400 m, para llegar a la punta de las montañas (hasta la versión 41 eran 5): pisos para arriba. Para abajo no hay límite: -1 es el primer sótano, -2 el que está debajo...
  FONDO_MIN = -999,
  LOSA = 0.2,
  MAX_DATOS = 60000,
  CORTE_Y = 0.28;
const PISO0 = 0.06,
  altoDe = n => (n ? n * H : PISO0);
let version = 0, // sube con cada cambio
  sucio = true;

const YO = (() => {
  let v = leer('construir-yo');
  if (!/^[a-z0-9]{12}$/.test(v || '')) {
    v = Array.from(crypto.getRandomValues(new Uint8Array(12)), n => (n % 36).toString(36)).join('');
    poner('construir-yo', v);
  }
  return v;
})();
const CARNET = new Map(); // número de jugador en línea -> su carnet
const carnetDe = j => (j === JUG[0] ? YO : CARNET.get(j.id)),
  admin = () => !NET.on || NET.host,
  modo = () => DATOS.get('c|modo') || [0, 1];

// ---------- revisar lo que llega ----------
const ENT = v => Number.isInteger(v) && Math.abs(v) < 2e6,
  NUM = v => Number.isFinite(v) && Math.abs(v) < 2e6,
  TXT = (v, l = 40) => typeof v === 'string' && v.length <= l,
  COL = v => v === null || v === 0 || (typeof v === 'string' && /^#[0-9a-f]{6}$/.test(v)),
  ID = v => TXT(v, 60) && /^[\wñáéíóúü:-]+$/i.test(v);
// el color de algo con varias partes: un color, o [color, textura, parte, color, textura, parte, color, textura...]
const TELA = v => v === '' || ID(v),
  PINTA = v => COL(v) || (Array.isArray(v) && v.length < 36 && v.length % 3 === 2 && v.every((q, i) => (i % 3 === 0 ? COL(q) : i % 3 === 1 ? TELA(q) : TXT(q, 12) && /^[#\w]+$/.test(q))));
const REVISAR = {
  p: (k, v) => k.length === 5 && (k[4] === 0 || k[4] === 1) && v.length === 5 && ID(v[0]) && ID(v[1]) && PINTA(v[2]) && ID(v[3]) && PINTA(v[4]),
  a: (k, v) => k.length === 5 && (k[4] === 0 || k[4] === 1) && v.length === 3 && ID(v[0]) && PINTA(v[1]) && ENT(v[2]),
  s: (k, v) => k.length === 4 && (v.length === 2 || (v.length === 3 && [1, 2, 3].includes(v[2]))) && ID(v[0]) && COL(v[1]),
  h: (k, v) => k.length === 4 && v.length === 2 && ID(v[0]) && COL(v[1]),
  e: (k, v) => k.length === 4 && (v.length === 3 || (v.length === 5 && ID(v[3]) && COL(v[4]))) && ENT(v[0]) && ID(v[1]) && COL(v[2]),
  t: (k, v) => k.length === 6 && k[4] > k[2] && k[5] > k[3] && k[4] - k[2] <= 60 && k[5] - k[3] <= 60 && (v.length === 5 || (v.length === 7 && ID(v[5]) && COL(v[6]))) && ID(v[0]) && ID(v[1]) && COL(v[2]) && ENT(v[3]) && NUM(v[4]),
  m: (k, v) => k.length === 2 && v.length === 9 && ID(v[0]) && ENT(v[1]) && v[1] >= FONDO_MIN && v[1] < NIVELES && NUM(v[2]) && NUM(v[3]) && NUM(v[4]) && NUM(v[5]) && PINTA(v[6]) && ENT(v[7]) && (v[8] === 0 || TXT(v[8], 60)),
  l: (k, v) => k.length === 2 && v.length === 9 && v.slice(0, 4).every(ENT) && v[2] > v[0] && v[3] > v[1] && TXT(v[4], 24) && TXT(v[5], 12) && TXT(v[6], 24) && Array.isArray(v[7]) && v[7].length <= 20 && v[7].every(q => TXT(q, 12)) && Array.isArray(v[8]) && v[8].length <= 20 && v[8].every(q => TXT(q, 24)),
  c: (k, v) => k[1] === 'modo' && v.length === 2 && v.every(ENT),
};
const partir = k => {
  const l = k.split('|');
  return l[0] === 'm' || l[0] === 'l' || l[0] === 'c' || l[0] === 'd' ? l : l.map((v, i) => (i ? +v : v));
};
const vale = o => {
  if (!Array.isArray(o) || o.length !== 2 || !TXT(o[0], 70)) return false;
  const k = partir(o[0]),
    f = Object.hasOwn(REVISAR, k[0]) && REVISAR[k[0]];
  if (!f) return false;
  if (k[0] === 'm' || k[0] === 'l' || k[0] === 'd') {
    if (!/^[a-z0-9]{4,24}$/.test(k[1] || '')) return false;
  } else if (k[0] !== 'c' && k[0] !== 'g' && (!k.slice(1).every(ENT) || k[1] < FONDO_MIN || k[1] >= NIVELES)) return false;
  return o[1] === null || (Array.isArray(o[1]) && f(k, o[1]));
};

// ---------- parcelas: quién puede tocar qué ----------
let parcelasV = null; // se arma una vez por cambio
const parcelas = () => {
  if (!parcelasV) {
    parcelasV = [];
    for (const [k, v] of DATOS) if (k[0] === 'l') parcelasV.push([k, v]);
  }
  return parcelasV;
};
const parcelaEn = (x, z) => parcelas().find(([, v]) => x >= v[0] && x <= v[2] && z >= v[1] && z <= v[3]);
const esSuya = (v, quien) => !!quien && (v[5] === quien || v[7].includes(quien));
// el rectángulo que ocupa algo: [x0, z0, x1, z1]
function lugarDe(k, v) {
  const q = partir(k);
  if (q[0] === 'p') return q[4] ? [q[2], q[3], q[2], q[3] + 1] : [q[2], q[3], q[2] + 1, q[3]];
  if (q[0] === 'a') {
    const a = (v && ABERTURAS.get(v[0])?.ancho) || 1;
    return q[4] ? [q[2], q[3], q[2], q[3] + a] : [q[2], q[3], q[2] + a, q[3]];
  }
  if (q[0] === 'j') {
    // el metro de adentro, y uno para afuera
    const s = v && v[2] ? -1 : 1;
    return q[4] ? [q[2] - (s < 0 ? 1 : 0), q[3], q[2] + (s < 0 ? 0 : 1), q[3] + 1] : [q[2], q[3] - (s < 0 ? 1 : 0), q[2] + 1, q[3] + (s < 0 ? 0 : 1)];
  }
  if (q[0] === 's' || q[0] === 'h' || q[0] === 'q' || q[0] === 'u') return [q[2], q[3], q[2] + 1, q[3] + 1];
  if (q[0] === 'e') {
    const [dx, dz] = RUMBO[(v ? v[0] : 0) & 3],
      x = q[2] + dx * 3,
      z = q[3] + dz * 3;
    return [Math.min(q[2], x), Math.min(q[3], z), Math.max(q[2], x) + 1, Math.max(q[3], z) + 1];
  }
  if (q[0] === 't') return q.slice(2);
  if (q[0] === 'm') return v ? [v[2], v[4], v[2], v[4]] : null;
  if (q[0] === 'd') return v ? (v[3] ? [v[1], v[2], v[1], v[2] + 1] : [v[1], v[2], v[1] + 1, v[2]]) : null;
  return null;
}
// lo mismo, en el mundo: una casa girada se guarda en otro lado (36-giradas.js)
function lugarMundo(k, v) {
  const r = lugarDe(k, v);
  if (!r || !enGiro(r[0])) return r;
  const G = casaG(lugarGiro(r[0]));
  if (!G) return null;
  const l = [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].map(q => alMundoG(G, ...q));
  return [Math.min(...l.map(q => q[0])), Math.min(...l.map(q => q[1])), Math.max(...l.map(q => q[0])), Math.max(...l.map(q => q[1]))];
}
const RUMBO = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
function puede(op, quien, manda) {
  const [k, v] = op,
    t = k[0];
  if (t === 'c') return manda;
  if (t === 'l') {
    if (manda) return true;
    const a = DATOS.get(k);
    if (!a || !v || !quien) return false;
    const igual = [0, 1, 2, 3].every(i => a[i] === v[i]);
    if (!igual) return false;
    // tomar una libre: de a una por persona
    if (!a[5]) return !!modo()[1] && v[5] === quien && a[4] === v[4] && !parcelas().some(([, q]) => q[5] === quien);
    // el dueño le cambia el nombre, invita o la deja
    return a[5] === quien && (v[5] === quien || v[5] === '');
  }
  if (!modo()[0] || manda === 'todo') return true;
  for (const q of [v, DATOS.get(k)]) {
    if (!q) continue;
    const r = lugarMundo(k, q);
    if (!r) continue;
    const p = parcelaEn((r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
    if (!p) {
      if (!manda) return false;
      continue;
    }
    if (!esSuya(p[1], quien) && !(manda && !p[1][5])) return false;
    if (r[0] < p[1][0] || r[1] < p[1][1] || r[2] > p[1][2] || r[3] > p[1][3]) return false;
  }
  return true;
}
const porQue = op => {
  const r = lugarMundo(op[0], op[1] || DATOS.get(op[0]));
  if (!r) return 'Eso no se puede';
  const p = parcelaEn((r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
  if (!p) return 'Acá solo se construye adentro de una parcela';
  if (!p[1][5]) return 'Esta parcela no tiene dueño todavía';
  return esSuya(p[1], YO) ? 'Se sale de la parcela' : 'Esta parcela es de ' + (p[1][6] || 'otro');
};

// ---------- cambiar cosas ----------
const nuevoId = () => (Date.now() % 1e9).toString(36) + Math.random().toString(36).slice(2, 7);
function aplicar(ops) {
  const antes = [],
    cambios = [];
  for (const [k, v] of ops) {
    const a = DATOS.get(k) ?? null;
    antes.push([k, a]);
    if (v === null) DATOS.delete(k);
    else if (a || DATOS.size < MAX_DATOS) DATOS.set(k, v);
    else continue;
    if (k[0] === 'l') parcelasV = null;
    if (a || v) {
      cambios.push([k, a, v]);
      zonaVieja(k, a, v);
    }
  }
  version++;
  // con todo por rehacer, da igual: se lee de nuevo
  if (!sucio) aplicarIndice(cambios);
  guardarPronto();
  return antes;
}
// mientras se busca un color se ve en el momento, pero recién al soltar se anota y se cuenta a los demás
let VIVO = null;
function enVivo(ops) {
  if (!ops.every(o => puede(o, YO, admin()))) return;
  VIVO ||= new Map();
  for (const [k] of ops) if (!VIVO.has(k)) VIVO.set(k, DATOS.get(k) ?? null);
  aplicar(ops);
}
function finVivo() {
  if (!VIVO) return;
  const l = [...VIVO];
  VIVO = null;
  aplicar(l);
}
const HECHO = [],
  DESHECHO = [];
// lo que hace este jugador: se fija si puede, lo hace, lo recuerda para deshacerlo y se lo cuenta a los demás
// un mod puede cobrar lo que se construye: CONSTRUIR.caja = { cobrar(cambios) -> true, o por qué no; ... } (está explicado en 90-packs.js)
const cobrar = ops => {
  const c = window.CONSTRUIR?.caja;
  return c ? c.cobrar(ops.map(([k, v]) => [k, DATOS.get(k) ?? null, v])) : true;
};
function hacer(ops, { recordar = true, callado = false, gratis = false } = {}) {
  finVivo();
  ops = ops.filter(([k, v]) => JSON.stringify(DATOS.get(k) ?? null) !== JSON.stringify(v));
  if (!ops.length) return false;
  const mal = ops.find(o => !puede(o, YO, admin()));
  if (mal) {
    if (!callado) aviso(porQue(mal));
    return false;
  }
  const pago = gratis || cobrar(ops);
  if (pago !== true) {
    if (!callado) aviso(pago);
    return false;
  }
  const antes = aplicar(ops);
  if (!callado) imprimir(ops.filter((o, i) => o[1] && !antes[i]?.[1]));
  if (recordar) {
    HECHO.push([antes.reverse(), ops]);
    if (HECHO.length > 200) HECHO.shift();
    DESHECHO.length = 0;
  }
  contar('construir', ops);
  if (ED.on) pintarBarra(), avisarInundado(ops);
  return true;
}
function deshacer(de = HECHO, a = DESHECHO, i = 0) {
  finVivo();
  const h = de.pop();
  if (!h) return aviso(i ? 'No hay nada para rehacer' : 'No hay nada para deshacer');
  if (h[i].every(o => puede(o, YO, admin()))) {
    const pago = cobrar(h[i]);
    if (pago !== true) return de.push(h), aviso(pago);
    aplicar(h[i]);
    contar('construir', h[i]);
  }
  a.push(h);
  pintarBarra();
}
const rehacer = () => deshacer(DESHECHO, HECHO, 1);

// ---------- en línea ----------
// de a pedazos, para que ningún mensaje sea enorme
function* pedazos(ops) {
  let l = [],
    n = 0;
  for (const o of ops) {
    const t = JSON.stringify(o).length + 1;
    if (l.length && n + t > 9000) {
      yield l;
      l = [];
      n = 0;
    }
    l.push(o);
    n += t;
  }
  if (l.length) yield l;
}
function contar(tipo, ops) {
  if (NET.on) for (const l of pedazos(ops)) enviar([tipo, l]);
}
MOTOR.mensaje(
  'construir',
  m => {
    if (!Array.isArray(m[1])) return;
    const l = m[1].filter(vale),
      nuevas = l.filter(([k, v]) => v && !DATOS.has(k));
    if (l.length) aplicar(l), imprimir(nuevas);
    if (ED.on) pintarBarra();
    MOTOR.pintar('construir');
  },
  {
    // quien creó la partida es el que cuida las parcelas: lo que no se puede, no lo reparte y se lo corrige al que lo mandó
    revisar: (m, de) => {
      const quien = CARNET.get(de),
        si = [],
        no = [];
      for (const o of Array.isArray(m[1]) ? m[1].filter(vale) : []) (puede(o, quien, false) ? si : no).push(o);
      if (no.length) for (const l of pedazos(no.map(([k]) => [k, DATOS.get(k) ?? null]))) enviar(['construir', l]);
      return ['construir', si];
    },
  },
);
MOTOR.mensaje('construir-soy', (m, de) => {
  if (/^[a-z0-9]{12}$/.test(m[1])) CARNET.set(de, m[1]);
  MOTOR.pintar('construir');
});
// el que entra recibe todo lo construido
let deOtro = false,
  llegan = null;
MOTOR.cuando('bienvenida', mandarle => {
  mandarle(['construir-soy', YO]);
  for (const [n, c] of CARNET) mandarle(['@', n, ['construir-soy', c]]);
  const l = [...pedazos(DATOS)];
  mandarle(['construir-todo', 0, l.length]);
  l.forEach(q => mandarle(['construir-todo', 1, q]));
});
MOTOR.mensaje('construir-todo', (m, de) => {
  if (NET.host || de !== 0) return;
  if (m[1] === 0) {
    deOtro = true;
    DATOS.clear();
    ZONAS.clear();
    parcelasV = null;
    HECHO.length = DESHECHO.length = 0;
    llegan = m[2];
    version++;
    vaciarIndice();
    for (const c of CASILLAS) c.tapa = c.luz = true;
    lindesViejas = sombraVieja = true;
  } else if (Array.isArray(m[2])) aplicar(m[2].filter(vale));
});
MOTOR.cuando('conectado', () => enviar(['construir-soy', YO]));
MOTOR.cuando('saleJugador', j => CARNET.delete(j.id));
MOTOR.cuando('red', () => {
  if (deOtro && !NET.on) {
    deOtro = false;
    cargar();
  }
  MOTOR.pintar('construir');
});

// ---------- guardado: el mundo propio queda en este navegador ----------
// Se guarda como siempre, una sola lista, pero el texto de cada zona de 64 m se recuerda: se vuelve a escribir solo la que cambió
let falta = 0;
const ZONAS = new Map(), // zona -> { claves, texto }
  ZONA_DE = new Map(); // clave -> zona
function zonaVieja(k, a, v) {
  const r = v && k[0] !== 'l' && k[0] !== 'c' ? lugarDe(k, v) : null,
    z = v ? (r ? Math.floor(r[0] / 64) + '|' + Math.floor(r[1] / 64) : 'x') : null,
    y = ZONA_DE.get(k);
  if (y !== undefined && y !== z) {
    const q = ZONAS.get(y);
    if (q) {
      q.claves.delete(k);
      q.texto = null;
    }
    ZONA_DE.delete(k);
  }
  if (z === null) return;
  let q = ZONAS.get(z);
  if (!q) ZONAS.set(z, (q = { claves: new Set(), texto: null }));
  q.claves.add(k);
  q.texto = null;
  ZONA_DE.set(k, z);
}
const guardarPronto = () => {
  if (!deOtro) falta ||= performance.now() + 2500;
};
function guardarYa() {
  falta = 0;
  if (deOtro) return;
  const l = [];
  for (const [z, q] of ZONAS) {
    if (!q.claves.size) {
      ZONAS.delete(z);
      continue;
    }
    q.texto ??= [...q.claves].map(k => JSON.stringify([k, DATOS.get(k)])).join();
    l.push(q.texto);
  }
  if (!poner('construir-mundo', '[' + l.join() + ']')) aviso('No entra más en este navegador: la casa no se pudo guardar');
}
// cuando el navegador esté libre, para que no se note
const guardarLibre = () => {
  falta = 0;
  if (window.requestIdleCallback) requestIdleCallback(() => guardarYa(), { timeout: 3000 });
  else guardarYa();
};
function cargar() {
  DATOS.clear();
  ZONAS.clear();
  ZONA_DE.clear();
  parcelasV = null;
  try {
    for (const o of JSON.parse(leer('construir-mundo') || '[]')) if (vale(o) && o[1]) {
        DATOS.set(o[0], o[1]);
        zonaVieja(o[0], null, o[1]);
      }
  } catch (_) {}
  HECHO.length = DESHECHO.length = 0;
  version++;
  sucio = true;
}
addEventListener('pagehide', () => guardarYa());
MOTOR.cuando('cuadro', () => falta && performance.now() > falta && guardarLibre());
