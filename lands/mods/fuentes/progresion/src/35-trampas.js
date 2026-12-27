
// ==================== las trampas ====================
// Pescan solas lo mismo que uno, una cosa cada tres horas del juego. Van enganchadas al costado de cualquier piso que esté arriba del agua.
// Cuanto más hondo cuelgan, más grande es lo que entra. Lo que cae queda vivo: no se pasa hasta que se lo saca
const TRAMPA = { cada: 3, n: 12, kg: 45, hondo: 0.5, sale: 0.62, alto: 0.44 };
const TRAPS = ['progresion:trampa', 'progresion:trampapuesta'],
  ALAMBRE = '#8b9296',
  CANO = '#4d5558',
  SOGA = '#c9b48a',
  mallaJaula = () =>
    malla('jaula', () => {
      const l = [],
        W = 1,
        H = TRAMPA.alto,
        D = 0.56;
      for (const y of [0.015, H]) {
        for (const s of [-1, 1]) {
          l.push(cajaB([0, y, (s * D) / 2], [W, 0.026, 0.026], 0.006, CANO));
          l.push(cajaB([(s * W) / 2, y, 0], [0.026, 0.026, D], 0.006, CANO));
        }
      }
      for (const a of [-1, 1]) for (const b of [-1, 1]) l.push(cajaB([(a * W) / 2, H / 2, (b * D) / 2], [0.026, H, 0.026], 0.006, CANO));
      // el tejido de alambre
      for (const s of [-1, 1]) {
        for (let i = 1; i < 10; i++) l.push(cajaB([-W / 2 + i * 0.1, H / 2, (s * D) / 2], [0.007, H, 0.007], 0.001, ALAMBRE));
        for (let i = 1; i < 4; i++) l.push(cajaB([0, i * 0.11, (s * D) / 2], [W, 0.007, 0.007], 0.001, ALAMBRE));
      }
      for (let i = 1; i < 6; i++) l.push(cajaB([-W / 2, H / 2, -D / 2 + i * 0.093], [0.007, H, 0.007], 0.001, ALAMBRE));
      for (let i = 1; i < 10; i++) for (const y of [0.015, H]) l.push(cajaB([-W / 2 + i * 0.1, y, 0], [0.007, 0.007, D], 0.001, ALAMBRE));
      // la boca por donde entran: un embudo
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        for (const [x, r] of [
          [0.5, 0.15],
          [0.42, 0.125],
          [0.34, 0.1],
        ])
          l.push(cajaB([x, H / 2 + Math.sin(a) * r, Math.cos(a) * r], [0.03, 0.022, 0.022], 0.004, CANO));
      }
      // la manija de soga
      for (const s of [-1, 1]) l.push(cajaB([s * 0.1, H + 0.05, 0], [0.018, 0.1, 0.018], 0.005, SOGA));
      l.push(cajaB([0, H + 0.1, 0], [0.22, 0.02, 0.02], 0.005, SOGA));
      return conColores(pegar(...l));
    }),
  // la soga para abajo. De a cuartos de metro: lo que sobra queda adentro de la jaula
  mallaSoga = largo => {
    const q = Math.max(1, Math.ceil(largo * 4));
    return malla('soga' + q, () => conColores(cajaB([0, -q / 8, 0], [0.02, q / 4, 0.02], 0.004, SOGA)));
  },
  mallaBoya = () =>
    malla('boya', () =>
      conColores(
        T.torno(
          [
            {
              perfil: [
                [-0.09, 0, 0],
                [-0.075, 0.06, 0],
                [-0.02, 0.1, 0],
                [0.02, 0.1, 1],
                [0.075, 0.065, 1],
                [0.1, 0.02, 1],
                [0.1, 0, 1],
              ],
            },
          ],
          ['#e8622c', '#f2ede2'],
          10,
        ),
      ),
    );
// ---------- cuánto y qué ----------
const colgada = m => {
    const [x, , z] = alMundo(m, 0, 0, TRAMPA.sale);
    return { x, z, fondo: AGUA.piso(x, z) };
  },
  hondura = (x, z) => (AGUA.costa(x, z) > 0 ? AGUA.nivel - AGUA.piso(x, z) : 0);
// red: la del barco. Mar adentro saca los más grandes: salir a pescar tiene que rendir más que lo que trabaja solo
function loQueCae(h, red) {
  const feo = window.CLIMA ? CLIMA.tormenta || 0 : 0,
    adentro = red ? clamp((h - 2.5) / 4, 0, 1) : 0, // cuán mar adentro
    // en lo hondo, los que nunca crecen casi no aparecen
    chico = clamp(1.15 - 0.17 * h, red ? 0.02 : 0.15, 1),
    l = [...T.PEZ.values()].filter(p => h >= p.hondo).map(p => [p, p.hay * (1 + (p.noche - 1) * NIGHT) * (1 + (p.feo - 1) * feo) * (p.vale * p.kg[1] < 1600 ? chico : 1) * ((p.vale * p.kg[1]) / 3000) ** adentro]);
  if (!l.length) return null;
  let r = Math.random() * l.reduce((s, q) => s + q[1], 0);
  const p = (l.find(q => (r -= q[1]) <= 0) || l[0])[0],
    k = Math.random() ** (red ? clamp(2.1 - 0.34 * h, 0.3, 2.1) : clamp(2.4 - 0.3 * h, 0.6, 2.1));
  return [p.id, num(p.kg[0] + (p.kg[1] - p.kg[0]) * k)];
}
// lo lleva quien creó la partida: a los demás les llega lo que hay adentro
function pescarSolas(horas) {
  if (!progresion() || visita() || !(horas > 0)) return;
  const van = {};
  for (const m of C.muebles()) {
    if (m.mueble !== TRAPS[1]) continue;
    let t = (CUENTA.tr[m.clave] || 0) / 100 + horas;
    const l = window.PESCA.adentro(m.clave),
      habia = l.length;
    while (t >= TRAMPA.cada) {
      const { x, z } = colgada(m),
        q = l.length < TRAMPA.n ? loQueCae(hondura(x, z)) : null;
      // llena, espera a que la vacíen
      if (!q || l.reduce((s, p) => s + p[1], 0) + q[1] > TRAMPA.kg) {
        t = TRAMPA.cada;
        break;
      }
      l.push(q);
      t -= TRAMPA.cada;
    }
    van[m.clave] = Math.round(t * 100);
    if (l.length > habia) window.PESCA.poner(m.clave, l);
  }
  CUENTA.tr = van;
}

// ---------- los muebles ----------
window.PESCA.llevar('trampa', { mueble: TRAPS[0], nombre: 'Trampa', radio: 0.4, enMano: deMano(() => [[mallaJaula()]], 0.55) });
mueble({ id: 'trampa', nombre: 'Trampa', caja: [-0.5, 0.5, 0, 0.5, -0.28, 0.28], usos: AGARRAR });
mueble({
  id: 'trampapuesta',
  nombre: 'Trampa',
  pasa: true,
  caja: [-0.16, 0.16, 0, 0.24, -0.12, 0.5],
  usos: [
    {
      texto: m => (!agachado() ? 'Levantar' : window.PESCA.adentro(m.clave).length ? 'Tiene pescados: vaciala primero' : T.manoLibre() ? 'Desenganchar' : 'Necesitás una mano libre'),
      hacer(m) {
        if (!agachado()) return window.PESCA.abrir(m);
        if (window.PESCA.adentro(m.clave).length || !T.manoLibre()) return suena('sordo', 0.5);
        const [a = 0, d = 0] = manos(),
          { x, z } = colgada(m);
        C.cambiar([[m.clave, null]]);
        T.mirarMuebles();
        AGUA.chapuzon(x, z, 0.2);
        suena('madera', 0.6);
        T.cambiarManos(casa, d ? [['trampa', claveNueva()], d] : [a, ['trampa', claveNueva()]]);
      },
    },
  ],
});
window.PESCA.guarda(TRAPS[1], { nombre: 'Trampa', kg: TRAMPA.kg, n: TRAMPA.n, suena: 'puerta', dura: [1e9, 1e9, 1e9, 1e9], soloSacar: true, hueco: { l: [], sale: 0 } });
PARTES[TRAPS[0]] = () => [[mallaJaula()]];
// ---------- dibujarlas todas juntas ----------
// Quietas, las que están en un mismo cuadrado de 16 metros son un solo objeto, con la jaula hecha de menos caras: cien pesan casi como diez.
// Cuando una se levanta se la borra de ahí adentro y se dibuja aparte, entera
const CUADRA = 16,
  // el motor deja de dibujar lo que queda atrás según la escala: así una cuadra entera no desaparece antes de tiempo
  ESC_T = 4,
  TINTE = [ALAMBRE, CANO, SOGA, '#6b4a30', '#e8622c', '#f2ede2'],
  GRUPOS = new Map(), // cuadra -> { firma, fijas, boyas, donde: clave -> [desde, hasta] de cada uno, sin: las borradas }
  LUGAR_T = new Map(); // clave -> dónde cuelga: no cambia
let paletaT = null;
const colgadaDe = m => {
  const f = [m.x, m.y, m.z, m.giro].join();
  let c = LUGAR_T.get(m.clave);
  if (!c || c.f !== f) LUGAR_T.set(m.clave, (c = { ...colgada(m), f }));
  return c;
};
// cajas y alambres de una trampa quieta. L: a dónde va cada triángulo
function trampaSimple(m, L, B) {
  const { fondo } = colgadaDe(m),
    y0 = fondo + 0.02 - m.y,
    techo = y0 + TRAMPA.alto + 0.1,
    W = 0.5,
    D = 0.28,
    H = TRAMPA.alto,
    S = TRAMPA.sale,
    cara = (l, c, a, b, d, e) => {
      for (const p of [a, b, d, a, d, e]) l.p.push(...alMundo(m, ...p));
      for (let i = 0; i < 6; i++) l.uv.push((TINTE.indexOf(c) + 0.5) / TINTE.length, 0.5);
    },
    caja = (l, c, x, y, z, w, h, d) => {
      const q = (a, b, e) => [x + (a * w) / 2, y + (b * h) / 2, z + (e * d) / 2];
      cara(l, c, q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1));
      cara(l, c, q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1));
      cara(l, c, q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1));
      cara(l, c, q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1));
      cara(l, c, q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1));
      cara(l, c, q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1));
    },
    // un alambre: una tira que se ve de los dos lados
    hilo = (a, b, g) => {
      const q = [a, b, b.map((e, i) => e + g[i]), a.map((e, i) => e + g[i])];
      cara(L, ALAMBRE, ...q);
      cara(L, ALAMBRE, q[1], q[0], q[3], q[2]);
    };
  // el gancho no se mueve nunca
  caja(L, '#6b4a30', 0, 0.03, 0, 0.24, 0.06, 0.16);
  caja(L, CANO, 0, 0.11, 0, 0.05, 0.12, 0.05);
  caja(L, CANO, 0, 0.15, 0, 0.2, 0.034, 0.045);
  caja(L, CANO, 0, 0.13, 0.33, 0.045, 0.04, 0.66);
  caja(L, SOGA, 0, 0.082, 0, 0.17, 0.045, 0.14);
  const desde = L.p.length / 3;
  for (const y of [0.015, H]) {
    for (const s of [-1, 1]) {
      caja(L, CANO, 0, y0 + y, S + s * D, 1, 0.026, 0.026);
      caja(L, CANO, s * W, y0 + y, S, 0.026, 0.026, 2 * D);
    }
    for (let i = 1; i < 10; i++) hilo([-W + i * 0.1, y0 + y, S - D], [-W + i * 0.1, y0 + y, S + D], [0.009, 0, 0]);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) caja(L, CANO, a * W, y0 + H / 2, S + b * D, 0.026, H, 0.026);
  for (const s of [-1, 1]) {
    for (let i = 1; i < 10; i++) hilo([-W + i * 0.1, y0, S + s * D], [-W + i * 0.1, y0 + H, S + s * D], [0.009, 0, 0]);
    for (let i = 1; i < 4; i++) hilo([-W, y0 + i * 0.11, S + s * D], [W, y0 + i * 0.11, S + s * D], [0, 0.009, 0]);
  }
  for (let i = 1; i < 6; i++) hilo([-W, y0, S - D + i * 0.093], [-W, y0 + H, S - D + i * 0.093], [0, 0, 0.009]);
  // la boca
  for (let i = 0; i < 8; i++) {
    const p = (k, r) => [0.42, y0 + H / 2 + Math.sin((k / 8) * Math.PI * 2) * r, S + Math.cos((k / 8) * Math.PI * 2) * r];
    cara(L, CANO, p(i, 0.15), p(i + 1, 0.15), p(i + 1, 0.11), p(i, 0.11));
    cara(L, CANO, p(i + 1, 0.15), p(i, 0.15), p(i, 0.11), p(i + 1, 0.11));
  }
  for (const s of [-1, 1]) caja(L, SOGA, s * 0.1, y0 + H + 0.05, S, 0.018, 0.1, 0.018);
  if (techo < 0.1) caja(L, SOGA, 0, (0.11 + techo) / 2, S, 0.02, 0.11 - techo, 0.02);
  const hasta = L.p.length / 3,
    b0 = B.p.length / 3;
  // la boya: el cero de este dibujo es la altura del agua
  if (techo + m.y < AGUA.nivel - 0.15) {
    const P = [
        [-0.09, 0.02],
        [-0.03, 0.095],
        [0.01, 0.1],
        [0.06, 0.08],
        [0.1, 0.02],
      ],
      v = (r, a) => [Math.cos((a / 7) * Math.PI * 2) * P[r][1], P[r][0] - m.y + 0.01, S + Math.sin((a / 7) * Math.PI * 2) * P[r][1]];
    for (let r = 0; r < 4; r++) for (let a = 0; a < 7; a++) cara(B, r < 2 ? '#e8622c' : '#f2ede2', v(r, a + 1), v(r, a), v(r + 1, a), v(r + 1, a + 1));
  }
  return { fijas: [desde, hasta], boyas: [b0, B.p.length / 3] };
}
// una malla que después se puede tocar de a pedazos
function mallaJunta(l, x, z) {
  if (!l.p.length) return null;
  const puntos = l.p.map((q, i) => (q - [x, 0, z][i % 3]) / ESC_T),
    malla = MOTOR.modelo({ puntos, uv: l.uv, imagen: paletaT });
  gl.bindVertexArray(malla.v);
  const b = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
  gl.bindVertexArray(null);
  return { c: MOTOR.cosa({ malla, x, y: 0, z, escala: ESC_T, sombra: false }), b, puntos };
}
function borrarJunta(j) {
  if (!j) return;
  j.c.quitar();
  gl.deleteBuffer(j.b);
  gl.deleteVertexArray(j.c.malla.v);
  gl.deleteTexture(j.c.malla.tx);
}
// esconder: todos sus puntos al mismo lugar. Cada punto son 44 bytes y los tres primeros números son dónde está
function taparTramo(j, [a, b], tapar) {
  if (!j || b <= a) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, j.b);
  const nada = new Float32Array(3);
  for (let i = a; i < b; i++) gl.bufferSubData(gl.ARRAY_BUFFER, i * 44, tapar ? nada : new Float32Array(j.puntos.slice(i * 3, i * 3 + 3)));
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
}
const LEVANTADA = new Set(); // las que hoy se dibujan aparte
let juntarT = 0;
function juntarTrampas(dt) {
  if ((juntarT -= dt) <= 0) {
    juntarT = 0.3;
    const hay = new Map(),
      [x, z] = lugarDe(casa);
    for (const m of DE_ACA)
      if (m.mueble === TRAPS[1] && Math.hypot(m.x - x, m.z - z) < 170) {
        const k = Math.floor(m.x / CUADRA) + '|' + Math.floor(m.z / CUADRA);
        hay.has(k) ? hay.get(k).push(m) : hay.set(k, [m]);
      }
    for (const [k, g] of GRUPOS)
      if (!hay.has(k)) {
        borrarJunta(g.fijas);
        borrarJunta(g.boyas);
        GRUPOS.delete(k);
      }
    for (const [k, l] of hay) {
      const firma = l.map(m => [m.clave, m.x, m.y, m.z, m.giro].join()).join('|'),
        era = GRUPOS.get(k);
      if (era?.firma === firma) continue;
      if (!paletaT) {
        paletaT = document.createElement('canvas');
        paletaT.width = TINTE.length * 4;
        paletaT.height = 4;
        const g = paletaT.getContext('2d');
        TINTE.forEach((c, i) => ((g.fillStyle = c), g.fillRect(i * 4, 0, 4, 4)));
      }
      const L = { p: [], uv: [] },
        B = { p: [], uv: [] },
        donde_ = new Map(l.map(m => [m.clave, trampaSimple(m, L, B)])),
        [cx, cz] = k.split('|').map(q => (+q + 0.5) * CUADRA);
      if (era) (borrarJunta(era.fijas), borrarJunta(era.boyas));
      GRUPOS.set(k, { firma, donde: donde_, fijas: mallaJunta(L, cx, cz), boyas: mallaJunta(B, cx, cz), sin: new Set() });
      // de a una cuadra por vuelta, para no trabar
      juntarT = 0;
      break;
    }
  }
  for (const g of GRUPOS.values()) {
    for (const [k, t] of g.donde) {
      const va = LEVANTADA.has(k);
      if (va === g.sin.has(k)) continue;
      taparTramo(g.fijas, t.fijas, va);
      taparTramo(g.boyas, t.boyas, va);
      va ? g.sin.add(k) : g.sin.delete(k);
    }
    // las boyas de una cuadra suben y bajan juntas, con el agua de ahí
    const c = g.boyas?.c;
    if (c) c.y = AGUA.altura(c.x, c.z) ?? AGUA.nivel;
  }
}
MOTOR.cuando('cuadro', juntarTrampas);
const SUBE = new Map(), // clave -> cuánto estaba levantada, para el chapuzón
  NADA_T = Array(7).fill(null);
PARTES[TRAPS[1]] = m => {
  const a = window.PESCA.abierto(m.clave),
    cerca = Math.hypot(m.x - casa.P.x - casa.WR.x, m.z - casa.P.z - casa.WR.z) < 9;
  a > 0 ? LEVANTADA.add(m.clave) : LEVANTADA.delete(m.clave);
  if (!(a > 0) && !cerca) return NADA_T;
  const k = a * a * (3 - 2 * a),
    { x, z, fondo } = colgadaDe(m),
    abajo = fondo + 0.02 - m.y,
    arriba = Math.max(abajo, -0.52),
    y = abajo + (arriba - abajo) * k,
    agua = (AGUA.altura(x, z) ?? AGUA.nivel) - m.y,
    antes = SUBE.get(m.clave) ?? y;
  if (antes < agua - 0.3 !== y < agua - 0.3) AGUA.chapuzon(x, z, 0.3);
  SUBE.set(m.clave, y);
  const techo = y + TRAMPA.alto + 0.1,
    // lo que se ve adentro: hasta cuatro
    adentro = window.PESCA.adentro(m.clave).slice(-4);
  return [
    a > 0 ? [mallaJaula(), 0, y, TRAMPA.sale] : null,
    a > 0 ? [mallaSoga(Math.max(0.05, 0.11 - techo)), 0, 0.11, TRAMPA.sale] : null,
    a > 0 && techo < agua - 0.15 ? [mallaBoya(), 0, agua + 0.01, TRAMPA.sale] : null,
    ...[0, 1, 2, 3].map(i => {
      const q = adentro[i],
        p = q && T.trozo(q[0], -0.5, 0.5);
      if (!p) return null;
      const e = Math.min(T.largoPez(q[0], q[1]), 0.86),
        // vivos: van y vienen apenas
        t = performance.now() / 1000 + i * 2.1;
      return [p.malla, Math.sin(t * 0.7) * 0.03, y + 0.05 + i * 0.09 - p.caja.y0 * e, TRAMPA.sale + (i % 2 ? 0.11 : -0.11) + Math.sin(t) * 0.015, (i % 2 ? Math.PI : 0) + Math.sin(t * 1.9) * 0.07, 0, e];
    }),
  ];
};

// ---------- engancharla ----------
// parado en un piso que esté arriba del agua, mirando al borde: ahí va
let PISOS = new Set(),
  pisosT = 0;
const llevaTrampa = () => [1, 0].find(i => manos()[i] && manos()[i][0] === 'trampa');
MOTOR.cuando('cuadro', dt => {
  if (llevaTrampa() === undefined) return void (pisosT = 0);
  if ((pisosT -= dt) > 0) return;
  pisosT = 0.6;
  PISOS = new Set();
  for (const [k] of JSON.parse(C.exportar())) if (k[0] === 's') PISOS.add(k.slice(2));
});
function bordeMirado(r) {
  const n = Math.round((r.y - 0.06) / 3),
    hay = (x, z) => PISOS.has(n + '|' + Math.floor(x) + '|' + Math.floor(z)),
    h = Math.hypot(r.F[0], r.F[2]);
  if (!hay(r.x, r.z) || h < 0.05) return null;
  const [dx, dz] = [r.F[0] / h, r.F[2] / h];
  let x = r.x,
    z = r.z;
  for (let s = 0; s < 2.6; s += 0.04) {
    const X = r.x + dx * s,
      Z = r.z + dz * s;
    if (hay(X, Z)) {
      x = X;
      z = Z;
      continue;
    }
    const porX = Math.floor(X) !== Math.floor(x) && (Math.floor(Z) === Math.floor(z) || !hay(X, z)),
      sg = Math.sign(porX ? dx : dz),
      b = porX ? (sg > 0 ? Math.floor(x) + 1 : Math.floor(x)) : sg > 0 ? Math.floor(z) + 1 : Math.floor(z),
      en = 0.14;
    return {
      t: s / h,
      n,
      x: num(porX ? b - sg * en : clamp(x, Math.floor(x) + 0.15, Math.floor(x) + 0.85)),
      z: num(porX ? clamp(z, Math.floor(z) + 0.15, Math.floor(z) + 0.85) : b - sg * en),
      g: porX ? (sg > 0 ? 2 : 6) : sg > 0 ? 0 : 4,
      ox: porX ? sg : 0,
      oz: porX ? 0 : sg,
    };
  }
  return null;
}
C.blancos.push(r => {
  const i = llevaTrampa();
  if (i === undefined || casa.paso || AGUA.nada(casa) || r.F[1] > -0.1) return null;
  const b = bordeMirado(r);
  if (!b) {
    // desde la arena, mirando al agua
    const h = Math.hypot(r.F[0], r.F[2]) || 1;
    return AGUA.costa(r.x + (r.F[0] / h) * 4, r.z + (r.F[2] / h) * 4) > 0 && AGUA.costa(r.x, r.z) > -12
      ? { t: 1.5, texto: 'Se engancha al borde de un piso arriba del agua', nombre: '', hacer: () => suena('sordo', 0.4) }
      : null;
  }
  const x = b.x + b.ox * TRAMPA.sale,
    z = b.z + b.oz * TRAMPA.sale,
    puestas = C.muebles().filter(m => m.mueble === TRAPS[1]),
    mal =
      hondura(x, z) < TRAMPA.hondo
        ? 'Acá está muy playo'
        : puestas.some(m => Math.hypot(m.x - b.x, m.z - b.z) < 1.15)
          ? 'Muy pegada a la otra'
          : '';
  return {
    t: b.t,
    margen: 1,
    texto: mal || 'Enganchar',
    nombre: mal ? '' : 'Trampa',
    hacer() {
      if (mal) return suena('sordo', 0.5);
      const k = claveNueva();
      if (C.cambiar([[k, [TRAPS[1], b.n, b.x, +r.y.toFixed(3), b.z, b.g, 0, 0, 0]]]) === false) return aviso('Acá no se puede', 2500);
      gastarMano(i);
      T.mirarMuebles();
      miraT = 0;
      suena('madera', 0.9);
      setTimeout(() => AGUA.chapuzon(x, z, 0.45), 260);
    },
  };
});
