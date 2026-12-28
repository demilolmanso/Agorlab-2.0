// ==================== guardar lo construido en un archivo ====================
// (28/12/2026, pedido de Demián.) Para hacer el juego: él y su novia arman casas en el modo libre, las guardan en un archivo, y de ahí salen las
// de los pueblos y las que aparecen por el mundo. En progresión no está.
// El archivo: { estructura: 1, nombre, autor, medida: [ancho, fondo, pisos], piezas: [[clave, valor], ...] }. Las piezas son las mismas claves
// de siempre, contadas desde el medio (x, z = 0) y con el primer piso en el nivel 0. Si estaba girada, va derecha.
const enTaller = () => !document.body.classList.contains('progre');
// lo que es de una partida y no de una casa
const NO_VA_T = /^progresion:(nave|barco|cuaderno|leno|atado|troncos|hallado|hacha|caja|trampapuesta)$/;
const TALLER = { nombre: '' };
// de claves del mundo a piezas contadas desde el medio
function piezasDeObra(claves) {
  const L = claves.filter(k => 'pashetmdquj'.includes(k[0]) && DATOS.has(k) && !(k[0] === 'm' && NO_VA_T.test(DATOS.get(k)[0]))),
    c = [1e9, 1e9, -1e9, -1e9];
  if (!L.length) return null;
  let n0 = 1e9,
    n1 = -1e9;
  for (const k of L) {
    const v = DATOS.get(k),
      r = lugarDe(k, v),
      n = k[0] === 'm' ? v[1] : k[0] === 'd' ? v[0] : partir(k)[1];
    n0 = Math.min(n0, n);
    n1 = Math.max(n1, n);
    if (r) for (const i of [0, 1]) ((c[i] = Math.min(c[i], r[i])), (c[i + 2] = Math.max(c[i + 2], r[i + 2])));
  }
  // hecha arriba de una loma: baja al suelo. Con sótano queda como está
  const baja = Math.max(0, n0),
    x = Math.round((c[0] + c[2]) / 2),
    z = Math.round((c[1] + c[3]) / 2);
  let m = 0;
  const piezas = L.map(k => {
    let [q, v] = correr(k, structuredClone(DATOS.get(k)), -x, -z);
    if (q[0] === 'm' || q[0] === 'd') q = q[0] + '|' + (q[0] === 'm' ? 'mueble' : 'dibujo') + m++;
    if (baja) [q, v] = subirPieza(q, v, -baja);
    return [q, v];
  });
  return { piezas, medida: [Math.ceil(c[2] - c[0]), Math.ceil(c[3] - c[1]), n1 - n0 + 1] };
}
// la misma pieza, tantos pisos más arriba
function subirPieza(k, v, n) {
  const c = partir(k);
  if (c[0] === 'm') {
    v = v.slice();
    v[1] += n;
    v[3] = +(v[3] + n * H).toFixed(3);
    return [k, v];
  }
  if (c[0] === 'd') return (v = v.slice()), (v[0] += n), [k, v];
  c[1] += n;
  return [c.join('|'), v];
}
function bajarArchivo(nombre, texto) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function guardarObra() {
  const q = piezasDeObra(CARGA && !CARGA.q.piezas ? CARGA.q.claves : [...DATOS.keys()].filter(k => k[0] !== 'g' && k[0] !== 'l' && k[0] !== 'c'));
  if (q && q.medida[0] > 5000) return aviso('Hay casas giradas: guardalas de a una, levantándola primero', 5000);
  if (!q) return aviso('Todavía no hay nada construido para guardar');
  if (Math.max(q.medida[0], q.medida[1]) > 400) return aviso('Hay cosas muy lejos unas de otras: elegí una casa o una zona, y guardá esa', 5000);
  const nombre = TALLER.nombre.trim().slice(0, 40) || 'Casa';
  bajarArchivo((nombre.normalize('NFD').replace(/[^\w -]/g, '').trim() || 'casa') + '.json', JSON.stringify({ estructura: 1, nombre, autor: miNombre(), medida: q.medida, piezas: q.piezas }));
  aviso(`Guardada: ${nombre}. Está en tus descargas`, 4500);
  // la que se había levantado queda donde estaba
  soltarManojo();
}
// lee un archivo de esos. Devuelve la estructura, o null si no lo es
function leerObra(t) {
  try {
    const q = JSON.parse(t);
    if (q?.estructura !== 1 || !Array.isArray(q.piezas) || !q.piezas.length || q.piezas.length > 60000) return null;
    if (!q.piezas.every(o => vale(o) && o[1] && 'pashetmdquj'.includes(o[0][0]))) return null;
    const caja = [1e9, 1e9, -1e9, -1e9];
    for (const o of q.piezas) {
      const r = lugarDe(...o);
      if (r) for (const i of [0, 1]) ((caja[i] = Math.min(caja[i], r[i])), (caja[i + 2] = Math.max(caja[i + 2], r[i + 2])));
    }
    return { nombre: String(q.nombre || 'Casa').slice(0, 40), piezas: q.piezas, caja };
  } catch (_) {
    return null;
  }
}
const ARCHIVO_T = document.createElement('input');
ARCHIVO_T.type = 'file';
ARCHIVO_T.accept = '.json,application/json';
ARCHIVO_T.addEventListener('change', async () => {
  const a = ARCHIVO_T.files[0];
  ARCHIVO_T.value = '';
  if (a) abrirObra(await a.text());
});
function abrirObra(t) {
  const q = leerObra(t);
  if (!q) return aviso('Ese archivo no es una construcción guardada, o le falta algún mod', 4500);
  if (!ED.on) return;
  elegir('mano');
  if (SEL.lleva === 'mueble') SEL.lleva = 'casa';
  TALLER.nombre = q.nombre;
  // en el piso que se está mirando, así también va arriba de una loma
  const n = q.piezas.some(([k]) => k[0] !== 'm' && k[0] !== 'd' && partir(k)[1] < 0) ? 0 : Math.max(0, ED.nivel);
  cargar_({ claves: [], piezas: n ? q.piezas.map(o => subirPieza(...o, n)) : q.piezas, caja: q.caja, id: ++manojos });
  pintarBarra();
}
function filaTaller() {
  if (!enTaller()) return [];
  const f = el('div', 'obF'),
    i = el('input', 'b');
  if (CARGA?.q.piezas) return [];
  i.type = 'text';
  i.maxLength = 40;
  i.placeholder = 'Nombre';
  i.value = TALLER.nombre;
  i.style.width = '170px';
  i.setAttribute('aria-label', 'Nombre de la construcción');
  i.addEventListener('input', () => (TALLER.nombre = i.value));
  f.append(el('span', 't', 'Archivo'), i, el('button', 'b g', CARGA ? 'Guardar esta' : 'Guardar todo lo construido', guardarObra), el('button', 'b', 'Abrir archivo', () => ARCHIVO_T.click()));
  return [f];
}
