// ==================== la huerta: papas y tomates, con las reglas de Stardew Valley ====================
// (28/12/2026, pedido de Demián: "copialos directamente de Stardew".) Se ara un cuadrado de pasto, se planta una semilla y se riega una vez por
// día. A la mañana crece el que quedó regado. El que no, ni crece ni se muere. Si llueve, se riega solo. La papa se saca entera;
// una de cada cinco veces sale otra, y otra. El tomate sigue dando.
// Los días son la mitad que en Stardew (pedido por él el mismo día): uno de acá dura 24 minutos, y uno de allá, unos 14. La papa, de 6 pasó a 3;
// el tomate, de 11 a 6, y de cada 4 a cada 2. Sin estaciones: el clima lo pone el bioma. Solo en la Tierra, por ahora.
// Todo está en CUENTA.hu, y lo cuenta quien creó la partida. Cada cuadrado es de un metro, y su clave es la esquina: 'x|z'
const CULTIVOS = {
    // dias: cuánto tarda. vuelve: cada cuántos da de nuevo. mas: la suerte de que salga otra
    R: { n: 'Papa', semilla: 'semillapapa', dias: 3, vuelve: 0, mas: 0.2, sigue: true, alto: 0.45 },
    J: { n: 'Tomate', semilla: 'semillatomate', dias: 6, vuelve: 2, mas: 0.05, sigue: false, alto: 1 },
  },
  EN_BOLSITA = 5,
  AGUA_R = 40, // cuántos cuadrados riega una regadera llena
  CABEN_HU = 600,
  diasDe = c => CULTIVOS[c].dias,
  // en qué etapa se lo dibuja: 0 a 4 creciendo, 5 listo, 6 ya dio y espera
  etapaDe = ([c, d, , ya]) => {
    if (d >= diasDe(c)) return 5;
    return ya ? 6 : Math.min(4, Math.floor((d / diasDe(c)) * 5));
  },
  claveHu = (x, z) => Math.floor(x) + '|' + Math.floor(z),
  centroHu = k => k.split('|').map(q => +q + 0.5),
  // en qué mano está algo
  manoCon = tipo => [1, 0].find(i => manos()[i] && manos()[i][0] === tipo),
  // cuántas semillas trae una bolsita: si no se anotó, está entera
  cuantasS = k => (CUENTA.tro[k] === undefined ? EN_BOLSITA : CUENTA.tro[k].length),
  aguaDe = k => (CUENTA.tro[k] || '').length;
const cuantoHu = () => Object.keys(CUENTA.hu).length;
Object.assign(PEDIDOS, {
  // k: qué cuadrado. con: la clave de lo que se usa (la bolsita, la regadera, o el montón donde va lo cosechado)
  huerta(k, que, con, n) {
    if (typeof k !== 'string' || !/^-?\d{1,7}\|-?\d{1,7}$/.test(k) || (con !== undefined && !/^m\|[a-z0-9]{4,24}$/.test(con))) return;
    const h = CUENTA.hu[k];
    if (que === 'ara') {
      if (!h && cuantoHu() < CABEN_HU) CUENTA.hu[k] = ['', 0, llueveHu() ? DIA.n : 0, 0];
    } else if (!h) return;
    else if (que === 'deshace') h[0] ? (CUENTA.hu[k] = ['', 0, h[2], 0]) : delete CUENTA.hu[k];
    else if (que === 'riega') {
      if (!aguaDe(con)) return;
      h[2] = DIA.n;
      CUENTA.tro[con] = CUENTA.tro[con].slice(1);
      if (!CUENTA.tro[con]) delete CUENTA.tro[con];
    } else if (que === 'planta') {
      const c = n;
      if (h[0] || !Object.hasOwn(CULTIVOS, c) || !cuantasS(con)) return;
      CUENTA.tro[con] = c.repeat(cuantasS(con) - 1);
      if (!CUENTA.tro[con]) delete CUENTA.tro[con];
      CUENTA.hu[k] = [c, 0, h[2], 0];
    } else if (que === 'cosecha') {
      const c = h[0];
      if (!c || h[1] < diasDe(c) || !(n >= 1 && n <= 9)) return;
      CUENTA.tro[con] = ((CUENTA.tro[con] || '') + c.repeat(n)).slice(0, 60);
      CUENTA.hu[k] = CULTIVOS[c].vuelve ? [c, diasDe(c) - CULTIVOS[c].vuelve, h[2], 1] : ['', 0, h[2], 0];
    }
  },
  llenaR(k) {
    if (typeof k === 'string' && /^m\|[a-z0-9]{4,24}$/.test(k)) CUENTA.tro[k] = 'W'.repeat(AGUA_R);
  },
  juntaS(de, a, c) {
    if (![de, a].every(k => typeof k === 'string' && /^m\|[a-z0-9]{4,24}$/.test(k)) || !Object.hasOwn(CULTIVOS, c)) return;
    CUENTA.tro[a] = c.repeat(Math.min(60, cuantasS(a) + cuantasS(de)));
    delete CUENTA.tro[de];
  },
});
const llueveHu = () => (window.CLIMA?.lluvia || 0) > 0.25;
// a la mañana, el que quedó regado el día anterior creció uno
function crecerHuerta() {
  for (const h of Object.values(CUENTA.hu)) if (h[0] && h[2] === DIA.n - 1 && h[1] < diasDe(h[0])) h[1]++;
}
let lluviaHu = 0;
MOTOR.cuando('cuadro', dt => {
  if (!progresion() || visita() || !JUGANDO || (lluviaHu += dt) < 3) return;
  lluviaHu = 0;
  const l = Object.entries(CUENTA.hu);
  let cambio = false;
  // la lluvia riega todo
  if (llueveHu()) for (const [, h] of l) if (h[2] !== DIA.n) ((h[2] = DIA.n), (cambio = true));
  // donde se construyó un piso, no queda huerta
  if (C.algo())
    for (const [k] of l) {
      const [x, z] = centroHu(k),
        y = AGUA.piso(x, z);
      if (Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z) < 60 && C.suelo(x, z, y + 1) > y + 0.04) (delete CUENTA.hu[k], (cambio = true));
    }
  if (cambio) contarCuenta();
  // en las partidas de antes, la azada, la regadera y unas semillas aparecen al lado del fogón
  if (CUENTA.huD) return;
  const M = C.muebles(),
    f = M.find(m => m.mueble === 'progresion:fogon') || M.find(m => m.mueble === 'progresion:carpa');
  if (!f) return;
  CUENTA.huD = 1;
  if (!M.some(m => m.mueble === 'progresion:azada'))
    C.cambiar(
      ['azada', 'regadera', 'semillapapa'].map((q, i) => {
        const [x, , z] = alMundo(f, 0.9 - i * 0.7, 0, 1.5);
        return [claveNueva(), ['progresion:' + q, f.nivel, num(x), +Math.max(AGUA.piso(x, z), f.nivel ? f.y : -9).toFixed(3), num(z), 1, 0, 0, 0]];
      }),
    );
  contarCuenta();
});

// ---------- las herramientas ----------
// la azada, como el hacha: la mano va en el cero, la hoja arriba, y mira a +z
const AZADA = pegar(
    cajaB([0, 0.2, 0], [0.034, 0.98, 0.034], 0.011, '#a87846'),
    cajaB([0, 0.68, 0], [0.05, 0.08, 0.05], 0.012, '#4c5357'),
    cajaB([0, 0.68, 0.06], [0.034, 0.04, 0.12], 0.008, '#4c5357'),
    // la hoja, que baja un poco hacia el filo
    cajaB([0, 0.665, 0.14], [0.13, 0.02, 0.08], 0.004, '#6d757a'),
    cajaB([0, 0.65, 0.2], [0.17, 0.018, 0.09], 0.004, '#747c81'),
    cajaB([0, 0.643, 0.25], [0.174, 0.01, 0.024], 0.002, '#c3cbcf'),
  ),
  acostar = ({ puntos, colores }) => {
    const o = [];
    // de costado en el piso, con el mango para atrás
    for (let i = 0; i < puntos.length; i += 3) o.push(puntos[i], 0.265 - puntos[i + 2], puntos[i + 1] - 0.2);
    return { puntos: o, colores };
  },
  mallaAzada = () => malla('azada', () => conColores(AZADA)),
  REGADERA = (() => {
    const V = '#4f8f7a',
      V2 = '#3f7564',
      q = T.torno(
        [
          { perfil: [[0, 0, 0], [0, 0.1, 0], [0.012, 0.108, 1], [0.2, 0.1, 0], [0.212, 0.105, 1], [0.212, 0.09, 2], [0.19, 0.088, 2], [0.19, 0, 2]] },
        ],
        [V, V2, '#22443a'],
        14,
      );
    const caño = [];
    // el pico, para adelante y para arriba, y la flor
    for (let i = 0; i < 16; i++) caño.push(cajaB([0, 0.055 + i * 0.0135, 0.1 + i * 0.0145], [0.036 - i * 0.0008, 0.032, 0.032], 0.008, V2));
    return pegar(
      q,
      ...caño,
      cajaB([0, 0.275, 0.335], [0.085, 0.05, 0.03], 0.012, '#c9a24a'),
      // la manija, de atrás y por arriba
      cajaB([0, 0.3, -0.02], [0.026, 0.022, 0.17], 0.008, V2),
      cajaB([0, 0.255, 0.06], [0.026, 0.1, 0.022], 0.008, V2),
      cajaB([0, 0.2, -0.12], [0.026, 0.2, 0.022], 0.008, V2),
      cajaB([0, 0.11, -0.112], [0.026, 0.022, 0.03], 0.006, V2),
    );
  })(),
  mallaRegadera = () => malla('regadera', () => conColores(REGADERA)),
  bolsita = (papel, dibujo, hoja) =>
    pegar(
      cajaB([0, 0.075, 0], [0.12, 0.15, 0.035], 0.008, papel),
      cajaB([0, 0.152, 0], [0.124, 0.022, 0.03], 0.004, '#cbb083'),
      cajaB([0, 0.066, 0.018], [0.062, 0.05, 0.006], 0.003, dibujo),
      cajaB([0, 0.1, 0.018], [0.03, 0.02, 0.006], 0.002, hoja),
    ),
  BOLSITAS = { R: bolsita('#e9dcc0', '#b88a55', '#5d8a35'), J: bolsita('#f1e6d0', '#c8301f', '#4d7a2c') };
const enManoS = (id, dibujo, baja) => () => {
  const c = MOTOR.cosa({ malla: malla(id, () => conColores(dibujo)), sombra: false });
  return { mover: (x, y, z, giro) => Object.assign(c, { x, y: y - baja, z, giro }), quitar: () => c.quitar() };
};
mueble({ id: 'azada', nombre: 'Azada', pasa: true, modelo: acostar(AZADA), caja: [-0.1, 0.1, 0, 0.28, -0.5, 0.52], usos: AGARRAR });
mueble({ id: 'regadera', nombre: 'Regadera', pasa: true, modelo: REGADERA, caja: [-0.12, 0.12, 0, 0.32, -0.14, 0.36], usos: AGARRAR });
window.PESCA.llevar('azada', { mueble: 'progresion:azada', nombre: 'Azada', usa: 3, radio: 0.3, enMano: () => ({ mover() {}, quitar() {} }) }); // la dibuja moverHachas
// jugador -> cómo va regando, de 1 a 0
const RIEGAN = new Map();
window.PESCA.llevar('regadera', {
  usa: 4,
  mueble: 'progresion:regadera',
  nombre: 'Regadera',
  radio: 0.2,
  detalle: k => (aguaDe(k) ? 'agua para ' + aguaDe(k) : 'vacía'),
  enMano(k) {
    const c = MOTOR.cosa({ malla: mallaRegadera(), sombra: false });
    return {
      mover(x, y, z, giro) {
        const j = JUG.find(j => (MANOS.get(j) || []).some(q => q && q[1] === k)),
          t = RIEGAN.get(j) || 0,
          v = Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5);
        Object.assign(c, { x: x + Math.sin(giro) * 0.14 * v, y: y - 0.26 + 0.2 * v, z: z + Math.cos(giro) * 0.14 * v, giro, cabeceo: 0.62 * v });
      },
      quitar: () => c.quitar(),
    };
  },
});
for (const [c, q] of Object.entries(CULTIVOS)) {
  const nombre = 'Semillas de ' + q.n.toLowerCase();
  mueble({
    id: q.semilla,
    nombre,
    pasa: true,
    modelo: BOLSITAS[c],
    caja: [-0.07, 0.07, 0, 0.17, -0.04, 0.04],
    usos: [
      {
        texto: m => (manoCon(q.semilla) !== undefined || T.manoLibre() ? `Agarrar · ${cuantasS(m.clave)} ${nombre.toLowerCase()}\u200b` : ''),
        hacer(m) {
          const i = manoCon(q.semilla);
          if (i === undefined) return T.tomar(m);
          // con otra bolsita igual en la mano, se juntan
          if (cuantasS(manos()[i][1]) + cuantasS(m.clave) > 60) return suena('sordo', 0.5);
          pedir('juntaS', m.clave, manos()[i][1], c);
          C.cambiar([[m.clave, null]]);
          T.mirarMuebles();
          suena('mano', 0.6);
        },
      },
    ],
  });
  window.PESCA.llevar(q.semilla, { mueble: 'progresion:' + q.semilla, nombre, usa: 5, radio: 0.1, enMano: enManoS('bolsita' + c, BOLSITAS[c], 0.1), detalle: k => cuantasS(k) + ' semillas' });
  PRECIOS['progresion:' + q.semilla] = 50 * EN_BOLSITA;
  DE_MANO['progresion:' + q.semilla] = q.semilla;
}
PRECIOS['progresion:azada'] = PRECIOS['progresion:regadera'] = 150;
DE_MANO['progresion:azada'] = 'azada';
DE_MANO['progresion:regadera'] = 'regadera';
QUE_HACE['progresion:azada'] = 'Para la huerta. Con la azada en la mano, apuntale al pasto y arás un cuadrado de tierra. ';
QUE_HACE['progresion:regadera'] = `Se llena en el mar o en una pileta, y alcanza para ${AGUA_R} cuadrados. Una planta crece solo si se la regó ese día. `;
QUE_HACE['progresion:semillapapa'] = `Una bolsita con ${EN_BOLSITA} semillas. Tarda 3 días regándola, y cada papa se vende a 80. A veces sale más de una. `;
QUE_HACE['progresion:semillatomate'] = `Una bolsita con ${EN_BOLSITA} semillas. Tarda 6 días regándola, y después la misma planta da un tomate cada 2. Cada uno se vende a 60. `;

// ---------- dónde se puede ----------
function sePuedeArar(k) {
  const [x, z] = centroHu(k);
  if (!MUNDO_P || enL(x) || CUENTA.hu[k]) return 'no';
  if (AGUA.costa(x, z) > -AGUA.anchoEn(x, z) - 1.5) return 'La arena no sirve: buscá pasto';
  const y = AGUA.piso(x, z),
    e = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b]) => AGUA.piso(x + a, z + b));
  if (Math.max(...e) - Math.min(...e) > 0.55) return 'Está muy inclinado';
  if (nieveEn(x, z) > 0.3) return 'En la nieve no crece nada';
  if (window.BOSQUE_CHOCA(x, z, y, 0.45) > 0) return 'Hay un árbol';
  if (C.algo() && C.suelo(x, z, y + 2.4) > y + 0.05) return 'no';
  for (const m of C.muebles()) {
    if (Math.abs(m.x - x) > 4 || Math.abs(m.z - z) > 4 || Math.abs(m.y - y) > 1.5) continue;
    const c = m.caja || [-0.3, 0.3, 0, 1, -0.3, 0.3],
      [a, b] = T.aLaTabla(m, x, z);
    if (Math.hypot(Math.max(c[0] - a, 0, a - c[1]), Math.max(c[4] - b, 0, b - c[5])) < 0.42) return 'Hay algo ahí';
  }
  if (cuantoHu() >= CABEN_HU) return 'No entra más huerta';
  return '';
}
// el cuadrado que se está mirando: donde el rayo toca el suelo, o la planta que se cruza antes
function celdaMirada(r) {
  const x = casa.P.x + casa.WR.x,
    z = casa.P.z + casa.WR.z;
  for (let t = Math.max(0.2, r.desde); t < Math.min(r.tapa, r.desde + 4); t += 0.07) {
    const X = r.o[0] + r.F[0] * t,
      Y = r.o[1] + r.F[1] * t,
      Z = r.o[2] + r.F[2] * t,
      k = claveHu(X, Z),
      h = CUENTA.hu[k],
      s = AGUA.piso(X, Z),
      [cx, cz] = centroHu(k);
    if (Math.hypot(cx - x, cz - z) > 2.6) continue;
    if (Y <= s + 0.04 || (h?.[0] && Math.hypot(X - cx, Z - cz) < 0.3 && Y < s + CULTIVOS[h[0]].alto * [0.05, 0.2, 0.45, 0.7, 0.9, 1, 1][etapaDe(h)])) return { k, t, y: s };
  }
  return null;
}
// qué se hace ahí con lo que se lleva
function queHuerta(k) {
  const h = CUENTA.hu[k],
    azada = manoCon('azada') !== undefined,
    reg = manoCon('regadera');
  if (h?.[0] && h[1] >= diasDe(h[0])) return { que: 'cosecha', texto: 'Cosechar', nombre: CULTIVOS[h[0]].n };
  if (agachado() && azada && h) return { que: 'deshace', texto: h[0] ? 'Sacar la planta' : 'Deshacer la tierra', nombre: '' };
  if (h && !h[0])
    for (const c in CULTIVOS) {
      const i = manoCon(CULTIVOS[c].semilla);
      if (i !== undefined) return { que: 'planta', texto: 'Plantar', nombre: `${CULTIVOS[c].n} (${cuantasS(manos()[i][1])})`, c, i };
    }
  if (h && reg !== undefined && h[2] !== DIA.n) return aguaDe(manos()[reg][1]) ? { que: 'riega', texto: 'Regar', nombre: h[0] ? CULTIVOS[h[0]].n : '', i: reg } : { que: '', texto: 'La regadera está vacía: llenala en el agua', nombre: '' };
  if (!h && azada) {
    const no = sePuedeArar(k);
    return no === 'no' ? null : no ? { que: '', texto: no, nombre: '' } : { que: 'ara', texto: 'Arar', nombre: '' };
  }
  return null;
}
const libreHu = () => progresion() && !casa.paso && !AGUA.nada(casa) && !C.ocupado && !(casa.AC.roll > 0) && !MOTOR.menuAbierto?.();
let MIRO_HU = null, // el cuadrado que se señala, para marcarlo
  ULTIMA_HU = null; // lo último que se hizo: con la E apretada, sigue en el que se vaya mirando
C.blancos.push(r => {
  MIRO_HU = null;
  if (!libreHu()) return null;
  // llenar la regadera
  const reg = manoCon('regadera');
  if (reg !== undefined && aguaDe(manos()[reg][1]) < AGUA_R)
    for (let t = Math.max(0.2, r.desde); t < Math.min(r.tapa, r.desde + 3.2); t += 0.12) {
      const [X, Y, Z] = [0, 1, 2].map(i => r.o[i] + r.F[i] * t),
        a = AGUA.aguaEn(X, Z, Y + 0.3);
      if (a !== null && a > AGUA.piso(X, Z) + 0.02 && Y <= a) return { t, texto: 'Llenar', nombre: 'Regadera', hacer: () => (pedir('llenaR', manos()[reg][1]), suena('agua', 0.7), AGUA.chapuzon(X, Z, 0.12)) };
      if (Y < AGUA.piso(X, Z) - 0.1 && a === null) break;
    }
  const c = celdaMirada(r),
    q = c && queHuerta(c.k);
  if (!q) return null;
  MIRO_HU = { k: c.k, bien: !!q.que };
  return { t: c.t, margen: 0.1, texto: q.texto, nombre: q.nombre, hacer: () => hacerHuerta(c.k, q) };
});
function hacerHuerta(k, q) {
  const [x, z] = centroHu(k),
    y = AGUA.piso(x, z);
  if (!q.que) return suena('sordo', 0.4);
  ULTIMA_HU = { que: q.que, t: performance.now() };
  if (q.que === 'ara') {
    const g = golpeDe(casa);
    if (g.t < 1) return;
    Object.assign(g, { t: 0, pego: false, dist: 1, a: { suelo: [x, y, z], k } });
    return enviar(['progresion-azada', k]);
  }
  if (q.que === 'riega') {
    if (RIEGAN.has(casa)) return;
    regar_(casa, x, y, z);
    enviar(['progresion-riega', k]);
    const con = manos()[q.i][1];
    return void setTimeout(() => pedir('huerta', k, 'riega', con), 260);
  }
  if (q.que === 'planta') {
    const m = manos()[q.i],
      quedan = cuantasS(m[1]) - 1;
    pedir('huerta', k, 'planta', m[1], q.c);
    suena('mano', 0.5);
    MOTOR.chispas({ x, y: y + 0.25, z, cuantas: 5, brilla: false, color: [214, 190, 130], vel: 0.5, dir: [0, -1, 0], abre: 0.4, vida: 0.4, tam: 0.02, peso: 6 });
    if (quedan < 1) {
      const h = manos().slice();
      h[q.i] = 0;
      T.cambiarManos(casa, [h[0] || 0, h[1] || 0]);
    }
    return;
  }
  if (q.que === 'deshace') {
    suena('sordo', 0.8);
    return pedir('huerta', k, 'deshace');
  }
  // cosechar: cuántas salen se tira acá, con la suerte de cada planta
  const h = CUENTA.hu[k],
    c = CULTIVOS[h[0]];
  let n = 1;
  while (n < 9 && Math.random() < c.mas) {
    n++;
    if (!c.sigue) break;
  }
  const d = manoHallado(),
    hh = manos().slice();
  let con = null;
  if (d !== undefined && (!hh[d] || maderaDe(hh[d][1]).length + n <= EN_MANO_H)) {
    con = hh[d] ? hh[d][1] : claveNueva();
    pedir('huerta', k, 'cosecha', con, n);
    if (!hh[d]) ((hh[d] = ['hallado', con]), T.cambiarManos(casa, [hh[0] || 0, hh[1] || 0]));
  } else {
    // sin manos, queda en un montoncito al lado
    const X = casa.P.x + casa.WR.x,
      Z = casa.P.z + casa.WR.z,
      m = C.muebles().find(m => m.mueble === 'progresion:hallado' && Math.hypot(m.x - X, m.z - Z) < 3.5 && maderaDe(m.clave).length + n <= 30 && /[RJ]/.test(maderaDe(m.clave)));
    con = m ? m.clave : claveNueva();
    pedir('huerta', k, 'cosecha', con, n);
    if (!m) {
      const a = casa.P.yaw + 1.9,
        u = X + Math.sin(a) * 0.75,
        w = Z - Math.cos(a) * 0.75,
        v = AGUA.piso(u, w);
      C.cambiar([[con, ['progresion:hallado', Math.max(0, Math.round(v / 3)), num(u), +v.toFixed(3), num(w), 1, 0, 0, 0]]]);
      miraT = 0;
    }
  }
  suena('mano', 0.8);
  T.ruido(0.16, 1500, 0.05, 0.02);
  MOTOR.chispas({ x, y: y + 0.2, z, cuantas: 7, brilla: false, color: [96, 128, 52], color2: [110, 78, 48], vel: 1.2, dir: [0, 1, 0], abre: 0.8, vida: 0.6, tam: 0.03, peso: 7 });
}
// la hoja de la azada llegó al suelo
function pegaAzada(j, g) {
  const [x, y, z] = g.a.suelo;
  T.ruido(0.2, 420, 0.12 * oigo(x, z, 40), 0.004);
  suena('sordo', 0.7 * oigo(x, z, 40));
  MOTOR.chispas({ x, y: y + 0.05, z, cuantas: 14, brilla: false, color: [116, 82, 50], color2: [78, 55, 34], vel: 1.9, dir: [0, 0.9, 0], abre: 0.7, vida: 0.7, tam: 0.045, peso: 9 });
  if (j === casa) pedir('huerta', g.a.k, 'ara');
}
function regar_(j, x, y, z) {
  RIEGAN.set(j, 1);
  suena('agua', 0.35 * oigo(x, z, 30));
  T.ruido(0.5, 2600, 0.03 * oigo(x, z, 30), 0.05);
  RIEGA_A.push({ x, y, z, t: 0, j });
}
const RIEGA_A = [];
MOTOR.mensaje('progresion-azada', (m, id) => {
  const j = porId(id);
  if (!j || j === casa || typeof m[1] !== 'string' || !/^-?\d{1,7}\|-?\d{1,7}$/.test(m[1])) return;
  const [x, z] = centroHu(m[1]);
  Object.assign(golpeDe(j), { t: 0, pego: false, dist: 1, a: { suelo: [x, AGUA.piso(x, z), z], k: m[1] } });
});
MOTOR.mensaje('progresion-riega', (m, id) => {
  const j = porId(id);
  if (!j || j === casa || typeof m[1] !== 'string' || !/^-?\d{1,7}\|-?\d{1,7}$/.test(m[1])) return;
  const [x, z] = centroHu(m[1]);
  regar_(j, x, AGUA.piso(x, z), z);
});
MOTOR.cuando('pose', (j, t) => {
  const k = RIEGAN.get(j);
  if (!k) return;
  const i = (MANOS.get(j) || [])[1]?.[0] === 'regadera' ? 'D' : 'I',
    s = i === 'D' ? -1 : 1;
  MOTOR.posar(t, { ['brazo' + i]: [-52, 0, 4 * s], ['antebrazo' + i]: [-70, 0, 0] }, Math.min(1, k * 2));
});

// ---------- dibujarla ----------
// Lo de cada cuadra de 8 metros es un solo objeto, como las trampas: se rehace cuando cambia algo de ahí
const LADO_HU = 8,
  VEO_HU = new Map(); // cuadra -> { firma, j }
const azHu = (k, i) => {
  const [x, z] = k.split('|').map(Number);
  return Math.abs(Math.sin(x * 12.9898 + z * 78.233 + i * 37.719) * 43758.5453) % 1;
};
// una planta. t(a, b, c, color, de los dos lados). i(n): un azar propio de ese cuadrado
function planta(t, c, e, i) {
  const { bola, palo } = HACER_H,
    hoja = (B, a, l, w, sube, cae, col) => {
      const D = [Math.cos(a), Math.sin(a)],
        N = [-D[1], D[0]],
        m = [B[0] + D[0] * l * 0.55, B[1] + sube, B[2] + D[1] * l * 0.55],
        p = [B[0] + D[0] * l, B[1] + sube - cae, B[2] + D[1] * l],
        L = s => [m[0] + N[0] * w * s, m[1] - w * 0.25, m[2] + N[1] * w * s];
      (t(B, L(1), m, col[0], 1), t(B, m, L(-1), col[1], 1), t(m, L(1), p, col[1], 1), t(m, p, L(-1), col[2], 1));
    },
    VERDE = c === 'R' ? ['#5c8a34', '#4d782b', '#6b9a40'] : ['#4f8433', '#416f29', '#5f9640'],
    mata = (y0, y1, r, n, l) => {
      for (let q = 0; q < n; q++) {
        const u = (q + 0.5) / n,
          a = q * 2.4 + i(q) * 0.8,
          y = y0 + (y1 - y0) * u;
        hoja([Math.cos(a) * r * 0.25, y, Math.sin(a) * r * 0.25], a, l * (1.1 - 0.45 * u) * (0.85 + 0.3 * i(q + 40)), l * 0.27, l * (0.12 + 0.35 * u), l * (0.3 - 0.1 * u), VERDE);
      }
    };
  if (e === 0) {
    // recién plantada: el montoncito y las semillas que asoman
    bola(t, [0, 0.045, 0], [0.15, 0.05, 0.15], '#6b4b2e', undefined, 8, 4);
    for (let q = 0; q < 4; q++) bola(t, [(i(q) - 0.5) * 0.15, 0.088, (i(q + 5) - 0.5) * 0.15], [0.013, 0.009, 0.013], '#e2cf9a', undefined, 4, 3);
    return;
  }
  if (c === 'R') {
    if (e === 1) return mata(0.05, 0.08, 0.02, 4, 0.12);
    if (e === 2) return mata(0.05, 0.16, 0.05, 8, 0.19);
    if (e === 3) return mata(0.05, 0.25, 0.09, 14, 0.25);
    mata(0.05, e === 5 ? 0.33 : 0.3, 0.12, 20, 0.29);
    if (e < 5) return;
    // lista: florecida, y con las papas asomando de la tierra
    for (let q = 0; q < 6; q++) {
      const a = q * 1.05 + i(q),
        r = 0.05 + 0.11 * i(q + 9),
        y = 0.43 + 0.06 * i(q + 3);
      palo(t, [Math.cos(a) * r * 0.6, 0.3, Math.sin(a) * r * 0.6], [Math.cos(a) * r, y, Math.sin(a) * r], 0.005, 0.004, '#5c8a34', 4);
      bola(t, [Math.cos(a) * r, y, Math.sin(a) * r], [0.028, 0.014, 0.028], '#efe9f7', undefined, 5, 3);
      bola(t, [Math.cos(a) * r, y + 0.012, Math.sin(a) * r], [0.009, 0.009, 0.009], '#e8b93a', undefined, 4, 3);
    }
    for (let q = 0; q < 4; q++) {
      const a = q * 1.6 + i(q + 20) * 0.8;
      bola(t, [Math.cos(a) * 0.27, 0.06, Math.sin(a) * 0.27], [0.055, 0.038, 0.044], q % 2 ? '#b88a55' : '#c49861', undefined, 7, 5);
    }
    return;
  }
  // el tomate: un tallo que sube por su caña
  const alto = [0, 0.1, 0.3, 0.55, 0.85, 0.95, 0.95][e];
  if (e > 2) palo(t, [0.03, 0, 0.02], [0.03, 1.05, 0.02], 0.012, 0.011, '#b58f58', 5);
  palo(t, [0, 0.02, 0], [0.012, alto, 0.01], 0.012, 0.007, '#5d8a35', 5);
  mata(0.06 + alto * 0.1, alto, 0.05, [0, 4, 8, 14, 20, 20, 20][e], [0, 0.12, 0.19, 0.25, 0.28, 0.28, 0.28][e]);
  if (e < 4) return;
  for (let q = 0; q < 7; q++) {
    const a = q * 2.2 + i(q) * 1.2,
      y = 0.24 + (q / 7) * 0.6,
      r = 0.13 + 0.05 * i(q + 7),
      B = [Math.cos(a) * r, y, Math.sin(a) * r];
    if (e === 5) bola(t, B, [0.05, 0.045, 0.05], q % 3 ? '#c8301f' : '#d8482c', undefined, 8, 6);
    else if (q % 2 === e % 2) bola(t, B, [0.024, 0.022, 0.024], '#8fb04a', undefined, 6, 4);
    else for (let n = 0; n < 5; n++) t(B, [B[0] + Math.cos(n * 1.257) * 0.026, y + 0.008, B[2] + Math.sin(n * 1.257) * 0.026], [B[0] + Math.cos(n * 1.257 + 0.7) * 0.012, y, B[2] + Math.sin(n * 1.257 + 0.7) * 0.012], '#eccb3a', 1);
  }
}
function mallaHuerta(l, X0, Y0, Z0) {
  const caras = [],
    t = (a, b, d, col, doble) => (caras.push([a, b, d, col]), doble && caras.push([a, d, b, col]));
  for (const [k, h] of l) {
    const [cx, cz] = centroHu(k),
      mojada = h[2] === DIA.n,
      tono = mojada ? ['#4b3322', '#3d291b', '#553b28'] : ['#86613c', '#74522f', '#936c46'],
      // los surcos: lomitas a lo largo. Los bordes quedan bajos, así dos cuadrados pegados son uno solo
      PERFIL = [[-0.5, 0.025], [-0.36, 0.085], [-0.2, 0.03], [0, 0.095], [0.2, 0.03], [0.36, 0.085], [0.5, 0.025]],
      p = (a, b) => {
        const x = cx + PERFIL[a][0],
          z = cz - 0.5 + b / 4;
        return [x - X0, AGUA.piso(x, z) - Y0 + PERFIL[a][1] + (azHu(k, a * 7 + b) - 0.5) * 0.022 * (a % 6 ? 1 : 0), z - Z0];
      },
      G = PERFIL.map((_, a) => [0, 1, 2, 3, 4].map(b => p(a, b)));
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 4; b++) {
        const c = tono[Math.floor(azHu(k, a * 11 + b + 60) * 3)];
        (t(G[a][b], G[a][b + 1], G[a + 1][b + 1], c), t(G[a][b], G[a + 1][b + 1], G[a + 1][b], c));
      }
    if (!h[0]) continue;
    const g = azHu(k, 99) * 6.28,
      S = Math.sin(g),
      K_ = Math.cos(g),
      y = AGUA.piso(cx, cz) - Y0 + 0.05,
      e = 0.92 + azHu(k, 98) * 0.18,
      va = q => [cx - X0 + (q[0] * K_ + q[2] * S) * e, y + q[1] * e, cz - Z0 + (q[2] * K_ - q[0] * S) * e];
    planta((a, b, d, col, doble) => t(va(a), va(b), va(d), col, doble), h[0], etapaDe(h), n => azHu(k, n + 200));
  }
  const cols = [...new Set(caras.map(q => q[3]))],
    im = document.createElement('canvas'),
    g = im.getContext('2d');
  im.width = 32;
  im.height = Math.max(2, Math.ceil(cols.length / 16) * 2);
  cols.forEach((c, i) => ((g.fillStyle = c), g.fillRect((i % 16) * 2, Math.floor(i / 16) * 2, 2, 2)));
  const de = new Map(cols.map((c, i) => [c, [((i % 16) * 2 + 1) / 32, (Math.floor(i / 16) * 2 + 1) / im.height]])),
    m = MOTOR.modelo({ puntos: caras.flatMap(q => [...q[0], ...q[1], ...q[2]].map(v => v / ESC_T)), uv: caras.flatMap(q => [...de.get(q[3]), ...de.get(q[3]), ...de.get(q[3])]), imagen: im });
  gl.bindVertexArray(m.v);
  const b = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
  gl.bindVertexArray(null);
  return { c: MOTOR.cosa({ malla: m, x: X0, y: Y0, z: Z0, escala: ESC_T, sombra: false, proyecta: 1 }), b };
}
let huT = 0,
  marcoHu = null;
const peladosHu = new Set(); // los que ya se le avisaron a Construir
C.sinPasto = (x0, z0, l) => {
  const o = [];
  if (!progresion()) return o;
  for (const k in CUENTA.hu) {
    const [x, z] = k.split('|').map(Number);
    if (x >= x0 && z >= z0 && x < x0 + l && z < z0 + l) o.push([x, z]);
  }
  return o;
};
MOTOR.cuando('cuadro', dt => {
  for (const [j, t] of RIEGAN) t - dt / 0.7 > 0 && JUG.includes(j) ? RIEGAN.set(j, t - dt / 0.7) : RIEGAN.delete(j);
  for (let i = RIEGA_A.length - 1; i >= 0; i--) {
    const r = RIEGA_A[i];
    r.t += dt;
    if (r.t > 0.6) RIEGA_A.splice(i, 1);
    else if (r.t > 0.12) MOTOR.chispas({ x: r.x, y: r.y + 0.62, z: r.z, disperso: 0.3, cuantas: 3, brilla: false, color: [170, 205, 225], color2: [120, 170, 205], vel: 0.6, dir: [0, -1, 0], abre: 0.25, vida: 0.32, tam: 0.018, peso: 9 });
  }
  // con la E apretada sigue: caminando por el surco se ara, se planta, se riega o se cosecha
  if (ULTIMA_HU && !K.KeyE) ULTIMA_HU = null;
  if (ULTIMA_HU && MIRO_HU && performance.now() - ULTIMA_HU.t > (ULTIMA_HU.que === 'ara' ? 820 : 330) && libreHu()) {
    const q = queHuerta(MIRO_HU.k);
    if (q?.que === ULTIMA_HU.que) hacerHuerta(MIRO_HU.k, q);
  }
  // el marco del cuadrado que se señala
  const f = MIRO_HU?.bien && libreHu() && !document.body.classList.contains('obra');
  if (f && !marcoHu) {
    const p = [];
    for (const [x, z, w, d] of [[0, -0.48, 0.5, 0.02], [0, 0.48, 0.5, 0.02], [-0.48, 0, 0.02, 0.5], [0.48, 0, 0.02, 0.5]]) p.push(x - w, 0, z - d, x - w, 0, z + d, x + w, 0, z + d, x - w, 0, z - d, x + w, 0, z + d, x + w, 0, z - d);
    marcoHu = MOTOR.cosa({ malla: MOTOR.modelo({ puntos: p, color: [255, 226, 150], brilla: 0.7 }), sombra: false });
  }
  if (marcoHu) {
    marcoHu.visible = !!f;
    if (f) {
      const [x, z] = centroHu(MIRO_HU.k),
        s = 0.45,
        a = AGUA.piso(x + s, z) - AGUA.piso(x - s, z),
        b = AGUA.piso(x, z + s) - AGUA.piso(x, z - s);
      Object.assign(marcoHu, { x, y: AGUA.piso(x, z) + 0.13, z, cabeceo: -Math.atan(b / (2 * s)), vuelco: Math.atan(a / (2 * s)) });
    }
  }
  if ((huT -= dt) > 0) return;
  huT = 0.15;
  const hay = new Map(),
    [x, z] = lugarDe(casa);
  if (progresion())
    for (const k in CUENTA.hu) {
      const [u, w] = k.split('|').map(Number);
      if (Math.abs(u - x) > 120 || Math.abs(w - z) > 120) continue;
      const q = Math.floor(u / LADO_HU) + '|' + Math.floor(w / LADO_HU);
      hay.has(q) ? hay.get(q).push([k, CUENTA.hu[k]]) : hay.set(q, [[k, CUENTA.hu[k]]]);
      if (!peladosHu.has(k)) (peladosHu.add(k), C.repelar?.(u, w));
    }
  for (const k of peladosHu) if (!CUENTA.hu[k] || !progresion()) (peladosHu.delete(k), C.repelar?.(...k.split('|').map(Number)));
  for (const [k, g] of VEO_HU) if (!hay.has(k)) (borrarJunta(g.j), VEO_HU.delete(k));
  for (const [k, l] of hay) {
    const firma = l.map(([q, h]) => q + h[0] + (h[0] ? etapaDe(h) : '') + (h[2] === DIA.n ? 'm' : '')).join(),
      era = VEO_HU.get(k);
    if (era?.firma === firma) continue;
    const [a, b] = k.split('|').map(q => (+q + 0.5) * LADO_HU);
    if (era) borrarJunta(era.j);
    VEO_HU.set(k, { firma, j: mallaHuerta(l, a, AGUA.piso(a, b), b) });
  }
});
window.HUERTA = { cuenta: CUENTA, dia: DIA, cultivos: CULTIVOS, crecer: () => (DIA.n++, crecerHuerta(), contarCuenta()), puede: sePuedeArar, miro: () => MIRO_HU, regando: RIEGAN };
