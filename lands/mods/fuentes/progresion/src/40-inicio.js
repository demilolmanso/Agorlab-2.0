
// ==================== 4. la pantalla de inicio ====================
let JUGANDO = false;
const hace = t => {
    const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5 + 0.5);
    return d <= 0 ? 'jugaste hoy' : d === 1 ? 'jugaste ayer' : 'jugaste hace ' + d + ' días';
  },
  detalle = p => (p.modo === 'progresion' ? 'Progresión, día ' + (p.dia || 1) : 'Libre') + ' · ' + hace(p.jugada || Date.now()),
  nodo = (t, clase, texto, tocar) => {
    const e = document.createElement(t);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    if (tocar) {
      e.type = 'button';
      e.addEventListener('click', tocar);
    }
    return e;
  };
MOTOR.estilo(`#prIni{position:fixed;inset:0;z-index:40;display:flex;overflow:auto;overscroll-behavior:contain;color:#f6f3ea;font:500 16px/1.4 system-ui,sans-serif;touch-action:pan-y;user-select:none;-webkit-user-select:none;background:linear-gradient(90deg,#0b1219f2 0%,#0b1219d9 min(430px,62%),#0b121959 100%)}
#prIni[hidden]{display:none}#prIni .prC{box-sizing:border-box;width:min(460px,100%);margin:auto 0;padding:max(28px,env(safe-area-inset-top)) 28px 28px max(34px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:10px}
#prIni h1{margin:0 0 14px;font:800 58px/1 system-ui,sans-serif;letter-spacing:-.03em}#prIni h2{margin:0 0 4px;font:700 24px/1.2 system-ui,sans-serif}#prIni p{margin:0;color:#c8d0d6}
#prIni button{font:600 16px/1.25 system-ui,sans-serif;color:inherit;border:0;border-radius:8px;padding:13px 16px;min-height:48px;background:#ffffff1c;cursor:pointer;text-align:left}#prIni button:hover{background:#ffffff30}#prIni button:focus-visible,#prIni input:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}
#prIni .prP{display:flex;gap:6px}#prIni .prP>button:first-child{flex:1;min-width:0;padding:12px 16px}#prIni .prP b{display:block;font-weight:700;font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#prIni .prP small{font:500 14px system-ui,sans-serif;color:#c8d0d6}
#prIni .prM{width:50px;text-align:center;padding:0;letter-spacing:1px}#prIni .prF{display:flex;gap:8px;flex-wrap:wrap}#prIni .prF button{flex:1 1 130px;text-align:center}
#prIni button.prG{background:#ffc56b;color:#17130b}#prIni button.prG:hover{background:#ffd48f}#prIni button.prX{background:#a63a2c}#prIni button.prL{background:none;color:#c8d0d6;padding-left:0}#prIni button.prL:hover{color:#fff}
#prIni input{box-sizing:border-box;width:100%;font:600 18px system-ui,sans-serif;color:#fff;background:#ffffff1c;border:1px solid #ffffff40;border-radius:8px;padding:12px 14px;user-select:text;-webkit-user-select:text}
#prIni .prO{display:block;width:100%;border:2px solid transparent}#prIni .prO[aria-pressed=true]{border-color:#ffc56b;background:#ffffff26}#prIni .prO b{display:block;font-size:18px}#prIni .prO span{font:500 14px/1.4 system-ui,sans-serif;color:#c8d0d6}
@media (max-height:460px){#prIni h1{font-size:38px;margin-bottom:4px}#prIni .prC{padding-top:18px;padding-bottom:18px;gap:8px}}
body.progre #coCasa,body.progre #coLibre,body.progre #coParc,body.progre #coModo,body.progre #coTodo{display:none}`);
const INI = document.createElement('main');
INI.id = 'prIni';
INI.hidden = true;
const CAJA = nodo('div', 'prC');
INI.append(CAJA);
document.body.append(INI);
let ocupada = false; // abriendo otra: no se toca nada más
// Con esta pantalla abierta el mundo no está: ni se dibuja ni se mueve nada. Recién se prende al elegir la partida.
// Si hay alguien jugando en la de uno, sigue andando para él
let entrando = 0; // cuadros que faltan para mostrar el mundo ya armado
const quieto = () => !INI.hidden && !entrando && !NET.on,
  saltear_ = MOTOR.saltear;
MOTOR.saltear = ms => quieto() || !!(saltear_ && saltear_.call(MOTOR, ms));
const sonidoMundo = si => {
  try {
    if (typeof AUD !== 'undefined' && AUD) si ? AUD.resume() : AUD.suspend();
  } catch (_) {}
};
MOTOR.cuando('cuadro', () => {
  if (!entrando || --entrando) return;
  ocupada = false;
  INICIO.cerrar();
  if (!MOBILE)
    try {
      cv.requestPointerLock()?.catch?.(() => {});
    } catch (_) {}
});
const INICIO = {
  ver: 'lista',
  de: null,
  modo: 'progresion',
  abrir() {
    if (PRESTADO || visita()) return;
    JUGANDO = false;
    INICIO.ver = 'lista';
    INI.hidden = false;
    if (!NET.on) sonidoMundo(false);
    fondoInicio();
    NUBE.sincronizar();
    C.ocupado = true;
    if (document.exitPointerLock) document.exitPointerLock();
    for (const k in K) K[k] = false;
    INICIO.pintar();
  },
  cerrar() {
    INI.hidden = true;
    entrando = 0;
    sonidoMundo(true);
    if (!DUERMEN.has(casa)) C.ocupado = false;
    JUGANDO = true;
    NUBE.espera = null;
    if (ACTUAL?.sola && !visita()) (delete ACTUAL.sola, anotar());
    if (ACTUAL?.modo === 'libre' && !visita()) NUBE.tocada();
  },
  ir(ver, de) {
    INICIO.ver = ver;
    INICIO.de = de;
    INICIO.pintar();
  },
  async hacer(texto, fn) {
    if (ocupada) return;
    ocupada = true;
    CAJA.classList.remove('prPl');
    CAJA.replaceChildren(nodo('h2', '', texto));
    try {
      await fn();
    } catch (e) {
      console.error('Progresión:', e);
      ocupada = false;
      CAJA.replaceChildren(
        nodo('h2', '', 'No se pudo'),
        nodo('p', '', 'Este navegador no dejó guardar la partida. Si es una ventana privada, probá en una común. Lo que ya tenías sigue igual.'),
        nodo('button', '', 'Volver', () => INICIO.ir('lista')),
      );
      return;
    }
    ocupada = false;
  },
  pintar() {
    if (ocupada || INI.hidden) return;
    CAJA.classList.toggle('prPl', ['pintar', 'lugar'].includes(INICIO.ver));
    CAJA.replaceChildren(...VISTAS[INICIO.ver](INICIO.de));
    INI.scrollTop = 0;
  },
};
const directoDeOtro = () => PRESTADO || /^#\d{4}$/.test(location.hash) || !!vuelta.sala || visita();
const jugar = p => {
  // si justo se está trayendo lo último de la cuenta, se espera un poco: si no, se jugaría lo viejo
  if (NUBE.corriendo && !ocupada && !NET.on) {
    NUBE.espera = p.id;
    return void INICIO.hacer('Buscando lo último de tu cuenta…', async () => {
      await Promise.race([NUBE.corriendo, new Promise(ok => setTimeout(ok, 12000))]);
      if (trabado) return new Promise(() => {}); // se está abriendo de nuevo con lo último
      NUBE.cortar();
      NUBE.corriendo = null;
      ocupada = false;
      jugar(leerLista().find(q => q.id === p.id) || p);
      await new Promise(() => {});
    });
  }
  if (p.id === ACTUAL?.id) {
    if (ocupada) return;
    ocupada = true;
    CAJA.classList.remove('prPl');
    CAJA.replaceChildren(nodo('h2', '', 'Abriendo ' + p.nombre + '…'));
    // unos cuadros tapados, así cuando aparece ya está todo en su lugar
    setTimeout(() => (entrando = 10), 60);
    return;
  }
  INICIO.hacer('Abriendo ' + p.nombre + '…', () => irA(p.id));
};
const VISTAS = {
  lista() {
    const l = leerLista()
        .filter((p, _, t) => !p.sola || t.every(q => q.sola))
        .sort((a, b) => (b.jugada || 0) - (a.jugada || 0)),
      r = [nodo('h1', '', JUEGO.titulo)];
    for (const p of l) {
      const f = nodo('div', 'prP'),
        b = nodo('button', '', '', () => jugar(p)),
        m = nodo('button', 'prM', '•••', () => INICIO.ir('una', p));
      b.append(nodo('b', '', p.nombre), nodo('small', '', detalle(p)));
      if (typeof p.mini === 'string' && p.mini.startsWith('data:image/png')) {
        const i = nodo('img', 'prMini');
        i.src = p.mini;
        i.alt = '';
        b.prepend(i);
      }
      m.setAttribute('aria-label', 'Opciones de ' + p.nombre);
      f.append(b, m);
      r.push(f);
    }
    const f = nodo('div', 'prF');
    f.append(
      nodo('button', 'prG', 'Nueva partida', () => INICIO.ir('nueva')),
      nodo('button', '', 'Entrar con un código', () => INICIO.ir('codigo')),
    );
    r.push(f);
    if (NUBE.puede) r.push(nodo('button', 'prL', NUBE.on() ? NUBE.dicho || 'Tu cuenta de Google' : NUBE.mal ? NUBE.dicho : 'Guardar en tu cuenta de Google', () => INICIO.ir('nube')));
    return r;
  },
  nueva() {
    const n = nodo('input'),
      op = [
        ['progresion', 'Progresión', 'Empezás en una carpa, sin nada. Pescás, comés y dormís. Se guarda cuando te acostás.'],
        ['libre', 'Libre', 'Construís lo que quieras, sin límites. Se guarda solo.'],
      ].map(([id, t, d]) => {
        const b = nodo('button', 'prO', '', () => {
          INICIO.modo = id;
          op.forEach(q => q.setAttribute('aria-pressed', String(q === b)));
        });
        b.append(nodo('b', '', t), nodo('span', '', d));
        b.setAttribute('aria-pressed', String(INICIO.modo === id));
        return b;
      }),
      f = nodo('div', 'prF');
    n.type = 'text';
    n.maxLength = 30;
    n.placeholder = 'Nombre de la partida';
    n.setAttribute('aria-label', 'Nombre de la partida');
    n.value = INICIO.nombre || '';
    const empezar = () => {
      INICIO.nombre = n.value.trim();
      INICIO.ir('pintar');
    };
    n.addEventListener('keydown', e => e.key === 'Enter' && empezar());
    f.append(nodo('button', '', 'Volver', () => INICIO.ir('lista')), nodo('button', 'prG', 'Seguir', empezar));
    return [nodo('h2', '', 'Nueva partida'), n, ...op, f];
  },
  codigo() {
    const n = nodo('input'),
      e = nodo('p'),
      f = nodo('div', 'prF'),
      entrar = () => {
        if (!/^\d{4}$/.test(n.value.trim())) return void (e.textContent = 'El código tiene 4 números.');
        const c = n.value.trim();
        INICIO.cerrar();
        PANELES.p2.abrir();
        $('pi').value = c;
        unirse(c);
      };
    n.type = 'text';
    n.inputMode = 'numeric';
    n.maxLength = 4;
    n.placeholder = 'Código de 4 números';
    n.setAttribute('aria-label', 'Código de la partida');
    n.addEventListener('keydown', k => k.key === 'Enter' && entrar());
    f.append(nodo('button', '', 'Volver', () => INICIO.ir('lista')), nodo('button', 'prG', 'Entrar', entrar));
    return [nodo('h2', '', 'Entrar a la partida de otro'), nodo('p', '', 'Te lo pasa quien la creó: lo ve en su celular del juego, en Multijugador.'), n, e, f];
  },
  una(p) {
    const r = [nodo('h2', '', p.nombre), nodo('p', '', detalle(p)), nodo('button', 'prG', 'Jugar', () => jugar(p)), nodo('button', '', 'Cambiarle el nombre', () => INICIO.ir('nombre', p))];
    if (p.modo === 'progresion') r.push(nodo('button', '', 'Pasarla a libre', () => INICIO.ir('libre', p)));
    r.push(nodo('button', '', 'Borrarla', () => INICIO.ir('borrar', p)));
    r.push(nodo('button', 'prL', 'Volver', () => INICIO.ir('lista')));
    return r;
  },
  nombre(p) {
    const n = nodo('input'),
      f = nodo('div', 'prF'),
      listo = () => {
        const t = n.value.trim().slice(0, 30);
        if (t) {
          guardarLista(leerLista().map(q => (q.id === p.id ? { ...q, nombre: t } : q)));
          if (ACTUAL?.id === p.id) ACTUAL.nombre = t;
          NUBE.sincronizar();
        }
        INICIO.ir('lista');
      };
    n.type = 'text';
    n.maxLength = 30;
    n.value = p.nombre;
    n.setAttribute('aria-label', 'Nombre de la partida');
    n.addEventListener('keydown', e => e.key === 'Enter' && listo());
    f.append(nodo('button', '', 'Volver', () => INICIO.ir('una', p)), nodo('button', 'prG', 'Guardar', listo));
    return [nodo('h2', '', 'Cambiarle el nombre'), n, f];
  },
  libre(p) {
    const f = nodo('div', 'prF');
    f.append(
      nodo('button', '', 'No, dejarla así', () => INICIO.ir('una', p)),
      nodo('button', 'prX', 'Sí, pasarla a libre', () =>
        INICIO.hacer('Pasando a libre…', async () => {
          await pasarALibre(p.id);
          NUBE.sincronizar();
          ocupada = false;
          INICIO.ir('lista');
        }),
      ),
    );
    return [nodo('h2', '', '¿Pasar ' + p.nombre + ' a libre?'), nodo('p', '', 'Vas a poder construir sin límites, con todo lo que ya tenés. No se puede volver atrás: no va a ser progresión nunca más.'), f];
  },
  borrar(p) {
    const f = nodo('div', 'prF');
    f.append(
      nodo('button', '', 'No, dejarla', () => INICIO.ir('una', p)),
      nodo('button', 'prX', 'Sí, borrarla', () =>
        INICIO.hacer('Borrando…', async () => {
          await borrarPartida(p.id);
          NUBE.sincronizar();
          ocupada = false;
          INICIO.ir('lista');
        }),
      ),
    );
    return [nodo('h2', '', '¿Borrar ' + p.nombre + '?'), nodo('p', '', 'Se pierde todo lo que hay adentro y no se puede recuperar.' + (NUBE.on() ? ' También se borra de tu cuenta.' : '')), f];
  },
};
// con la pantalla abierta, el teclado es de ella
const delNavegador = e => /^F\d+$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey;
for (const t of ['keydown', 'keyup'])
  addEventListener(
    t,
    e => {
      if (INI.hidden) return;
      if (e.target.tagName === 'INPUT' && INI.contains(e.target)) return;
      if (t === 'keydown' && e.key === 'Escape' && INICIO.ver !== 'lista') INICIO.ir('lista');
      // las del navegador (F11, F5, Ctrl y otra) siguen andando
      if (!delNavegador(e) && (!['Tab', 'Enter', ' '].includes(e.key) || !INI.contains(e.target))) e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
for (const t of ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'mousemove']) INI.addEventListener(t, e => e.stopPropagation(), { passive: true });

// ---------- en el celular del juego ----------
MOTOR.panel('partidas', {
  titulo: 'Partidas',
  orden: 5,
  icono: ['...........', '.....#.....', '....###....', '...##.##...', '...#...#...', '..##.#.##..', '..#..#..#..', '.##.###.##.', '.#..###..#.', '###########', '...........'],
});
MOTOR.seccion('partidas', 10, '<p id="prQue"></p><button id="prVolver" class="b g" type="button">Volver a la pantalla de inicio</button>', () => {
  const v = visita();
  $('prQue').textContent = v
    ? progresion()
      ? 'Estás en la partida de otro, en progresión. Van por el día ' + DIA.n + '. El tiempo pasa cuando se acuestan todos.'
      : 'Estás en la partida de otro.'
    : !ACTUAL
      ? ''
      : ACTUAL.modo === 'progresion'
        ? ACTUAL.nombre + ', día ' + DIA.n + '. Se guarda cuando dormís, aunque sea una siesta: si salís antes, volvés a la última vez que dormiste.'
        : ACTUAL.nombre + ', en modo libre. Lo que hacés se guarda solo, y al dormir se guarda también dónde estás.';
  if (!v && ACTUAL && NUBE.on() && NUBE.dicho) $('prQue').textContent += ' ' + NUBE.dicho;
  $('prVolver').hidden = v || PRESTADO;
});
$('prVolver').addEventListener('click', () => {
  MOTOR.menu(true);
  // en progresión, lo de hoy no está guardado: se vuelve a como estaba a la mañana
  if (ACTUAL?.modo === 'progresion') {
    trabado = true;
    location.reload();
  } else INICIO.abrir();
});
MOTOR.seccion('construir', 5, '<p id="prCons" hidden>En progresión, las paredes, los pisos, las puertas y las luces se pagan al ponerlas, y si las sacás te devuelve todo. Los muebles se compran en la Tienda.</p>', () => ($('prCons').hidden = !progresion()));

// ==================== 5. al abrir ====================
MOTOR.cuando(
  'listo',
  () => {
    let directo = directoDeOtro();
    try {
      if (sessionStorage.getItem(PRE + 'partida-entra')) directo = true;
      sessionStorage.removeItem(PRE + 'partida-entra');
    } catch (_) {}
    // en un planeta, el modo libre también arranca en la costa que se eligió
    if (MI_PLANETA && ACTUAL?.modo === 'libre' && !Number.isFinite(vuelta.x) && !directoDeOtro()) {
      casa.P.x = X0 + 2;
      casa.P.z = Z0 - 4096 * Math.floor(Z0 / 4096);
      casa.WR.x = 0;
      casa.WR.z = 4096 * Math.floor(Z0 / 4096);
      casa.P.yaw = Math.PI / 2;
    }
    if (!PRESTADO && ACTUAL?.modo === 'libre')
      try {
        const d = JSON.parse(leer('progresion-libre') || 'null');
        if (d) leerCuenta(d);
        const q = d?.duerme;
        if (q && typeof q.cama === 'string' && typeof q.base === 'string') {
          LIBRE_D = { cama: q.cama, base: q.base, nave: q.nave && typeof q.nave === 'object' ? q.nave : null, hora: q.hora };
          if (!directoDeOtro() && !Number.isFinite(vuelta.x)) {
            if (Number.isFinite(q.hora)) setHour(q.hora);
            // cuando Construir terminó de poner todo
            let t = 0;
            const poner = dt => {
              if (!((t += dt) < 8 && !volverLibre())) MOTOR.eventos.cuadro.splice(MOTOR.eventos.cuadro.findIndex(h => h.fn === poner), 1);
            };
            MOTOR.cuando('cuadro', poner);
          }
        }
      } catch (_) {}
    if (!PRESTADO && ACTUAL?.modo === 'progresion') {
      let d = {};
      try {
        d = JSON.parse(localStorage.getItem(PRE + 'progresion-mundo') || '{}') || {};
      } catch (_) {}
      DIA.n = Math.max(1, d.dia | 0);
      DIA.gente = Math.max(1, d.gente | 0);
      if (typeof d.cama === 'string') DIA.cama = d.cama;
      DIA.nave = !!d.nave;
      DIA.base = typeof d.base === 'string' ? d.base : DIA.cama;
      leerCuenta(d.cuenta);
      leerTala(d.tala);
      setHour(Number.isFinite(d.hora) ? d.hora : 7);
      antesH = HOUR;
      document.body.classList.add('progre');
      despejar(true);
      // recién cuando Construir terminó de poner todo se sabe dónde está la carpa
      let t = 0;
      // mientras tanto, quieto: donde arranca el motor puede haber agua, y se largaba a nadar
      const espera = () => {
        P.vx = P.vy = P.vz = 0;
      };
      casa.paso = espera;
      const poner = dt => {
        const m = camaDe(DIA.cama);
        if (!m && (t += dt) < 8) return;
        MOTOR.eventos.cuadro.splice(MOTOR.eventos.cuadro.findIndex(h => h.fn === poner), 1);
        if (casa.paso === espera) casa.paso = undefined;
        if (!m) return;
        // la primera vez, cada cosa se apoya en la arena donde le tocó
        if (d.nuevo)
          C.cambiar(
            JSON.parse(C.exportar())
              .filter(([k]) => k[0] === 'm')
              .map(([k, v]) => [k, [v[0], 0, v[2], +AGUA.piso(v[2], v[4]).toFixed(3), ...v.slice(4)]]),
          );
        // en las primeras, el baúl estaba al costado de la ruta
        const b = JSON.parse(C.exportar()).find(([k, v]) => k === 'm|baul' && v[2] === 8.6);
        if (b) C.cambiar([[b[0], ['progresion:baul', 0, BAUL[0], +AGUA.piso(BAUL[0], BAUL[2]).toFixed(3), BAUL[2], ...b[1].slice(5)]]]);
        // las partidas de antes guardaban la hora sin decir de dónde: es la de la cama
        if (MUNDO_P && Number.isFinite(d.hora) && !d.local) setHour(d.hora - husoDe(m.x, m.z));
        antesH = HOUR;
        pararEn(m);
        window.NAVE.alDia(!d.cuenta?.av && !d.nuevo, m);
        if (d.nave) window.NAVE.volver(d.nave);
        delDia = d.local && Number.isFinite(d.va) ? d.va : null;
        if (!C.muebles().some(q => q.mueble === 'progresion:atado') || !C.muebles().some(q => q.mueble === 'progresion:hallado')) traerRamas();
      };
      MOTOR.cuando('cuadro', poner);
    }
    directo ? INICIO.cerrar() : INICIO.abrir();
    MOTOR.pintar('partidas');
    MOTOR.pintar('construir');
  },
  120,
);
