
// ==================== lo que se le pone al barco ====================
// Dos paneles en el techo y un mini molino en el arco de atrás. Llegan en su caja, plegados; se llevan en la mano y se ponen con la E en su lugar.
// Cargan de a poco las baterías del barco. CUENTA.mb[barco] = [panel, panel, molino]: la clave de cada uno, o 0
const PANELB = 'progresion:panelbarco',
  MOLINOB = 'progresion:molinobarco',
  W_PANELB = 72, // watts a pleno sol
  W_MOLINOB = 90, // con todo el viento
  // dónde va cada uno, en el barco
  VAN_B = [
    { tipo: 'panelbarco', x: 0.43, y: CUB + 2.09, z: 0.28 },
    { tipo: 'panelbarco', x: -0.43, y: CUB + 2.09, z: 0.28 },
    { tipo: 'molinobarco', x: -0.9, y: CUB + 1.8, z: -3.2 },
  ],
  HACIA_VIENTO = [0.933, 0.361], // para dónde corre, igual que las nubes
  mejorasDe = k => CUENTA.mb[k] || [0, 0, 0];

// ---------- cómo son ----------
const CELDA = '#1c3a68',
  // media hoja del panel, acostada: el marco, las celdas y las rayitas
  hojaB = (z, y = 0.02) => [
    cajaB([0, y, z], [0.82, 0.026, 0.55], 0.006, '#c4ccd1'),
    // celdas de dos azules, pegadas: unas rayitas finas, de lejos, se verían como puntos sueltos
    ...[0, 1, 2, 3].flatMap(i => [0, 1].map(s => cajaB([-0.291 + i * 0.194, y + 0.017, z + (s - 0.5) * 0.252], [0.194, 0.018, 0.252], 0.002, (i + s) % 2 ? CELDA : '#26508a'))),
  ],
  mallaPanelB = () => malla('panelb', () => conColores(pegar(...hojaB(-0.28), ...hojaB(0.28), ...[-1, 1].map(s => cajaB([s * 0.3, 0.02, 0], [0.09, 0.034, 0.05], 0.004, '#3a4249'))))),
  // doblado al medio, con su manija. parado: como una valija
  mallaPlegado = parado =>
    malla('panelp' + (parado ? 1 : 0), () => {
      const d = pegar(
        cajaB([0, 0.02, 0], [0.82, 0.028, 0.55], 0.006, '#c4ccd1'),
        ...hojaB(0, 0.05),
        cajaB([0, 0.036, 0.3], [0.05, 0.03, 0.05], 0.006, '#23272c'),
        ...[-1, 1].map(s => cajaB([s * 0.09, 0.036, 0.295], [0.02, 0.024, 0.05], 0.004, '#23272c')),
        cajaB([0, 0.036, 0.325], [0.2, 0.026, 0.022], 0.006, '#23272c'),
        ...[-1, 1].map(s => cajaB([s * 0.3, 0.036, -0.278], [0.09, 0.05, 0.02], 0.004, '#3a4249')),
      );
      if (parado) {
        // (x, y, z) -> el ancho para adelante, la manija para arriba
        const p = d.puntos.slice();
        for (let i = 0; i < p.length; i += 3) [d.puntos[i], d.puntos[i + 1], d.puntos[i + 2]] = [p[i + 1] - 0.036, p[i + 2], p[i]];
      }
      return conColores(d);
    }),
  // una pala del molino, para arriba, torcida como una hélice. Se ve de los dos lados
  palaB = (a, blanco = '#eef1f0') => {
    const puntos = [],
      colores = [],
      N = 5,
      en = (i, s) => {
        const k = i / N,
          r = 0.05 + 0.4 * k,
          w = (0.05 - 0.032 * k) * s,
          t = 0.75 - 0.6 * k,
          x = w * Math.cos(t),
          z = w * Math.sin(t);
        return [x * Math.cos(a) - r * Math.sin(a), x * Math.sin(a) + r * Math.cos(a), z];
      };
    for (let i = 0; i < N; i++) {
      const [p, q, r, s] = [en(i, -1), en(i, 1), en(i + 1, 1), en(i + 1, -1)];
      for (const t of [[p, q, r], [p, r, s], [r, q, p], [s, r, p]]) (puntos.push(...t.flat()), colores.push(i === N - 1 ? '#e2562e' : blanco));
    }
    return { puntos, colores };
  },
  mallaRotor = () => malla('rotorb', () => conColores(pegar(palaB(0), palaB(2.0944), palaB(4.1888), cajaB([0, 0, 0.01], [0.1, 0.1, 0.09], 0.03, '#2f6f9e')))),
  mallaMastil = () => malla('mastilb', () => conColores(pegar(cajaB([0, 0.012, 0], [0.18, 0.024, 0.18], 0.005, '#7d868c'), cajaB([0, 0.05, 0], [0.07, 0.07, 0.07], 0.01, '#5b646b'), cajaB([0, 0.5, 0], [0.036, 0.98, 0.036], 0.012, '#c4ccd1')))),
  // la cabeza: gira sola para darle la cara al viento
  mallaCabeza = () => malla('cabezab', () => conColores(pegar(cajaB([0, 0, 0.02], [0.1, 0.11, 0.24], 0.03, '#eceeec'), cajaB([0, 0, -0.2], [0.018, 0.024, 0.24], 0.005, '#c4ccd1'), cajaB([0, 0.03, -0.36], [0.01, 0.2, 0.17], 0.004, '#2f6f9e')))),
  // desarmado, con las palas atadas al caño
  mallaAtadoB = () =>
    malla('molinop', () => {
      const pala = (x, y) => cajaB([x, y, -0.12], [0.075, 0.012, 0.4], 0.004, '#eef1f0');
      return conColores(
        pegar(
          cajaB([0, 0.07, 0], [0.036, 0.036, 0.98], 0.012, '#c4ccd1'),
          cajaB([0, 0.09, -0.49], [0.18, 0.18, 0.024], 0.005, '#7d868c'),
          cajaB([0, 0.075, 0.38], [0.1, 0.11, 0.22], 0.03, '#eceeec'),
          cajaB([0, 0.075, 0.52], [0.1, 0.1, 0.07], 0.03, '#2f6f9e'),
          pala(-0.045, 0.045),
          pala(0.045, 0.045),
          pala(0, 0.1),
          cajaB([0.055, 0.1, 0.13], [0.01, 0.17, 0.2], 0.004, '#2f6f9e'),
          ...[-0.27, 0.03].map(z => cajaB([0, 0.072, z], [0.19, 0.085, 0.03], 0.01, '#e2562e')),
        ),
      );
    });
const FOTOS_B = {};
function fotoMejora(id) {
  if (FOTOS_B[id]) return FOTOS_B[id];
  fotosFaltan++;
  if (FOTOS_B[id] === undefined) {
    FOTOS_B[id] = null;
    setTimeout(async () => {
      try {
        const f = await retrato(id.split(':')[1]);
        FOTOS_B[id] = f.toDataURL ? f.toDataURL() : f.src || f;
      } catch (_) {
        FOTOS_B[id] = undefined;
      }
      MOTOR.pintar('tienda');
    });
  }
  return null;
}
for (const [id, nombre, caja_, radio, suelo, mano, baja] of [
  [PANELB, 'Panel para el barco', [-0.41, 0.41, 0, 0.08, -0.28, 0.34], 0.45, () => mallaPlegado(false), () => mallaPlegado(true), 0.42],
  [MOLINOB, 'Mini molino para el barco', [-0.1, 0.1, 0, 0.18, -0.5, 0.56], 0.5, mallaAtadoB, mallaAtadoB, 0.24],
]) {
  const tipo = id.split(':')[1];
  mueble({ id: tipo, nombre, caja: caja_, usos: AGARRAR });
  PARTES[id] = () => [[suelo()]];
  window.PESCA.llevar(tipo, { mueble: id, nombre, radio, enMano: deMano(() => [[mano()]], baja) });
}

// ---------- ponerlos y sacarlos ----------
Object.assign(PEDIDOS, {
  mejora(b, i, k) {
    if (!CUENTA.bb[b] || !VAN_B[i] || typeof k !== 'string') return;
    const l = (CUENTA.mb[b] ||= [0, 0, 0]);
    // si justo otro puso el suyo ahí, va al de al lado
    if (l[i]) i = VAN_B.findIndex((q, e) => q.tipo === VAN_B[i].tipo && !l[e]);
    if (i >= 0 && !l.includes(k)) l[i] = k;
  },
  sinMejora(b, k) {
    const l = CUENTA.mb[b],
      i = l ? l.indexOf(k) : -1;
    if (i >= 0) l[i] = 0;
  },
});
// lo que se está mirando: el techo de la timonera, o el arco y el caño del molino
const donDeVa = (B, r, tipo, puesto) => {
  const t = tipo === 'panelbarco' ? rayoBarco(B, r, [-0.97, 0.97, CUB + 1.96, CUB + 2.16, -0.42, 1.12]) : (rayoBarco(B, r, [-1.12, -0.68, CUB + 1.7, CUB + 2.9, -3.42, -2.98]) ?? (puesto ? null : rayoBarco(B, r, [-1.05, 1.05, CUB + 1.55, CUB + 1.95, -3.35, -3.05])));
  return t !== null && t - r.desde < 3.3 ? t : null;
};
C.blancos.push(r => {
  if (!ESTOY || casa.paso || !conCarga()) return null;
  const { B } = ESTOY,
    l = mejorasDe(B.clave),
    lleva = manos().findIndex(q => q && VAN_B.some(v => v.tipo === q[0]));
  if (lleva >= 0) {
    const [tipo, k] = manos()[lleva],
      t = donDeVa(B, r, tipo);
    if (t === null) return null;
    // el lado que se está mirando, si está libre
    const [lx] = aBordo(B, r.o[0] + r.F[0] * t, r.o[2] + r.F[2] * t),
      libres = VAN_B.map((v, i) => i).filter(i => VAN_B[i].tipo === tipo && !l[i]),
      i = libres.sort((a, b) => Math.abs(VAN_B[a].x - lx) - Math.abs(VAN_B[b].x - lx))[0],
      va = i !== undefined;
    return {
      t: r.desde + 0.05,
      margen: 0.6,
      texto: va ? 'Poner' : 'Ya no hay lugar',
      nombre: !va ? '' : tipo === 'panelbarco' ? 'Panel' : 'Mini molino',
      hacer() {
        if (!va) return suena('sordo', 0.5);
        const m = [...manos()];
        m[lleva] = 0;
        T.cambiarManos(casa, m);
        pedir('mejora', B.clave, i, k);
        suena('madera', 0.6);
        C.suena?.('interruptor', 0.9, 0.25);
      },
    };
  }
  // agachado se saca, como todo
  if (!agachado() || !T.manoLibre()) return null;
  for (const tipo of ['panelbarco', 'molinobarco']) {
    const t = donDeVa(B, r, tipo, true);
    if (t === null) continue;
    const [lx] = aBordo(B, r.o[0] + r.F[0] * t, r.o[2] + r.F[2] * t),
      i = VAN_B.map((v, i) => i).filter(i => VAN_B[i].tipo === tipo && l[i]).sort((a, b) => Math.abs(VAN_B[a].x - lx) - Math.abs(VAN_B[b].x - lx))[0];
    if (i === undefined) continue;
    return {
      t: r.desde + 0.05,
      margen: 0.6,
      texto: 'Sacar',
      nombre: tipo === 'panelbarco' ? 'Panel' : 'Mini molino',
      hacer() {
        const [a = 0, d = 0] = manos(),
          q = [tipo, l[i]];
        pedir('sinMejora', B.clave, l[i]);
        T.cambiarManos(casa, a ? [a, q] : [q, d]);
        suena('madera', 0.6);
      },
    };
  }
  return null;
});

// ---------- lo que cargan ----------
// watts que da todo lo que tiene puesto
const dandoB = (k, sol, viento) => {
  const l = mejorasDe(k);
  return ((l[0] ? 1 : 0) + (l[1] ? 1 : 0)) * W_PANELB * sol + (l[2] ? W_MOLINOB * viento : 0);
};
// minutos a tantos watts. Primero termina de llenar la que más tiene, así siempre hay alguna lista. Devuelve si cambió algo
const RESTO_B = new Map(); // barco -> lo que no llegó a sumar uno
function cargarBarco(k, watts, minutos) {
  const l = CUENTA.bb[k];
  if (!l || !(watts > 0)) return false;
  let n = (RESTO_B.get(k) || 0) + (watts * minutos * 1e4) / window.ELECTRICAL.CAPACIDAD;
  RESTO_B.set(k, n % 1);
  n = Math.floor(n);
  let hizo = false;
  for (const q of [...l].sort((a, b) => b[1] - a[1])) {
    const s = Math.min(1e4 - q[1], n);
    if (s <= 0) continue;
    q[1] += s;
    n -= s;
    hizo = true;
  }
  return hizo;
}
let cargaT = 0;
MOTOR.cuando('paso', dt => {
  if ((cargaT += dt) < 4) return;
  const t = cargaT / 60;
  cargaT = 0;
  if (!conCarga() || visita()) return;
  const sol = window.ELECTRICAL.sol(),
    viento = window.ELECTRICAL.viento();
  let hizo = false;
  for (const k of BARCOS.keys()) hizo = cargarBarco(k, dandoB(k, sol, viento), t) || hizo;
  if (hizo) contarCuenta();
});
// mientras se duerme: d horas desde tal hora. Una hora del juego es un minuto
function cargarDurmiendo(desde, d) {
  if (!conCarga() || visita()) return;
  const sol = window.ELECTRICAL.sol(desde + d / 2),
    viento = window.ELECTRICAL.viento(true);
  for (const k of BARCOS.keys()) cargarBarco(k, dandoB(k, sol, viento), d);
}

// ---------- dibujarlos ----------
// el cable de cada uno, por el barco hasta el cajón
const CABLES_B = [
    [[-0.5, 2.68, -0.3], [-0.76, 2.67, -0.41], [-0.8, 2.55, -0.41], [-0.79, 1.55, -0.06], [-0.8, 0.86, -0.06], [-0.9, 0.8, -0.1]],
    [[-0.9, 2.42, -3.24], [-0.93, 2.3, -3.21], [-1.0, 0.66, -2.98], [-1.05, 0.64, -2.6], [-1.02, 0.66, -2.2], [-1.0, 0.8, -2.12]],
  ],
  mallaCableB = i =>
    malla('cableb' + i, () => {
      const puntos = [],
        P = CABLES_B[i],
        r = 0.013;
      for (let e = 0; e + 1 < P.length; e++) {
        const a = P[e],
          b = P[e + 1];
        for (const [u, v] of [[[r, 0, 0], [0, 0, r]], [[0, 0, r], [-r, 0, 0]], [[-r, 0, 0], [0, 0, -r]], [[0, 0, -r], [r, 0, 0]]]) {
          const q = (p, o) => p.map((c, n) => (c + o[n]) / ESC_B),
            [A, D, E, F] = [q(a, u), q(a, v), q(b, v), q(b, u)];
          puntos.push(...A, ...D, ...E, ...A, ...E, ...F, ...E, ...D, ...A, ...F, ...E, ...A);
        }
      }
      return MOTOR.modelo({ puntos, color: [30, 33, 38], brilla: 0 });
    });
function dibujarMejoras(B, lejos, pone, dt) {
  const l = mejorasDe(B.clave),
    ve = lejos < 220 && l.some(Boolean);
  if (!ve) return void (B.mej && (B.mej.forEach(c => c.quitar()), (B.mej = null)));
  B.mej ||= [mallaPanelB(), mallaPanelB(), mallaMastil(), mallaCabeza(), mallaRotor(), mallaCableB(0), mallaCableB(1)].map((m, i) => MOTOR.cosa({ malla: m, sombra: false, escala: i > 4 ? ESC_B : 1 }));
  const [p0, p1, mastil, cabeza, rotor, cab0, cab1] = B.mej;
  [p0, p1].forEach((c, i) => ((c.visible = !!l[i]), pone(c, VAN_B[i].x, VAN_B[i].y, VAN_B[i].z)));
  cab0.visible = !!(l[0] || l[1]);
  mastil.visible = cabeza.visible = rotor.visible = cab1.visible = !!l[2];
  pone(cab0, 0, 0, 0);
  pone(cab1, 0, 0, 0);
  if (!l[2]) return;
  const { x, y, z } = VAN_B[2],
    v = (window.ELECTRICAL?.viento() ?? 0.4) * 9,
    // el viento que siente: también el que hace al andar
    [dx, dz] = dir(B),
    ax = HACIA_VIENTO[0] * v - dx * B.v,
    az = HACIA_VIENTO[1] * v - dz * B.v,
    va = Math.atan2(-ax, -az);
  B.mira = B.mira === undefined ? va : B.mira + wrap(va - B.mira) * (1 - Math.exp(-dt * 1.5));
  B.vueltas = ((B.vueltas || 0) + Math.min(17, Math.hypot(ax, az) * 1.9) * dt) % 6.28318;
  pone(mastil, x, y, z);
  const [hx, hy, hz] = delBarco(B, x, y + 1.02, z);
  Object.assign(cabeza, { x: hx, y: hy, z: hz, giro: B.mira });
  Object.assign(rotor, { x: hx + Math.sin(B.mira) * 0.18, y: hy, z: hz + Math.cos(B.mira) * 0.18, giro: B.mira, vuelco: B.vueltas });
}
