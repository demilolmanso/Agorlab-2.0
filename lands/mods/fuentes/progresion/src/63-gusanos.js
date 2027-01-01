// ==================== los gusanos de Domus Vermium ====================
// (1/1/2027, de Demián.) Los de Astrágora, su otro juego, con las reglas de Lands: se pelea a pie, con el revólver y la cámara de siempre, se esquiva
// rodando, y lo que dejan se vende. Andan abajo de la arena y solo se ve la loma. Sale uno, muerde, cae, y se queda unos segundos con la
// boca abierta: es el único momento en que se lo puede lastimar. Son varios: pelea uno por vez y los otros dan vueltas más lejos.
// De noche duermen, y en la roca o al lado de la camioneta no llegan.
// Lo maneja uno solo de los que juegan, el que lo despertó; los demás lo siguen ('gus-e') y le mandan lo que le sacan ('gus-d').
// Cada uno decide si lo agarró a él: así nunca te pega algo que en tu pantalla no te tocó
{
  const LARGO = 31,
    AN = 84, // los anillos del cuerpo
    PASO_R = 0.6,
    EST = ['aviso', 'ronda', 'carga', 'marca', 'muerde', 'salto', 'muere', 'huye'],
    grueso = s => 2.1 + 0.5 * suaveR(0, 3.2, s) - 1.55 * suaveR(13, LARGO, s),
    acerca = (k, dt) => 1 - Math.exp(-k * dt),
    azar_ = (a, b) => a + Math.random() * (b - a),
    nuevoC = () => ({ A: new Float64Array((AN + 1) * 3), fuera: false }),
    G = { on: false, est: '', t: 0, x: 0, z: 0, dx: 1, dz: 0, tx: 0, tz: 0, sx: 1, sz: 0, ox: 0, oz: 0, vida: 9, max: 9, arb: true, de: null, llego: 0, plan: [], dura: 2, exp: 3.4, giro: 1, cab: 0, w: 1, abre: 0, furia: 0, flash: 0, vez: 0, fuera: false, solo: 0, nadie: 0, curva: null, curvaV: null, llega: 0, hizo: {}, rastro: [], va: 0, lomo: 0, fase: 0, probo: false, c: nuevoC() };
  let MANADA = [],
    anduvo = 0,
    descansa = 0, // cuándo pueden volver, después de matarlos a todos
    sigue = 0,
    dicho = false,
    ruidoS = 0,
    envio = 0;

  // ---------- el lugar ----------
  const yoP = () => [casa.P.x + casa.WR.x, casa.P.z + casa.WR.z, casa.P.y],
    enNave = j => !!window.NAVE?.de(j),
    aPie = () => enDomus() && !enNave(casa) && !window.NAVE?.conmigo() && !VIDA.muerto,
    deDia = (x, z) => MUNDO.alturaSolEn(x, z) > 0.06,
    dist = (a, b, c, d) => Math.hypot(a - c, b - d),
    naveCerca = (x, z, r) => !!window.NAVE?.todas().some(N => !N.vuela && dist(N.x, N.z, x, z) < r) || !!window.TELEP?.cerca(x, z, r),
    // adónde no llegan: la roca, la camioneta estacionada, y lo que está alto
    salvo = q => zonaD(q.x, q.z) > 0.42 || q.y > 4.5 || naveCerca(q.x, q.z, 10),
    blancos = (r = 130) =>
      JUG.filter(j => enDomus(j) && !enNave(j) && !(j === casa && VIDA.muerto))
        .map(j => ({ x: j.P.x + j.WR.x, z: j.P.z + j.WR.z, y: j.P.y }))
        .filter(q => dist(q.x, q.z, G.x, G.z) < r),
    cercano = (x, z) => blancos().reduce((m, q) => (!m || dist(q.x, q.z, x, z) < dist(m.x, m.z, x, z) ? q : m), null),
    yoCerca = (x, z, r) => {
      if (!aPie()) return false;
      const [a, b, y] = yoP();
      return y < 3.4 && dist(a, b, x, z) < r;
    },
    oye = (x, z, r = 120) => ({ x, z, alcance: r }),
    fase = () => (G.vida > G.max * 0.66 ? 0 : G.vida > G.max * 0.33 ? 1 : 2);

  // ---------- los ruidos: todos del banco ----------
  // ("le faltan sonidos", Demián, 1/1/2027.) De fondo, la tierra que tiembla grave y la arena que corre; y cada cosa que hace, la suya
  const TIERRA_S = MOTOR.bucle('abajoAgua'),
    CORRE_S = MOTOR.bucle('lluvia'),
    de_ = (que, v, ritmo, x, z, r = 120) => MOTOR.ruido(que, v, { ritmo: ritmo * azar_(0.94, 1.06), ...oye(x, z, r) }),
    luego_ = (ms, f) => setTimeout(() => G.on && enDomus() && f(), ms),
    ruge = (v, x = G.x, z = G.z) => {
      de_('trueno', v * 1.1, 0.55, x, z, 220);
      de_('crujeArbol', v * 1.5, 0.45, x, z, 170);
      luego_(130, () => de_('crujeArbol', v * 1.1, 0.33, x, z, 170));
      luego_(420, () => de_('coletazo', v * 0.9, 0.4, x, z, 140));
    },
    // le dolió
    queja = v => {
      const b = boca();
      de_('crujeArbol', v * 1.5, 0.7, b[0], b[2], 130);
      de_('carne', v * 1.3, 0.55, b[0], b[2], 90);
    },
    revienta = (v, x, z) => {
      de_('parteRoca', v * 1.5, 0.55, x, z, 150);
      de_('caeTierra', v * 1.9, 0.6, x, z, 130);
      de_('pesado', v * 1.5, 0.5, x, z, 150);
      // la arena que vuelve a caer
      for (const t of [260, 480, 760]) luego_(t, () => de_('caeTierra', v * 0.8, 0.85, x + azar_(-4, 4), z + azar_(-4, 4), 80));
    },
    tembla = (x, z, k) => {
      if (!enDomus()) return;
      const [a, b] = yoP();
      VIDA.temblar(k * suaveR(60, 8, dist(a, b, x, z)));
    },
    ARENA = { color: [240, 166, 112], color2: [205, 128, 84], brilla: false },
    tira = (x, z, n, r, vel, alto = 1) => MOTOR.chispas({ ...ARENA, x, y: AGUA.relieve(x, z) + 0.15, z, cuantas: Math.ceil(n), disperso: r, vel, dir: [0, alto, 0], abre: 0.75, vida: 1.2, tam: 0.2, peso: 7 }),
    estalla = (x, z, k) => {
      tira(x, z, 34 * k, 2.2, 9, 1.3);
      tira(x, z, 22 * k, 3, 4.5, 0.8);
      MOTOR.chispas({ ...ARENA, x, y: AGUA.relieve(x, z) + 0.6, z, cuantas: 14 * k, disperso: 3, vel: 1.6, dir: [0, 0.5, 0], abre: 1, vida: 2.6, tam: 0.55, peso: -0.15 });
    };

  // ---------- la línea del cuerpo ----------
  // pts: [x, z, alto sobre el piso]. Una curva suave con el largo medido, para mover el cuerpo por ella
  function curvaDe(pts) {
    const n = (pts.length - 1) * 10,
      P = new Float64Array((n + 1) * 3),
      L = new Float64Array(n + 1),
      c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
    for (let i = 0; i <= n; i++) {
      const k = Math.min(pts.length - 2, Math.floor(i / 10)),
        t = i / 10 - k,
        [a, b, d, e] = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]];
      for (let j = 0; j < 3; j++) P[i * 3 + j] = c(a[j], b[j], d[j], e[j], t);
      if (i) L[i] = L[i - 1] + Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1]);
    }
    return { P, L, n, largo: L[n] };
  }
  function enCurva(c, l, s) {
    let a = 0,
      b = c.n;
    if (l <= 0) b = 1;
    else if (l >= c.largo) a = c.n - 1;
    else
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (c.L[m] > l) b = m;
        else a = m;
      }
    const t = (l - c.L[a]) / Math.max(1e-4, c.L[b] - c.L[a]);
    for (let j = 0; j < 3; j++) s[j] = c.P[a * 3 + j] + (c.P[b * 3 + j] - c.P[a * 3 + j]) * t;
    return s;
  }
  // la curva de lo que está por hacer
  function armarG() {
    const e = G.est;
    if (e === 'muerde') {
      const f = (u, a) => [G.x + G.sx * u, G.z + G.sz * u, a];
      G.curva = curvaDe([f(0, -36), f(0, -14), f(0, -4), f(0, 2.5), f(0.7, 5.6), f(2.9, 7.7), f(5.6, 7.3), f(7.8, 5), f(9.1, 2.9), f(10.6, 1.9), f(12.1, 2.3), f(13, 3)]);
      G.curvaV = curvaDe([f(0, -36), f(0, -14), f(0, -4), f(0.1, 3), f(0.3, 6), f(0.6, 9.4)]);
      G.w = 0;
      G.cab = G.curvaV.largo - 16;
    } else if (e === 'muere') {
      const o = (k, m) => m * Math.sin(k * 0.34 + G.fase) * 1.7,
        u = (k, a, l = 0) => [G.x + G.sx * k - G.sz * l, G.z + G.sz * k + G.sx * l, a];
      G.curvaV = G.curva || curvaDe([u(0, -36), u(0, -14), u(0, -4), u(0.1, 3), u(0.6, 9)]);
      G.curva = curvaDe([u(0, -36), u(0, -14), u(0, -4), u(0.2, -0.9), u(1.7, 1), u(4.4, 1.75, o(4.4, 0.5)), u(8, 1.55, o(8, 1)), u(12, 1.5, o(12, 1.1)), u(16, 1.5, o(16, 1.2)), u(19.5, 1.55, o(19.5, 1.3))]);
      G.w = 0;
    } else if (e === 'salto') {
      const D = dist(G.tx, G.tz, G.x, G.z) || 1,
        ux = (G.tx - G.x) / D,
        uz = (G.tz - G.z) / D,
        f = (u, a) => [G.x + ux * u, G.z + uz * u, a],
        l = [f(-2.5, -40), f(-2.2, -16), f(-1.2, -5)];
      G.sx = ux;
      G.sz = uz;
      for (let i = 0; i <= 8; i++) l.push(f((i / 8) * D, 30 * (i / 8) * (1 - i / 8)));
      l.push(f(D + 1.2, -5), f(D + 1.9, -16), f(D + 2, -60));
      G.curva = curvaDe(l);
      G.curvaV = null;
      G.w = 1;
      // hasta dónde tiene que avanzar la boca para llegar al piso
      G.llega = G.curva.L[11 * 10];
      G.cab = 20;
    }
  }
  function cambiarG(est, mas) {
    Object.assign(G, { est, t: 0, hizo: {} }, est === 'muerde' ? { vez: 0 } : null, mas);
    armarG();
    if (G.arb) contar(true);
  }
  const u_ = [0, 0, 0],
    v_ = [0, 0, 0];
  // dónde está cada anillo, de la boca a la cola
  function cuerpoG() {
    const A = G.c.A,
      muere = G.est === 'muere',
      mueve = G.est === 'muerde' ? suaveR(0.95, 1.6, G.t) : muere ? 1 - suaveR(2.2, 2.8, G.t) : 0,
      yergue = muere ? suaveR(0, 0.6, G.t) * (1 - suaveR(2.1, 2.75, G.t)) : 0;
    let alto = -99;
    for (let i = 0; i <= AN; i++) {
      const s = (i / AN) * LARGO;
      enCurva(G.curva, (muere ? G.curva.largo : G.cab) - s, u_);
      if (G.curvaV && G.w < 1) {
        enCurva(G.curvaV, Math.min(muere ? 1e9 : G.cab, G.curvaV.largo) - s, v_);
        for (let j = 0; j < 3; j++) u_[j] = v_[j] + (u_[j] - v_[j]) * G.w;
      }
      const q = Math.max(0, 1 - s / 15);
      if (mueve && u_[2] > -1) {
        const a = (muere ? 1.3 * Math.sin(G.t * 9 - s * 0.5) : 0.34 * Math.sin(G.t * 2.6 - s * 0.45)) * mueve * q;
        u_[0] -= G.sz * a;
        u_[1] += G.sx * a;
      }
      if (u_[2] > 0) u_[2] += 3.4 * yergue * q * q;
      alto = Math.max(alto, u_[2]);
      A[i * 3] = u_[0];
      A[i * 3 + 1] = AGUA.relieve(u_[0], u_[1]) + u_[2];
      A[i * 3 + 2] = u_[1];
    }
    G.c.fuera = G.fuera = alto > -1.2;
  }
  // el que va por abajo: la cabeza dibuja el camino y el cuerpo la sigue. hondo: 1 asoma, 0 no se ve
  function cuerpoAbajo(g, hondo) {
    const A = g.c.A,
      R = g.rastro;
    g.c.fuera = R.length > 4 && hondo > 0.03;
    if (!g.c.fuera) return;
    for (let i = 0; i <= AN; i++) {
      const s = (i / AN) * 24,
        k = s / PASO_R,
        a = Math.min(R.length - 1, Math.floor(k)),
        b = Math.min(R.length - 1, a + 1),
        t = k - Math.floor(k),
        x = a === b ? R[a].x - 0.01 * i * g.dx : R[a].x + (R[b].x - R[a].x) * t,
        z = a === b ? R[a].z - 0.01 * i * g.dz : R[a].z + (R[b].z - R[a].z) * t,
        asoma = 1.25 * suaveR(0, 4, s) * (1 - suaveR(9, 21, s)) * (0.75 + 0.25 * Math.sin(s * 0.9 - g.va * 6));
      A[i * 3] = x;
      A[i * 3 + 1] = AGUA.relieve(x, z) - grueso((i / AN) * LARGO) - 0.5 + (0.5 + asoma) * hondo;
      A[i * 3 + 2] = z;
    }
  }
  const expuesto = () => G.on && G.est === 'muerde' && G.t > 1 && G.t < 0.95 + G.exp && G.vida > 0,
    // la boca: un poco adelante del primer anillo
    boca = () => {
      const A = G.c.A,
        d = norm([A[0] - A[6], A[1] - A[7], A[2] - A[8]]);
      return [A[0] + d[0] * 0.9, A[1] + d[1] * 0.9, A[2] + d[2] * 0.9];
    };

  // ---------- andar ----------
  function dejaRastro(g) {
    const R = g.rastro,
      u = R[0];
    if (u && dist(g.x, g.z, u.x, u.z) <= PASO_R) return;
    if (u && dist(g.x, g.z, u.x, u.z) > 7) R.length = 0;
    R.unshift({ x: g.x, z: g.z });
    if (R.length > 44) R.length = 44;
  }
  function nadar(X, Z, v, dt, g = G, serpea = 0.95) {
    const q = Math.atan2(Z - g.z, X - g.x) + serpea * Math.sin((g.va += dt) * 2.7),
      a0 = Math.atan2(g.dz, g.dx),
      d = q - a0,
      a = a0 + clamp((d - Math.round(d / 6.2831853) * 6.2831853) * 5, -3.4, 3.4) * dt;
    g.dx = Math.cos(a);
    g.dz = Math.sin(a);
    // en la roca no entran: la bordean
    const x = g.x + g.dx * v * dt,
      z = g.z + g.dz * v * dt;
    if (zonaD(x, z) < 0.5 || zonaD(g.x, g.z) >= 0.5) [g.x, g.z] = [x, z];
    else {
      const b = a + 2.2 * dt * (g.giro || 1) * 3;
      g.dx = Math.cos(b);
      g.dz = Math.sin(b);
    }
    if (Math.random() < dt * (g === G ? 26 : 9)) tira(g.x + g.dx * 0.6, g.z + g.dz * 0.6, 2, 0.9, 2.6);
  }
  // tocar la loma ya lastima
  function tocaLomo(g, largo) {
    if (!aPie()) return;
    const [x, z, y] = yoP();
    if (y > 1.2) return;
    for (let i = 2; i < Math.min(g.rastro.length, largo / PASO_R); i += 2) {
      const q = g.rastro[i];
      if (dist(x, z, q.x, q.z) < 1.5) return void VIDA.pegar(1, x - q.x, z - q.z);
    }
  }
  // que no se pueda atravesar; y si te cae encima, lastima
  function choca() {
    if (!aPie()) return;
    const [x, z, y] = yoP(),
      py = AGUA.relieve(x, z) + y + 0.9,
      A = G.c.A,
      pega = G.est === 'salto' || (G.est === 'muerde' && (G.t < 1.1 || G.t > 0.95 + G.exp));
    for (let i = 0; i <= AN; i += 2) {
      const r = grueso((i / AN) * LARGO) * 0.9 + 0.3,
        dx = x - A[i * 3],
        dz = z - A[i * 3 + 2],
        d = Math.hypot(dx, dz);
      if (d >= r || Math.abs(py - A[i * 3 + 1]) > r + 0.5) continue;
      if (pega && VIDA.pegar(1, dx, dz)) return;
      const k = (r - d) / (d || 1);
      casa.P.x += dx * k;
      casa.P.z += dz * k;
      return;
    }
  }

  // ---------- qué hace ----------
  const unaVez = k => !G.hizo[k] && (G.hizo[k] = true);
  function despertarG() {
    const a = Math.random() * 6.283,
      [x, z] = yoP(),
      n = blancos(1e9).length,
      max = 6 + 3 * Math.max(0, Math.min(4, n) - 1);
    Object.assign(G, { on: true, arb: true, de: null, x: x + Math.cos(a) * 32, z: z + Math.sin(a) * 32, dx: -Math.sin(a), dz: Math.cos(a), vida: max, max, plan: [], rastro: [], solo: 0, nadie: 0, furia: 0, abre: 0, flash: 0, fuera: false, curva: null, va: 0, lomo: 0, giro: Math.random() < 0.5 ? -1 : 1, fase: Math.random() * 6.28, probo: false });
    MANADA = Array.from({ length: 2 + (Math.random() < 0.5 ? 1 : 0) }, () => otro(x, z));
    cambiarG('aviso');
  }
  const otro = (x, z) => {
    const a = Math.random() * 6.283,
      r = azar_(40, 54);
    return { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, dx: -Math.sin(a), dz: Math.cos(a), va: Math.random() * 9, giro: Math.random() < 0.5 ? -1 : 1, lejos: azar_(27, 39), rastro: [], c: nuevoC() };
  };
  // murió el que peleaba: entra otro de los que daban vueltas
  function relevo() {
    const o = MANADA.shift(),
      max = 4 + 2 * Math.max(0, Math.min(4, blancos(1e9).length) - 1);
    Object.assign(G, { on: true, arb: true, de: null, x: o.x, z: o.z, dx: o.dx, dz: o.dz, vida: max, max, plan: [], rastro: o.rastro, solo: 0, nadie: 0, furia: 0, abre: 0, flash: 0, fuera: false, curva: null, va: o.va, giro: o.giro, lomo: 0.5, fase: Math.random() * 6.28, probo: true });
    ruge(0.6);
    cambiarG('ronda', { dura: 2.4 });
  }
  function terminar() {
    Object.assign(G, { on: false, est: '', fuera: false, nadie: 0 });
    G.c.fuera = false;
    TIERRA_S.poner(0);
    CORRE_S.poner(0);
    anduvo = -60;
  }
  function plan() {
    const f = fase(),
      r = Math.random() < 0.5;
    if (!G.probo) return (G.probo = true), ['carga', 'marca'];
    return f === 0 ? (r ? ['carga', 'marca'] : ['marca']) : f === 1 ? (r ? ['salto', 'marca'] : ['carga', 'salto', 'marca']) : r ? ['salto', 'salto', 'marca'] : ['carga', 'finta', 'marca'];
  }
  function seguirPlan() {
    const l = blancos().filter(q => !salvo(q));
    // nadie a mano: espera dando vueltas, y al rato se aburre
    if (!l.length) {
      G.dura = G.t + 1.2;
      if ((G.solo += 1.2) > 16) cambiarG('huye');
      return;
    }
    G.solo = 0;
    const q = l[Math.floor(Math.random() * l.length)],
      d = dist(q.x, q.z, G.x, G.z) || 1,
      f = fase();
    if (!G.plan.length) G.plan = plan();
    const a = G.plan.shift();
    if (a === 'carga') cambiarG('carga', { tx: q.x, tz: q.z, sx: (q.x - G.x) / d, sz: (q.z - G.z) / d, ox: G.x, oz: G.z, dura: d + 12 });
    else if (a === 'salto') {
      const k = clamp(d, 13, 27) / d;
      cambiarG('salto', { tx: G.x + (q.x - G.x) * k, tz: G.z + (q.z - G.z) * k });
    } else cambiarG('marca', { tx: q.x, tz: q.z, exp: a === 'finta' ? 0.3 : [3.9, 3.5, 3.2][f], dura: a === 'finta' ? 0.9 : [1.3, 1.12, 0.96][f] });
  }
  function recibe(n) {
    // de una vez, hasta tres: si no, entre varios no sale ni a respirar
    if (!expuesto() || G.vez >= Math.max(3, G.max / 3)) return;
    G.vida = Math.max(0, G.vida - n);
    G.vez += n;
    queja(1);
    G.flash = 1;
    if (G.vida <= 0) return cambiarG('muere');
    if (G.vez >= Math.max(3, G.max / 3)) {
      G.exp = Math.max(0.1, G.t - 0.95);
      contar(true);
    }
  }
  function pasoMuerde(dt) {
    const t = G.t,
      V = G.curvaV,
      F = G.curva,
      fin = 0.95 + G.exp;
    if (unaVez('sale')) {
      estalla(G.x, G.z, 1);
      tembla(G.x, G.z, 1);
      ruge(1);
      revienta(1, G.x, G.z);
    }
    if (t < 0.4) {
      G.cab = V.largo - 16 * (1 - suaveR(0, 0.36, t));
      if (t < 0.34 && yoCerca(G.x, G.z, 3) && !G.hizo.pego) {
        const [x, z] = yoP();
        if (VIDA.pegar(2, x - G.x + G.sx * 0.01, z - G.z + G.sz * 0.01, true, 'Te comió un gusano')) G.hizo.pego = true;
      }
      if (t > 0.3 && unaVez('cierra')) (de_('hueso', 1.9, 0.5, G.x, G.z), de_('puertaCierra', 1.4, 0.55, G.x, G.z), de_('carne', 1.5, 0.6, G.x, G.z), luego_(90, () => de_('hueso', 1.3, 0.62, G.x, G.z)));
    } else if (t < 0.95) {
      const k = (t - 0.4) / 0.55;
      G.w = k * k * (3 - 2 * k);
      G.cab = V.largo + (F.largo - V.largo) * G.w;
    } else if (t < fin) {
      G.w = 1;
      G.cab = F.largo - 0.25 * Math.sin(t * 1.9);
      // jadea, con la boca abierta: también avisa que es el momento de tirarle
      if ((G.jadea = (G.jadea || 0) - dt) <= 0) {
        G.jadea = azar_(0.75, 0.95);
        const b = boca();
        de_('sisea', 1.3, 0.38, b[0], b[2], 70);
        de_('arrastre', 0.9, 0.4, b[0], b[2], 70);
      }
      if (unaVez('cae')) {
        const b = boca();
        estalla(b[0], b[2], 0.6);
        tembla(b[0], b[2], 0.9);
        revienta(0.8, b[0], b[2]);
        de_('caeArbol', 1.3, 0.75, b[0], b[2], 150);
        if (yoCerca(b[0], b[2], 2.6)) {
          const [x, z] = yoP();
          VIDA.pegar(2, x - b[0] + G.sx * 0.5, z - b[2] + G.sz * 0.5, true, 'Te aplastó un gusano');
        }
      }
    } else {
      G.w = 1;
      const k = (t - fin) / 1.15;
      if (unaVez('entra')) ruge(0.5);
      G.cab = F.largo - (F.largo - 20) * k * k * (1.6 - 0.6 * k);
      if (Math.random() < dt * 40) tira(G.x, G.z, 2, 2, 3);
      if (k >= 1 && G.arb) cambiarG('ronda', { dura: [2.1, 1.5, 1][fase()], rastro: [] });
    }
  }
  function pasoSalto(dt) {
    const t = G.t,
      av = 0.72;
    if (t < av) {
      tembla(G.x, G.z, 0.5);
      if (Math.random() < dt * 50) tira(G.x, G.z, 3, 1.4, 5);
      G.cab = 20;
      return;
    }
    if (unaVez('sale')) {
      estalla(G.x, G.z, 0.9);
      ruge(0.9);
      revienta(0.8, G.x, G.z);
      tembla(G.x, G.z, 0.8);
    }
    G.cab = 33 + (t - av) * 23;
    const t1 = (G.llega - 33) / 23 + av;
    if (t > t1) {
      if (unaVez('cae')) {
        estalla(G.tx, G.tz, 1.1);
        revienta(1, G.tx, G.tz);
        tembla(G.tx, G.tz, 1);
        if (yoCerca(G.tx, G.tz, 3.3)) {
          const [x, z] = yoP();
          VIDA.pegar(2, x - G.tx + 0.01, z - G.tz, true, 'Te aplastó un gusano');
        }
      }
      // la onda que hace al caer: se salta, o se pasa rodando
      const r = 2 + (t - t1) * 12.5;
      if (r < 17) {
        for (let i = 0, n = dt * 90; i < n; i++) {
          const a = Math.random() * 6.283;
          tira(G.tx + Math.cos(a) * r, G.tz + Math.sin(a) * r, 1, 0.3, 2.4);
        }
        if (aPie()) {
          const [x, z, y] = yoP();
          if (Math.abs(dist(x, z, G.tx, G.tz) - r) < 0.75 && y < 0.35 && unaVez('onda')) VIDA.pegar(1, x - G.tx, z - G.tz);
        }
      }
    }
    if (G.cab - LARGO > G.llega + 7 && G.arb) cambiarG('ronda', { x: G.tx, z: G.tz, dx: G.sx, dz: G.sz, rastro: [], dura: [1.8, 1.2, 0.8][fase()] });
  }
  function pasoMuere() {
    const t = G.t,
      A = G.c.A;
    if (unaVez('grito')) {
      ruge(1.5);
      luego_(900, () => ruge(1.2));
      luego_(1700, () => de_('crujeArbol', 1.7, 0.28, G.x, G.z, 170));
    }
    tembla(G.x, G.z, t < 2.6 ? 0.5 : 0.1);
    G.w = suaveR(2.05, 2.75, t);
    if (t > 2.72 && unaVez('cae')) {
      for (let i = 0; i < 46; i += 15) estalla(A[i * 3], A[i * 3 + 2], 0.4);
      tembla(A[0], A[2], 1);
      revienta(1.2, A[0], A[2]);
      MOTOR.ruido('pesado', 1.8, { ritmo: 0.5, ...oye(A[0], A[2]) });
      // lo que deja, desparramado a lo largo. Lo anota quien lleva la cuenta del mundo
      if (G.arb) pedir('gusano', num(A[30]), num(A[32]), num(G.sx), num(G.sz));
    }
    // queda un rato tirado y la arena se lo va tragando
    if (t > 14) {
      if (G.arb && !MANADA.length) descansa = performance.now() + 75000;
      sigue = azar_(0.5, 2);
      terminar();
    }
  }
  MOTOR.cuando(
    'paso',
    dt => {
      if (!MUNDO_P) return;
      if (!enDomus()) {
        if (G.on) terminar();
        MANADA.length = 0;
        anduvo = Math.min(anduvo, 0);
        return;
      }
      const [x, z] = yoP(),
        pie = aPie();
      // los que esperan
      if (MANADA.length && (!deDia(x, z) || (!G.on && !pie))) MANADA.length = 0;
      if (!(G.on && G.est === 'aviso'))
        for (const o of MANADA) {
          const d = dist(o.x, o.z, x, z),
            a = Math.atan2(o.z - z, o.x - x) + o.giro * 0.6,
            X = x + Math.cos(a) * o.lejos,
            Z = z + Math.sin(a) * o.lejos;
          if (d > 90) ((o.x = X), (o.z = Z), (o.rastro.length = 0));
          nadar(X, Z, 9.5, dt, o, 1.1);
          o.lejos = clamp(o.lejos + Math.sin(o.va * 0.31) * dt * 2, 24, 42);
          dejaRastro(o);
          const h = zonaD(o.x, o.z) > 0.5 ? 0 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(o.va * 0.45));
          cuerpoAbajo(o, (o.h = (o.h || 0) + (h - (o.h || 0)) * acerca(2, dt)));
          if (o.h > 0.5) tocaLomo(o, 12);
        }
      if (!G.on) {
        if (!pie) return void (anduvo = Math.min(anduvo, 0));
        if (MANADA.length) {
          if ((sigue -= dt) <= 0) relevo();
          return;
        }
        // caminar por la arena los despierta
        if (!deDia(x, z) || performance.now() < descansa) return void (anduvo = Math.min(anduvo, 20));
        if (zonaD(x, z) > 0.3 || casa.P.y > 0.6) return;
        anduvo += Math.min(8, Math.hypot(casa.P.vx || 0, casa.P.vz || 0)) * dt;
        if (anduvo > 45 && !naveCerca(x, z, 24)) ((anduvo = 0), despertarG());
        return;
      }
      pelear(dt, x, z, pie);
    },
    30,
  );
  function pelear(dt, x, z, pie) {
    G.t += dt;
    G.flash = Math.max(0, G.flash - dt * 7);
    const e = G.est,
      t = G.t,
      f = fase();
    G.furia += ((e === 'muere' ? 0 : f * 0.45) - G.furia) * acerca(2, dt);
    if (dist(x, z, G.x, G.z) > 260) return terminar();
    // el que lo manejaba se fue: lo toma otro
    if (!G.arb && performance.now() - G.llego > 2600) {
      if (!blancos().length) return terminar();
      G.arb = true;
    }
    if (G.arb && e !== 'muere' && e !== 'huye') {
      G.nadie = blancos().length ? 0 : G.nadie + dt;
      if (G.nadie > 3) return cambiarG('huye');
      if (e === 'ronda' && !deDia(G.x, G.z)) return (MANADA.length = 0), cambiarG('huye');
    }
    let lomo = 0,
      abre = 0;
    if (e === 'aviso') {
      if (pie) VIDA.temblar(0.2 + 0.28 * suaveR(0.3, 3.2, t) * (0.6 + 0.4 * Math.sin(t * 5)));
      if (unaVez('di')) {
        MOTOR.ruido('trueno', 0.7, { ritmo: 0.4 });
        if (!dicho && pie) ((dicho = true), aviso('Algo se mueve abajo de la arena', 3500));
      }
      if (Math.random() < dt * 9 && pie) tira(x + azar_(-9, 9), z + azar_(-9, 9), 3, 0.5, 1.8);
      if (t > 2.6 && unaVez('ruge')) ruge(0.5);
      if (t > 3.8 && G.arb) cambiarG('ronda', { dura: 3.4 });
    } else if (e === 'ronda') {
      lomo = 1;
      const q = cercano(G.x, G.z);
      if (q) {
        const a = Math.atan2(G.z - q.z, G.x - q.x) + G.giro * 0.75;
        nadar(q.x + Math.cos(a) * 15, q.z + Math.sin(a) * 15, 12 + f * 2, dt);
      }
      if (G.arb && t > G.dura) seguirPlan();
    } else if (e === 'carga') {
      lomo = 1;
      const av = 0.7 - f * 0.08;
      G.dx = G.sx;
      G.dz = G.sz;
      if (t < av) unaVez('r') && ruge(0.35);
      else {
        const l = (t - av) * 20,
          on = Math.sin(l * 0.42) * 1.5 * Math.min(1, l / 6);
        G.x = G.ox + G.sx * l - G.sz * on;
        G.z = G.oz + G.sz * l + G.sx * on;
        G.va += dt;
        tembla(G.x, G.z, 0.45);
        if (Math.random() < dt * 40) tira(G.x, G.z, 3, 1.1, 4.5);
        if (yoCerca(G.x, G.z, 1.9) && !G.hizo.pego) {
          const s = Math.sign(G.sx * (z - G.z) - G.sz * (x - G.x)) || 1;
          if (VIDA.pegar(1, -G.sz * s + G.sx * 0.4, G.sx * s + G.sz * 0.4)) G.hizo.pego = true;
        }
        if (G.arb && (l > G.dura || zonaD(G.x, G.z) > 0.5)) G.plan.length ? seguirPlan() : cambiarG('ronda', { dura: 1 });
      }
    } else if (e === 'marca') {
      // va abajo de uno; un momento antes de salir ya no corrige: ahí se rueda
      lomo = t < 0.35 ? 1 - t / 0.35 : 0;
      const q = G.arb && t < G.dura - 0.4 ? cercano(G.tx, G.tz) : null;
      if (q && !salvo(q)) {
        G.tx += (q.x - G.tx) * acerca(10, dt);
        G.tz += (q.z - G.tz) * acerca(10, dt);
      }
      tembla(G.tx, G.tz, 0.35 + 0.45 * (t / G.dura));
      for (let i = 0, n = dt * (40 + 110 * (t / G.dura)); i < n; i++) {
        const a = Math.random() * 6.283,
          r = 3 * Math.sqrt(Math.random());
        if (Math.random() < n - i) tira(G.tx + Math.cos(a) * r, G.tz + Math.sin(a) * r, 1, 0.2, 1.6 + 2.6 * (t / G.dura));
      }
      if (t > G.dura && G.arb) {
        // cae para el lado de alguien, así queda la boca a mano; pero no arriba de la camioneta
        const h = cercano(G.tx, G.tz);
        let dx = h ? h.x - G.tx : 0,
          dz = h ? h.z - G.tz : 0;
        if (Math.hypot(dx, dz) < 0.4) [dx, dz] = [Math.random() - 0.5, Math.random() - 0.5];
        const l = Math.hypot(dx, dz) || 1;
        dx /= l;
        dz /= l;
        if (naveCerca(G.tx + dx * 11, G.tz + dz * 11, 9)) [dx, dz] = [-dx, -dz];
        cambiarG('muerde', { x: G.tx, z: G.tz, sx: dx, sz: dz });
      }
    } else if (e === 'muerde') pasoMuerde(dt);
    else if (e === 'salto') pasoSalto(dt);
    else if (e === 'muere') pasoMuere();
    else if (e === 'huye') {
      lomo = 1 - t / 3;
      nadar(G.x + G.dx * 40, G.z + G.dz * 40, 16, dt);
      if (t > 3) return terminar();
    }
    if (!G.on) return;
    G.lomo += (lomo - G.lomo) * acerca(9, dt);
    abre = G.est === 'muerde' ? (t < 0.3 ? 1 : t < 0.95 ? 0.05 : t < 0.95 + G.exp ? 0.85 + 0.14 * Math.sin(t * 5) : 0) : G.est === 'salto' ? 0.75 : G.est === 'muere' ? (t < 2.7 ? 1 : 0.5) : 0;
    G.abre += (abre - G.abre) * acerca(abre > G.abre ? 20 : 26, dt);
    if (G.curva && ['muerde', 'salto', 'muere'].includes(G.est)) {
      cuerpoG();
      if (G.est === 'muere' && G.t > 9) {
        const k = suaveR(9, 14, G.t) * 3.6;
        for (let i = 0; i <= AN; i++) G.c.A[i * 3 + 1] -= k;
      }
      if (G.fuera) choca();
    } else {
      G.fuera = false;
      dejaRastro(G);
      cuerpoAbajo(G, zonaD(G.x, G.z) > 0.55 ? 0 : G.lomo);
      if (G.lomo > 0.6) tocaLomo(G, 13);
    }
    // la tierra y la arena, cuanto más cerca más fuerte
    const fuerte = e === 'aviso' ? 0.3 + 0.7 * suaveR(0, 3, t) : e === 'marca' ? 0.6 + 0.6 * (t / G.dura) : e === 'carga' ? 1.1 : e === 'ronda' ? 0.55 : e === 'muerde' && t < 1 ? 0.9 : e === 'salto' ? 0.9 : 0.12,
      [fx, fz] = e === 'marca' ? [G.tx, G.tz] : [G.x, G.z];
    TIERRA_S.poner(fuerte * 1.3, { lp: 260, ritmo: 0.7, suave: 0.15, ...oye(fx, fz, 130) });
    CORRE_S.poner(fuerte * 0.55, { lp: 2200, ritmo: 0.8, suave: 0.12, ...oye(fx, fz, 70) });
    // el roce de la arena
    if ((ruidoS -= dt) <= 0 && (G.lomo > 0.4 || MANADA.length)) {
      ruidoS = azar_(0.22, 0.36);
      const g = G.lomo > 0.4 ? G : MANADA[0];
      MOTOR.ruido('arrastre', G.lomo > 0.4 ? 0.9 : 0.35, { ritmo: azar_(0.5, 0.65), ...oye(g.x, g.z, 70) });
    }
    if (G.arb) contar(false);
  }

  // ---------- entre varios ----------
  const r2 = v => Math.round(v * 100) / 100;
  function contar(ya) {
    const a = performance.now();
    if (!NET.on || !G.on || (!ya && a - envio < 110)) return;
    envio = a;
    enviar(['gus-e', EST.indexOf(G.est), ...[G.t, G.x, G.z, G.dx, G.dz, G.tx, G.tz, G.sx, G.sz, G.vida, G.max, G.exp, G.dura, G.ox, G.oz, G.fase, MANADA.length, G.vez].map(r2)]);
  }
  MOTOR.mensaje('gus-e', (m, de) => {
    if (!MUNDO_P || !EST[m[1]] || m.length !== 20 || !m.slice(2).every(Number.isFinite) || !enDomus()) return;
    const [x, z] = yoP(),
      est = EST[m[1]];
    if (dist(x, z, m[3], m[4]) > 220) return;
    // si dos lo despertaron a la vez, queda el del número más bajo
    if (G.on && G.arb && !(de < NET.yo)) return;
    if (G.on && !G.arb && G.de !== de && performance.now() - G.llego < 2000) return;
    if (!G.on) Object.assign(G, { curva: null, furia: 0, abre: 0, flash: 0, rastro: [], lomo: 0 });
    const nuevo = !G.on || G.est !== est || Math.abs(G.t - m[2]) > 0.7,
      q = { x: m[3], z: m[4], dx: m[5], dz: m[6], tx: m[7], tz: m[8], sx: m[9], sz: m[10], ox: m[15], oz: m[16] };
    if (m[11] < G.vida) G.flash = 1;
    Object.assign(G, { on: true, arb: false, de, llego: performance.now(), vida: m[11], max: Math.max(1, m[12]), exp: m[13], dura: m[14], fase: m[17], vez: m[19] });
    const n = clamp(Math.round(m[18]), 0, 4);
    while (MANADA.length > n) MANADA.pop();
    while (MANADA.length < n) MANADA.push(otro(x, z));
    if (nuevo) {
      Object.assign(G, q, { est, t: m[2], hizo: {} });
      armarG();
    } else if (est === 'ronda' || est === 'huye') {
      G.x += (q.x - G.x) * 0.3;
      G.z += (q.z - G.z) * 0.3;
      G.dx = q.dx;
      G.dz = q.dz;
    } else if (est === 'marca') ((G.tx = q.tx), (G.tz = q.tz));
  });
  MOTOR.mensaje('gus-d', m => {
    if (G.on && G.arb && m[1] === 1) recibe(1);
  });
  // los tiros del revólver: [a qué distancia pega, si fue en la boca]
  function rayo(o, d, max) {
    if (!enDomus()) return null;
    let s0 = max,
      da = null;
    const bola = (c, r) => {
      const v = [c[0] - o[0], c[1] - o[1], c[2] - o[2]],
        b = dot(v, d),
        q = r * r - (dot(v, v) - b * b);
      return b > 0 && q > 0 ? b - Math.sqrt(q) : Infinity;
    };
    for (const g of [G, ...MANADA]) {
      if (!g.c.fuera || (g === G && !G.on)) continue;
      const A = g.c.A;
      for (let i = 0; i <= AN; i++) {
        const s = bola([A[i * 3], A[i * 3 + 1], A[i * 3 + 2]], grueso((i / AN) * LARGO) * 0.95);
        if (s > 0.2 && s < s0) ((s0 = s), (da = [s, false]));
      }
    }
    // a la boca, con un poco de ayuda: pega aunque roce las mandíbulas
    if (expuesto()) {
      const s = bola(boca(), 2);
      if (s > 0.2 && s < s0 + 1.6) da = [Math.min(s + 0.8, max), true];
    }
    return da;
  }
  function tiro(enBoca, p) {
    // en las placas rebota: suena duro, y así se entiende que no sirve
    if (!enBoca) return void (de_('hierro', 0.8, 0.75, p[0], p[2], 70), de_('piedrita', 1.1, 0.8, p[0], p[2], 60));
    G.flash = 1;
    MOTOR.ruido('carne', 1.5, { ritmo: 0.7, x: p[0], z: p[2], alcance: 80 });
    MOTOR.chispas({ x: p[0], y: p[1], z: p[2], cuantas: 22, color: [255, 150, 60], color2: [190, 40, 20], vel: 5, dir: [0, 0.7, 0], abre: 0.9, vida: 0.8, tam: 0.08, peso: 9 });
    G.arb ? recibe(1) : (queja(1), enviar(['gus-d', 1]));
  }

  // ---------- lo que deja ----------
  let ultimo = 0;
  PEDIDOS.gusano = (x, z, dx, dz) => {
    if (!decido() || !progresion() || !MUNDO_P || ![x, z, dx, dz].every(Number.isFinite) || !enD(x) || Math.abs(z) > LUNA_M.POLO || Math.abs(dx) + Math.abs(dz) > 2) return;
    // nadie mata dos tan seguido
    if (performance.now() - ultimo < 12000) return;
    ultimo = performance.now();
    const l = ['B', ...(Math.random() < 0.45 ? ['B'] : []), ...Array(5 + Math.floor(Math.random() * 2)).fill('W')],
      c = l.map((q, i) => {
        const a = (i / (l.length - 1) - 0.45) * 13,
          s = (i % 2 ? 1 : -1) * azar_(3, 4.2),
          X = x + dx * a - dz * s,
          Z = z + dz * a + dx * s,
          y = AGUA.piso(X, Z),
          k = 'm|r' + Math.random().toString(36).slice(2, 12);
        anotarT(k, q);
        return [k, ['progresion:hallado', Math.max(0, Math.round(y / 3)), num(X), +y.toFixed(3), num(Z), i % 8, 0, 0, 0]];
      });
    C.cambiar(c);
    contarCuenta();
  };
  const { bola, palo } = HACER_H;
  FORMA_H.W = t => {
    // una placa curva, con el borde más claro
    const p = (u, v) => [u * 0.15 * (1 - 0.35 * v * v), 0.055 - 0.05 * (u * u + v * v * 0.8), v * 0.19],
      n = 6;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        const u = q => (q / n) * 2 - 1,
          c = Math.max(Math.abs(u(i + 0.5)), Math.abs(u(k + 0.5))) > 0.7 ? '#b98a6a' : (i + k) % 2 ? '#6b3d30' : '#7a4838';
        t(p(u(i), u(k)), p(u(i), u(k + 1)), p(u(i + 1), u(k + 1)), c, 1);
        t(p(u(i), u(k)), p(u(i + 1), u(k + 1)), p(u(i + 1), u(k)), c, 1);
      }
  };
  FORMA_H.B = t => {
    // un colmillo curvo, parado de costado
    let A = [-0.15, 0.045, 0];
    bola(t, A, [0.05, 0.045, 0.05], '#a3553f', undefined, 7, 5);
    for (let i = 1; i <= 7; i++) {
      const a = i / 7,
        B = [-0.15 + 0.34 * a, 0.045 + 0.13 * Math.sin(a * 1.9) * a, 0.02 * a],
        r = q => 0.042 * (1 - q) ** 0.8;
      palo(t, A, B, r((i - 1) / 7), i === 7 ? 0 : r(a), ['#e9dcc0', '#dfcfae', '#f1e7d0'][i % 3], 7);
      A = B;
    }
  };

  // ---------- el dibujo ----------
  // Un solo tubo con los anillos acomodados en la placa. Adelante, cinco mandíbulas con dientes, y adentro la garganta con la brasa
  const LADOS = 16,
    MALLA = (() => {
      const P = [],
        I = [],
        v = (...q) => P.push(...q) / 5 - 1;
      // el cuerpo: [anillo, ángulo, 0, 0, 0]
      for (let i = 0; i <= AN; i++) for (let k = 0; k <= LADOS; k++) v(i, (k / LADOS) * 6.2831853, 0, 0, 0);
      const W = LADOS + 1;
      for (let i = 0; i < AN; i++) for (let k = 0; k < LADOS; k++) I.push(i * W + k, i * W + k + 1, (i + 1) * W + k, i * W + k + 1, (i + 1) * W + k + 1, (i + 1) * W + k);
      // las mandíbulas: [cuál, a lo largo, a lo ancho, 0, 1]
      for (let p = 0; p < 5; p++) {
        const b = P.length / 5;
        for (let i = 0; i <= 7; i++) for (let k = 0; k <= 4; k++) v(p, i / 7, k / 2 - 1, 0, 1);
        for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) I.push(b + i * 5 + k, b + i * 5 + k + 1, b + i * 5 + k + 5, b + i * 5 + k + 1, b + i * 5 + k + 6, b + i * 5 + k + 5);
        // los dientes, por los bordes y uno en la punta
        for (const [u, w, h] of [[0.16, -0.72, 0.8], [0.16, 0.72, 0.8], [0.36, -0.66, 1], [0.36, 0.66, 1], [0.56, -0.56, 1], [0.56, 0.56, 1], [0.76, -0.4, 0.85], [0.76, 0.4, 0.85], [0.95, 0, 1.3], [0.3, 0, 0.7]]) {
          const c = [[-0.055, -0.16], [-0.055, 0.16], [0.055, 0.16], [0.055, -0.16]].map(([a, d]) => v(p, u + a, w + d, 0, 2)),
            q = v(p, u + 0.02, w * 0.92, h * 0.62, 2);
          for (let i = 0; i < 4; i++) I.push(c[i], c[(i + 1) % 4], q);
        }
      }
      // la garganta: [hondo, ángulo, 0, 0, 3]
      const b = P.length / 5;
      for (let i = 0; i <= 8; i++) for (let k = 0; k <= LADOS; k++) v(i / 8, (k / LADOS) * 6.2831853, 0, 0, 3);
      for (let i = 0; i < 8; i++) for (let k = 0; k < LADOS; k++) I.push(b + i * W + k, b + i * W + k + 1, b + (i + 1) * W + k, b + i * W + k + 1, b + (i + 1) * W + k + 1, b + (i + 1) * W + k);
      const a = gl.createVertexArray();
      gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { a, n: I.length, cuerpo: AN * LADOS * 6 };
    })(),
    GUS_VS = sombra => `#version 300 es
precision highp float;precision highp int;layout(location=0) in vec4 aP;layout(location=1) in float aK;
// A: dónde está cada anillo y su radio. B: para dónde queda su costado, y el piso que tiene abajo
uniform mat4 uVP;uniform vec4 uA[${AN + 1}],uB[${AN + 1}];uniform vec3 uCo;out highp vec3 vW,vN;out highp vec4 vQ;flat out int vK;
void main(){int k=int(aK+.5),i=k==0?int(aP.x+.5):0;vec3 c=uA[i].xyz,F=normalize(uA[max(i-1,0)].xyz-uA[min(i+1,${AN})].xyz+vec3(0.,1e-5,0.)),S=uB[i].xyz,U=cross(S,F),p,n;float r=uA[i].w;
 if(k==0){n=S*cos(aP.y)+U*sin(aP.y);p=c+n*r*(i%3==0?.93:1.03);if(i<3)p=c+n*r*(i==0?.80:i==1?.95:1.);vQ=vec4(float(i)*${(LARGO / AN).toFixed(4)},aP.y,0.,p.y-uB[i].w);}
 else if(k==3){n=-(S*cos(aP.y)+U*sin(aP.y));p=c-n*r*.80*mix(1.,.16,aP.x)-F*aP.x*3.4;n=normalize(n+F*.5);vQ=vec4(aP.x,aP.y,0.,9.);}
 else{float a=aP.x*1.2566371+.3,L=3.,u=aP.y,f=mix(-.60,1.02,uCo.x)+u*mix(-.55,.25,uCo.x);vec3 R=S*cos(a)+U*sin(a),T=-S*sin(a)+U*cos(a),D=R*sin(f)+F*cos(f);
  float an=r*.80*.727*(1.-pow(u,1.7)*.97);n=normalize(R*cos(f)-F*sin(f));p=c+R*r*.80+D*u*L+T*aP.z*an+n*(1.-aP.z*aP.z)*.34*(1.-u*.6)-n*aP.w;n=normalize(n+T*aP.z*.5);vQ=vec4(u,aP.z,aP.w,9.);}
 ${sombra ? 'float g=uB[i].w;p=vec3(p.xz-uCo.yz*max(p.y-g,0.),g+.10).xzy;' : ''}
 vW=p;vN=n;vK=k;gl_Position=uVP*vec4(vW,1.);${sombra ? 'gl_Position.z-=.0012*gl_Position.w;' : ''}}`,
    P_GUS = prog(
      GUS_VS(false),
      `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;in highp vec3 vW,vN;in highp vec4 vQ;flat in int vK;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform vec4 uEs;out vec4 o;
${GLSL.aire}${GLSL.sombrasLiv}${GLSL.ruido}
// uEs: la furia, el destello de cuando le pegan, la hora, y si va por abajo de la arena
void main(){vec3 V=normalize(uEye-vW),n=normalize(vN),c,br=vec3(0.);float ad=dot(n,V);
 vec3 are=mix(vec3(.70,.43,.285),vec3(.84,.57,.39),vn(vW.xz*1.7));
 if(vK==0){if(ad<0.)n=-n;
  // las placas: corridas media en cada fila, con el filo claro y la junta oscura
  float fi=vQ.x/1.107,f=fract(fi),h=floor(fi),q=vQ.y*1.9099+.5*mod(h,2.),g=abs(fract(q)-.5)*2.,tr=fract(sin(dot(vec2(h,mod(floor(q),12.)),vec2(12.9898,78.233)))*43758.5453);
  c=mix(vec3(.33,.185,.145),vec3(.50,.30,.225),tr*.7+.3*vn(vec2(vQ.x*5.,vQ.y*9.)));c=mix(c,vec3(.66,.47,.36),smoothstep(.15,-.75,normalize(vN).y)*.75);
  c*=.62+.5*smoothstep(0.,.35,f);c=mix(c,c*1.55+.05,smoothstep(.80,.93,f)*(1.-smoothstep(.85,1.,g)));float ju=max(smoothstep(.90,1.,g),1.-smoothstep(0.,.09,f));c*=1.-.55*ju;
  br=vec3(1.3,.32,.06)*ju*uEs.x*(.6+.4*sin(uEs.z*5.+h));n=normalize(n+vec3(0.,.25*(f-.5),0.));
  float po=(1.-smoothstep(.15,1.5,vQ.w+(vn(vW.xz*2.3+h)-.5)*.9));c=mix(c,are,max(po*.85,uEs.w*(.72+.28*vn(vW.xz*3.))));br*=1.-max(po,uEs.w);}
 else if(vK==1){bool fu=ad>0.;if(!fu)n=-n;float b=vn(vec2(vQ.x*14.,vQ.y*4.));c=fu?mix(vec3(.36,.20,.155),vec3(.54,.33,.25),b)*(.75+.4*step(.5,fract(vQ.x*5.))):mix(vec3(.50,.15,.13),vec3(.72,.30,.23),b);c=mix(c,vec3(.72,.55,.42),smoothstep(.82,1.,abs(vQ.y))*(fu?.6:.3));if(!fu)br=vec3(.55,.13,.03)*(1.-vQ.x)*(.5+.5*uEs.x);}
 else if(vK==2){if(ad<0.)n=-n;c=mix(vec3(.55,.40,.27),vec3(.95,.90,.76),smoothstep(0.,.45,vQ.z));}
 else{float a=vQ.x,d=abs(fract(vQ.y*2.5465+floor(a*5.)*.5)-.5)*2.,e=fract(a*5.);c=mix(vec3(.50,.13,.11),vec3(.14,.03,.03),a);float di=step(d,1.-e*1.5)*step(.12,e)*step(a,.8);c=mix(c,vec3(.92,.86,.72)*(1.-a*.6),di);
  br=(vec3(1.7,.55,.10)*smoothstep(.25,1.,a)*(.85+.25*sin(uEs.z*7.))+vec3(.35,.07,.02))*(1.-di*.8);}
 float l=pow(max(dot(n,uSun),0.),.75),ch=chSh(vW);if(vK==3)l*=.35;
 vec3 al=c;c=c*(uAmb*(.42+.18*n.y)+uSunC*1.02*l*ch);
 /*FOCO c;al;vW*/c+=br;c=mix(c,vec3(1.35,.95,.75),uEs.y*(vK==0?.28:.55));o=vec4(c,1.);}`,
      'gusanos',
    ),
    P_SOM_G = prog(
      GUS_VS(true),
      `#version 300 es
precision highp float;in highp vec3 vW,vN;in highp vec4 vQ;flat in int vK;uniform float uOs;out vec4 o;void main(){o=vec4(vec3(1.-uOs),1.);}`,
      'sombra de los gusanos',
    ),
    bA = new Float32Array((AN + 1) * 4),
    bB = new Float32Array((AN + 1) * 4);
  // los anillos, contados desde donde está la cámara, y el costado de cada uno llevado de uno a otro sin que se retuerza
  function anillos(g, sombra) {
    const A = g.c.A,
      s = [1, 0, 0];
    // arranca perpendicular a la cabeza
    let F = norm([A[0] - A[6], A[1] - A[7], A[2] - A[8]]);
    let S = norm(crz(Math.abs(F[1]) > 0.95 ? [g.sx || 1, 0, g.sz || 0] : [0, 1, 0], F));
    for (let i = 0; i <= AN; i++) {
      const a = Math.max(0, i - 1) * 3,
        b = Math.min(AN, i + 1) * 3;
      F = norm([A[a] - A[b], A[a + 1] - A[b + 1] + 1e-5, A[a + 2] - A[b + 2]]);
      const k = dot(S, F);
      S = norm(S.map((v, j) => v - F[j] * k));
      const x = A[i * 3],
        y = A[i * 3 + 1],
        z = A[i * 3 + 2],
        p0 = AGUA.relieve(x, z),
        h = Math.max(0, y - p0);
      bA.set([x - WR.x, y, z - WR.z, grueso((i / AN) * LARGO)], i * 4);
      bB.set([...S, sombra && h > 0 ? AGUA.relieve(x - SUNK[0] * h, z - SUNK[2] * h) : p0], i * 4);
    }
  }
  const crz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    aDibujar = v => {
      if (v.vi || !MUNDO_P || !enD(v.eye[0] + WR.x)) return [];
      return [G, ...MANADA].filter(g => g.c.fuera && (g !== G || G.on) && dist(g.c.A[0], g.c.A[2], v.eye[0] + WR.x, v.eye[2] + WR.z) < 260);
    };
  MOTOR.pase('gusanos', 232, v => {
    const l = aDibujar(v);
    if (!l.length) return;
    const { p, u } = P_GUS;
    gl.useProgram(p);
    cargarLuz(u, v);
    gl.uniform1i(u.uNz, 2);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(MALLA.a);
    for (const g of l) {
      const abajo = g !== G || !G.fuera;
      anillos(g, false);
      gl.uniform4fv(u['uA[0]'] ?? u.uA, bA);
      gl.uniform4fv(u['uB[0]'] ?? u.uB, bB);
      gl.uniform3f(u.uCo, g === G ? G.abre : 0, 0, 0);
      gl.uniform4f(u.uEs, g === G ? G.furia : 0, g === G ? G.flash : 0, (performance.now() / 1000) % 1000, abajo ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, abajo ? MALLA.cuerpo : MALLA.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
  });
  MOTOR.pase('', 236.2, v => {
    if (!G.on || !G.fuera || !aDibujar(v).includes(G)) return;
    const { p, u } = P_SOM_G,
      k = Math.min(1, 3 / (Math.hypot(SUNK[0], SUNK[2]) || 1));
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    anillos(G, true);
    gl.uniform4fv(u['uA[0]'] ?? u.uA, bA);
    gl.uniform4fv(u['uB[0]'] ?? u.uB, bB);
    gl.uniform3f(u.uCo, G.abre, SUNK[0] * k, SUNK[2] * k);
    gl.uniform1f(u.uOs, 0.52 * SOL_D.dia);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS); // donde ya hay sombra, no se oscurece otra vez
    gl.depthMask(true);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE);
    gl.bindVertexArray(MALLA.a);
    gl.drawElements(gl.TRIANGLES, MALLA.n, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.depthFunc(gl.LEQUAL);
  });
  window.GUSANOS = { G, rayo, tiro, boca, expuesto, despertar: despertarG, cambiar: cambiarG, manada: () => MANADA };
}
