// INTERFAZ: la barra de arriba, los avisos, los paneles y la ayuda. Tecla H esconde o muestra todo.
// Da: aviso(texto), limpiar(esconder), MOTOR.estilo, MOTOR.html, MOTOR.boton, MOTOR.panel, MOTOR.seccion, MOTOR.pintar.
MOTOR.pieza('interfaz', ['nucleo']);

const _css = document.createElement('style');
document.head.append(_css);
MOTOR.estilo = css => _css.append(css + '\n');
MOTOR.html = h => {
  const t = document.createElement('template');
  t.innerHTML = h.trim();
  const e = t.content.firstElementChild;
  document.body.append(t.content);
  return e;
};

MOTOR.estilo(`#h{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);color:#fff;background:#05090fb0;padding:8px 12px;border-radius:8px;text-align:center;pointer-events:none;transition:opacity .6s;width:max-content;max-width:90vw}
#t{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;color:#fff;background:#05090fb0;padding:8px 12px;border-radius:8px;box-sizing:border-box;max-width:calc(100vw - 24px)}
body.limpio #t,body.limpio #h{display:none}
[hidden]{display:none!important}
#av{position:fixed;left:50%;top:112px;z-index:2;width:max-content;max-width:92vw;box-sizing:border-box;text-align:center;transform:translateX(-50%);color:#fff;background:#05090fb0;padding:8px 12px;border-radius:8px;pointer-events:none;opacity:0;transition:opacity .5s}#av.si{opacity:1}
.b{font:600 13px system-ui,sans-serif;color:#fff;background:#ffffff26;border:0;border-radius:6px;padding:7px 10px;white-space:nowrap;cursor:pointer}
.b:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}
.b[aria-pressed=true]{background:#ffc56b;color:#1a1206}
.b.g{padding:11px 12px;background:#ffc56b;color:#1a1206}
@media (max-width:560px){#t{flex-wrap:wrap;justify-content:center;width:calc(100vw - 24px)}}
.pn{position:fixed;z-index:3;right:16px;top:50%;transform:translateY(-50%);width:min(312px,calc(100vw - 32px));max-height:calc(100dvh - 32px);box-sizing:border-box;padding:16px;border-radius:10px;background:#0b0f16f2;color:#fff;font-weight:500;line-height:1.45;display:flex;flex-direction:column;gap:12px}
.pn header{display:flex;justify-content:space-between;align-items:center;font-size:16px}.pn p{margin:0;color:#c9d2de}.sec{display:contents}
@media (max-width:560px){.pn{right:16px;top:auto;bottom:16px;transform:none;max-height:56dvh}}
.pn.centro{right:auto;left:50%;top:50%;bottom:auto;transform:translate(-50%,-50%);width:min(320px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;gap:10px}`);

const barra = MOTOR.html('<div id="t"></div>'),
  av = MOTOR.html('<div id="av" role="status"></div>'),
  H = MOTOR.html('<div id="h"></div>');

// ---------- avisos cortos ----------
let avT = 0;
function aviso(t, ms = 3200) {
  clearTimeout(avT);
  av.textContent = t;
  av.classList.add('si');
  avT = setTimeout(() => av.classList.remove('si'), ms);
}

// ---------- esconder y mostrar ----------
function limpiar(v) {
  const on = document.body.classList.toggle('limpio', v);
  if (!MOBILE) {
    if (on) aviso('Tecla H para ver el menú', 2200);
    else {
      clearTimeout(avT);
      av.classList.remove('si');
    }
  } else if (!on) H.style.opacity = 1;
  MOTOR.avisar('limpio', on);
}
MOTOR.tecla('KeyH', () => limpiar());

// ---------- barra ----------
MOTOR.enBarra = (e, orden) => {
  e.dataset.orden = orden;
  barra.insertBefore(e, [...barra.children].find(x => +x.dataset.orden > orden) || null);
  return e;
};
MOTOR.boton = ({ id, texto, orden, tocar, oculto }) => {
  const b = document.createElement('button');
  b.id = id;
  b.className = 'b';
  b.type = 'button';
  b.textContent = texto;
  b.hidden = !!oculto;
  b.addEventListener('click', () => {
    b.blur();
    tocar();
    if (MOBILE) limpiar(true);
  });
  return MOTOR.enBarra(b, orden);
};
MOTOR.boton({ id: 'ho', texto: 'Ocultar', orden: 100, tocar: () => limpiar(true) });

// ---------- paneles: se abre uno por vez ----------
const PANELES = {};
// MOTOR.panel('id', {titulo, tecla, boton, orden, centro, alAbrir, alCerrar}); si ya existe, devuelve el mismo
MOTOR.panel = (id, o = {}) => {
  if (PANELES[id]) return PANELES[id];
  const el = MOTOR.html(
    `<section id="${id}" class="pn${o.centro ? ' centro' : ''}" aria-label="${o.titulo}" hidden><header><b>${o.titulo}</b><button class="b" type="button" data-cerrar>Cerrar</button></header></section>`,
  );
  const p = (PANELES[id] = {
    el,
    secciones: [],
    get abierto() {
      return !el.hidden;
    },
    abrir(dato) {
      if (document.exitPointerLock) document.exitPointerLock();
      for (const k in PANELES) if (k !== id) PANELES[k].cerrar();
      el.hidden = false;
      if (o.alAbrir) o.alAbrir(dato);
      p.pintar();
    },
    cerrar() {
      if (el.hidden) return;
      el.hidden = true;
      if (o.alCerrar) o.alCerrar();
    },
    alternar(dato) {
      p.abierto ? p.cerrar() : p.abrir(dato);
    },
    pintar() {
      for (const s of p.secciones) if (s.pintar) s.pintar();
    },
  });
  el.querySelector('[data-cerrar]').addEventListener('click', () => p.cerrar());
  if (o.tecla) MOTOR.tecla(o.tecla, () => p.alternar());
  if (o.boton) MOTOR.boton({ id: o.boton, texto: o.titulo, orden: o.orden, tocar: () => p.alternar() });
  if (o.alTocarAfuera) cv.addEventListener('pointerdown', () => p.cerrar());
  return p;
};
// un pedazo de panel. Así varias piezas pueden compartir el mismo sin conocerse
MOTOR.seccion = (id, orden, html, pintar) => {
  const p = PANELES[id],
    el = document.createElement('div');
  el.className = 'sec';
  el.innerHTML = html;
  const sig = p.secciones.find(s => s.orden > orden);
  p.el.insertBefore(el, sig ? sig.el : null);
  p.secciones.push({ el, orden, pintar });
  p.secciones.sort((a, b) => a.orden - b.orden);
  return el;
};
MOTOR.pintar = id => PANELES[id] && PANELES[id].pintar();
MOTOR.tecla('Escape', () => {
  for (const k in PANELES) PANELES[k].cerrar();
});

// ---------- ayuda de abajo: la arma con lo que aportó cada pieza ----------
const hide = () => (H.style.opacity = 0);
const pintarAyuda = () => {
  H.textContent = MOTOR.ayudas
    .slice()
    .sort((a, b) => a.orden - b.orden)
    .map(a => (MOBILE ? a.celu : a.compu))
    .map(x => (typeof x === 'function' ? x() : x))
    .filter(Boolean)
    .join(' · ');
};
cv.addEventListener('pointerdown', hide);
MOTOR.cuando('listo', () => {
  pintarAyuda();
  limpiar(true);
  setTimeout(hide, 9000);
});
