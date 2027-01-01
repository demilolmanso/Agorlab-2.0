// @mod progresion
// @nombre Progresión
// @version 101
// @autor Demián
// @descripcion Varias partidas, libres o de progresión. Cada una es un planeta que pintás vos, y elegís en qué costa empezar. En progresión arrancás en una carpa, sin nada: el día dura 24 minutos y se guarda cuando dormís, aunque sea una siesta.
// @necesita construir, pesca, cocina
// @motor 6

MOTOR.pieza('progresion', ['construir', 'pesca', 'cocina', 'jugadores', 'interfaz', 'cosas', 'focos', 'hora', 'playa', 'red']);
const C = window.CONSTRUIR,
  T = window.PESCA.taller(),
  { MANOS, alMundo, cajaB, pegar, conColores, lugarDe } = T,
  casa = JUG[0],
  num = v => +v.toFixed(2),
  suena = (q, v = 1, cuando) => C.suena?.(q, v, cuando),
  // en lo de otro, con los mods que mandó quien creó la partida: acá no se toca nada de lo guardado
  PRESTADO = !!MODS.puestos.find(m => m.id === 'progresion')?.prestado,
  visita = () => NET.on && !NET.host;

// ==================== 1. las partidas ====================
// El mundo son varias cosas guardadas por varios mods, cada una con su nombre. La partida que se juega está en su lugar de siempre;
// las demás esperan enteras en la base del navegador. Para cambiar de una a otra se guarda esta, se pone la otra y se abre el juego de nuevo.
const ES_MUNDO = /^(construir-mundo|construir-teles|pesca-.+|cocina-.+|electrical|waypoints|plata-.+|playa-cfg|planeta|mapa|progresion-mundo|progresion-libre)$/,
  PRE = JUEGO.clave + '-',
  claveMundo = k => typeof k === 'string' && k.startsWith(PRE) && ES_MUNDO.test(k.slice(PRE.length));
const LS = Storage.prototype,
  ponerDeVerdad = LS.setItem,
  sacarDeVerdad = LS.removeItem,
  leerDeVerdad = LS.getItem;
// al volver volando a lo propio no se recarga: cada parte abre lo suyo como estaba al irse, y no como a la mañana (60-universo.js)
let abreElDia = false;
let ACTUAL = null, // { id, nombre, modo: 'libre' o 'progresion', dia, jugada }
  trabado = false; // cambiando de partida: nadie escribe
// en progresión, lo del día queda acá hasta que uno se va a dormir. Lo del navegador es siempre la última mañana
const DEL_DIA = new Map();
const base = (modo, fn) =>
  new Promise((ok, no) => {
    const r = indexedDB.open(PRE + 'partidas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const t = r.result.transaction('p', modo),
        q = fn(t.objectStore('p')),
        fin = f => () => {
          r.result.close();
          f();
        };
      t.oncomplete = fin(() => ok(q && q.result));
      t.onabort = t.onerror = fin(() => no(t.error));
    };
  });
const leerLista = () => {
    try {
      const l = JSON.parse(leer('partidas') || '[]');
      return Array.isArray(l) ? l.filter(p => p && typeof p.id === 'string' && ['libre', 'progresion'].includes(p.modo)) : [];
    } catch (_) {
      return [];
    }
  },
  guardarLista = l => poner('partidas', JSON.stringify(l)),
  anotar = () => ACTUAL && guardarLista(leerLista().map(p => (p.id === ACTUAL.id ? ACTUAL : p))),
  idNuevo = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// todo lo guardado de la partida que está puesta
function juntar() {
  const d = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (claveMundo(k)) d[k.slice(PRE.length)] = leerDeVerdad.call(localStorage, k);
  }
  return d;
}
function ponerMundo(d) {
  for (const k of Object.keys(localStorage)) if (claveMundo(k)) sacarDeVerdad.call(localStorage, k);
  for (const k in d) if (ES_MUNDO.test(k) && typeof d[k] === 'string') ponerDeVerdad.call(localStorage, PRE + k, d[k]);
}
// Una partida nunca se pisa con nada: el 26/12/2026 una de 55 días quedó en blanco porque se guardó un navegador vacío encima.
const conMundo = d => !!d && typeof d['construir-mundo'] === 'string',
  RESPALDOS = 6; // cuántas versiones anteriores quedan de cada una: 'id~0' es la más nueva
// de a uno: dos guardados seguidos podían cruzarse, y quedaba el más viejo
let fila = Promise.resolve();
const archivar = (id, datos) => {
  const r = fila.then(() => archivarYa(id, datos));
  fila = r.catch(() => {});
  return r;
};
async function archivarYa(id, datos) {
  if (!datos || typeof datos !== 'object') throw new Error('la partida no se pudo juntar');
  const q = await base('readonly', p => p.get(id));
  if (conMundo(q?.datos)) {
    if (!conMundo(datos)) return void console.warn('Partida ' + id + ': no se guarda algo vacío encima de lo que había');
    await respaldar(id, q).catch(() => {});
  }
  await base('readwrite', p => p.put({ datos, cuando: Date.now() }, id));
}
// lo que había, a un costado: una versión por día de la partida, o cada diez minutos
async function respaldar(id, q) {
  const dia = d => {
      try {
        return JSON.parse(d['progresion-mundo'] || '{}').dia || 0;
      } catch (_) {
        return 0;
      }
    },
    u = await base('readonly', p => p.get(id + '~0'));
  if (u && (JSON.stringify(u.datos) === JSON.stringify(q.datos) || (dia(u.datos) === dia(q.datos) && q.cuando - u.cuando < 6e5))) return;
  const l = [q];
  for (let i = 0; i < RESPALDOS - 1; i++) l.push(await base('readonly', p => p.get(id + '~' + i)));
  await base('readwrite', p => void l.forEach((v, i) => v && p.put(v, id + '~' + i)));
}
// la partida como quedó; si está vacía, el respaldo más nuevo que tenga algo
async function traer(id) {
  const q = await base('readonly', p => p.get(id));
  if (conMundo(q?.datos)) return q;
  for (let i = 0; i < RESPALDOS; i++) {
    const r = await base('readonly', p => p.get(id + '~' + i)).catch(() => null);
    if (conMundo(r?.datos)) return r;
  }
  return q;
}

if (!PRESTADO) {
  LS.setItem = function (k, v) {
    if (this === localStorage && claveMundo(k)) {
      if (trabado) return;
      if (ACTUAL?.modo === 'progresion') return void DEL_DIA.set(k.slice(PRE.length), String(v));
      // el juego abierto en otra pestaña, con otra partida: no se pisan
      if (ACTUAL && leer('partida') !== ACTUAL.id) return;
    }
    return ponerDeVerdad.call(this, k, v);
  };
  LS.getItem = function (k) {
    if (abreElDia && this === localStorage && ACTUAL?.modo === 'progresion' && claveMundo(k) && DEL_DIA.has(k.slice(PRE.length))) return DEL_DIA.get(k.slice(PRE.length));
    return leerDeVerdad.call(this, k);
  };
  LS.removeItem = function (k) {
    if (this === localStorage && claveMundo(k)) {
      if (trabado) return;
      if (ACTUAL?.modo === 'progresion') return void DEL_DIA.set(k.slice(PRE.length), null);
      if (ACTUAL && leer('partida') !== ACTUAL.id) return;
    }
    return sacarDeVerdad.call(this, k);
  };
}
// un cambio que quedó por la mitad (se cerró el navegador justo): se termina antes de jugar
async function terminarCambio(id) {
  trabado = true;
  const q = await traer(id);
  if (!q) {
    poner('partida-cambio', null);
    trabado = false;
    return false;
  }
  ponerMundo(q.datos);
  poner('partida', id);
  poner('partida-cambio', null);
  sessionStorage.setItem(PRE + 'partida-entra', id);
  location.reload();
  return true;
}
// deja guardada la que se está jugando. En libre, con lo último; en progresión, como estaba a la mañana
async function dejarGuardada() {
  if (!ACTUAL) return;
  if (ACTUAL.modo === 'libre') ponerDeVerdad.call(localStorage, PRE + 'construir-mundo', C.exportar());
  ACTUAL.jugada = Date.now();
  anotar();
  await archivar(ACTUAL.id, juntar());
  // antes de poner otra en su lugar, se comprueba que la copia esté de verdad
  if (conMundo(juntar()) && !conMundo((await base('readonly', p => p.get(ACTUAL.id)))?.datos)) throw new Error('la copia no quedó');
}
async function irA(id) {
  if (id !== ACTUAL?.id) {
    if (!(await base('readonly', p => p.get(id)))) throw new Error('no está');
    await dejarGuardada();
  }
  poner('partida-cambio', id);
  await terminarCambio(id);
}
// planeta: { t, lon, lat, k }, ver 26-mapa.js. mini: su dibujito para la lista
async function crearPartida(nombre, modo, planeta, mini) {
  const p = { id: idNuevo(), nombre: nombre.slice(0, 30), modo, sinRuta: true, dia: 1, jugada: Date.now(), ...(mini ? { mini } : {}) };
  await archivar(p.id, {
    ...(modo === 'progresion' ? mundoNuevo() : { 'playa-cfg': JSON.stringify({ lado: 1, lejos: LEJOS_MAR, olas: 1, agua: 0 }) }),
    ...(planeta ? { planeta: JSON.stringify(planeta) } : {}),
  });
  guardarLista([...leerLista(), p]);
  await irA(p.id);
}
const olvidar = id =>
  base('readwrite', p => {
    p.delete(id);
    for (let i = 0; i < RESPALDOS; i++) p.delete(id + '~' + i);
  }).catch(() => {});
async function borrarPartida(id) {
  NUBE.borrada(id);
  const quedan = leerLista()
    .filter(p => p.id !== id)
    .sort((a, b) => (b.jugada || 0) - (a.jugada || 0));
  if (id !== ACTUAL?.id) {
    guardarLista(quedan);
    await olvidar(id);
    return;
  }
  // la que está puesta: en su lugar queda la última que se jugó de las otras, y se abre todo de nuevo en la pantalla de inicio
  let otra = null,
    datos = {};
  for (const p of quedan) {
    const q = await traer(p.id).catch(() => null);
    if (q) {
      [otra, datos] = [p, q.datos];
      break;
    }
  }
  trabado = true;
  guardarLista(quedan);
  ponerMundo(datos);
  poner('partida', otra ? otra.id : null);
  await olvidar(id);
  location.reload();
  await new Promise(() => {});
}
// de progresión a libre se puede; al revés, no
async function pasarALibre(id) {
  guardarLista(leerLista().map(p => (p.id === id ? { ...p, modo: 'libre', sinRuta: true } : p)));
  // la que está puesta se abre de nuevo, como estaba a la mañana
  if (id === ACTUAL?.id) {
    trabado = true;
    sessionStorage.setItem(PRE + 'partida-entra', '-');
    location.reload();
  }
}
if (!PRESTADO) {
  const cambio = leer('partida-cambio');
  if (cambio) MOTOR.esperas.push(terminarCambio(cambio).then(v => v && new Promise(() => {})));
  let l = leerLista();
  ACTUAL = l.find(p => p.id === leer('partida')) || null;
  // si las borró todas, no hay ninguna puesta: la pantalla de inicio ofrece crear una
  if (!ACTUAL && (l.length || leer('partidas') === null)) {
    // la primera vez: lo que ya había es la primera partida, y además queda una copia que no se toca más
    // sola: apareció sin que nadie la pidiera. Hasta que se juega no va a la cuenta, y si hay otras no se muestra
    ACTUAL = { id: idNuevo(), nombre: 'Mi mundo', modo: 'libre', dia: 1, jugada: Date.now(), ...(conMundo(juntar()) ? {} : { sola: 1 }) };
    guardarLista((l = [...l, ACTUAL]));
    poner('partida', ACTUAL.id);
    const d = juntar();
    base('readonly', p => p.get('original'))
      .then(q => q || archivar('original', d))
      .catch(() => {});
  }
  if (!cambio && ACTUAL) {
    if (conMundo(juntar())) {
      sessionStorage.removeItem(PRE + 'partida-repuesta');
      archivar(ACTUAL.id, juntar()).catch(() => {});
    }
    else {
      // la partida está puesta pero el navegador no tiene nada: si hay una copia con algo, se la vuelve a poner antes de jugar
      const id = ACTUAL.id,
        marca = PRE + 'partida-repuesta';
      MOTOR.esperas.push(
        traer(id)
          .then(q => {
            if (!conMundo(q?.datos) || sessionStorage.getItem(marca)) return;
            sessionStorage.setItem(marca, '1'); // una sola vez: si el navegador no la guarda, no queda recargando
            trabado = true;
            ponerMundo(q.datos);
            location.reload();
            return new Promise(() => {});
          })
          .catch(() => {}),
      );
    }
  }
}
// de quién es el mundo donde se está jugando, y cómo se juega
let REMOTO = null; // en lo de otro: { prog, sinRuta }
// El dueño puede irse de viaje y su mundo sigue abierto (60-universo.js). lejos: acá no está el dueño. encargo: lo que estoy haciendo ahora lo resuelvo
// yo, que lo hice (los troncos de un árbol, las piedras de una roca). repaso: el dueño volvió y anota lo que pasó; lo que salió de cada cosa ya está
const AUSENTE = { lejos: false, encargo: false, repaso: false },
  decido = () => !AUSENTE.repaso && (!visita() || AUSENTE.encargo);
const progresion = () => (visita() ? !!REMOTO?.prog : ACTUAL?.modo === 'progresion');
