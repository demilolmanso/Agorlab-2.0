// TÁCTIL: controles del celular. Un lado camina, el otro mira, dos dedos hacen zoom, y lo demás son botones.
// Rehechos el 29/12/2026 ("están incompletos, son poco intuitivos e incómodos"): cada botón dice su nombre, hay uno grande que cambia
// según lo que se tiene en la mano, y uno los acomoda como quiere (controles/acomodar.js).
// Da: botonTactil(id, dibujo, etiqueta, fn) suma un botón; lugarTactil(id, x, y, tamaño, {nombre, a, v, de}) dice dónde va;
// MOTOR.accion({lugar, nombre, icono, puede, baja, suelta}) usa los botones de la herramienta; rotulo(id, texto) cambia el nombre; joy y look, los dedos.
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
  texto: 'Tamaño de los botones',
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
  texto: 'Visibilidad de los botones',
  tipo: 'rango',
  min: 0.25,
  max: 1,
  paso: 0.01,
  original: 0.85,
  mostrar: pct,
});
MOTOR.ajuste({ id: 'nomb', orden: 75, celular: true, texto: 'Nombres en los botones', tipo: 'si', original: true });
MOTOR.ajuste({ id: 'zur', orden: 80, celular: true, texto: 'Zurdo: caminar a la derecha', tipo: 'si', original: false });
const ponerAjustes = () => {
  const s = document.body.style;
  s.setProperty('--ver', AJ.ver);
  s.setProperty('--tam', AJ.tam);
  document.body.classList.toggle('zurdo', AJ.zur);
  document.body.classList.toggle('sinNombres', !AJ.nomb);
  acomodarTodo();
  if (MOBILE) pintarAyuda();
};
MOTOR.cuando('ajuste', ponerAjustes);
MOTOR.cuando('listo', ponerAjustes);
const lados = () => (AJ.zur ? ['Derecha', 'Izquierda'] : ['Izquierda', 'Derecha']);
MOTOR.ayuda(1, '', () => lados()[0] + ': caminar. Hasta el borde, corre; y si seguís hasta el candado, corre solo');
MOTOR.ayuda(2, '', () => lados()[1] + ': mirar');
MOTOR.ayuda(3, '', 'Usar: lo que tenés adelante, o apoyar lo que llevás mirando al piso. Los botones se acomodan en Ajustes');
MOTOR.ayuda(4, '', 'Dos dedos: zoom');

// ---------- dedos ----------
const ladoCaminar = x => (AJ.zur ? x > innerWidth * 0.58 : x < innerWidth * 0.42);
let joy = null,
  look = null,
  solo = false; // corre solo: se llevó el dedo hasta el candado
// la palanca nace donde se apoya el dedo; también si se apoya en el aro que se ve, esté donde esté
const enElAro = (x, y) => {
  const r = aro.getBoundingClientRect();
  return r.width > 0 && Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2) < r.width * 0.62;
};
const CANDADO = 2.15; // a cuántos radios de donde se apoyó el dedo
let pz = null,
  seg = null;
// apuntando, la vista se mueve más despacio: el acercamiento agranda todo
const pasoVista = () => 0.006 * (MOTOR.apunta ? 0.5 : 1);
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
  joy.traba = joy.r && !JUG[0].paso && joy.oy - joy.cy > R * (CANDADO - 0.35) && Math.abs(joy.cx - joy.ox) < R * 0.9;
}
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  if (pz) return;
  const t = performance.now(),
    q = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, ox: e.clientX, oy: e.clientY, t };
  if ((ladoCaminar(e.clientX) || enElAro(e.clientX, e.clientY)) && !joy) {
    solo = false;
    joy = Object.assign(q, { dx: 0, dy: 0, v: 0, r: false, traba: false });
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
    if (!seg || seg.m < 8) girar(e.clientX - look.x, e.clientY - look.y, pasoVista());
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
  if (joy && id === joy.id) {
    solo = joy.traba && e.type === 'pointerup';
    joy = null;
  }
  if (seg && id === seg.id) seg = null;
  if (look && id === look.id) look = null;
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
MOTOR.mando((i, o) => {
  if (i) return;
  if (solo && (JUG[0].paso || JUG[0].AC.cro || !document.body.classList.contains('limpio'))) solo = false;
  if (solo) {
    o.f += 1;
    o.vel = VEL.correr;
  }
  if (joy && joy.v) {
    o.f -= joy.dy;
    o.s += joy.dx;
    o.vel = joy.v;
  }
});

// ---------- estilo ----------
MOTOR.estilo(`#bt button{position:fixed;z-index:2;width:48px;height:48px;padding:0;border:0;background:none;color:#fff;display:grid;place-items:center;touch-action:none;-webkit-tap-highlight-color:transparent;transition:opacity .15s}
#bt button:active,#bt button[aria-pressed=true],#bt button[aria-expanded=true]{opacity:1}#bt button[aria-pressed=true]{color:#ffc56b}#bt svg{width:26px;height:26px;display:block;shape-rendering:crispEdges;overflow:visible}
#bm{top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right))}#bv{top:calc(6px + env(safe-area-inset-top));right:calc(58px + env(safe-area-inset-right))}
#tq{position:fixed;z-index:1;--r:52px;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);border-radius:50%;box-sizing:border-box;border:2px solid #ffffffa6;background:#0b0f1659;pointer-events:none;left:0;top:0;transition:border-color .15s}#tq i{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px;border-radius:50%;background:#ffffffd9}#tq.co{border-color:#ffc56b}
#bt button{opacity:var(--ver,.62);width:calc(48px*var(--tam,1));height:calc(48px*var(--tam,1))}#bt svg{width:calc(26px*var(--tam,1));height:calc(26px*var(--tam,1))}#bv{right:calc(10px + 48px*var(--tam,1) + env(safe-area-inset-right))}
#bt button:active,#bt button[aria-pressed=true],#bt button[aria-expanded=true]{opacity:1}
@media (max-width:560px){body.tactil .pn:not(.centro){max-height:calc(var(--alto)*.62)}}@media (max-height:480px){body.tactil .pn{max-height:calc(var(--alto) - 16px)}body.tactil .pn:not(.centro){right:8px}}body.tactil #al{overflow:visible;flex:none}body.tactil .pn .b{min-height:40px}body.ajustando #bt button:not(#bm),body.eligiendo #bt button:not(#bg){visibility:hidden}
#bt button,.reB{border-radius:50%;background:#0b0f168c;box-shadow:inset 0 0 0 1.5px #ffffff38}#bt button svg,.reB svg{width:46%;height:46%}#bt .gran svg,.reB.gran svg{width:44%;height:44%;margin-bottom:10%}#bt button:active,#bt button.va{background:#0b0f16d9;box-shadow:inset 0 0 0 2px #ffc56b}
#bt button[aria-pressed=true]{background:#ffc56b;color:#1a1206;box-shadow:none}#bt #busa.ya{color:#ffc56b;opacity:1;box-shadow:inset 0 0 0 2px #ffc56b}body.enNave #bt #bc,body.enNave #bt #br,body.alLado #bt #bc,body.alLado #bt #br,body.alLado #bt #bsal{display:none}
#bt em,.reB em{position:absolute;left:50%;top:calc(100% - 7px);transform:translateX(-50%);font:600 10px/1.1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000c;white-space:nowrap;pointer-events:none}#bt .gran em,.reB.gran em{top:auto;bottom:16%;font-size:calc(11px*min(1.2,var(--tam,1)));text-shadow:0 1px 2px #000a}#bt button[aria-pressed=true] em{color:#fff}#bt .gran[aria-pressed=true] em{color:#1a1206;text-shadow:none}body.sinNombres #bt em,body.sinNombres .reB em{display:none}body.sinNombres #bt .gran svg{margin:0;width:52%;height:52%}
#bt .noVa,.noVa{display:none!important}#bt #bac1[hidden],#bt #bac2[hidden],#bt #bac3[hidden]{display:none}
#aro{position:fixed;z-index:1;border-radius:50%;box-sizing:border-box;border:2px solid #ffffff59;background:#0b0f1640;pointer-events:none;opacity:var(--ver,.85)}#aro::after{content:'';position:absolute;inset:32%;border-radius:50%;background:#ffffff73}#aro.solo{border-color:#ffc56b;background:#ffc56b30}#aro em{position:absolute;left:50%;top:100%;transform:translate(-50%,-2px);font:600 10px/1.2 system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000;white-space:nowrap}#aro[hidden]{display:none}
body:is(.enFaena,.enCorte) #bt :is(#bsal,#bc,#br,#bg,#bv,#bac3),body:is(.enFaena,.enCorte) #aro,body:is(.enFaena,.enCorte) #coUsa{display:none}
body:not(.limpio) #aro,body.obra #aro,body.revAbierto #aro,body.eligiendo #aro{display:none}
#can{position:fixed;z-index:1;left:0;top:0;width:38px;height:38px;margin:-19px;border-radius:50%;background:#0b0f16a6;color:#fff;display:grid;place-items:center;pointer-events:none}#can svg{width:20px;height:20px}#can.ya{background:#ffc56b;color:#1a1206}#can[hidden]{display:none}
body.tactil #coUsa{bottom:calc(70px + 24px*var(--tam,1) + env(safe-area-inset-bottom));max-width:44vw}@media (orientation:portrait){body.tactil #coUsa{bottom:calc(80px + 218px*var(--tam,1));max-width:80vw}}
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
// Dónde va cada uno, contando desde una esquina, en píxeles: x para adentro, y para arriba o para abajo, y el tamaño. Crece con "Tamaño de los
// botones", y en zurdo se da vuelta solo. a: 'br' abajo del lado de mirar (lo normal), 'bl', 'tr', 'tl', o 'bc' y 'tc', al medio.
// v: [x, y, tamaño, a] si con el teléfono parado va en otro lado. de: en qué momentos está ('pie nave vuelo construir'), para el que los acomoda.
// Lo que uno acomodó (CTL) gana: { h: {id: [a, x, y, tamaño, visibilidad, escondido]}, v: … }
const BOTONES = new Map();
let CTL = { h: {}, v: {} };
try {
  const g = JSON.parse(leer('controles') || 'null');
  if (g?.h && g?.v) CTL = g;
} catch (_) {}
const parado = () => (innerHeight > innerWidth ? 'v' : 'h');
const deFabrica = (id, p = parado()) => {
  const o = BOTONES.get(id);
  return o && (p === 'v' && o.v ? [o.v[3] || o.a, o.v[0], o.v[1], o.v[2] ?? o.t, 0, 0] : [o.a, o.x, o.y, o.t, 0, 0]);
};
const lugarDeBoton = (id, p = parado()) => {
  const q = CTL[p][id];
  return Array.isArray(q) && /^[bt][rlc]$/.test(q[0]) && q.slice(1).every(Number.isFinite) ? q : deFabrica(id, p);
};
const LADO_CSS = { r: 'right', l: 'left', b: 'bottom', t: 'top' };
// se lo pone a cualquier elemento: el botón de verdad, o el de muestra del que los acomoda
function ponerEn(e, id, q = lugarDeBoton(id)) {
  const o = BOTONES.get(id),
    s = e.style,
    m = v => `calc(${v}px*var(--tam,1))`,
    fila = q[0][0],
    col = q[0][1] === 'c' || !AJ.zur ? q[0][1] : q[0][1] === 'r' ? 'l' : 'r';
  for (const k of ['left', 'right', 'top', 'bottom']) s[k] = 'auto';
  s[LADO_CSS[fila]] = `calc(8px + ${q[2]}px*var(--tam,1) + env(safe-area-inset-${LADO_CSS[fila]}))`;
  if (col === 'c') {
    s.left = `calc(50% + ${AJ.zur ? -q[1] : q[1]}px*var(--tam,1))`;
    s.transform = 'translateX(-50%)';
  } else {
    s.transform = '';
    s[LADO_CSS[col]] = `calc(8px + ${q[1]}px*var(--tam,1) + env(safe-area-inset-${LADO_CSS[col]}))`;
  }
  // los que no son redondos crecen con la letra
  if (o.libre) s.fontSize = m(q[3]);
  else s.width = s.height = m(q[3]);
  q[4] ? s.setProperty('--ver', q[4]) : s.removeProperty('--ver');
}
function acomodar(id) {
  const e = document.getElementById(id),
    o = BOTONES.get(id);
  if (!e || !o) return;
  ponerEn(e, id);
  e.classList.toggle('noVa', !!lugarDeBoton(id)[5]);
  if (o.nombre && !e.querySelector('em') && !o.libre) rotulo(id, o.nombre);
}
const acomodarTodo = () => BOTONES.forEach((_, id) => acomodar(id));
const lugarTactil = (id, x, y, t = 48, o = {}) => {
  BOTONES.set(id, { x, y, t, a: 'br', de: 'pie', ...o });
  acomodar(id);
};
const rotulo = (id, texto) => {
  const e = document.getElementById(id);
  if (!e) return;
  const n = e.querySelector('em') || e.appendChild(document.createElement('em'));
  if (n.textContent !== texto) n.textContent = texto;
};
addEventListener('resize', acomodarTodo);
const botonTactil = (id, filas, etiqueta, tocar) => {
  const b = document.createElement('button');
  b.id = id;
  b.type = 'button';
  b.setAttribute('aria-label', etiqueta);
  b.innerHTML = dibujarIcono(filas);
  if (tocar) b.addEventListener('click', tocar);
  bt.append(b);
  acomodar(id);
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
// La esquina es saltar, al lado usar, y arriba de los dos el de la herramienta, con los suyos alrededor
lugarTactil('bsal', 0, 8, 70, { nombre: 'Saltar', de: 'pie nave' });
lugarTactil('busa', 80, 8, 62, { nombre: 'Usar', de: 'pie nave vuelo' });
lugarTactil('br', 0, 94, 46, { nombre: 'Rodar' });
lugarTactil('bc', 0, 154, 46, { nombre: 'Agachar' });
lugarTactil('bm', 0, 0, 44, { a: 'tr', nombre: 'Celular', de: 'pie nave vuelo', firme: true });
lugarTactil('bv', 56, 0, 44, { a: 'tr', nombre: 'Cámara', de: 'pie nave vuelo' });
lugarTactil('bp', 112, 0, 44, { a: 'tr', nombre: 'Pausa', de: 'pie nave vuelo', firme: true });
lugarTactil('bg', 168, 0, 44, { a: 'tr', nombre: 'Gestos' });
lugarTactil('bmi', 224, 0, 44, { a: 'tr', nombre: 'Hablar', de: 'pie nave vuelo' });
const bC = botonAndando('bc', ICO.baja, 'Agacharse', () => (AC.cro = !AC.cro));
bC.setAttribute('aria-pressed', 'false');
botonAndando('br', ICO.rodar, 'Rodar', () => rodar());
// apretar un botón grande y arrastrar mueve la vista: así se apunta con el mismo dedo que dispara
const arrastraVista = b => {
  let d = null;
  b.addEventListener('pointerdown', e => {
    d = { id: e.pointerId, x: e.clientX, y: e.clientY, va: false };
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  b.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.va && Math.hypot(dx, dy) < 7) return;
    if (d.va) girar(dx, dy, pasoVista());
    Object.assign(d, { x: e.clientX, y: e.clientY, va: true });
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => (d = null));
};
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
  arrastraVista(b);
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
// ---------- los de la herramienta ----------
// Hacen lo que en la compu hace el mouse: el 1, grande, es el clic; el 2, el clic derecho; el 3, lo demás. Cada mod dice qué hace con lo suyo:
// MOTOR.accion({ lugar: 1, nombre, icono, puede: () => sí o no, baja, suelta, puesta: () => sí o no, orden }). Se ve el primero que puede;
// si ninguno puede, el botón no está. nombre puede ser una función.
const ACCIONES = [];
MOTOR.accion = o => void (ACCIONES.push({ lugar: 1, orden: 50, ...o }), ACCIONES.sort((a, b) => a.orden - b.orden));
const DE_ACCION = [1, 2, 3].map(n => {
  const b = botonTactil('bac' + n, ICO.mano, 'Herramienta', null),
    q = { n, b, va: null, apretada: null, icono: '' };
  b.className = 'gran';
  b.hidden = true;
  arrastraVista(b);
  b.addEventListener('pointerdown', () => {
    if (!q.va) return;
    con(JUG[0]);
    q.apretada = q.va;
    b.classList.add('va');
    q.va.baja?.();
  });
  q.soltar = () => {
    const a = q.apretada;
    if (!a) return;
    q.apretada = null;
    b.classList.remove('va');
    con(JUG[0]);
    a.suelta?.();
  };
  for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(e, q.soltar);
  return q;
});
lugarTactil('bac1', 56, 86, 80, { nombre: 'Tirar', icono: 'mira' });
lugarTactil('bac2', 146, 74, 56, { nombre: 'Apuntar', icono: 'mira' });
lugarTactil('bac3', 146, 140, 48, { nombre: 'Abrir', icono: 'mira' });
let accT = 0;
MOTOR.cuando('cuadro', dt => {
  if (!MOBILE || (accT += dt) < 0.08) return;
  accT = 0;
  con(JUG[0]);
  for (const q of DE_ACCION) {
    const a = ACCIONES.find(a => a.lugar === q.n && a.puede()) || null;
    if (q.apretada && a !== q.apretada) q.soltar();
    q.va = a;
    if (q.b.hidden === !!a) q.b.hidden = !a;
    if (!a) continue;
    if (q.icono !== a.icono) {
      q.icono = a.icono;
      q.b.querySelector('svg')?.remove();
      q.b.insertAdjacentHTML('afterbegin', dibujarIcono(a.icono));
    }
    const n = typeof a.nombre === 'function' ? a.nombre() : a.nombre;
    rotulo(q.b.id, n);
    q.b.setAttribute('aria-label', n);
    if (a.puesta) q.b.setAttribute('aria-pressed', String(!!a.puesta()));
    else q.b.removeAttribute('aria-pressed');
  }
});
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
const aro = MOTOR.html('<div id="aro" hidden></div>'),
  can = MOTOR.html(`<div id="can" hidden>${dibujarIcono(['...#####...', '..#.....#..', '..#.....#..', '..#.....#..', '.#########.', '.#########.', '.####.####.', '.####.####.', '.#########.', '.#########.', '...........'])}</div>`);
lugarTactil('aro', 26, 26, 116, { a: 'bl', de: 'pie nave vuelo', nombre: ' ', palanca: true });
let cA = null;
function controles() {
  if (!MOBILE) return;
  const a = JUG[0].AC.cro;
  if (a !== cA) {
    cA = a;
    bC.setAttribute('aria-pressed', String(a));
  }
  const v = !!(joy && Math.hypot(joy.cx - joy.x, joy.cy - joy.y) > 5);
  if (aro.hidden === !joy) aro.hidden = !!joy;
  if (aro.classList.contains('solo') !== solo) {
    aro.classList.toggle('solo', solo);
    rotulo('aro', solo ? 'Corriendo: tocá para parar' : ' ');
  }
  const cv_ = !!(joy && joy.r && !JUG[0].paso);
  if (can.hidden === cv_) can.hidden = !cv_;
  if (cv_) {
    can.style.transform = `translate(${joy.ox.toFixed(0)}px,${Math.max(24, joy.oy - 52 * AJ.pal * CANDADO).toFixed(0)}px)`;
    can.classList.toggle('ya', joy.traba);
  }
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
