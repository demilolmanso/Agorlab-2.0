// TÁCTIL: controles del celular. Un lado camina, el otro mira, dos dedos hacen zoom, y saltar y usar tienen su botón (tocar la
// pantalla ya no salta, pedido por él el 29/12/2026).
// Da también lugarTactil(id, x, y, tamaño), para ubicar un botón entre los demás.
// Da: botonTactil(...) para sumar un icono y el estado de los dedos (joy, look).
MOTOR.pieza('tactil', ['andar', 'camara', 'interfaz']);

document.body.classList.toggle('tactil', MOBILE);
MOTOR.ajuste({
  id: 'pal',
  orden: 50,
  celular: true,
  texto: 'Empuje para correr',
  tipo: 'rango',
  min: 0.6,
  max: 1.6,
  paso: 0.05,
  original: 1,
  mostrar: pct,
});
MOTOR.ajuste({
  id: 'tam',
  orden: 60,
  celular: true,
  texto: 'Tamaño de los iconos',
  tipo: 'rango',
  min: 0.8,
  max: 1.6,
  paso: 0.05,
  original: 1,
  mostrar: pct,
});
MOTOR.ajuste({
  id: 'ver',
  orden: 70,
  celular: true,
  texto: 'Visibilidad de los iconos',
  tipo: 'rango',
  min: 0.25,
  max: 1,
  paso: 0.01,
  original: 0.62,
  mostrar: pct,
});
MOTOR.ajuste({ id: 'zur', orden: 80, celular: true, texto: 'Zurdo: caminar a la derecha', tipo: 'si', original: false });
const ponerAjustes = () => {
  const s = document.body.style;
  s.setProperty('--ver', AJ.ver);
  s.setProperty('--tam', AJ.tam);
  document.body.classList.toggle('zurdo', AJ.zur);
  if (MOBILE) pintarAyuda();
};
MOTOR.cuando('ajuste', ponerAjustes);
MOTOR.cuando('listo', ponerAjustes);
const lados = () => (AJ.zur ? ['Derecha', 'Izquierda'] : ['Izquierda', 'Derecha']);
MOTOR.ayuda(1, '', () => lados()[0] + ': caminar, empujá más para correr');
MOTOR.ayuda(2, '', () => lados()[1] + ': mirar');
MOTOR.ayuda(3, '', 'La flecha grande: saltar. La mano: usar lo que tenés adelante, o apoyar lo que llevás mirando al piso');
MOTOR.ayuda(4, '', 'Dos dedos: zoom');

// ---------- dedos ----------
const ladoCaminar = x => (AJ.zur ? x > innerWidth * 0.58 : x < innerWidth * 0.42);
let joy = null,
  look = null;
let pz = null,
  seg = null;
const lejos = (a, b) => Math.hypot(a.cx - b.cx, a.cy - b.cy);
function pellizco(a, b) {
  pz = { a, b, d: lejos(a, b), ac: 1 };
  joy = null;
  look = null;
  seg = null;
}
function palanca() {
  const d = Math.hypot(joy.cx - joy.x, joy.cy - joy.y),
    R = 52 * AJ.pal,
    l = d / R,
    c = d > R * 1.6 ? 1 - (R * 1.6) / d : 0;
  joy.x += (joy.cx - joy.x) * c;
  joy.y += (joy.cy - joy.y) * c;
  joy.dx = d ? (joy.cx - joy.x) / Math.max(d * (1 - c), 1e-3) : 0;
  joy.dy = d ? (joy.cy - joy.y) / Math.max(d * (1 - c), 1e-3) : 0;
  joy.r = l > (joy.r ? 0.98 : 1.12);
  // de caminar despacio a trotar según cuánto empujes; pasando el borde, corre
  joy.v =
    l < 0.14
      ? 0
      : joy.r
        ? VEL.correr
        : l < 0.55
          ? 0.5 + ((l - 0.14) / 0.41) * (VEL.caminar - 0.5)
          : VEL.caminar + Math.min(1, (l - 0.55) / 0.45) * 2.1;
}
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  if (pz) return;
  const t = performance.now(),
    q = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, ox: e.clientX, oy: e.clientY, t };
  if (ladoCaminar(e.clientX) && !joy) {
    joy = Object.assign(q, { dx: 0, dy: 0, v: 0, r: false });
  } else if (!look) look = Object.assign(q, { m: 0, tap: true });
  else if (look.tap && !seg) seg = Object.assign(q, { m: 0 });
});
addEventListener('pointermove', e => {
  if (pz) {
    const p = [pz.a, pz.b].find(p => p.id === e.pointerId);
    if (p) {
      p.cx = e.clientX;
      p.cy = e.clientY;
      const d = Math.max(30, lejos(pz.a, pz.b)),
        k = pz.d / d;
      pz.d = d;
      pz.ac = k > 1 === pz.ac > 1 ? pz.ac * k : k;
      if (pz.fp) {
        if (pz.ac > 1.18) {
          pz.fp = false;
          zoom(k);
        }
      } else if (CAM.fp) {
        if (pz.ac > 1.1) zoom(k);
      } else pz.fp = zoom(k);
    }
    return;
  }
  if (joy && e.pointerId === joy.id) {
    joy.cx = e.clientX;
    joy.cy = e.clientY;
  } else if (seg && e.pointerId === seg.id) {
    seg.m += Math.abs(e.clientX - seg.cx) + Math.abs(e.clientY - seg.cy);
    seg.cx = e.clientX;
    seg.cy = e.clientY;
  } else if (look && e.pointerId === look.id) {
    look.m = (look.m || 0) + Math.abs(e.clientX - look.x) + Math.abs(e.clientY - look.y);
    if (!seg || seg.m < 8) girar(e.clientX - look.x, e.clientY - look.y, 0.006);
    look.x = look.cx = e.clientX;
    look.y = look.cy = e.clientY;
  }
  // dos dedos del lado de mirar, o uno de cada lado apoyados juntos y alejándose o acercándose: zoom
  if (seg && look && look.tap && Math.abs(lejos(look, seg) - Math.hypot(seg.ox - look.ox, seg.oy - look.oy)) > 12)
    return pellizco(look, seg);
  if (joy && look && look.tap && !seg && Math.abs(joy.t - look.t) < 300 && performance.now() - Math.max(joy.t, look.t) < 500) {
    const d = Math.abs(lejos(joy, look) - Math.hypot(joy.ox - look.ox, joy.oy - look.oy)),
      m = Math.hypot(joy.cx - joy.ox + look.cx - look.ox, joy.cy - joy.oy + look.cy - look.oy) / 2;
    if (d > 30 && m < d * 0.35) return pellizco(joy, look);
  }
  if (joy && e.pointerId === joy.id) palanca();
});
const up = e => {
  const id = e.pointerId;
  if (pz && (id === pz.a.id || id === pz.b.id)) {
    pz = null;
    return;
  }
  if (joy && id === joy.id) joy = null;
  if (seg && id === seg.id) seg = null;
  if (look && id === look.id) look = null;
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
MOTOR.mando((i, o) => {
  if (i === 0 && joy && joy.v) {
    o.f -= joy.dy;
    o.s += joy.dx;
    o.vel = joy.v;
  }
});

// ---------- estilo ----------
MOTOR.estilo(`#bt button{position:fixed;z-index:2;width:48px;height:48px;padding:0;border:0;background:none;color:#fff;display:grid;place-items:center;touch-action:none;-webkit-tap-highlight-color:transparent;transition:opacity .15s}
#bt button:active,#bt button[aria-pressed=true],#bt button[aria-expanded=true]{opacity:1}#bt button[aria-pressed=true]{color:#ffc56b}#bt svg{width:26px;height:26px;display:block;shape-rendering:crispEdges;overflow:visible}
#bm{top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right))}#bv{top:calc(6px + env(safe-area-inset-top));right:calc(58px + env(safe-area-inset-right))}
#tq{position:fixed;z-index:1;--r:52px;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);border-radius:50%;box-sizing:border-box;border:2px solid #ffffff4d;pointer-events:none;left:0;top:0;transition:border-color .15s}#tq i{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px;border-radius:50%;background:#ffffff66}#tq.co{border-color:#ffc56b99}
#bt button{opacity:var(--ver,.62);width:calc(48px*var(--tam,1));height:calc(48px*var(--tam,1))}#bt svg{width:calc(26px*var(--tam,1));height:calc(26px*var(--tam,1))}#bv{right:calc(10px + 48px*var(--tam,1) + env(safe-area-inset-right))}
#bt button:active,#bt button[aria-pressed=true],#bt button[aria-expanded=true]{opacity:1}
@media (max-width:560px){body.tactil .pn:not(.centro){max-height:calc(var(--alto)*.62)}}@media (max-height:480px){body.tactil .pn{max-height:calc(var(--alto) - 16px)}body.tactil .pn:not(.centro){right:8px}}body.tactil #al{overflow:visible;flex:none}body.tactil .pn .b{min-height:40px}body.ajustando #bc,body.ajustando #br,body.ajustando #bsal,body.ajustando #busa,body.eligiendo #bt button:not(#bg){visibility:hidden}
#bt .gran{border-radius:50%;background:#0b0f1666}#bt .gran svg{width:54%;height:54%}#bt .gran:active{background:#0b0f16b0}#bt #busa.ya{color:#ffc56b;opacity:1}body.enNave #bt #bc,body.enNave #bt #br{display:none}
@media (orientation:portrait){body.tactil #coUsa{bottom:calc(30px + 200px*var(--tam,1))}}
body.tactil #t{left:auto;right:calc(10px + env(safe-area-inset-right));top:calc(58px + env(safe-area-inset-top));transform:none;z-index:3;width:min(300px,calc(100vw - 20px));max-height:calc(var(--alto) - 72px);overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;border-radius:10px;background:#0b0f16e8}
body.tactil #hv{align-self:center;font-size:18px}body.tactil #hp{min-width:0}body.tactil #hr{grid-column:1/-1;width:100%;height:32px;margin:0;order:-1}body.tactil #hv{order:-2}body.tactil #hp{order:-2}body.tactil #t .b,body.tactil #hp{min-height:44px;font-size:14px;white-space:normal}body.tactil #ho{display:none}body.tactil.limpio #t{display:none}
body.tactil #h{bottom:auto;top:calc(58px + env(safe-area-inset-top));left:12px;transform:none;max-width:min(300px,calc(100vw - 340px));text-align:left;line-height:1.5}@media (max-width:620px){body.tactil #h{top:auto;bottom:calc(14px + env(safe-area-inset-bottom));max-width:calc(100vw - 90px)}}
body.tactil #av{top:calc(60px + env(safe-area-inset-top))}`);

// ---------- iconos: dibujados píxel por píxel, con su sombrita como el texto de Minecraft ----------
const ICO = {
  menu: ['', '###########', '###########', '', '', '###########', '###########', '', '', '###########', '###########'],
  cam: [
    '',
    '...#####...',
    '...#...#...',
    '###########',
    '#.........#',
    '#...###...#',
    '#..#...#..#',
    '#..#...#..#',
    '#...###...#',
    '#.........#',
    '###########',
  ],
  baja: [
    '......###..',
    '......###..',
    '......###..',
    '...........',
    '....###....',
    '...#######.',
    '..###......',
    '.###.......',
    '.#######...',
    '.....###...',
    '....####...',
  ],
  salta: [
    '.....#.....',
    '....###....',
    '...#####...',
    '..#######..',
    '.###.#.###.',
    '.....#.....',
    '.....#.....',
    '.....#.....',
    '...........',
    '...........',
    '..#######..',
  ],
  mano: [
    '....#.#....',
    '..#.#.#....',
    '..#.#.#.#..',
    '..#.#.#.#..',
    '..#######..',
    '..#######.#',
    '..#######.#',
    '..#########',
    '..########.',
    '...######..',
    '...#####...',
  ],
  rodar: [
    '...#####...',
    '..##...##..',
    '.##.....##.',
    '.#.......#.',
    '.#.........',
    '.#.......#.',
    '.#......###',
    '.##....#####',
    '..##....#..',
    '...####.#..',
    '',
  ],
};
const bt = MOTOR.html('<nav id="bt" aria-label="Controles"></nav>');
bt.hidden = !MOBILE;
// el lugar en la pantalla se elige por CSS con el id
const botonTactil = (id, filas, etiqueta, tocar) => {
  const b = document.createElement('button');
  b.id = id;
  b.type = 'button';
  b.setAttribute('aria-label', etiqueta);
  b.innerHTML = dibujarIcono(filas);
  if (tocar) b.addEventListener('click', tocar);
  bt.append(b);
  return b;
};
// para lo que se usa andando: responde al apoyar el dedo. Con otro dedo en la palanca, el navegador no avisa del "click"
const botonAndando = (id, filas, etiqueta, tocar) => {
  const hacer = () => {
    con(JUG[0]);
    tocar();
  };
  const b = botonTactil(id, filas, etiqueta, e => {
    if (!e.detail) hacer(); // con teclado o lector de pantalla
  });
  b.addEventListener('pointerdown', hacer);
  return b;
};
botonAndando('bv', ICO.cam, 'Cambiar la cámara', () => camara());
const bM = botonTactil('bm', ICO.menu, 'Menú', () => {
  if (MOTOR.menu) return MOTOR.menu();
  for (const k in PANELES) PANELES[k].cerrar();
  limpiar();
});
bM.setAttribute('aria-expanded', 'false');
// Dónde va cada uno, contando desde la esquina de abajo del lado de mirar, en píxeles: x para adentro, y para arriba, y el tamaño. Crece con "Tamaño
// de los iconos" y en zurdo se da vuelta solo. La esquina: saltar (76) y, al lado, la mano (66); arriba, tres filas de los de siempre
const lugarTactil = (id, x, y, t = 48) => {
  const l = `calc(8px + ${x}px*var(--tam,1) + env(safe-area-inset-`;
  MOTOR.estilo(
    `#bt #${id}{top:auto;left:auto;right:${l}right));bottom:calc(12px + ${y}px*var(--tam,1) + env(safe-area-inset-bottom));width:calc(${t}px*var(--tam,1));height:calc(${t}px*var(--tam,1))}body.zurdo #bt #${id}{right:auto;left:${l}left))}`,
  );
};
lugarTactil('bsal', 0, 0, 76);
lugarTactil('busa', 84, 0, 66);
lugarTactil('bc', 0, 84);
lugarTactil('br', 50, 84);
lugarTactil('bg', 0, 134);
lugarTactil('bmi', 50, 134);
const bC = botonAndando('bc', ICO.baja, 'Agacharse', () => (AC.cro = !AC.cro));
bC.setAttribute('aria-pressed', 'false');
botonAndando('br', ICO.rodar, 'Rodar', () => rodar());
// Los dos grandes son teclas (29/12/2026). Saltar es la barra espaciadora: mantenido sube (nadando o volando) y frena la camioneta, y dos toques
// seguidos hacen lo mismo que ahí. La mano es la E: usa lo que se tiene adelante, y mirando al piso apoya lo que se lleva.
// Se sueltan recién dos cuadros después: con un toque más corto que un cuadro, el doble toque contaba dos veces
const TECLAS_B = [];
const botonTecla = (id, filas, etiqueta, code) => {
  const o = { code, suelta: 0, va: false },
    manda = v => {
      if (v === o.va) return;
      o.va = v;
      o.suelta = 0;
      dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { code }));
    },
    b = botonAndando(id, filas, etiqueta, () => (manda(false), manda(true))),
    soltar = () => o.va && !o.suelta && (o.suelta = 2);
  b.className = 'gran';
  b.addEventListener('pointerdown', e => {
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'click']) b.addEventListener(n, soltar);
  o.manda = manda;
  TECLAS_B.push(o);
  return b;
};
MOTOR.cuando('cuadro', () => {
  for (const o of TECLAS_B) if (o.suelta && !--o.suelta) o.manda(false);
});
botonTecla('bsal', ICO.salta, 'Saltar', 'Space');
botonTecla('busa', ICO.mano, 'Usar', 'KeyE');
MOTOR.cuando('limpio', on => bM.setAttribute('aria-expanded', String(!on)));
// tocar el juego cierra el menú
cv.addEventListener(
  'pointerdown',
  () => {
    if (MOBILE && !document.body.classList.contains('limpio')) limpiar(true);
  },
  true,
);

// ---------- la palanca que se ve mientras caminás ----------
const tq = MOTOR.html('<div id="tq" hidden><i></i></div>');
let cA = null;
function controles() {
  if (!MOBILE) return;
  const a = JUG[0].AC.cro;
  if (a !== cA) {
    cA = a;
    bC.setAttribute('aria-pressed', String(a));
  }
  const v = !!(joy && Math.hypot(joy.cx - joy.x, joy.cy - joy.y) > 5);
  if (tq.hidden === v) tq.hidden = !v;
  if (!v) return;
  const x = joy.cx - joy.x,
    y = joy.cy - joy.y,
    k = Math.min(1, (52 * AJ.pal) / Math.hypot(x, y));
  tq.style.transform = `translate(${joy.x.toFixed(1)}px,${joy.y.toFixed(1)}px)`;
  tq.style.setProperty('--r', (52 * AJ.pal).toFixed(0) + 'px');
  tq.firstChild.style.transform = `translate(${(x * k).toFixed(1)}px,${(y * k).toFixed(1)}px)`;
  tq.classList.toggle('co', joy.r);
}
MOTOR.cuando('cuadro', controles);

// ---------- pantalla completa ----------
const bF = MOTOR.boton({ id: 'hf', texto: 'Pantalla completa', orden: 80, oculto: true, tocar: () => pantallaCompleta() });
const _de = document.documentElement,
  _pide = _de.requestFullscreen || _de.webkitRequestFullscreen,
  llena = () => document.fullscreenElement || document.webkitFullscreenElement;
if (MOBILE && _pide && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) bF.hidden = false;
function pantallaCompleta() {
  try {
    const r = llena()
      ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      : _pide.call(_de, { navigationUI: 'hide' });
    if (r && r.catch) r.catch(() => aviso('Acá no se puede poner en pantalla completa'));
  } catch (_) {}
}
for (const n of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(n, () => (bF.textContent = llena() ? 'Salir de pantalla completa' : 'Pantalla completa'));
for (const x of ['gesturestart', 'contextmenu'])
  document.addEventListener(x, e => {
    if (MOBILE) e.preventDefault();
  });
