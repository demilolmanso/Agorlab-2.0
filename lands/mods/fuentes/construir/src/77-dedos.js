// ==================== construir con los dedos ====================
// Rehecho el 29/12/2026, pedido por él: era incómodo, y el catálogo tapaba. Un dedo usa la herramienta y dos mueven la vista, como antes. Además:
// - lo que se pone de a uno (un mueble, una casa que se mueve) se arrastra y recién se pone con el botón "Poner";
// - una palanca para correrse, y un botón para girar la vista con un dedo;
// - al tocar el mundo, o al elegir algo, el catálogo se pliega: queda una pastilla con lo elegido, que lo vuelve a abrir.
// Los botones se acomodan como los demás (controles/acomodar.js).
const ALZA = 44; // cuánto más arriba del dedo va lo que se lleva: si no, el dedo lo tapa
const conConfirmar = () => ED.herr === 'mueble' || (ED.herr === 'mano' && !!(ED.lleva || CARGA));
function plegarCat(v) {
  if (!MOBILE || ED.plegada === v) return;
  ED.plegada = v;
  BARRA.classList.toggle('plega', v);
  pintarDedos();
}
// recién elegido del catálogo: aparece en el medio, listo para llevarlo a su lugar
function alElegir() {
  if (!MOBILE) return;
  plegarCat(true);
  if (!conConfirmar()) return;
  ED.raton = { x: innerWidth / 2, y: innerHeight * 0.45, m: {} };
  ED.espera = true;
  pintarDedos();
}
function ponerYa() {
  if (!ED.raton) return;
  con(JUG[0]);
  mirar(ED.raton);
  const q = ED.va,
    seguia = !!(ED.lleva || CARGA);
  if (!q) return aviso('Ahí no se puede', 1500);
  terminar(ED.punto, q);
  // si no se pudo, queda para correrlo
  if (q.mal || (seguia && (ED.lleva || (CARGA && !copiando())))) return;
  if (copiando() && CARGA) return;
  ED.espera = false;
  ED.raton = null;
  FAN.length = 0;
  pintarDedos();
}
function dejarlo() {
  if (CARGA || MANOJO) soltarManojo();
  else if (ED.oculto) soltarMueble();
  ED.espera = false;
  ED.raton = null;
  ED.desde = null;
  FAN.length = 0;
  pintarBarra();
}
// copiar: el próximo toque elige una cosa y deja la herramienta lista para poner otra igual
let copiaDedo = false;
function copiarConDedo(e) {
  if (!copiaDedo) return false;
  copiaDedo = false;
  ED.raton = { x: e.clientX, y: e.clientY, m: {} };
  const era = ED.herr;
  copiarPieza();
  if (conConfirmar()) alElegir();
  else ED.raton = null;
  pintarDedos();
  return true;
}
const DEDOS_B = MOBILE && MOTOR.tiene('tactil') && typeof BOTONES !== 'undefined' ? MOTOR.html('<nav id="obD" aria-label="Construir" hidden></nav>') : null;
let pintarDedos = () => {};
if (DEDOS_B) {
  const D = {
    bien: ['..........#', '.........##', '........##.', '.......##..', '......##...', '##...##....', '.##.##.....', '..###......', '...#.......', '...........', '...........'],
    mal: ['##.......##', '###.....###', '.###...###.', '..###.###..', '...#####...', '....###....', '...#####...', '..###.###..', '.###...###.', '###.....###', '##.......##'],
    vista: ['...........', '...#####...', '.###...###.', '##..###..##', '#..#####..#', '#..#####..#', '##..###..##', '.###...###.', '...#####...', '...........', '...........'],
    copia: ['#######....', '#.....#....', '#.....#....', '#...#######', '#...#.....#', '#...#.....#', '#####.....#', '....#.....#', '....#.....#', '....#.....#', '....#######'],
  };
  MOTOR.estilo(`#obD button{position:fixed;z-index:5;padding:0;border:0;color:#fff;display:grid;place-items:center;touch-action:none;-webkit-tap-highlight-color:transparent;opacity:var(--ver,.92)}#obD[hidden],#obD [hidden]{display:none}#obD button:active{background:#0b0f16e6}#obD button[aria-pressed=true]{background:#ffc56b;color:#1a1206;box-shadow:none}#obD svg{display:block;shape-rendering:crispEdges}#obD #obPon{background:#3fae5f;box-shadow:none}#obD #obPon.mal{background:#8a3a34}#obD .gran[aria-pressed=true] em{color:#1a1206;text-shadow:none}
#obJo{position:fixed;z-index:4;border-radius:50%;box-sizing:border-box;border:2px solid #ffffff59;background:#0b0f1659;touch-action:none;opacity:var(--ver,.85)}#obJo i{position:absolute;left:50%;top:50%;width:36%;height:36%;margin:-18%;border-radius:50%;background:#ffffff8c;pointer-events:none}#obJo em{position:absolute;left:50%;top:100%;transform:translate(-50%,1px);font:600 10px/1.1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000}
#obPi,.obPi{display:flex;align-items:center;gap:.1em;font-size:22px;color:#fff;border-radius:.6em;background:#0b0f16d9}#obPi{position:fixed;z-index:5}#obPi button,.obPi button{width:1.9em;height:2em;border:0;background:none;color:inherit;display:grid;place-items:center;padding:0;touch-action:manipulation}#obPi svg,.obPi svg{width:1em;height:1em;display:block;shape-rendering:crispEdges}#obPi b,.obPi b{font:600 .6em system-ui,sans-serif;min-width:6.6em;text-align:center;white-space:nowrap}
body.tactil #obra{padding:0 6px calc(6px + env(safe-area-inset-bottom));gap:5px}body.tactil .obT{max-width:100%;padding:3px}body.tactil .obT button{height:46px;min-width:52px;padding:3px 4px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}body.tactil .obT svg{width:20px;height:20px}body.tactil .obT em{font:600 10px/1.1 system-ui,sans-serif;white-space:nowrap}
body.tactil #obOp{padding:7px 9px;gap:6px;overflow-y:auto;max-height:min(178px,34dvh);width:min(620px,100%)}body.tactil #obOp>*{flex:none}body.tactil .obC{width:62px}body.tactil .obC i{width:62px;height:42px}body.tactil .obF .b{min-height:36px}body.tactil .obP{width:32px;height:32px}
@media (orientation:landscape){body.tactil #obOp{width:calc(100vw - 30px - 322px*var(--tam,1));max-width:560px;max-height:min(156px,44dvh);align-self:flex-start;margin-left:calc(12px + 112px*var(--tam,1))}body.tactil.zurdo #obOp{margin-left:calc(12px + 210px*var(--tam,1))}}body.tactil #obOp .obCat{order:-2}body.tactil #obOp [data-fila=mueble],body.tactil #obOp [data-fila=pared],body.tactil #obOp [data-fila=puerta],body.tactil #obOp [data-fila=ventana]{order:-1}
body.tactil #obra.plega #obOp{display:none}#obCh{pointer-events:auto;border:0;border-radius:9px;background:#0b0f16f2;color:#fff;font:600 12.5px system-ui,sans-serif;min-height:36px;padding:0 12px;display:flex;align-items:center;gap:8px;max-width:46vw}#obCh[hidden]{display:none}#obCh span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#obCh i{font-style:normal;color:#ffc56b}
body.tactil #obPista{display:block;position:fixed;left:50%;top:calc(58px + env(safe-area-inset-top));transform:translateX(-50%);max-width:min(330px,60vw);opacity:0;transition:opacity .25s}body.tactil #obPista.va{opacity:1}@media (orientation:portrait){body.tactil #obPista{top:calc(112px + env(safe-area-inset-top));max-width:80vw}}
@media (orientation:portrait){#obD.tapa button:not(#obSa):not(#obRe):not(#obDe):not(#obMu),#obJo.tapa{display:none}}
body.acomodando #obD button,body.acomodando #obJo,body.acomodando #obPi{visibility:hidden}`);
  const boton = (id, dib, nombre, x, y, t, o, fn) => {
    const b = el('button', 'reB' + (t >= 54 ? ' gran' : ''), '');
    b.type = 'button';
    b.id = id;
    b.setAttribute('aria-label', o.largo || nombre);
    b.innerHTML = dibujarIcono(dib);
    if (fn) b.addEventListener('click', () => (b.blur(), fn()));
    DEDOS_B.append(b);
    // con el teléfono parado van más arriba: abajo está la pastilla
    lugarTactil(id, x, y, t, { de: 'construir', nombre, ...(o.a ? {} : { v: [x, y + 44, t] }), ...o });
    return b;
  };
  const Y = 62; // arriba de la barra
  const pon = boton('obPon', D.bien, 'Poner', 0, Y, 70, {}, ponerYa),
    gi = boton('obGi', DIB.gira, 'Girar', 80, Y, 56, { largo: 'Girar. Mantenido, de a poco' }),
    no = boton('obNo', D.mal, 'Dejar', 56, Y + 80, 46, {}, dejarlo),
    bo = boton('obBo', DIB.maza, 'Borrar', 112, Y + 80, 46, { largo: 'Borrar en vez de poner' }, () => {
      if (ED.lleva) return sacarLevantado(), dejarlo();
      ED.fijoCtrl = !ED.fijoCtrl;
      pintarBarra();
    }),
    ma = boton('obMa', DIB.cuarto, 'Cuarto', 146, Y + 5, 46, {}, () => ((ED.fijoMayus = !ED.fijoMayus), pintarBarra())),
    co = boton('obCo', D.copia, 'Copiar', 168, Y + 80, 46, { largo: 'Copiar algo que ya está' }, () => ((copiaDedo = !copiaDedo), copiaDedo && aviso('Tocá lo que quieras copiar', 2500), pintarDedos())),
    ca = boton('obCa', D.vista, 'Vista', 0, Y + 80, 46, { largo: 'Girar la vista con un dedo' }, () => ((ED.camara = !ED.camara), pintarDedos()));
  boton('obSa', DIB.sale, 'Salir', 0, 0, 44, { a: 'tr', firme: true }, () => construir(false));
  const re = boton('obRe', DIB.re, 'Rehacer', 56, 0, 44, { a: 'tr' }, () => rehacer()),
    de = boton('obDe', DIB.des, 'Deshacer', 112, 0, 44, { a: 'tr' }, () => deshacer()),
    mu = boton('obMu', DIB.muros, 'Paredes', 168, 0, 44, { a: 'tr' }, () => ((ED.corte = (ED.corte + 2) % 3), aviso(CORTES[ED.corte], 1500), pintarBarra()));
  // subir y bajar de piso
  const pi = MOTOR.html('<div id="obPi" hidden><button type="button" aria-label="Bajar un piso"></button><b></b><button type="button" aria-label="Subir un piso"></button></div>');
  pi.firstChild.innerHTML = dibujarIcono(DIB.abajo);
  pi.lastChild.innerHTML = dibujarIcono(DIB.arriba);
  pi.firstChild.addEventListener('click', () => subirPiso(-1));
  pi.lastChild.addEventListener('click', () => subirPiso(1));
  lugarTactil('obPi', 0, 0, 22, { a: 'tl', de: 'construir', nombre: 'Pisos', libre: true, clase: 'obPi', v: [0, 60, 22] });
  // girar: un toque gira como siempre; mantenido, de a 5 grados
  {
    let t = 0,
      n = 0;
    gi.addEventListener('pointerdown', e => {
      e.preventDefault();
      n = 0;
      clearInterval(t);
      const desde = performance.now();
      t = setInterval(() => performance.now() - desde > 380 && (n++, girarPieza(1, true)), 90);
    });
    const suelta = () => {
      if (!t) return;
      clearInterval(t);
      t = 0;
      if (!n) girarPieza(ED.herr === 'mueble' || ED.lleva ? 1 : 2);
    };
    gi.addEventListener('pointerup', suelta);
    for (const q of ['pointercancel', 'pointerleave']) gi.addEventListener(q, () => (clearInterval(t), (t = 0)));
  }
  // la palanca corre la vista
  const jo = MOTOR.html('<div id="obJo" hidden><i></i><em>Moverse</em></div>');
  lugarTactil('obJo', 10, Y + 14, 104, { a: 'bl', de: 'construir', nombre: ' ', palanca: true, v: [4, Y + 56, 104] });
  {
    let id = null;
    const va = e => {
      const r = jo.getBoundingClientRect(),
        R = r.width / 2,
        x = (e.clientX - r.left - R) / R,
        y = (e.clientY - r.top - R) / R,
        k = Math.min(1, 1 / Math.max(1e-3, Math.hypot(x, y)));
      OBJ_J.s = x * k;
      OBJ_J.f = -y * k;
      jo.firstChild.style.transform = `translate(${x * k * R * 0.62}px,${y * k * R * 0.62}px)`;
    };
    const fin = e => {
      if (e.pointerId !== id) return;
      id = null;
      OBJ_J.f = OBJ_J.s = 0;
      jo.firstChild.style.transform = '';
    };
    jo.addEventListener('pointerdown', e => {
      e.preventDefault();
      id = e.pointerId;
      try {
        jo.setPointerCapture(id);
      } catch (_) {}
      va(e);
    });
    jo.addEventListener('pointermove', e => e.pointerId === id && va(e));
    for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) jo.addEventListener(q, fin);
  }
  // la pastilla con lo elegido
  const ch = el('button', '', '');
  ch.id = 'obCh';
  ch.type = 'button';
  ch.addEventListener('click', () => plegarCat(false));
  $('obOp').before(ch);
  const elegido = () => {
    const h = ED.herr,
      q = { mueble: MUEBLES, pared: PAREDES, puerta: ABERTURAS, ventana: ABERTURAS, techo: TECHOS }[h];
    return (q && q.get(SEL[h]?.[0])?.nombre) || (ED.lleva ? ED.lleva.def.nombre : TOOLS[h].nombre);
  };
  MOTOR.estilo('body.enNave #coUsa,body.alLado #coUsa{display:none}'); // lo dice el botón de la mano
  let pistaT = 0,
    pistaA = '';
  const pone = (e, v) => e.hidden === !!v && (e.hidden = !v);
  pintarDedos = () => {
    pone(DEDOS_B, ED.on);
    pone(jo, ED.on);
    pone(pi, ED.on);
    if (!ED.on) return;
    // parado, el catálogo abierto ocupa ese lugar: los de los costados esperan
    const tapa = !ED.plegada && !!$('obOp').firstChild;
    DEDOS_B.classList.toggle('tapa', tapa);
    jo.classList.toggle('tapa', tapa);
    const h = ED.herr,
      c = conConfirmar(),
      lleva = !!(ED.lleva || CARGA);
    pone(pon, c && ED.raton);
    pone(no, (c && ED.raton) || lleva || (MANOJO && h === 'maza'));
    pone(gi, c || h === 'dibujo' || h === 'escalera' || (h === 'techo' && techoElegido()));
    pone(ma, ['pared', 'piso'].includes(h));
    rotulo('obMa', h === 'pared' ? 'Cuarto' : 'Todo');
    ma.setAttribute('aria-pressed', String(!!ED.fijoMayus));
    pone(bo, ED.lleva || ['pared', 'piso', 'puerta', 'ventana', 'techo', 'muelle', 'pileta'].includes(h) || (h === 'escalera' && typeof SEL.baja === 'string'));
    rotulo('obBo', ED.lleva && window.CONSTRUIR.caja?.guarda?.() ? 'Guardar' : 'Borrar');
    bo.setAttribute('aria-pressed', String(!!ED.fijoCtrl && !ED.lleva));
    ca.setAttribute('aria-pressed', String(!!ED.camara));
    co.setAttribute('aria-pressed', String(copiaDedo));
    pone(co, !lleva && (ED.plegada || !$('obOp').firstChild));
    pi.querySelector('b').textContent = nombrePiso(ED.nivel);
    pone(ch, ED.plegada && $('obOp').firstChild);
    ch.replaceChildren(el('span', '', elegido()), el('i', '', 'Cambiar'));
    const p = $('obPista');
    if (p.textContent !== pistaA) {
      pistaA = p.textContent;
      p.classList.add('va');
      clearTimeout(pistaT);
      pistaT = setTimeout(() => p.classList.remove('va'), 4500);
    }
  };
  let dT = 0,
    antes_ = '';
  MOTOR.cuando('cuadro', dt => {
    if ((dT += dt) < 0.1) return;
    dT = 0;
    const k = [ED.on, !!ED.raton, !!ED.lleva, !!CARGA, !!MANOJO, ED.herr, ED.nivel].join();
    if (k !== antes_) ((antes_ = k), pintarDedos());
    if (ED.on && ED.raton && conConfirmar()) pon.classList.toggle('mal', !ED.va || !!ED.va.mal);
  });
}
