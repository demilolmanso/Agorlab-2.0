// CARPETA: los mods que vienen con el juego (carpeta mods/). Es una sección de la app Mods: se activan y se apagan de un toque,
// sin bajar ni subir archivos. Ponerse al día es cosa de motor/mods, al abrir.
MOTOR.pieza('carpeta', ['mods']);

const CARP = { haciendo: '', dicho: '' };
const carpMio = id => MODS.mios.find(x => leerMod(x.t).id === id);
// ese y los que necesita, si faltan o están apagados
function carpConLosSuyos(m, ya = new Map()) {
  if (ya.has(m.id)) return ya;
  ya.set(m.id, m);
  for (const n of m.necesita || []) {
    const q = CARPETA.lista.find(x => x.id === n),
      x = carpMio(n);
    if (q && !(x && x.on)) carpConLosSuyos(q, ya);
  }
  return ya;
}
async function carpActivar(m) {
  if (CARP.haciendo) return;
  CARP.dicho = '';
  try {
    if (m.motor > MOTOR.version) throw new Error('"' + m.nombre + '" necesita una versión más nueva del juego.');
    const textos = [];
    for (const q of carpConLosSuyos(m).values()) {
      CARP.haciendo = 'Activando ' + q.nombre + '…';
      MOTOR.pintar('mods');
      const x = carpMio(q.id);
      // si ya lo tiene, y no es más viejo, se prende el suyo
      textos.push(x && !masNueva(q.version, leerMod(x.t).version) ? x.t : await bajarDeCarpeta(q));
    }
    await agregarMods(textos);
  } catch (e) {
    CARP.dicho = e instanceof TypeError ? 'No pude bajarlo. Fijate si tenés internet.' : e.message;
  }
  CARP.haciendo = '';
  MOTOR.pintar('mods');
}
MOTOR.estilo(
  '#carp{display:flex;flex-direction:column;gap:8px}#carp[hidden]{display:none}#carp>div{display:flex;flex-direction:column;gap:8px}',
);
MOTOR.seccion(
  'mods',
  5,
  '<div id="carp" hidden><b>Mods de Lands</b><p id="carpw" role="status" hidden></p><div id="carpl"></div></div>',
  () => {
    // los que ya están puestos se ven abajo, con los demás
    const faltan = (CARPETA.lista || []).filter(m => {
        const x = carpMio(m.id);
        return !(x && x.on) && !MOTOR.tiene(m.id);
      }),
      dicho =
        CARP.haciendo || CARP.dicho || (CARPETA.nuevos.length ? 'Se actualizaron solos: ' + CARPETA.nuevos.join(', ') + '.' : '');
    $('carp').hidden = !!MODS.oferta || !(faltan.length || dicho);
    $('carpw').textContent = dicho;
    $('carpw').hidden = !dicho;
    const l = $('carpl');
    l.textContent = '';
    for (const m of faltan) {
      const e = document.createElement('div'),
        n = document.createElement('b'),
        d = document.createElement('div'),
        b = boton('Activar', () => carpActivar(m), 'b g');
      e.className = 'mo';
      n.textContent = m.nombre;
      b.disabled = !!CARP.haciendo;
      d.append(b);
      e.append(
        n,
        parrafo((m.descripcion ? m.descripcion + ' ' : '') + 'Versión ' + m.version + (m.autor ? ', de ' + m.autor : '') + '.'),
        d,
      );
      l.append(e);
    }
  },
);
MOTOR.cuando('panel', (id, abierto) => {
  if (id === 'mods' && abierto && !CARPETA.lista) traerCarpeta().then(() => MOTOR.pintar('mods'));
});
