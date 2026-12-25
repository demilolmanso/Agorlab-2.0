
// ==================== la energía ====================
// Junta el hambre y el cansancio. Baja sola, y más rápido con el esfuerzo; sube comiendo, y dormir la deja en un poco más de la mitad.
// En pantalla no se ve nada: se nota en el cuerpo, y el número está en el celular. Cada uno tiene la suya
const DORMIDO = 60, // a cuánto la deja dormir
  FLOJO = 30, // de acá para abajo se empieza a notar
  EN = { v: DORMIDO, contada: -1 },
  // de los demás: jugador -> cuánta tiene, para verlos cansados
  ENERGIAS = new Map(),
  // y de los invitados, por carnet, para cuando vuelvan. La guarda quien creó la partida
  DE_OTROS = new Map();
const cansar = n => {
    if (progresion() && n > 0) EN.v = Math.max(0, EN.v - n);
  },
  // 0 bien, 1 sin fuerzas
  cansancio = v => clamp(1 - v / FLOJO, 0, 1);
function dormirRepone() {
  EN.v = Math.max(EN.v, DORMIDO);
  EN.contada = -1;
}
function leerEnergia(q) {
  EN.v = Number.isFinite(q?.v) ? clamp(q.v, 0, 100) : DORMIDO;
  DE_OTROS.clear();
  for (const [k, v] of Object.entries(q?.otros || {})) if (Number.isFinite(v)) DE_OTROS.set(k, clamp(v, 0, 100));
}
const guardarEnergia = () => ({ v: num(EN.v), otros: Object.fromEntries([...DE_OTROS].map(([k, v]) => [k, num(Math.max(v, DORMIDO))])) });

// ---------- lo que gasta ----------
let saltos = null;
function gastar(dt) {
  const j = casa,
    v = Math.hypot(j.P.vx || 0, j.P.vz || 0);
  if (DUERMEN.has(j) || !(JUGANDO || visita())) return;
  // estar despierto: unos cuarenta por día. Caminar no agrega nada
  let n = 0.045;
  if (window.ICARO?.volando) n += 0.05;
  else if (AGUA.nada(j)) n += v > 0.4 ? 0.1 : 0.03;
  else if (v > 3.2) n += 0.1;
  cansar(n * dt);
  if (saltos !== null && j.P.jn > saltos) cansar(0.25);
  saltos = j.P.jn || 0;
}
// tirar la caña cuesta poco; sacar uno grande, bastante
MOTOR.cuando('pesca-esfuerzo', kg => cansar(kg ? clamp(kg * 0.55, 0.3, 7) : 0.6));
window.PESCA.sinFuerza = () => progresion() && EN.v <= 0.01;

// ---------- lo que da comer ----------
// un pescado chico entero alcanza para el desayuno. Da más si está a punto y si se hizo en la sartén, y menos si estaba pasado
const LO_QUE_DA = kg => 9 + 30 * Math.sqrt(Math.min(kg, 1.6));
MOTOR.cuando('cocina-bocado', b => {
  if (!progresion() || !(b.kg > 0)) return;
  // de a bocados suma lo mismo que entero
  EN.come = b.pez === EN.pez && EN.come ? EN.come : 0;
  EN.pez = b.pez;
  const antes = EN.come ? LO_QUE_DA(EN.come) : 0;
  EN.come += b.kg;
  EN.comeT = 0;
  EN.v = clamp(EN.v + (LO_QUE_DA(EN.come) - antes) * (0.4 + 0.6 * b.bien) * (b.modo === 'sarten' ? 1.15 : 1) * (b.estado === 'pasado' ? 0.6 : 1), 0, 100);
  EN.contada = -1;
});

// ---------- cómo se nota ----------
// cansado corre cada vez menos, y sin nada apenas camina
MOTOR.mando((i, o) => {
  if (i !== 0 || !progresion() || window.ICARO?.volando) return;
  const k = cansancio(EN.v);
  if (k <= 0) return;
  if (EN.v <= 0.01) {
    o.run = false;
    o.vel = Math.min(o.vel || VEL.caminar, VEL.caminar * 0.72);
  } else if (o.run || o.vel > 3) {
    o.vel = Math.min(o.vel || VEL.correr, VEL.correr * (1 - 0.55 * k));
    o.run = false;
  } else o.vel = (o.vel || VEL.caminar) * (1 - 0.2 * k);
}, 90);
const VENCIDO = { cadera: [8, 0, 0], pecho: [32, 0, 0], cabeza: [44, 0, 0], brazoI: [-9, 0, 3], antebrazoI: [-14, 0, 2], brazoD: [-9, 0, -3], antebrazoD: [-14, 0, -2] };
MOTOR.cuando(
  'pose',
  (j, t) => {
    // los demás siempre tienen un paso propio: es el que trae la red
    if (!progresion() || DUERMEN.has(j) || (j === casa && j.paso) || AGUA.nada(j) || j.P.y > 3) return;
    const k = cansancio(j === casa ? EN.v : (ENERGIAS.get(j) ?? 100));
    if (k <= 0.02) return;
    // respirando hondo, más seguido cuanto peor está
    const r = Math.sin(performance.now() / (900 - 420 * k)) * 0.06 * k;
    MOTOR.posar(t, { cadera: VENCIDO.cadera, pecho: VENCIDO.pecho, cabeza: VENCIDO.cabeza }, 0.85 * k + r);
    // los brazos caen, si no lleva nada ni está corriendo
    if (!MANOS.get(j) && Math.hypot(j.P.vx || 0, j.P.vz || 0) < 2) MOTOR.posar(t, { brazoI: VENCIDO.brazoI, antebrazoI: VENCIDO.antebrazoI, brazoD: VENCIDO.brazoD, antebrazoD: VENCIDO.antebrazoD }, 0.8 * k);
  },
  40,
);
// en primera persona: la vista sube y baja con la respiración, y cuando no da más se lo oye
MOTOR.vista(c => {
  if (c.j !== casa || !progresion()) return;
  const k = cansancio(EN.v);
  if (k < 0.35 || DUERMEN.has(casa)) return;
  const f = Math.sin(performance.now() / (900 - 420 * k));
  c.pitch += f * 0.009 * k;
  c.mover = [c.mover?.[0] || 0, (c.mover?.[1] || 0) - 0.05 * k + f * 0.012 * k, c.mover?.[2] || 0];
});
let jadeo = 0;
function jadear(dt) {
  const k = cansancio(EN.v);
  if (k < 0.6 || DUERMEN.has(casa) || AGUA.nada(casa) || (jadeo -= dt) > 0) return;
  jadeo = 3.4 - 1.6 * k;
  // sale el aire, y entra más finito
  T.ruido(0.62, 620, 0.02 * k, 0.16);
  setTimeout(() => T.ruido(0.5, 1250, 0.009 * k, 0.24), 900);
}

// ---------- en línea y en el celular ----------
let enviaT = 0;
MOTOR.cuando('cuadro', dt => {
  if (!progresion()) return;
  gastar(dt);
  jadear(dt);
  if (EN.come && (EN.comeT += dt) > 20) EN.come = 0;
  if ((enviaT += dt) < 1) return;
  enviaT = 0;
  if (Math.abs(EN.v - EN.contada) < 1.5) return;
  EN.contada = EN.v;
  enviar(['progresion-energia', num(EN.v), C.carnet]);
  MOTOR.pintar('energia');
});
MOTOR.mensaje('progresion-energia', (m, de) => {
  const j = porId(de);
  if (!j || j === casa || !Number.isFinite(m[1])) return;
  ENERGIAS.set(j, clamp(m[1], 0, 100));
  if (NET.host && /^[a-z0-9]{12}$/.test(m[2])) DE_OTROS.set(m[2], clamp(m[1], 0, 100));
});
// al que vuelve se le recuerda cómo estaba
MOTOR.mensaje('progresion-soy', (m, de) => {
  if (!NET.host || !progresion() || !DE_OTROS.has(m[1])) return;
  enviar(['progresion-estabas', m[1], DE_OTROS.get(m[1])]);
}, { soloCentro: true });
MOTOR.mensaje('progresion-estabas', m => {
  if (!visita() || m[1] !== C.carnet || !Number.isFinite(m[2])) return;
  EN.v = clamp(m[2], 0, 100);
  EN.contada = -1;
}, { permiso: () => false });
MOTOR.cuando('saleJugador', j => ENERGIAS.delete(j));

const comoEsta = v => (v > 75 ? 'Estás como nuevo.' : v > 45 ? 'Estás bien.' : v > FLOJO ? 'Ya te vendría bien comer algo.' : v > 10 ? 'Estás cansado: corrés menos.' : v > 0.01 ? 'No das más. Comé o andá a dormir.' : 'Sin fuerzas: no podés correr ni tirar la caña.');
MOTOR.estilo(`#enB{height:22px;border-radius:11px;background:#ffffff1f;overflow:hidden}#enB i{display:block;height:100%;border-radius:11px;background:#ffc56b;transition:width .4s}#enB.poca i{background:#e0563f}#enC{display:flex;flex-direction:column;gap:9px}#enC b{font-size:20px}#enC p{margin:0}`);
MOTOR.panel('energia', {
  titulo: 'Energía',
  orden: 4,
  icono: ['......##...', '.....##....', '....##.....', '...##......', '..#######..', '..#######..', '......##...', '.....##....', '....##.....', '...##......', '...........'],
});
MOTOR.seccion('energia', 10, '<div id="enC"><b id="enT"></b><div id="enB" role="img"><i></i></div><p id="enP"></p></div>', () => {
  const p = progresion(),
    v = Math.round(EN.v);
  $('enB').hidden = !p;
  $('enT').textContent = p ? 'Energía: ' + v + ' de 100' : 'La energía es del modo progresión';
  $('enP').textContent = p ? comoEsta(EN.v) : 'En una partida libre no te cansás.';
  $('enB').className = EN.v < FLOJO ? 'poca' : '';
  $('enB').setAttribute('aria-label', v + ' de 100');
  $('enB').firstChild.style.width = clamp(EN.v, 1.5, 100) + '%';
});
