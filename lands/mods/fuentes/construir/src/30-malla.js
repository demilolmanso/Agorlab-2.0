// ==================== 4. de la lista a los triángulos ====================
// ---------- una malla que se va llenando. Cada punto ocupa 32 bytes ----------
// marcas: 1 se corta con las paredes, 2 es la tapa del corte, 4 y 8 hay cuarto de cada lado, 16 la pared corre a lo largo de z,
// 32 se tiñe, 64 brilla, 128 es una pantalla. marcas2: 1 cara de adentro, 2 pulido
const VISTO = [0, 0, 0];
class Malla {
  constructor(puntos = 4096) {
    this.n = 0;
    this.dentro = this; // adónde va lo que solo se ve desde adentro
    this.pedir(puntos);
  }
  pedir(c) {
    const b = new ArrayBuffer(c * 32);
    if (this.b) new Uint8Array(b).set(new Uint8Array(this.b, 0, this.n * 32));
    this.b = b;
    this.c = c;
    this.F = new Float32Array(b);
    this.I = new Int8Array(b);
    this.U = new Uint8Array(b);
    this.S = new Int16Array(b);
  }
  punto(p, nx, ny, nz, capa, col, ao, m1, m2, u, v, luz) {
    if (this.n === this.c) this.pedir(this.c * 2);
    const i = this.n++,
      f = i * 8,
      b = i * 32;
    this.F[f] = p[0] - ORIGEN[0];
    this.F[f + 1] = p[1];
    this.F[f + 2] = p[2] - ORIGEN[1];
    this.I[b + 12] = nx * 127;
    this.I[b + 13] = ny * 127;
    this.I[b + 14] = nz * 127;
    this.U[b + 15] = capa;
    this.U[b + 16] = col[0];
    this.U[b + 17] = col[1];
    this.U[b + 18] = col[2];
    this.U[b + 19] = 255;
    this.U[b + 20] = ao * 255;
    this.U[b + 21] = m1;
    this.U[b + 22] = m2;
    this.U[b + 23] = 0;
    this.S[i * 16 + 12] = u * 256;
    this.S[i * 16 + 13] = v * 256;
    if (luz) for (let q = 0; q < 3; q++) this.U[b + 28 + q] = Math.min(255, luz[q] * 127);
    else this.U[b + 28] = this.U[b + 29] = this.U[b + 30] = 0;
    this.U[b + 31] = 0;
  }
  // un polígono plano. e: { capa, col, m1, m2, n (nivel), hab } ; uv(p) da dónde cae la textura; aos: uno por punto
  poli(ps, N, e, uv, aos) {
    // la textura se repite cada metro: se arranca de cerca de 0, así no hay costuras ni números enormes
    const U = ps.map(uv),
      u0 = Math.floor(Math.min(...U.map(q => q[0]))),
      v0 = Math.floor(Math.min(...U.map(q => q[1])));
    const deUna = p => {
          if (e.luzDe) return e.luzDe(p, N);
          const h = e.habDe ? e.habDe(p, N) : e.hab;
          // el piso de afuera ya tiene la luz del mapa
          if (!h && N[1] > 0.5 && p[1] < 0.6 && p[1] > -0.3) return null;
          return luzEn(e.n, h, p[0] + N[0] * 0.05, p[1] + N[1] * 0.05, p[2] + N[2] * 0.05, N[0], N[1], N[2], [0, 0, 0]);
        };
    let L = null;
    if (deUna) {
      let mx = 0,
        my = 0,
        mz = 0;
      for (const p of ps) (mx += p[0]), (my += p[1]), (mz += p[2]);
      (mx /= ps.length), (my /= ps.length), (mz /= ps.length);
      L = ps.map(p => {
        const X = mx - p[0],
          Y = my - p[1],
          Z = mz - p[2],
          k = Math.min(0.5, 0.14 / (Math.hypot(X, Y, Z) + 1e-6));
        VISTO[0] = p[0] + X * k + N[0] * 0.05;
        VISTO[1] = p[1] + Y * k + N[1] * 0.05;
        VISTO[2] = p[2] + Z * k + N[2] * 0.05;
        visto = VISTO;
        return deUna(p);
      });
      visto = null;
    }
    for (let i = 1; i < ps.length - 1; i++)
      for (const q of [0, i, i + 1]) {
        this.punto(ps[q], N[0], N[1], N[2], e.capa, e.col, aos ? aos[q] : e.ao ? e.ao(ps[q]) : 1, e.m1 || 0, e.m2 || 0, U[q][0] - u0, U[q][1] - v0, L && L[q]);
      }
  }
  caja(x0, x1, y0, y1, z0, z1, e) {
    const c = [
      [[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], p => [p[2], -p[1]]],
      [[-1, 0, 0], [[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], p => [p[2], -p[1]]],
      [[0, 1, 0], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], p => [p[0], p[2]]],
      [[0, -1, 0], [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], p => [p[0], p[2]]],
      [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], p => [p[0], -p[1]]],
      [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], p => [p[0], -p[1]]],
    ];
    const bx = ORIGEN[0],
      bz = ORIGEN[1];
    for (const [N, ps, uv] of c) this.poli(ps, N, e, p => uv([p[0] - bx, p[1], p[2] - bz]));
  }
}
const uvDe = (x, y) => [x, y];

// ---------- piezas ----------
const SUBE_MIN = 0.06, // menos que esto no llega a ser pared
  NEGRO = [30, 27, 25],
  CAL = [238, 233, 224];
// el dibujante de partes de una pared: B(u0, u1, y0, y1, w0, w1, color)
function lapizDe(M, V, n, x, z, d, giro, largo, tinte, marcas, base, defecto, parte = '') {
  const R = ropaDe(tinte),
    T0 = colorDe(tinte) || defecto,
    // de qué color y textura va cada parte
    como = (color, brilla) => {
      if (color === 'vidrio') return { capa: 255, col: rgb(R?.vidrio?.[0] || COLOR_VIDRIO) };
      const c = color[0] === 'c',
        q = R && ((c ? R[parte] || R[''] : R[color]) || null),
        f = q && q[1] ? acab('pared', q[1]) : null,
        base = c ? q?.[0] || T0 : q?.[0] || color,
        k = c ? +color.slice(1) || 1 : 1;
      return { capa: f && !brilla ? f.capa : 255, col: rgb(base).map(q => Math.min(255, q * k)) };
    };
  return (u0, u1, y0, y1, w0, w1, color, brilla) => {
    if (giro & 1) [w0, w1] = [-w1, -w0];
    if (giro & 2) [u0, u1] = [largo - u1, largo - u0];
    const vid = color === 'vidrio';
    const abierto = brilla === 'abierto';
    if (abierto) brilla = false;
    const e = { ...como(color, brilla), m1: marcas | (brilla ? 64 : 0), m2: 0, n, hab: 0 },
      T = vid ? V : M;
    // al vidrio no lo encandila la lámpara que tiene atrás: solo lo aclaran las de la calle
    if (vid) e.luzDe = (p, N) => luzSuelta(...p, ...N, [0, 0, 0], SUEL.get(tc(p[0]) + '|' + tc(p[2])) || []);
    // cada cara recibe la luz de su lado: la de afuera no se ilumina con lo que hay adentro
    if (!vid) {
      const c = Math.floor((d ? z : x) + (u0 + u1) / 2),
        A = d ? habitacion(n, x, c) : habitacion(n, c, z),
        B = d ? habitacion(n, x - 1, c) : habitacion(n, c, z - 1);
      e.habDe = (p, N) => {
        const nw = d ? N[0] : N[2];
        return Math.abs(nw) > 0.5 ? (nw > 0 ? A : B) : (d ? p[0] - x : p[2] - z) > 0 ? A : B;
      };
    }
    // sin tapas: sigue para arriba y no se tiene que ver dónde empieza
    if (abierto) {
      for (const [w, s] of [[w0, -1], [w1, 1]]) {
        const P = (u, y) => (d ? [x + w, base + y, z + u] : [x + u, base + y, z + w]);
        T.poli([P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1)], d ? [s, 0, 0] : [0, 0, s], e, p => uvDe(d ? p[2] : p[0], -p[1]));
      }
      return;
    }
    if (d) T.caja(x + w0, x + w1, base + y0, base + y1, z + u0, z + u1, e);
    else T.caja(x + u0, x + u1, base + y0, base + y1, z + w0, z + w1, e);
  };
}
// los cantos reciben la luz del cuarto que tienen adelante
const habAlFrente = n => (p, N) => habitacion(n, Math.floor(p[0] + N[0] * 0.3), Math.floor(p[2] + N[2] * 0.3));
// ¿ese metro de pared sigue para arriba hasta un techo inclinado?
function subeAlTecho(n, x, z, d) {
  for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) {
    if (t.n !== n || t.def.plano) continue;
    if (d ? x < t.x0 || x > t.x1 || z < t.z0 || z >= t.z1 : z < t.z0 || z > t.z1 || x < t.x0 || x >= t.x1) continue;
    const F = (t.forma ||= formaTecho(t)),
      y = (n + 1) * H + SUBE_MIN;
    if (esCasaT(t) || F.alto(x, z) > y || F.alto(d ? x : x + 1, d ? z + 1 : z) > y) return true;
  }
  return false;
}
// una pared de 1 m, con el hueco de su puerta o ventana y las esquinas a inglete
function pared(M, V, n, x, z, d, val, suelto) {
  const corta = cortaPared(n, x, z, d, suelto ? FANTASMA_T : undefined);
  if (corta) [M, V] = [bajoTecho(M, corta), bajoTecho(V, corta)];
  const def = PAREDES.get(val[0]) || PAREDES.get('entera'),
    N = NIV[n],
    base = n * H,
    A = d ? habitacion(n, x, z) : habitacion(n, x, z), // la celda de + x o + z empieza en el mismo punto
    B = d ? habitacion(n, x - 1, z) : habitacion(n, x, z - 1),
    m1 = def.cierra ? 1 | (A ? 4 : 0) | (B ? 8 : 0) | (d ? 16 : 0) : 0;
  if (def.dibujar) {
    const alza = n || N.piso.has(claveC(x, z)) ? altoDe(n) - n * H : 0,
      B = lapizDe(M, V, n, x, z, d, 0, 1, val[2], 0, base + alza, def.colores[0]),
      q = !suelto && def.cierra && N.hueco.get(claveP(x, z, d)),
      sigue = def.sube && !suelto && subeAlTecho(n, x, z, d),
      dibujar = sigue ? def.sube : def.dibujar,
      // la que sigue hasta el techo termina justo donde empieza la de arriba: encimadas, el vidrio doble se ve como una línea
      lim = def.cierra && n < 0 ? H - LOSA + 0.01 : sigue ? H - alza : 99;
    if (!q && lim > 9) return dibujar(B);
    // con una puerta o una ventana, lo que queda alrededor del hueco
    const [a, b, y0, y1] = q ? [...huecoDe(q.o).slice(0, 2).map(v => v - q.i), ...huecoDe(q.o).slice(2)] : [9, 9, 0, 0];
    return dibujar((u0, u1, h0, h1, ...r) => {
      h1 = Math.min(h1, lim);
      if (h1 - h0 < 0.005) return;
      if (!q || u1 <= a || u0 >= b || h1 <= y0 || h0 >= y1) return B(u0, u1, h0, h1, ...r);
      if (u0 < a - 0.005) B(u0, a, h0, h1, ...r);
      if (u1 > b + 0.005) B(b, u1, h0, h1, ...r);
      const l = Math.max(u0, a),
        m = Math.min(u1, b);
      if (h0 < y0 - 0.005) B(l, m, h0, y0, ...r);
      if (h1 > y1 + 0.005) B(l, m, y1, h1, ...r);
    });
  }
  const t = def.grosor / 2,
    // la de un sótano termina en su cielorraso: si llegara a la altura del pasto, se le vería el filo desde afuera
    alto = n < 0 ? Math.min(def.alto, H - LOSA + 0.01) : def.alto,
    hay = (X, Z, D) => {
      if (suelto) return false;
      const v = N.pared.get(claveP(X, Z, D)),
        q = v && PAREDES.get(v[0]);
      return !!q && !q.dibujar && q.alto >= alto;
    },
    ex = d ? x : x + 1,
    ez = d ? z + 1 : z,
    // en cada punta: ¿hay pared que dobla hacia un lado, hacia el otro, y una que sigue derecho?
    puntas = [
      [hay(x, z, 1 - d), d ? hay(x - 1, z, 0) : hay(x, z - 1, 1), d ? hay(x, z - 1, 1) : hay(x - 1, z, 0)],
      [hay(ex, ez, 1 - d), d ? hay(ex - 1, ez, 0) : hay(ex, ez - 1, 1), hay(ex, ez, d)],
    ],
    corre = (p, lado) => {
      const mismo = p[lado ? 1 : 0],
        otro = p[lado ? 0 : 1];
      return mismo ? t : p[2] ? 0 : otro ? -t : 0;
    },
    h = suelto ? null : N.hueco.get(claveP(x, z, d)),
    // el hueco, visto desde este metro de pared
    a = h ? (h.o.v[2] & 2 ? h.o.def.ancho - h.o.def.hueco[1] : h.o.def.hueco[0]) - h.i : 9,
    b = h ? (h.o.v[2] & 2 ? h.o.def.ancho - h.o.def.hueco[0] : h.o.def.hueco[1]) - h.i : 9,
    y0 = h ? h.o.def.hueco[2] : 0,
    y1 = h ? h.o.def.hueco[3] : 0,
    pt = (u, y, w) => (d ? [x + w, base + y, z + u] : [x + u, base + y, z + w]);
  const bordes = [];
  for (const lado of [0, 1]) {
    const u0 = corre(puntas[0], lado),
      u1 = 1 - corre(puntas[1], lado),
      w = lado ? -t : t,
      hab = lado ? B : A,
      f = acab('pared', val[lado ? 3 : 1]),
      N3 = d ? [lado ? -1 : 1, 0, 0] : [0, 0, lado ? -1 : 1],
      e = { capa: f.capa, col: rgb(val[lado ? 4 : 2] || f.colores[0]), m1: m1 | (f.luz ? 64 : 0), m2: hab ? 1 | (alto >= H && abiertoArriba(n, d ? (lado ? x - 1 : x) : x, d ? z : lado ? z - 1 : z) ? 32 : 0) : 4, n, hab },
      ao = u => (hab ? 1 - (puntas[0][lado] ? 0.26 * Math.max(0, 1 - u * 1.6) : 0) - (puntas[1][lado] ? 0.26 * Math.max(0, 1 - (1 - u) * 1.6) : 0) : 1),
      cara = (ua, ub, ya, yb) => {
        if (ub - ua < 0.001 || yb - ya < 0.001) return;
        // adentro va en franjas, a la misma altura en toda la pared: así la luz sigue pareja alrededor de puertas y ventanas
        if (hayLuz(hab, x, z)) for (const c of [0.6, 1.2, 1.7, 2.1, 2.35]) if (ya < c - 0.02 && yb > c + 0.02) return cara(ua, ub, ya, c), cara(ua, ub, c, yb);
        (hab ? M.dentro : M).poli(
          [pt(ua, ya, w), pt(ub, ya, w), pt(ub, yb, w), pt(ua, yb, w)],
          N3,
          e,
          p => uvDe(d ? p[2] : p[0], -p[1]),
          [ua, ub, ub, ua].map(ao),
        );
      };
    bordes.push([u0, u1]);
    if (h && b > u0 && a < u1) {
      const ha = Math.max(u0, a),
        hb = Math.min(u1, b);
      cara(u0, ha, 0, alto);
      cara(hb, u1, 0, alto);
      cara(ha, hb, 0, y0);
      cara(ha, hb, y1, alto);
    } else {
      // partida al medio, para que la luz de las lámparas y las esquinas se noten mejor
      const m = (u0 + u1) / 2;
      cara(u0, m, 0, alto);
      cara(m, u1, 0, alto);
    }
  }
  // w0, w1: de dónde a dónde del grosor
  const tapa = (y, e, ua = -9, ub = 9, w0 = -t, w1 = t) => {
    const [[a0, a1], [b0, b1]] = bordes.map(([p, q]) => [Math.max(p, ua), Math.min(q, ub)]);
    if (a1 - a0 < 0.001) return;
    const en = (a, b, w) => b + ((a - b) * (w + t)) / (2 * t);
    M.poli([pt(en(a0, b0, w1), y, w1), pt(en(a1, b1, w1), y, w1), pt(en(a1, b1, w0), y, w0), pt(en(a0, b0, w0), y, w0)], [0, 1, 0], e, p => uvDe(p[0], p[2]));
  };
  const blanco = { capa: 255, col: CAL, m1, m2: 0, n, hab: 0, habDe: suelto ? null : habAlFrente(n) },
    // los filos van con la pintura de la pared: entre afuera y adentro, la de afuera; si no, mitad de cada lado
    pintado = lado => {
      const f = acab('pared', val[lado ? 3 : 1]);
      return { ...blanco, capa: f.capa, col: rgb(val[lado ? 4 : 2] || f.colores[0]), m1: m1 | (f.luz ? 64 : 0) };
    },
    filos = !A !== !B ? [[-t, t, pintado(A ? 1 : 0)]] : [[0, t, pintado(0)], [-t, 0, pintado(1)]],
    filo = f => filos.forEach(q => f(...q));
  // apenas más abajo que el piso de arriba, así no se asoma en él
  filo((w0, w1, e) => tapa(alto >= H ? alto - 0.012 : alto, e, -9, 9, w0, w1));
  if (def.cierra) {
    const e = { ...blanco, col: NEGRO, m1: m1 | 2 };
    if (h && y0 < CORTE_Y) {
      tapa(CORTE_Y, e, -9, a);
      tapa(CORTE_Y, e, b, 9);
    } else tapa(CORTE_Y, e);
  }
  // los cantos: donde la pared termina, y el espesor del hueco
  const canto = (u, s, ya, yb) =>
    filo((w0, w1, e) => M.poli([pt(u, ya, w0), pt(u, yb, w0), pt(u, yb, w1), pt(u, ya, w1)], d ? [0, 0, s] : [s, 0, 0], e, p => uvDe(p[0] + p[2], -p[1])));
  if (!puntas[0].some(Boolean)) canto(0, -1, 0, alto);
  if (!puntas[1].some(Boolean)) canto(1, 1, 0, alto);
  if (h) {
    if (a >= 0 && a < 1) canto(a, 1, y0, y1);
    if (b > 0 && b <= 1) canto(b, -1, y0, y1);
    const ha = Math.max(0, a),
      hb = Math.min(1, b);
    if (hb > ha) {
      if (y0) filo((w0, w1, e) => M.poli([pt(ha, y0, w1), pt(hb, y0, w1), pt(hb, y0, w0), pt(ha, y0, w0)], [0, 1, 0], e, p => uvDe(p[0], p[2])));
      filo((w0, w1, e) => M.poli([pt(ha, y1, w1), pt(hb, y1, w1), pt(hb, y1, w0), pt(ha, y1, w0)], [0, -1, 0], e, p => uvDe(p[0], p[2])));
    }
  }
}
function abertura(M, V, o) {
  const N = NIV[o.n],
    A = habitacion(o.n, o.x, o.z),
    B = o.d ? habitacion(o.n, o.x - 1, o.z) : habitacion(o.n, o.x, o.z - 1);
  o.marcas = 1 | (A ? 4 : 0) | (B ? 8 : 0) | (o.d ? 16 : 0);
  if (o.def.dibujar) o.def.dibujar(lapizDe(M, V, o.n, o.x, o.z, o.d, o.v[2], o.def.ancho, o.v[1], o.marcas, o.n * H, o.def.colores[0]));
}
function baldosa(M, n, x, z, q, suelto) {
  if (q.f === 'cristal') return vidrioPiso(M, suelto ? null : MOLDES.vidrio, n, x, z, q, suelto);
  if (!n && MAR && bajoCelda(x, z) < -0.08 && enPlaya(x + 0.5, z + 0.5)) panza(M, x, z, suelto);
  const N = NIV[n],
    y = altoDe(n),
    f = acab(q.solo ? 'techo' : 'piso', q.f),
    hab = suelto ? 0 : habitacion(n, x, z),
    col = rgb(q.c || f.colores[0]),
    p = (X, Z) => !suelto && [claveP(X, Z, 0), claveP(X, Z, 1), claveP(X - 1, Z, 0), claveP(X, Z - 1, 1)].some(k => N.pared.has(k) && cierraDe(N.pared.get(k))),
    ao = (X, Z) => (hab && p(X, Z) ? 0.74 : 1),
    e = { capa: f.capa, col, m1: f.luz ? 64 : 0, m2: (hab ? 1 : 0) | 2, n, hab },
    P = (a, b, Y = y) => [x + a, Y, z + b],
    uv = q => uvDe(q[0], q[2]);
  // abajo de una abertura sin puerta, el piso de los dos cuartos se junta: ahí va la luz promedio, para que no se vea un corte
  const abierta = (X, Z, d) => {
    const o = N.hueco.get(claveP(X, Z, d));
    return !!o && o.o.def.pasa && !o.o.def.hojas.length;
  };
  if (hab && N.hueco.size)
    e.luzDe = (p, V) => {
      const [X, Z] = [p[0], p[2]],
        medio = (d, a, b) => (b % 1 ? abierta(d ? a : Math.floor(b), d ? Math.floor(b) : a, d) : abierta(d ? a : b, d ? b : a, d) && abierta(d ? a : b - 1, d ? b - 1 : a, d)),
        de = h => luzEn(n, h, X, p[1] + 0.05, Z, V[0], V[1], V[2], [0, 0, 0]),
        L = de(hab);
      let otro = 0;
      if (X % 1 === 0 && medio(1, X, Z)) otro = habitacion(n, X === x ? x - 1 : x + 1, z);
      else if (Z % 1 === 0 && medio(0, Z, X)) otro = habitacion(n, x, Z === z ? z - 1 : z + 1);
      if (!otro || otro === hab) return L;
      const B = de(otro);
      return L.map((v, i) => (v + B[i]) / 2);
    };
  // en cuatro, así la sombrita de las paredes queda pegada al borde
  for (const [a, b] of [
    [0, 0],
    [0.5, 0],
    [0, 0.5],
    [0.5, 0.5],
  ])
    (hab ? M.dentro : M).poli(
      [P(a, b), P(a, b + 0.5), P(a + 0.5, b + 0.5), P(a + 0.5, b)],
      [0, 1, 0],
      e,
      uv,
      [
        [a, b],
        [a, b + 0.5],
        [a + 0.5, b + 0.5],
        [a + 0.5, b],
      ].map(([u, v]) => (u % 1 || v % 1 ? (hab && (u % 1 ? muroA(N, x, z + v, 0) : muroA(N, x + u, z, 1)) ? 0.78 : 1) : ao(x + u, z + v))),
    );
  // los cantos, solo donde el piso termina
  const falta = (X, Z) => {
      const c = claveC(X, Z);
      // en la planta baja y en los sótanos, el canto se ve únicamente en el hueco de una escalera
      return !N.piso.has(c) && (n > 0 || !n || N.agujero.has(c));
    },
    bajo = (X, Z) => (n ? y - LOSA : N.agujero.has(claveC(X, Z)) ? -LOSA : 0),
    el = { capa: 255, col: n ? CAL : col.map(q => q * 0.7), m1: 0, m2: 0, n, hab: 0, habDe: suelto ? null : habAlFrente(n) };
  if (falta(x, z - 1)) M.poli([P(1, 0, bajo(x, z - 1)), P(0, 0, bajo(x, z - 1)), P(0, 0), P(1, 0)], [0, 0, -1], el, uv);
  if (falta(x, z + 1)) M.poli([P(0, 1, bajo(x, z + 1)), P(1, 1, bajo(x, z + 1)), P(1, 1), P(0, 1)], [0, 0, 1], el, uv);
  if (falta(x - 1, z)) M.poli([P(0, 0, bajo(x - 1, z)), P(0, 1, bajo(x - 1, z)), P(0, 1), P(0, 0)], [-1, 0, 0], el, uv);
  if (falta(x + 1, z)) M.poli([P(1, 1, bajo(x + 1, z)), P(1, 0, bajo(x + 1, z)), P(1, 0), P(1, 1)], [1, 0, 0], el, uv);
}
// el cielorraso de una celda: la cara de abajo de la losa que tiene arriba
function cielorraso(M, n, x, z) {
  const y = (n + 1) * H - LOSA,
    h = habitacion(n, x, z),
    v = NIV[n].cielo.get(claveC(x, z)),
    a = v ? acab('pared', v[0]) : n < 0 && !h ? acab('piso', 'tierra') : null,
    e = { capa: a ? a.capa : hojaCielo, col: a ? rgb((v && v[1]) || a.colores[0]) : CAL, m1: a && a.luz ? 64 : 0, m2: h ? 1 : 0, n, hab: h };
  M.poli([[x, y, z + 1], [x, y, z], [x + 1, y, z], [x + 1, y, z + 1]], [0, -1, 0], e, p => uvDe(p[0], p[2]));
}
// bajo tierra, donde se cavó y no hay pared se ve la tierra; también atrás de una ventana o de una pared baja
function tierraDe(M, n, x, z) {
  const N = NIV[n],
    f = acab('piso', 'tierra'),
    e = { capa: f.capa, col: rgb(f.colores[0]), m1: 0, m2: 1, n, hab: habitacion(n, x, z) },
    y0 = n * H,
    y1 = (n + 1) * H - LOSA + 0.01;
  for (const [dx, dz] of RUMBO) {
    if (!maciza(n, x + dx, z + dz)) continue;
    const k = dx ? claveP(dx > 0 ? x + 1 : x, z, 1) : claveP(x, dz > 0 ? z + 1 : z, 0),
      v = N.pared.get(k);
    if (v && cierraDe(v) && !N.hueco.has(k)) continue;
    // con pared adelante, la tierra queda del otro lado
    const c = (dx ? (dx > 0 ? x + 1 : x) : dz > 0 ? z + 1 : z) + (v && cierraDe(v) ? (dx + dz) * (GRUESO / 2 + 0.01) : 0),
      P = (u, y) => (dx ? [c, y, z + u] : [x + u, y, c]);
    for (const [a, b] of [
      [y0, y0 + 1.2],
      [y0 + 1.2, y0 + 2.1],
      [y0 + 2.1, y1],
    ])
      M.poli([P(0, a), P(1, a), P(1, b), P(0, b)], [-dx, 0, -dz], e, p => uvDe(dx ? p[2] : p[0], -p[1]));
  }
}
// el borde de tierra alrededor del hueco por donde se baja, cuando sale al pasto
function brocal(M, x, z) {
  const N = NIV[0],
    f = acab('piso', 'tierra'),
    e = { capa: f.capa, col: rgb(f.colores[0]), m1: 0, m2: 0, n: 0, hab: 0 };
  for (const [dx, dz] of RUMBO) {
    const c = claveC(x + dx, z + dz);
    if (N.agujero.has(c) || N.piso.has(c)) continue;
    const q = dx ? (dx > 0 ? x + 1 : x) : dz > 0 ? z + 1 : z,
      P = (u, y) => (dx ? [q, y, z + u] : [x + u, y, q]);
    M.poli([P(0, -LOSA), P(1, -LOSA), P(1, 0.01), P(0, 0.01)], [-dx, 0, -dz], e, p => uvDe(dx ? p[2] : p[0], -p[1]));
  }
}
const muroA = (N, x, z, d) => {
  const v = N.pared.get(claveP(x, z, d));
  return !!v && cierraDe(v);
};
const hojaCielo = acab('pared', 'liso').capa;
const ESCALONES = 14;
// la escalera de al lado, si sube igual y a la par: entonces son una sola, más ancha. s: -1 o 1
function escaleraAlLado(k, s) {
  const [, n, x, z] = partir(k),
    dir = DATOS.get(k)[0] & 3,
    q = RUMBO[dir][0] ? `e|${n}|${x}|${z + s}` : `e|${n}|${x + s}|${z}`,
    w = DATOS.get(q);
  return w && (w[0] & 3) === dir ? q : null;
}
function escaleraEntera(k) {
  const l = [k];
  for (const s of [-1, 1]) for (let q = escaleraAlLado(k, s); q; q = escaleraAlLado(q, s)) l.push(q);
  return l;
}
function escalera(M, n, x, z, v) {
  const [dx, dz] = RUMBO[v[0] & 3],
    f = acab('piso', v[1]),
    y0 = altoDe(n),
    y1 = altoDe(n + 1),
    e = { capa: f.capa, col: rgb(v[2] || f.colores[0]), m1: 0, m2: 0, n, hab: habitacion(n, x, z) },
    lado = v[3] ? { ...e, capa: acab('pared', v[3]).capa, col: rgb(v[4] || acab('pared', v[3]).colores[0]) } : { ...e, capa: 255, col: CAL },
    junta = s => {
      const w = DATOS.get(`e|${n}|${x + (dx ? 0 : s)}|${z + (dx ? s : 0)}`);
      return !!w && (w[0] & 3) === (v[0] & 3);
    },
    // pegada a otra que sube igual, llega hasta ella sin dejar rendija
    [ja, jb] = [junta(-1), junta(1)],
    // a lo largo (0 a 4) y a lo ancho (0 a 1)
    caja = (a, b, ya, yb, c, d, q) => {
      const X = [dx > 0 ? x + a : dx < 0 ? x + 1 - b : x + c, dx > 0 ? x + b : dx < 0 ? x + 1 - a : x + d],
        Z = [dz > 0 ? z + a : dz < 0 ? z + 1 - b : z + c, dz > 0 ? z + b : dz < 0 ? z + 1 - a : z + d];
      M.caja(X[0], X[1], ya, yb, Z[0], Z[1], q);
    };
  // abajo la alumbran las lámparas de su piso y arriba las del otro: en cada punta queda igual que el piso que toca
  const arriba = p => {
    // recién en el último metro: desde abajo se la sigue viendo iluminada por la lámpara de abajo
    const t = clamp(((p[1] - y0) / (y1 - y0 - 0.05) - 0.62) / 0.38, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const luz = cuanto => (p, N) => {
    const t = arriba(p) * cuanto,
      q = [p[0] + N[0] * 0.05, p[1] + N[1] * 0.05, p[2] + N[2] * 0.05],
      cx = clamp(Math.floor(p[0]), Math.min(x, x + dx * 3), Math.max(x, x + dx * 3)),
      cz = clamp(Math.floor(p[2]), Math.min(z, z + dz * 3), Math.max(z, z + dz * 3)),
      A = luzEn(n, habitacion(n, cx, cz), ...q, ...N, [0, 0, 0]),
      B = luzEn(n + 1, habitacion(n + 1, cx, cz), ...q, ...N, [0, 0, 0]);
    return A.map((v, i) => v + (B[i] - v) * t);
  };
  e.luzDe = luz(1);
  lado.luzDe = luz(0.5);
  // la sombrita de las paredes que tiene pegadas
  e.ao = p => {
    const c = dx ? p[2] - z : p[0] - x,
      s = c < 0.1 ? 0 : c > 0.9 ? 1 : -1;
    if (s < 0) return 1;
    const l = clamp(Math.floor(dx ? p[0] : p[2]), dx ? Math.min(x, x + dx * 3) : Math.min(z, z + dz * 3), dx ? Math.max(x, x + dx * 3) : Math.max(z, z + dz * 3));
    return muroA(NIV[arriba(p) > 0.5 ? n + 1 : n], dx ? l : x + s, dx ? z + s : l, dx ? 0 : 1) ? 0.76 : 1;
  };
  for (let i = 0; i < ESCALONES; i++) {
    const a = (i * 4) / ESCALONES,
      y = y0 + ((i + 1) * (y1 - y0)) / ESCALONES,
      paso = 4 / ESCALONES;
    // en dos mitades, como el piso: así la sombrita de la pared de al lado queda igual que en él
    for (const [c, d] of [
      [ja ? 0 : 0.03, 0.5],
      [0.5, jb ? 1 : 0.97],
    ])
      caja(a - 0.03, a + paso, y - 0.045, y, c, d, e);
    caja(a, a + paso, Math.max(n * H, y - 0.5), y - 0.045, ja ? 0 : 0.07, jb ? 1 : 0.93, lado);
  }
}
// la barandita del hueco de la escalera, en el piso de arriba: en todos los bordes menos por donde se sale
// y donde sigue el hueco de otra: ahí no hay piso para ninguno de los dos lados
function bordesHueco(e) {
  const [dx, dz] = RUMBO[e.v[0] & 3],
    l = [];
  for (let i = 0; i < 4; i++) {
    const x = e.x + dx * i,
      z = e.z + dz * i;
    if (dx) l.push([x, z, 0], [x, z + 1, 0]);
    else l.push([x, z, 1], [x + 1, z, 1]);
  }
  l.push(dx > 0 ? [e.x, e.z, 1] : dx < 0 ? [e.x + 1, e.z, 1] : dz > 0 ? [e.x, e.z, 0] : [e.x, e.z + 1, 0]);
  if (e.borde) return e.borde;
  const A = NIV[e.n + 1].agujero;
  return (e.borde = l.filter(([x, z, d]) => !NIV[e.n + 1].pared.has(claveP(x, z, d)) && !(A.has(claveC(x, z)) && A.has(d ? claveC(x - 1, z) : claveC(x, z - 1)))));
}
const restar3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
// el techo, en su lugar: { caras en el mundo, alto(x, z) }
// apoyado en el piso: las paredes de abajo se cortan con la pendiente
const esCasaT = t => !!(t.v[3] & 4) && !!t.def.hastiales;
// el que recorta la pared de ese metro, si hay
let FANTASMA_T = null; // el que se está por poner
function cortaPared(n, x, z, d, solo) {
  for (const t of solo === undefined ? TECHOS_C.get(tc(x) + '|' + tc(z)) || [] : solo ? [solo] : []) if (t.n === n && esCasaT(t) && (d ? x >= t.x0 && x <= t.x1 && z >= t.z0 && z < t.z1 : z >= t.z0 && z <= t.z1 && x >= t.x0 && x < t.x1)) return t;
  return null;
}
// la misma malla, pero lo que se le ponga queda cortado por abajo del techo
function bajoTecho(M, t) {
  if (!t.planos)
    t.planos = (t.forma ||= formaTecho(t)).caras.map(c => {
      const N = cruz(restar3(c[1], c[0]), restar3(c[2], c[0]));
      return p => c[0][1] - (N[0] * (p[0] - c[0][0]) + N[2] * (p[2] - c[0][2])) / N[1] + 0.03 - p[1];
    });
  const o = Object.create(M);
  o.poli = (ps, N, e, uv, aos) => {
    let p = aos ? ps.map((q, i) => [q[0], q[1], q[2], aos[i]]) : ps;
    for (const f of t.planos) if (p.length > 2) p = recorta(p, f);
    if (p.length > 2) M.poli(p, N, e, uv, aos && p.map(q => q[3]));
  };
  if (M.dentro !== M) o.dentro = bajoTecho(M.dentro, t);
  else o.dentro = o;
  return o;
}
function formaTecho(t) {
  const g = t.v[3] & 1,
    vuelta = t.v[3] & 2,
    pl = t.def.plano,
    al = pl ? 0 : ALERO,
    a = t.x1 - t.x0 + al * 2,
    b = t.z1 - t.z0 + al * 2,
    p = t.v[4],
    y = (t.n + (esCasaT(t) ? 0 : 1)) * H - al * p * (t.def.id === 'agua1' ? 0.6 : 1) * (pl ? 0 : 1) + 0.02,
    f = g ? t.def.forma(b, a, p) : t.def.forma(a, b, p),
    aca = ([u, h, w]) => {
      if (vuelta) [u, w] = g ? [b - u, a - w] : [a - u, b - w];
      return g ? [t.x0 - al + w, y + h, t.z0 - al + u] : [t.x0 - al + u, y + h, t.z0 - al + w];
    };
  return {
    y,
    caras: f.caras.map(c => c.map(aca)),
    alto: (x, z) => {
      let u = x - t.x0 + al,
        w = z - t.z0 + al;
      if (u < 0 || w < 0 || u > a || w > b) return null;
      if (g) [u, w] = [w, u];
      if (vuelta) [u, w] = g ? [b - u, a - w] : [a - u, b - w];
      return y + f.alto(u, w);
    },
  };
}
// recorta un polígono plano con lo que diga f: queda donde da 0 o más
function recorta(ps, f) {
  const r = [];
  ps.forEach((p, i) => {
    const q = ps[(i + 1) % ps.length],
      a = f(p),
      b = f(q);
    if (a >= 0) r.push(p);
    if (a >= 0 !== b >= 0) r.push(p.map((v, k) => v + ((q[k] - v) * a) / (a - b)));
  });
  return r;
}
// C: la parte de adentro, la que se ve parado en el cuarto
function techo(M, t, suelto, V = M, C = M) {
  const f = acab('techo', t.v[1]),
    col = rgb(t.v[2] || f.colores[0]),
    F = (t.forma ||= formaTecho(t)),
    e = { capa: f.capa, col, m1: 0, m2: 4, n: t.n, hab: 0 },
    pb = t.v[5] && acab('pared', t.v[5]),
    b = pb ? { ...e, capa: pb.capa, col: rgb(t.v[6] || pb.colores[0]), m1: pb.luz ? 64 : 0 } : { ...e, capa: hojaCielo, col: [206, 196, 180] },
    canto = { ...e, capa: 255, col: col.map(q => q * 0.62) },
    G = 0.13;
  // el alero no se mete adentro del cuarto de al lado
  const tapado_ = (x, z) => {
      if (suelto || (x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1)) return false;
      const o = abiertoArriba(t.n, Math.floor(x), Math.floor(z));
      return !!o && o.k !== t.k && (o.forma ||= formaTecho(o)).alto(x, z) > (F.alto(x, z) ?? 0);
    },
    vecinos = !suelto && (() => {
      for (let x = t.x0; x < t.x1; x++) if (aguasEn(t.n, x, t.z0 - 1) || aguasEn(t.n, x, t.z1)) return true;
      for (let z = t.z0; z < t.z1; z++) if (aguasEn(t.n, t.x0 - 1, z) || aguasEn(t.n, t.x1, z)) return true;
      return false;
    })();
  for (const c of F.caras) {
    let N = norm(cruz(restar3(c[1], c[0]), restar3(c[2], c[0])));
    if (N[1] < 0) N = N.map(q => -q);
    // la textura baja por la pendiente: u a lo largo del borde de abajo, v hacia arriba
    const U = norm(restar3(c[1], c[0])),
      W = cruz(N, U),
      uv = p => {
        const q = restar3(p, c[0]);
        return [dot(q, U), dot(q, W) * (W[1] > 0 ? -1 : 1)];
      },
      arriba = c.map(p => [p[0], p[1] + G, p[2]]);
    // por abajo: sobre un cuarto va metro por metro, con la luz del cuarto; el alero, con la de afuera
    const xs = c.map(p => p[0]),
      zs = c.map(p => p[2]),
      N_ = N.map(q => -q);
    let adentro = false;
    const celdas = [];
    if (!suelto)
      for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++)
        for (let z = Math.floor(Math.min(...zs)); z < Math.max(...zs); z++) {
          const h = x >= t.x0 && x < t.x1 && z >= t.z0 && z < t.z1 && abiertoArriba(t.n, x, z) ? habitacion(t.n, x, z) : 0;
          adentro ||= !!h;
          celdas.push([x, z, h]);
        }
    if (!vecinos) M.poli(arriba, N, e, uv);
    if (!adentro && !vecinos) M.poli(c, N_, b, uv);
    else
      for (const [x, z, h] of celdas) {
        let p = c;
        for (const f of [q => q[0] - x, q => x + 1 - q[0], q => q[2] - z, q => z + 1 - q[2]]) if (p.length) p = recorta(p, f);
        if (p.length < 3) continue;
        if (vecinos) {
          const n = p.length;
          if (tapado_(p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[2], 0) / n)) continue;
          M.poli(p.map(q => [q[0], q[1] + G, q[2]]), N, e, uv);
        }
        (h ? C : M).poli(p, N_, h ? { ...b, hab: h, m2: 1, ...(pb ? {} : { col: CAL }) } : b, uv);
      }
    c.forEach((p, i) => {
      const q = c[(i + 1) % c.length];
      // el canto se ve solo en el alero y en las puntas
      const n3 = norm(cruz([0, 1, 0], restar3(q, p)));
      const de = vecinos ? Math.max(1, Math.ceil(Math.hypot(...restar3(q, p)) * 2)) : 1,
        en = i => p.map((v, k) => v + ((q[k] - v) * i) / de);
      for (let i = 0; i < de; i++) {
        const [a, b, m] = [en(i), en(i + 1), en(i + 0.5)];
        if (!vecinos || !tapado_(m[0] + (m[0] <= t.x0 ? 0.01 : m[0] >= t.x1 ? -0.01 : 0), m[2] + (m[2] <= t.z0 ? 0.01 : m[2] >= t.z1 ? -0.01 : 0))) M.poli([a, b, [b[0], b[1] + G, b[2]], [a[0], a[1] + G, a[2]]], n3, canto, uv);
      }
    });
  }
  // el pedazo de pared que queda abajo de las aguas: sigue lo que tenga abajo, metro por metro, con su pintura, su textura y su material
  const paredDe = (fijo, q, enX) => {
      const w = suelto ? null : NIV[t.n].pared.get(enX ? claveP(fijo, q, 1) : claveP(q, fijo, 0));
      return w && cierraDe(w) ? w : null;
    },
    // la de ese metro; si ahí no hay, la más cercana de ese lado
    laDe = (fijo, q, enX) => {
      const [desde, hasta] = enX ? [t.z0, t.z1] : [t.x0, t.x1];
      for (let i = 0; i < hasta - desde; i++)
        for (const e of [q - i, q + i]) {
          const w = e >= desde && e < hasta && paredDe(fijo, e, enX);
          if (w) return w;
        }
      return null;
    },
    ep = { capa: acab('pared', 'revoque').capa, col: rgb(acab('pared', 'revoque').colores[0]), m1: 0, m2: 4, n: t.n, hab: 0 },
    // cómo va una cara. mas: la que mira para +
    pinta = (w, mas) => {
      if (!w) return ep;
      const def = PAREDES.get(w[0]);
      if (def?.dibujar) return { ...ep, capa: 255, col: rgb(colorDe(w[2]) || def.colores[0]) };
      const a = acab('pared', w[mas ? 1 : 3]);
      return { ...ep, capa: a.capa, col: rgb(w[mas ? 2 : 4] || a.colores[0]), m1: a.luz ? 64 : 0 };
    };
  // vidriada: el vidrio, los parantes y la viga siguen hasta el techo
  const casa = esCasaT(t);
  // base: desde dónde, en cada punto
  const vidriera = (w, fijo, q, enX, alto, base) => {
    const def = PAREDES.get(w[0]),
      R = ropaDe(w[2]),
      c = R?.[''],
      viga = { ...ep, m2: 0, capa: c && c[1] ? acab('pared', c[1]).capa : 255, col: rgb(c?.[0] || colorDe(w[2]) || def.colores[0]) },
      vid = { capa: 255, col: rgb(R?.vidrio?.[0] || COLOR_VIDRIO), m1: 1, m2: 0, n: t.n, hab: 0, luzDe: (p, N) => luzSuelta(...p, ...N, [0, 0, 0], SUEL.get(tc(p[0]) + '|' + tc(p[2])) || []) },
      P = (k, y, l) => (enX ? [fijo + l, y, k] : [k, y, fijo + l]),
      uv = p => uvDe(enX ? p[2] : p[0], -p[1]),
      N = s => (enX ? [s, 0, 0] : [0, 0, s]);
    for (let k = q; k < q + 0.99; k += 0.25) {
      const y0 = base(k),
        y1 = base(k + 0.25),
        A = casa ? alto(k) : Math.max(y0, alto(k)),
        B = casa ? alto(k + 0.25) : Math.max(y1, alto(k + 0.25)),
        a = Math.max(y0, A - 0.1),
        b = Math.max(y1, B - 0.1);
      if (casa ? Math.max(A, B) < t.n * H + 0.34 : A <= y0 + 0.04 && B <= y1 + 0.04 && y0 > (t.n + 1) * H + 0.01) continue;
      for (const s of [-1, 1]) {
        if (a > y0 + 0.001 || b > y1 + 0.001) V.poli([P(k, y0, s * 0.02), P(k + 0.25, y1, s * 0.02), P(k + 0.25, b, s * 0.02), P(k, a, s * 0.02)], N(s), vid, uv);
        M.poli([P(k, A - 0.34, s * 0.06), P(k + 0.25, B - 0.34, s * 0.06), P(k + 0.25, B, s * 0.06), P(k, A, s * 0.06)], N(s), viga, uv);
      }
      M.poli([P(k, A - 0.34, -0.06), P(k + 0.25, B - 0.34, -0.06), P(k + 0.25, B - 0.34, 0.06), P(k, A - 0.34, 0.06)], [0, -1, 0], viga, uv);
    }
    for (const k of [q, q + 1]) {
      const y = alto(k) - 0.05,
        y0 = base(k);
      if (y > y0 + 0.05) enX ? M.caja(fijo - 0.05, fijo + 0.05, y0, y, k - 0.035, k + 0.035, viga) : M.caja(k - 0.035, k + 0.035, y0, y, fijo - 0.05, fijo + 0.05, viga);
    }
  };
  // la altura de otro techo que pasa por ahí: donde se juntan dos, uno sube desde el otro
  const otro = (x, z) => {
    let y = 0;
    for (const o of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) if (o !== t && o.k !== t.k && o.n === t.n && !o.def.plano && x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1) y = Math.max(y, (o.forma ||= formaTecho(o)).alto(x, z) ?? 0);
    return y;
  };
  // tabique: una pared de adentro, que sube solo donde está
  const muro = (fijo, desde, hasta, enX, tabique) => {
    const paso = 0.25,
      g = GRUESO / 2,
      y0 = (t.n + 1) * H,
      alto = k => (F.alto(...(enX ? [fijo, k] : [k, fijo])) ?? y0) + 0.03,
      afuera = tabique ? 0 : fijo === (enX ? t.x0 : t.z0) ? -1 : 1,
      cuarto = (m, s) => habitacion(t.n, ...(enX ? [s > 0 ? fijo : fijo - 1, m] : [m, s > 0 ? fijo : fijo - 1]));
    for (let m = desde; m < hasta; m++) {
      const propia = paredDe(fijo, m, enX);
      // apoyado en el piso, sin pared queda abierto
      if ((tabique || casa) && !propia) continue;
      if (alto(m) <= y0 + 0.001 && alto(m + 1) <= y0 + 0.001 && alto(m + 0.5) <= y0 + 0.001 && !(casa && PAREDES.get(propia[0])?.sube)) continue;
      const w = propia || laDe(fijo, m, enX),
        // sin pared abajo y con otro techo al lado, se tapa solo el escalón entre los dos
        // arranca adentro de su espesor: si naciera justo en el borde, los pies asomarían por el cielorraso como una rayita
        base = propia || suelto ? () => y0 : k => {
          const y = otro(...(enX ? [fijo, k] : [k, fijo]));
          return y > y0 - 0.001 ? y + 0.07 : y0;
        };
      if (w && PAREDES.get(w[0])?.sube) {
        if (casa || Math.max(alto(m), alto(m + 1)) - 0.03 > y0 + SUBE_MIN) vidriera(w, fijo, m, enX, alto, base);
        continue;
      }
      for (const s of [-1, 1]) {
        // cada cara lleva la luz del lado que mira, como la pared que tiene abajo
        const hab = suelto ? 0 : cuarto(m, s),
          e = hab ? { ...pinta(w, s > 0), hab, m2: 1 | 32 } : pinta(w, s > 0),
          // en las puntas llega justo hasta la esquina de la pared de abajo
          mas = tabique ? 0 : s === afuera ? g : -g,
          // la sombrita de los rincones, igual que abajo
          ao = k => (hab && !tabique ? 1 - 0.26 * (Math.max(0, 1 - (k - desde) * 1.6) + Math.max(0, 1 - (hasta - k) * 1.6)) : 1);
        for (let q = m; q < m + 0.99; q += paso) {
          const a = q === desde ? q - mas : q,
            b = q + paso > hasta - 0.01 ? hasta + mas : q + paso,
            c = fijo + s * g,
            ya = base(a),
            yb = base(b),
            A = Math.max(ya, alto(a)),
            B = Math.max(yb, alto(b));
          if (A <= ya + 0.04 && B <= yb + 0.04) continue;
          const P = (k, y) => (enX ? [c, y, k] : [k, y, c]);
          M.poli([P(a, ya), P(b, yb), P(b, B), P(a, A)], enX ? [s, 0, 0] : [0, 0, s], e, p => uvDe(enX ? p[2] : p[0], -p[1]), [ao(a), ao(b), ao(b), ao(a)]);
        }
      }
    }
  };
  if (!t.def.plano) {
    if (t.def.hastiales) {
      muro(t.x0, t.z0, t.z1, true);
      muro(t.x1, t.z0, t.z1, true);
      muro(t.z0, t.x0, t.x1, false);
      muro(t.z1, t.x0, t.x1, false);
    }
    if (!suelto) {
      for (let x = t.x0 + 1; x < t.x1; x++) muro(x, t.z0, t.z1, true, true);
      for (let z = t.z0 + 1; z < t.z1; z++) muro(z, t.x0, t.x1, false, true);
    }
  }
  if (t.def.plano) {
    const y = (t.n + 1) * H,
      g = GRUESO / 2 + 0.03;
    for (const [a0, a1, c0, c1, fijo, enX] of [
      [t.x0 - g, t.x1 + g, t.z0 - g, t.z0 + g, t.z0, false],
      [t.x0 - g, t.x1 + g, t.z1 - g, t.z1 + g, t.z1, false],
      [t.x0 - g, t.x0 + g, t.z0 + g, t.z1 - g, t.x0, true],
      [t.x1 - g, t.x1 + g, t.z0 + g, t.z1 - g, t.x1, true],
    ]) {
      M.caja(a0, a1, y - LOSA, y + 0.5, c0, c1, pinta(laDe(fijo, enX ? t.z0 : t.x0, enX), fijo !== (enX ? t.x0 : t.z0)));
      M.caja(a0 - 0.03, a1 + 0.03, y + 0.5, y + 0.56, c0 - 0.03, c1 + 0.03, canto);
    }
  }
}
// el borde de una parcela: una línea de cal, estacas en las esquinas
function borde(M, v, propia) {
  const [x0, z0, x1, z1] = v,
    e = { capa: 255, col: propia ? [255, 197, 107] : v[5] ? [226, 224, 216] : [150, 190, 140], m1: 0, m2: 0, n: 0, hab: 0 },
    y = 0.045,
    g = 0.06;
  M.caja(x0 - g, x1 + g, 0, y, z0 - g, z0 + g, e);
  M.caja(x0 - g, x1 + g, 0, y, z1 - g, z1 + g, e);
  M.caja(x0 - g, x0 + g, 0, y, z0 + g, z1 - g, e);
  M.caja(x1 - g, x1 + g, 0, y, z0 + g, z1 - g, e);
  for (const x of [x0, x1])
    for (const z of [z0, z1]) {
      M.caja(x - 0.05, x + 0.05, 0, 0.85, z - 0.05, z + 0.05, { ...e, col: [120, 84, 56] });
      M.caja(x - 0.06, x + 0.06, 0.72, 0.85, z - 0.06, z + 0.06, e);
    }
}

// ---------- modelos: muebles y hojas de puertas ----------
// { v: puntos, i: triángulos, macizos: cuántos índices son opacos }
// R: cómo están pintadas sus partes, si alguna cambió
function armarModelo(def, R) {
  if (def.cielo) {
    // de techo a pared: lo que miraba para abajo mira para adelante
    const A = armarModelo(def.cielo, R),
      { F, I } = A.M;
    for (let i = 0; i < A.M.n; i++) {
      const f = i * 8,
        b = i * 32 + 12,
        [y, z, ny, nz] = [F[f + 1], F[f + 2], I[b + 1], I[b + 2]];
      F[f + 1] = z;
      F[f + 2] = H - LOSA - y;
      I[b + 1] = nz;
      I[b + 2] = -ny;
    }
    return A;
  }
  if (def.delReves) {
    // dada vuelta, para el piso
    const A = armarModelo(def.delReves, R),
      { F, I } = A.M;
    for (let i = 0; i < A.M.n; i++) {
      const f = i * 8,
        b = i * 32 + 12;
      F[f + 1] = H - LOSA - F[f + 1];
      F[f + 2] = -F[f + 2];
      I[b + 1] = -I[b + 1];
      I[b + 2] = -I[b + 2];
    }
    return A;
  }
  const M = new Malla(512),
    I = [],
    G = [],
    o0 = ORIGEN;
  ORIGEN = [0, 0];
  const uvN = (p, n) => (Math.abs(n[1]) > 0.6 ? [p[0], p[2]] : Math.abs(n[0]) > 0.6 ? [p[2], -p[1]] : [p[0], -p[1]]);
  if (def.horneado) {
    const D = new DataView(GEO),
      q = def.desde,
      nv = def.v,
      pal = def.pal.map(([c, r, m, t]) => {
        const q = R && R[m & 1 ? 'luz' : m & 2 ? 'vidrio' : c === '#' ? '' : c],
          f = q && q[1] && !(m & 3) ? acab('pared', q[1]) : null;
        return {
        col: m & 1 || c !== '#' ? rgb((q && q[0]) || c) : [Math.min(255, r * 127), 0, 0],
        m1: (c === '#' ? 32 : 0) | (m & 1 ? (def.prende === 'tele' ? 192 : 64) : 0),
        vidrio: !!(m & 2) && !(m & 1),
        m2: m & 4 ? 2 : 0,
        capa: f ? f.capa : t === 1 ? CAPA_MADERA : t === 2 ? CAPA_TELA : 255,
        };
      });
    const vid = [];
    for (let i = 0; i < nv; i++) {
      const p = [0, 1, 2].map(a => D.getInt16(q + a * nv * 2 + i * 2, true) / 1000 - (def.mueve ? def.mueve[a] : 0)),
        n = [0, 1, 2].map(a => D.getInt8(q + nv * (6 + a) + i) / 127),
        c = pal[D.getUint8(q + nv * 9 + i)],
        [u, v] = uvN(p, n);
      vid.push(c.vidrio);
      M.punto(p, n[0], n[1], n[2], c.capa, c.col, 1, c.m1, c.m2, u, v, null);
    }
    let a = 0;
    for (let i = 0; i < def.i; i += 3) {
      const t = [];
      for (let k = 0; k < 3; k++) {
        a = (a + D.getInt16(q + nv * 10 + (i + k) * 2, true)) & 65535;
        t.push(a);
      }
      // de un mueble que se abre, solo algunas piezas
      if (!def.deja || def.deja[t[0]]) (vid[t[0]] ? G : I).push(...t);
    }
  }
  if (!def.horneado || def.partes) {
    const n0 = M.n,
      ajuste = def.mueve || [0, 0, 0],
      vid = new Set(),
      hojaN = (col, brilla) => {
        const q = R && (R[col[0] === 'c' ? '' : col] || null),
          f = q && q[1] && !brilla && col !== 'vidrio' ? acab('pared', q[1]) : null;
        return {
        capa: f ? f.capa : def.madera && col[0] === 'c' ? CAPA_MADERA : 255,
        col: col === 'vidrio' ? rgb((q && q[0]) || COLOR_VIDRIO) : col[0] === 'c' ? [Math.min(255, 127 * (+col.slice(1) || 1)), 0, 0] : rgb((q && q[0]) || col),
        m1: (col[0] === 'c' ? 32 : 0) | (brilla ? 64 : 0) | (brilla === 'pantalla' ? 128 : 0),
        };
      };
    for (const [x_, y, z_, w, h, d, col, brilla] of def.partes || []) {
      const a = M.n,
        x = x_ - ajuste[0],
        z = z_ - ajuste[2];
      M.caja(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2, hojaN(col, brilla));
      if (col === 'vidrio') for (let i = a; i < M.n; i++) vid.add(i);
    }
    if (def.dibujar)
      def.dibujar((u0, u1, y0, y1, w0, w1, col, brilla) => {
        const a = M.n;
        M.caja(u0, u1, y0, y1, w0, w1, hojaN(col, brilla));
        if (col === 'vidrio') for (let i = a; i < M.n; i++) vid.add(i);
      });
    const p = def.modelo?.puntos || [];
    for (let i = 0; i < p.length; i += 9) {
      const t = [0, 3, 6].map(k => [p[i + k], p[i + k + 1], p[i + k + 2]]),
        n = norm(cruz(restar3(t[1], t[0]), restar3(t[2], t[0])));
      M.poli(t, n, hojaN(def.modelo.colores?.[i / 9] || 'c'), q => uvN(q, n));
    }
    for (let i = n0; i < M.n; i += 3) (vid.has(i) ? G : I).push(i, i + 1, i + 2);
  }
  ORIGEN = o0;
  return { M, indices: new Uint16Array([...I, ...G]), macizos: I.length, vidrios: G.length };
}
