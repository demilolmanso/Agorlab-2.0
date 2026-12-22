// NÚCLEO: lo que usan todas las piezas. Tiene que cargar primero.
// Da: MOTOR (para enchufar piezas), cuentas básicas, guardado, y el estado vacío de la red.
// La guía para agregar piezas está en LEEME.md

const $ = id => document.getElementById(id);
const cv = $('c'),
  gl = cv.getContext('webgl2', { antialias: false, alpha: false });
if (!gl) {
  document.body.insertAdjacentHTML('beforeend', '<p class="sin">Este navegador no tiene WebGL2</p>');
  throw new Error('sin WebGL2');
}
const MOBILE = matchMedia('(pointer:coarse)').matches;

// ---------- cuentas ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const norm = v => {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)); // ángulo entre -180° y 180°
const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qrot = (q, x, y, z) => {
  const [a, b, c, w] = q,
    tx = 2 * (b * z - c * y),
    ty = 2 * (c * x - a * z),
    tz = 2 * (a * y - b * x);
  return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx];
};

// ---------- enchufe de piezas ----------
const MOTOR = {
  piezas: [],
  actual: 'núcleo',
  eventos: {},
  pases: [],
  teclas: [],
  ayudas: [],
  ajustes: [],
  mandos: [],
  luces: [],
  mensajes: {},

  // cada archivo se presenta con esto; "necesita" avisa clarito si falta algo en la lista del juego
  pieza(nombre, necesita = []) {
    for (const n of necesita)
      if (!this.piezas.includes(n))
        throw new Error(`La pieza "${nombre}" necesita "${n}" cargada antes. Revisá la lista de juego/juego.js`);
    this.piezas.push(nombre);
    this.actual = nombre;
  },
  tiene(nombre) {
    return this.piezas.includes(nombre);
  },

  alFallar: null, // (pieza, error) => ... la primera vez que algo falla. Lo usa "mods"

  // si una pieza falla, se anota de quién es; si insiste, se apaga ese pedazo y el resto del juego sigue
  _correr(lista, i, datos) {
    const h = lista[i];
    try {
      return h.fn(...datos);
    } catch (e) {
      h.fallas = (h.fallas || 0) + 1;
      if (h.fallas === 1) {
        console.error(`Falló la pieza "${h.pieza}"`, e);
        if (this.alFallar) this.alFallar(h.pieza, e);
      }
      if (h.fallas > 30) {
        lista.splice(lista.indexOf(h), 1);
        console.error(`Apagué un pedazo de "${h.pieza}" porque falla siempre`);
      }
    }
  },
  _sumar(lista, h) {
    h.pieza = this.actual;
    lista.push(h);
    lista.sort((a, b) => a.orden - b.orden);
  },

  // eventos: cuando('paso', dt => ...) para escuchar; avisar('paso', dt) para que se enteren todos
  cuando(evento, fn, orden = 50) {
    this._sumar((this.eventos[evento] ||= []), { fn, orden });
  },
  avisar(evento, ...datos) {
    const l = this.eventos[evento];
    if (l)
      for (const h of l.slice()) {
        const i = l.indexOf(h);
        if (i >= 0) this._correr(l, i, datos);
      }
  },

  // un pase es algo que se dibuja en cada vista, en orden (los números están en LEEME.md)
  pase(nombre, orden, fn) {
    this._sumar(this.pases, { nombre, fn, orden });
  },
  // luz común: cada pieza que aporta luz o sombra carga sus datos en los shaders de todos
  luz(fn) {
    this._sumar(this.luces, { fn, orden: 50 });
  },

  tecla(codigo, fn) {
    this._sumar(this.teclas, { codigo, fn, orden: 50 });
  },
  ayuda(orden, compu, celu) {
    this.ayudas.push({ orden, compu, celu });
  },
  // de dónde salen las órdenes de caminar: fn(jugador, orden, dt) suma en orden.f, orden.s, orden.run, orden.vel
  mando(fn) {
    this._sumar(this.mandos, { fn, orden: 50 });
  },

  // ajustes que elige cada uno: quedan en AJ.nombre, guardados, y aparecen solos en el panel
  ajuste(a) {
    let v = AJG[a.id];
    if (typeof v !== typeof a.original || (typeof v === 'number' && !Number.isFinite(v))) v = a.original;
    if (a.tipo === 'rango') v = clamp(v, a.min, a.max);
    if (a.tipo === 'opciones') v = clamp(v | 0, 0, a.opciones.length - 1);
    AJ[a.id] = v;
    a.pieza = this.actual;
    this.ajustes.push(a);
  },
  cambiar(id, v) {
    AJ[id] = v;
    Object.assign(AJG, AJ);
    poner('ajustes', JSON.stringify(AJG));
    const a = this.ajustes.find(x => x.id === id);
    if (a && a.alCambiar) a.alCambiar(v);
    this.avisar('ajuste', id, v);
  },

  // mensajes entre jugadores: recibir(mensaje, deQuién). opciones.permiso(deQuién): si el que creó la partida lo acepta
  // opciones.revisar(mensaje, deQuién): el que creó la partida lo corrige antes de repartirlo
  // opciones.directo: se reparte tal cual, sin decir de quién vino. opciones.soloCentro: lo lee el que la creó y no se reparte
  mensaje(tipo, recibir, opciones = {}) {
    this.mensajes[tipo] = Object.assign({ recibir, pieza: this.actual }, opciones);
  },
};

// ---------- guardado en este navegador (cada juego con su nombre, así no se pisan) ----------
const _mem = {},
  _clave = k => JUEGO.clave + '-' + k;
const leer = k => {
  k = _clave(k);
  try {
    const v = localStorage.getItem(k);
    return v === null ? _mem[k] || null : v;
  } catch (_) {
    return _mem[k] || null;
  }
};
const poner = (k, v) => {
  k = _clave(k);
  _mem[k] = v;
  try {
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
    return true;
  } catch (_) {
    return false;
  }
};
const AJ = {};
let AJG = {};
try {
  const g = JSON.parse(leer('ajustes') || 'null');
  if (g && typeof g === 'object') AJG = g;
} catch (_) {}

// ---------- red: apagada hasta que la pieza "red" la prenda ----------
const NET = { on: false, host: false, yo: 0, cod: null };
let enviar = () => {};

// ---------- medidor: sin efecto hasta que la pieza "medidor" lo reemplace ----------
let tick = () => {};

// ---------- teclado: K.KeyW es true mientras la W está apretada. Para una tecla suelta, MOTOR.tecla ----------
const K = {};
const escribiendo = e =>
  e.target && (e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type === 'text'));
addEventListener('keydown', e => {
  if (escribiendo(e)) {
    e.stopImmediatePropagation();
    return;
  }
  K[e.code] = true;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey) return;
  const l = MOTOR.teclas;
  for (const h of l.slice()) if (h.codigo === e.code) MOTOR._correr(l, l.indexOf(h), [e]);
});
addEventListener('keyup', e => (K[e.code] = false));
addEventListener('blur', () => {
  for (const k in K) K[k] = false;
});

// ---------- cosas del lugar que otras piezas consultan ----------
const MUNDO = {
  camaraMin: () => 0.3, // altura mínima de la cámara en (x, z)
};
MOTOR.pieza('nucleo');
