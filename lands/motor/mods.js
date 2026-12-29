// MODS: piezas que vienen de afuera, en un archivo .landsmod. Se agregan desde la app Mods o soltando el archivo en la ventana.
// Un mod es el mismo código que una pieza, con unos renglones "// @..." arriba que dicen cómo se llama. Para pasarlo al motor,
// se guarda como .js y se suma a la lista de juego/juego.js. La guía para hacerlos está en motor/guia-mods.js.
// Se cargan al abrir el juego, después de todas las piezas. En línea, el que creó la partida les pasa los suyos a los demás,
// que tienen que aceptarlos: es código que corre en su navegador.
MOTOR.pieza('mods', ['interfaz']);

const MODS = {
  mios: [], // los guardados en este navegador: { t: texto, on }
  puestos: [], // los que se cargaron ahora: { id, nombre, version, autor, h, t, prestado, falla }
  seguro: false, // la última vez no llegó a abrir: arrancó sin mods
  cambios: false, // hace falta recargar
  oferta: null, // en lo de otro: los mods de la partida que faltan
  borra: null,
};
const MOD_MAX = 20000000; // letras
// las que son del juego (JUEGO.partes): se cargan siempre y acá no se ven
const PARTES = new Set(JUEGO.partes || []);

// ---------- huella: para saber si dos aparatos tienen exactamente el mismo mod (SHA-256) ----------
function huella(t) {
  const K = [],
    H = [];
  const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let n = 2; K.length < 64; n++) {
    let primo = true;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) primo = false;
    if (!primo) continue;
    if (H.length < 8) H.push(frac(Math.sqrt(n)));
    K.push(frac(Math.cbrt(n)));
  }
  const b = new TextEncoder().encode(t),
    n = ((b.length + 72) >> 6) << 6,
    m = new Uint8Array(n),
    d = new DataView(m.buffer),
    w = new Int32Array(64),
    r = (x, k) => (x >>> k) | (x << (32 - k));
  m.set(b);
  m[b.length] = 128;
  d.setUint32(n - 8, Math.floor(b.length / 536870912));
  d.setUint32(n - 4, (b.length * 8) >>> 0);
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 64; i++)
      if (i < 16) w[i] = d.getInt32(o + i * 4);
      else {
        const x = w[i - 15],
          y = w[i - 2];
        w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10));
      }
    let [A, B, C, D, E, F, G, I] = H;
    for (let i = 0; i < 64; i++) {
      const s = (I + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0,
        z = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      I = G;
      G = F;
      F = E;
      E = (D + s) | 0;
      D = C;
      C = B;
      B = A;
      A = (s + z) | 0;
    }
    [A, B, C, D, E, F, G, I].forEach((v, i) => (H[i] = (H[i] + v) | 0));
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

// ---------- leer un mod ----------
// devuelve { id, nombre, version, autor, descripcion, h, t }, o un texto con lo que tiene mal
const corto = (v, n) =>
  String(v || '')
    .replace(/[\u0000-\u001f]/g, ' ')
    .trim()
    .slice(0, n);
const HUELLAS = new Map();
const huellaDe = t => {
  if (!HUELLAS.has(t)) HUELLAS.set(t, huella(t));
  return HUELLAS.get(t);
};
const leidos = new Map();
function leerMod(t) {
  if (!leidos.has(t)) leidos.set(t, leerModDe(t));
  const m = leidos.get(t);
  return m.id ? Object.assign({}, m) : m;
}
function leerModDe(t) {
  t = String(t)
    .replace(/^\ufeff/, '')
    .replace(/\r\n?/g, '\n');
  // copiado de un chat, a veces viene envuelto en ```
  const f = t.match(/^\s*```[^\n]*\n([\s\S]*?)\n```\s*$/);
  if (f) t = f[1];
  if (t.length > MOD_MAX) return 'Es demasiado grande: hasta 20 MB.';
  const d = {};
  for (const l of t.split('\n').slice(0, 40)) {
    const m = l.match(/^\s*\/\/\s*@([a-zñáéíóú]+)\s+(.+)$/i);
    if (m) d[m[1].toLowerCase()] ??= m[2];
  }
  if (!d.mod) return 'No es un mod de Lands: le falta el renglón "// @mod nombre-corto" arriba de todo.';
  const id = d.mod.trim();
  if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(id)) return 'El nombre corto de @mod lleva solo minúsculas, números y guiones.';
  return {
    id,
    nombre: corto(d.nombre || id, 40),
    version: corto(d.version || '1', 12),
    autor: corto(d.autor, 30),
    descripcion: corto(d.descripcion || d.descripción, 200),
    necesita: (d.necesita || '')
      .split(/[\s,]+/)
      .filter(Boolean)
      .slice(0, 20),
    motor: parseInt(d.motor) || 1,
    pantalla: /^s[ií]/i.test(d.pantalla || ''),
    h: huellaDe(t),
    t,
  };
}
// prepara el código sin correrlo. Va adentro de una función, así sus nombres no chocan con los del motor
let armado = null;
function compilar(m) {
  armado = null;
  let mal = null;
  const oir = e => {
    mal = {
      message: String(e.message)
        .replace(/^Uncaught /, '')
        .replace(/Failed to execute .*? on '\w+': /, ''),
      linea: e.lineno,
    };
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  addEventListener('error', oir, true);
  const s = document.createElement('script');
  s.textContent = 'armado = function () {' + m.t + '\n};\n//# sourceURL=mods/' + m.id + '.landsmod';
  document.head.append(s);
  s.remove();
  removeEventListener('error', oir, true);
  if (!armado) throw mal || new Error('No se pudo leer el código');
  return armado;
}
const lineaDe = (e, id) => {
  const m = String((e && e.stack) || '').match(new RegExp('mods/' + id + '\\.landsmod:(\\d+)'));
  return e && e.linea ? e.linea : m ? +m[1] : 0;
};
const contarFalla = (m, e) => {
  const l = lineaDe(e, m.id);
  return corto((e && e.message) || e, 300) + (l ? ' (línea ' + l + ')' : '');
};

// ---------- dónde se guardan: los códigos en la base del navegador (entran cientos de MB) y la lista aparte ----------
const base = (modo, fn) =>
  new Promise((ok, no) => {
    const r = indexedDB.open(JUEGO.clave + '-mods', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m');
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const t = r.result.transaction('m', modo),
        q = fn(t.objectStore('m')),
        fin = f => () => {
          r.result.close();
          f();
        };
      t.oncomplete = fin(() => ok(q && q.result));
      t.onabort = t.onerror = fin(() => no(t.error));
    };
  });
async function guardarMods() {
  const l = MODS.mios.map(x => ({ t: x.t, on: x.on, id: leerMod(x.t).id }));
  try {
    await base('readwrite', m => {
      m.clear();
      for (const x of l) m.put({ t: x.t, h: huellaDe(x.t) }, 'mod:' + x.id);
    });
    return poner('mods', JSON.stringify(l.map(({ id, on }) => ({ id, on }))));
  } catch (_) {
    // sin base (una ventana privada, por ejemplo): junto con lo demás, que es más chico
    return poner('mods', JSON.stringify(l.map(({ t, on }) => ({ t, on }))));
  }
}
async function traerMods() {
  let l = [];
  try {
    l = JSON.parse(leer('mods') || '[]');
  } catch (_) {}
  for (const x of l) {
    if (typeof x.t === 'string') MODS.mios.push({ t: x.t, on: !!x.on });
    else if (x.id) {
      const q = await base('readonly', m => m.get('mod:' + x.id)).catch(() => null);
      if (!q) continue;
      HUELLAS.set(q.t, q.h);
      MODS.mios.push({ t: q.t, on: !!x.on });
    }
  }
  // los que pasaron a ser parte del juego ya no hacen falta
  const n = MODS.mios.length;
  MODS.mios = MODS.mios.filter(x => !PARTES.has(leerMod(x.t).id) && !MOTOR.tiene(leerMod(x.t).id));
  if (MODS.mios.length < n) await guardarMods();
  vuelta.deBase = vuelta.mods === true;
  if (vuelta.deBase) vuelta.mods = (await base('readonly', m => m.get('vuelta')).catch(() => null)) || [];
}

// ---------- cargarlos ----------
// lo que hay que recordar al recargar: queda solo en esta pestaña y se usa una vez
const CLAVE_VUELTA = JUEGO.clave + '-vuelta';
let vuelta = {};
try {
  vuelta = JSON.parse(sessionStorage.getItem(CLAVE_VUELTA) || '{}') || {};
  sessionStorage.removeItem(CLAVE_VUELTA);
} catch (_) {}
async function recargar(mas = {}) {
  con(JUG[0]);
  const v = Object.assign({ x: P.x, z: P.z, yaw: P.yaw, wx: WR.x, wz: WR.z, hora: HOUR }, mas);
  try {
    if (mas.mods) {
      try {
        await base('readwrite', m => m.put(mas.mods, 'vuelta'));
        v.mods = true;
      } catch (_) {}
    }
    sessionStorage.setItem(CLAVE_VUELTA, JSON.stringify(v));
  } catch (_) {
    if (mas.mods) return aviso('No hay lugar para guardar los mods de la partida', 6000);
  }
  location.reload();
}
// saca todo lo que un mod llegó a enchufar
function desenchufar(nombres) {
  const no = h => !nombres.includes(h.pieza);
  for (const l of ['pases', 'teclas', 'mandos', 'luces', 'ajustes', 'vistas', 'shaders']) MOTOR[l] = MOTOR[l].filter(no);
  for (const k in MOTOR.eventos) MOTOR.eventos[k] = MOTOR.eventos[k].filter(no);
  for (const k in MOTOR.mensajes) if (!no(MOTOR.mensajes[k])) delete MOTOR.mensajes[k];
  for (const q of MOTOR.reemplazos.filter(q => !no(q)).reverse()) q.volver();
  MOTOR.reemplazos = MOTOR.reemplazos.filter(no);
  for (const p of PROGS) p.rehacer();
}
function cargarMod(m) {
  MODS.puestos.push(m);
  if (MOTOR.tiene(m.id)) {
    m.falla = 'Ahora ya viene con el juego: este mod no hace falta, lo podés borrar.';
    m.sobra = true;
    return;
  }
  if (m.motor > MOTOR.version) m.falla = 'Necesita una versión más nueva del juego.';
  for (const n of m.necesita) {
    const q = MODS.puestos.find(x => x.id === n);
    if (q ? q.falla : !MOTOR.tiene(n)) m.falla = q ? `No anda porque falló "${q.nombre}".` : `Le falta otro mod: "${n}".`;
  }
  if (m.falla) return;
  const antes = MOTOR.piezas.length;
  MOTOR.actual = m.id;
  try {
    compilar(m)();
  } catch (e) {
    m.falla = contarFalla(m, e);
    console.error(`Falló el mod "${m.id}"`, e);
    desenchufar([m.id, ...MOTOR.piezas.splice(antes)]);
  }
  m.nombres = [m.id, ...MOTOR.piezas.slice(antes)];
  MOTOR.actual = 'mods';
}
const modDe = pieza => MODS.puestos.find(m => m.nombres && m.nombres.includes(pieza));
const anotarFalla = (m, e) => {
  if (!m || m.falla) return;
  m.falla = contarFalla(m, e);
  aviso('Falló el mod ' + m.nombre + ': mirá la app Mods', 5000);
  MOTOR.pintar('mods');
};
MOTOR.alFallar = (pieza, e) => anotarFalla(modDe(pieza), e);
addEventListener('error', e => {
  const m = String(e.filename).match(/mods\/([a-z0-9-]+)\.landsmod/);
  if (m) anotarFalla(modDe(m[1]), e.error || e);
});
addEventListener('unhandledrejection', e => {
  const m = String((e.reason && e.reason.stack) || '').match(/mods\/([a-z0-9-]+)\.landsmod/);
  if (m) anotarFalla(modDe(m[1]), e.reason);
});

// si un mod cuelga el juego al abrir, la próxima vez arranca sin mods
MODS.seguro = leer('mods-abriendo') === '1';
function cargarTodos(partes) {
  const lista = new Map();
  for (const { t, h } of partes) {
    if (h) HUELLAS.set(t, h);
    const m = leerMod(t);
    if (m.id) lista.set(m.id, Object.assign(m, { fabrica: true }));
  }
  if (!MODS.seguro) {
    for (const x of MODS.mios) {
      const m = x.on && leerMod(x.t);
      if (m && m.id && !PARTES.has(m.id)) lista.set(m.id, m);
    }
    for (const t of vuelta.mods || []) {
      const m = leerMod(t);
      if (m.id && !PARTES.has(m.id)) lista.set(m.id, Object.assign(m, { prestado: true }));
    }
  }
  // alguno quiere calar la imagen (MOTOR.pantalla): eso se decide antes de prender los gráficos, así que hay que volver a empezar
  if (!ALFA && [...lista.values()].some(m => m.pantalla)) {
    try {
      sessionStorage.setItem(JUEGO.clave + '-alfa', '1');
      if (Object.keys(vuelta).length)
        sessionStorage.setItem(CLAVE_VUELTA, JSON.stringify(Object.assign({}, vuelta, vuelta.deBase ? { mods: true } : {})));
      location.reload();
      return new Promise(() => {});
    } catch (_) {
      sessionStorage.removeItem(JUEGO.clave + '-alfa');
    }
  }
  if (lista.size > partes.length) poner('mods-abriendo', '1');
  // primero los que otros necesitan
  const ya = new Set(),
    cargar = m => {
      if (ya.has(m.id)) return;
      ya.add(m.id);
      for (const n of m.necesita) if (lista.has(n)) cargar(lista.get(n));
      cargarMod(m);
    };
  for (const m of lista.values()) cargar(m);
}
// ---------- la carpeta mods/ del juego: siempre la última versión ----------
// mods/lista.json dice qué hay (la arma mods/listar.mjs). Los que ya están puestos se ponen al día solos al abrir
const CARPETA = { lista: null, nuevos: [] };
async function traerCarpeta() {
  const corte = new AbortController(),
    reloj = setTimeout(() => corte.abort(), 4000);
  try {
    const r = await fetch('mods/lista.json', { cache: 'no-cache', signal: corte.signal });
    const l = r.ok ? await r.json() : [];
    CARPETA.lista = l.filter(m => !PARTES.has(m.id) && /^[a-z0-9][a-z0-9-]{1,39}$/.test(m.id) && /^[0-9a-f]{64}$/.test(m.h));
  } catch (_) {
    CARPETA.lista ||= []; // sin internet, o el juego en un solo archivo
  } finally {
    clearTimeout(reloj);
  }
  return CARPETA.lista;
}
async function bajarDeCarpeta(m) {
  const r = await fetch('mods/' + m.id + '.landsmod?v=' + m.h.slice(0, 12));
  if (!r.ok) throw new Error('No pude bajar "' + m.nombre + '": probá de nuevo.');
  const q = leerMod(await r.text());
  if (q.id !== m.id || q.h !== m.h) throw new Error('"' + m.nombre + '" se está actualizando: probá de nuevo en un ratito.');
  return q.t;
}
// cuál es más nueva: 9 es menos que 10, y 1.2 menos que 1.10
const masNueva = (a, b) => {
  const [p, q] = [a, b].map(v =>
    String(v)
      .split('.')
      .map(n => parseInt(n) || 0),
  );
  for (let i = 0; i < Math.max(p.length, q.length); i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) > (q[i] || 0);
  return false;
};
async function ponerAlDia() {
  if (!MODS.mios.length || MODS.seguro) return;
  for (const c of await traerCarpeta()) {
    const x = MODS.mios.find(x => leerMod(x.t).id === c.id);
    if (!x || c.motor > MOTOR.version || !masNueva(c.version, leerMod(x.t).version)) continue;
    try {
      x.t = await bajarDeCarpeta(c);
      CARPETA.nuevos.push(c.nombre);
    } catch (_) {} // sigue con el que tiene
  }
  if (CARPETA.nuevos.length) await guardarMods();
}
if (PARTES.size || (leer('mods') || '[]') !== '[]' || vuelta.mods)
  MOTOR.esperas.push(
    Promise.all([JUEGO.trae || [], traerMods().then(() => ponerAlDia().catch(() => {}))]).then(([partes]) => cargarTodos(partes)),
  );
let abierto = 0;
const abrioBien = () => poner('mods-abriendo', null);
if (MODS.seguro) abrioBien();
MOTOR.cuando('cuadro', dt => {
  if (abierto < 3 && (abierto += dt) >= 3) abrioBien();
});
addEventListener('pagehide', abrioBien);

MOTOR.cuando(
  'listo',
  () => {
    if (Number.isFinite(vuelta.x)) {
      Object.assign(P, { x: vuelta.x, z: vuelta.z, yaw: vuelta.yaw });
      Object.assign(WR, { x: vuelta.wx, z: vuelta.wz });
      AC.by = P.yaw;
      setHour(vuelta.hora);
    }
    if (vuelta.sala && MOTOR.tiene('red')) {
      // con el link de la partida puesto y el nombre elegido, la pieza "red" ya entra sola
      if (location.hash !== '#' + vuelta.sala || !(JUG[0].nom || !$('n1'))) unirse(vuelta.sala);
    } else if (vuelta.app) PANELES.mods.abrir();
    if (MODS.seguro) aviso('La última vez no llegó a abrir: arranqué sin mods. Fijate en la app Mods', 8000);
    else if (vuelta.dicho) aviso(vuelta.dicho, 4000);
    const mal = MODS.puestos.find(m => m.falla && !m.sobra);
    if (mal)
      aviso(
        mal.fabrica
          ? 'Falló una parte del juego, ' + mal.nombre + ': mirá la app Mods'
          : 'El mod ' + mal.nombre + ' no anduvo: mirá la app Mods',
        6000,
      );
  },
  97,
);

// ---------- agregar ----------
const enPartida = () => NET.on || !!NET.cod;
// probar: devuelve el mod si está bien escrito, o el texto de lo que tiene mal
function revisarMod(t) {
  const m = leerMod(t);
  if (!m.id) return m;
  if (PARTES.has(m.id)) return '"' + m.nombre + '" ya es parte del juego: no hace falta agregarlo.';
  if (MOTOR.tiene(m.id) && !modDe(m.id)) return '"' + m.nombre + '" ya es parte del motor.';
  try {
    compilar(m);
  } catch (e) {
    return 'El código de "' + m.nombre + '" está mal escrito: ' + contarFalla(m, e);
  }
  return m;
}
async function agregarMods(textos) {
  const bien = [],
    mal = [];
  for (const t of textos) {
    const m = revisarMod(t);
    if (!m.id) {
      mal.push(m);
      continue;
    }
    const i = MODS.mios.findIndex(x => leerMod(x.t).id === m.id),
      antes = MODS.mios.slice();
    if (i >= 0) MODS.mios[i] = { t: m.t, on: true };
    else MODS.mios.push({ t: m.t, on: true });
    if (await guardarMods()) bien.push(m.nombre);
    else {
      MODS.mios = antes;
      await guardarMods();
      mal.push('No hay lugar para guardar "' + m.nombre + '": borrá algún mod o alguna skin.');
    }
  }
  if (mal.length) decirMods(mal.join(' '));
  if (!bien.length) return;
  const t = (bien.length > 1 ? 'Mods puestos: ' : 'Mod puesto: ') + bien.join(', ');
  if (!mal.length && !enPartida()) return recargar({ app: true, dicho: t });
  MODS.cambios = true;
  if (!mal.length) decirMods(t + '. Empieza a andar cuando recargues.');
  MOTOR.pintar('mods');
}
const textoDe = f =>
  new Promise(ok => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => ok('');
    f.size > MOD_MAX * 4 ? ok(' '.repeat(MOD_MAX + 1)) : r.readAsText(f);
  });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => {
  e.preventDefault();
  const l = e.dataTransfer ? [...e.dataTransfer.files].filter(f => !/^image\//.test(f.type)) : [];
  if (!l.length) return;
  PANELES.mods.abrir();
  agregarMods(await Promise.all(l.map(textoDe)));
});

// ---------- en línea: el que creó la partida pasa los suyos ----------
const TROZO = 8000,
  confio = () => {
    try {
      return JSON.parse(leer('mods-confio') || '[]');
    } catch (_) {
      return [];
    }
  };
const paraTodos = () => MODS.puestos.filter(m => !m.prestado && !m.falla && !m.fabrica),
  // qué versión del juego tiene cada uno, para avisar si no es la misma
  miVersion = () =>
    MODS.puestos
      .filter(m => m.fabrica)
      .map(m => m.id + ' ' + m.version)
      .sort()
      .join();
MOTOR.mensaje(
  'version',
  m => {
    if (NET.host || typeof m[1] !== 'string' || m[1] === miVersion()) return;
    aviso('Quien creó la partida tiene otra versión del juego. Si algo anda raro, recarguen los dos', 9000);
  },
  { permiso: () => false },
);
MOTOR.cuando('bienvenida', mandarle => {
  mandarle(['version', miVersion()]);
  const l = paraTodos();
  if (l.length) mandarle(['mods', l.map(m => [m.h, m.id, m.nombre, m.autor, m.t.length])]);
});
MOTOR.mensaje(
  'mods',
  (m, de) => {
    if (NET.host || de !== 0 || !Array.isArray(m[1]) || MODS.oferta) return;
    const l = m[1]
      .slice(0, 60)
      .filter(
        x =>
          Array.isArray(x) &&
          !PARTES.has(x[1]) &&
          /^[0-9a-f]{64}$/.test(x[0]) &&
          Number.isInteger(x[4]) &&
          x[4] > 0 &&
          x[4] <= MOD_MAX,
      )
      .map(x => ({ h: x[0], nombre: corto(x[2] || x[1], 40), autor: corto(x[3], 30), largo: x[4] }))
      .filter(x => !MODS.puestos.some(p => p.h === x.h));
    if (!l.length) return;
    MODS.oferta = { lista: l, baja: false };
    // los que ya aceptó una vez, o tiene guardados iguales, entran sin preguntar
    const si = new Set([...confio(), ...MODS.mios.map(x => leerMod(x.t).h)]);
    if (!vuelta.mods && l.every(x => si.has(x.h))) return bajarMods();
    aviso('Esta partida usa mods', 4000);
    PANELES.mods.abrir();
  },
  { permiso: () => false },
);
function bajarMods() {
  const o = MODS.oferta;
  if (!o || o.baja) return;
  o.baja = true;
  o.textos = new Map(MODS.mios.map(x => [leerMod(x.t).h, x.t]));
  o.partes = new Map();
  aviso('Bajando los mods de la partida…', 4000);
  for (const x of o.lista) if (!o.textos.has(x.h)) enviar(['modpide', x.h]);
  o.visto = performance.now();
  tenemosMods();
}
function tenemosMods() {
  const o = MODS.oferta;
  MOTOR.pintar('mods');
  if (!o.lista.every(x => o.textos.has(x.h))) return;
  poner('mods-confio', JSON.stringify([...new Set([...confio(), ...o.lista.map(x => x.h)])].slice(-200)));
  recargar({ mods: o.lista.map(x => o.textos.get(x.h)), sala: NET.sala, dicho: 'Entraste con los mods de la partida' });
}
const sinMods = t => {
  MODS.oferta = null;
  if (t) decirMods(t);
  MOTOR.pintar('mods');
};
const pedidos = new Map();
MOTOR.mensaje(
  'modpide',
  async (m, de) => {
    if (!NET.host) return;
    const x = paraTodos().find(q => q.h === m[1]),
      c = NET.cs.get(de),
      k = de + '/' + m[1];
    if (!x || !c || performance.now() - (pedidos.get(k) ?? -1e9) < 4000) return;
    pedidos.set(k, performance.now());
    const n = Math.ceil(x.t.length / TROZO);
    for (let i = 0; i < n; i++) {
      // de a poco, para no tapar el movimiento
      while (c.dataChannel && c.dataChannel.bufferedAmount > 200000) {
        if (NET.cs.get(de) !== c) return;
        await new Promise(r => setTimeout(r, 40));
      }
      if (NET.cs.get(de) !== c) return;
      mandar(c, ['modtrozo', x.h, i, n, x.t.slice(i * TROZO, (i + 1) * TROZO)]);
    }
  },
  { soloCentro: true },
);
MOTOR.mensaje(
  'modtrozo',
  (m, de) => {
    const o = MODS.oferta,
      [, h, i, n, t] = m,
      x = o && o.baja && o.lista.find(q => q.h === h);
    if (NET.host || de !== 0 || !x || typeof t !== 'string' || n !== Math.ceil(x.largo / TROZO) || !(i >= 0 && i < n)) return;
    const p = o.partes.get(h) || [];
    o.partes.set(h, p);
    p[i] = t;
    o.visto = performance.now();
    if (Object.keys(p).length < n) return MOTOR.pintar('mods');
    const todo = p.join('');
    if (huellaDe(todo) !== h) return sinMods('Un mod llegó dañado: salí y volvé a entrar a la partida.');
    o.textos.set(h, todo);
    tenemosMods();
  },
  { permiso: () => false },
);
MOTOR.cuando('cuadro', () => {
  const o = MODS.oferta;
  if (o && o.baja && performance.now() - o.visto > 15000) sinMods('No pude bajar los mods: salí y volvé a entrar a la partida.');
});
MOTOR.cuando('red', () => {
  if (!NET.on && MODS.oferta) sinMods();
  MOTOR.pintar('mods');
});

// ---------- la app ----------
MOTOR.estilo(`#mo{display:flex;flex-direction:column;gap:8px}#mo:empty{display:none}.mo{display:flex;flex-direction:column;gap:6px;padding:10px 12px;background:#ffffff12}.mo .ck{min-height:0;font-weight:600;color:#fff}.mo p{font-size:12.5px}.mo .ma{color:#ffb39c;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere}.mo div{display:flex;flex-wrap:wrap;gap:8px}
#mg{display:flex;flex-wrap:wrap;gap:8px}#mg .b{flex:1 1 130px}#mz{display:flex;flex-direction:column;gap:8px}#mz textarea{height:110px;box-sizing:border-box;width:100%;resize:none;padding:9px 10px;border:0;background:#0b1422;color:#fff;font:12px/1.4 ui-monospace,monospace;user-select:text;-webkit-user-select:text;touch-action:pan-y}#my2{display:flex;flex-direction:column;gap:8px}#my2 div{display:flex;gap:8px}#my2 .b{flex:1}`);
MOTOR.panel('mods', {
  titulo: 'Mods',
  orden: 80,
  icono: [
    '....##.....',
    '...####....',
    '...####....',
    '#########..',
    '#########..',
    '##########.',
    '###########',
    '###########',
    '##########.',
    '#########..',
    '#########..',
  ],
  alAbrir: () => (MODS.borra = null),
  alCerrar: () => (dichoMods = ''),
});
let dichoMods = '';
function decirMods(t) {
  dichoMods = t;
  if (!PANELES.mods.abierto) aviso(t, 6000);
  MOTOR.pintar('mods');
}
const boton = (t, f, c = 'b') => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = c;
  b.textContent = t;
  b.addEventListener('click', () => {
    b.blur();
    f();
  });
  return b;
};
const parrafo = (t, c = '') => {
  const p = document.createElement('p');
  p.textContent = t;
  p.className = c;
  return p;
};
function bajarArchivo(m) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([m.t], { type: 'application/octet-stream' }));
  a.download = m.id + '.landsmod';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
async function copiar(t, dicho) {
  try {
    await navigator.clipboard.writeText(t);
  } catch (_) {
    const a = document.createElement('textarea');
    a.value = t;
    document.body.append(a);
    a.select();
    const ok = document.execCommand('copy');
    a.remove();
    if (!ok) return decirMods('Este navegador no me deja copiar.');
  }
  decirMods(dicho);
}
MOTOR.seccion(
  'mods',
  10,
  `<div id="my2" hidden></div><p id="mw" role="status" hidden></p><div id="mo"></div>
<div id="mg"><button class="b g" type="button">Agregar mod</button><button class="b" type="button">Pegar código</button><button class="b" type="button">Copiar guía para hacer mods</button></div>
<div id="mz" hidden><textarea spellcheck="false" aria-label="Código del mod" placeholder="Pegá acá el código del mod"></textarea><button class="b g" type="button">Agregar</button></div>
<p id="mx">Un mod es código que corre en tu navegador: agregá solo los de gente en la que confiás.</p><input id="mfi" type="file" multiple hidden aria-label="Agregar un archivo de mod">`,
  pintarMods,
);
function pintarMods() {
  const o = MODS.oferta,
    of = $('my2'),
    l = $('mo');
  of.hidden = !(o || MODS.cambios || MODS.seguro);
  of.textContent = '';
  $('mg').hidden = $('mx').hidden = !!o;
  if (o) $('mz').hidden = true;
  if (o) {
    const d = document.createElement('div');
    of.append(
      parrafo('Esta partida usa: ' + o.lista.map(x => x.nombre + (x.autor ? ', de ' + x.autor : '')).join(' · ')),
      parrafo('Aceptalos solo si confiás en quien la creó. Se usan mientras jugás ahí: no quedan guardados.'),
    );
    if (o.baja) {
      const van = o.lista.reduce(
          (s, x) => s + (o.textos.has(x.h) ? x.largo : Object.keys(o.partes.get(x.h) || []).length * TROZO),
          0,
        ),
        total = o.lista.reduce((s, x) => s + x.largo, 0);
      of.append(parrafo('Bajando… ' + Math.min(100, Math.round((van / total) * 100)) + '%'));
    } else {
      d.append(
        boton('Usar estos mods', bajarMods, 'b g'),
        boton('Jugar sin mods', () => (sinMods(), PANELES.mods.cerrar())),
      );
      of.append(d);
    }
  } else if (MODS.seguro) {
    of.append(
      parrafo('La última vez el juego no llegó a abrir, así que arrancó sin mods. Apagá el último que agregaste y recargá.'),
      boton('Recargar con mods', () => recargar({ app: true }), 'b g'),
    );
  } else if (MODS.cambios)
    of.append(
      boton(
        enPartida() ? 'Recargar para aplicar (te saca de la partida)' : 'Recargar para aplicar',
        () => recargar({ app: true }),
        'b g',
      ),
    );
  $('mw').textContent = dichoMods;
  $('mw').hidden = !dichoMods;
  l.textContent = '';
  const fila = (m, x) => {
    const e = document.createElement('div'),
      p = MODS.puestos.find(q => q.h === m.h),
      b = document.createElement('div');
    e.className = 'mo';
    if (x) {
      const c = document.createElement('label'),
        i = document.createElement('input'),
        s = document.createElement('span');
      c.className = 'ck';
      i.type = 'checkbox';
      i.checked = x.on;
      s.textContent = m.nombre;
      i.addEventListener('change', () => {
        i.blur();
        x.on = i.checked;
        guardarMods();
        MODS.cambios = true;
        MOTOR.pintar('mods');
      });
      c.append(s, i);
      e.append(c);
    } else e.append(parrafo(m.nombre + (m.fabrica ? ' (parte del juego)' : ' (de esta partida)')));
    e.append(
      parrafo((m.descripcion ? m.descripcion + ' ' : '') + 'Versión ' + m.version + (m.autor ? ', de ' + m.autor : '') + '.'),
    );
    if (p && p.falla) {
      e.append(parrafo(p.falla, 'ma'));
      b.append(
        boton('Copiar error', () =>
          copiar(
            `Mi mod "${m.id}" de Lands (versión ${m.version}) falla con este error:\n${p.falla}`,
            'Error copiado: pegalo en el chat.',
          ),
        ),
      );
    }
    if (x)
      b.append(
        boton('Guardar archivo', () => bajarArchivo(m)),
        boton('Copiar código', () => copiar(m.t, 'Código copiado.')),
        boton(MODS.borra === m.h ? '¿Borrar?' : 'Borrar', () => {
          if (MODS.borra !== m.h) MODS.borra = m.h;
          else {
            MODS.borra = null;
            MODS.mios = MODS.mios.filter(q => q !== x);
            guardarMods();
            if (p) MODS.cambios = true;
          }
          MOTOR.pintar('mods');
        }),
      );
    if (b.children.length) e.append(b);
    l.append(e);
  };
  for (const x of MODS.mios) {
    const m = leerMod(x.t);
    if (m.id) fila(m, x);
  }
  for (const m of MODS.puestos) if (m.fabrica && m.falla) fila(m);
  for (const m of MODS.puestos) if (m.prestado && !MODS.mios.some(x => leerMod(x.t).h === m.h)) fila(m);
}
{
  const [agregar, pegar, guia] = $('mg').children,
    [texto, listo] = $('mz').children;
  agregar.addEventListener('click', () => {
    agregar.blur();
    $('mfi').click();
  });
  $('mfi').addEventListener('change', async () => {
    const l = [...$('mfi').files];
    $('mfi').value = '';
    agregarMods(await Promise.all(l.map(textoDe)));
  });
  pegar.addEventListener('click', () => {
    pegar.blur();
    $('mz').hidden = !$('mz').hidden;
    if (!$('mz').hidden) texto.focus();
    MOTOR.pintar('mods');
  });
  listo.addEventListener('click', () => {
    listo.blur();
    if (texto.value.trim()) agregarMods([texto.value]);
  });
  guia.hidden = !MOTOR.guiaMods;
  guia.addEventListener('click', () => {
    guia.blur();
    copiar(MOTOR.guiaMods, 'Guía copiada: pegala en un chat y pedile el mod que quieras.');
  });
}
