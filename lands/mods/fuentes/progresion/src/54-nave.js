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
  alcance: 4.2,
  sitio: m => { const N = NAVES.get(m.clave); return N && { x: N.x, y: N.y, z: N.z, giro: N.giro }; },
  cierra: m => { const N = NAVES.get(m.clave); return !N || !!N.vuela || Math.abs(N.v) > 1 || !!casa.paso; },
  hueco: { l: [0.9, 1.04, 1.18].map(y => [-0.62, 0.62, y, 0.14, -1.86, -1.2, 4]), sale: 0 },
});
const abrirBaul = N => { const m = C.muebles().find(m => m.clave === N.clave); if (m) window.PESCA.abrir({ ...m, nombre: 'Baúl de la camioneta' }); };
// contra qué choca: paredes, árboles y piedras. Devuelve cuánto lo corre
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
window.NAVES_LLEGAN = () => {
  const n = CUENTA.pide.filter(id => id === NA).length,
    b = elBaul(C.muebles()) || camaBase(),
    van = [];
  CUENTA.pide = CUENTA.pide.filter(id => id !== NA);
  for (let i = 0; i < n && b; i++) {
    const q = dondeDejar(b, van);
    if (!q) break;
    van.push(q);
    C.cambiar([[claveNueva(), datoN({ x: q[0], y: q[1], z: q[2], giro: q[3] })]]);
  }
  return Array(n - van.length).fill(NA);
};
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
    if (!hay.has(k)) {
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
    if (Math.abs(v) > 2) suena('chapa', clamp(Math.abs(v) / 14, 0.3, 1));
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
    N.vy -= (enL(N.x) ? 3.4 : 17) * dt;
    N.y += N.vy * dt;
    if (N.y <= y) {
      if (N.vy < -4) {
        suena('chapa', clamp(-N.vy / 14, 0.3, 1));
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
// Los controles que él pidió, de vuelo libre: el mouse mueve la palanca (N.px, N.py), que se suelta sola, y con ella dobla y sube o baja
// la trompa; A y D doblan, y con el clic derecho apretado la ruedan. W y S mueven el acelerador (N.mando, de 0 a 1), que queda donde se lo deja: en cero flota quieta. Shift es la
// de auxilio; Espacio, el pulso, solo en el espacio. Todo gira desde la nave, así que puede dar vueltas enteras
function volarN(N, dt) {
  const { th, s, turbo, mx, my } = M_,
    arriba = N.y > VUELO.orbita,
    lejos = lejosDeTodo(N, VUELO.orbita),
    r0 = Math.hypot((N.px += mx * 2.2), (N.py += my * 2.2));
  if (r0 > 1) ((N.px /= r0), (N.py /= r0));
  N.despega = Math.max(0, N.despega - dt);
  // después de dormir en el espacio queda flotando, hasta que se la toca
  if (N.flota && (th || s || turbo || M_.pulso)) N.flota = false;
  const quieta = N.baja || N.despega > 0.5;
  if (quieta) N.px = N.py = 0;
  const { px, py } = N;
  // al soltar el clic derecho deja de doblar enseguida
  const suelta = N.vuelve ? 2 : 10;
  N.px *= Math.exp(-dt * suelta);
  N.py *= Math.exp(-dt * suelta);
  N.empuje += ((turbo && !quieta ? 1 : 0) - N.empuje) * suaveN(dt, turbo ? 1.4 : 2);
  N.pulso += ((M_.pulso && arriba && !quieta ? 1 : 0) - N.pulso) * suaveN(dt, M_.pulso ? 0.8 : 1.6);
  // el acelerador queda puesto donde se lo suelta. En cero, flota quieta
  if (!quieta && th) {
    N.mando = clamp(N.mando + th * dt * 0.55, 0, 1);
    N.tocoM = N.t;
  }
  const quiere = quieta || N.flota ? 0 : VUELO.rapido * N.mando;
  N.gas += (quiere - N.gas) * suaveN(dt, 2.2);
  const crucero = N.gas * (1 + lejos * 0.0012),
    tope = VUELO.fondo + (VUELO.alto - VUELO.fondo) * sube01(120, 700, N.y) + lejos * 0.14,
    v = (crucero + Math.max(0, tope - crucero) * Math.max(N.empuje, 0.5 * N.pulso)) * (1 + 3 * N.pulso);
  // frenada dobla cerrado; a fondo, más abierta. Hasta la versión 69 era casi la mitad, y él la sentía muy lenta
  const agil = clamp(1.2 - (N.gas - VUELO.minimo) / 230 - 0.22 * N.empuje - 0.45 * N.pulso, 0.4, 1.2), kg = suaveN(dt, N.vuelve ? 5 : 9);
  // A y D: doblan para los costados. Con el clic derecho apretado, la ruedan sobre su eje
  const rota = dirige ? s : 0, dobla = dirige || quieta ? 0 : s;
  N.gira += (-clamp(px + dobla, -1, 1) * 1.6 * agil - N.gira) * (dobla ? suaveN(dt, 4.5) : kg);
  N.pica += (-py * 1.25 * agil - N.pica) * kg;
  N.rueda += ((quieta ? 0 : rota) * 2.1 - N.rueda) * suaveN(dt, 4.5);
  if (quieta) {
    N.cab -= N.cab * suaveN(dt, 3);
    N.rollo -= N.rollo * suaveN(dt, 3);
  } else {
    const g = qmul(qmul(gY(N.giro), qmul(gX(N.cab), gZ(N.rollo))), qmul(gY(N.gira * dt), qmul(gX(N.pica * dt), gZ(N.rueda * dt)))), e = enTres(g);
    [N.giro, N.cab, N.rollo] = [e.giro, e.cabeceo, e.vuelco];
    // con aire abajo se endereza sola, si no la están rodando
    if (!arriba && Math.abs(rota) < 0.1) N.rollo -= clamp(N.rollo, -1, 1) * Math.cos(N.cab) ** 2 * suaveN(dt, 0.9);
  }
  const cf = Math.cos(N.cab), F = [Math.sin(N.giro) * cf, -Math.sin(N.cab), Math.cos(N.giro) * cf];
  // nunca se estrella: si viene contra el piso, levanta la trompa antes de llegar
  if (!quieta && N.y < 400) {
    const e = 1.2, aca = abajoN(N.x, N.z, N.y), al = Math.min(N.y - aca, N.y + F[1] * v * e - Math.max(aca, abajoN(N.x + F[0] * v * e, N.z + F[2] * v * e, N.y)));
    // se puede ir al ras: levanta recién cuando se la va a dar
    if (al < 1.6 && F[1] < 0.5) N.cab = Math.max(-1.45, N.cab - clamp((1.6 - al) * 0.35, 0, 1.9) * dt);
  }
  // va para donde apunta la trompa; suelta, se le nota apenas el peso
  const k = suaveN(dt, 2.6);
  let tx = F[0] * v, ty = F[1] * v + (N.despega > 0 ? 11 : 0), tz = F[2] * v;
  if (N.baja) {
    // aterriza sola: va hasta el lugar elegido y baja
    const dx = N.sitio[0] - N.x, dz = N.sitio[1] - N.z, l = Math.hypot(dx, dz), h = alturaDeN(N), a = Math.min(14, l * 1.6) / (l || 1);
    tx = dx * a;
    tz = dz * a;
    ty = l > 1.2 && h < 6 ? 0 : -clamp(h * 0.9, 1.6, 22);
  }
  N.vx += (tx - N.vx) * k;
  N.vy += (ty - N.vy) * k;
  N.vz += (tz - N.vz) * k;
  if (!MUNDO_P) N.vy = Math.min(N.vy, Math.max(0, (VUELO.techo - N.y) * 0.8));
  const libre = MUNDO_P && N.y > 2600 && !enL(N.x);
  if (libre) moverEnEspacio(N, dt, girarN);
  else N.hora = HOUR;
  pasarLuna(N, girarN);
  // bien arriba de la luna, lo mismo que se anda es menos suelo
  const es = enL(N.x) ? LUNA_M.R / (LUNA_M.R + Math.max(0, N.y - 150)) : 1, x = N.x + N.vx * dt * es, z = N.z + N.vz * dt * es;
  // cerca del piso, lo mismo que en tierra: no se atraviesa nada
  if (N.y < 60 && chocaN(x, z, N.giro, N.y, N.clave) > 0.01 && chocaN(x, z, N.giro, N.y, N.clave) >= chocaN(N.x, N.z, N.giro, N.y, N.clave)) {
    const h = Math.hypot(N.vx, N.vz);
    if (h > 2) suena('chapa', clamp(h / 20, 0.3, 1));
    // contra un árbol o una pared: frena y la pasa por arriba
    N.vx *= 0.1;
    N.vz *= 0.1;
    N.vy = Math.max(N.vy, 9);
  } else if (!libre) [N.x, N.z] = [x, z];
  if (!libre) N.y += N.vy * dt;
  // el colchón de aire: abajo de eso, empuja para arriba. Mirando adelante también, así no se come una loma
  const g = N.y < 400 ? Math.max(...[0, 0.18, 0.4].map(q => abajoN(N.x + N.vx * q, N.z + N.vz * q, N.y))) : -99;
  if (!N.baja && N.y < g + FLOTA) {
    N.y += (g + FLOTA - N.y) * suaveN(dt, 9);
    N.vy = Math.max(N.vy, 0);
  }
  if (N.y < g) ((N.y = g), (N.vy = Math.max(0, N.vy)));
  // se acuesta para el lado que dobla, y vuelve sola
  const h = Math.hypot(N.vx, N.vz), ad = Math.sin(N.giro) * N.vx + Math.cos(N.giro) * N.vz;
  N.va = N.giro;
  N.v = ad;
  N.ladeo += (clamp(-N.gira * (0.2 + 0.3 * Math.min(1, h / 45)), -0.48, 0.48) - N.ladeo) * suaveN(dt, 3.5);
  N.vuelco = N.rollo + N.ladeo;
  N.dobla += (clamp(N.gira * 0.3, -0.5, 0.5) - N.dobla) * suaveN(dt, 5);
  N.patina = 0;
  N.clava = false;
  N.pt = N.rl = 0;
  if (N.baja && N.y <= abajoN(N.x, N.z, N.y) + 0.12) {
    // tocó: vuelve a ser camioneta
    N.vuela = 0;
    N.baja = false;
    N.vuelco = N.rollo + N.ladeo;
    N.v = clamp(ad, -5, 12);
    N.vy = 0;
    suena('chapa', 0.35);
    contarN(N);
  }
}
// el lugar cambió de orientación (el planeta es redondo): la nave sigue mirando para el mismo lado del espacio
function girarN(N, q) {
  const e = enTres(qmul(q, qmul(gY(N.giro), qmul(gX(N.cab), gZ(N.rollo)))));
  [N.giro, N.cab, N.rollo] = [e.giro, e.cabeceo, e.vuelco];
}
// dónde van los pies: la cadera queda en el asiento aunque la nave esté muy inclinada
const enAsiento = (N, a = ASIENTO) => { const q = alN(N, a[0], a[2] ?? 0.68, a[1]); return [q[0], q[1] - 0.23, q[2]]; };
const alturaDeN = N => N.y - abajoN(N.x, N.z, N.y);
// el lugar libre, seco y parejo más cercano a donde va
function dondeAterrizar(N) {
  const X = N.x + N.vx * 0.6, Z = N.z + N.vz * 0.6;
  for (let r = 0; r <= 120; r += r < 40 ? 2.5 : 8)
    for (let i = 0, n = r ? 16 + (r >> 2) : 1; i < n; i++) {
      const x = X + Math.cos((i / n) * 6.283) * r, z = Z + Math.sin((i / n) * 6.283) * r, y = sueloN(x, z, N.y);
      if (AGUA.costa(x, z) > 0 && AGUA.nivel - y > 0.3) continue;
      if ([[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, c]) => Math.abs(sueloN(x + a, z + c, N.y) - y) > 1)) continue;
      if (chocaN(x, z, N.giro, y, N.clave) < 0.01) return [x, z];
    }
  return null;
}
// el clic derecho, mientras está apretado
let dirige = false,
  dijeN = false;
addEventListener('pointerdown', e => e.button === 2 && pilotando() && (dirige = true), true);
addEventListener('mousedown', e => e.button === 2 && pilotando() && (dirige = true), true);
for (const q of ['pointerup', 'mouseup']) addEventListener(q, e => e.button === 2 && (dirige = false), true);
addEventListener('blur', () => (dirige = false));
document.addEventListener('pointerlockchange', () => document.pointerLockElement || (dirige = false));
addEventListener('contextmenu', e => arribaN() && e.preventDefault(), true);
const conControl = () => [...(navigator.getGamepads?.() || [])].some(g => g && g.connected && Math.hypot(g.axes[2] || 0, g.axes[3] || 0) > 0.16);
// la R: de camioneta a nave levanta sola; de nave a camioneta aterriza sola, desde hasta 120 metros
function cambiarModo() {
  const N = [...NAVES.values()].find(mia);
  if (!N) return;
  if (!N.vuela) {
    N.vuela = 1;
    N.baja = false;
    N.vx = Math.sin(N.va) * N.v;
    N.vz = Math.cos(N.va) * N.v;
    N.vy = 4;
    // sigue con la velocidad que traía
    Object.assign(N, { px: 0, py: 0, pica: 0, gira: 0, rueda: 0, pulso: 0, rollo: N.vuelco, ladeo: 0, gas: Math.max(0, N.v), mando: clamp(N.v / VUELO.rapido, 0, 1), tocoM: N.t, despega: 1.6, miraX: wrap(P.yaw - Math.PI + N.giro), miraY: 0, vuelve: false, p0: P.pitch });
    if (!MOBILE && !dijeN) {
      dijeN = true;
      aviso('Clic derecho apretado: dirigir la nave', 5000);
    }
    P.pitch = 0;
    suena('interruptor', 0.8);
  } else if (N.baja) N.baja = false;
  else if (alturaDeN(N) < 120 && (N.sitio = dondeAterrizar(N))) {
    N.baja = true;
    suena('interruptor', 0.6);
  } else return void suena('sordo', 0.5);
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
  suena('puerta', 0.8);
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
  suena('puerta', 0.8);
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
  suena('puerta', 0.8);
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
  } else if (puestaN) mirarN(N, wrap(P.yaw - puestaN[2]), P.pitch - puestaN[3]);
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
  Object.assign(M_, { mx, my, th: f, st: -s, s, turbo: fondo, hb: !N.vuela && !!K.Space, pulso: N.vuela && !!K.Space && !d });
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
    // el mouse gira la vista alrededor de la nave, que sigue derecho. Con el clic derecho apretado la dirige, y la vista vuelve atrás.
    // En el celular y con el control no hay clic derecho: la dirigen siempre
    if (MOBILE || dirige || conControl()) N.vuelve = true;
    else {
      if (Math.abs(mx) + Math.abs(my) > 0.002 || Math.abs(N.miraX) + Math.abs(N.miraY) < 0.01) N.vuelve = false;
      mirarN(N, M_.mx, M_.my);
      M_.mx = M_.my = 0;
    }
    if (N.vuelve) {
      N.miraX *= Math.exp(-dt * 7);
      N.miraY *= Math.exp(-dt * 7);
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
// ---------- dormir en la nave ----------
// Parada en tierra, o en el espacio: el asiento se acuesta, y es lo mismo que una cama. Se guarda, y se despierta ahí. Las compras siguen llegando a la última base
const enOrbita = N => !!N.vuela && N.y > 2600;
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
    } else if (!N.piloto) {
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
  suena('chapa', f);
  if (NET.on) enviar(['progresion-nave-golpe', N.clave, +f.toFixed(2)]);
}
MOTOR.mensaje('progresion-nave-golpe', m => {
  const N = NAVES.get(m[1]);
  if (N && Number.isFinite(m[2]) && Math.hypot(N.x - P.x - WR.x, N.z - P.z - WR.z) < 40) suena('chapa', clamp(m[2], 0, 1));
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
MOTOR.tecla('KeyE', e => (arribaN() ? ((e && e.repeat) || bajarse(), 'alto') : undefined), 0);
MOTOR.tecla('KeyR', e => (pilotando() ? ((e && e.repeat) || DUERMEN.has(casa) || cambiarModo(), 'alto') : arribaN() ? 'alto' : undefined), 0);
MOTOR.tecla('KeyZ', e => (arribaN() ? ((e && e.repeat) || acostarseN(), 'alto') : undefined), 0);
for (const k of ['KeyC', 'KeyX', 'KeyQ', 'AltLeft']) MOTOR.tecla(k, () => (arribaN() ? 'alto' : undefined), 0);
MOTOR.ayuda(131, 'En la camioneta: R despega o aterriza, E baja y Z duerme (parada, o en el espacio). Volando, el mouse gira la vista y con el clic derecho apretado dirige la nave, W sube la velocidad y S la baja hasta quedar quieta, A y D doblan (con el clic derecho, la ruedan), Shift acelera a fondo, Espacio es el pulso (en el espacio) y E aterriza', 'En la camioneta: el botón de arriba despega o aterriza. Volando, el dedo la dirige y la palanca cambia la velocidad');
if (MOTOR.tiene('tactil')) {
  botonTactil('btNave', ['...........', '.....#.....', '....###....', '...#####...', '.....#.....', '.....#.....', '.....#.....', '...#####...', '....###....', '.....#.....', '...........'], 'Andar o volar', cambiarModo);
  botonTactil('btSueno', ['...........', '....###....', '...##......', '..##.......', '..##.......', '..##.......', '..###...#..', '...######..', '....####...', '...........', '...........'], 'Dormir en la nave', acostarseN);
  MOTOR.estilo('#bt #btSueno{display:none}body.duermeNave #bt #btSueno{display:block;right:14px;bottom:246px}');
  MOTOR.estilo('#bt #btNave{display:none}body.enNave #bt #btNave{display:block;right:14px;bottom:182px}');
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
let atrasN = 0;
MOTOR.vista(c => {
  if (c.j !== casa) return;
  const N = arribaN() && [...NAVES.values()].find(conmigo);
  atrasN += ((N && !CAM.fp ? 1 : 0) - atrasN) * 0.07;
  if (atrasN > 0.01) {
    c.lejos += 4.6 * atrasN;
    c.mover = (c.mover || [0, 0, 0]).map((v, i) => (i === 1 ? v + 0.55 * atrasN : v));
  }
  if (!N) return;
  const rap = clamp((Math.hypot(N.vx, N.vy, N.vz) - 20) / 120, 0, 1) * N.vuela;
  c.fov += 12 * N.empuje + 6 * rap + 14 * N.pulso;
  const lado = CAM.fr ? -1 : 1;
  if (N.vuela || !mia(N)) {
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
    const l = 4.6 + CAM.c + 2 * N.empuje + 2 * N.pulso, m = alN(N, 0, 0.95, 0);
    llevar(m.map((v, i) => v - Fc[i] * l + Uc[i] * 1.25), vu);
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
    MOTOR.chispas({ x: X, y: abajoN(X, Z, N.y) + 0.05, z: Z, cuantas: 3, color: agua ? [225, 240, 245] : enL(X) ? [176, 174, 168] : [196, 174, 132], color2: agua ? [190, 215, 225] : enL(X) ? [128, 127, 125] : [150, 130, 96], vel: 2.2, dir: [Math.sin(a), 0.4, Math.cos(a)], abre: 0.4, vida: 0.8, tam: 0.055, peso: agua ? 8 : 2, brilla: false });
    MOTOR.aplastar(X - WR.x, Z - WR.z, 1.1, 0.7);
  }
  if (!N.vuela && Math.abs(N.v) > 0.5) for (const lx of [0.76, -0.76]) { const [X, Z] = puntoN(N, lx, -0.98); MOTOR.aplastar(X - WR.x, Z - WR.z, 0.35, 1); }
  return lejos;
}

// ---------- el sonido ----------
// en tierra, el motor de proyect: dos ondas con filtro y cambios automáticos, y el chirrido de las cubiertas. Volando, aire y un zumbido grave
let ENG = null;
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
function sonarNave(N, cuanto, dt) {
  if (!ENG && !cuanto) return;
  try {
    if (!ENG) {
      const a = MOTOR.audio(), nodo_ = (t, f, o = {}) => { const n = a['create' + t](); Object.assign(n, o); f?.(n); return n; },
        ruido = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const E = (ENG = { a, rpm: 0 }), g = v => nodo_('Gain', n => (n.gain.value = v)), f = (t, h, q = 1) => nodo_('BiquadFilter', n => ((n.type = t), (n.frequency.value = h), (n.Q.value = q))),
        onda = t => nodo_('Oscillator', n => ((n.type = t), n.start())), rui = () => nodo_('BufferSource', n => ((n.buffer = ruido), (n.loop = true), n.start()));
      [E.g, E.f, E.o1, E.o2, E.sg, E.ag, E.af, E.zg, E.z] = [g(0), f('lowpass', 600), onda('sawtooth'), onda('square'), g(0), g(0), f('lowpass', 500), g(0), onda('triangle')];
      const m = g(0.5);
      E.o1.connect(E.f);
      E.o2.connect(m).connect(E.f);
      E.f.connect(E.g).connect(a.destination);
      rui().connect(f('bandpass', 1900, 3)).connect(E.sg).connect(a.destination);
      rui().connect(E.af).connect(E.ag).connect(a.destination);
      E.z.connect(E.zg).connect(a.destination);
    }
    const E = ENG, t = E.a.currentTime, v = Math.abs(N ? N.v : 0), G = [0, 8, 15, 22, 30, 40], th = N && mia(N) && M_.th > 0 ? 1 : 0,
      tierra = N ? 1 - N.alas : 0, aire = N ? N.alas : 0, sigue = (p, x, k = 0.08) => p.setTargetAtTime(x, t, k);
    let i = 1;
    while (i < G.length - 1 && v > G[i]) i++;
    const rpm = N ? clamp((v - G[i - 1] * 0.6) / (G[i] - G[i - 1] * 0.6), 0, 1) : 0;
    E.rpm += (rpm * 0.85 + th * 0.15 - E.rpm) * Math.min(1, dt * 6);
    const h = 32 + E.rpm * 85;
    sigue(E.o1.frequency, h, 0.05);
    sigue(E.o2.frequency, h * 0.5, 0.05);
    sigue(E.f.frequency, 300 + E.rpm * 900 + th * 300);
    sigue(E.g.gain, cuanto * tierra * (0.05 + 0.05 * th + E.rpm * 0.03));
    sigue(E.sg.gain, N && !N.vuela && v > 3.5 ? cuanto * Math.min(0.18, (clamp((N.patina - 0.15) * 2.5, 0, 1) + (N.clava ? 0.6 : 0)) * 0.14) : 0, 0.06);
    // en el espacio no hay aire: queda lo que se siente adentro
    const vacio = N ? (enL(N.x) ? 1 : sube01(2600, 9000, N.y)) : 0, emp = N ? N.empuje : 0;
    sigue(E.ag.gain, cuanto * aire * (0.05 + 0.16 * emp + 0.05 * clamp((N ? Math.hypot(N.vx, N.vy, N.vz) : 0) / 90, 0, 1)) * (1 - 0.65 * vacio));
    sigue(E.af.frequency, (380 + 1500 * emp) * (1 - 0.75 * vacio));
    sigue(E.zg.gain, cuanto * aire * (0.035 + 0.05 * emp));
    sigue(E.z.frequency, 58 + 46 * emp);
  } catch (_) {}
}
// ---------- el tablero de afuera: a qué velocidad va, y dónde quedó el acelerador ----------
// Lo mínimo: un número y una raya. Se enciende al tocar el acelerador y después queda apagado, casi transparente
const HUD_N = MOTOR.html('<div id="hudNave" aria-hidden="true"><span></span><i><b></b></i></div>'),
  [HUD_V, HUD_R] = [HUD_N.firstChild, HUD_N.lastChild.firstChild];
MOTOR.estilo(`#hudNave{position:fixed;left:50%;bottom:22px;width:112px;margin-left:-56px;z-index:1;pointer-events:none;display:none;color:#fff;text-align:center;font:600 14px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000a;transition:opacity .6s}
#hudNave i{display:block;height:2px;margin-top:7px;background:#ffffff3d;box-shadow:0 0 3px #0006}#hudNave b{display:block;height:100%;width:100%;background:#fff;transform-origin:0 50%}#hudNave.t b{background:#8fdcff}body.volandoN #hudNave{display:block}`);
let hudV = '';
MOTOR.cuando('cuadro', () => {
  const N = pilotando() && [...NAVES.values()].find(mia),
    va = !!N && !!N.vuela && !DUERMEN.has(casa);
  document.body.classList.toggle('volandoN', va);
  if (!va) return;
  const v = Math.hypot(N.vx, N.vy, N.vz),
    t = v < 300 ? Math.round(v * 3.6) + ' km/h' : (v / 1000).toFixed(1).replace('.', ',') + ' km/s';
  if (t !== hudV) HUD_V.textContent = hudV = t;
  HUD_R.style.transform = `scaleX(${N.mando.toFixed(3)})`;
  HUD_N.classList.toggle('t', N.empuje > 0.3 || N.pulso > 0.3);
  HUD_N.style.opacity = N.t - (N.tocoM ?? -9) < 2.5 || N.empuje > 0.3 ? 1 : 0.7;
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
  const v = N.vuela ? [N.vx, N.vy, N.vz] : [Math.sin(N.va) * N.v, 0, Math.cos(N.va) * N.v];
  enviar(['progresion-nave', N.clave, N.vuela, N.baja ? 1 : 0, ...[N.x, N.y, N.z].map(num), +wrap(N.giro).toFixed(3), +N.cab.toFixed(3), +N.vuelco.toFixed(3), ...v.map(num), num(N.v), num(N.dobla), num(N.empuje), num(N.patina), +HOUR.toFixed(6)]);
}
MOTOR.mensaje('progresion-nave', (m, de) => {
  const N = NAVES.get(m[1]);
  if (!N || mia(N) || m.length < 18 || !sonNum(m.slice(2, 18))) return;
  N.piloto = porId(de) || N.piloto;
  N.vuela = m[2] ? 1 : 0;
  N.baja = !!m[3];
  const vel = q => clamp(q, -2e5, 2e5);
  N.R = { x: m[4], y: clamp(m[5], -50, 1.6e6), z: m[6], giro: m[7], cab: clamp(m[8], -1.6, 1.6), rollo: clamp(m[9], -4, 4), vx: vel(m[10]), vy: vel(m[11]), vz: vel(m[12]), v: vel(m[13]), dobla: clamp(m[14], -1, 1), empuje: clamp(m[15], 0, 1), patina: clamp(m[16], 0, 3), hora: m[17], t: performance.now() };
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
window.NAVE = { todas: () => [...NAVES.values()], de: naveDe, acompañar, subirse, bajarse, cambiarModo, pilotando, mandos: M_,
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
  if (!MUNDO_P || (enL(x) ? y < 200 : y < 2600 && !ESPACIO.extra)) return ((horaV = null), (rolV *= Math.exp(-dt * 1.2)), false);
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
