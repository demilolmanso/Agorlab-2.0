// ==================== la nave ====================
// La camioneta que vuela (27/12/2026, idea de Demián). Se compra en la Tienda y a la mañana está cerca de donde se durmió.
// Dos modos, con la R: en tierra es una camioneta, con la conducción que tenía en proyect; volando, las cuatro ruedas se acuestan
// y tiran para abajo, como la del Gremio, y la de auxilio es el propulsor fuerte. Con ella se llega al espacio.
// Medidas propias: el cero es el piso, en el medio; la trompa va para +z y +x es el lado del que maneja
/*NAVE*/
{
const NA = 'progresion:nave',
  NAVES = new Map(), // clave -> dónde está y qué hace
  RUE = Object.values(NAVE.ruedas),
  RADIO = 0.36,
  LARGO_N = 4.4,
  FLOTA = 0.95, // a cuánto del suelo queda flotando
  ASIENTO = [0.45, -0.42],
  // los que van sin manejar: el de al lado, y dos sentados en el borde de atrás del techo, mirando para atrás y con las piernas colgando
  // (28/12/2026, idea de Demián). Van fijos: de ahí no se caen. [x, z, altura de la cadera, mira para atrás]
  SILLAS = { acomp: [-0.45, -0.42], techo0: [0.55, -1.62, 1.9, true], techo1: [-0.55, -1.62, 1.9, true] },
  VAN = Object.keys(SILLAS),
  dePasoN = k => k.startsWith('m|v'), // la de alguien que vino volando desde su mundo
  sillaDe = (N, j) => VAN.find(p => N[p] === j),
  naveDe = j => [...NAVES.values()].find(N => N.piloto === j || sillaDe(N, j)),
  // el perfil de la SUV de proyect, tal cual
  CARP = { vmax: 30, acc: 5.4, brake: 9, rev: 7, lock: 0.55, vs: 20, srate: 1.7, mu: 0.88, align: 7, hbAlign: 1.3, drift: 0.15, scrub: 0.8, roll: 0.5, pitch: 0.4 },
  // volando: con el acelerador a fondo, con la de auxilio, y con ella bien arriba. Igual que Ícaro, pasando los 1900 m todo va cada vez más rápido
  VUELO = { minimo: 10, rapido: 78, fondo: 105, alto: 150, orbita: 1900, techo: 14000 }, // el techo es solo para los mundos sin planeta: en los demás se llega hasta el sol,
  mia = N => N.piloto === casa,
  conmigo = N => mia(N) || !!sillaDe(N, casa), // la llevo, o voy al lado
  suaveN = (dt, k) => 1 - Math.exp(-dt * k),
  sube01 = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// el respaldo del que maneja va aparte, para poder acostarlo
// en el modelo estaba adelante de donde va la espalda (va)
const RESPALDO = { eje: [0.66, -0.14], va: [0.66, -0.53], es: (x, y, z) => Math.abs(x) > 0.15 && Math.abs(x) < 0.78 && y > 0.6 && y < 1.25 && z > -0.32 && z < -0.05 };
const mallaNave = (n, e = 1) =>
  malla('nave-' + n, () => {
    const resp = n === 'respaldo' || n === 'respaldo2',
      I = new Int16Array(Uint8Array.from(atob(NAVE.t[resp ? 'caja' : n]), c => c.charCodeAt(0)).buffer),
      puntos = [],
      uv = [];
    for (let i = 0; i < I.length; i += 5) {
      if (resp || n === 'caja') {
        const t = i - (i % 15);
        if ([0, 5, 10].every(o => RESPALDO.es(I[t + o] / 8000, I[t + o + 1] / 8000, I[t + o + 2] / 8000)) !== resp) continue;
        if (resp && I[t] > 0 !== (n === 'respaldo')) continue;
      }
      if (resp) {
        puntos.push(I[i] / 8000, I[i + 1] / 8000 - RESPALDO.eje[0], I[i + 2] / 8000 - RESPALDO.eje[1]);
        uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
        continue;
      }
      puntos.push(I[i] / 8000 / e, I[i + 1] / 8000 / e, I[i + 2] / 8000 / e);
      uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
    }
    return MOTOR.modelo({ puntos, uv, imagen: NAVE.im });
  });
mueble({ id: 'nave', nombre: 'Camioneta voladora', suelto: true, pasa: true, caja: [-0.5, 0.5, 0.3, 0.8, -0.5, 0.5] });

// ---------- dónde está ----------
const alN = (N, x, y, z) => { const [a, b, c] = qrot(N.q, x, y, z); const o = N.ve || [N.x, N.y, N.z]; return [o[0] + a, o[1] + b, o[2] + c]; },
  // el suelo de verdad: la tierra, o un piso construido que esté a mano
  sueloN = (x, z, y) => Math.max(AGUA.piso(x, z), C.algo() ? C.suelo(x, z, y + 0.7) : -99),
  // lo que hay abajo para no meterse: el agua también frena
  abajoN = (x, z, y) => Math.max(sueloN(x, z, y), AGUA.costa(x, z) > 0 ? (AGUA.altura(x, z) ?? AGUA.nivel) : -99),
  puntoN = (N, lx, lz, g = N.giro) => [N.x + lx * Math.cos(g) + lz * Math.sin(g), N.z - lx * Math.sin(g) + lz * Math.cos(g)],
  datoN = N => [NA, 0, num(N.x), +N.y.toFixed(3), num(N.z), 0, 0, Math.round((((N.giro * 1800) / Math.PI) % 3600) + 3600) % 3600, 0],
  guardarNave = N => !visita() && C.cambiar([[N.clave, datoN(N)]]);
// el baúl, atrás de los asientos: entra lo mismo que en un contenedor (28/12/2026, pedido de Demián). No se vende solo
window.PESCA.guarda(NA, {
  nombre: 'Baúl de la camioneta',
  kg: 160,
  n: 160,
  suena: 'puerta',
  dura: [12, 12, 24, 12],
  sinUso: true,
  deTodo: true, // también lo que se junta: minerales, caracolas, papas. Los minerales pesan
  alcance: 4.2,
  sitio: m => { const N = NAVES.get(m.clave); return N && { x: N.x, y: N.y, z: N.z, giro: N.giro }; },
  // el de una nave que está de paso no se abre: lo que tiene adentro quedó en su mundo
  cierra: m => { const N = NAVES.get(m.clave); return !N || dePasoN(m.clave) || !!N.vuela || Math.abs(N.v) > 1 || !!casa.paso; },
  hueco: { l: [0.9, 1.04, 1.18].map(y => [-0.62, 0.62, y, 0.14, -1.86, -1.2, 4]), sale: 0 },
});
const abrirBaul = N => { if (dePasoN(N.clave)) return void suena('sordo', 0.5); MOTOR.ruido('baul', 0.7); const m = C.muebles().find(m => m.clave === N.clave); if (m) window.PESCA.abrir({ ...m, nombre: 'Baúl de la camioneta' }); };
// contra qué choca: paredes, árboles y piedras. Devuelve cuánto lo corre
// contra qué fue: un árbol suena a tronco y ramas; lo demás, a carrocería contra algo que no se mueve
let chocoT = 0;
function chocaSuena(N, x, z, v) {
  const ya = performance.now();
  // apretando contra el tronco no suena otra vez: solo si viene con envión
  if (ya - chocoT < (v > 5 ? 500 : 1800)) return;
  chocoT = ya;
  let arbol = false;
  const L = BOS.C * BOS.T;
  if (MUNDO_P && !enL(x)) for (let i = Math.floor((x - 5) / L); i <= Math.floor((x + 5) / L); i++) for (let k = Math.floor((z - 5) / L); k <= Math.floor((z + 5) / L); k++) for (const q of PARCELAS_B.get(i + ',' + k) || []) if (FORMAS_B[q[0]]?.tronco && q[0].slice(0, 4) !== 'roca' && Math.hypot(q[1] - x, q[2] - z) < 3.4) arbol = true;
  MOTOR.ruido(arbol ? 'choqueArbol' : 'choqueDuro', clamp(v / 11, 0.35, 1.5), { x, z, alcance: 110, ritmo: clamp(1.12 - v / 90, 0.85, 1.1) });
}
function chocaN(x, z, giro, y, clave) {
  let n = 0;
  for (const lz of [1.55, 0, -1.4])
    for (const lx of [0.55, -0.55]) {
      const X = x + lx * Math.cos(giro) + lz * Math.sin(giro),
        Z = z - lx * Math.sin(giro) + lz * Math.cos(giro);
      if (C.algo()) {
        const [a, b] = C.correr(X, Z, y + 0.35);
        n += Math.hypot(a - X, b - Z);
      }
      if (window.BOSQUE_CHOCA) n += window.BOSQUE_CHOCA(X, Z, y, 0.45);
      for (const o of NAVES.values()) if (o.clave !== clave && Math.abs(o.y - y) < 1.7 && Math.hypot(o.x - X, o.z - Z) < 1.5) n += 0.5;
    }
  return n;
}
// la primera mañana: en un lugar parejo y seco cerca de donde se durmió
function dondeDejar(b, otras) {
  for (let r = 7; r < 90; r += 2)
    for (let i = 0; i < 20; i++) {
      const x = b.x + Math.cos((i / 20) * 6.283) * r,
        z = b.z + Math.sin((i / 20) * 6.283) * r,
        y = AGUA.piso(x, z);
      if (AGUA.costa(x, z) > -5 || otras.some(o => Math.hypot(o[0] - x, o[2] - z) < 7)) continue;
      if (C.muebles().some(m => Math.hypot(m.x - x, m.z - z) < 4)) continue;
      const g = Math.atan2(x - b.x, z - b.z);
      if ([[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, c]) => Math.abs(AGUA.piso(x + a, z + c) - y) > 0.7)) continue;
      if (chocaN(x, z, g, y) > 0 || (C.algo() && C.suelo(x, z, y + 3) > y + 0.2)) continue;
      return [x, y, z, g];
    }
  return null;
}
// ---------- el motor antigravedad ----------
// (29/12/2026, idea de Demián: la camioneta es "parte de cosas que ya tenés al inicio", y para volar "requiere un motor antigravedad que tengas que
// comprar".) Llega en su caja, se lleva en la mano y se le pone a la camioneta con la E. En el modo libre vuelan todas
const MOTORAV = 'progresion:motorav',
  lasNaves = () => C.muebles().filter(m => m.mueble === NA && !dePasoN(m.clave)),
  vuelaN = k => !progresion() || !!CUENTA.av[k] || dePasoN(k),
  // ¿ya hay un motor, comprado o puesto, para cada camioneta?
  sobraMotor = id =>
    id === MOTORAV &&
    lasNaves().filter(m => !CUENTA.av[m.clave]).length <=
      [...CUENTA.pide, ...Object.values(CUENTA.cajas)].filter(q => q === MOTORAV).length + C.muebles().filter(m => m.mueble === MOTORAV).length + (CUENTA.inv[MOTORAV] || 0) + JUG.flatMap(j => MANOS.get(j) || []).filter(q => q && q[0] === 'motorav').length + window.PESCA.inventario().filter(q => q[0] === 'motorav').length,
  mallaMotorAv = () =>
    malla('motorav', () =>
      conColores(
        pegar(
          cajaB([0, 0.03, 0], [0.5, 0.06, 0.42], 0.015, '#3a4249'),
          cajaB([0, 0.17, 0], [0.4, 0.24, 0.34], 0.04, '#c4ccd1'),
          // la bobina: una franja celeste que da la vuelta
          cajaB([0, 0.17, 0], [0.42, 0.07, 0.36], 0.012, '#59d8ff'),
          cajaB([0, 0.31, 0], [0.24, 0.05, 0.22], 0.02, '#5b646b'),
          cajaB([0, 0.345, 0], [0.13, 0.03, 0.12], 0.012, '#59d8ff'),
          ...[-1, 1].flatMap(s => [cajaB([s * 0.235, 0.17, 0], [0.03, 0.2, 0.05], 0.008, '#e2562e'), cajaB([s * 0.15, 0.1, 0.18], [0.04, 0.04, 0.05], 0.006, '#23272c'), cajaB([s * 0.15, 0.1, -0.18], [0.04, 0.04, 0.05], 0.006, '#23272c')]),
        ),
      ),
    );
mueble({ id: 'motorav', nombre: 'Motor antigravedad', caja: [-0.25, 0.25, 0, 0.36, -0.21, 0.21], usos: AGARRAR });
PARTES[MOTORAV] = () => [[mallaMotorAv()]];
window.PESCA.llevar('motorav', { mueble: MOTORAV, nombre: 'Motor antigravedad', radio: 0.4, enMano: deMano(() => [[mallaMotorAv()]], 0.3) });
PEDIDOS.motorAv = k => void (typeof k === 'string' && lasNaves().some(m => m.clave === k) && (CUENTA.av[k] = 1));
function ponerMotor(N) {
  const m = [...manos()],
    i = m.findIndex(q => q && q[0] === 'motorav');
  if (i < 0) return;
  m[i] = 0;
  T.cambiarManos(casa, m);
  pedir('motorAv', N.clave);
  suena('chapa', 0.6);
  suena('prendeMotor', 0.8, 0.35);
  MOTOR.chispas({ x: N.x, y: N.y + 0.7, z: N.z, cuantas: 24, color: [90, 215, 255], color2: [200, 245, 255], vel: 1.6, dir: [0, 1, 0], abre: 1.2, vida: 0.8, tam: 0.04, peso: 1 });
  aviso(MOBILE ? 'Listo: ahora vuela. Subite y tocá Volar' : 'Listo: ahora vuela. Subite y apretá la R', 6000);
}
window.NAVES_LLEGAN = () => {
  const n = CUENTA.pide.filter(id => id === NA).length,
    b = elBaul(C.muebles()) || camaBase(),
    van = [];
  CUENTA.pide = CUENTA.pide.filter(id => id !== NA);
  for (let i = 0; i < n && b; i++) {
    const q = dondeDejar(b, van);
    if (!q) break;
    van.push(q);
    const k = claveNueva();
    // las que se compraron antes del 29/12/2026 venían con el motor
    CUENTA.av[k] = 1;
    C.cambiar([[k, datoN({ x: q[0], y: q[1], z: q[2], giro: q[3] })]]);
  }
  darCamioneta(b);
  return Array(n - van.length).fill(NA);
};
// al que no tiene ninguna, una cerca de donde duerme
function darCamioneta(b) {
  if (!b || CUENTA.pide.includes(NA) || lasNaves().length) return false;
  const q = dondeDejar(b, []);
  if (q) C.cambiar([[claveNueva(), datoN({ x: q[0], y: q[1], z: q[2], giro: q[3] })]]);
  return !!q;
}
function verNaves() {
  const hay = new Set();
  for (const m of C.muebles()) {
    if (m.mueble !== NA) continue;
    hay.add(m.clave);
    if (NAVES.has(m.clave)) continue;
    const g = (m.estado * Math.PI) / 1800;
    NAVES.set(m.clave, { clave: m.clave, x: m.x, y: m.y, z: m.z, giro: g, va: g, cab: 0, vuelco: 0, q: [0, Math.sin(g / 2), 0, Math.cos(g / 2)], v: 0, vx: 0, vy: 0, vz: 0, dobla: 0, rl: 0, pt: 0, rlv: 0, ptv: 0, patina: 0, clava: false, gira: 0, vuela: 0, alas: 0, baja: false, px: 0, py: 0, pica: 0, gas: 0, rollo: 0, ladeo: 0, rueda: 0, pulso: 0, despega: 0, miraX: 0, miraY: 0, p0: 0, empuje: 0, piloto: null, acomp: null, mando: 0, R: null, t: Math.random() * 9 });
  }
  for (const [k, N] of NAVES)
    if (N.viaja) N.viaja = !hay.has(k); // la mía, mientras el mundo al que llego (o al que vuelvo) la anota
    else if (!hay.has(k)) {
      if (conmigo(N)) bajarse(1);
      quitarNave(N);
      NAVES.delete(k);
    }
}

// ---------- en tierra: la conducción de proyect ----------
const M_ = { th: 0, st: 0, hb: false, turbo: false, pulso: false, mx: 0, my: 0, s: 0 };
function conducir(N, dt) {
  const P_ = CARP, { th, st, hb } = M_, tb = M_.turbo && th > 0,
    vmax = P_.vmax * (tb ? 1.35 : 1),
    acc = P_.acc * (tb ? 1.45 : 1);
  let v = N.v, a = 0;
  if (th > 0) a = v < -0.5 ? P_.brake : acc * th * Math.max(0, 1 - Math.pow(Math.max(0, v) / vmax, 3.2));
  else if (th < 0) a = v > 0.5 ? P_.brake * th : v > -P_.rev ? acc * 0.55 * th : 0;
  else a = -Math.sign(v) * Math.min(Math.abs(v) / dt, 1.1 + Math.abs(v) * 0.035);
  if (hb) a -= Math.sign(v) * Math.min(Math.abs(v) / dt, P_.brake * 0.5);
  if (v > vmax && th >= 0) a = Math.min(a, -2.5);
  // en una loma tira para abajo (en proyect era todo plano)
  a += 9.8 * 0.6 * Math.sin(N.cuesta || 0) * (Math.abs(v) > 0.3 || th ? 1 : 0);
  const v0 = v;
  v += a * dt;
  if (th === 0 && Math.sign(v) !== Math.sign(v0)) v = 0;
  const lock = (P_.lock * 1.13) / (1 + Math.abs(v) / P_.vs),
    rate = (st ? P_.srate : P_.srate * 1.7) * 1.35;
  N.dobla += clamp(st * lock - N.dobla, -rate * dt, rate * dt);
  const av = Math.max(3, Math.abs(v)),
    rmax = ((P_.mu * (14 + 0.6 * av)) / av) * (hb ? 1.6 : 1);
  let r = (v * Math.tan(N.dobla)) / (LARGO_N * 0.5);
  if (Math.abs(r) > rmax) r = Math.sign(r) * rmax;
  const ny = N.giro + r * dt;
  let g = P_.align * (1 + 1.5 * Math.abs(r));
  if (hb && Math.abs(v) > 4) g = P_.hbAlign;
  else if (th > 0 && Math.abs(r) >= rmax * 0.95 && Math.abs(v) > 8) g = (tb ? P_.align : g) * (1 - P_.drift * 0.65);
  N.va += wrap(ny - N.va) * Math.min(1, dt * g);
  N.patina = Math.abs(wrap(ny - N.va));
  v *= 1 - Math.min(0.5, dt * Math.max(0, N.patina - 0.08) * P_.scrub);
  N.clava = (hb && Math.abs(v) > 6) || (th < 0 && v > 14);
  const m = 0.04 + 0.045 * P_.roll,
    rlT = clamp(v * r * P_.roll * 0.005, -m, m),
    ptT = clamp(-a * P_.pitch * 0.006, -0.07, 0.07);
  N.rlv += ((rlT - N.rl) * 60 - N.rlv * 9) * dt;
  N.rl += N.rlv * dt;
  N.ptv += ((ptT - N.pt) * 70 - N.ptv * 10) * dt;
  N.pt += N.ptv * dt;
  N.v = v;
  // si el paso siguiente choca, se desliza por un eje o rebota
  const nx = N.x + Math.sin(N.va) * v * dt,
    nz = N.z + Math.cos(N.va) * v * dt,
    antes = chocaN(N.x, N.z, N.giro, N.y, N.clave),
    frena = (x, z, w) => {
      const c = chocaN(x, z, w, N.y, N.clave);
      if (c > 0.01 && c >= antes) return true;
      // ni al agua honda, ni trepar un escalón o una pared de piedra
      const s = Math.sign(v || 1) * 1.9, X = x + Math.sin(w) * s, Z = z + Math.cos(w) * s,
        h = sueloN(X, Z, N.y), h0 = sueloN(x, z, N.y);
      return (AGUA.costa(X, Z) > 0 && AGUA.nivel - AGUA.piso(X, Z) > 0.55 && AGUA.piso(X, Z) < AGUA.piso(N.x, N.z)) || h - h0 > 2.1;
    };
  if (!frena(nx, nz, ny)) [N.x, N.z, N.giro] = [nx, nz, ny];
  else {
    if (Math.abs(v) > 2) chocaSuena(N, nx, nz, Math.abs(v));
    if (!frena(nx, N.z, ny)) ((N.x = nx), (N.giro = ny), (N.v *= 0.9));
    else if (!frena(N.x, nz, ny)) ((N.z = nz), (N.giro = ny), (N.v *= 0.9));
    else {
      N.v *= -0.3;
      if (Math.abs(N.v) < 0.3) N.v = 0;
    }
  }
}
// las cuatro ruedas apoyadas: de ahí salen la altura y la inclinación. Si el piso se va de golpe, cae
function apoyarN(N, dt) {
  const H = RUE.map(([lx, , lz]) => sueloN(...puntoN(N, lx, lz), N.y)),
    [ai, ad, ti, td] = H,
    y = (ai + ad + ti + td) / 4,
    cuesta = -Math.atan2((ai + ad - ti - td) / 2, RUE[0][2] - RUE[2][2]),
    lado = Math.atan2((ai + ti - ad - td) / 2, RUE[0][0] * 2);
  N.cuesta = clamp(cuesta, -0.7, 0.7);
  if (N.y > y + 0.03) {
    N.vy -= (enL(N.x) ? (enD(N.x) ? 14 : 3.4) : 17) * dt;
    N.y += N.vy * dt;
    if (N.y <= y) {
      if (N.vy < -4) {
        MOTOR.ruido('suspension', clamp(-N.vy / 12, 0.4, 1.2), { x: N.x, z: N.z, alcance: 70 });
        N.ptv += 0.5;
      }
      N.y = y;
      N.vy = 0;
    }
  } else {
    // subiendo una loma guarda el envión, para saltar en la punta
    N.vy = clamp((y - N.y) / Math.max(dt, 1e-3), 0, 7);
    N.y = y;
  }
  const k = suaveN(dt, N.y > y + 0.1 ? 1.5 : 12);
  N.cab += (N.cuesta + N.pt - N.cab) * k;
  N.vuelco += (clamp(lado, -0.6, 0.6) + N.rl - N.vuelco) * k;
}

// ---------- volando ----------
// El vuelo de "Dos planetas", el juego de Demián, tal cual (29/12/2026: "hace que el control de la nave sea exactamente como en mi juego"). Los
// números y las cuentas son los de ahí. El mouse o las flechas mueven un puntito (N.mira) que la dirige y vuelve solo al medio; W y S suben y
// bajan la velocidad, que queda donde se la deja (N.mando, de 0 a 1); A y D la ruedan; Shift es el turbo. Adentro de la atmósfera se nivela sola
// y, si va derecho, da la vuelta al planeta a la misma altura: para irse hay que apuntar para arriba. Con la F se fija un astro y la trompa lo sigue
// Las velocidades (en m/s) son propias desde el 29/12/2026: "dentro del planeta es demasiado". Adentro del aire se pasea; saliendo, crece de a poco
const AJ_V = { aire: [45, 0.025], aireT: [80, 0.05], sale: [600, 2500], vacio: [60, 0.08, 220], vacioT: [100, 0.2, 600], giro: 1.35, rolar: 2, mouse: 0.0045 / 0.0024 },
  aireDe = N => (enL(N.x) ? 550 : 1000), // hasta dónde llega el aire de cada uno
  estacionaDe = N => aireDe(N) * 0.65, // desde esta altura se puede estacionar
  // hasta cuánto va, según lo lejos que esté de todo. lejos: acá los astros están mucho más lejos que en su juego, y pasando los 6 km el tope sigue creciendo
  topeDeV = (alto, lejos, turbo) => {
    const [a, b] = turbo ? AJ_V.aireT : AJ_V.aire, [c, d, max] = turbo ? AJ_V.vacioT : AJ_V.vacio, k = sube01(...AJ_V.sale, alto);
    return (a + Math.min(alto, 1000) * b) * (1 - k) + (Math.min(max, c + alto * d) + Math.max(0, Math.min(lejos, 150000) - 6000) * (turbo ? 0.07 : 0.025) + Math.max(0, lejos - 150000) * (turbo ? 0.3 : 0.07)) * k;
    // pasando los 150 km de todo, como en No Small Sky: cuanto más lejos, más rápido, sin tope. Al llegar baja sola
  },
  frenteN = N => { const c = Math.cos(N.cab); return [Math.sin(N.giro) * c, -Math.sin(N.cab), Math.cos(N.giro) * c]; },
  qDeN = N => qmul(gY(N.giro), qmul(gX(N.cab), gZ(N.rollo))),
  ponerQ = (N, q) => { const e = enTres(q); [N.giro, N.cab, N.rollo] = [e.giro, e.cabeceo, e.vuelco]; },
  // un giro de a radianes alrededor de una dirección cualquiera
  alrededor = (e, a) => { const l = Math.hypot(...e) || 1, s = Math.sin(a / 2) / l; return [e[0] * s, e[1] * s, e[2] * s, Math.cos(a / 2)]; };
const NOMBRE_E = { planeta: 'la Tierra', luna: 'la Luna', domus: 'Domus Vermium' };
let fijoN = null, // el astro fijado: 'planeta', 'luna', 'sol', la estrella de alguien ('*' y su número) o null
  turboT = false; // el botón del celular
// ¿hay otro astro en el medio?
const esEstrella = n => n[0] === '*',
  haciaN = n => (esEstrella(n) ? UNIVERSO.hacia(n) : haciaAstro(n)) || { d: [0, 1, 0], l: 0 },
  radioN = n => (esEstrella(n) ? PL.R : CUERPOS[n].r),
  nombreN = n => (esEstrella(n) ? UNIVERSO.nombre(n) : (n === 'planeta' && window.UNIVERSO?.aca()) || CUERPOS[n].n),
  todosN = () => [...Object.keys(CUERPOS), ...(window.UNIVERSO?.lista() || [])];
function tapadoN(n) {
  const { d } = haciaN(n), l = Math.hypot(...d), u = d.map(v => v / l);
  return Object.keys(CUERPOS).some(o => {
    if (o === n) return false;
    const w = haciaAstro(o).d, t = dot(w, u);
    return t > 0 && t < l && dot(w, w) - t * t < CUERPOS[o].r ** 2;
  });
}
const astroDe = N => (enL(N.x) ? cuL(N.x) : 'planeta'),
  enSuAire = (N, n) => n === astroDe(N) && N.y < aireDe(N);
// el que está cerca del centro de la vista, o de donde apunta la trompa
function astroMirado(N) {
  let mejor = null, menor = 1;
  if (!MUNDO_P || !MOTOR.ojo) return null;
  for (const n of todosN()) {
    if (enSuAire(N, n) || tapadoN(n)) continue;
    const { d } = haciaN(n), l = Math.hypot(...d), u = d.map(v => v / l),
      a = Math.min(...[MOTOR.ojo.F, frenteN(N)].map(f => Math.acos(clamp(dot(u, f), -1, 1)))),
      m = a / Math.max(0.6, Math.asin(Math.min(1, radioN(n) / l)) * 1.2);
    if (m < menor) [menor, mejor] = [m, n];
  }
  return mejor;
}
function fijarAstro() {
  const N = [...NAVES.values()].find(mia);
  if (!N || !N.vuela || DUERMEN.has(casa)) return;
  const n = astroMirado(N);
  if (n && n !== fijoN) aviso(nombreN((fijoN = n)) + ': fijado', 2200);
  else if (fijoN) aviso(nombreN(fijoN) + ': suelto', 2200), (fijoN = null);
  else aviso('Mirá un planeta para fijarlo', 2200);
}
// hacia dónde ir para llegar a uno. Si en el medio está el sol, la luna o el planeta, le pasa por el costado (como en No Small Sky)
function rodear(n) {
  const { d } = haciaN(n), l = Math.hypot(...d), u = d.map(v => v / l);
  let cual = null, cerca = l;
  for (const o in CUERPOS) {
    if (o === n) continue;
    const c = haciaAstro(o).d, m = Math.hypot(...c), t = dot(c, u), r = CUERPOS[o].r * (o === 'sol' ? 1.7 : 1.25);
    if (t < 0 || t > cerca || m > l || dot(c, c) - t * t > r * r) continue;
    [cual, cerca] = [{ e: c.map(v => v / m), m, r }, t];
  }
  if (!cual) return u;
  // por el borde, del lado por el que queda menos vuelta. Si está pegado, primero sale para arriba
  const { e, m, r } = cual, a = m > r ? Math.asin(r / m) + 0.06 : Math.PI / 2 + 0.3, t = dot(u, e);
  let s = u.map((v, i) => v - e[i] * t);
  if (Math.hypot(...s) < 1e-3) s = cruz(e, Math.abs(e[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
  s = norm(s);
  return norm(e.map((v, i) => v * Math.cos(a) + s[i] * Math.sin(a)));
}
// gira la trompa hacia el astro fijado; si se mueve la mira, le deja el mando
function seguirFijo(N, dt) {
  if (!fijoN) return false;
  if (enSuAire(N, fijoN)) return (fijoN = null), (N.entrando = true), false; // ya llegó: se nivela y queda dando la vuelta
  if (esEstrella(fijoN) && !UNIVERSO.hacia(fijoN)) return (fijoN = null), false; // se fue
  const libre = 1 - sube01(0.08, 0.4, Math.hypot(N.mira.x, N.mira.y)), u = rodear(fijoN), F = frenteN(N), a = Math.acos(clamp(dot(u, F), -1, 1));
  if (a > 1e-4 && libre > 0) {
    let e = cruz(F, u);
    if (Math.hypot(...e) < 1e-5) e = qrot(qDeN(N), 0, 1, 0);
    ponerQ(N, qmul(alrededor(e, Math.min(a * suaveN(dt, 3), AJ_V.giro * dt) * libre), qDeN(N)));
  }
  return true;
}
function volarN(N, dt) {
  const { th, s, mx, my, turbo: pide } = M_, m = (N.mira ||= { x: 0, y: 0 }), luna = enL(N.x);
  if (N.flota && (th || s || pide)) N.flota = false; // después de dormir en el espacio queda quieta hasta que se la toca
  const subiendo = N.despega > 0, quieta = N.baja || subiendo, turbo = !!pide && !quieta, h = alturaDeN(N);
  N.empuje += ((turbo ? 1 : 0) - N.empuje) * suaveN(dt, 3);
  N.pulso = 0;
  // el puntito
  m.x += mx * AJ_V.mouse;
  m.y -= my * AJ_V.mouse;
  const r = Math.hypot(m.x, m.y);
  if (r > 1) ((m.x /= r), (m.y /= r));
  const solo = !DIV, fx = solo ? (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) : 0, fy = solo ? (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0) : 0;
  if (fx || fy) ((m.x += (fx - m.x) * suaveN(dt, 5)), (m.y += (fy - m.y) * suaveN(dt, 5)));
  else ((m.x *= Math.exp(-1.6 * dt)), (m.y *= Math.exp(-1.6 * dt)));
  N.vel ??= Math.hypot(N.vx, N.vy, N.vz);
  let F = frenteN(N);
  N.gira = N.pica = N.rueda = 0;
  if (subiendo) {
    // despega sola hasta los 14 metros
    N.vel += (14 - N.vel) * suaveN(dt, 2);
    N.cab -= N.cab * suaveN(dt, 2.6);
    N.rollo -= wrap(N.rollo) * suaveN(dt, 2.6);
    const k = Math.exp(-2 * dt);
    [N.vx, N.vy, N.vz] = [N.vx * k, N.vel, N.vz * k];
    if (h > 14) ((N.despega = 0), (N.mando = Math.max(N.mando, 0.5)));
  } else if (N.baja) {
    // frena, se endereza y baja derecho, cada vez más despacio. Si abajo hay algo, se corre hasta el lugar libre que eligió
    if (th > 0.3) N.baja = false;
    N.mando = 0;
    N.vel += (0 - N.vel) * suaveN(dt, 3);
    N.cab -= N.cab * suaveN(dt, 2.6);
    N.rollo -= wrap(N.rollo) * suaveN(dt, 2.6);
    const dx = N.sitio[0] - N.x, dz = N.sitio[1] - N.z, l = Math.hypot(dx, dz), v = Math.min(14, l * 1.6) / (l || 1), listo = Math.abs(N.cab) < 0.03 && Math.abs(wrap(N.rollo)) < 0.03 && l < 1.2, baja = clamp(h * 1.3, 1.2, 80), k = suaveN(dt, 3);
    N.vx += (dx * v - N.vx) * k;
    N.vz += (dz * v - N.vz) * k;
    N.vy = h < 1.5 && !listo ? 0 : -baja;
  } else {
    if (th > 0.3) ((N.mando = Math.min(1, N.mando + 0.7 * dt)), (N.tocoM = N.t));
    if (th < -0.3) ((N.mando = Math.max(0, N.mando - 0.9 * dt)), (N.tocoM = N.t));
    const lejos = MUNDO_P ? lejosDeTodo(N, 0) : 0, alto = Math.max(0, luna ? h : MUNDO_P ? Math.min(lejos, Math.max(h, 0)) : h),
      topeN = topeDeV(alto, lejos, false),
      topeT = topeDeV(alto, lejos, true);
    N.vel += ((turbo ? topeT : N.flota ? 0 : N.mando * topeN) - N.vel) * suaveN(dt, turbo ? 1.1 : 1.8);
    N.vel = Math.min(N.vel, topeT); // frena sola al acercarse a un planeta
    // cerca del centro la mira es más fina
    const cx = m.x * Math.abs(m.x) * 0.6 + m.x * 0.4, cy = m.y * Math.abs(m.y) * 0.6 + m.y * 0.4, rol = Math.abs(s) > 0.35 ? s : 0;
    N.gira = -cx * AJ_V.giro;
    N.pica = cy * AJ_V.giro;
    N.rueda = rol * AJ_V.rolar;
    ponerQ(N, qmul(qDeN(N), qmul(gY(N.gira * dt), qmul(gX(N.pica * dt), gZ(N.rueda * dt)))));
    const yendo = seguirFijo(N, dt);
    F = frenteN(N);
    // adentro de la atmósfera se nivela sola, salvo que se la esté rodando
    const orbita = 1 - sube01(0.8, 1, N.y / aireDe(N)), vertical = Math.abs(F[1]);
    if (!rol && orbita > 0 && vertical < 0.97) N.rollo -= wrap(N.rollo) * suaveN(dt, 1.6 * orbita * (1 - sube01(0.7, 0.97, vertical)));
    // casi a nivel, o recién llegando, se empareja: así "derecho" es dar la vuelta a la misma altura. Un astro fijado a la vista manda más
    if (orbita > 0 && !yendo) {
      if (Math.abs(F[1]) < 0.05 || Math.hypot(m.x, m.y) > 0.25) N.entrando = false;
      if (N.entrando || (Math.abs(F[1]) < 0.13 && Math.abs(m.y) < 0.12)) N.cab -= N.cab * suaveN(dt, N.entrando ? 2.6 : 1.2 * orbita);
    }
    // acá hay montañas: si viene contra el piso, levanta la trompa antes de llegar
    if (N.y < 600) {
      const v = N.vel * 1.2, aca = abajoN(N.x, N.z, N.y), al = Math.min(...[0.35, 0.7, 1].map(q => N.y + F[1] * v * q - Math.max(aca, abajoN(N.x + F[0] * v * q, N.z + F[2] * v * q, N.y))), N.y - aca);
      if (al < 2 && F[1] < 0.6) {
        N.cab = Math.max(-1.3, N.cab - clamp((2 - al) * 0.35, 0, 2.6) * dt);
        // y pasada la loma, se vuelve a emparejar sola
        if (Math.hypot(m.x, m.y) < 0.25) N.alzo = true;
      } else if (N.alzo) ((N.alzo = false), (N.entrando = Math.hypot(m.x, m.y) < 0.25));
    }
    // el colchón: no se estrella, se desliza sobre el suelo y levanta la trompa
    if (h < 2 && F[1] < 0) {
      N.vel *= 1 + F[1] * suaveN(dt, 3);
      N.cab -= Math.min(-F[1], 1) * suaveN(dt, 6);
    }
    F = frenteN(N);
    [N.vx, N.vy, N.vz] = F.map(v => v * N.vel);
  }
  N.gas = N.vel;
  if (!MUNDO_P) N.vy = Math.min(N.vy, Math.max(0, (VUELO.techo - N.y) * 0.8));
  const libre = MUNDO_P && N.y > ORBITA_T[0] && !enL(N.x);
  if (libre) moverEnEspacio(N, dt, girarN);
  else N.hora = HOUR;
  pasarLuna(N, girarN);
  // bien arriba de la luna, lo mismo que se anda es menos suelo
  const es = enL(N.x) ? LUNA_M.R / (LUNA_M.R + Math.max(0, N.y - 150)) : 1, x = N.x + N.vx * dt * es, z = N.z + N.vz * dt * es;
  // cerca del piso, lo mismo que en tierra: no se atraviesa nada
  if (N.y < 60 && chocaN(x, z, N.giro, N.y, N.clave) > 0.01 && chocaN(x, z, N.giro, N.y, N.clave) >= chocaN(N.x, N.z, N.giro, N.y, N.clave)) {
    const v = Math.hypot(N.vx, N.vz);
    if (v > 2) chocaSuena(N, x, z, v);
    // contra un árbol o una pared: frena y la pasa por arriba
    N.vel *= 0.1;
    N.y += 9 * dt;
  } else if (!libre) [N.x, N.z] = [x, z];
  if (!libre) N.y += N.vy * dt;
  const g = N.y < 600 ? abajoN(N.x, N.z, N.y) : -99, piso = quieta ? 0 : 2;
  if (N.y < g + piso) N.y = piso ? Math.max(g, N.y + (g + piso - N.y) * suaveN(dt, 14)) : g;
  // se inclina al doblar
  const ad = Math.sin(N.giro) * N.vx + Math.cos(N.giro) * N.vz;
  N.va = N.giro;
  N.v = ad;
  N.ladeo += ((quieta ? 0 : m.x * 0.5) - N.ladeo) * suaveN(dt, 5);
  N.vuelco = N.rollo + N.ladeo;
  N.dobla += (clamp(N.gira * 0.3, -0.5, 0.5) - N.dobla) * suaveN(dt, 5);
  N.patina = 0;
  N.clava = false;
  N.pt = N.rl = 0;
  if (N.baja && N.y <= abajoN(N.x, N.z, N.y) + 0.05) {
    // estacionada: vuelve a ser camioneta
    Object.assign(N, { vuela: 0, baja: false, v: 0, vx: 0, vy: 0, vz: 0, vel: 0, vuelco: N.rollo + N.ladeo });
    MOTOR.ruido('suspension', 0.6);
    aviso(enL(N.x) ? 'Estacionada en ' + NOMBRE_E[cuL(N.x)] : 'Estacionada', 2200);
    contarN(N);
  }
}
// el lugar cambió de orientación (el planeta es redondo): la nave sigue mirando para el mismo lado del espacio, y su cámara también
function girarN(N, q) {
  ponerQ(N, qmul(q, qDeN(N)));
  if (N.vq) N.vq = qmul(q, N.vq);
}
// dónde van los pies: la cadera queda en el asiento aunque la nave esté muy inclinada
const enAsiento = (N, a = ASIENTO) => { const q = alN(N, a[0], a[2] ?? 0.68, a[1]); return [q[0], q[1] - 0.23, q[2]]; };
const alturaDeN = N => N.y - abajoN(N.x, N.z, N.y);
// el lugar libre, seco y parejo más cercano a donde va
function dondeAterrizar(N) {
  const e = Math.min(0.6, 60 / (Math.hypot(N.vx, N.vz) || 1)), X = N.x + N.vx * e, Z = N.z + N.vz * e;
  for (let r = 0; r <= 120; r += r < 40 ? 2.5 : 8)
    for (let i = 0, n = r ? 16 + (r >> 2) : 1; i < n; i++) {
      const x = X + Math.cos((i / n) * 6.283) * r, z = Z + Math.sin((i / n) * 6.283) * r, y = sueloN(x, z, N.y);
      if (AGUA.costa(x, z) > 0 && AGUA.nivel - y > 0.3) continue;
      if ([[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, c]) => Math.abs(sueloN(x + a, z + c, N.y) - y) > 1)) continue;
      if (chocaN(x, z, N.giro, y, N.clave) < 0.01) return [x, z];
    }
  return null;
}
addEventListener('contextmenu', e => arribaN() && e.preventDefault(), true);
// la R: de camioneta a nave despega sola; de nave a camioneta estaciona, igual que la E
function cambiarModo() {
  const N = [...NAVES.values()].find(mia);
  if (!N) return;
  if (!N.vuela && !vuelaN(N.clave)) return void (suena('sordo', 0.5), aviso('Para volar le falta el motor antigravedad: está en la Tienda', 4500));
  if (!N.vuela) {
    N.vuela = 1;
    N.baja = false;
    N.vx = Math.sin(N.va) * N.v;
    N.vz = Math.cos(N.va) * N.v;
    N.vy = 4;
    // sigue con la velocidad que traía
    Object.assign(N, { mira: { x: 0, y: 0 }, vq: null, pica: 0, gira: 0, rueda: 0, pulso: 0, rollo: N.vuelco, ladeo: 0, vel: 0, mando: 0, tocoM: N.t, despega: 1, entrando: false, flota: false, miraX: 0, miraY: 0, p0: P.pitch });
    P.pitch = 0;
    suena('interruptor', 0.8);
  } else if (N.baja) N.baja = false;
  else if (N.despega > 0) return;
  else if (alturaDeN(N) >= estacionaDe(N)) return void (suena('sordo', 0.5), aviso('Bajá más para estacionar', 2200));
  else if ((N.sitio = dondeAterrizar(N))) {
    N.baja = true;
    suena('interruptor', 0.6);
  } else return void (suena('sordo', 0.5), aviso('Acá abajo no hay dónde estacionar', 2200));
  contarN(N);
}

// ---------- subirse y bajarse ----------
let puestaN = null; // dónde dejé al jugador en el paso anterior
// si ya la maneja otro, al lado
function acompañar(N, silla = 'acomp') {
  if (N[silla] || casa.paso) return;
  const atras = SILLAS[silla][3];
  // en primera persona, el del techo arranca mirando para atrás
  Object.assign(N, { [silla]: casa, miraX: atras && CAM.fp ? Math.PI : 0, miraY: 0, vuelve: false, p0: 0 });
  casa.paso = acompaña;
  casa.AC.cro = false;
  casa.AC.emo = null;
  P.yaw = Math.PI - N.giro;
  P.pitch = 0;
  puestaN = null;
  suena('autoAbre', 0.7);
  suena('autoCierra', 0.9, 0.55);
  C.fijo = MOBILE ? { texto: 'Bajar', nombre: '', hacer: bajarse } : { texto: '', hacer() {} };
  document.body.classList.add('alLado');
  enviar(['progresion-nave-lado', N.clave, VAN.indexOf(silla) + 1]);
}
function subirse(N) {
  if (N.piloto || casa.paso) return;
  Object.assign(N, { piloto: casa, R: null });
  casa.paso = pilotear;
  casa.AC.cro = false;
  casa.AC.emo = null;
  P.yaw = Math.PI - N.giro;
  P.pitch = -0.05;
  puestaN = null;
  suena('autoAbre', 0.7);
  suena('autoCierra', 0.9, 0.55);
  C.fijo = MOBILE ? { texto: 'Bajar', nombre: '', hacer: bajarse } : { texto: '', hacer() {} };
  document.body.classList.add('enNave');
  enviar(['progresion-nave-sube', N.clave, 1]);
}
function bajarse(aLaFuerza) {
  if (DUERMEN.has(casa) && aLaFuerza !== 1) return;
  if (DUERMEN.has(casa)) destaparse();
  const N = [...NAVES.values()].find(conmigo),
    silla = N && sillaDe(N, casa),
    alLado = !!silla;
  if (alLado && aLaFuerza !== 1 && (N.vuela || Math.abs(N.v) > 2.5)) return void suena('sordo', 0.5);
  // en el aire no se abre la puerta: aterriza
  if (N && aLaFuerza !== 1 && N.vuela) return void (N.baja || cambiarModo());
  // rodando, primero frena, y baja apenas para
  if (N && aLaFuerza !== 1 && Math.abs(N.v) > 2.5) return void (N.para = true);
  if (N) N.para = false;
  C.fijo = null;
  document.body.classList.remove('enNave', 'alLado');
  if (casa.paso === pilotear || casa.paso === acompaña) casa.paso = undefined;
  puestaN = null;
  if (!N) return;
  casa.rasante = null;
  if (alLado) N[silla] = null;
  else Object.assign(N, { piloto: null, v: 0, vx: 0, vy: 0, vz: 0, empuje: 0 });
  // del lado de su puerta; si ahí hay algo, por la otra, o por atrás
  const y = N.y,
    [x, z] = [...(silla && SILLAS[silla][3] ? [[SILLAS[silla][0], -2.9]] : []), [alLado ? -1.55 : 1.55, 0], [alLado ? 1.55 : -1.55, 0], [0, -2.9], [0, 2.9]].map(([a, b]) => puntoN(N, a, b)).find(([x, z]) => C.cabe(x, z, sueloN(x, z, y)) && Math.abs(sueloN(x, z, y) - y) < 1.2) || puntoN(N, 1.55, 0),
    g = sueloN(x, z, y);
  P.x = x - WR.x;
  P.z = z - WR.z;
  P.y = P.vx = P.vy = P.vz = 0;
  C.apoyar(g);
  suena('autoAbre', 0.7);
  suena('autoCierra', 0.9, 0.55);
  if (alLado) return void enviar(['progresion-nave-lado', N.clave, 0]);
  enviar(['progresion-nave-sube', N.clave, 0, num(N.x), num(N.y), num(N.z), +N.giro.toFixed(3)]);
  guardarNave(N);
}
// cuánto se mueve la vista de quien va mirando
function mirarN(N, mx, my) {
  N.miraX = wrap(N.miraX + mx);
  N.miraY = clamp(N.miraY + my, ...(CAM.fp ? [-1, 1] : [-1.45, 1.45]));
  // desde el asiento, hasta donde da el cuello
  const medio = SILLAS[sillaDe(N, casa)]?.[3] ? Math.PI : 0;
  if (CAM.fp) N.miraX = wrap(medio + clamp(wrap(N.miraX - medio), -2.4, 2.4));
}
// el que va al lado: mira para donde quiere, y nada más
function acompaña(j, dt) {
  const N = [...NAVES.values()].find(n => sillaDe(n, casa)),
    o = mandos(0, dt);
  if (!N) return void bajarse(1);
  if (DUERMEN.has(casa)) {
    if (!paso_ && performance.now() - desde > 1300 && (Math.hypot(o.f, o.s) > 0.3 || P.jq)) destaparse();
  } else if (puestaN && !window.REVOLVER?.abierto) mirarN(N, // con el revólver abierto el mouse mueve la mano
    wrap(P.yaw - puestaN[2]), P.pitch - puestaN[3]);
  P.jq = false;
  P.yaw = wrap(Math.PI - N.giro);
  P.pitch = 0;
  P.y = P.vy = 0;
  AC.ts = 0;
  animar(dt);
  sentarN(N);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suaveN(dt, 9);
}
function pilotear(j, dt) {
  const N = [...NAVES.values()].find(mia),
    o = mandos(0, dt);
  if (!N) return void bajarse(1);
  const d = DUERMEN.get(casa);
  // para levantarse alcanza con moverse
  if (d && !paso_ && performance.now() - desde > 1300 && (Math.hypot(o.f, o.s) > 0.3 || P.jq)) destaparse();
  // al dar la vuelta al planeta el motor lo pasa a uno a la otra punta del mapa: la nave va con él
  let salto = false;
  if (puestaN) {
    const dx = P.x + WR.x - puestaN[0], dz = P.z + WR.z - puestaN[1];
    if (Math.hypot(dx, dz) > 500) {
      salto = true;
      const g = P.yaw - puestaN[2], c = Math.cos(g), s = Math.sin(g);
      N.x += dx;
      N.z += dz;
      N.giro -= g;
      [N.vx, N.vz] = [N.vx * c - N.vz * s, N.vx * s + N.vz * c];
    }
  }
  // lo que se movió el mouse (o el dedo) desde el paso anterior
  const mx = puestaN && !salto ? wrap(P.yaw - puestaN[2]) : 0, my = puestaN && !salto ? P.pitch - puestaN[3] : 0;
  if (d) o.f = o.s = 0;
  const f = clamp(o.f, -1, 1), s = clamp(o.s, -1, 1), fondo = !d && (!!o.run || o.vel >= VEL.correr);
  Object.assign(M_, { mx, my, th: f, st: -s, s, turbo: fondo, hb: !N.vuela && !!K.Space, pulso: false });
  if (d) M_.mx = M_.my = 0;
  P.jq = false;
  if (N.para && !N.vuela) {
    if (f || Math.abs(N.v) <= 2.5) {
      N.para = false;
      if (!f) return void bajarse();
    } else Object.assign(M_, { th: -Math.sign(N.v), st: 0, turbo: false });
  }
  const g0 = N.giro;
  if (N.vuela) {
    // el mouse la dirige siempre; la cámara va atrás de ella
    N.miraX = N.miraY = 0;
    if (MOBILE) M_.turbo = turboT;
    else if (K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight) {
      // las flechas mueven el puntito, no el acelerador
      M_.th = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0);
      M_.s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0);
    }
    volarN(N, dt);
    // la cámara es la de la nave (más abajo): esto queda en cero para medir cuánto se movió el mouse. Al tocar tierra, sigue mirando para el mismo lado
    P.yaw = wrap(Math.PI - N.giro + (N.vuela ? 0 : N.miraX));
    P.pitch = N.vuela ? 0 : clamp(N.miraY, -1.2, 1.2);
  } else {
    conducir(N, dt);
    apoyarN(N, dt);
    // la vista dobla con la camioneta, y se puede mirar para los costados
    P.yaw = wrap(P.yaw - wrap(N.giro - g0));
  }
  // para el cuerpo está apoyado: si no, hace que cae
  P.y = P.vy = 0;
  AC.ts = 0;
  animar(dt);
  sentarN(N);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * suaveN(dt, 9);
}
// Si algo lo saca a uno del volante sin pasar por bajarse, quedaba sentado en el aire: con la pose de manejar, sin poder tocar nada ni volver a
// subir (1/1/2027, le pasó a Demián en Domus; no se supo cómo). Medio segundo así, y se lo baja bien
let sueltoT = 0;
MOTOR.cuando('cuadro', dt => {
  const N = [...NAVES.values()].find(conmigo),
    alVolante = casa.paso === pilotear || casa.paso === acompaña,
    mal = N ? !alVolante : !casa.paso && (document.body.classList.contains('enNave') || document.body.classList.contains('alLado'));
  sueltoT = mal && !(N && N.auto) ? sueltoT + dt : 0;
  if (sueltoT < 0.5) return;
  sueltoT = 0;
  console.warn('Camioneta: estaba suelto del volante', casa.paso?.name, N?.clave);
  if (N && casa.paso) {
    // anda haciendo otra cosa: solo se libera el asiento
    for (const q in N) if (N[q] === casa) N[q] = null;
    C.fijo = null;
    document.body.classList.remove('enNave', 'alLado');
    enviar(['progresion-nave-sube', N.clave, 0, num(N.x), num(N.y), num(N.z), +N.giro.toFixed(3)]);
  } else bajarse(1);
});
// ---------- dormir en la nave ----------
// Parada en tierra, o en el espacio: el asiento se acuesta, y es lo mismo que una cama. Se guarda, y se despierta ahí. Las compras siguen llegando a la última base
const enOrbita = N => !!N.vuela && N.y > aireDe(N) * 1.6;
function acostarseN() {
  const N = [...NAVES.values()].find(conmigo);
  if (!N || !progresion() || paso_) return;
  if (DUERMEN.has(casa)) return void (performance.now() - desde > 600 && destaparse());
  if (!enOrbita(N) && (N.vuela || Math.abs(N.v) > 1)) {
    suena('sordo', 0.5);
    return void aviso('Para dormir, estacioná o salí al espacio', 3500);
  }
  const d = { x: num(N.x), z: num(N.z), yaw: num(P.yaw), lado: 0, alto: 0, siesta: siestaYa(), nave: true };
  DUERMEN.set(casa, d);
  saliDe = null;
  if (!visita()) DIA.nave = true;
  if (!mia(N)) {
    // la nave es del que maneja
  } else if (N.vuela) Object.assign(N, { flota: true, mando: 0 });
  else ((N.v = 0), guardarNave(N));
  desde = performance.now();
  suena('tela', 0.9);
  enviar(['progresion-duerme', 1, d.x, d.z, d.yaw, 0, d.siesta ? 1 : 0]);
  oscuro(gente() > 1 ? 0.72 : 1);
}
function destaparse() {
  if (!DUERMEN.delete(casa)) return;
  enviar(['progresion-duerme', 0]);
  oscuro(0);
}
// de noche se avisa una vez que se puede
let avisoN = null;
MOTOR.cuando('cuadro', () => {
  const N = arribaN() && progresion() && [...NAVES.values()].find(conmigo),
    puede = !!N && !DUERMEN.has(casa) && !paso_ && (enOrbita(N) || (!N.vuela && Math.abs(N.v) < 1));
  document.body.classList.toggle('duermeNave', puede);
  if (!puede || !esDeNoche() || avisoN === DIA.n) return;
  avisoN = DIA.n;
  if (!MOBILE) aviso('Z: dormir en la nave', 4000);
});
// la inclinación, en un solo giro
const armarQ = N => (N.q = qmul(qmul([0, Math.sin(N.giro / 2), 0, Math.cos(N.giro / 2)], [Math.sin(N.cab / 2), 0, 0, Math.cos(N.cab / 2)]), [0, 0, Math.sin(N.vuelco / 2), Math.cos(N.vuelco / 2)]));
function sentarN(N) {
  armarQ(N);
  // el motor no ve más allá de los 12.000 m: lo que sobra lo sabe el fondo
  ESPACIO.extra = Math.max(0, N.y - TOPE_Y);
  N.ve = [N.x, N.y - ESPACIO.extra, N.z];
  const silla = SILLAS[sillaDe(N, casa)] || ASIENTO,
    [x, y, z] = enAsiento(N, silla);
  P.x = x - WR.x;
  P.z = z - WR.z;
  P.y = y;
  P.g = 0;
  P.vx = P.vy = P.vz = 0;
  AC.by = wrap((silla[3] ? 0 : Math.PI) - N.giro);
  envolver();
  puestaN = [P.x + WR.x, P.z + WR.z, P.yaw, P.pitch];
}
// lo último de cada paso: lo demás (el piso, el agua, los choques) no lo tiene que mover del asiento
MOTOR.cuando('paso', () => {
  const N = (pilotando() || casa.paso === acompaña) && [...NAVES.values()].find(conmigo);
  if (N && casa.paso === acompaña) return sentarN(N);
  if (N && puestaN && Math.hypot(P.x + WR.x - puestaN[0], P.z + WR.z - puestaN[1]) < 500) sentarN(N);
}, 60);
let verN = 0;
MOTOR.cuando('paso', dt => {
  if ((verN -= dt) <= 0) {
    verN = 0.5;
    verNaves();
  }
  if (!pilotando() && casa.paso !== acompaña && !window.ICARO?.volando) ESPACIO.extra = 0;
  for (const N of NAVES.values()) {
    N.t += dt;
    N.alas = clamp(N.alas + (N.vuela && !N.baja ? dt / 0.9 : N.vuela ? (alturaDeN(N) < 1.6 ? -dt / 0.7 : 0) : -dt / 0.7), 0, 1);
    if (N.R && !mia(N)) {
      // la lleva otro: hacia donde dice que está, más lo que avanzó desde entonces
      const R = N.R, e = (performance.now() - R.t) / 1000, k = suaveN(dt, 8);
      // los dos siguen de largo igual que la de verdad, y la de acá se va acomodando a la que dijeron
      [N.vx, N.vy, N.vz, N.rollo] = [R.vx, R.vy, R.vz, N.vuelco];
      if (e < 0.5) for (const q of [R, N]) {
        if (MUNDO_P) moverEnEspacio(q, dt, girarN);
        else for (const i of ['x', 'y', 'z']) q[i] += q['v' + i] * dt;
      }
      N.vuelco = N.rollo;
      const X = R.x, Y = R.y, Z = R.z;
      if (Math.hypot(X - N.x, Y - N.y, Z - N.z) > 120 + e * Math.hypot(R.vx, R.vy, R.vz)) [N.x, N.y, N.z] = [X, Y, Z];
      N.x += (X - N.x) * k;
      N.y += (Y - N.y) * k;
      N.z += (Z - N.z) * k;
      N.giro += wrap(R.giro - N.giro) * k;
      N.cab += (R.cab - N.cab) * k;
      N.vuelco += wrap(R.rollo - N.vuelco) * k;
      N.rollo = N.vuelco;
      N.dobla += (R.dobla - N.dobla) * k;
      [N.v, N.empuje, N.patina] = [R.v, R.empuje, R.patina];
      if (!N.piloto && e >= 0.5) N.R = null;
    } else if (N.auto) UNIVERSO.llevar(N, dt); // de acompañante, mientras se cambia de mundo
    else if (!N.piloto) {
      N.dobla *= 1 - Math.min(1, dt * 2);
      N.vuela = 0;
      N.v = N.empuje = N.patina = 0;
      N.clava = false;
      N.pt = N.rl = N.ptv = N.rlv = 0;
      if (!N.quieta || (N.quieta -= dt) < 0) {
        N.quieta = 0.5;
        apoyarN(N, 0.05);
      } else if (N.y > sueloN(N.x, N.z, N.y) + 0.4) apoyarN(N, dt);
    }
    N.gira_ = (N.gira_ || 0) + (N.v * dt) / RADIO;
    armarQ(N);
    N.angV = null;
    if (sillaDe(N, casa)) ESPACIO.extra = Math.max(0, N.y - TOPE_Y);
    // el agua se entera de que le pasan por arriba
    if (N.piloto) N.piloto.rasante = N.vuela && N.y < 60 ? { vx: N.vx, vz: N.vz, y: N.y, ancho: 1.7 } : null;
    if (conmigo(N)) N.ve = [N.x, N.y - ESPACIO.extra, N.z];
    else {
      // la de otro, en el espacio, se ve desde donde uno está
      const { p, q } = comoSeVe(N);
      N.ve = p;
      if (q) {
        N.q = qmul(q, N.q);
        N.angV = enTres(N.q);
      }
    }
    C.mover(N.clave, N.ve[0], Math.min(N.ve[1], TOPE_Y), N.ve[2], N.giro);
    N.giraV = clamp(wrap(N.giro - (N.giroA ?? N.giro)) / Math.max(dt, 1e-3), -4, 4);
    N.giroA = N.giro;
  }
  llevarEncima();
}, 18.2);
// los portones se le abren solos, como a uno caminando (28/12/2026, pedido de Demián). Mira lo que va a andar en el próximo segundo y pico,
// doblando como viene, así llega con el portón ya arriba. Estacionada, sin nadie al volante, no abre nada
C.manejan?.push(() => {
  const l = [];
  for (const N of NAVES.values()) {
    if (!N.piloto) continue;
    const [vx, , vz] = velN(N), v = Math.hypot(vx, vz), s = Math.sin(N.giro), c = Math.cos(N.giro), atras = vx * s + vz * c < -0.3;
    for (const k of [-2, 0, 2]) l.push([N.x + s * k, N.y, N.z + c * k]);
    // de la punta que va adelante: metro y medio quieta, y a fondo hasta 30
    const sg = atras ? -1 : 1, largo = Math.min(30, Math.max(1.5, v * 1.25)), paso = 1.5;
    let a = N.giro, x = N.x + s * 2 * sg, z = N.z + c * 2 * sg;
    for (let d = 0; d < largo; d += paso) {
      a += v > 1 ? clamp((N.giraV || 0) * (paso / v), -0.3, 0.3) : 0;
      x += Math.sin(a) * paso * sg;
      z += Math.cos(a) * paso * sg;
      l.push([x, N.y, z]);
    }
  }
  return l;
});
// ---------- maciza: se choca, y se camina arriba ----------
// Dos formas: la carrocería, con el capó que baja para adelante, y la cabina, que se angosta para arriba; y los dos paragolpes.
// Cada cara es [nx, ny, nz, d] en las medidas de la nave
const cara = (nx, ny, nz, x, y, z) => {
    const [a, b, c] = norm([nx, ny, nz]);
    return [a, b, c, a * x + b * y + c * z];
  },
  caja_ = (x, y0, y1, z0, z1) => [[1, 0, 0, x], [-1, 0, 0, x], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
  FORMAS_N = [
    [...caja_(0.9, 0.4, 1.3, -2, 2.12), cara(0, 1, 0.115, 0, 1.26, 0.8)],
    [cara(1, 0.3, 0, 0.88, 1.2, 0), cara(-1, 0.3, 0, -0.88, 1.2, 0), [0, 1, 0, 1.77], [0, -1, 0, -1], cara(0, 0.55, 1, 0, 1.27, 0.9), cara(0, 0.3, -1, 0, 1.21, -1.95)],
    // un dedo más altos que en el dibujo: del paragolpes se pasa al capó de un paso
    caja_(0.92, 0.42, 0.65, 2, 2.24),
    caja_(0.92, 0.42, 0.65, -2.2, -1.9),
  ],
  ESCALON = 0.5,
  ATROPELLA = 3.5, // de ahí para arriba (en m/s, unos 13 km/h), al que está parado lo voltea
  LEJOS_N = 3,
  // de cómo se la ve en el mundo a sus medidas
  aLaNave = (N, x, y, z) => {
    const o = N.ve || [N.x, N.y, N.z];
    return qrot([-N.q[0], -N.q[1], -N.q[2], N.q[3]], x - o[0], y - o[1], z - o[2]);
  },
  velN = N => (N.vuela ? [N.vx, N.vy, N.vz] : [Math.sin(N.va) * N.v, 0, Math.cos(N.va) * N.v]);
// lo más alto que se pisa de ella en un lugar, sin pasar de esa altura
function pisoDeN(N, x, z, tope) {
  const o = N.ve || [N.x, N.y, N.z],
    Q = [-N.q[0], -N.q[1], -N.q[2], N.q[3]],
    a = qrot(Q, x - o[0], 0, z - o[2]),
    u = qrot(Q, 0, 1, 0);
  let y = null;
  for (const F of FORMAS_N) {
    // la recta para arriba, recortada por cada cara
    let s0 = -1e9,
      s1 = 1e9;
    for (const f of F) {
      const m = f[0] * u[0] + f[1] * u[1] + f[2] * u[2],
        c = f[3] - (f[0] * a[0] + f[1] * a[1] + f[2] * a[2]);
      if (Math.abs(m) < 1e-6) {
        if (c < 0) s1 = -1e9;
      } else if (m > 0) s1 = Math.min(s1, c / m);
      else s0 = Math.max(s0, c / m);
    }
    if (s1 > s0 && o[1] + s1 <= tope && (y === null || o[1] + s1 > y)) y = o[1] + s1;
  }
  return y;
}
C.pisos.push((x, z, pie) => {
  let y = null;
  for (const N of NAVES.values()) {
    const o = N.ve || [N.x, N.y, N.z];
    if (Math.abs(o[0] - x) > LEJOS_N || Math.abs(o[2] - z) > LEJOS_N || pie < o[1] - 1.5 || pie > o[1] + 40) continue;
    const h = pisoDeN(N, x, z, pie + ESCALON);
    if (h !== null) y = Math.max(y ?? -1e9, h);
  }
  return y;
});
AGUA.sumar({
  // parado arriba, el agua que haya abajo no cuenta
  en(x, z, y) {
    for (const N of NAVES.values()) {
      const o = N.ve || [N.x, N.y, N.z];
      if (Math.abs(o[0] - x) > LEJOS_N || Math.abs(o[2] - z) > LEJOS_N) continue;
      const g = pisoDeN(N, x, z, y + ESCALON);
      if (g !== null && y > g - 0.45) return { g, seco: true };
    }
    return null;
  },
});
ESCALAR.chocan.push((x, y, z) =>
  [...NAVES.values()]
    .filter(N => N.ve && Math.hypot(N.ve[0] - x, N.ve[1] - y, N.ve[2] - z) < 6)
    .map(N => ({ p: N.ve, q: N.q, v: velN(N), gira: N.giraV || 0, formas: FORMAS_N })),
);
// a qué altura quedaron los pies en el paso anterior: en el medio del paso, la arena pone por un rato la suya
let pisaN = null;
MOTOR.cuando('paso', () => (pisaN = casa.paso ? null : P.g || 0), 61);
// a los costados: el que no llega a pisarla, no pasa
MOTOR.cuando('paso', dt => {
  if (casa.paso || pisaN === null) return;
  // saltando pegado a ella y yendo para ese lado, se trepa: el salto solo sube derecho, porque contra la chapa no se toma envión
  const H = AC.L?.human;
  if (P.y > 0.05 && H?.targetSpeed > 0.3) {
    const u = Math.sin(H.targetHeading), w = Math.cos(H.targetHeading), x = P.x + WR.x, z = P.z + WR.z, y = P.y + pisaN;
    for (const N of NAVES.values()) {
      if (Math.abs(N.x - x) > 4 || Math.abs(N.z - z) > 4) continue;
      const g = pisoDeN(N, x + u * 0.5, z + w * 0.5, y + ESCALON);
      if (g === null || g < pisaN + 0.3) continue;
      P.x += u * 2.6 * dt;
      P.z += w * 2.6 * dt;
      break;
    }
  }
  for (const N of NAVES.values()) {
    const x = P.x + WR.x,
      y = P.y + pisaN,
      z = P.z + WR.z;
    let [l, h, a] = aLaNave(N, x, y, z);
    if (Math.abs(l) > 3 || Math.abs(a) > 4 || h > 2 || h < -2) continue;
    const L0 = l, A0 = a, R = 0.28;
    for (const [ancho, z0, z1, abajo, arriba] of [
      [0.92, h < 0.12 ? -2.2 : -2, h < 0.12 ? 2.24 : 2.12, 0.4, a > 0.8 ? 1.26 - (Math.min(a, 2.12) - 0.8) * 0.115 : 1.26],
      [0.82, -1.95, 0.78, 1, 1.77],
    ]) {
      if (h >= arriba - ESCALON - 0.03 || h + 1.7 < abajo) continue;
      const m = (z0 + z1) / 2, W = ancho + R, A = (z1 - z0) / 2 + R;
      if (Math.abs(l) >= W || Math.abs(a - m) >= A) continue;
      if (A - Math.abs(a - m) < W - Math.abs(l)) a = m + Math.sign(a - m || 1) * A;
      else l = Math.sign(l || 1) * W;
    }
    if (l === L0 && a === A0) continue;
    // rápido, no lo corre: lo atropella (28/12/2026, pedido de Demián: como en el GTA)
    const v = velN(N), s = Math.hypot(v[0], v[2]), av = v[0] * Math.sin(N.giro) + v[2] * Math.cos(N.giro), va = Math.sign(av),
      // venía de adelante de la trompa (o de la cola, marcha atrás), aunque en este paso ya haya quedado adentro
      deFrente = Math.abs(av) > ATROPELLA && (A0 + av * Math.min(dt, 0.1) * 1.3) * va > 1.95;
    if (deFrente) ((l = L0), (a = va * (2.24 + R)));
    const w = qrot(N.q, l - L0, 0, a - A0);
    P.x += w[0];
    P.z += w[2];
    if (deFrente || v[0] * w[0] + v[2] * w[2] > ATROPELLA * Math.hypot(w[0], w[2])) return atropellar(N, v, s, l, w);
  }
}, 24.2);
// sale para donde iba la camioneta, un poco para arriba y para el lado que quedó
function atropellar(N, v, s, l, w) {
  const c = Math.cos(N.giro), n = Math.sin(N.giro), lado = clamp(l, -1, 1) * Math.min(3, s * 0.14);
  P.vx = v[0] * 0.95 + c * lado;
  P.vy = Math.max(0, v[1]) + 1.2 + Math.min(4.2, s * 0.17);
  P.vz = v[2] * 0.95 - n * lado;
  const f = clamp(s / 16, 0.3, 1);
  ESCALAR.soltar();
  // los huesos son los de antes del golpe: se corren con él, así no arranca adentro del capó
  const E = ESCALAR.flojo;
  if (E) for (const q of [...E.p, ...E.a]) ((q[0] += w[0]), (q[2] += w[2]));
  MOTOR.ruido('atropella', 0.4 + f);
  if (NET.on) enviar(['progresion-nave-golpe', N.clave, +f.toFixed(2)]);
}
MOTOR.mensaje('progresion-nave-golpe', m => {
  const N = NAVES.get(m[1]);
  if (N && Number.isFinite(m[2]) && Math.hypot(N.x - P.x - WR.x, N.z - P.z - WR.z) < 60) MOTOR.ruido('atropella', 0.4 + clamp(m[2], 0, 1), { x: N.x, z: N.z, alcance: 60 });
});
// el que va parado arriba va con ella, también volando. Si se inclina demasiado o sube mucho, se cae
let ENCIMA = null; // { N, l: dónde está parado, en las medidas de la nave }
const ARRIBA_N = new Map(); // los demás: jugador -> { N, l, a, t }
MOTOR.cuando('paso', () => {
  ENCIMA = null;
  if (casa.paso || pisaN === null || AGUA.nada(casa) || window.ICARO?.volando) return;
  const x = P.x + WR.x, y = P.y + pisaN, z = P.z + WR.z;
  for (const N of NAVES.values()) {
    const l = aLaNave(N, x, y, z);
    if (Math.abs(l[0]) > 1.05 || Math.abs(l[2]) > 2.3 || l[1] < 0.3 || l[1] > 3.4) continue;
    const g = pisoDeN(N, x, z, y + 0.3);
    if (g !== null && y - g < 1.6) ENCIMA = { N, l, alto: y - g, giro: N.giro };
  }
}, 18.1);
function llevarEncima() {
  if (!ENCIMA || casa.paso) return;
  const { N, l, alto, giro } = ENCIMA,
    arriba = qrot(N.q, 0, 1, 0)[1],
    [x, , z] = alN(N, ...l);
  if (arriba < 0.72 || N.y > 2400) {
    // no se pudo sostener: cae con la velocidad que llevaba
    [P.vx, P.vy, P.vz] = velN(N);
    ENCIMA = null;
    return void ESCALAR.soltar();
  }
  P.x = x - WR.x;
  P.z = z - WR.z;
  const g = pisoDeN(N, x, z, N.ve[1] + 3),
    w = wrap(N.giro - giro);
  // los pies suben y bajan con ella en el mismo paso: si no, al despegar quedaba por debajo del techo y lo empujaba afuera
  if (g !== null && alto < 0.12) C.apoyar((pisaN = g));
  P.yaw -= w;
  AC.by = wrap(AC.by - w);
  AC.rd = wrap(AC.rd - w);
}
let diceE = 0, dijeE = false;
MOTOR.cuando('cuadro', dt => {
  if (!NET.on || (diceE -= dt) > 0) return;
  diceE = 0.1;
  if (ENCIMA) enviar(['progresion-nave-encima', ENCIMA.N.clave, ...ENCIMA.l.map(num)]);
  else if (dijeE) enviar(['progresion-nave-encima', 0]);
  dijeE = !!ENCIMA;
});
MOTOR.mensaje('progresion-nave-encima', (m, de) => {
  const j = porId(de), N = NAVES.get(m[1]);
  if (!j) return;
  if (!N || !sonNum(m.slice(2, 5)) || m.length < 5) return void ARRIBA_N.delete(j);
  const q = ARRIBA_N.get(j), a = m.slice(2, 5);
  ARRIBA_N.set(j, { N, l: q?.N === N ? q.l : a, a, t: performance.now() });
});
// los demás van parados donde dicen, sobre la nave como se la ve acá
MOTOR.cuando('paso', dt => {
  for (const [j, q] of ARRIBA_N) {
    if (performance.now() - q.t > 1500 || !NAVES.has(q.N.clave) || !JUG.includes(j)) {
      ARRIBA_N.delete(j);
      continue;
    }
    const k = suaveN(dt, 10);
    q.l = q.l.map((v, i) => v + (q.a[i] - v) * k);
    const [x, y, z] = alN(q.N, ...q.l);
    j.P.x = x - j.WR.x;
    j.P.z = z - j.WR.z;
    j.P.g = Math.max(-50, y - j.P.y);
  }
}, 60.2);
C.blancos.push(r => {
  if (casa.paso) return null;
  let mejor = null;
  // se sube al lugar que se señala, si está libre: de un lado el que maneja, del otro el de al lado, y por atrás o por arriba, al techo
  for (const N of NAVES.values()) {
    if (Math.abs(N.x - r.o[0]) > 7 || Math.abs(N.z - r.o[2]) > 7 || N.vuela || Math.abs(N.v) > 3) continue;
    const s = Math.sin(N.giro), k = Math.cos(N.giro), ox = r.o[0] - N.x, oz = r.o[2] - N.z,
      o = [ox * k - oz * s, r.o[1] - N.y, ox * s + oz * k],
      d = [r.F[0] * k - r.F[2] * s, r.F[1], r.F[0] * s + r.F[2] * k],
      B_ = [-1, 1, 0.3, 1.8, -2.1, 2.2];
    let a = r.desde, b = 1e9;
    for (let i = 0; i < 3; i++) {
      const p = (B_[i * 2] - o[i]) / (d[i] || 1e-9), q = (B_[i * 2 + 1] - o[i]) / (d[i] || 1e-9);
      a = Math.max(a, Math.min(p, q));
      b = Math.min(b, Math.max(p, q));
    }
    if (a > b || (mejor && a >= mejor.t)) continue;
    const [x, y, z] = o.map((v, i) => v + d[i] * a);
    if (!vuelaN(N.clave) && manos().some(q => q && q[0] === 'motorav')) {
      mejor = { t: a, texto: 'Poner el motor', nombre: 'Camioneta', hacer: () => ponerMotor(N) };
      continue;
    }
    // atrás, de la ventana para abajo, el baúl
    if (z < -1.95 && y < 1.2) {
      mejor = { t: a, texto: 'Abrir', nombre: 'Baúl', hacer: () => abrirBaul(N) };
      continue;
    }
    const techo = y > 1.7 || z < -1.6,
      silla = techo ? (x > 0 ? ['techo0', 'techo1'] : ['techo1', 'techo0']).find(p => !N[p]) : x > 0 ? 'piloto' : 'acomp';
    if (!silla || N[silla]) continue;
    mejor = { t: a, texto: 'Subir', nombre: techo ? 'Al techo' : silla === 'piloto' ? 'A manejar' : 'Al lado', hacer: () => (silla === 'piloto' ? subirse(N) : acompañar(N, silla)) };
  }
  return mejor;
});
const pilotando = () => casa.paso === pilotear,
  arribaN = () => pilotando() || casa.paso === acompaña;
MOTOR.tecla('KeyE', e => (arribaN() && !window.REVOLVER?.abierto ? ((e && e.repeat) || bajarse(), 'alto') : undefined), 0);
MOTOR.tecla('KeyR', e => (pilotando() ? ((e && e.repeat) || DUERMEN.has(casa) || cambiarModo(), 'alto') : arribaN() && !window.REVOLVER?.mio ? 'alto' : undefined), 0);
// la F fija un astro, volando
MOTOR.tecla('KeyF', e => (pilotando() ? ((e && e.repeat) || fijarAstro(), 'alto') : undefined), 0);
MOTOR.tecla('KeyZ', e => (arribaN() ? ((e && e.repeat) || acostarseN(), 'alto') : undefined), 0);
for (const k of ['KeyC', 'KeyX', 'KeyQ', 'AltLeft']) MOTOR.tecla(k, () => (arribaN() ? 'alto' : undefined), 0);
MOTOR.ayuda(131, 'En la camioneta: R despega (si tiene el motor antigravedad), E baja y Z duerme (parada, o en el espacio). Volando: el mouse o las flechas la dirigen, W y S suben y bajan la velocidad, A y D la ruedan, Shift es el turbo, E estaciona (con W se cancela), F fija el planeta que mirás, Espacio apretado muestra los planetas y V cambia la vista');
if (MOTOR.tiene('tactil')) {
  botonTactil('btNave', ['...........', '.....#.....', '....###....', '...#####...', '.....#.....', '.....#.....', '.....#.....', '...#####...', '....###....', '.....#.....', '...........'], 'Andar o volar', cambiarModo);
  botonTactil('btSueno', ['...........', '....###....', '...##......', '..##.......', '..##.......', '..##.......', '..###...#..', '...######..', '....####...', '...........', '...........'], 'Dormir en la nave', acostarseN);
  MOTOR.estilo('#bt #btSueno{display:none}body.duermeNave #bt #btSueno{display:grid}');
  // volando: el turbo se mantiene apretado, y uno para fijar el planeta que se mira
  botonTactil('btTurbo', ['.....#.....', '....###....', '...#####...', '..##.#.##..', '.##..#..##.', '.....#.....', '....###....', '...#####...', '..##.#.##..', '.##..#..##.', '...........'], 'Turbo', () => {});
  botonTactil('btFijar', ['...........', '.....#.....', '...##.##...', '..#..#..#..', '.#...#...#.', '#.###.###.#', '.#...#...#.', '..#..#..#..', '...##.##...', '.....#.....', '...........'], 'Fijar el planeta', () => fijarAstro());
  for (const [q, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['pointerleave', false]]) $('btTurbo')?.addEventListener(q, () => (turboT = v));
  MOTOR.estilo('#bt #btTurbo,#bt #btFijar{display:none}body.volandoN #bt #bsal{display:none}body.volandoN #bt #btTurbo{display:grid}body.volandoN.fijableN #bt #btFijar{display:grid}');
  // el turbo va donde está saltar, que volando no se usa
  $('btTurbo').className = $('btNave').className = 'gran';
  lugarTactil('btTurbo', 0, 8, 70, { nombre: 'Turbo', de: 'vuelo' });
  lugarTactil('btNave', 0, 92, 58, { nombre: 'Volar', de: 'nave' });
  lugarTactil('btSueno', 72, 98, 46, { nombre: 'Dormir', de: 'nave vuelo' });
  lugarTactil('btFijar', 130, 98, 46, { nombre: 'Fijar', de: 'vuelo' });
  // lo mismo que en la compu hacen el espacio y la E, dicho con su nombre
  let rotT = 0;
  MOTOR.cuando('cuadro', dt => {
    if (!MOBILE || (rotT += dt) < 0.2) return;
    rotT = 0;
    const N = arribaN() && [...NAVES.values()].find(conmigo);
    const agua = !N && AGUA.nada(casa),
      vuela = !!window.ICARO?.volando;
    rotulo('bsal', N ? 'Freno' : agua || vuela ? 'Subir' : casa.paso === escalando ? 'Impulso' : 'Saltar');
    rotulo('bc', agua ? 'Bucear' : vuela ? 'Bajar' : casa.paso === escalando ? 'Soltarme' : 'Agachar');
    rotulo('busa', !N ? (/\ben(Faena|Corte)\b/.test(document.body.className) ? 'Terminar' : 'Usar') : N.vuela && mia(N) ? 'Estacionar' : 'Bajar');
  });
  MOTOR.estilo('#bt #btNave{display:none}body.enNave:not(.volandoN) #bt #btNave{display:grid}');
}

// ---------- sentado, y la cámara ----------
const EN_N = new WeakMap(),
  EN_TECHO = new WeakMap(), // si va (o iba recién) en el techo
  POSE_T = { baja: 0.44, cadera: [3, 0, 0], pecho: [5, 0, 0], piernaI: [-80, 0, 5], pantorrillaI: [-8, 0, 0], piernaD: [-80, 0, -5], pantorrillaD: [-8, 0, 0], brazoI: [16, 0, -13], antebrazoI: [6, 0, -8], brazoD: [16, 0, 13], antebrazoD: [6, 0, 8] },
  // acostado en el asiento
  POSE_D = { baja: 0.44, cadera: [-52, 0, 0], pecho: [-54, 0, 0], cabeza: [-40, 0, 0], piernaI: [-80, 0, 7], pantorrillaI: [-108, 0, 0], piernaD: [-80, 0, -7], pantorrillaD: [-108, 0, 0], brazoI: [-34, 0, 6], brazoD: [-34, 0, -6], antebrazoI: [-88, 0, -26], antebrazoD: [-88, 0, 26] },
  POSE_N = { baja: 0.44, cadera: [-6, 0, 0], pecho: [-6, 0, 0], piernaI: [-78, 0, 5], pantorrillaI: [-82, 0, 0], piernaD: [-78, 0, -5], pantorrillaD: [-82, 0, 0], antebrazoI: [-78, 0, -8], antebrazoD: [-78, 0, 8] };
MOTOR.cuando('pose', (j, T_) => {
  const N = NAVES.size && naveDe(j),
    silla = N && sillaDe(N, j),
    atras = !!SILLAS[silla]?.[3],
    k = N ? 1 : clamp((EN_N.get(j) || 0) - 0.12, 0, 1);
  if (k !== EN_N.get(j)) window.CUADROS?.subido?.(j, k > 0);
  EN_N.set(j, k);
  if (!k) return;
  const t = clamp((N?.dobla || 0) * 40, -22, 22);
  if (N) EN_TECHO.set(j, atras);
  const pose = EN_TECHO.get(j) ? { ...POSE_T, ...(DUERMEN.has(j) ? { cabeza: [34, 0, 0], pecho: [16, 0, 0] } : {}) } : N && DUERMEN.has(j) ? { ...POSE_D } : silla === 'acomp' ? { ...POSE_N, brazoI: [-22, 0, -5], brazoD: [-22, 0, 5], antebrazoI: [-62, 0, 12], antebrazoD: [-62, 0, -12] } : { ...POSE_N, brazoI: [-50 + t, 0, -9], brazoD: [-50 - t, 0, 9] };
  // la altura de la cadera es siempre la misma, y todo el cuerpo se inclina con la nave, cada hueso en su lugar
  T_[44] *= 1 - k;
  T_[46] *= 1 - k;
  T_[45] += (PARADO - T_[45]) * k;
  if (N) {
    // el que mira para atrás se inclina al revés
    const u = atras ? -1 : 1, I_ = N.angV ? qmul(gX(u * N.angV.cabeceo), gZ(u * N.angV.vuelco)) : qmul(gX(u * N.cab), gZ(u * N.vuelco));
    for (const h in pose) if (h !== 'baja') pose[h] = enYZX(qmul(I_, qmul(gZ((pose[h][2] * Math.PI) / 180), gX((pose[h][0] * Math.PI) / 180))));
    pose.pieI = pose.pieD = enYZX(I_);
  }
  MOTOR.posar(T_, pose, k);
});
// las skins son más anchas que un auto: arriba de la nave se dibuja más chico, desde la cadera, y no asoma por ningún lado
const CHICO = 0.8;
MOTOR.reemplazar('huesos', antes => j => {
  antes(j);
  const k = EN_N.get(j);
  if (!k || EN_TECHO.get(j)) return;
  const e = 1 - (1 - CHICO) * k, B = j.BN, C0 = [j.P.x, j.P.y + j.P.g + PARADO - POSE_N.baja * k, j.P.z];
  for (let q = 0; q < 13; q++) for (let i = 0; i < 3; i++) {
    const o = q * 12 + i * 4;
    B[o] *= e;
    B[o + 1] *= e;
    B[o + 2] *= e;
    B[o + 3] = C0[i] + (B[o + 3] - C0[i]) * e;
  }
  window.REVOLVER?.achicar?.(j, C0, e);
});
// el pasto que queda debajo de la carrocería no se dibuja: si no, crece adentro de la cabina
for (const n of ['pasto', 'pasto liviano'])
  MOTOR.shader(n, ({ vs }) => {
    const a = 'vec2 bq=mod(bp,4096.);', b = 'vec2 bq = mod(bp, 4096.);', m = vs.includes(a) ? a : b;
    if (!vs.includes(m)) return {};
    return {
      vs: vs
        .replace(/void main\(\) ?\{/, q => 'uniform highp vec4 uNv[3];\n' + q)
        .replace(m, () => m + 'for(int i=0;i<3;i++){highp vec2 nd=bp-uNv[i].xy;if(abs(dot(nd,vec2(uNv[i].w,-uNv[i].z)))<1.02&&abs(dot(nd,uNv[i].zw))<2.3&&dot(uNv[i].zw,uNv[i].zw)>.5){gl_Position=vec4(2.,2.,2.,1.);return;}}'),
    };
  });
const TAPA = new Float32Array(12);
MOTOR.luz(u => {
  if (!u.uNv) return;
  TAPA.fill(0);
  [...NAVES.values()].filter(N => alturaDeN(N) < 1 && Math.hypot(N.x - P.x - WR.x, N.z - P.z - WR.z) < 120).slice(0, 3).forEach((N, i) => TAPA.set([N.x - WR.x, N.z - WR.z, Math.sin(N.giro), Math.cos(N.giro)], i * 4));
  gl.uniform4fv(u.uNv, TAPA);
});
// La camioneta es un piso donde se puede estar parado, y la cámara no baja de los pisos. Subiendo bien parada, la cámara queda justo abajo de ella:
// la subía hasta el techo y uno quedaba metido adentro, sin ver nada (1/1/2027, lo encontró Demián: "desaparece el auto y se buguea todo").
// Volando alto, el único piso que cuenta es el de la tierra
{
  const antes = MUNDO.camaraMin;
  MUNDO.camaraMin = (x, z) => {
    const N = arribaN() && [...NAVES.values()].find(conmigo);
    return N && N.vuela && alturaDeN(N) > 4 ? AGUA.relieve(x + WR.x, z + WR.z) - ESPACIO.extra + 0.6 : antes(x, z);
  };
}
let atrasN = 0;
const CHICA_V = 0.85; // esta nave es un poco más chica que la de allá: la cámara, a escala
MOTOR.vista(c => {
  if (c.j !== casa) return;
  const N = arribaN() && [...NAVES.values()].find(conmigo);
  atrasN += ((N && !CAM.fp ? 1 : 0) - atrasN) * 0.07;
  if (atrasN > 0.01) {
    c.lejos += 4.6 * atrasN;
    c.mover = (c.mover || [0, 0, 0]).map((v, i) => (i === 1 ? v + 0.55 * atrasN : v));
  }
  if (!N) return;
  const vuelo = N.vuela && mia(N); // la cámara de "Dos planetas"
  c.fov += (vuelo ? 18 : 12) * N.empuje * (N.vuela ? 1 : 0.4);
  const lado = CAM.fr ? -1 : 1;
  if (vuelo) {
    // sigue a la nave con un poquito de retraso, y mira apenas para abajo. En primera persona va pegada
    const t = performance.now(), dt = Math.min(0.05, (t - (N.vqT || t)) / 1000), meta = qDeN(N);
    N.vqT = t;
    if (!N.vq) N.vq = meta;
    const r = qmul(meta, [-N.vq[0], -N.vq[1], -N.vq[2], N.vq[3]]);
    N.vq = qmul(parteDe(r, suaveN(dt, 5.5)), N.vq);
    N.vdist = (N.vdist ?? 11) + (11 + N.empuje * 3 - (N.vdist ?? 11)) * suaveN(dt, 4);
    const cerca_ = clamp(1 - CAM.c, 0, 1), dentroQ = qmul(qDeN(N), gZ(N.ladeo)), e = enTres(qmul(parteDe(qmul(dentroQ, [-N.vq[0], -N.vq[1], -N.vq[2], N.vq[3]]), cerca_), qmul(N.vq, gX(0.12 * (1 - cerca_)))));
    c.pitch = clamp(-e.cabeceo * lado, -1.54, 1.54) * N.alas + c.pitch * (1 - N.alas);
    c.yaw += wrap(N.giro - e.giro) * N.alas;
    c.alabeo += e.vuelco * lado * N.alas;
  } else if (N.vuela || !mia(N)) {
    // la cámara es la de la nave: gira entera con ella, y llega un poco tarde a cada vuelta
    const cc = Math.cos(N.cab);
    // lo que se gira la vista es alrededor de la nave, esté como esté
    const e = enTres(qmul(qmul(gY(N.giro), qmul(gX(N.cab), gZ(CAM.c < 0.5 ? N.vuelco : N.rollo))), qmul(gY(-N.miraX), gX(-N.miraY))));
    c.pitch = clamp(-e.cabeceo * lado + (N.pica * 0.2 * CAM.c * cc) / (1 + CAM.c) + N.p0 * (1 - N.alas), -1.54, 1.54);
    c.yaw += wrap(N.giro - e.giro) + (N.gira * 0.2 * CAM.c * cc) / (1 + CAM.c);
    c.alabeo += e.vuelco * lado;
  }
  // dónde van los ojos: en el asiento, o atrás de la nave. Se arma acá entero porque la nave puede estar de cualquier manera
  const cp = Math.cos(c.pitch), Fc = [Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp],
    R0 = [Math.cos(c.yaw), 0, Math.sin(c.yaw)], U0 = [-R0[2] * Fc[1], R0[2] * Fc[0] - R0[0] * Fc[2], R0[0] * Fc[1]],
    ca = Math.cos(c.alabeo), sa = Math.sin(c.alabeo), Uc = U0.map((v, i) => v * ca + R0[i] * sa);
  const llevar = (q, w) => {
    const l = c.lejos * (1 - w), ojo = [P.x, P.y + P.g + 1.65 + (AC.eb + (AC.ey - AC.eb) * 0.45) * clamp(1 - l, 0, 1), P.z], o = [q[0] - WR.x, q[1], q[2] - WR.z];
    c.mover = o.map((v, i) => (c.mover?.[i] || 0) * (1 - w) + (v - ojo[i]) * w);
    c.lejos = l;
  };
  const vu = N.vuela ? N.alas * Math.min(1, CAM.c) : 0;
  if (vu > 0.01) {
    const l = 4.6 + CAM.c + 2 * N.empuje, m = alN(N, 0, 0.95, 0);
    if (vuelo) {
      const o = N.ve || [N.x, N.y, N.z], d = qrot(N.vq, 0, 3.6 * CHICA_V, -N.vdist * CHICA_V);
      llevar(o.map((v, i) => v + d[i] + (i === 1 ? 0.5 : 0)), vu);
    } else llevar(m.map((v, i) => v - Fc[i] * l + Uc[i] * 1.25), vu);
  }
  if (CAM.c < 0.5) {
    const w = 1 - CAM.c * 2;
    const silla = SILLAS[sillaDe(N, casa)];
    llevar(silla?.[3] ? alN(N, silla[0], silla[2] + 0.92, silla[1] - 0.12) : alN(N, mia(N) ? 0.48 : -0.48, 1.42, -0.1), w);
    if (!N.vuela && mia(N)) {
      const m = Math.cos(wrap(Math.PI - c.yaw - N.giro));
      c.alabeo += N.vuelco * m * w;
      c.pitch -= N.cab * m * 0.8 * w;
    }
    c.cerca = 0.05;
  } else if (!N.vuela && mia(N)) c.alabeo += -N.vuelco * 0.25;
});

// ---------- dibujarla ----------
// un giro cualquiera, en los tres que entiende el motor
const PARADO = 0.67, enYZX = ([x, y, z, w]) => [Math.atan2(2 * (w * x - y * z), 1 - 2 * (x * x + z * z)), Math.atan2(2 * (w * y - x * z), 1 - 2 * (y * y + z * z)), Math.asin(clamp(2 * (x * y + w * z), -1, 1))].map(v => (v * 180) / Math.PI),
  enTres = ([x, y, z, w]) => ({ cabeceo: Math.asin(clamp(2 * (w * x - y * z), -1, 1)), giro: Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)), vuelco: Math.atan2(2 * (x * y + w * z), 1 - 2 * (x * x + z * z)) }),
  gX = a => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)],
  gY = a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)],
  gZ = a => [0, 0, Math.sin(a / 2), Math.cos(a / 2)],
  // cómo está inclinado el volante, y cómo está el tablero
  EJE_V = Math.atan2(0.109, 0.22),
  EJE_T = Math.atan2(0.048, 0.098);
const mallaAguja = () => malla('nave-aguja', () => {
  const k = document.createElement('canvas'), g = k.getContext('2d');
  k.width = k.height = 1;
  g.fillStyle = 'rgba(255,150,60,.5)';
  g.fillRect(0, 0, 1, 1);
  // mira al que maneja (-z). Apunta para arriba
  const p = [[-0.0022, -0.006], [-0.0012, 0.027], [0.0012, 0.027], [0.0022, -0.006]].map(q => [...q, 0]);
  return MOTOR.modelo({ puntos: [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].flatMap(i => p[i]), uv: Array(24).fill(0.5), imagen: k });
});
const RELOJES = [0.150, 0.874].map(u => [0.75 - 0.545 * (u * 1000 / 1024), 1.094, 0.5725]);
function quitarNave(N) {
  for (const c of N.cosas || []) c.quitar();
  N.foco?.quitar();
  N.faro?.quitar();
  N.cosas = N.foco = N.faro = null;
}
function dibujarNave(N, dt) {
  const lejos = Math.hypot(...[P.x + WR.x, P.y, P.z + WR.z].map((v, i) => v - (N.ve || [N.x, N.y, N.z])[i]));
  if (lejos > 220) return void quitarNave(N);
  N.cosas ||= [
    MOTOR.cosa({ malla: mallaNave('caja', 2), escala: 2, sombra: true, proyecta: true }),
    MOTOR.cosa({ malla: mallaNave('volante'), sombra: false }),
    MOTOR.cosa({ malla: mallaNave('auxilio'), sombra: false }),
    ...RUE.map(() => MOTOR.cosa({ malla: mallaNave('rueda'), sombra: false, proyecta: true })),
    ...RUE.map(() => MOTOR.cosa({ malla: mallaChorro(), sombra: false })),
    ...[0, 1, 2].map(() => MOTOR.cosa({ malla: mallaChorro(), sombra: false })),
    ...RELOJES.map(() => MOTOR.cosa({ malla: mallaAguja(), sombra: false })),
    MOTOR.cosa({ malla: mallaNave('respaldo'), sombra: true }),
    MOTOR.cosa({ malla: mallaNave('respaldo2'), sombra: true }),
  ];
  N.foco ||= MOTOR.foco({ color: [0.45, 0.8, 1], alcance: 12, fuerza: 0 });
  N.faro ||= MOTOR.foco({ color: [1, 0.93, 0.78], alcance: 20, fuerza: 0 });
  const [caja, volante, aux, ...L] = N.cosas, R = L.slice(0, 4), J = L.slice(4, 8), CH = L.slice(8, 11), AG = L.slice(11, 13),
    e = N.alas * N.alas * (3 - 2 * N.alas),
    quieta = N.vuela && Math.hypot(N.vx, N.vy, N.vz) < 3 ? 1 : 0,
    menea = Math.sin(N.t * 1.9) * 0.04 * e * quieta,
    pone = (c, x, y, z, q = [0, 0, 0, 1]) => {
      [c.x, c.y, c.z] = alN(N, x, y + menea, z);
      Object.assign(c, enTres(qmul(N.q, q)));
    },
    titila = i => 1 + Math.sin(N.t * 23 + i * 2) * 0.05;
  pone(caja, 0, 0, 0);
  N.acuesta = (N.acuesta || 0) + ((N.piloto && DUERMEN.has(N.piloto) ? 1 : 0) - (N.acuesta || 0)) * suaveN(dt, 5);
  pone(L[13], 0, ...RESPALDO.va, gX(-0.95 * N.acuesta));
  N.acuesta2 = (N.acuesta2 || 0) + ((N.acomp && DUERMEN.has(N.acomp) ? 1 : 0) - (N.acuesta2 || 0)) * suaveN(dt, 5);
  pone(L[14], 0, ...RESPALDO.va, gX(-0.95 * N.acuesta2));
  pone(volante, ...NAVE.volante, qmul(qmul(gX(EJE_V), gZ(-N.dobla * 2.2)), gX(-EJE_V)));
  // la de auxilio: en tierra, quieta; volando sale un poco para atrás y gira
  const [ax, ay, az] = NAVE.aux;
  N.girAux = (N.girAux || 0) + dt * (2 * e + 22 * N.empuje);
  pone(aux, ax, ay, az - 0.1 * e, gZ(N.girAux));
  RUE.forEach(([rx, ry, rz], i) => {
    const l = Math.sign(rx), del = i < 2;
    // se corren para afuera, suben un poco y se acuestan con la cara para abajo
    pone(R[i], rx + l * 0.36 * e, ry + 0.06 * e, rz, qmul(gZ((-l * Math.PI) / 2 * e), qmul(gY(del ? N.dobla * (1 - e) : 0), qmul(gX(N.gira_ * (1 - e) + N.t * 6 * e), gY(l < 0 ? Math.PI : 0)))));
    pone(J[i], rx + l * 0.36, ry - 0.09, rz, gY(N.t * 3));
    J[i].escala = Math.max(0.01, 0.8 * sube01(0.7, 1, N.alas) * titila(i));
    J[i].visible = N.alas > 0.7;
  });
  // el chorro de atrás: tres anillos, cada vez más chicos y más largos cuanto más empuja
  CH.forEach((c, i) => {
    const f = 0.35 * e + 0.65 * N.empuje;
    c.visible = N.alas > 0.7 && (i === 0 || N.empuje > 0.15);
    c.escala = Math.max(0.01, (0.85 - i * 0.22) * f * titila(i + 5));
    pone(c, ax, ay, az - 0.26 - i * 0.42 * N.empuje, qmul(gX(Math.PI / 2), gY(N.t * 9)));
  });
  const adentro = conmigo(N) && CAM.c < 1.2;
  // la aguja va de -130° a 130°: la izquierda del que maneja es +x
  // en el espacio las dos pasan a contar de a saltos cada vez más grandes: la altura llega hasta el sol
  const va_ = Math.hypot(N.vx, N.vy, N.vz), alla = N.y > VUELO.orbita;
  [N.vuela ? (alla ? Math.log(Math.max(1, va_ / 30)) / Math.log(2500) : va_ / 160) : Math.abs(N.v / 45), N.y < 2000 ? N.y / 4000 : 0.5 + Math.log(N.y / 2000) / Math.log(460) / 2].forEach((q, i) => {
    AG[i].visible = adentro;
    if (adentro) pone(AG[i], ...RELOJES[i], qmul(gX(EJE_T), gZ(((-130 + 260 * clamp(q, 0, 1)) * Math.PI) / 180)));
  });
  const cerca = e * clamp(1 - alturaDeN(N) / 9, 0, 1);
  [N.foco.x, N.foco.y, N.foco.z] = alN(N, 0, N.empuje > 0.3 ? 0.8 : -0.2, N.empuje > 0.3 ? -3 : 0);
  N.foco.fuerza = (0.25 + 1.5 * NIGHT) * Math.max(cerca, N.empuje);
  [N.faro.x, N.faro.y, N.faro.z] = alN(N, 0, 0.9, 6.5);
  N.faro.fuerza = N.piloto ? 1.7 * NIGHT : 0;
  if (lejos > 120) return lejos;
  // la tierra que levanta: volando bajo, derrapando o frenando
  const patina = !N.vuela && (N.patina > 0.18 || N.clava) && Math.abs(N.v) > 3.5;
  if ((cerca > 0.25 && Math.random() < dt * 30 * cerca) || (patina && Math.random() < dt * 40)) {
    const a = Math.random() * 6.28, [X, Z] = patina ? puntoN(N, Math.random() < 0.5 ? 0.76 : -0.76, -1.2) : [N.x + Math.sin(a) * 1.7, N.z + Math.cos(a) * 2.2],
      agua = AGUA.costa(X, Z) > 0;
    MOTOR.chispas({ x: X, y: abajoN(X, Z, N.y) + 0.05, z: Z, cuantas: 3, color: agua ? [225, 240, 245] : enD(X) ? [205, 140, 98] : enL(X) ? [176, 174, 168] : [196, 174, 132], color2: agua ? [190, 215, 225] : enL(X) ? [128, 127, 125] : [150, 130, 96], vel: 2.2, dir: [Math.sin(a), 0.4, Math.cos(a)], abre: 0.4, vida: 0.8, tam: 0.055, peso: agua ? 8 : 2, brilla: false });
    MOTOR.aplastar(X - WR.x, Z - WR.z, 1.1, 0.7);
  }
  if (!N.vuela && Math.abs(N.v) > 0.5) for (const lx of [0.76, -0.76]) { const [X, Z] = puntoN(N, lx, -0.98); MOTOR.aplastar(X - WR.x, Z - WR.z, 0.35, 1); }
  return lejos;
}

// ---------- el sonido ----------
// en tierra, el motor de proyect: dos ondas con filtro y cambios automáticos, y el chirrido de las cubiertas. Volando, aire y un zumbido grave
// ---------- las marcas de derrape ----------
// (28/12/2026, pedido de Demián.) Donde la cubierta patina o frena clavada, queda la marca, y se va borrando sola en un minuto y medio
const DERRAPE = { MAX: 900, i: 0, n: 0, t: 0, o: null, ant: new Map(), b: null, v: null },
  P_DERRAPE = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec4 aD;uniform mat4 uVP;uniform highp vec4 uO;out vec2 vQ;out float vK;
void main(){vQ=aD.xy;float e=uO.w-aD.w;vK=aD.z*(1.-smoothstep(55.,90.,e))*step(0.,e);gl_Position=uVP*vec4(aP+uO.xyz,1.);}`,
    `#version 300 es
precision highp float;in vec2 vQ;in float vK;out vec4 o;
void main(){float x=abs(vQ.x),d=.72+.28*step(.35,abs(fract(vQ.x*2.+.5)-.5)*2.);if(vK<.01)discard;o=vec4(0.,0.,0.,.78*vK*d*(1.-smoothstep(.8,1.,x))*(.86+.14*sin(vQ.y*19.)));}`,
    'marcas de derrape',
  );
MOTOR.cuando('cuadro', dt => {
  const D = DERRAPE;
  D.t += dt;
  for (const N of NAVES.values()) {
    const v = Math.abs(N.v), patina = clamp((N.patina - 0.14) * 3.2, 0, 1);
    if (N.vuela || v < 2.5 || (!N.clava && !patina) || Math.hypot(N.x - P.x - WR.x, N.z - P.z - WR.z) > 160) {
      D.ant.delete(N.clave);
      continue;
    }
    const antes = D.ant.get(N.clave),
      ahora = RUE.map(([lx, , lz], i) => {
        const [x, z] = puntoN(N, lx, lz), y = sueloN(x, z, N.y);
        // las de atrás patinan más; en el aire o en el agua no queda nada
        return [x, y + 0.035, z, N.y - y > 0.35 || AGUA.costa(x, z) > -0.5 ? 0 : Math.max(N.clava ? 0.75 : 0, patina * (i > 1 ? 0.8 : 0.42))];
      });
    if (antes && Math.hypot(ahora[0][0] - antes[0][0], ahora[0][2] - antes[0][2]) < 0.3) continue;
    D.ant.set(N.clave, ahora);
    if (!antes) continue;
    ahora.forEach((b, i) => {
      const a = antes[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (l < 0.05 || l > 6 || a[3] + b[3] < 0.05) return;
      // los números van contados desde cerca: así no tiemblan
      if (!D.o || Math.hypot(D.o[0] - b[0], D.o[2] - b[2]) > 3000) Object.assign(D, { o: [Math.round(b[0]), 0, Math.round(b[2])], n: 0, i: 0 });
      const w = 0.13, nx = (-(b[2] - a[2]) / l) * w, nz = ((b[0] - a[0]) / l) * w, F = [];
      for (const [q, s, u] of [[a, -1, 0], [a, 1, 0], [b, 1, l], [a, -1, 0], [b, 1, l], [b, -1, l]]) F.push(q[0] + nx * s - D.o[0], q[1], q[2] + nz * s - D.o[2], s, u, q[3], D.t);
      if (!D.v) {
        D.v = gl.createVertexArray();
        D.b = gl.createBuffer();
        gl.bindVertexArray(D.v);
        gl.bindBuffer(gl.ARRAY_BUFFER, D.b);
        gl.bufferData(gl.ARRAY_BUFFER, D.MAX * 6 * 28, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
        gl.bindVertexArray(null);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, D.b);
      gl.bufferSubData(gl.ARRAY_BUFFER, D.i * 6 * 28, new Float32Array(F));
      D.i = (D.i + 1) % D.MAX;
      D.n = Math.min(D.MAX, D.n + 1);
      D.ult = D.t;
    });
  }
});
MOTOR.pase('marcas de derrape', 235.3, v => {
  const D = DERRAPE;
  if (!D.n || D.t - D.ult > 90) return;
  gl.useProgram(P_DERRAPE.p);
  gl.uniformMatrix4fv(P_DERRAPE.u.uVP, false, v.VP);
  gl.uniform4f(P_DERRAPE.u.uO, D.o[0] - WR.x, 0, D.o[2] - WR.z, D.t);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(-2, -4);
  gl.bindVertexArray(D.v);
  gl.drawArrays(gl.TRIANGLES, 0, D.n * 6);
  gl.bindVertexArray(null);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
});
// Todo grabado: el motor en ralentí y el motor exigido, que se cruzan con las vueltas; el piso que pasa por abajo; las gomas; y volando, la turbina y el aire
const SON_N = { ral: MOTOR.bucle('ralenti'), mot: MOTOR.bucle('motor'), piso: MOTOR.bucle('andar'), goma: MOTOR.bucle('patina'), tur: MOTOR.bucle('turbina'), agudo: MOTOR.bucle('turbina'), helice: MOTOR.bucle('aspas'), pot: 0, turbo: false, alzo: false, aire: MOTOR.bucle('viento'), rpm: 0 };
function sonarNave(N, cuanto, dt) {
  const E = SON_N;
  if (!N || !cuanto) return void (E.rpm = 0);
  const v = Math.abs(N.v || 0),
    G = [0, 8, 15, 22, 30, 40],
    th = mia(N) && M_.th > 0 ? 1 : 0,
    tierra = 1 - N.alas,
    aire = N.alas;
  let i = 1;
  while (i < G.length - 1 && v > G[i]) i++;
  const rpm = clamp((v - G[i - 1] * 0.6) / (G[i] - G[i - 1] * 0.6), 0, 1);
  E.rpm += (rpm * 0.8 + th * 0.2 - E.rpm) * Math.min(1, dt * 6);
  const r = E.rpm;
  E.ral.poner(cuanto * tierra * 0.4 * (1 - 0.95 * r), { ritmo: 0.95 + 1.1 * r, lp: 1800 + 3500 * r });
  E.mot.poner(cuanto * tierra * (0.05 + 0.3 * r + 0.1 * th), { ritmo: 0.55 + 0.75 * r, lp: 700 + 2600 * r + 900 * th });
  E.piso.poner(N.vuela ? 0 : cuanto * clamp(v / 22, 0, 1) * 0.3, { ritmo: 0.8 + 0.5 * clamp(v / 30, 0, 1) });
  E.goma.poner(!N.vuela && v > 3.5 ? cuanto * Math.min(0.5, (clamp((N.patina - 0.15) * 2.5, 0, 1) + (N.clava ? 0.6 : 0)) * 0.4) : 0, { ritmo: 0.8 + v / 60 });
  // en el espacio no hay aire: queda lo que se siente adentro
  const vacio = enL(N.x) && !enD(N.x) ? 1 : sube01(2600, 9000, N.y),
    emp = N.empuje || 0,
    c = clamp(Math.hypot(N.vx || 0, N.vy || 0, N.vz || 0) / 90, 0, 1);
  // ("No tiene un sonido acorde, suena como un vientito leve", Demián, 1/1/2027: andando, el viento tapaba a la turbina.) Ahora manda el motor: la turbina
  // grave y otra vez más aguda, el motor de la camioneta trabajando abajo, y el batido de los propulsores. Suben con la potencia, trepando y con el
  // turbo. El aire queda atrás. Está medido con las grabaciones: crucero parejo con el auto a fondo, y el motor 14 dB arriba del viento
  const vuela_ = N.vuela && aire > 0.02,
    F1 = vuela_ ? -Math.sin(N.cab || 0) : 0,
    meta = N.despega > 0 ? 0.85 : N.baja ? 0.35 : clamp((N.mando || 0) * 0.8 + 0.25 * Math.max(0, F1) + 0.18 * Math.min(1, Math.abs(N.gira || 0) + Math.abs(N.pica || 0)), 0, 1);
  E.pot += (meta - E.pot) * Math.min(1, dt * 2.4);
  const po = E.pot,
    f = cuanto * aire,
    dentro = mia(N) || sillaDe(N, casa) ? clamp(1 - CAM.c * 2, 0, 1) : 0,
    s = 1 - 0.72 * vacio,
    lp = (a, b) => (a + (b - a) * (1 - 0.9 * vacio)) * (1 - 0.45 * dentro);
  E.tur.poner(f * s * (0.6 + 0.45 * po + 0.2 * emp), { ritmo: 0.72 + 0.3 * po + 0.38 * emp, lp: lp(300, 3200 + 3200 * po + 5000 * emp) });
  E.agudo.poner(f * (1 - vacio) * (0.38 + 0.6 * po + 0.45 * emp), { ritmo: 1.75 + 0.55 * po + 0.6 * emp, lp: lp(300, 5200 + 6000 * emp) });
  E.helice.poner(f * (1 - vacio) * (0.05 + 0.07 * po + 0.05 * emp), { ritmo: 1.5 + 0.9 * po + 0.5 * emp, lp: lp(300, 2600 + 2000 * emp) });
  if (aire > 0.02) E.mot.poner(Math.max(cuanto * tierra * (0.05 + 0.3 * r + 0.1 * th), f * s * (0.1 + 0.15 * po + 0.08 * emp)), { ritmo: 0.42 + 0.34 * po + 0.3 * emp, lp: lp(260, 1300 + 1500 * po + 1500 * emp) });
  E.aire.poner(f * (1 - vacio) * (0.02 + 0.17 * c), { ritmo: 0.9 + 0.7 * c, lp: (1200 + 5000 * c) * (1 - 0.45 * dentro) });
  // el golpe de cuando arranca, y el del turbo
  const turbo = vuela_ && emp > 0.12 && emp > (E.emp || 0);
  if (turbo && !E.turbo) {
    MOTOR.ruido('trueno', 0.42 * cuanto * (1 - 0.6 * vacio), { ritmo: 1.5, lp: 2400 });
    MOTOR.ruido('sisea', 0.5 * cuanto * (1 - vacio), { ritmo: 0.7 });
  }
  E.turbo = vuela_ && (turbo || (E.turbo && emp > 0.06));
  E.emp = emp;
  const alza = N.vuela && N.despega > 0;
  if (alza && !E.alzo) MOTOR.ruido('prendeMotor', 0.9 * cuanto, { ritmo: 0.7 });
  E.alzo = alza;
}
// ---------- la pantalla de vuelo, como en "Dos planetas" ----------
// La mira (un círculo donde apunta la nave, y el puntito que la dirige), la velocidad y la altura con la raya de la velocidad elegida, qué se
// puede hacer, y con Espacio apretado los planetas y sus distancias
const HUD_N = MOTOR.html('<div id="hudNave" aria-hidden="true"><em></em><u></u><p><span></span><i><b></b></i></p><small></small></div>'),
  [HUD_M, HUD_P, HUD_D, HUD_A] = HUD_N.children,
  [HUD_V, HUD_R] = [HUD_D.firstChild, HUD_D.lastChild.firstChild],
  MARCAS_N = Object.fromEntries(Object.keys(CUERPOS).map(n => [n, HUD_N.appendChild(MOTOR.html('<div class="ma" hidden></div>'))]));
MOTOR.estilo(`#hudNave{position:fixed;inset:0;z-index:1;pointer-events:none;display:none;color:#fff;font:600 14px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000a}body.volandoN #hudNave{display:block}
#hudNave em,#hudNave u{position:absolute;left:50%;top:50%;border-radius:50%;box-sizing:border-box}#hudNave em{width:34px;height:34px;margin:-17px;border:2px solid #ffffff8c}#hudNave u{width:8px;height:8px;margin:-4px;background:#fff;box-shadow:0 0 4px #0008}
#hudNave p{position:absolute;left:50%;bottom:20px;width:260px;margin:0 0 0 -130px;text-align:center}#hudNave i{display:block;width:150px;height:4px;margin:8px auto 0;border-radius:2px;background:#ffffff3d;overflow:hidden}#hudNave p b{display:block;height:100%;background:#ffd25e;transform-origin:0 50%}
#hudNave small{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);white-space:nowrap;font-size:13px;background:#0f1520a8;border-radius:8px;padding:7px 11px}#hudNave small:empty{display:none}#hudNave small b{color:#ffd25e}
#hudNave .ma{position:absolute;left:0;top:0;white-space:nowrap;font-size:13px;padding-top:14px}#hudNave .ma::before{content:"";position:absolute;left:50%;top:0;width:8px;height:8px;margin-left:-5px;border:1.5px solid #fff;transform:rotate(45deg)}#hudNave .ma.es{color:#ffd25e;font-size:15px}#hudNave .ma.es::before{border-color:#ffd25e;background:#ffd25e}
body.volandoN #co{opacity:0}`);
const metrosN = m => (m < 1000 ? Math.max(0, Math.round(m)) + ' m' : m >= 1e5 ? Math.round(m / 1000).toLocaleString('es-AR') + ' km' : (m / 1000).toFixed(1).replace('.', ',') + ' km'),
  ponT = (e, t) => e.textContent !== t && (e.textContent = t),
  enVista = (v, d) => { const z = dot(d, v.F); return z > 0 && Math.abs(dot(d, v.R)) < z * v.ty * v.asp && Math.abs(dot(d, v.U)) < z * v.ty; };
let zonaN = null,
  hudT = 0;
MOTOR.cuando(
  'cuadro',
  dt => {
    const N = pilotando() && [...NAVES.values()].find(mia),
      va = !!N && !!N.vuela && !DUERMEN.has(casa);
    document.body.classList.toggle('volandoN', va);
    if (!va) return void ((zonaN = null), N || (fijoN = null));
    const v = MOTOR.ojo,
      W = innerWidth,
      H = innerHeight,
      m = N.mira || { x: 0, y: 0 },
      vuela = !N.baja && !(N.despega > 0),
      toca = (hudT -= dt) <= 0;
    if (toca) hudT = 0.12;
    HUD_M.hidden = HUD_P.hidden = !vuela;
    if (vuela && v) {
      // el círculo va donde apunta la nave: en tercera persona, un poco más arriba del centro
      const sube = (-Math.tan(0.12) * H * Math.min(1, CAM.c) * N.alas) / 2 / v.ty;
      HUD_M.style.transform = `translate(0,${sube.toFixed(1)}px)`;
      HUD_P.style.transform = `translate(${(m.x * 56).toFixed(1)}px,${(sube + m.y * 56).toFixed(1)}px)`;
    }
    HUD_R.style.transform = `scaleX(${N.mando.toFixed(3)})`;
    const alto = enL(N.x) || N.y < 600 ? alturaDeN(N) : N.y,
      vel = Math.hypot(N.vx, N.vy, N.vz);
    if (toca) ponT(HUD_V, `${vel < 10000 ? Math.round(vel) + ' m/s' : (vel / 1000).toFixed(1).replace('.', ',') + ' km/s'}   ·   altura ${metrosN(alto)}`);
    const hace = N.baja ? '<b>W</b> cancelar' : vuela && alto < estacionaDe(N) ? '<b>E</b> estacionar' : '';
    if (HUD_A.dataset.t !== hace) HUD_A.innerHTML = MOBILE ? '' : (HUD_A.dataset.t = hace);
    // al cruzar el borde de la atmósfera
    if (MUNDO_P) {
      const z = N.y < aireDe(N) ? astroDe(N) : '';
      if (zonaN !== null && z !== zonaN) aviso(z ? (z === 'planeta' && window.UNIVERSO?.aca() ? 'Entrando al m' + UNIVERSO.aca().slice(1) : 'Entrando a ' + NOMBRE_E[z]) : NOMBRE_E[zonaN] && zonaN !== 'planeta' ? 'Saliste de ' + NOMBRE_E[zonaN] : 'Saliste de la atmósfera', 2200);
      zonaN = z;
    }
    // las marcas: solo mientras se mantiene el Espacio; en el celular, siempre
    const ver = MUNDO_P && v && (MOBILE || !!K.Space),
      mira = ver || MOBILE ? astroMirado(N) : null,
      bordes = [];
    // las estrellas de los demás: las diez más cercanas, y la fijada
    const est = ver && window.UNIVERSO ? UNIVERSO.lista() : [];
    if (fijoN && esEstrella(fijoN)) est.includes(fijoN) || est.push(fijoN);
    for (const n of est) MARCAS_N[n] ||= HUD_N.appendChild(MOTOR.html('<div class="ma" hidden></div>'));
    for (const n in MARCAS_N) {
      if (esEstrella(n) && !est.includes(n)) {
        MARCAS_N[n].remove();
        delete MARCAS_N[n];
        continue;
      }
      const e = MARCAS_N[n],
        si = ver && (esEstrella(n) ? n === fijoN || n === mira || (!MOBILE && enVista(v, haciaN(n).d) && !tapadoN(n)) : (n === fijoN || n === mira || (astroDe(N) !== n && !((n === 'luna' || n === 'domus') && N.y > 6e5)) || alto > CUERPOS[n].r * 1.5) && !(enSuAire(N, 'planeta') && n !== fijoN && tapadoN(n)));
      if (e.hidden === si) e.hidden = !si;
      if (!si) continue;
      const { d, l } = haciaN(n);
      let z = dot(d, v.F),
        x = dot(d, v.R) / v.ty / v.asp / Math.max(1e-3, Math.abs(z)),
        y = dot(d, v.U) / v.ty / Math.max(1e-3, Math.abs(z));
      // si queda fuera de la pantalla se pega al borde, del lado hacia el que hay que girar, y no se enciman
      const k = Math.max(Math.abs(x) / 0.84, Math.abs(y) / 0.86);
      if (k > 1 || z <= 0) {
        x /= k || 1;
        y /= k || 1;
        if (y < -0.4) ((y = -0.4), Math.abs(x) < 0.84 && (x = x < 0 ? -0.84 : 0.84));
        const corre = y > 0 ? -0.14 : 0.14;
        for (let i = 0; i < 8 && bordes.some(b => Math.abs(b[0] - x) < 0.24 && Math.abs(b[1] - y) < 0.13); i++) y += corre;
        bordes.push([x, y]);
      }
      e.classList.toggle('es', n === fijoN);
      if (toca || !e.textContent) ponT(e, `${nombreN(n)} ${metrosN(l)}${n === fijoN ? ' · fijado' : n === mira && !MOBILE ? ' · F fijar' : ''}`);
      e.style.transform = `translate(${(((x + 1) / 2) * W).toFixed(1)}px,${(((1 - y) / 2) * H).toFixed(1)}px) translate(-50%,-4px)`;
    }
    if (MOBILE) document.body.classList.toggle('fijableN', !!(mira || fijoN));
  },
  61,
);
// rayitas blancas alrededor, más largas cuanto más rápido va: en el vacío son lo único que muestra que uno se mueve
const ESTELA = {
  L: 160,
  p: prog(
    `#version 300 es
precision highp float;/*SIN_CURVA*/layout(location=0) in vec4 aP;uniform mat4 uVP;uniform vec3 uOj,uCa,uEs;out float vA;
void main(){vec3 p=mod(aP.xyz-uCa,160.)-80.;float l=length(p);vA=smoothstep(80.,20.,l)*smoothstep(3.,10.,l);gl_Position=uVP*vec4(uOj+p+uEs*aP.w,1.);}`,
    '#version 300 es\nprecision mediump float;in float vA;uniform float uVer;out vec4 o;void main(){o=vec4(vec3(vA*uVer),0.);}',
    'estela',
  ),
  v: vao(Array.from({ length: 220 }, () => { const p = [0, 1, 2].map(() => Math.random() * 160); return [...p, 0, ...p, 1]; }).flat(), 4),
};
MOTOR.pase('estela', 303.2, v => {
  const N = !v.vi && arribaN() && [...NAVES.values()].find(conmigo),
    l = N && N.vuela ? Math.hypot(N.vx, N.vy, N.vz) : 0;
  if (l < 5) return;
  const { p, u } = ESTELA.p,
    k = clamp(l * 0.025, 0.05, 30) / l,
    c = [v.eye[0] + WR.x, v.eye[1] + ESPACIO.extra, v.eye[2] + WR.z].map(e => ((e % 160) + 160) % 160);
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  gl.uniform3fv(u.uOj, v.eye);
  gl.uniform3fv(u.uCa, c);
  gl.uniform3f(u.uEs, -N.vx * k, -N.vy * k, -N.vz * k);
  gl.uniform1f(u.uVer, clamp(l / 200, 0, 0.55));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.depthMask(false);
  gl.bindVertexArray(ESTELA.v);
  gl.drawArrays(gl.LINES, 0, 440);
  gl.bindVertexArray(null);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
});
let diceN = 0;
MOTOR.cuando('cuadro', dt => {
  if (!NAVES.size) return void sonarNave(null, 0, dt);
  let cual = null, fuerte = 0;
  for (const N of NAVES.values()) {
    const l = dibujarNave(N, dt), f = l !== undefined && N.piloto ? clamp(1 - l / 130, 0, 1) ** 2 : 0;
    if (f > fuerte) [fuerte, cual] = [f, N];
  }
  sonarNave(cual, MOTOR.menuAbierto?.() ? 0 : fuerte, dt);
  if (!NET.on || (diceN -= dt) > 0) return;
  diceN = 0.1;
  for (const N of NAVES.values()) if (mia(N)) contarN(N);
});

// ---------- con otros ----------
function contarN(N) {
  if (N.callada) return; // llegando: todavía no hay en qué planeta contarlo
  const v = N.vuela ? [N.vx, N.vy, N.vz] : [Math.sin(N.va) * N.v, 0, Math.cos(N.va) * N.v];
  enviar(['progresion-nave', N.clave, N.vuela, N.baja ? 1 : 0, ...[N.x, N.y, N.z].map(num), +wrap(N.giro).toFixed(3), +N.cab.toFixed(3), +N.vuelco.toFixed(3), ...v.map(num), num(N.v), num(N.dobla), num(N.empuje), num(N.patina), +HOUR.toFixed(6)]);
}
MOTOR.mensaje('progresion-nave', (m, de) => {
  const N = NAVES.get(m[1]);
  if (!N || mia(N) || m.length < 18 || !sonNum(m.slice(2, 18))) return;
  N.auto = false;
  N.piloto = porId(de) || N.piloto;
  N.vuela = m[2] ? 1 : 0;
  N.baja = !!m[3];
  const vel = q => clamp(q, -2e7, 2e7);
  N.R = { x: m[4], y: clamp(m[5], -50, 1e8), z: m[6], giro: m[7], cab: clamp(m[8], -1.6, 1.6), rollo: clamp(m[9], -4, 4), vx: vel(m[10]), vy: vel(m[11]), vz: vel(m[12]), v: vel(m[13]), dobla: clamp(m[14], -1, 1), empuje: clamp(m[15], 0, 1), patina: clamp(m[16], 0, 3), hora: m[17], t: performance.now() };
  [N.vx, N.vy, N.vz] = [N.R.vx, N.R.vy, N.R.vz];
});
MOTOR.mensaje('progresion-nave-sube', (m, de) => {
  const N = NAVES.get(m[1]), j = porId(de);
  if (!N) return;
  if (m[2]) {
    // los dos a la vez: se la queda el de número más bajo
    if (mia(N) && j && j.id > NET.yo) return;
    if (mia(N)) bajarse(1);
    N.piloto = j || null;
    return;
  }
  if (j) j.rasante = null;
  if (N.piloto === j) N.piloto = null;
  N.R = null;
  if (!sonNum(m.slice(3, 7)) || m.length < 7) return;
  Object.assign(N, { x: m[3], y: m[4], z: m[5], giro: m[6], vuela: 0, baja: false, v: 0, vx: 0, vy: 0, vz: 0 });
  guardarNave(N);
});
// el que la lleva va en el asiento, y no donde lo pone la demora de la red
MOTOR.cuando('paso', () => {
  for (const N of NAVES.values()) for (const [j, a] of [[N.piloto, ASIENTO], ...VAN.map(p => [N[p], SILLAS[p]])]) {
    if (!j || j === casa) continue;
    const [x, y, z] = enAsiento(N, a);
    j.P.x = x - j.WR.x;
    j.P.z = z - j.WR.z;
    j.P.y = y;
    j.P.g = 0;
    j.AC.by = wrap((a[3] ? 0 : Math.PI) - (N.angV ? N.angV.giro : N.giro));
  }
}, 60.1);
MOTOR.cuando('saleJugador', j => {
  ARRIBA_N.delete(j);
  for (const N of NAVES.values()) for (const p of VAN) if (N[p] === j) N[p] = null;
  for (const N of NAVES.values()) if (N.piloto === j) {
    // si se fue en pleno vuelo, no queda colgada: baja donde esté
    N.piloto = N.R = null;
    N.vuela = 0;
    N.y = Math.min(N.y, sueloN(N.x, N.z, 1e4 > N.y ? N.y : 0) + 0.05);
    guardarNave(N);
  }
});
MOTOR.mensaje('progresion-nave-lado', (m, de) => {
  const N = NAVES.get(m[1]), j = porId(de);
  if (!N || !j) return;
  const era = sillaDe(N, j), silla = VAN[m[2] - 1];
  if (era) N[era] = null;
  if (!silla) return;
  // los dos a la vez: se lo queda el de número más bajo
  if (N[silla] === casa && j.id > NET.yo) return;
  if (N[silla] === casa) bajarse(1);
  N[silla] = j;
});
MOTOR.cuando('bienvenida', mandarle => {
  const de = (j, m) => mandarle(j === casa ? m : ['@', j.id, m]);
  for (const N of NAVES.values()) {
    if (N.piloto) de(N.piloto, ['progresion-nave-sube', N.clave, 1]);
    VAN.forEach((p, i) => N[p] && de(N[p], ['progresion-nave-lado', N.clave, i + 1]));
  }
});
window.NAVE = { todas: () => [...NAVES.values()], girar: girarN, sentar: sentarN, contar: contarN, dato: datoN, mia: () => [...NAVES.values()].find(mia), pasajeros: N => VAN.some(p => N[p]),
  fijo: () => fijoN,
  fijar: n => (fijoN = n),
  // para las pruebas: cuánto se le pide a cada bucle
  suena: () => Object.fromEntries(Object.entries(SON_N).filter(([, B]) => B?.poner).map(([k, B]) => [k, +B.v.toFixed(2)])),
  frente: frenteN,
  conmigo: () => [...NAVES.values()].find(conmigo),
  silla: N => sillaDe(N, casa),
  sillas: N => VAN.map((p, i) => [N[p], i + 1]).filter(q => q[0]),
  // me quedé sin la nave que me llevaba
  soltar(N) {
    N.viaja = N.auto = false;
    bajarse(1);
    quitarNave(N);
    NAVES.delete(N.clave);
  },
  // al cambiar de mundo la nave es la misma, pero cada mundo la anota con su nombre
  renombrar(N, k) {
    NAVES.delete(N.clave);
    N.clave = k;
    NAVES.set(k, N);
    N.viaja = true;
  }, pasajero: () => casa.paso === acompaña && !DUERMEN.has(casa), de: naveDe, acompañar, subirse, bajarse, cambiarModo, pilotando, mandos: M_,
  dormir: acostarseN,
  despierta() {
    const N = [...NAVES.values()].find(mia);
    if (N && N.vuela) Object.assign(N, { vx: 0, vy: 0, vz: 0, gas: 0, mando: 0, flota: true });
  },
  // la nave en la que se durmió, para despertar arriba de ella al volver a abrir la partida
  guardada() {
    const N = [...NAVES.values()].find(conmigo);
    return N ? { k: N.clave, x: num(N.x), y: +N.y.toFixed(2), z: num(N.z), giro: N.giro, cab: N.cab, rollo: N.vuela ? N.rollo : N.vuelco, vuela: enOrbita(N) ? 1 : 0, hora: N.hora ?? HOUR } : null;
  },
  volver(g) {
    // el cuerpo recién se arma con el primer paso a pie
    if (!casa.AC.L) return void requestAnimationFrame(() => this.volver(g));
    if (casa.paso) return;
    verNaves();
    const N = g && NAVES.get(g.k);
    if (!N || !sonNum([g.x, g.y, g.z, g.giro, g.cab, g.rollo, g.hora])) return;
    if (g.vuela && MUNDO_P) Object.assign(N, { x: g.x, y: g.y, z: g.z, giro: g.giro, cab: g.cab, rollo: g.rollo, vuelco: g.rollo, hora: g.hora, vuela: 1, alas: 1, despega: 0, ladeo: 0, gas: 0, mando: 0, flota: true, baja: false, px: 0, py: 0, pica: 0, gira: 0, rueda: 0, pulso: 0, miraX: 0, miraY: 0, p0: 0 });
    subirse(N);
    P.pitch = 0;
  },
};
// al abrir una partida: las de antes ya volaban, y la que no tenía camioneta recibe una
window.NAVE.sobra = sobraMotor;
window.NAVE.motor = mallaMotorAv;
window.NAVE.alDia = (vieja, cama) => {
  if (vieja) for (const m of lasNaves()) CUENTA.av[m.clave] = 1;
  const nueva = darCamioneta(cama);
  if (nueva) aviso('Ahora tenés una camioneta: está cerca de donde dormís', 7000);
  if (vieja || nueva) contarCuenta();
};
// en el modo libre se trae desde la Tienda: una cerca de quien la pide. Devuelve si hubo lugar
window.NAVE.traer = yo => {
  const q = dondeDejar(yo, C.muebles().filter(m => m.mueble === NA).map(m => [m.x, m.y, m.z]));
  if (q) C.cambiar([[claveNueva(), datoN({ x: q[0], y: q[1], z: q[2], giro: q[3] })]]);
  return !!q;
};
// ==================== volar uno mismo hasta la luna ====================
// (28/12/2026, pedido de Demián: en el modo libre había un techo a los 14.000 m.) Con Ícaro se va por el mismo espacio que la camioneta:
// la posición y la mirada se cuentan como las de una nave, se mueven, y se devuelven. Solo donde se puede volar, y si hay planeta.
// a cuánto está de lo que tenga más cerca: de eso sale la velocidad. null: este mundo termina en el techo de siempre
MUNDO.lejos = () => (MUNDO_P ? lejosDeTodo({ x: casa.P.x + casa.WR.x, y: altoAca(), z: casa.P.z + casa.WR.z }, VUELO.orbita) : null);
let horaV = null,
  rolV = 0; // al cambiar de bola cambia lo que es derecho: la vista llega girada, y se acomoda de a poco
MUNDO.volarLejos = dt => {
  const y = MUNDO_P ? altoAca() : 0,
    x = casa.P.x + casa.WR.x;
  if (!MUNDO_P || (enL(x) ? y < 200 : y < ORBITA_T[0] && !ESPACIO.extra)) return ((horaV = null), (rolV *= Math.exp(-dt * 1.2)), false);
  const W = casa.WR,
    N = { x, y, z: P.z + W.z, vx: P.vx, vy: P.vy, vz: P.vz, giro: Math.PI - P.yaw, cab: -P.pitch, rollo: rolV, hora: horaV ?? HOUR },
    luna = enL(x);
  if (luna) {
    const e = LUNA_M.R / (LUNA_M.R + Math.max(0, y - 150));
    Object.assign(N, { x: x + P.vx * dt * e, y: y + P.vy * dt, z: N.z + P.vz * dt * e });
  }
  else moverEnEspacio(N, dt, girarN);
  pasarLuna(N, girarN);
  horaV = N.hora;
  ESPACIO.extra = Math.max(0, N.y - TOPE_Y);
  // el mundo se repite cada 4096 m: el origen se corre de a múltiplos
  if (enL(N.x) !== luna || Math.abs(N.x - W.x) > 8192 || Math.abs(N.z - W.z) > 8192) {
    W.x = Math.round(N.x / 4096) * 4096;
    W.z = Math.round(N.z / 4096) * 4096;
  }
  P.x = N.x - W.x;
  P.z = N.z - W.z;
  P.y = Math.max(0.01, N.y - ESPACIO.extra - (P.g || 0));
  [P.vx, P.vy, P.vz] = [N.vx, N.vy, N.vz];
  const g = wrap(Math.PI - N.giro - P.yaw);
  P.yaw += g;
  AC.by = wrap(AC.by + g);
  P.pitch = clamp(-N.cab, -1.45, 1.45);
  rolV = wrap(N.rollo) * Math.exp(-dt * 1.2);
  return true;
};
MOTOR.vista(c => {
  if (c.j === casa && window.ICARO?.volando && Math.abs(rolV) > 1e-3) c.alabeo += rolV;
});
}
