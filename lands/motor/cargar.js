// Carga las piezas que pide juego/juego.js, en orden. No es una pieza: lo llama index.html.
// la barrita de la pantalla de carga: las piezas son la mitad, lo demás la otra
let avance = 0;
const avanza = k => {
  const b = document.getElementById('cargaB');
  if (b && k > avance) b.style.transform = 'scaleX(' + (avance = k) + ')';
};
// De paso, va bajando las partes del juego que están en mods/, así llegan antes. JUEGO.trae: la promesa de [{ id, t, h }]
JUEGO.trae = (async () => {
  const pedir = async (u, o) => {
    const r = await fetch(u, o);
    if (!r.ok) throw new Error(u);
    return r;
  };
  let lista = [];
  try {
    const corte = new AbortController();
    setTimeout(() => corte.abort(), 5000);
    lista = await (await pedir('mods/lista.json', { cache: 'no-cache', signal: corte.signal })).json();
  } catch (_) {} // sin la lista se usa lo que tenga guardado el navegador
  return Promise.all(
    JUEGO.partes.map(async id => {
      const q = lista.find(m => m.id === id),
        u = 'mods/' + id + '.landsmod' + (q ? '?v=' + q.h.slice(0, 12) : ''),
        // si falla, una vez más
        r = await pedir(u).catch(() => new Promise(ok => setTimeout(ok, 800)).then(() => pedir(u)));
      return { id, h: q && q.h, t: await r.text() };
    }),
  );
})();
// si algo no anda, que no quede cargando para siempre
const noCarga = t => {
  const c = document.querySelector('#carga div');
  if (!c || c.querySelector('p')) return;
  const p = document.createElement('p'),
    b = document.createElement('button');
  p.textContent = t;
  b.textContent = 'Probar de nuevo';
  b.onclick = () => location.reload();
  c.append(p, b);
};
JUEGO.trae.then(
  () => avanza(0.9),
  () => noCarga('No pude traer el juego. Fijate si tenés internet.'),
);
setTimeout(() => noCarga('Está tardando más de lo normal.'), 40000);
JUEGO.piezas.forEach((p, i) =>
  document.write(
    `<script src="${p}.js"><\/script>` +
      (i % 6 ? '' : `<script>avanza(${((0.7 * (i + 1)) / JUEGO.piezas.length).toFixed(2)})<\/script>`),
  ),
);
