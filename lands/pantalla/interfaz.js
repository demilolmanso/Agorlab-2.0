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

// alto real de la pantalla. No se usa "dvh" porque los navegadores de celulares viejos no lo entienden
const medirAlto = () => {
  const w = window.visualViewport;
  document.documentElement.style.setProperty('--alto', Math.round(w ? w.height * w.scale : innerHeight) + 'px');
};
for (const o of [window, window.visualViewport]) if (o) o.addEventListener('resize', medirAlto);
medirAlto();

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
.pn{position:fixed;z-index:3;right:16px;top:50%;transform:translateY(-50%);width:min(312px,calc(100vw - 32px));max-height:calc(var(--alto) - 32px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:16px;border-radius:10px;background:#0b0f16f2;color:#fff;font-weight:500;line-height:1.45;display:flex;flex-direction:column;gap:12px}
.pn header{display:flex;justify-content:space-between;align-items:center;font-size:16px;position:sticky;top:-16px;z-index:1;margin:-16px -16px -8px;padding:16px 16px 8px;background:var(--fondo,#0b0f16)}.pn p{margin:0;color:#c9d2de}.sec{display:contents}
@media (max-width:560px){.pn{right:16px;top:auto;bottom:16px;transform:none;max-height:calc(var(--alto)*.56)}}
.pn.centro{right:auto;left:50%;top:50%;bottom:auto;transform:translate(-50%,-50%);width:min(320px,calc(100vw - 32px));max-height:calc(var(--alto) - 32px);gap:10px}
.pn.mas::after{content:'';flex:none;position:sticky;bottom:-16px;height:40px;margin:-40px -16px -16px;pointer-events:none;background:linear-gradient(#0000,var(--fondo,#0b0f16) 75%)}
.pn.mas::before{content:'';order:1;flex:none;position:sticky;bottom:-8px;z-index:1;align-self:center;width:9px;height:9px;margin:-22px 0 0;box-sizing:border-box;border:solid #ffc56b;border-width:0 2px 2px 0;transform:rotate(45deg);pointer-events:none}`);

// ---------- iconos: dibujados píxel por píxel en una grilla de 11x11, con su sombrita como el texto de Minecraft ----------
const dibujarIcono = filas => {
  let a = '';
  filas.forEach((f, y) => {
    for (let x = 0; x < f.length; x++)
      if (f[x] === '#') {
        let w = 1;
        while (f[x + w] === '#') w++;
        a += `M${x} ${y}h${w}v1h-${w}z`;
        x += w;
      }
  });
  return `<svg viewBox="0 0 13 13" aria-hidden="true"><path d="${a}" transform="translate(1.7 1.7)" fill="#000" fill-opacity=".5"/><path d="${a}" transform="translate(1 1)" fill="currentColor"/></svg>`;
};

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
// con la pieza "telefono", el menú es el celular: MOTOR.menu(esconder)
function limpiar(v) {
  if (MOTOR.menu) return MOTOR.menu(v);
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
// MOTOR.panel('id', {titulo, icono, tecla, boton, orden, centro, alAbrir, alCerrar}); si ya existe, devuelve el mismo
// Con la pieza "telefono" cada panel es una app: "icono" es su dibujo (11 filas de 11) y "orden" su lugar en la fila
MOTOR.panel = (id, o = {}) => {
  if (PANELES[id]) return PANELES[id];
  const el = MOTOR.html(
    `<section id="${id}" class="pn${o.centro ? ' centro' : ''}" aria-label="${o.titulo}" hidden><header><b>${o.titulo}</b><button class="b" type="button" data-cerrar>Cerrar</button></header></section>`,
  );
  const p = (PANELES[id] = {
    el,
    titulo: o.titulo,
    icono: o.icono,
    orden: o.orden ?? 80,
    boton: o.boton,
    secciones: [],
    get abierto() {
      return !el.hidden;
    },
    abrir(dato) {
      if (document.exitPointerLock) document.exitPointerLock();
      for (const k in PANELES) if (k !== id) PANELES[k].cerrar();
      el.hidden = false;
      if (o.alAbrir) o.alAbrir(dato);
      MOTOR.avisar('panel', id, true);
      p.pintar();
    },
    cerrar() {
      if (el.hidden) return;
      el.hidden = true;
      if (o.alCerrar) o.alCerrar();
      MOTOR.avisar('panel', id, false);
    },
    alternar(dato) {
      p.abierto ? p.cerrar() : p.abrir(dato);
    },
    pintar() {
      for (const s of p.secciones) if (s.pintar) s.pintar();
      if (!el.hidden) hayMas();
    },
  });
  // una flechita abajo mientras quede algo sin ver
  const hayMas = () => el.classList.toggle('mas', el.scrollHeight - el.scrollTop - el.clientHeight > 12);
  el.addEventListener('scroll', hayMas, { passive: true });
  addEventListener('resize', hayMas);
  el.querySelector('[data-cerrar]').addEventListener('click', () => p.cerrar());
  if (o.tecla) MOTOR.tecla(o.tecla, () => p.alternar());
  if (o.boton) MOTOR.boton({ id: o.boton, texto: o.titulo, orden: o.orden, tocar: () => p.alternar() });
  if (o.alTocarAfuera) cv.addEventListener('pointerdown', () => p.cerrar());
  return p;
};
// en el celular, tocar afuera cierra lo que esté abierto. Ese toque no salta ni mueve la cámara
addEventListener(
  'pointerdown',
  e => {
    if (!MOBILE || !e.target.closest || e.target.closest('.pn,#t,#bm,#tel')) return;
    const l = Object.values(PANELES).filter(p => p.abierto);
    if (!l.length) return;
    if (e.target === cv) e.stopImmediatePropagation();
    // si estaba escribiendo, el primer toque solo guarda el teclado
    const a = document.activeElement;
    if (a && escribiendo({ target: a })) a.blur();
    else for (const p of l) p.cerrar();
  },
  true,
);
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
