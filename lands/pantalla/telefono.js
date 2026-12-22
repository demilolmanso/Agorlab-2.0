// TELÉFONO: el celular del juego. Todos los menús viven adentro: cada panel (MOTOR.panel) es una app. Tecla H.
// En la compu es un aparato 3D en tus manos: abrirlo pasa a primera persona y las apps se proyectan sobre su pantalla.
// En el celular de verdad ocupa casi toda la pantalla. Los demás te ven sosteniéndolo.
// Si se saca, vuelven la barra de arriba y los paneles sueltos.
MOTOR.pieza('telefono', ['interfaz', 'hora', 'piel', 'camara', 'sostener']);

MOTOR.estilo(`#tel{--fondo:#101b2c;--borde:#26395a;--hondo:#0b1422;--luz:#ffc56b;--fila:58px;position:fixed;z-index:4;left:0;top:0;width:773px;height:400px;transform-origin:0 0;visibility:hidden;color:#eef2f6;font-weight:500}
#tp{position:absolute;inset:0;display:flex;overflow:hidden;background:var(--fondo)}
#tl{flex:none;width:var(--fila);box-sizing:border-box;padding:8px 0;display:flex;flex-direction:column;align-items:center;gap:5px;overflow:auto;scrollbar-width:none;background:var(--hondo)}#tl::-webkit-scrollbar{display:none}
#tl button{flex:none;width:40px;height:40px;padding:0;border:0;display:grid;place-items:center;color:#16202f;background:#f4f5f1;box-shadow:inset 0 3px 0 #fff,inset 0 -5px 0 #a9b0b8;cursor:pointer;touch-action:pan-x pan-y;-webkit-tap-highlight-color:transparent}
#tl button:hover{background:#fff}#tl button[aria-current=true]{background:var(--luz);box-shadow:inset 0 3px 0 #ffe0ad,inset 0 -5px 0 #ff7a14}#tl button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#tl svg{width:26px;height:26px;margin-top:-2px;shape-rendering:crispEdges}#tl svg path:first-child{display:none}
#ta{position:relative;flex:1;min-width:0}
#tel .pn{overflow-x:hidden;position:absolute;inset:0;z-index:auto;transform:none;width:auto;max-height:none;border-radius:0;background:var(--fondo);padding:14px 16px 16px;gap:12px;scrollbar-width:thin;scrollbar-color:var(--borde) transparent}
#tel .pn header{top:-14px;margin:-14px -16px -6px;padding:10px 12px 8px 16px}#tel .pn header b{font-size:17px}
#tel .pn .b{border-radius:0;background:var(--borde);box-shadow:inset 0 2px 0 #36507c,inset 0 -3px 0 #16233a}#tel .pn .b:hover{background:#2d456d}#tel .pn .b.g,#tel .pn .b[aria-pressed=true]{background:var(--luz);color:#1a1206;box-shadow:inset 0 2px 0 #ffe0ad,inset 0 -3px 0 #ff7a14}
#tel .pn input[type=text]{border-radius:0;border:0;background:var(--hondo);box-shadow:inset 0 2px 0 #060b14}
#tel #al input[type=range],#ini #hr{appearance:none;-webkit-appearance:none;background:linear-gradient(var(--hondo),var(--hondo)) center/100% 10px no-repeat}#tel input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:24px;border:0;background:var(--luz);box-shadow:inset 0 3px 0 #ffe0ad,inset 0 -4px 0 #ff7a14}#tel input[type=range]::-moz-range-thumb{width:16px;height:24px;border:0;border-radius:0;background:var(--luz);box-shadow:inset 0 3px 0 #ffe0ad,inset 0 -4px 0 #ff7a14}
#tel .ck input{appearance:none;-webkit-appearance:none;width:24px;height:24px;background:var(--hondo);box-shadow:inset 0 0 0 2px #4a6592}#tel .ck input:checked{background:var(--luz);box-shadow:inset 0 3px 0 #ffe0ad,inset 0 -3px 0 #ff7a14,inset 0 0 0 7px var(--luz),inset 0 0 0 24px #1a1206}
#tel .pn.mas::before,#tel .pn.mas::after{display:none}#ta.mas::after{content:'';position:absolute;z-index:2;left:0;right:0;bottom:0;height:40px;pointer-events:none;background:linear-gradient(#0000,var(--fondo) 75%)}#ta.mas::before{content:'';position:absolute;z-index:3;left:50%;bottom:9px;width:9px;height:9px;margin-left:-5px;box-sizing:border-box;border:solid var(--luz);border-width:0 2px 2px 0;transform:rotate(45deg);pointer-events:none}
#tel.sale .pn.ult[hidden]{display:flex!important}
#tel #al{overflow:visible;flex:none;gap:14px 24px}#tel #sg{overflow:visible;flex:none;grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}#tel .cb,#tel .cx{border-radius:0}#tel #pq,#tel #pj span{border-radius:0}
#tel.ancho #al{display:grid;grid-template-columns:1fr 1fr;align-items:start}#tel.ancho #ar{align-self:end}
#tel.ancho #p2{display:grid;grid-template-columns:1fr 1fr;align-items:start;align-content:start;gap:12px 20px}#tel.ancho #p2 header{grid-column:1/-1}#tel.ancho #p2 .sec.der{grid-column:2;grid-row:2/span var(--izq,1)}#tel.ancho #p2 .sec{grid-column:1;display:flex;flex-direction:column;gap:10px;min-width:0}#tel .sec.nada{display:none!important}
/* inicio: el fondo es Lands a esta hora */
#tel #ini{padding:0;gap:0;overflow:hidden;background:#000}#tel #ini header{position:absolute;right:0;top:0;margin:0;padding:10px 12px;background:none}#tel #ini header b{display:none}
#tel #ini header .b,#tel #ini .ac .b{background:#0b1422b8;box-shadow:none}#tel #ini .ac .b[aria-pressed=true]{background:var(--luz)}
#ini .sec{display:contents}#fo{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#re{position:relative;margin:auto auto 0;padding-top:26px;width:min(62%,270px)}#re svg{display:block;width:100%;height:auto;shape-rendering:crispEdges}
#ini .ac{position:relative;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin:auto 0 0;padding:10px 14px 14px}#ini .ac #hr{flex:1 1 150px;width:auto;height:32px;margin:0;touch-action:none}#ini .ac p{flex-basis:100%;text-align:center;color:#fff;text-shadow:0 1px 0 #000}
#tel #ini .ac>*{order:0}#ini #hr{background:linear-gradient(#e8eef59c,#e8eef59c) center/100% 6px no-repeat}
#cl{display:grid;gap:8px 24px;margin:0;padding:0;list-style:none;color:#dfe5ec}#tel.ancho #cl{grid-template-columns:1fr 1fr}
/* en el celular de verdad: sin marco ni manos, y con un pedazo de juego a la vista para cerrar tocando afuera.
   La opacidad casi entera es a propósito: si fuera opaco del todo, el navegador deja de pintar el juego de atrás */
body.tactil #tel{opacity:.999;visibility:visible;transition:transform .2s cubic-bezier(.2,.8,.3,1),visibility 0s}
body.tactil #tel{--fila:60px;left:0;top:0;bottom:0;right:calc(12px + 100px*var(--tam,1) + env(safe-area-inset-right));width:auto;height:auto;margin:0}body.tactil #tel:not(.si){transform:translateX(-100%);visibility:hidden;transition:transform .16s ease-in,visibility 0s .16s}
body.tactil #tp{padding-left:env(safe-area-inset-left)}body.tactil #tl button{width:44px;height:44px}
body.tactil.zurdo #tel{left:calc(12px + 100px*var(--tam,1) + env(safe-area-inset-left));right:0}body.tactil.zurdo #tel:not(.si){transform:translateX(100%)}
body.tactil.con-tel.ajustando #bt button{visibility:visible}
@media (orientation:portrait){body.tactil #tl::before,body.tactil #tl::after{content:'';order:-1;margin-left:auto}body.tactil #tl::after{order:999}body.tactil #tel,body.tactil.zurdo #tel{left:0;right:0;top:calc(62px*var(--tam,1) + env(safe-area-inset-top))}body.tactil #tel:not(.si),body.tactil.zurdo #tel:not(.si){transform:translateY(100%)}body.tactil #tp{flex-direction:column-reverse}body.tactil #tl{width:auto;flex-direction:row;padding:8px 8px calc(8px + env(safe-area-inset-bottom))}}
@media (prefers-reduced-motion:reduce){body.tactil #tel,body.tactil #tel:not(.si){transition:none}}`);

const tel = MOTOR.html(
  `<aside id="tel" aria-label="Celular"><div id="tp"><nav id="tl" aria-label="Apps"></nav><div id="ta"></div></div></aside>`,
);
document.body.classList.add('con-tel', 'limpio');
const tl = $('tl'),
  ta = $('ta'),
  telAbierto = () => tel.classList.contains('si');

// ---------- app de inicio: la hora, y los botones sueltos que hayan puesto las piezas ----------
const inicio = MOTOR.panel('ini', {
  titulo: 'Inicio',
  orden: 0,
  icono: [
    '.....#.....',
    '....###....',
    '...#####...',
    '..#######..',
    '.#########.',
    '###########',
    '.#########.',
    '.###...###.',
    '.###...###.',
    '.###...###.',
    '...........',
  ],
});
const secIni = MOTOR.seccion(
  'ini',
  10,
  '<canvas id="fo" width="156" height="100" aria-hidden="true"></canvas><div id="re" role="img"></div><div class="ac"><p hidden>La hora la maneja quien creó la partida</p></div>',
  () => {
    horaVista = '';
    pintarInicio();
  },
);
const accesos = secIni.querySelector('.ac'),
  avisoHora = accesos.firstChild;
// lo que estaba en la barra se muda acá. Los botones que abrían paneles ya no hacen falta: están en la fila de apps
const mudar = e => {
  if (e === hv || e.id === 'ho' || Object.values(PANELES).some(p => p.boton === e.id)) return e;
  const o = +e.dataset.orden;
  accesos.insertBefore(e, [...accesos.children].find(x => +x.dataset.orden > o) || null);
  return e;
};
MOTOR.enBarra = (e, orden) => {
  e.dataset.orden = orden;
  return mudar(e);
};
for (const e of [...barra.children]) mudar(e);
const verPermiso = () => (avisoHora.hidden = !hr.disabled);
new MutationObserver(verPermiso).observe(hr, { attributes: true, attributeFilter: ['disabled'] });

// números de 5x7
const NUM =
  '01110100011001110101110011000101110 00100011000010000100001000010001110 01110100010000100010001000100011111 11111000100010000010000011000101110 00010001100101010010111110001000010 11111100001111000001000011000101110 00110010001000011110100011000101110 11111000010001000100010000100001000 01110100011000101110100011000101110 01110100011000101111000010001001100'.split(
    ' ',
  );
let horaVista = '';
function pintarInicio() {
  const t = hv.textContent;
  if (t === horaVista || !inicio.abierto) return;
  horaVista = t;
  let d = '',
    x = 0;
  for (const c of t) {
    if (c === ':') {
      d += `M${x} 2h1v1h-1zM${x} 4h1v1h-1z`;
      x += 2;
      continue;
    }
    [...NUM[c]].forEach((b, i) => {
      if (b === '1') d += `M${x + (i % 5)} ${(i / 5) | 0}h1v1h-1z`;
    });
    x += 6;
  }
  $('re').innerHTML =
    `<svg viewBox="0 0 26.5 7.5"><path d="${d}" transform="translate(.5 .5)" fill="#000" fill-opacity=".35"/><path d="${d}" fill="#fff"/></svg>`;
  $('re').setAttribute('aria-label', 'Son las ' + t);
  fondo();
}
const azar = (x, y) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// Lands en miniatura: el cielo sale de los mismos colores que el de verdad
function fondo() {
  const c = $('fo'),
    g = c.getContext('2d'),
    W = c.width,
    A = c.height,
    y0 = Math.round(A * 0.68),
    im = g.createImageData(W, A),
    p = im.data,
    noche = NIGHT,
    el = Math.asin(clamp(LD[1], -1, 1)),
    sx = W * (0.5 - 0.42 * Math.cos(((HOUR + (SUN[1] > -0.06 ? 0 : 12) - 6) / 12) * Math.PI)),
    sy = y0 - 6 - (Math.max(el, 0) / 1.1) * (y0 - 20),
    luz = [0, 1, 2].map(i => Math.min(1.1, AMB[i] + SUNC[i] * 0.8));
  const pinta = (i, r, v, b) => {
      p[i] = r * 255;
      p[i + 1] = v * 255;
      p[i + 2] = b * 255;
      p[i + 3] = 255;
    },
    [l0, l1, l2] = luz,
    b0 = Math.min(1, VF[0]),
    b1 = Math.min(1, VF[1]),
    b2 = Math.min(1, VF[2]);
  for (let y = 0; y < A; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (y < y0) {
        const tr = ((x & 1) * 2 + (y & 1) * (3 - (x & 1) * 2)) / 4 - 0.375, // tramado
          ex = x - sx,
          ey = y - sy;
        if (ex * ex + ey * ey < 30) {
          noche > 0.5 ? pinta(i, 0.86, 0.86, 0.86) : pinta(i, 1, 0.95, 0.78);
          continue;
        }
        const k = clamp(Math.round((y / y0) * 9 + tr) / 9, 0, 1) ** 2,
          ha = Math.max(0, 1 - Math.sqrt(ex * ex * 0.384 + ey * ey) / 78) * (1 - noche),
          h = Math.max(0, Math.round(ha * ha * 9 + tr) / 9) * 0.95,
          s = noche > 0.4 && y < y0 - 8 && azar(x, y) > 0.994 ? 0.6 * noche : 0,
          q0 = TOP[0] + (HOR[0] - TOP[0]) * k,
          q1 = TOP[1] + (HOR[1] - TOP[1]) * k,
          q2 = TOP[2] + (HOR[2] - TOP[2]) * k;
        pinta(i, q0 + (b0 - q0) * h + s, q1 + (b1 - q1) * h + s, q2 + (b2 - q2) * h + s);
      } else {
        const d = (y - y0 + 0.5) / (A - y0),
          m = 3 + d * W * 0.4,
          dx = Math.abs(x - W / 2);
        if (dx < 0.4 + d * 1.8 && ((1 / (d + 0.12)) * 2.2) % 1 < 0.5) pinta(i, 0.78 * l0, 0.75 * l1, 0.68 * l2);
        else if (dx < m) pinta(i, 0.24 * l0, 0.24 * l1, 0.25 * l2);
        else if (dx < m + 1 + d * 5) pinta(i, 0.4 * l0, 0.34 * l1, 0.25 * l2);
        else if (azar(x, y) < 0.3) pinta(i, 0.3 * l0, 0.42 * l1, 0.15 * l2);
        else pinta(i, 0.25 * l0, 0.37 * l1, 0.12 * l2);
      }
    }
  g.putImageData(im, 0, 0);
}

// ---------- app de controles: la ayuda que fueron sumando las piezas ----------
MOTOR.panel('cot', {
  titulo: 'Controles',
  orden: 90,
  icono: [
    '...........',
    '..##...##..',
    '.#########.',
    '##.#####.##',
    '#...###...#',
    '##.#####.##',
    '###########',
    '####...####',
    '###.....###',
    '.#.......#.',
    '...........',
  ],
});
MOTOR.ayuda(5, 'H saca y guarda el celular', '');
MOTOR.seccion('cot', 10, '<ul id="cl"></ul>', () => {
  const l = $('cl');
  l.textContent = '';
  for (const a of MOTOR.ayudas.slice().sort((a, b) => a.orden - b.orden)) {
    let t = MOBILE ? a.celu : a.compu;
    if (typeof t === 'function') t = t();
    if (!t) continue;
    const e = document.createElement('li');
    e.textContent = t;
    l.append(e);
  }
});

// ---------- cada panel es una app ----------
const GENERICO = Array(11).fill('.#########.');
function instalar(id) {
  const p = PANELES[id];
  if (p.app) return;
  ta.append(p.el);
  const b = (p.app = document.createElement('button'));
  b.type = 'button';
  b.title = p.titulo;
  b.setAttribute('aria-label', p.titulo);
  b.innerHTML = dibujarIcono(p.icono || GENERICO);
  b.style.order = p.orden;
  b.addEventListener('click', () => {
    b.blur();
    if (!p.abierto) p.abrir();
  });
  tl.append(b);
}
for (const id in PANELES) instalar(id);
MOTOR.cuando('listo', () => Object.keys(PANELES).forEach(instalar), 95);

let ultima = null;
MOTOR.cuando('panel', (id, on) => {
  if (!PANELES[id].app) instalar(id);
  const p = PANELES[id];
  if (on) {
    if (ultima && ultima !== p) ultima.el.classList.remove('ult');
    ultima = p;
    p.el.classList.add('ult');
    p.el.scrollTop = 0;
  }
  const alguna = Object.values(PANELES).some(q => q.abierto);
  p.app.setAttribute('aria-current', String(on));
  if (on) p.app.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (alguna === telAbierto()) return;
  tel.classList.toggle('sale', !alguna); // mientras baja, se sigue viendo la última app
  tel.classList.toggle('si', alguna);
  if (alguna) medirTel();
  MOTOR.avisar('limpio', !alguna);
});
// MOTOR.menu(): alterna. MOTOR.menu(true): guarda. MOTOR.menu(false): saca
MOTOR.menu = v => {
  if (v ?? telAbierto()) for (const k in PANELES) PANELES[k].cerrar();
  else if (!telAbierto()) inicio.abrir();
};
cv.addEventListener(
  'pointerdown',
  () => {
    if (!MOBILE) MOTOR.menu(true);
  },
  true,
);
if (!MOBILE) MOTOR.cuando('listo', () => aviso('Tecla H para sacar el celular', 4000), 96);

const medirTel = () => {
  tel.classList.toggle('ancho', ta.clientWidth >= 400);
  $('fo').width = Math.max(40, Math.round(ta.clientWidth / 3));
  $('fo').height = Math.max(40, Math.round(ta.clientHeight / 3));
  horaVista = '';
};
addEventListener('resize', medirTel);
// las secciones que no tienen nada para mostrar no dejan hueco
const huecos = () => {
  if (!PANELES.p2 || !PANELES.p2.abierto) return;
  const l = PANELES.p2.secciones;
  for (const s of l) s.el.classList.toggle('nada', ![...s.el.children].some(e => !e.hidden));
  // a la derecha, lo principal: crear o unirse, el código, o quiénes están
  const der = l.find(s => s.orden === 40 && !s.el.classList.contains('nada')) || l.find(s => s.orden === 70);
  for (const s of l) s.el.classList.toggle('der', s === der);
  const izq = l.filter(s => s !== der && !s.el.classList.contains('nada')).length;
  PANELES.p2.el.style.setProperty('--izq', Math.max(1, izq));
};
MOTOR.cuando('cuadro', () => {
  if (!telAbierto()) return;
  pintarInicio();
  huecos();
  const e = ultima.el;
  ta.classList.toggle('mas', e.scrollHeight - e.scrollTop - e.clientHeight > 12);
});

// ---------- el aparato, en 3D: blanco con naranja, como el de Doble Exposición ----------
// medidas con ancho 1. La pantalla: ancho y alto de PANT, corrida PANT.y
const PANT = { w: 0.84, h: 0.434, y: 0.008 },
  ALTO = 0.52;
const mallaTel = mallaCajas(
  [
    [0, 0, 0, 1, ALTO - 0.05, 0.05, 0],
    [0, 0, 0, 0.95, ALTO, 0.05, 0],
    [0, 0, 0, 0.975, ALTO - 0.025, 0.05, 0],
    [0, 0, 0.0255, PANT.w + 0.02, PANT.h + 0.02, 0.002, 3], // borde negro de la pantalla
    [0, -ALTO / 2 - 0.004, 0, 0.9, 0.012, 0.034, 1], // tiras naranjas
    [0, ALTO / 2 + 0.004, 0, 0.9, 0.012, 0.034, 1],
    [0.5, 0, 0.004, 0.012, ALTO * 0.82, 0.05, 1],
    [-0.5, 0, 0.004, 0.012, ALTO * 0.82, 0.05, 1],
    [0.3, ALTO / 2 + 0.014, 0, 0.11, 0.014, 0.024, 1], // botones
    [0.17, ALTO / 2 + 0.014, 0, 0.06, 0.014, 0.024, 1],
    [-0.455, 0, 0.0255, 0.02, 0.02, 0.003, 3], // cámara de adelante
    [0.455, 0, 0.0255, 0.012, 0.11, 0.003, 2], // parlante
    [-0.36, 0.13, -0.028, 0.14, 0.14, 0.012, 2], // cámara de atrás
    [-0.36, 0.13, -0.035, 0.07, 0.07, 0.01, 3],
    [0.02, -0.16, -0.0255, 0.5, 0.03, 0.002, 1],
  ],
  [0, PANT.y, 0.0268, PANT.w, PANT.h],
  [
    [244, 245, 241],
    [255, 122, 20],
    [186, 190, 186],
    [16, 22, 33],
  ],
  // lo que ven los demás en tu pantalla: la fila de apps y el cielo con la ruta
  (x, y) => {
    if (x < 3) return y % 3 === 1 && x === 1 ? [244, 245, 241] : [11, 20, 34];
    if (y < 11) return Math.hypot(x - 25, y - 7) < 1.6 ? [255, 240, 200] : [90 + y * 13, 130 + y * 7, 200 - y * 4];
    return Math.abs(x - 17) < (y - 10) * 1.6 ? (Math.abs(x - 17) < 0.6 ? [220, 212, 190] : [62, 60, 62]) : [70, 104, 32];
  },
);
MOTOR.objeto('celular', { malla: mallaTel, ancho: 8.6 * PXL, lugar: [6.4, 8.4], manos: 0.9 });

// ---------- sacarlo pasa a primera persona; guardarlo vuelve a la cámara de antes ----------
const TEL = { k: 0, antes: null, hay: false };
MOTOR.menuAbierto = telAbierto;
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
MOTOR.cuando('cuadro', dt => {
  const { AC: a, CAM: c } = JUG[0],
    on = telAbierto();
  a.lleva = on ? 'celular' : null;
  if (on) {
    if (!TEL.antes) {
      TEL.antes = { fp: c.fp, fr: c.fr };
      a.emo = null;
    }
    c.fp = true;
    c.fr = false;
  } else if (TEL.antes && (TEL.k < 0.35 || MOBILE)) {
    Object.assign(c, TEL.antes);
    TEL.antes = null;
  }
  if (MOBILE) return;
  // sale cuando la cámara ya casi llegó a los ojos
  const q = on && c.c < 0.7 ? 1 : 0;
  TEL.k = quieto.matches ? q : clamp(TEL.k + (q ? dt * 4.2 : -dt * 6), 0, 1);
  if (!TEL.hay || TEL.k < 0.02) tel.style.visibility = 'hidden';
  TEL.hay = false;
});

// los brazos y el celular, pegados a la cámara
MOTOR.pase('', 205, v => {
  if (MOBILE || v.vi || TEL.k < 0.02) return;
  con(JUG[0]);
  const { eye, R, U, F, ty, asp } = v,
    k = 1 - (1 - TEL.k) ** 3,
    A = 0.62, // ancho del aparato, en metros
    d = Math.max(A / (2 * ty * asp * 0.66), (A * ALTO) / (2 * ty * 0.7)), // que ocupe dos tercios de la pantalla
    ve = Math.min(1, Math.hypot(P.vx, P.vz) / 3),
    pa = v.t * 8.5,
    ox = Math.sin(pa * 0.5) * 0.007 * ve,
    oy = -0.13 * ty * d - (1 - k) * 0.42 - Math.abs(Math.cos(pa * 0.5)) * 0.009 * ve + Math.sin(v.t * 1.5) * 0.0009,
    rx = -0.05 - (1 - k) * 0.9,
    rz = Math.sin(pa * 0.5) * 0.012 * ve + (1 - k) * 0.12,
    C = mas(mas(mas(eye, F, d), U, oy), R, ox),
    // ejes: apenas inclinado hacia atrás, y con el vaivén de los pasos
    Y0 = norm(mas(U, F, -Math.tan(rx))),
    Z0 = cruz(R, Y0),
    cz = Math.cos(rz),
    sz = Math.sin(rz),
    X = mas(
      R.map(q => q * cz),
      Y0,
      sz,
    ),
    Y = mas(
      Y0.map(q => q * cz),
      R,
      -sz,
    ),
    M = new Float32Array(156);
  for (let i = 0; i < 3; i++) M.set([X[i] * A, Y[i] * A, Z0[i] * A, C[i]], i * 4);
  const g = (P.pj.ax * 2 - 8) * PXL * ESC_MANO, // ancho del brazo
    mano = l => mas(mas(mas(C, X, l * (A * 0.5 + g * 0.3)), Y, A * 0.015), Z0, -g * 0.35),
    // el antebrazo sube desde abajo y desde afuera
    hombro = l => mas(mas(mas(mano(l), U, -0.41), F, 0.05), R, l * 0.05),
    pulgar = l => mas(mas(mas(C, X, l * A * 0.482), Y, -A * 0.035), Z0, A * 0.034);
  brazosEnMano(v, OBJETOS.celular, M, [mano(1), mano(-1)], [hombro(1), hombro(-1)], [pulgar(1), pulgar(-1)], [X, Y, Z0]);
  proyectar(v, C, X, Y, Z0, A);
});

// pega el HTML sobre la pantalla del aparato
function proyectar(v, C, X, Y, Z, A) {
  const W = tel.offsetWidth,
    H = tel.offsetHeight,
    m = v.VP,
    q = [];
  for (const [x, y] of [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    const p = mas(mas(mas(C, X, (x * (PANT.w + 0.006) * A) / 2), Y, ((y * (PANT.h + 0.006)) / 2 + PANT.y) * A), Z, 0.027 * A),
      w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    if (w < 0.02) return;
    q.push([
      ((v.ox + (((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * 0.5 + 0.5) * bw) / cv.width) * innerWidth,
      (1 - (v.oy + (((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * 0.5 + 0.5) * bh) / cv.height) * innerHeight,
    ]);
  }
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q,
    sx = x0 - x1 + x2 - x3,
    sy = y0 - y1 + y2 - y3,
    dx1 = x1 - x2,
    dx2 = x3 - x2,
    dy1 = y1 - y2,
    dy2 = y3 - y2,
    den = dx1 * dy2 - dx2 * dy1,
    g = (sx * dy2 - dx2 * sy) / den,
    h = (dx1 * sy - sx * dy1) / den;
  tel.style.transform = `matrix3d(${[
    (x1 - x0 + g * x1) / W,
    (y1 - y0 + g * y1) / W,
    0,
    g / W,
    (x3 - x0 + h * x3) / H,
    (y3 - y0 + h * y3) / H,
    0,
    h / H,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ].map(n => n.toFixed(8))})`;
  tel.style.visibility = 'visible';
  TEL.hay = true;
}
// en ventanas chicas entra menos texto, así no queda ilegible
const tamTel = () => {
  if (MOBILE) return;
  const w = clamp(Math.min(innerWidth * (DIV ? 0.32 : 0.56), (innerHeight * 0.7 * PANT.w) / ALTO), 420, 773);
  tel.style.width = w + 'px';
  tel.style.height = Math.round((w * PANT.h) / PANT.w) + 'px';
};
addEventListener('resize', tamTel);
MOTOR.cuando('dividida', tamTel);
tamTel();
if (MOTOR.tiene('tactil')) {
  bM.setAttribute('aria-label', 'Celular');
  bM.innerHTML = dibujarIcono([
    '...........',
    '...........',
    '###########',
    '#.........#',
    '#.........#',
    '#.........#',
    '#.........#',
    '###########',
    '###########',
    '...........',
    '...........',
  ]);
}
