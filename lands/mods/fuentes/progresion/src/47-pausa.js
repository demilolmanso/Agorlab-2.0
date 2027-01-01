
// ==================== la pausa ====================
// Escape congela el juego de verdad: ni se mueve, ni se dibuja, ni suena. No es el celular: es un menú aparte, afuera del mundo.
// En progresión, todo lo que no es del celular se abre desde acá. Con otros en línea el mundo no se puede parar, y se avisa
const EN_CEL = ['ini', 'mapa', 'tienda', 'pesca', 'mus', 'chat'],
  PAUSA = { on: false, panel: null, calla: false, cuadros: 0, juega: true, desde: 0 },
  PAU = document.createElement('main'),
  PAU_L = nodo('nav', 'prC'),
  PAU_P = nodo('div', 'prPn'),
  ABRIR = new Map(), // panel -> su "abrir" de siempre
  frenado = () => PAUSA.on && !NET.on,
  // haciéndose un personaje: esa pantalla tapa todo, y necesita dibujarse
  creando = () => document.body.classList.contains('creando');
PAU.id = 'prPau';
PAU.hidden = true;
PAU.append(PAU_L, PAU_P);
document.body.append(PAU);
MOTOR.estilo(`#prPau{position:fixed;inset:0;z-index:39;display:flex;gap:26px;overflow:hidden;color:#f6f3ea;font:500 16px/1.4 system-ui,sans-serif;background:linear-gradient(90deg,#070a12f2,#070a12c4 46%,#070a1299);user-select:none;-webkit-user-select:none}#prPau[hidden]{display:none}
#prPau .prC{box-sizing:border-box;flex:none;width:min(330px,100%);max-height:100%;overflow:auto;margin:auto 0;padding:max(24px,env(safe-area-inset-top)) 18px 24px max(34px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
#prPau h1{margin:0;font:800 44px/1 system-ui,sans-serif;letter-spacing:-.03em}#prPau h2{margin:0;font:700 22px/1.2 system-ui,sans-serif}#prPau .prC p{margin:0 0 8px;color:#c8d0d6;font-size:15px}
#prPau .prC button{flex:none;font:600 16px/1.25 system-ui,sans-serif;color:inherit;border:0;border-radius:8px;padding:11px 16px;min-height:44px;background:#ffffff1c;cursor:pointer;text-align:left}#prPau .prC button:hover{background:#ffffff30}#prPau .prC button:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}
#prPau .prC button.prG,#prPau .prC button[aria-current=true]{background:#ffc56b;color:#17130b}#prPau .prC button.prX{background:#a63a2c}
#prPau .prPn{flex:1;min-width:0;display:flex;align-items:center;padding:20px max(24px,env(safe-area-inset-right)) 20px 0}#prPau .prPn:empty{display:none}
#prPau .pn{position:relative;inset:auto;left:auto;right:auto;top:auto;bottom:auto;transform:none;width:min(640px,100%);max-height:calc(var(--alto,100vh) - 40px);box-sizing:border-box;margin:0;background:#101722;border-radius:12px;z-index:auto;overflow:auto}#prPau .pn [data-cerrar]{display:none}
#prPau #sg{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}#prPau .prVo{display:none}
@media (max-width:760px){#prPau.con .prC{display:none}#prPau.con .prPn{flex-direction:column;align-items:stretch;padding:14px;gap:10px}#prPau.con .prVo{display:block;flex:none;align-self:flex-start;font:600 16px/1.25 system-ui,sans-serif;color:#17130b;background:#ffc56b;border:0;border-radius:8px;padding:11px 18px;min-height:44px}#prPau .pn{width:100%;max-height:calc(var(--alto,100vh) - 90px)}}
@media (max-height:460px){#prPau .prC{padding-top:12px;padding-bottom:12px;gap:6px}#prPau h1{font-size:30px}#prPau .prC button{min-height:40px;padding:8px 14px;font-size:15px}#prPau .prC p{font-size:13px;margin-bottom:2px}}
#bt #bp{top:calc(6px + env(safe-area-inset-top));right:calc(14px + 96px*var(--tam,1) + env(safe-area-inset-right))}body.zurdo #bt #bp{right:auto;left:calc(14px + 96px*var(--tam,1) + env(safe-area-inset-left))}body.obra #bp,body.ajustando #bp{visibility:hidden}
body.progre #tel #ini .ac{display:none}body.progre #tel #ini #re{margin:auto auto 0;padding:0}`);

// ---------- frenar ----------
{
  const antes = MOTOR.saltear,
    avisar = MOTOR.avisar;
  // en la lista no hace falta ni dibujar. Con algo abierto (las skins, los gráficos) se dibuja para ver el cambio, pero nada avanza
  MOTOR.saltear = ms => (frenado() && !PAUSA.panel && !creando() && !(PAUSA.cuadros > 0 && PAUSA.cuadros--) ? true : !!(antes && antes.call(MOTOR, ms)));
  MOTOR.avisar = function (que, ...datos) {
    if (que === 'panel' && PAUSA.calla) return;
    if (frenado()) {
      if (que === 'paso') return;
      if (que === 'cuadro' && !creando()) datos[0] = 1e-4;
    }
    return avisar.call(this, que, ...datos);
  };
}
addEventListener('resize', () => (PAUSA.cuadros = 3));
const callado = fn => {
  PAUSA.calla = true;
  try {
    return fn();
  } finally {
    PAUSA.calla = false;
  }
};

// ---------- abrir y cerrar ----------
function pausar(panel) {
  if (!INI.hidden) return;
  if (!PAUSA.on) {
    MOTOR.menu(true);
    PAUSA.on = true;
    PAUSA.desde = performance.now();
    PAUSA.ocupado = C.ocupado;
    PAUSA.juega = JUGANDO;
    PAUSA.cuadros = 0;
    C.ocupado = true;
    if (!NET.on) {
      JUGANDO = false;
      sonidoMundo(false);
    }
    for (const k in K) K[k] = false;
    soltarMouse();
    PAU.hidden = false;
  }
  panel ? abrirEnPausa(panel) : volverALista();
}
function seguir() {
  if (!PAUSA.on) return;
  guardarPanel();
  PAUSA.on = false;
  PAU.hidden = true;
  C.ocupado = PAUSA.ocupado;
  JUGANDO = PAUSA.juega;
  sonidoMundo(true);
  if (!MOBILE)
    try {
      cv.requestPointerLock()?.catch?.(() => {});
    } catch (_) {}
}
// el panel vuelve a su lugar, adentro del celular
function guardarPanel() {
  const p = PANELES[PAUSA.panel];
  PAUSA.panel = null;
  if (!p) return;
  callado(() => p.cerrar());
  ta.append(p.el);
  PAU_P.replaceChildren();
}
function volverALista() {
  guardarPanel();
  pintarPausa();
}
function abrirEnPausa(id) {
  if (PAUSA.panel === id) return;
  guardarPanel();
  const p = PANELES[id];
  if (!p) return pintarPausa();
  PAUSA.panel = id;
  PAU_P.replaceChildren(
    nodo('button', 'prVo', 'Volver', () => volverALista()),
    p.el,
  );
  callado(() => (ABRIR.get(id) || p.abrir)());
  pintarPausa();
}
// un mod que cierra los menúes para que uno haga algo en el mundo (conectar cables, desde Electrical): también se va la pausa
{
  const antes = MOTOR.menu;
  MOTOR.menu = v => {
    if (v === true && PAUSA.on) seguir();
    return antes(v);
  };
}
// ---------- la lista ----------
const seVeEn = id => PANELES[id] && (SE_VE[id] ? SE_VE[id]() : true),
  EXTRAS = ['cocina', 'electrical', 'tele', 'waypoints'];
let saliendo = false;
function pintarPausa() {
  if (!PAUSA.on) return;
  const v = visita(),
    pr = progresion(),
    l = [nodo('h1', '', 'Pausa')],
    ir = (id, texto) => {
      if (!seVeEn(id)) return;
      const b = nodo('button', '', texto || PANELES[id].titulo, () => {
        saliendo = false;
        PAUSA.panel === id ? volverALista() : abrirEnPausa(id);
      });
      if (PAUSA.panel === id) b.setAttribute('aria-current', 'true');
      l.push(b);
    };
  PAU.classList.toggle('con', !!PAUSA.panel);
  if (saliendo) {
    l.push(
      nodo('h2', '', '¿Salir sin dormir?'),
      nodo('p', '', 'Lo que hiciste desde la última vez que dormiste no está guardado. Con una siesta alcanza para guardarlo.'),
      nodo('button', 'prG', 'No, seguir jugando', () => ((saliendo = false), seguir())),
      nodo('button', 'prX', 'Salir igual', salir),
    );
    PAU_L.replaceChildren(...l);
    return;
  }
  l.push(
    nodo(
      'p',
      '',
      (v ? 'En la partida de otro' : ACTUAL ? ACTUAL.nombre : '') +
        (pr ? ' · Día ' + DIA.n : '') +
        (NET.on ? '. Hay otros jugando: para ellos el juego sigue.' : pr ? '. Se guarda cada vez que dormís, aunque sea una siesta.' : '. Lo que hacés se guarda solo. Dormí para volver a aparecer donde estás.'),
    ),
    nodo('button', PAUSA.panel ? '' : 'prG', 'Seguir jugando', seguir),
  );
  if (pr && SE_VE.construir())
    l.push(
      nodo('button', '', 'Construir', () => {
        seguir();
        if (document.exitPointerLock) soltarMouse();
        C.abrir();
      }),
    );
  if (pr)
    l.push(
      nodo('button', '', 'Cuaderno: cómo se usa todo', () => {
        seguir();
        soltarMouse();
        abrirLibro();
      }),
    );
  ir('p2');
  ir('sk');
  ir('aj');
  ir('cot');
  ir('mods');
  if (pr) for (const id of EXTRAS) ir(id);
  if (NET.on && JUG.length > 1 && $('bG')) l.push(nodo('button', '', 'Ir con otro', () => (seguir(), $('bG').click())));
  if ($('hf') && !$('hf').hidden) l.push(nodo('button', '', 'Pantalla completa', () => $('hf').click()));
  if (!v && !PRESTADO) l.push(nodo('button', '', 'Salir de la partida', () => (pr ? (guardarPanel(), (saliendo = true), pintarPausa()) : salir())));
  PAU_L.replaceChildren(...l);
}
function salir() {
  saliendo = false;
  if (progresion()) {
    trabado = true;
    location.reload();
    return;
  }
  guardarPanel();
  PAUSA.on = false;
  PAU.hidden = true;
  C.ocupado = PAUSA.ocupado;
  INICIO.abrir();
}
// si otro cierra el panel (al entrar a una sala se cierra Multijugador), no queda un hueco
new MutationObserver(() => {
  const p = PANELES[PAUSA.panel];
  if (!p || p.abierto) return;
  NET.on ? seguir() : volverALista();
}).observe(PAU_P, { attributes: true, subtree: true, attributeFilter: ['hidden'] });

// si se crea una sala desde acá, el mundo vuelve a andar: hay otros
MOTOR.cuando('red', () => {
  if (!PAUSA.on) return;
  if (NET.on) {
    JUGANDO = PAUSA.juega;
    sonidoMundo(true);
  } else {
    JUGANDO = false;
    sonidoMundo(false);
  }
  pintarPausa();
});

// ---------- con qué se abre ----------
// Escape suelta el mouse sin que el juego vea la tecla. Si lo soltó el juego (el celular, un mueble), no es pausa
let soltoElJuego = 0;
{
  const antes = document.exitPointerLock;
  if (antes)
    document.exitPointerLock = function () {
      soltoElJuego = performance.now();
      return antes.call(document);
    };
}
function soltarMouse() {
  if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
}
const puedePausar = () =>
  INI.hidden && !PAUSA.on && !C.ocupado && !document.body.classList.contains('obra') && !MOTOR.menuAbierto?.() && !Object.values(PANELES).some(p => p.abierto) && !DUERMEN.has(casa) && !paso_;
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement || performance.now() - soltoElJuego < 600) return;
  // un momento, por si algo se abre justo con esto
  setTimeout(() => !document.pointerLockElement && puedePausar() && pausar(), 30);
});
MOTOR.tecla('Escape', () => (puedePausar() ? (pausar(), 'alto') : undefined), 45);
addEventListener(
  'keydown',
  e => {
    if (!PAUSA.on || creando()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat || performance.now() - PAUSA.desde < 250) return;
      return saliendo ? ((saliendo = false), pintarPausa()) : PAUSA.panel ? volverALista() : seguir();
    }
    if (e.target.closest?.('#prPau') && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!delNavegador(e) && (!['Tab', 'Enter', ' '].includes(e.key) || !PAU.contains(e.target))) e.preventDefault();
    if (e.key !== 'Enter') e.stopImmediatePropagation();
  },
  true,
);
for (const t of ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'mousemove']) PAU.addEventListener(t, e => e.stopPropagation(), { passive: true });
botonTactil('bp', ['...........', '...........', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '...........', '...........'], 'Pausa', () => puedePausar() && pausar());
MOTOR.ayuda(4, 'Escape pausa el juego', 'El botón de las dos rayitas pausa el juego');

// en progresión, lo que no es del celular se abre en la pausa, lo pida quien lo pida (la K, la J, otro mod)
function desviar() {
  for (const id in PANELES) {
    const p = PANELES[id];
    if (EN_CEL.includes(id) || ABRIR.has(id)) continue;
    const de = p.abrir;
    ABRIR.set(id, de);
    p.abrir = dato => (progresion() && !PAUSA.calla && INI.hidden ? pausar(id) : de(dato));
  }
}
MOTOR.cuando('listo', desviar, 130);
