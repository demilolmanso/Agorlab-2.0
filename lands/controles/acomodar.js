// ACOMODAR LOS BOTONES: el que juega en el celular los mueve, los agranda, los hace más transparentes o los esconde, a su gusto.
// Pedido por él el 29/12/2026. Se abre desde Ajustes. No toca los de verdad: muestra copias en su lugar, y al terminar las anota (CTL, en tactil.js).
// Con el teléfono acostado y parado se guardan por separado. Un botón nuevo aparece solo, con lo que diga en lugarTactil.
MOTOR.pieza('acomodar', ['tactil', 'ajustes']);

MOTOR.estilo(`#acC{position:fixed;inset:0;z-index:70;background:#05090fb8;touch-action:none;color:#fff;font:500 13px/1.35 system-ui,sans-serif;user-select:none;-webkit-user-select:none}#acC[hidden]{display:none}
#acC .acB{position:fixed;box-sizing:border-box;touch-action:none;cursor:grab;display:grid;place-items:center;color:#fff;opacity:var(--ver,.85);outline:1.5px dashed #ffffff73;outline-offset:3px}#acC .acB:not(.libre){border-radius:50%}#acC .acB.so{outline:2px solid #ffc56b;z-index:3}#acC .acB.no{opacity:.22}#acC .acB>*{pointer-events:none}#acC .acB.aro{background:#0b0f1640;border:2px solid #ffffff59}#acC svg{display:block;shape-rendering:crispEdges}
body.acomodando #bt button,body.acomodando #peBa,body.acomodando #aro,body.acomodando #coUsa{visibility:hidden}
#acP{position:absolute;left:50%;top:calc(50% - 26px);transform:translate(-50%,-50%);z-index:4;width:min(330px,calc(100vw - 24px));max-height:calc(100dvh - 20px);overflow:auto;box-sizing:border-box;background:#141a24f2;border-radius:14px;padding:12px;display:grid;grid-template-columns:minmax(0,1fr);gap:9px;touch-action:pan-y}
@media (orientation:landscape){#acP{width:min(330px,44vw)}}#acP .f{display:flex;gap:6px}#acP .f .b{flex:1 1 0;min-width:0;white-space:normal;line-height:1.15;min-height:38px;padding:6px 4px;font-size:12px}#acP p{margin:0;color:#c9d2de;font-size:12.5px}#acP label{display:grid;grid-template-columns:86px 1fr;align-items:center;gap:8px}#acP input[type=range]{width:100%;height:28px;margin:0;accent-color:#ffc56b;touch-action:none}#acP [disabled]{opacity:.4}#acP .g{background:#ffc56b;color:#1a1206}#acP b{font-size:14px;color:#ffc56b}#acP .asa{height:18px;margin:-6px 0 -4px;display:grid;place-items:center;touch-action:none;cursor:grab}#acP .asa::after{content:'';width:44px;height:4px;border-radius:2px;background:#ffffff59}`);
const AC_ = MOTOR.html('<div id="acC" role="dialog" aria-label="Acomodar los botones" hidden></div>');
const MOMENTOS = [
  ['pie', 'A pie'],
  ['nave', 'Manejando'],
  ['vuelo', 'Volando'],
  ['construir', 'Construir'],
];
let acT = 'pie',
  acE = null, // el elegido
  acG = null; // copia de CTL mientras se acomoda
const acPanel = document.createElement('div');
acPanel.id = 'acP';
const enMomento = () => [...BOTONES].filter(([, o]) => (o.de || 'pie').split(' ').includes(acT));
const deAhora = id => acG[parado()][id] || deFabrica(id);
const acTama = id => deFabrica(id)[3];
function acPintarBotones() {
  for (const e of AC_.querySelectorAll('.acB')) e.remove();
  for (const [id, o] of enMomento()) {
    const de = document.getElementById(id);
    if (!de) continue;
    const e = document.createElement('div'),
      q = deAhora(id);
    e.className = 'acB reB ' + (o.palanca ? 'aro ' : '') + (o.libre ? 'libre ' : '') + (q[3] >= 54 ? 'gran ' : '') + (q[5] ? 'no ' : '') + (id === acE ? 'so' : '');
    e.dataset.id = id;
    if (o.libre) {
      const k = de.cloneNode(true);
      k.removeAttribute('id');
      k.hidden = false;
      k.className = 'copia ' + (o.clase || '');
      k.style.cssText = 'position:static;transform:none;opacity:1;font-size:1em';
      e.append(k);
      e.style.background = 'none';
      e.style.boxShadow = 'none';
    } else if (!o.palanca) e.innerHTML = (id.startsWith('bac') ? dibujarIcono(ACCIONES.find(a => 'bac' + a.lugar === id)?.icono || ICO.mano) : de.querySelector('svg')?.outerHTML || '') + `<em>${o.nombre || ''}</em>`;
    ponerEn(e, id, q);
    AC_.append(e);
  }
  AC_.append(acPanel);
}
function acPintarPanel() {
  const o = acE && BOTONES.get(acE),
    q = acE && deAhora(acE),
    p = acPanel;
  p.replaceChildren();
  const asa = document.createElement('div');
  asa.className = 'asa';
  asa.title = 'Correr este cartel';
  const fila = (...l) => {
      const f = document.createElement('div');
      f.className = 'f';
      f.append(...l);
      p.append(f);
    },
    boton = (t, fn, clase = '', puesto) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'b ' + clase;
      b.textContent = t;
      if (puesto !== undefined) b.setAttribute('aria-pressed', String(puesto));
      b.addEventListener('click', fn);
      return b;
    },
    barra = (t, min, max, v, fn) => {
      const l = document.createElement('label'),
        r = document.createElement('input');
      Object.assign(r, { type: 'range', min, max, step: 0.02, value: v });
      r.disabled = !acE;
      r.addEventListener('input', () => fn(+r.value));
      l.append(t, r);
      p.append(l);
    };
  p.append(asa);
  const hay = MOMENTOS.filter(([m]) => [...BOTONES].some(([id, o]) => (o.de || 'pie').split(' ').includes(m) && document.getElementById(id)));
  fila(...hay.map(([m, t]) => boton(t, () => ((acT = m), (acE = null), acPintar()), '', m === acT)));
  const t = document.createElement('p');
  t.innerHTML = acE ? `<b>${o.palanca ? 'La palanca' : o.nombre}</b>` : 'Arrastrá cualquier botón para moverlo. Tocá uno para cambiarle el tamaño.';
  p.append(t);
  const cambia = f => {
    const v = deAhora(acE).slice();
    f(v);
    acG[parado()][acE] = v;
    const e = AC_.querySelector(`.acB[data-id="${acE}"]`);
    ponerEn(e, acE, v);
    e.classList.toggle('no', !!v[5]);
  };
  barra('Tamaño', 0.6, 1.8, acE ? q[3] / acTama(acE) : 1, k => cambia(v => (v[3] = +(acTama(acE) * k).toFixed(1))));
  barra('Se ve', 0.15, 1, acE ? q[4] || AJ.ver : AJ.ver, k => cambia(v => (v[4] = k)));
  const esc = boton(q?.[5] ? 'Mostrar' : 'Esconder', () => (cambia(v => (v[5] = v[5] ? 0 : 1)), acPintarPanel())),
    uno = boton('Como estaba', () => (delete acG[parado()][acE], acPintar()));
  esc.disabled = !acE || !!o.firme || !!o.palanca;
  uno.disabled = !acE;
  fila(
    esc,
    uno,
    boton('Todos como estaban', () => ((acG[parado()] = {}), (acE = null), acPintar())),
    boton('Listo', () => acCerrar(), 'g'),
  );
}
const acPintar = () => (acPintarBotones(), acPintarPanel());
function acAbrir() {
  MOTOR.menu ? MOTOR.menu(true) : limpiar(true);
  acG = structuredClone(CTL);
  acE = null;
  acT = document.body.classList.contains('obra') ? 'construir' : 'pie';
  acPanel.style.cssText = '';
  AC_.hidden = false;
  document.body.classList.add('acomodando');
  acPintar();
}
function acCerrar() {
  if (AC_.hidden) return;
  CTL = acG;
  poner('controles', JSON.stringify(CTL));
  AC_.hidden = true;
  document.body.classList.remove('acomodando');
  acomodarTodo();
  aviso('Botones guardados', 1800);
}
// de dónde quedó en la pantalla a la esquina que tenga más cerca: así aguanta que cambie el tamaño de la pantalla
function acAnotar(e) {
  const r = e.getBoundingClientRect(),
    id = e.dataset.id,
    v = deAhora(id).slice(),
    s = getComputedStyle(AC_ZONA),
    [st, sr, sb, sl] = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].map(k => parseFloat(s[k]) || 0),
    cx = (r.left + r.right) / 2,
    cy = (r.top + r.bottom) / 2,
    medio = BOTONES.get(id).libre && Math.abs(cx - innerWidth / 2) < innerWidth * 0.17,
    fila = cy > innerHeight * 0.42 ? 'b' : 't',
    der = cx > innerWidth / 2;
  v[2] = (fila === 'b' ? innerHeight - r.bottom - sb - 8 : r.top - st - 8) / AJ.tam;
  if (medio) {
    v[0] = fila + 'c';
    v[1] = ((AJ.zur ? -1 : 1) * (cx - innerWidth / 2)) / AJ.tam;
  } else {
    v[0] = fila + (der !== !!AJ.zur ? 'r' : 'l');
    v[1] = (der ? innerWidth - r.right - sr - 8 : r.left - sl - 8) / AJ.tam;
  }
  v[1] = +v[1].toFixed(1);
  v[2] = +v[2].toFixed(1);
  acG[parado()][id] = v;
  ponerEn(e, id, v);
}
const AC_ZONA = MOTOR.html('<i style="position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)"></i>');
let acD = null;
AC_.addEventListener('pointerdown', e => {
  e.stopPropagation();
  const asa = e.target.closest('.asa'),
    q = asa ? acPanel : e.target.closest('.acB');
  if (!q || acD) return;
  const r = q.getBoundingClientRect();
  acD = { id: e.pointerId, q, asa: !!asa, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, x: e.clientX, y: e.clientY, va: false };
  if (asa) return;
  acE = q.dataset.id;
  for (const b of AC_.querySelectorAll('.acB')) b.classList.toggle('so', b === q);
  acPintarPanel();
});
addEventListener(
  'pointermove',
  e => {
    if (!acD || e.pointerId !== acD.id) return;
    e.stopPropagation();
    if (!acD.va && Math.hypot(e.clientX - acD.x, e.clientY - acD.y) < 5) return;
    acD.va = true;
    const s = acD.q.style;
    s.right = s.bottom = 'auto';
    s.transform = 'none';
    s.left = clamp(e.clientX - acD.dx, 2, innerWidth - acD.w - 2) + 'px';
    s.top = clamp(e.clientY - acD.dy, 2, innerHeight - acD.h - 2) + 'px';
    if (!acD.asa) acPanel.style.opacity = 0.25;
  },
  true,
);
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(
    n,
    e => {
      if (!acD || e.pointerId !== acD.id) return;
      const d = acD;
      acD = null;
      acPanel.style.opacity = '';
      if (d.va && !d.asa) acAnotar(d.q);
    },
    true,
  );
for (const n of ['touchstart', 'touchmove', 'click']) AC_.addEventListener(n, e => e.stopPropagation(), { passive: true });
addEventListener('resize', () => AC_.hidden || ((acE = null), acPintar()));
MOTOR.acomodarBotones = acAbrir;
if (MOBILE) {
  const s = MOTOR.seccion('aj', 5, '<button id="acAb" class="b g" type="button" style="width:100%;min-height:44px">Acomodar los botones</button>');
  s.querySelector('#acAb').addEventListener('click', () => acAbrir());
}
