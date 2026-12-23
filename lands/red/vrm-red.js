// VRM EN LÍNEA: que cada uno vea el personaje VRM de los demás.
MOTOR.pieza('vrm-red', ['vrm-guardarropa', 'red']);

// Cada uno avisa qué personaje lleva. Los datos van siempre entre el que creó la partida y cada uno: el que no lo tiene lo pide,
// el que creó la partida se lo consigue si hace falta, y queda guardado para la próxima.
const TROZOV = 9000, // bytes por mensaje
  POCO = 48000; // cuánto se deja esperando en el cable: así no se traba lo demás
const colas = new Map(), // conexión → [{id, d, i, n}]
  esperan = new Map(), // id → números de jugador que me lo pidieron y todavía no tengo
  llegan = new Map(); // id → lo que va llegando
const anunciar = () => {
  if (NET.on) enviar(['vrm', JUG[0].vrmQ || '']);
};
MOTOR.cuando('conectado', anunciar);
MOTOR.cuando('bienvenida', (mandarle, id) => {
  mandarle(['vrm', JUG[0].vrmQ || '']);
  for (const j of JUG) if (j.red && j.id !== id && j.vrmQ) mandarle(['@', j.id, ['vrm', j.vrmQ]]);
});
MOTOR.cuando('red', () => {
  if (NET.on) return;
  colas.clear();
  esperan.clear();
  llegan.clear();
});
const cable = de => (NET.host ? NET.cs.get(de) : NET.c);
const mandarA = (de, m) => {
  const c = cable(de);
  try {
    if (c && c.open) c.send(JSON.stringify(m));
  } catch (_) {}
};
async function mostrar(j) {
  const id = j.vrmQ;
  try {
    const m = await ponerVRM(j, id),
      f = FICHAS.find(x => x.id === id);
    if (m && f) guardarFicha(Object.assign({}, f, { uso: Date.now() }));
  } catch (e) {
    if (typeof e !== 'string') console.error(e);
  }
}
const tengo = id => enMemoria.has(id) || FICHAS.some(f => f.id === id);
// de: a quién pedírselo (los que no crearon la partida, siempre al que la creó)
function pedirVRM(id, de) {
  const L = llegan.get(id);
  if (L && performance.now() - L.t < 12000) return;
  if (L && L.veces > 4) return;
  llegan.set(id, { de: NET.host ? de : 0, n: 0, va: 0, p: [], t: performance.now(), veces: L ? L.veces + 1 : 1 });
  mandarA(NET.host ? de : 0, ['vrm?', id]);
}
MOTOR.mensaje('vrm', async (m, de) => {
  const j = entra(de),
    id = m[1];
  if (!j || (id !== '' && !idBien(id))) return;
  if (!id) {
    sacarVRM(j);
    limpiarModelos();
    return;
  }
  if (j.vrmQ === id && j.vrm) return;
  if (j.vrm) sacarVRM(j);
  j.vrmQ = id;
  await listas;
  if (j.vrmQ !== id) return;
  if (tengo(id)) mostrar(j);
  else pedirVRM(id, de);
});
async function servirVRM(id, de) {
  const c = cable(de),
    d = c && (await datosDe(id));
  if (!d) return;
  const l = colas.get(c) || [];
  if (l.some(x => x.id === id)) return;
  l.push({ id, d, i: 0, n: Math.ceil(d.length / TROZOV) });
  colas.set(c, l);
}
MOTOR.mensaje(
  'vrm?',
  async (m, de) => {
    const id = m[1];
    if (!idBien(id)) return;
    await listas;
    if (tengo(id)) return servirVRM(id, de);
    if (!NET.host) return;
    // no lo tengo yo tampoco: se lo pido al que lo lleva puesto y después lo reparto
    const j = JUG.find(x => x.red && x.vrmQ === id && x.id !== de);
    if (!j) return;
    if (!esperan.has(id)) esperan.set(id, new Set());
    esperan.get(id).add(de);
    pedirVRM(id, j.id);
  },
  { soloCentro: true },
);
MOTOR.cuando('cuadro', () => {
  for (const [c, l] of colas) {
    if (!c.open) {
      colas.delete(c);
      continue;
    }
    const w = c.dataChannel,
      x = l[0];
    for (let k = 0; x && x.i < x.n && k < (w ? 16 : 1) && !(w && w.bufferedAmount > POCO); k++, x.i++) {
      let s = '';
      const b = x.d.subarray(x.i * TROZOV, (x.i + 1) * TROZOV);
      for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
      try {
        c.send(JSON.stringify(['vrmd', x.id, x.i, x.n, btoa(s)]));
      } catch (_) {
        break;
      }
    }
    if (x && x.i >= x.n) l.shift();
    if (!l.length) colas.delete(c);
  }
  // si uno se quedó a mitad de camino, se vuelve a pedir
  for (const [id, L] of llegan) {
    if (performance.now() - L.t < 12000) continue;
    const j = JUG.find(x => x.red && x.vrmQ === id);
    if (!j || L.veces > 4) llegan.delete(id);
    else pedirVRM(id, j.id);
  }
});
MOTOR.mensaje(
  'vrmd',
  async (m, de) => {
    const [, id, i, n, t] = m,
      L = llegan.get(id);
    if (!L || L.de !== de || !Number.isInteger(n) || n < 1 || n > TOPE_COCIDO / TROZOV || i !== L.va || (L.n && L.n !== n))
      return;
    if (typeof t !== 'string' || t.length > 12400) return;
    L.n = n;
    L.va++;
    L.t = performance.now();
    const s = atob(t),
      b = new Uint8Array(s.length);
    for (let k = 0; k < s.length; k++) b[k] = s.charCodeAt(k);
    L.p.push(b);
    const j = JUG.find(x => x.red && x.vrmQ === id);
    if (i === 0 && n > 60 && j) aviso('Llegando el personaje de ' + quien(j) + '…', 2500);
    if (L.va < n) return;
    llegan.delete(id);
    const d = new Uint8Array(L.p.reduce((a, x) => a + x.length, 0));
    let p = 0;
    for (const x of L.p) {
      d.set(x, p);
      p += x.length;
    }
    if (huellaV(d) !== id) return console.warn('Un personaje VRM llegó roto');
    enMemoria.set(id, d);
    let q;
    try {
      q = await modelo(id);
    } catch (e) {
      enMemoria.delete(id);
      return console.warn('Un personaje VRM no se pudo abrir', e);
    }
    if (await guardarFicha({ id, n: q.n, autor: q.c.autor, foto: '', mia: 0, uso: Date.now(), peso: d.length }, d))
      enMemoria.delete(id);
    for (const x of JUG) if (x.red && x.vrmQ === id) mostrar(x);
    for (const x of esperan.get(id) || []) servirVRM(id, x);
    esperan.delete(id);
  },
  { soloCentro: true },
);
