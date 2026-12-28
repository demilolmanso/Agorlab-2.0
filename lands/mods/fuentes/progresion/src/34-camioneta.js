
// ==================== la camioneta ====================
// Baja del cielo al mediodía y a las ocho de la noche, junta lo fresco de los contenedores y se va para arriba: para en cada uno de la fila, y hay una por cada fila. Dónde está sale de la hora, así
// todos la ven igual sin contarse nada. Vuela con las ruedas acostadas, tirando para abajo
/*CAMIONETA*/
const PASADAS = [12, 20],
  QUEDA_S = 9, // segundos parada, si hay uno solo
  CARGA_S = 4, // a los cuántos segundos de frenar ya cargó
  TRAMO_S = 1.4; // lo que tarda en correrse hasta el siguiente
// cuánto le dedica a cada uno, y cuánto está abajo en total
const cadaUno = n => Math.min(6, 240 / n),
  abajoS = n => QUEDA_S + (n - 1) * cadaUno(n);
// Todos los que haya, estén donde estén, en filas: los que están uno al lado del otro van juntos, y a cada fila baja una camioneta.
// La primera es la del campamento
function filasDe(l) {
  const F = [],
    casa_ = baulDeCasa(l);
  let quedan = l.filter(esBaul).sort((p, q) => (q === casa_) - (p === casa_));
  while (quedan.length) {
    const b = quedan[0],
      largo = b === casa_ ? 400 : 60,
      f = quedan
        .map(m => [m, ...aLaFila(b, m)])
        .filter(([m, x, z]) => m === b || (Math.abs(z) < 2.5 && x < (b === casa_ ? 6 : 60) && x > -largo && Math.abs(m.y - b.y) < 2.5))
        .sort((p, q) => q[1] - p[1])
        .map(q => q[0]);
    F.push(f);
    quedan = quedan.filter(m => !f.includes(m));
  }
  return F;
}
// la fila más cercana a un lugar
const filaCerca = (l, p) => {
  const a = f => Math.min(...f.map(m => Math.hypot(m.x - p.x, m.z - p.z)));
  return filasDe(l).sort((f, g) => a(f) - a(g))[0] || [];
};
const aLaFila = (b, m) => {
  const s = Math.sin(b.giro),
    c = Math.cos(b.giro),
    x = m.x - b.x,
    z = m.z - b.z;
  return [x * c - z * s, x * s + z * c];
};
const camionetaDe = (n, id) =>
  malla(id, () => {
    const I = new Int16Array(Uint8Array.from(atob(CAMIONETA[n]), c => c.charCodeAt(0)).buffer),
      puntos = [],
      uv = [];
    for (let i = 0; i < I.length; i += 5) {
      puntos.push(I[i] / 8000, I[i + 1] / 8000, I[i + 2] / 8000);
      uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
    }
    return MOTOR.modelo({ puntos, uv, imagen: CAMIONETA.im });
  });
// el resplandor de abajo de cada rueda: un disco que brilla solo, más fuerte en el medio
const mallaChorro = () =>
  malla('chorro', () => {
    const puntos = [],
      uv = [],
      k = document.createElement('canvas'),
      g = k.getContext('2d');
    k.width = 4;
    k.height = 1;
    ['rgba(225,250,255,.5)', 'rgba(120,214,255,.5)', 'rgba(52,140,230,.5)', 'rgba(30,84,170,.5)'].forEach((c, i) => ((g.fillStyle = c), g.fillRect(i, 0, 1, 1)));
    const R = [0, 0.16, 0.28, 0.38, 0.43];
    for (let i = 0; i < 18; i++)
      for (let r = 0; r < 4; r++) {
        const p = (a, d) => [Math.cos((a / 18) * Math.PI * 2) * d, 0, Math.sin((a / 18) * Math.PI * 2) * d],
          Q = [p(i, R[r]), p(i + 1, R[r]), p(i + 1, R[r + 1]), p(i, R[r + 1])];
        for (const e of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) {
          puntos.push(...Q[e]);
          uv.push((r + 0.5) / 4, 0.5);
        }
      }
    return MOTOR.modelo({ puntos, uv, imagen: k });
  });
const RUEDAS = [
    [1.28, 1.96],
    [-1.28, 1.96],
    [1.28, -1.96],
    [-1.28, -1.96],
  ],
  VANES = new Map(); // el primero de cada fila -> su camioneta: { cosas, foco, motor, abrio }
const bez = (P, u) => [0, 1, 2].map(i => P[0][i] * (1 - u) ** 3 + 3 * P[1][i] * (1 - u) ** 2 * u + 3 * P[2][i] * (1 - u) * u * u + P[3][i] * u ** 3);
// s: segundos desde que llega (negativo: viene). null si no está
function dondeVa(s, fila) {
  const n = fila.length,
    queda = abajoS(n);
  if (s < -15 || s > queda + 16) return null;
  // en cuál está, y si ya se está corriendo hasta el que sigue
  const T_ = cadaUno(n),
    i = clamp(Math.floor(s / T_), 0, n - 1),
    k = i < n - 1 && s > 0 ? clamp((s - i * T_ - (T_ - TRAMO_S)) / TRAMO_S, 0, 1) : 0,
    e = k * k * (3 - 2 * k),
    b = fila[i],
    lugar = m => {
      const [x, , z] = alMundo(m, 0, 0, 3.9);
      return [x, Math.max(AGUA.piso(x, z), AGUA.nivel) + 0.95, z];
    },
    p0 = lugar(b),
    p1 = k ? lugar(fila[i + 1]) : p0,
    [x, y, z] = p0.map((q, e_) => q + (p1[e_] - q) * e),
    // de costado al baúl, a lo largo de la orilla
    a = b.giro - Math.PI / 2,
    F = [Math.sin(a), Math.cos(a)],
    A = [Math.sin(b.giro), Math.cos(b.giro)],
    en = (f, l, h) => [x + F[0] * f + A[0] * l, y + h, z + F[1] * f + A[1] * l];
  const viene = [en(-150, 60, 120), en(-80, 16, 46), en(-20, 1, 3), en(0, 0, 0)],
    va = [en(0, 0, 0), en(16, 0, 3), en(80, 18, 46), en(170, 70, 190)],
    [P, u] = s < 0 ? [viene, 1 - (-s / 15) ** 2.1] : s > queda ? [va, ((s - queda) / 16) ** 2.1] : [viene, 1],
    p = bez(P, u),
    q = bez(P, Math.min(1, u + 0.004)),
    r = bez(P, Math.max(0, u - 0.004)),
    d = [q[0] - r[0], q[1] - r[1], q[2] - r[2]],
    h = Math.hypot(d[0], d[2]) || 1;
  const abajo = s >= 0 && s <= queda;
  return { p, i, b, corre: k > 0 && k < 1, abajo, va: s - i * T_, giro: abajo ? a : Math.atan2(d[0], d[2]), cab: abajo ? Math.sin(k * Math.PI * 2) * 0.05 : -Math.atan2(d[1], h) * 0.45, cerca: Math.max(0, 1 - (p[1] - y) / 7) };
}
// a cada fila baja al mediodía y a las ocho de ahí
const horaFila = f => horaEn(f[0].x, f[0].z);
const segundosDe = (h, n) => PASADAS.map(q => (h - q) * 60).find(s => s >= -15 && s <= abajoS(n) + 16);
function moverCamionetas(dt) {
  const hoy = progresion() && (JUGANDO || visita()) && [-0.6, 0, 0.6].some(d => segundosDe(horaEn(...lugarDe(casa)) + (MUNDO_P ? d : 0), 400) !== undefined),
    [x, z] = lugarDe(casa),
    // las que están del otro lado del mar cargan igual, pero no hace falta dibujarlas
    filas = hoy ? filasDe(DE_ACA).filter(f => f.some(m => Math.hypot(m.x - x, m.z - z) < 700)) : [];
  let sopla = 0;
  for (const f of filas) {
    const k = f[0].clave;
    if (!VANES.has(k)) VANES.set(k, { cosas: null, foco: null, motor: null, abrio: -1 });
    sopla = Math.max(sopla, moverCamioneta(dt, f, VANES.get(k)) || 0);
  }
  for (const [k, V] of VANES)
    if (!filas.some(f => f[0].clave === k)) {
      moverCamioneta(dt, [], V);
      VANES.delete(k);
    }
  if (sopla || (AIRE && AIRE.v)) soplar(sopla);
}
function moverCamioneta(dt, fila, VAN) {
  const s = fila.length ? segundosDe(horaFila(fila), fila.length) : undefined,
    w = s !== undefined && dondeVa(s, fila);
  if (!w) {
    if (VAN.cosas) {
      for (const c of VAN.cosas) c.quitar();
      VAN.foco.quitar();
      VAN.motor?.parar();
      Object.assign(VAN, { cosas: null, foco: null, motor: null, abrio: -1 });
    }
    return;
  }
  if (!VAN.cosas) {
    VAN.cosas = [
      MOTOR.cosa({ malla: camionetaDe('caja', 'van'), sombra: true, proyecta: true }),
      ...RUEDAS.map(() => MOTOR.cosa({ malla: camionetaDe('rueda', 'vanR'), sombra: false })),
      ...RUEDAS.map(() => MOTOR.cosa({ malla: mallaChorro(), sombra: false })),
    ];
    VAN.foco = MOTOR.foco({ color: [0.45, 0.8, 1], alcance: 13, fuerza: 0 });
    try {
      VAN.motor = MOTOR.sonido(CAMIONETA.motor, { volumen: 0, repetir: true, velocidad: 0.85 });
    } catch (_) {}
  }
  const t = performance.now() / 1000,
    quieta = w.abajo && s > 0 && !w.corre,
    y = w.p[1] + Math.sin(t * 1.9) * 0.05,
    ladeo = quieta ? Math.sin(t * 1.3) * 0.012 : 0,
    q = qmul(qmul([0, Math.sin(w.giro / 2), 0, Math.cos(w.giro / 2)], [Math.sin(w.cab / 2), 0, 0, Math.cos(w.cab / 2)]), [0, 0, Math.sin(ladeo / 2), Math.cos(ladeo / 2)]),
    [caja, ...R] = VAN.cosas;
  // abajo no se la atraviesa; volando no choca con nadie
  Object.assign(caja, { x: w.p[0], y, z: w.p[2], giro: w.giro, cabeceo: w.cab, vuelco: ladeo, solido: w.cerca > 0.85 });
  RUEDAS.forEach(([rx, rz], i) => {
    const l = Math.sign(rx),
      o = qrot(q, rx, 0.42, rz),
      c = qrot(q, rx, 0.2, rz);
    Object.assign(R[i], { x: w.p[0] + o[0], y: y + o[1], z: w.p[2] + o[2], giro: w.giro, cabeceo: w.cab, vuelco: ladeo + (l * Math.PI) / 2 });
    Object.assign(R[i + 4], { x: w.p[0] + c[0], y: y + c[1], z: w.p[2] + c[2], giro: w.giro + t * 3, cabeceo: w.cab, vuelco: ladeo, escala: 1 + Math.sin(t * 23 + i * 2) * 0.05 });
  });
  [VAN.foco.x, VAN.foco.y, VAN.foco.z] = [w.p[0], y - 0.3, w.p[2]];
  VAN.foco.fuerza = (0.25 + 1.5 * NIGHT) * w.cerca;
  // la arena que levanta
  if (w.cerca > 0.25 && Math.random() < dt * 34 * w.cerca) {
    const a = Math.random() * 6.28,
      r = 1 + Math.random() * 1.4,
      X = w.p[0] + Math.sin(a) * r,
      Z = w.p[2] + Math.cos(a) * r * 1.5;
    MOTOR.chispas({ x: X, y: AGUA.piso(X, Z) + 0.05, z: Z, cuantas: 3, color: [206, 184, 142], color2: [170, 148, 108], vel: 2.4, dir: [Math.sin(a), 0.35, Math.cos(a)], abre: 0.35, vida: 0.8, tam: 0.05, peso: 3, brilla: false });
    MOTOR.aplastar(X - casa.WR.x, Z - casa.WR.z, 1.2, 0.7);
  }
  // se la oye desde lejos, y con más vueltas cuando sube
  const j = casa.P,
    lejos = Math.hypot(w.p[0] - j.x - casa.WR.x, w.p[1] - j.y, w.p[2] - j.z - casa.WR.z);
  if (VAN.motor) {
    VAN.motor.volumen = 0.5 * clamp(1 - lejos / 210, 0, 1) ** 1.7;
    VAN.motor.velocidad = s > 0 && !w.abajo ? 1.15 : quieta ? 0.8 : 0.95;
  }
  // la tapa se levanta sola mientras carga
  if (quieta && w.va > 1.2 && VAN.abrio !== w.i) {
    VAN.abrio = w.i;
    MOTOR.mensajes['pesca-tapa']?.recibir(['pesca-tapa', w.b.clave, Math.min(4, cadaUno(fila.length) - 1.6), -1]);
  }
  return clamp(1 - lejos / 90, 0, 1) ** 2 * (quieta ? 0.55 : 1);
}
// el aire de las cuatro ruedas: un soplido parejo, sin nota
let AIRE = null;
function soplar(v) {
  try {
    if (!AIRE) {
      const a = MOTOR.audio(),
        n = a.sampleRate * 3,
        bu = a.createBuffer(1, n, a.sampleRate),
        d = bu.getChannelData(0),
        f = a.createBiquadFilter(),
        g = a.createGain(),
        s = a.createBufferSource();
      let k = 0;
      for (let i = 0; i < n; i++) d[i] = k = k * 0.93 + (Math.random() * 2 - 1) * 0.25;
      s.buffer = bu;
      s.loop = true;
      f.type = 'lowpass';
      f.frequency.value = 900;
      g.gain.value = 0;
      s.connect(f).connect(g).connect(a.destination);
      s.start();
      AIRE = { a, g };
    }
    AIRE.v = v;
    AIRE.g.gain.setTargetAtTime(v * 0.16, AIRE.a.currentTime, 0.12);
  } catch (_) {}
}
MOTOR.cuando('cuadro', dt => {
  moverCamionetas(dt);
});
// ---------- lo que se lleva ----------
// los créditos de un pescado: su precio por kilo, a escala de lo que cuestan las cosas
// Bien cocinado, hasta la mitad más: cuenta el lado que salió peor
const crudoVende = q => !(q[5] + q[6] > 0.6),
  cocidoVende = q => Math.min(q[5], q[6]) > 0.55 && Math.max(q[5], q[6]) <= 2 && !(q[8] < 1),
  masPorCocido = q => (cocidoVende(q) ? 1 + 0.5 * clamp(1.25 - Math.max(Math.abs(q[5] - 1.05), Math.abs(q[6] - 1.05)), 0, 1) : 1);
const valeCred = q => Math.max(1, Math.round((T.PEZ.get(q[0]).vale * q[1] * masPorCocido(q)) / 40));
// lo que se paga por algo de la mano: un pescado, o un balde con varios. 0 si no se lo llevan
const sirveVender = q => window.PESCA.estado(q) === 'fresco' && (crudoVende(q) || cocidoVende(q)),
  valeMano = q => {
    if (!q) return 0;
    if (q[0] === 'pez') return sirveVender(T.corta(q[2])) ? valeCred(T.corta(q[2])) : 0;
    if (q[0] === 'balde' || q[0] === 'carretilla') return window.PESCA.adentro(q[1]).reduce((n, p) => n + (sirveVender(p) ? valeCred(p) : 0), 0);
    if (q[0] === 'atado') return VALE_RAMAS;
    return q[0] === 'troncos' || q[0] === 'hallado' ? valeMadera(maderaDe(q[1])) : 0;
  };
window.PESCA.precio = q => valeMano(q);
window.PESCA.total = m => {
  if (!esBaul(m)) return '';
  const n = window.PESCA.adentro(m.clave).reduce((n, p) => n + (sirveVender(p) ? valeCred(p) : 0), 0);
  return n ? ` · se vende en ${n.toLocaleString('es-AR')}` : '';
};
// lo que carga en una pasada desde tal hora y durante tantas: [[dentro de cuántas horas, el contenedor], ...]
// Cada fila tiene la hora de donde está: h es la de HOUR
const cargasEntre = (p, h, horas) =>
  filasDe(C.muebles())
    .flatMap(f => {
      const aca_ = h + husoDe(f[0].x, f[0].z);
      return f.map((b, i) => [mod24(p + (i * cadaUno(f.length) + Math.min(CARGA_S, cadaUno(f.length) * 0.66)) / 60 - aca_), b]);
    })
    .filter(([en]) => en > 0 && en <= horas)
    .sort((a, b) => a[0] - b[0]);
// p: en qué pasada. Lo de una misma pasada se anota junto
let anotada = '';
function vender(lista, p) {
  const P_ = window.PESCA;
  let n = 0,
    c = 0;
  for (const b of lista) {
    const queda_ = [],
      n0 = n;
    for (const q of P_.adentro(b.clave)) {
      // fresco, y crudo o bien cocinado: ni quemado, ni a medias, ni mordido. Si apenas tocó el fuego todavía es crudo: la misma cuenta que usa Pesca para el nombre
      if (!sirveVender(q)) queda_.push(q);
      else ((n += 1), (c += valeCred(q)));
    }
    if (n > n0) P_.poner(b.clave, queda_);
    const [m, v] = maderaDeLosDe(b);
    n += m;
    c += v;
  }
  if (!n) return;
  CUENTA.gana += c;
  const esta = DIA.n + '|' + p,
    v = anotada === esta && CUENTA.ventas.at(-1);
  if (v) ((v[0] += n), (v[1] += c));
  else CUENTA.ventas.push([n, c]);
  anotada = esta;
  contarCuenta();
}
// a la mañana se cobra y llegan las cajas
function cobrarElDia() {
  CUENTA.cred += CUENTA.gana;
  CUENTA.ayer = CUENTA.ventas.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], [0, 0]);
  CUENTA.gana = 0;
  CUENTA.ventas = [];
  llegaron();
  contarCuenta();
}
