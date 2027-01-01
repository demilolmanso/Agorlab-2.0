
// ==================== 3. los días, y dormir ====================
// cama: la última donde se durmió. base: la última en tierra, que es a donde llegan las compras si se durmió en el barco
// nave: la última vez se durmió arriba de la nave, y es ahí donde se despierta
const DIA = { n: 1, cama: 'm|carpa', base: 'm|carpa', gente: 1, nave: false };
// lo que pasó mientras uno dormía se le cuenta a los demás; despierto, cada uno lleva la misma cuenta
let vive = 0;
function pasarElTiempo(h) {
  if (!(h > 0)) return;
  window.PESCA.pasarHoras(h);
  pescarSolas(h);
  if (NET.host && paso_) enviar(['progresion-horas', num(h)]);
}
MOTOR.mensaje('progresion-horas', m => m[1] > 0 && m[1] < 25 && window.PESCA.pasarHoras(m[1]), { permiso: () => false });
let antesH = 7, // la hora del cuadro anterior
  delDia = null; // cuántas horas pasaron desde las seis de la mañana: viajando por el planeta la hora del lugar va y viene, y el día no se cobra dos veces
const camaDe = k => C.muebles().find(m => m.clave === k) || C.muebles().find(m => m.mueble === 'progresion:carpa');
// la cama de tierra: durmiendo en el barco, lo de la base sigue donde estaba
const camaBase = () => camaDe(DIA.base);
function pararEn(m) {
  if (m.mueble === BA) return pararEnBarco(m);
  // delante de la carpa, mirando para afuera
  const [x, , z] = m.mueble === 'progresion:carpa' ? alMundo(m, -1.9 - (visita() ? NET.yo : 0) * 0.9, 0, 3.4) : alMundo(m, m.caja[1] + 0.5, 0, 0);
  casa.P.x = x - casa.WR.x;
  casa.P.z = z - casa.WR.z;
  casa.P.y = casa.P.vx = casa.P.vy = casa.P.vz = 0;
  casa.P.yaw = Math.PI - m.giro;
  casa.P.pitch = -0.12;
  casa.AC.fin = true;
  casa.AC.rd = casa.P.yaw;
}
// las ramas que trae el mar: de a pocas, y no se juntan más de cinco
function traerRamas() {
  const hay = C.muebles().filter(m => m.mueble === 'progresion:atado' && AGUA.costa(m.x, m.z) > -20).length,
    c = camaBase(),
    z0 = c ? c.z : 0,
    ops = [];
  for (let i = hay; i < 5; i++) {
    const z = z0 + (Math.random() - 0.5) * 90,
      d = -(4 + Math.random() * 9);
    let x = 0;
    // la orilla no es derecha: se busca el lugar a esa distancia del agua
    while (x < 1500 && AGUA.costa(x, z) < d) x += 0.5;
    ops.push([claveNueva(), ['progresion:atado', 0, num(x), +AGUA.piso(x, z).toFixed(3), num(z), Math.floor(Math.random() * 8), 0, 0, 0]]);
  }
  if (ops.length) C.cambiar(ops);
  traerHallazgos();
}
// ---------- acostarse ----------
const DUERMEN = new Map(), // jugador -> { x, z, yaw, k }
  NOCHE = MOTOR.html('<div id="prNoche"></div>');
MOTOR.estilo('#prNoche{position:fixed;inset:0;z-index:4;background:#05070d;opacity:0;pointer-events:none;transition:opacity 1.1s ease}');
let saliDe = null, // dónde estaba parado al acostarse
  paso_ = 0, // 0 nada, 1 pasando la noche
  desde = 0;
// uno se levanta donde estaba, mirando para el otro lado
function volverAlPiso() {
  if (!saliDe) return;
  // en el barco, donde esté ahora
  if (typeof saliDe === 'function') saliDe = saliDe();
  casa.P.x = saliDe[0] - casa.WR.x;
  casa.P.z = saliDe[1] - casa.WR.z;
  casa.P.yaw = saliDe[2] + Math.PI;
  casa.P.pitch = -0.1;
  casa.P.y = casa.P.vx = casa.P.vy = casa.P.vz = 0;
  casa.AC.fin = true;
  casa.AC.rd = casa.P.yaw;
  saliDe = null;
}
const oscuro = v => (NOCHE.style.opacity = v);
// Hasta la mañana se duerme desde las ocho de la noche, para que los días no pasen volando. La siesta, a cualquier hora: dos horas, y también guarda.
// De noche se elige: parado, dormir; agachado, siesta
const SIESTA = 2,
  esDeNoche = () => !fueraT() && (horaAca() >= 20 || horaAca() < 6), // afuera de la Tierra no hay noche
  siestaYa = () => !esDeNoche() || agachado(),
  // en libre también (1/1/2027, de Demián: "deberías poder dormir incluso en modo libre"). Ahí lo construido se guarda solo: dormir guarda dónde está uno
  // y la hora, y es el lugar donde se vuelve al abrir la partida o al morir
  queDormir = () => (fueraT() ? 'Descansar 2 horas' : !esDeNoche() ? 'Siesta de 2 horas' : agachado() ? 'Siesta de 2 horas' : 'Dormir hasta mañana (agachado, siesta)');
function acostarse(m) {
  if (DUERMEN.has(casa) || paso_ || casa.paso) return;
  const lugar = gente() > 1 ? ([...DUERMEN.values()].some(d => d.lado === 1) ? -1 : 1) : 0,
    B = m.mueble === BA ? BARCOS.get(m.clave) : null,
    [x, , z] = B ? enCucheta(B, lugar) : m.mueble === 'progresion:carpa' ? alMundo(m, lugar * 0.46, 0, 0.1) : alMundo(m, m.caja[1] - m.caja[0] > 1.3 ? lugar * 0.4 : 0, 0, 0.75),
    d = { x: num(x), z: num(z), yaw: num((B ? 0 : Math.PI) - m.giro), lado: lugar, alto: B || m.mueble === 'progresion:carpa' ? 0 : 0.5 };
  // el barco se mueve: el que duerme va con él
  if (B)
    d.sigue = () => {
      [d.x, , d.z] = enCucheta(B, lugar);
      d.yaw = -B.giro;
    };
  d.siesta = siestaYa();
  DUERMEN.set(casa, d);
  saliDe = [casa.P.x + casa.WR.x, casa.P.z + casa.WR.z, casa.P.yaw];
  if (B) saliDe = desdeElBarco(B);
  if (!visita()) {
    DIA.cama = m.clave;
    DIA.nave = false;
    if (!B) DIA.base = m.clave;
  }
  desde = performance.now();
  casa.AC.cro = false;
  casa.AC.emo = null;
  casa.paso = acostado;
  C.ocupado = true;
  suena('tela', 0.9);
  suena('tela', 0.6, 0.5);
  enviar(['progresion-duerme', 1, d.x, d.z, d.yaw, lugar, d.siesta ? 1 : 0]);
  // esperando al otro queda a media luz
  oscuro(gente() > 1 ? 0.72 : 1);
}
function levantarse() {
  if (!DUERMEN.delete(casa)) return;
  if (casa.paso === acostado) casa.paso = undefined;
  C.ocupado = false;
  volverAlPiso();
  enviar(['progresion-duerme', 0]);
  oscuro(0);
}
function acostado(j, dt) {
  const d = DUERMEN.get(j),
    o = mandos(0, dt);
  if (!d) return void (j.paso = undefined);
  d.sigue?.();
  P.x = d.x - WR.x;
  P.z = d.z - WR.z;
  P.vx = P.vy = P.vz = 0;
  P.y = d.alto;
  AC.ts = 0;
  AC.by = d.yaw;
  P.yaw = d.yaw;
  animar(dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * (1 - Math.exp(-dt * 9));
  // para levantarse alcanza con moverse, como de una silla
  if (!paso_ && performance.now() - desde > 1300 && (Math.hypot(o.f, o.s) > 0.3 || P.jq)) levantarse();
  P.jq = false;
}
// la carpa es maciza y lo empujaría para afuera: se lo deja en su bolsa
MOTOR.cuando(
  'paso',
  () => {
    const d = DUERMEN.get(casa);
    if (!d || d.nave) return;
    d.sigue?.();
    casa.P.x = d.x - casa.WR.x;
    casa.P.z = d.z - casa.WR.z;
  },
  49,
);
const ACOSTADO = { baja: 0.6 };
for (const h of ['cadera', 'pecho', 'cabeza', 'brazoI', 'antebrazoI', 'brazoD', 'antebrazoD', 'piernaI', 'pantorrillaI', 'piernaD', 'pantorrillaD', 'pieI', 'pieD'])
  ACOSTADO[h] = [-90, 0, 0];
MOTOR.cuando('pose', (j, t) => {
  // en la nave se duerme sentado, con el asiento para atrás
  if (DUERMEN.has(j) && !window.NAVE?.de(j)) MOTOR.posar(t, ACOSTADO, 1);
});
// quien creó la partida: cuando están todos acostados, pasa la noche
function verSiDuermen() {
  if (visita() || paso_ || !DUERMEN.size || !JUG.every(j => DUERMEN.has(j) || DE_PASO.has(j))) return;
  if (DUERMEN.has(casa) && performance.now() - desde < 1200) return;
  paso_ = 1;
  oscuro(1);
  enviar(['progresion-noche']);
  setTimeout(() => {
    // con que uno haya elegido la siesta, es siesta. Si ya está por amanecer, se despiertan a la mañana
    const corta = (!esDeNoche() || [...DUERMEN.values()].some(d => d.siesta)) && !(horaAca() < 6 && horaAca() + SIESTA >= 6);
    if (!progresion()) dormirLibre(corta);
    else corta ? dormirSiesta() : amanecer();
    enviar(['progresion-dia', DIA.n, corta ? 2 : 1]);
    despertar();
  }, 1700);
}
// cada día empieza despejado. Si se durmió, la tormenta ya pasó mientras tanto; si no, se va yendo de a poco
function pasarTormenta() {
  const h = MOTOR.eventos.cuadro.find(q => q.pieza === 'clima' && q.orden === 90);
  if (h) for (let i = 0; i < 3; i++) h.fn(50);
}
function despejar(ya) {
  if (!window.CLIMA || visita()) return;
  // el clima que cada uno eligió para lo libre no se toca
  const suyo = leer('clima');
  CLIMA.elegir('despejado');
  if (ya) {
    pasarTormenta();
    // de nuevo, para que los demás lo reciban ya despejado
    CLIMA.elegir('despejado');
  }
  poner('clima', suyo);
}
function amanecer() {
  DIA.n++;
  despejar(true);
  crecerHuerta();
  // las seis de donde uno está
  const horas = mod24(6 - horaAca());
  pasarDurmiendo(horas);
  setHour(HOUR + horas);
  antesH = HOUR;
  delDia = 0;
  cobrarElDia();
  traerRamas();
  guardarDia();
}
function dormirSiesta() {
  pasarDurmiendo(SIESTA);
  setHour((HOUR + SIESTA) % 24);
  antesH = HOUR;
  if (delDia !== null) delDia += SIESTA;
  guardarDia();
}
// en libre no hay días ni ventas: pasa la hora y se guarda. LIBRE_D: { cama, base, nave, hora, x, z } de la última vez
let LIBRE_D = null;
function dormirLibre(corta) {
  setHour(corta ? (HOUR + SIESTA) % 24 : mod24(HOUR + mod24(6 - horaAca())));
  antesH = HOUR;
  if (visita() || PRESTADO || trabado || !ACTUAL) return;
  LIBRE_D = { cama: DIA.cama, base: DIA.base, nave: DIA.nave ? window.NAVE.guardada() : null, hora: num(HOUR) };
  poner('construir-mundo', C.exportar());
  contarCuenta();
  ACTUAL.jugada = Date.now();
  anotar();
  archivar(ACTUAL.id, juntar()).catch(() => {});
  NUBE.tocada();
  NUBE.sincronizar();
  aviso('Partida guardada', 2500);
}
// a donde se durmió por última vez, en libre. false si no hay a dónde
function volverLibre() {
  const q = LIBRE_D;
  if (!q) return false;
  Object.assign(DIA, { cama: q.cama, base: q.base, nave: !!q.nave });
  if (q.nave) {
    if (!window.NAVE.todas().some(N => N.clave === q.nave.k)) return false;
    // al lado, por si no se la puede subir
    Object.assign(casa.P, { x: q.nave.x + 2 - casa.WR.x, z: q.nave.z - casa.WR.z, y: 0, vx: 0, vy: 0, vz: 0 });
    window.NAVE.volver(q.nave);
    return true;
  }
  const m = C.muebles().find(m => m.clave === q.cama);
  if (!m) return false;
  pararEn(m);
  return true;
}
// todo lo que sigue andando mientras se duerme
function pasarDurmiendo(horas) {
  const pasa = [], // [en cuántas horas, qué]
    b_ = camaBase(),
    // el sol de los paneles es el de la base
    alla = b_ ? husoDe(b_.x, b_.z) : 0;
  // y los paneles cargan las baterías
  const pasar = h => {
    // de a una hora, para que la heladera se corte cuando se acaba la batería y no antes
    for (let t = 0; t < h - 1e-6; t += 1) {
      const d = Math.min(1, h - t);
      window.ELECTRICAL?.pasarHoras(HOUR + alla + ya + t, d);
      cargarDurmiendo(HOUR + alla + ya + t, d);
      gastarFrio(d);
      pasarElTiempo(d);
    }
  };
  // la camioneta pasa igual mientras uno duerme: se lleva lo que a esa hora siga fresco
  let ya = 0;
  for (const p of PASADAS) {
    // los que ya cargó mientras uno estaba despierto, no
    const l = cargasEntre(p, HOUR, horas);
    if (l.length) pasa.push([l[0][0], () => vender(l.map(q => q[1]), p)]);
  }
  // y los drones hacen sus viajes
  terminarViajes();
  for (const h of SALE) {
    const en = mod24(h - horaDron());
    if (en > 0 && en <= horas) pasa.push([en, () => viajesDormido(h)]);
  }
  for (const [en, hacer] of pasa.sort((a, b) => a[0] - b[0])) {
    pasar(en - ya);
    ya = Math.max(ya, en);
    hacer();
  }
  pasar(horas - ya);
  // el fuego se consume solo
  for (const m of C.muebles())
    if (m.mueble === 'progresion:fogon' && prendido(m)) {
      const n = queda(m) - Math.ceil(horas * 4);
      m.cambiar(n > 0 ? (n << 1) | 1 : 0);
    }
}
function despertar() {
  paso_ = 0;
  // el que está de visita con su nave, y despierto, sigue en lo suyo
  if (visita() && window.UNIVERSO?.dePaso() && !DUERMEN.has(casa)) return void (DUERMEN.clear(), oscuro(0), MOTOR.pintar('partidas'));
  const enNave = DUERMEN.get(casa)?.nave;
  DUERMEN.clear();
  if (casa.paso === acostado) casa.paso = undefined;
  C.ocupado = false;
  // el que durmió en la nave sigue sentado ahí
  if (enNave) window.NAVE.despierta();
  else if (saliDe) volverAlPiso();
  else {
    const m = camaDe(DIA.cama);
    if (m) pararEn(m);
  }
  setTimeout(() => oscuro(0), 350);
  MOTOR.pintar('partidas');
}
// lo del día pasa a ser lo guardado
function guardarDia() {
  if (visita() || PRESTADO || trabado || ACTUAL?.modo !== 'progresion') return;
  // el juego abierto en otra pestaña, con otra partida: guardar acá la pisaría
  if (leer('partida') !== ACTUAL.id) return void aviso('Abriste otra partida en otra pestaña: esta ya no se guarda. Cerrá una de las dos', 8000);
  anclarBarcos();
  DEL_DIA.set('construir-mundo', C.exportar());
  DEL_DIA.set('progresion-mundo', JSON.stringify({ dia: DIA.n, hora: num(HOUR), local: 1, va: num(delDia ?? 0), nave: DIA.nave ? window.NAVE.guardada() : null, cama: DIA.cama, base: DIA.base, gente: DIA.gente, cuenta: CUENTA, tala: guardarTala() }));
  try {
    for (const [k, v] of DEL_DIA) v === null ? sacarDeVerdad.call(localStorage, PRE + k) : ponerDeVerdad.call(localStorage, PRE + k, v);
  } catch (_) {
    aviso('No entra más en este navegador: el día no se pudo guardar', 6000);
    return;
  }
  ACTUAL.dia = DIA.n;
  ACTUAL.jugada = Date.now();
  anotar();
  archivar(ACTUAL.id, juntar()).catch(() => {});
  NUBE.tocada();
  NUBE.sincronizar();
}
// ---------- el reloj ----------
// un día son 24 minutos: la hora del motor corriendo sola hace una hora por minuto
let relojT = 0;
function reloj(dt) {
  if (!progresion()) return;
  document.body.classList.toggle('progre', true);
  hr.disabled = hp.disabled = true;
  if (visita()) return;
  const quiere = JUGANDO && !paso_;
  if (RUN !== quiere) togg(true);
  if (NET.host && horaTodos) {
    horaTodos = false;
    enviar(['h', 0]);
  }
  // si uno se queda despierto, a las seis también empieza otro día, pero no se guarda
  const paso = mod24(HOUR - antesH),
    hora = horaAca();
  if (JUGANDO) delDia = delDia === null ? (hora > 5.9 ? Math.max(0, hora - 6) : mod24(hora - 6)) : delDia + (paso < 1 ? paso : 0);
  if (JUGANDO && delDia >= 12 && hora >= 6 && hora < 12) {
    delDia = hora - 6;
    DIA.n++;
    despejar(false);
    crecerHuerta();
    traerRamas();
    cobrarElDia();
    enviar(['progresion-dia', DIA.n, 0]);
    MOTOR.pintar('partidas');
  }
  // la camioneta ya cargó
  if (JUGANDO && !paso_ && paso > 0 && paso < 1)
    for (const p of PASADAS) {
      const l = cargasEntre(p, antesH, paso);
      if (l.length) vender(l.map(q => q[1]), p);
    }
  antesH = HOUR;
  if ((relojT += dt) > 5) {
    relojT = 0;
    // cada persona nueva que entra trae su caña y su hacha
    if (gente() > DIA.gente && NET.host) {
      const c = camaBase();
      if (c) {
        const [x, , z] = alMundo(c, -2.6 - DIA.gente * 0.35, 0, 2.6);
        const [u, , w] = alMundo(c, -2.6 - DIA.gente * 0.35, 0, 4.2);
        C.cambiar([
          [claveNueva(), ['pesca:cana', 0, num(x), +AGUA.piso(x, z).toFixed(3), num(z), 3, 0, 0, 0]],
          [claveNueva(), ['progresion:hacha', 0, num(u), +AGUA.piso(u, w).toFixed(3), num(w), 1, 0, 0, 0]],
        ]);
      }
      DIA.gente = gente();
    }
  }
}
MOTOR.tecla('KeyT', () => (progresion() ? 'alto' : undefined), 5);

MOTOR.cuando('cuadro', dt => {
  verRuta();
  window.PESCA.frescura = progresion();
  // el pescado se va pasando: se anota cada media hora del juego
  if (progresion() && (JUGANDO || visita()) && !paso_ && (vive += dt) > 30) {
    vive -= 30;
    window.PESCA.pasarHoras(0.5);
    pescarSolas(0.5);
  }
  dibujar(dt);
  reloj(dt);
  if (progresion()) {
    gastarLena(JUGANDO ? dt : 0);
  }
  verSiDuermen();
});

// ---------- en línea ----------
MOTOR.cuando('bienvenida', mandarle => {
  if (progresion()) mandarle(['progresion-cuenta', CUENTA]);
  mandarle(['progresion', progresion() ? 1 : 0, DIA.n, sinRuta() ? 1 : 0]);
  for (const [j, d] of DUERMEN) {
    const m = ['progresion-duerme', 1, d.x, d.z, d.yaw, d.lado, d.siesta ? 1 : 0];
    mandarle(j === casa ? m : ['@', j.id, m]);
  }
});
const soloCentro = { permiso: () => false };
MOTOR.mensaje(
  'progresion',
  (m, de) => {
    if (!visita() || de !== 0) return;
    REMOTO = { prog: !!m[1], sinRuta: !!m[3] };
    DIA.n = Math.max(1, m[2] | 0);
    if (!REMOTO.prog) document.body.classList.remove('progre');
    INICIO.cerrar();
    if (REMOTO.prog) {
    }
    MOTOR.pintar('partidas');
  },
  soloCentro,
);
MOTOR.mensaje('progresion-duerme', (m, de) => {
  const j = porId(de);
  if (!j || j === casa) return;
  if (m[1] && m.slice(2, 5).every(Number.isFinite)) DUERMEN.set(j, { x: m[2], z: m[3], yaw: m[4], lado: m[5] === 1 ? 1 : m[5] === -1 ? -1 : 0, siesta: !!m[6] });
  else DUERMEN.delete(j);
});
MOTOR.mensaje('progresion-noche', () => (window.UNIVERSO?.dePaso() && !DUERMEN.has(casa)) || ((paso_ = 1), oscuro(1)), soloCentro);
MOTOR.mensaje(
  'progresion-dia',
  m => {
    DIA.n = Math.max(1, m[1] | 0);
    if (m[2]) {
      if (window.CLIMA && m[2] === 1) pasarTormenta();
      despertar();
    }
    MOTOR.pintar('partidas');
  },
  soloCentro,
);
MOTOR.cuando('saleJugador', j => DUERMEN.delete(j));
// al volver de lo de otro, lo propio se abre de nuevo
MOTOR.cuando('red', () => {
  if (!REMOTO || NET.on) return;
  const habia = REMOTO.prog || ACTUAL?.modo === 'progresion';
  REMOTO = null;
  if (!habia) return;
  trabado = true;
  setTimeout(() => location.reload(), 1800);
});
