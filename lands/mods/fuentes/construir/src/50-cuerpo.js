// ==================== 5. estar adentro: pisar, chocar, la cámara y usar las cosas ====================
const PIES = new WeakMap(); // jugador -> { g: alto de lo que pisa, v: caída }
const pies = j => {
  let q = PIES.get(j);
  if (!q) PIES.set(j, (q = { g: j.P.g || 0, v: 0 }));
  return q;
};
// lo más alto que se puede pisar en un punto sin saltar, viniendo con los pies a esa altura
// El que salta lleva su altura en el cuerpo que anda (root); human.position es una copia. Con cambiar solo la copia,
// el que saltaba desde un muelle aparecía de golpe en el fondo del mar: el piso bajaba y él no quedaba en el aire
const subirCuerpo = (L, dy) => {
  const y = Math.max(0.002, L.human.position.y + dy);
  L.human.position.y = y;
  if (L.root) L.root.position.y = y;
};
// lo que se mueve y se pisa (un barco): lo pone otro mod en CONSTRUIR.pisos, (x, z, pie) => altura o null
// Lo derecho y lo girado juntos: cada casa girada contesta por lo suyo, en su grilla
function sueloFijo(x, z, pie) {
  let y = sueloFijo_(x, z, pie);
  for (const G of cercaG(x, z)) y = Math.max(y, sueloFijo_(...aLaCasaG(G, x, z), pie));
  return y;
}
function tope(x, z, pie) {
  let y = tope_(x, z, pie);
  for (const G of cercaG(x, z)) y = Math.min(y, tope_(...aLaCasaG(G, x, z), pie));
  return y;
}
function chocar(q, pie, nada) {
  chocar_(q, pie, nada);
  for (const G of cercaG(q.x, q.z)) {
    const [x, z] = aLaCasaG(G, q.x, q.z),
      [ax, az] = aLaCasaG(G, q.ax ?? q.x, q.az ?? q.z),
      w = { x, z, ax, az };
    chocar_(w, pie, nada);
    if (w.x !== x || w.z !== z) [q.x, q.z] = alMundoG(G, w.x, w.z);
  }
}
const hayAlgo = (x, y, z) => hayAlgo_(x, y, z) || cercaG(x, z).some(G => { const [a, b] = aLaCasaG(G, x, z); return hayAlgo_(a, y, b); });
function suelo(x, z, pie) {
  let y = sueloFijo(x, z, pie);
  for (const f of window.CONSTRUIR?.pisos || []) {
    const h = f(x, z, pie);
    if (h !== null && h <= pie + 0.5 && h > y) y = h;
  }
  return y;
}
function sueloFijo_(x, z, pie) {
  const c = claveC(Math.floor(x), Math.floor(z)),
    tope = pie + 0.5;
  // el suelo del mundo, si no estás abajo de él ni hay un hueco
  const pil = NIV[0].pil.get(c),
    base = pil ? -pil[0] / 100 : MAR ? mundoY(x, z) : 0;
  // si está más abajo pero ahí no hay nada cavado (viene de la arena, por ejemplo), también es el suelo del mundo
  // adentro de un cuarto metido en la montaña, la roca de alrededor no cuenta
  const nP = Math.floor((pie + 0.3) / H),
    metido = nP > 0 && base > nP * H - 0.4 && NIV[nP]?.cuarto.has(c);
  let y = !metido && !NIV[0].agujero.has(c) && (tope >= base || !cavada(Math.min(-1, Math.floor((pie + 0.1) / H)), c)) ? base : -1e9;
  const arriba = Math.min(NIVELES, Math.floor((tope + 0.1) / H));
  for (let n = arriba; n >= Math.max(MINN, Math.min(0, arriba) - 2); n--) {
    const N = NIV[n],
      b = altoDe(n);
    if (b <= tope && b > y && N.piso.has(c)) y = b;
    const e = N.escC.get(c);
    if (e) {
      const h = altoEscalon(e, x, z, 0.14);
      if (h <= tope && h > y) y = h;
    }
  }
  if (y === -1e9) {
    // en un hueco: lo primero que haya más abajo
    for (let n = arriba - 3; n >= MINN && y === -1e9; n--) if (NIV[n].piso.has(c)) y = altoDe(n);
    if (y === -1e9) y = tope >= 0 ? 0 : Math.max(MINN, Math.floor(pie / H)) * H;
  }
  if (HAYB)
    for (const e of bajadasEn(x, z)) {
      const h = altoBajada(e, x, z);
      if (h !== null && h <= tope && h > y) y = h;
    }
  if (pie > -1)
    for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) {
      if (t.def.plano) continue;
      const h = t.forma.alto(x, z);
      if (h !== null && h + 0.13 <= tope && h + 0.13 > y) y = h + 0.13;
    }
  return y;
}
// a qué altura está el escalón que hay en un punto
function altoEscalon(e, x, z, mas) {
  const [dx, dz] = RUMBO[e.v[0] & 3],
    u = dx ? (dx > 0 ? x - e.x : e.x + 1 - x) : dz > 0 ? z - e.z : e.z + 1 - z,
    b = altoDe(e.n);
  return b + ((altoDe(e.n + 1) - b) * clamp(u + mas, 0, 4)) / 4;
}
// lo más bajo que hay arriba de los pies: cielorrasos, techos y la panza de las escaleras
function tope_(x, z, pie) {
  const c = claveC(Math.floor(x), Math.floor(z)),
    desde = Math.max(MINN, Math.floor(pie / H));
  let y = 1e9;
  for (let n = desde; n <= Math.min(NIVELES, desde + 2); n++) {
    const N = NIV[n],
      b = altoDe(n);
    if (n > 0 || (MAR && pie < b - 0.5 && (enMar(n - 1, Math.floor(x), Math.floor(z)) || (!n && !cavada(-1, c))))) {
      if (N.piso.has(c) && pie < b - 0.5) y = Math.min(y, b - LOSA);
    } else if (pie < n * H - 0.5 && cavada(n - 1, c) && !N.agujero.has(c)) y = Math.min(y, n * H - LOSA);
    const e = N.escC.get(c);
    if (e) {
      const h = altoEscalon(e, x, z, 0);
      if (pie < h - 0.5 && pie > n * H - 0.2) y = Math.min(y, Math.max(n * H, h - 0.5));
    }
  }
  if (pie > -1)
    for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) {
      if (t.def.plano) continue;
      const h = t.forma.alto(x, z);
      if (h !== null && pie < h - 0.4) y = Math.min(y, h);
    }
  return y;
}
// lleva a alguien de donde estaba a donde quiere ir, de a tramos cortos: así ni volando a fondo se atraviesa nada.
// q: { x, y, z, ax, ay, az }, con y la altura de los pies. En q.golpe queda si dio contra algo de arriba
const TRAMO = 0.2;
function llevar(q, alto, max, nada) {
  const dx = q.x - q.ax,
    dy = q.y - q.ay,
    dz = q.z - q.az,
    l = Math.hypot(dx, dy, dz);
  // más lejos de lo que da su velocidad no es moverse: es aparecer en otro lado (ir con un amigo, por ejemplo)
  const n = l > max ? 1 : Math.max(1, Math.ceil(l / TRAMO)),
    c = l > max ? { x: q.x, y: q.y, z: q.z } : { x: q.ax, y: q.ay, z: q.az },
    paso = l > max ? [0, 0, 0] : [dx / n, dy / n, dz / n],
    // ¿entra parado en ese lugar?
    // y a la altura a la que va: el que viene saltando y da contra el canto de un piso no pasa para abajo de golpe
    entra = (x, z, y) => tope(x, z, y) - alto >= Math.max(suelo(x, z, y) - 0.03, y - 0.35);
  for (let i = 0; i < n; i++) {
    const { x, y, z } = c;
    c.ax = x;
    c.az = z;
    c.x += paso[0];
    c.z += paso[2];
    // dos vueltas: en una esquina, salir de una pared puede meterte en la otra
    chocar(c, y, nada);
    chocar(c, y, nada);
    if (!entra(c.x, c.z, y) && entra(x, z, y)) {
      // no entra: si puede, se desliza para un costado; si no, no avanza
      if (entra(c.x, z, y)) c.z = z;
      else if (entra(x, c.z, y)) c.x = x;
      else [c.x, c.z] = [x, z];
    }
    const t = tope(c.x, c.z, y) - alto,
      s = suelo(c.x, c.z, y);
    c.y = y + paso[1];
    if (c.y > t && t >= s - 0.03) {
      if (paso[1] > 0) q.golpe = true;
      c.y = Math.max(t, s);
    }
    // bajando, lo que se puede pisar frena
    if (paso[1] < 0 && c.y < s) c.y = s;
  }
  q.x = c.x;
  q.y = c.y;
  q.z = c.z;
}
// empuja un círculo afuera de un tramo de pared
// punta: el radio a lo largo en los extremos. Más chico en una puerta, para que se pueda pasar sin engancharse en el marco
function correrDe(q, x0, z0, x1, z1, r, punta) {
  const dx = x1 - x0,
    dz = z1 - z0,
    l = dx * dx + dz * dz,
    t = l ? clamp(((q.x - x0) * dx + (q.z - z0) * dz) / l, 0, 1) : 0,
    ex = q.x - x0 - dx * t,
    ez = q.z - z0 - dz * t,
    d = Math.hypot(ex, ez);
  if (d >= r) return;
  if (punta && d > 1e-4 && (t === 0 || t === 1)) {
    const m = Math.sqrt(l) || 1,
      a = (ex * dx + ez * dz) / m,
      b = (-ex * dz + ez * dx) / m,
      e = Math.hypot(a / punta, b / r);
    if (e >= 1) return;
    const k = 1 / Math.max(e, 0.05) - 1;
    q.x += ex * k;
    q.z += ez * k;
    return;
  }
  if (d < 1e-4) {
    // justo en el medio: para el lado de donde venía
    const s = Math.sign((q.ax - x0) * -dz + (q.az - z0) * dx) || 1,
      m = Math.sqrt(l) || 1;
    q.x += (-dz / m) * r * s;
    q.z += (dx / m) * r * s;
    return;
  }
  q.x += (ex / d) * (r - d);
  q.z += (ez / d) * (r - d);
}
const CUERPO = 0.27;
// qué partes de una abertura no dejan pasar, a lo largo. Sale de sus propios dibujos, así vale también para las de otros mods
const HUELLAS = new WeakMap();
const huella = o => {
  let l = HUELLAS.get(o);
  if (l) return l;
  l = [];
  HUELLAS.set(o, l);
  // lo que está a la altura del cuerpo y es más ancho que un marco
  if (o.dibujar) o.dibujar((u0, u1, y0, y1) => y0 < 1.5 && y1 > 0.4 && u1 - u0 > 0.12 && l.push([u0, u1]));
  return l;
};
function tapado(o) {
  const { def, v, abre } = o,
    L = def.ancho,
    k = abre * abre * (3 - 2 * abre),
    l = huella(def).filter(([a, b]) => b > def.hueco[0] + 0.06 && a < def.hueco[1] - 0.06);
  for (const h of def.hojas) {
    // la que gira deja pasar apenas se corre; la que sube, cuando ya no toca la cabeza; la que se desliza tapa siempre donde está
    if (h.desliza ? false : h.sube ? h.sube * k > 1.75 : abre > 0.3) continue;
    const c = h.desliza ? h.desliza * k : 0;
    for (const [a, b] of huella(h)) l.push(h.reves ? [h.eje - b - c, h.eje - a - c] : [h.eje + a + c, h.eje + b + c]);
  }
  return v[2] & 2 ? l.map(([a, b]) => [L - b, L - a]) : l;
}
// contra las paredes de la pileta
function chocarPileta(q, pie, cx, cz) {
  const N = NIV[0].pil,
    alto = (x, z) => {
      const v = N.get(claveC(x, z));
      return v ? -v[0] / 100 : mundoY(x + 0.5, z + 0.5);
    };
  if (!N.has(claveC(Math.floor(q.ax), Math.floor(q.az))) && !N.has(claveC(cx, cz))) return;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const x = cx + i,
        z = cz + j,
        a = pie + 0.5 < alto(x, z);
      if (a !== pie + 0.5 < alto(x - 1, z)) correrDe(q, x, z, x, z + 1, CUERPO);
      if (a !== pie + 0.5 < alto(x, z - 1)) correrDe(q, x, z, x + 1, z, CUERPO);
    }
}
function chocarPostes(q, pie) {
  const X = Math.round(q.x),
    Z = Math.round(q.z);
  for (let n = Math.max(MINN, Math.ceil((pie + 0.4) / H)); n <= Math.min(NIVELES, Math.max(0, Math.floor(pie / H)) + 2); n++) {
    if (n < 0 && !MAR) continue;
    if (!trozo(n, tc(X), tc(Z)) && !trozo(n, tc(X - 1), tc(Z - 1))) continue;
    if (pie > altoDe(n) - 0.6) continue;
    const p = posteEn(n, X, Z);
    if (p && pie + 1.6 > pieDe(n, X, Z)) correrDe(q, X + p.dx, Z + p.dz, X + p.dx, Z + p.dz, CUERPO + 0.13);
  }
}
// La pared que sigue para arriba, de la altura del cuarto al techo inclinado: los mismos tramos que dibuja techo().
// f(x, z, d, desde, alto, w): desde qué altura, y alto(u) hasta cuál, con u de 0 a 1 a lo largo. Corta si f devuelve true
function hastiales(cx, cz, f) {
  for (const t of TECHOS_C.get(tc(cx) + '|' + tc(cz)) || []) {
    if (t.def.plano) continue;
    const F = (t.forma ||= formaTecho(t)),
      casa = esCasaT(t),
      y0 = (t.n + 1) * H;
    for (let x = Math.max(t.x0, cx - 1); x <= Math.min(t.x1, cx + 2); x++)
      for (let z = Math.max(t.z0, cz - 1); z <= Math.min(t.z1, cz + 2); z++)
        for (let d = 0; d < 2; d++) {
          if (d ? z >= t.z1 : x >= t.x1) continue;
          const borde = d ? x === t.x0 || x === t.x1 : z === t.z0 || z === t.z1;
          if (borde && !t.def.hastiales) continue;
          const w = NIV[t.n].pared.get(claveP(x, z, d)),
            propia = !!w && cierraDe(w);
          if (!propia && (!borde || casa)) continue;
          const alto = u => F.alto(d ? x : x + u, d ? z + u : z) ?? y0;
          if (Math.max(alto(0), alto(0.5), alto(1)) < y0 + SUBE_MIN) continue;
          let desde = () => y0;
          // sin pared abajo y con otro techo que pasa por ahí, queda abierto hasta el otro
          if (!propia)
            desde = u => {
              const X = d ? x : x + u,
                Z = d ? z + u : z;
              let y = y0;
              for (const o of TECHOS_C.get(tc(X) + '|' + tc(Z)) || []) if (o.k !== t.k && o.n === t.n && !o.def.plano && X >= o.x0 && X <= o.x1 && Z >= o.z0 && Z <= o.z1) y = Math.max(y, (o.forma ||= formaTecho(o)).alto(X, Z) ?? 0);
              return y;
            };
          if (f(x, z, d, desde, alto, w)) return true;
        }
  }
  return false;
}
// nada: va acostado, así que pasa por lugares más bajos
function chocar_(q, pie, nada) {
  const cabe = nada ? 1.2 : 1.7;
  const cx = Math.floor(q.x),
    cz = Math.floor(q.z);
  const nPie = Math.floor(pie / H);
  if (NIV[0].pil.size && pie < 0) chocarPileta(q, pie, cx, cz);
  chocarPostes(q, pie);
  for (let n = Math.max(MINN + 1, nPie - 1); n <= Math.min(NIVELES - 1, nPie + 1); n++) {
    const b = n * H;
    if (pie > b + H - 0.1 || pie + cabe < b) continue;
    const N = NIV[n];
    if (N.pared.size)
      for (let i = -1; i < 3; i++)
        for (let j = -1; j < 3; j++)
          for (let d = 0; d < 2; d++) {
            const x = cx + i,
              z = cz + j,
              v = N.pared.get(claveP(x, z, d));
            if (!v) continue;
            const def = PAREDES.get(v[0]);
            if (!def || pie > b + def.alto - 0.12) continue;
            const r = CUERPO + (def.dibujar ? 0.04 : def.grosor / 2),
              h = N.hueco.get(claveP(x, z, d));
            let l = [[0, 1]];
            if (h && h.o.def.pasa) {
              // el marco a los costados, y lo que esté cerrado en el medio: un paño fijo, una hoja que todavía no se abrió
              const L = h.o.def.ancho,
                g = h.o.v[2] & 2,
                [a, c] = g ? [L - h.o.def.hueco[1], L - h.o.def.hueco[0]] : h.o.def.hueco;
              for (const [p, s] of [[0, a], [c, L], ...tapado(h.o)]) {
                const u0 = Math.max(0, p - h.i),
                  u1 = Math.min(1, s - h.i);
                if (u1 > u0) correrDe(q, d ? x : x + u0, d ? z + u0 : z, d ? x : x + u1, d ? z + u1 : z, r, 0.2);
              }
              continue;
            }
            for (const [p, s] of l) correrDe(q, d ? x : x + p, d ? z + p : z, d ? x : x + s, d ? z + s : z, r);
          }
    if (pie > b - 0.3 && NIV[n - 1].agujero.size + N.agujero.size)
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          const e = N.agujero.get(claveC(cx + i, cz + j));
          if (e) for (const [x, z, d] of bordesHueco(e)) correrDe(q, x, z, d ? x : x + 1, d ? z + 1 : z, CUERPO + 0.03);
        }
    // el vidrio de los tubos y las escaleras que pasan por el agua
    if (n < 0 && MAR && N.tubo.size + N.escC.size + N.agujero.size)
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (solito(n, cx + i, cz + j)) for (const [x, z, d] of vidriosDe(n, cx + i, cz + j)) correrDe(q, x, z, d ? x : x + 1, d ? z + 1 : z, CUERPO + 0.02);
    // bajo tierra, lo que no se cavó no deja pasar
    if (n < 0 && !(MAR && alAire(q.x, pie + 0.3, q.z)))
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          const x = cx + i,
            z = cz + j,
            aca = maciza(n, x, z);
          if (aca !== maciza(n, x - 1, z)) correrDe(q, x, z, x, z + 1, CUERPO);
          if (aca !== maciza(n, x, z - 1)) correrDe(q, x, z, x + 1, z, CUERPO);
        }
  }
  if (pie + cabe > H)
    hastiales(cx, cz, (x, z, d, desde, alto, w) => {
      const u = clamp(d ? q.z - z : q.x - x, 0, 1);
      if (pie < alto(u) - 0.12 && pie + cabe > desde(u)) correrDe(q, x, z, d ? x : x + 1, d ? z + 1 : z, CUERPO + (w && PAREDES.get(w[0])?.dibujar ? 0.04 : GRUESO / 2));
    });
  for (let n = Math.max(MINN, nPie - 1); n <= Math.min(NIVELES, nPie + 1); n++) for (const m of mueblesEn(n, q.x - 4, q.z - 4, q.x + 4, q.z + 4)) {
    const def = m.def;
    if (!def || def.en === 'a' || def.pasa || Math.abs(m.x - q.x) > 4 || Math.abs(m.z - q.z) > 4) continue;
    // choque: si para chocar cuenta menos que para apuntarle
    const c = def.choque || def.caja;
    if (pie > m.y + c[3] - 0.15 || pie + 1.7 < m.y + c[2] || c[3] - c[2] < 0.12) continue;
    const tr = TRONCO[def.id] ?? def.tronco;
    if (tr !== undefined) {
      if (tr) correrDe(q, m.x, m.z, m.x, m.z, CUERPO + tr);
      continue;
    }
    const s = Math.sin(m.a),
      k = Math.cos(m.a),
      dx = q.x - m.x,
      dz = q.z - m.z,
      lx = dx * k - dz * s,
      lz = dx * s + dz * k,
      g = CUERPO - 0.03,
      a = [lx - c[0] + g, c[1] + g - lx, lz - c[4] + g, c[5] + g - lz],
      e = Math.min(...a);
    if (e <= 0) continue;
    const i = a.indexOf(e),
      ux = i === 0 ? -e : i === 1 ? e : 0,
      uz = i === 2 ? -e : i === 3 ? e : 0;
    q.x += ux * k + uz * s;
    q.z += -ux * s + uz * k;
  }
}
MOTOR.cuando(
  'paso',
  dt => {
    if (!HAY) {
      // si se borró todo, nadie queda flotando
      for (const j of TODOS()) if (PIES.has(j)) PIES.delete(j);
      return;
    }
    for (const j of TODOS()) {
      const q = j.P,
        e = pies(j),
        s = SENTADOS.get(j);
      let x = q.x + j.WR.x,
        z = q.z + j.WR.z;
      // nadando o trepando, la altura la lleva el agua
      if (MAR && (MAR.lleva ? MAR.lleva(j) : j.paso && j.paso.name !== 'volar' && (MAR.nada(j) || MAR.trepa(j)))) {
        e.g = q.g;
        if (MAR.trepa(j)) {
          [e.x, e.y, e.z, e.v] = [x, q.g, z, 0];
          continue;
        }
      }
      if (j.red && e.trepa && treparOtro(j, e, dt)) {
        [e.x, e.y, e.z] = [x, e.g, z];
        continue;
      }
      if (j.red && e.dicho) usarDicho(j, e);
      if (j.red && !s && e.real) corregirAltura(j, e, dt);
      if (s && s.sale === null) {
        e.g = s.y;
        e.v = 0;
        q.g = s.y;
        continue;
      }
      if (!j.red) {
        const y = e.g + q.y,
          c = { x, y, z, ax: e.x ?? x, ay: e.y ?? y, az: e.z ?? z };
        const lejos = !hayCerca(x, z) && !hayCerca(c.ax, c.az);
        if (!lejos) llevar(c, MAR && MAR.nada(j) ? 1.5 : j.AC.cro ? 1.35 : 1.74, 1 + Math.hypot(q.vx, q.vy, q.vz) * dt * 1.6, MAR && MAR.nada(j));
        const choco = Math.hypot(c.x - x, c.z - z) > 0.02,
          L = j.paso ? null : j.AC.L;
        q.x += c.x - x;
        q.z += c.z - z;
        if (choco && j.paso && e.x !== undefined) {
          // volando contra una pared: se queda sin el envión que lo llevaba para ahí
          const t = Math.max(dt, 1e-3);
          if (Math.abs(q.vx) > Math.abs((c.x - e.x) / t)) q.vx = (c.x - e.x) / t;
          if (Math.abs(q.vz) > Math.abs((c.z - e.z) / t)) q.vz = (c.z - e.z) / t;
        }
        x = c.x;
        z = c.z;
        if (Math.abs(c.y - y) > 1e-4 && q.y > 0.001) {
          const nueva = Math.max(0.002, c.y - e.g);
          if (L) subirCuerpo(L, nueva - q.y);
          q.y = nueva;
        }
        if (c.golpe) {
          // dio con la cabeza: no sigue subiendo
          q.vy = Math.min(0, q.vy);
          if (L) L.body.state.verticalVelocity = Math.min(0, L.body.state.verticalVelocity);
        }
      }
      const aire = q.y > 0.05,
        g = suelo(x, z, e.g + q.y),
        d = g - e.g;
      if (aire) {
        // en el aire los pies siguen donde están, aunque cambie lo que hay abajo
        if (d) {
          e.g = g;
          const y = Math.max(0.002, q.y - d),
            corre = y - q.y;
          q.y = y;
          const L = j.AC.L;
          if (L?.human?.position && !(j.paso && j === JUG[0])) subirCuerpo(L, corre);
        }
        e.v = 0;
      } else if (d > 0) {
        e.g += d * Math.min(1, dt * 16);
        e.v = 0;
      } else if (d < 0) {
        if (d > -0.35) e.g += d * Math.min(1, dt * 16);
        else {
          e.v += 16 * dt;
          e.g = Math.max(g, e.g - e.v * dt);
        }
      } else e.v = 0;
      q.g = e.g;
      e.x = x;
      e.y = e.g + q.y;
      e.z = z;
    }
  },
  25,
);
// la arena y el agua ya acomodaron a cada uno: se sigue desde ahí
if (MAR)
  MOTOR.cuando(
    'paso',
    () => {
      if (!HAY) return;
      for (const j of TODOS()) {
        const e = PIES.get(j);
        if (!e) continue;
        e.g = j.P.g;
        e.y = e.g + j.P.y;
      }
    },
    27,
  );
// en qué altura anda cada uno: solo hace falta contarlo cuando cambia de piso
// y apenas deja de nadar o de trepar: ahí la altura la llevaba el agua, y hay que decir justo dónde quedó
let gDicha = 0,
  gLleva = false,
  gTrepa = 0,
  gOtra = 0; // cuánto falta para repetirlo, por si el aviso del agua llega después
const llevado = j => !!MAR && (MAR.lleva ? MAR.lleva(j) : MAR.nada(j) || MAR.trepa(j));
MOTOR.cuando('cuadro', dt => {
  if (!NET.on || !HAY) return;
  const g = pies(JUG[0]).g,
    l = llevado(JUG[0]),
    baja = gLleva && !l;
  gLleva = l;
  if (baja) gOtra = 0.6;
  const repite = gOtra > 0 && (gOtra -= dt) <= 0 && !l;
  // trepando, va contando por dónde anda
  if (MAR && MAR.trepa(JUG[0])) {
    if ((gTrepa -= dt) <= 0) (gTrepa = 0.12), enviar(['construir-t', Math.round(JUG[0].P.g * 100) / 100]);
    return;
  }
  if (baja || repite) enviar(['construir-g', Math.round((gDicha = g) * 100) / 10, 1]);
  // subiendo una loma no hace falta contarlo: el otro ve la misma loma
  else if (Math.abs(g - gDicha) > 1.2 && Math.abs(g - mundoY(JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z)) < 0.6) gDicha = g;
  else if (Math.abs(g - gDicha) > 1.2) enviar(['construir-g', Math.round((gDicha = g) * 10)]);
});
MOTOR.cuando('bienvenida', mandarle => Math.abs(gDicha) > 1 && mandarle(['construir-g', Math.round(gDicha * 10)]));
MOTOR.mensaje('construir-g', (m, de) => {
  const j = porId(de);
  if (!j || !Number.isFinite(m[1])) return;
  pies(j).dicho = [clamp(m[1] / 10, -3000, 600), m[2] ? 0.25 : 1.5];
});
MOTOR.mensaje('construir-t', (m, de) => {
  const j = porId(de);
  if (j && Number.isFinite(m[1])) pies(j).trepa = { y: clamp(m[1], -3000, 600), t: performance.now() };
});
// otro que sube o baja por una escalerita: va a la altura que cuenta
function treparOtro(j, e, dt) {
  const T = e.trepa;
  if (!T) return false;
  if (performance.now() - T.t > 700 || e.dicho) return (e.trepa = null), false;
  e.g = Math.abs(T.y - e.g) > 3.5 ? T.y : e.g + (T.y - e.g) * Math.min(1, dt * 9);
  e.v = 0;
  j.P.g = e.g;
  return true;
}
const TREPA_K = new WeakMap();
MOTOR.cuando('pose', (j, T) => {
  if (!j.red || !HAY) return;
  const e = PIES.get(j),
    k = clamp((TREPA_K.get(j) || 0) + (e?.trepa ? 0.12 : -0.12), 0, 1);
  TREPA_K.set(j, k);
  if (!k) return;
  // manos y pies se turnan: un tranco cada dos travesaños
  const s = Math.sin((e.g / 0.58) * Math.PI) * 24;
  MOTOR.posar(T, { pecho: [6, 0, 0], brazoI: [-128 - s, 0, 0], antebrazoI: [-150 - s, 0, 0], brazoD: [-128 + s, 0, 0], antebrazoD: [-150 + s, 0, 0], piernaI: [-34 + s, 0, 0], pantorrillaI: [14, 0, 0], piernaD: [-34 - s, 0, 0], pantorrillaD: [14, 0, 0] }, k);
});
// lo que dijo se usa cuando el agua ya no lo lleva
// y cada tanto se cuenta la altura justa: si a alguien se lo ve en otro piso un rato, se lo pone donde está de verdad
let gCada = 0;
MOTOR.cuando('cuadro', dt => {
  if (!NET.on || !HAY || (gCada += dt) < 0.5) return;
  gCada = 0;
  if (!llevado(JUG[0])) enviar(['construir-y', Math.round(pies(JUG[0]).g * 100) / 100]);
});
MOTOR.mensaje('construir-y', (m, de) => {
  const j = porId(de);
  if (j && Number.isFinite(m[1])) pies(j).real = { y: clamp(m[1], -3000, 600), t: performance.now() };
});
function corregirAltura(j, e, dt) {
  const R = e.real,
    d = R && performance.now() - R.t < 1500 ? Math.abs(R.y - e.g) : 0;
  e.mal = d > 0.9 ? (e.mal || 0) + dt : 0;
  if (d < 2.6 && e.mal < 0.8) return;
  e.g = j.P.g = R.y;
  e.v = e.mal = 0;
}
function usarDicho(j, e) {
  const [g, margen] = e.dicho;
  e.dicho = null;
  if (Math.abs(e.g - g) > margen) e.g = j.P.g = g;
}

// ---------- las puertas se abren solas ----------
MOTOR.cuando('cuadro', dt => {
  if (!PUERTAS.size) return;
  // auto: por dónde va a pasar alguien manejando (CONSTRUIR.manejan). Le abre solo lo que es bastante ancho para que entre
  const autos = ED.on ? [] : (window.CONSTRUIR?.manejan || []).flatMap(f => f()).map(([x, y, z]) => [x, y, z, true]),
    gente = [...TODOS().map(j => [j.P.x + j.WR.x, j.P.y + (j.P.g || 0), j.P.z + j.WR.z, false]), ...autos].flatMap(p => [p, ...cercaG(p[0], p[2], 3).map(G => { const [a, b] = aLaCasaG(G, p[0], p[2]); return [a, p[1], b, p[3]]; })]),
    mirar = new Set(abiertas);
  // solo las que tienen a alguien cerca, y las que se están cerrando
  if (!ED.on)
    for (const [x, y, z] of gente) {
      const n = Math.round(y / H);
      for (let cx = tc(x - 4); cx <= tc(x + 4); cx++) for (let cz = tc(z - 4); cz <= tc(z + 4); cz++) for (const o of trozo(n, cx, cz)?.aberturas || []) if (o.def.hojas.length) mirar.add(o);
    }
  for (const o of mirar) {
    if (!PUERTAS.has(o)) {
      abiertas.delete(o);
      continue;
    }
    const m = o.def.ancho / 2,
      x = o.d ? o.x : o.x + m,
      z = o.d ? o.z + m : o.z,
      ancha = o.def.hueco[1] - o.def.hueco[0] > 2.2,
      cerca = !ED.on && gente.some(p => (!p[3] || ancha) && Math.hypot(p[0] - x, p[2] - z) < m + (p[3] ? 0.6 : 0.95) && Math.abs(p[1] - o.n * H) < 1.5),
      a = clamp(o.abre + (cerca ? dt : -dt) * (o.def.hojas[0].sube ? 1.1 : 2.6), 0, 1);
    if (a !== o.abre) {
      // suena al arrancar a abrirse, y al dar contra el marco
      if (!o.abre || !a) {
        const porton = o.def.hojas[0].sube;
        MOTOR.ruido(porton ? 'baul' : a ? 'casaAbre' : 'casaCierra', a ? 0.5 : 0.6, { x, z, y: o.n * H + 1, alcance: 22, ritmo: porton ? 0.8 : 1 });
      }
      o.abre = a;
      const T = trozoEn(o.n, o.x, o.z);
      if (T) T.sucioH = true;
      moverAfuera(o);
      cambioPuerta(o);
    }
    if (a) abiertas.add(o);
    else abiertas.delete(o);
  }
});
const abiertas = new Set();

// ---------- la cámara no atraviesa paredes ----------
function hayAlgo_(x, y, z) {
  const n = Math.floor(y / H),
    N = NIV[n];
  if (!N) return y < 0 && !(MAR && alAire(x, y, z));
  const cx = Math.floor(x),
    cz = Math.floor(z),
    h = y - n * H,
    r = 0.16;
  const muro = (X, Z, d, u) => {
    const v = N.pared.get(claveP(X, Z, d));
    if (!v) return false;
    const def = PAREDES.get(v[0]);
    if (!def || (def.dibujar && !def.cierra) || h > def.alto) return false;
    const q = N.hueco.get(claveP(X, Z, d));
    if (q) {
      const g = q.o.v[2] & 2,
        a = (g ? q.o.def.ancho - q.o.def.hueco[1] : q.o.def.hueco[0]) - q.i,
        b = (g ? q.o.def.ancho - q.o.def.hueco[0] : q.o.def.hueco[1]) - q.i;
      if (q.o.def.pasa && u > a + 0.05 && u < b - 0.05 && h < q.o.def.hueco[3]) return false;
    }
    return true;
  };
  const fx = x - cx,
    fz = z - cz;
  if (fx < r && muro(cx, cz, 1, fz)) return true;
  if (fx > 1 - r && muro(cx + 1, cz, 1, fz)) return true;
  if (fz < r && muro(cx, cz, 0, fx)) return true;
  if (fz > 1 - r && muro(cx, cz + 1, 0, fx)) return true;
  const c = claveC(cx, cz);
  if (n < 0 && MAR && alAire(x, y, z)) {
    const p = NIV[0].pil.get(c);
    if (p) {
      const otra = (X, Z) => NIV[0].pil.has(claveC(X, Z));
      return y < -p[0] / 100 + 0.12 || (y < 0.05 && ((fx < r && !otra(cx - 1, cz)) || (fx > 1 - r && !otra(cx + 1, cz)) || (fz < r && !otra(cx, cz - 1)) || (fz > 1 - r && !otra(cx, cz + 1))));
    }
    if (y < MAR.piso(x, z) + 0.05 || (h > H - LOSA - 0.12 && NIV[n + 1].piso.has(c)) || (h < 0.12 && N.piso.has(c))) return true;
    // el que está adentro no saca la cámara al agua
    return MAR.ojoSeco && enMar(n, cx, cz) && !seco(n, cx, cz);
  }
  if (n < 0) {
    if (!cavada(n, c)) return true;
    // cerca del borde de lo cavado
    if ((fx < r && !cavada(n, claveC(cx - 1, cz))) || (fx > 1 - r && !cavada(n, claveC(cx + 1, cz))) || (fz < r && !cavada(n, claveC(cx, cz - 1))) || (fz > 1 - r && !cavada(n, claveC(cx, cz + 1)))) return true;
    if (h > H - LOSA - 0.12 && !NIV[n + 1].agujero.has(c)) return true;
  } else if (h > H - LOSA - 0.12 && NIV[n + 1]?.piso.has(c)) return true;
  if (h < 0.12 && n && N.piso.has(c)) return true;
  if (
    n > 0 &&
    hastiales(cx, cz, (X, Z, d, desde, alto) => {
      const u = d ? z - Z : x - X;
      return Math.abs(d ? x - X : z - Z) < r && u >= 0 && u <= 1 && y < alto(u) && y > desde(u);
    })
  )
    return true;
  if (n >= 0)
    for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) {
      if (t.def.plano) continue;
      const a = t.forma.alto(x, z);
      if (a !== null && Math.abs(y - a - 0.06) < 0.25) return true;
    }
  return false;
}
// el juego no deja que la cámara baje del suelo: en un sótano, su piso es otro
{
  const antes = MUNDO.camaraMin;
  MUNDO.camaraMin = (x, z) => {
    const g = pies(JUG[0]).g;
    return HAY && g < -0.3 && !(MAR && alAire(x + JUG[0].WR.x, g + 0.5, z + JUG[0].WR.z)) ? Math.floor((g + 0.4) / H) * H + 0.2 : antes(x, z);
  };
}
const LEJOS = new WeakMap();
MOTOR.vista(c => {
  const j = c.j;
  if (!HAY || (ED.on && j === JUG[0]) || c.lejos < 0.05 || !hayCerca(j.P.x + j.WR.x, j.P.z + j.WR.z)) return;
  const cp = Math.cos(c.pitch),
    F = [Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp],
    R = [Math.cos(c.yaw), 0, Math.sin(c.yaw)],
    s = Math.min(1, c.lejos / 2) * 0.42,
    abajo = j.P.g < -0.3 && j.P.y < 1 && !(MAR && alAire(j.P.x + j.WR.x, j.P.g + 0.5, j.P.z + j.WR.z)),
    x = j.P.x + j.WR.x,
    y = j.P.y + j.P.g + 1.52,
    z = j.P.z + j.WR.z;
  let l = c.lejos,
    pega = false;
  for (let d = 0.12; d < c.lejos + 0.1; d += 0.12) {
    const q = Math.min(1, d / 0.8); // el corrimiento al hombro entra de a poco
    const X = x - F[0] * d + R[0] * s * q,
      Y = y - F[1] * d,
      Z = z - F[2] * d + R[2] * s * q;
    // bajando, que no quede metida en el pasto de afuera
    if (hayAlgo(X, Y, Z) || (abajo && Y > -0.3 && Y < 0.5 && !NIV[0].agujero.has(claveC(Math.floor(X), Math.floor(Z))))) {
      l = Math.max(0.02, d - 0.18);
      pega = true;
      break;
    }
  }
  const a = LEJOS.get(j) ?? l,
    n = l < a ? l : a + (l - a) * 0.12;
  LEJOS.set(j, n);
  c.lejos = Math.min(c.lejos, n);
  // pegada a la espalda, el cuerpo taparía todo: el motor no lo dibuja si la cámara está a menos de 75 cm
  if (pega && l < 0.95) j.CAM.c = Math.min(j.CAM.c, 0.7);
});

// ---------- usar las cosas: con la E (o el botón, en el teléfono) ----------
const cambiarEstado = (k, n) => {
  const v = DATOS.get(k);
  if (!v) return;
  const w = v.slice();
  w[7] = n;
  // prender y apagar puede cualquiera, aunque la casa no sea suya
  aplicar([[k, w]]);
  if (NET.on) enviar(['construir-usa', k, n]);
};
MOTOR.mensaje('construir-usa', m => {
  const v = TXT(m[1], 40) && m[1][0] === 'm' && DATOS.get(m[1]);
  if (!v || !Number.isInteger(m[2]) || m[2] < 0 || m[2] > 99) return;
  const w = v.slice();
  w[7] = m[2];
  aplicar([[m[1], w]]);
});
const usosDe = m => {
  const d = m.def,
    l = [];
  if (!d) return l;
  if (d.asiento) l.push({ texto: 'Sentarse', hacer: () => sentarse(m) });
  if (d.luz !== undefined || d.prende) {
    const on = prendidoDe(m);
    if (d.pantalla) l.push({ texto: on ? 'Apagar' : 'Prender', hacer: () => prenderTele(m) });
    else l.push({ texto: on ? 'Apagar' : 'Prender', hacer: () => (suena(on ? 'interruptorNo' : 'interruptor', 0.8), cambiarEstado(m.k, on ? (d.luz === undefined ? 0 : 2) : 1)) });
  }
  for (const u of [...(d.usos || []), ...(USOS.get(d.id) || [])]) l.push(u);
  return l;
};
let MIRA = null, // { m, uso }
  CERCA = false; // hay algo para usar por acá
// el puntito del medio: con eso se elige. Se ve apenas si hay algo cerca, y se prende al apuntarle
const PUNTITO = MOTOR.html('<i id="coPunto" hidden></i>');
const CARTEL = MOTOR.html('<button id="coUsa" type="button" hidden></button>');
MOTOR.estilo(
  `#coPunto{position:fixed;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px #0007;opacity:.38;z-index:2;pointer-events:none;transition:transform .12s,opacity .12s}#coPunto.ya{opacity:1;background:#ffc56b;transform:scale(1.5)}#coPunto[hidden]{display:none}#coUsa{position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:2;border:0;border-radius:8px;padding:9px 14px;background:#0b0f16d9;color:#fff;font:600 14px system-ui,sans-serif;pointer-events:none}#coUsa b{color:#ffc56b;font-weight:600}body.tactil #coUsa{pointer-events:auto;bottom:22%;padding:13px 18px}`,
);
const contextoDe = m0 => contexto_(enMundoM(m0));
const contexto_ = m => ({
  clave: m.k,
  mueble: m.def.id,
  estado: m.v[7],
  x: m.x,
  y: m.y,
  z: m.z,
  giro: m.a,
  nivel: m.n,
  // hasta qué altura se le puede apoyar algo arriba (si se puede), y cuánto ocupa: [x0, x1, y0, y1, z0, z1]
  sup: m.def.sup,
  nombre: m.def.nombre,
  caja: m.def.caja,
  // a qué altura está la lucecita, si es una lámpara
  altoLuz: m.def.luz === undefined ? undefined : m.y + (m.def.luz < 0 ? H - LOSA + m.def.luz : m.def.luz + (m.def.en === 'w' ? m.def.alto || 0 : 0)),
  jugador: JUG[0],
  cambiar: n => cambiarEstado(m.k, n),
});
const textoUso = (u, m) => (typeof u.texto === 'function' ? u.texto(contextoDe(m)) : u.texto);
function buscarMira() {
  // manejando algo: lo único que se puede es dejarlo. CONSTRUIR.fijo = { texto, nombre, hacer }
  const fijo = window.CONSTRUIR.fijo;
  if (fijo) return { nombre: fijo.nombre || '', uso: fijo };
  if (!HAY || ED.on || window.CONSTRUIR.ocupado || (MOTOR.menuAbierto && MOTOR.menuAbierto()) || (JUG[0].paso && !estaSentado())) return null;
  const v = MOTOR.ojo,
    j = JUG[0],
    x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z,
    y = j.P.y + j.P.g;
  if (!v) return null;
  let mejor = null,
    d = 1e9;
  const sentado = estaSentado();
  const o = [v.eye[0] + j.WR.x, v.eye[1], v.eye[2] + j.WR.z],
    F = v.F,
    // con la cámara atrás, lo que queda entre la cámara y uno no cuenta
    desde = Math.max(0, (x - o[0]) * F[0] + (y + 1.2 - o[1]) * F[1] + (z - o[2]) * F[2] - 0.35),
    // la misma mirada, en la grilla de cada casa girada que haya cerca
    marcos = [[o, F, x, z], ...cercaG(x, z, 6).map(G => { const [a, b] = aLaCasaG(G, o[0], o[2]); return [[a, o[1], b], dirG(G, F), ...aLaCasaG(G, x, z)]; })],
    pared = marcos.map(m => rayoPared(m[0], m[1], 12, 0)).filter(Boolean).sort((a, b) => a.t - b.t)[0],
    tapa = pared && pared.t > desde ? pared.t + 0.1 : 1e9;
  const nY = Math.round(y / H),
    cercanos = [];
  // también lo del piso de al lado si está casi a la misma altura: en la orilla, los pies pasan de un piso al otro
  for (const n of [nY, nY - 1, nY + 1])
    if (n >= MINN && n <= NIVELES && NIV[n]) for (const w of marcos) for (const m of mueblesEn(n, w[2] - 4, w[3] - 4, w[2] + 4, w[3] + 4)) if (n === nY || Math.abs(m.y - y) < 0.9) cercanos.push([m, ...w]);
  // lo primero que toca el puntito. Si no toca nada, lo que le pase rozando: así un cuchillo o un plato no cuestan
  let roza = 0.055;
  for (const [m, o, F, x, z] of cercanos) {
    if (!m.def || Math.hypot(m.x - x, m.z - z) > 4 || Math.abs(m.y - y) > 2.9) continue;
    if (Math.max(0, distanciaA(m, x, z)) > 2.3 || (m.hab !== habitacion(m.n, Math.floor(x), Math.floor(z)) && m.def.en !== 'w')) continue;
    const l = usosDe(m);
    // sentado se usa todo lo que esté a mano, menos las sillas: para pararse alcanza con moverse
    if (sentado && m.def.asiento !== undefined) continue;
    if (!l.length || !textoUso(l[0], m)) continue;
    CERCA = true;
    const q = rayoCaja(o, F, m, 0.02);
    if (q !== null && q >= desde && q < tapa) {
      if (d === 1e9 || !mejor || !mejor.toca || q < d) [mejor, d] = [{ m, uso: l[0], toca: true }, q];
      continue;
    }
    if (mejor && mejor.toca) continue;
    // qué tan lejos del puntito queda, en ángulo
    const c = m.def.caja,
      s = Math.sin(m.a),
      k = Math.cos(m.a),
      cx = (c[0] + c[1]) / 2,
      cz = (c[4] + c[5]) / 2,
      p = [m.x + cx * k + cz * s - o[0], m.y + (c[2] + c[3]) / 2 - o[1], m.z - cx * s + cz * k - o[2]],
      a = p[0] * F[0] + p[1] * F[1] + p[2] * F[2];
    if (a <= desde || a > tapa) continue;
    const fuera = Math.sqrt(Math.max(0, p[0] ** 2 + p[1] ** 2 + p[2] ** 2 - a * a)),
      radio = Math.min(c[1] - c[0], c[5] - c[4], 0.3) / 2,
      e = Math.max(0, fuera - radio) / a;
    if (e < roza) [mejor, roza] = [{ m, uso: l[0] }, e];
  }
  // cosas sueltas de otros mods, que no son muebles: CONSTRUIR.blancos.push(rayo => ({ t, texto, nombre, hacer, margen })) o null
  for (const f of window.CONSTRUIR.blancos) {
    let q;
    try {
      q = f({ o, F, desde, tapa, x, y, z });
    } catch (e) {
      // si el mod de otro falla, se deja de preguntarle: apuntar sigue andando
      console.error('Construir: falló algo para apuntar', e);
      window.CONSTRUIR.blancos = window.CONSTRUIR.blancos.filter(g => g !== f);
    }
    if (!q) continue;
    CERCA = true;
    // lo de adentro de un balde o arriba de un plato gana aunque el borde esté antes
    if (q.texto && q.t < tapa && (!mejor || !mejor.toca || q.t < d + (q.margen ?? 0.35))) [mejor, d] = [{ nombre: q.nombre || '', uso: { texto: q.texto, hacer: q.hacer }, toca: true }, q.t];
  }
  return mejor;
}
// de un punto al borde del mueble
function distanciaA(m, x, z) {
  const c = m.def.caja,
    s = Math.sin(m.a),
    k = Math.cos(m.a),
    dx = x - m.x,
    dz = z - m.z,
    lx = dx * k - dz * s,
    lz = dx * s + dz * k;
  return Math.hypot(Math.max(c[0] - lx, 0, lx - c[1]), Math.max(c[4] - lz, 0, lz - c[5]));
}
let miraT = 0;
MOTOR.cuando('cuadro', dt => {
  if ((miraT += dt) < 0.1) return;
  miraT = 0;
  CERCA = false;
  // otro mod puede decir qué se hace cuando no hay nada adelante: CONSTRUIR.sinMira = () => ({ texto, nombre, hacer }) o null
  MIRA = buscarMira();
  if (!MIRA && !ED.on) {
    const q = window.CONSTRUIR.sinMira?.();
    if (q) MIRA = { nombre: q.nombre || '', uso: q };
  }
  const t = MIRA ? textoUso(MIRA.uso, MIRA.m) : '';
  CARTEL.hidden = !t;
  if (MOBILE) {
    const b = document.getElementById('busa');
    b?.classList.toggle('ya', !!t);
    b?.setAttribute('aria-label', t || 'Usar');
  }
  // otro mod puede pedir el puntito (para apoyar algo en una mesa): CONSTRUIR.apuntar = true
  const ve = MIRA && (MIRA.m || MIRA.nombre !== undefined) ? true : (CERCA || window.CONSTRUIR.apuntar) && !window.CONSTRUIR.ocupado && !ED.on && (!JUG[0].paso || estaSentado()) && !(MOTOR.menuAbierto && MOTOR.menuAbierto());
  PUNTITO.hidden = !ve;
  PUNTITO.className = t ? 'ya' : '';
  if (ve && MOTOR.ojo) {
    PUNTITO.style.left = ((MOTOR.ojo.ox + bw / 2) / cv.width) * 100 + '%';
    PUNTITO.style.top = 100 - ((MOTOR.ojo.oy + bh / 2) / cv.height) * 100 + '%';
  }
  if (t) CARTEL.innerHTML = (MOBILE ? '' : '<b>E</b> ') + '<span></span>';
  // un texto que termina en \u200b (no se ve) ya dice qué es: no se le agrega el nombre
  if (t) CARTEL.lastChild.textContent = t + (t.endsWith('\u200b') ? '' : MIRA.m && MIRA.m.def ? ' · ' + MIRA.m.def.nombre : MIRA.nombre ? ' · ' + MIRA.nombre : '');
});
const usar = () => {
  if (!MIRA) return;
  const { m, uso } = MIRA;
  uso.hacer(m ? contextoDe(m) : {});
  miraT = 1;
};
CARTEL.addEventListener('click', usar);
MOTOR.tecla('KeyE', e => {
  if (!ED.on && !(e && e.repeat)) usar();
});
MOTOR.ayuda(126, 'E usa lo que tenés adelante: sentarse, prender, abrir');

// ---------- sentarse ----------
const SENTADOS = new Map(),
  POSE_S = {
    cadera: [-12, 0, 0],
    pecho: [-8, 0, 0],
    brazoI: [-22, 0, 9],
    antebrazoI: [-56, 0, -4],
    brazoD: [-22, 0, -9],
    antebrazoD: [-56, 0, 4],
    piernaI: [-85, 0, 0],
    pantorrillaI: [-8, 0, 0],
    piernaD: [-82, 0, 0],
    pantorrillaD: [-2, 0, 0],
    pieI: [0, 0, 0],
    pieD: [0, 0, 0],
  };
function sentarse(m) {
  m = enMundoM(m);
  const j = JUG[0],
    c = m.def.caja,
    s = Math.sin(m.a),
    k = Math.cos(m.a),
    dx = j.P.x + j.WR.x - m.x,
    dz = j.P.z + j.WR.z - m.z,
    ancho = c[1] - c[0],
    lugares = Math.max(1, Math.floor((ancho - 0.2) / 0.62)),
    lx = dx * k - dz * s;
  // el lugar libre más cercano
  let mejor = null,
    d = 1e9;
  for (let i = 0; i < lugares; i++) {
    const u = lugares === 1 ? 0 : (i - (lugares - 1) / 2) * Math.min(0.72, (ancho - 0.3) / lugares),
      w = clamp((c[4] + c[5]) / 2 + 0.02, -0.2, 0.2),
      x = m.x + u * k + w * s,
      z = m.z - u * s + w * k;
    if ([...SENTADOS].some(([q, a]) => q !== j && a.sale === null && Math.hypot(a.x - x, a.z - z) < 0.4)) continue;
    if (Math.abs(u - lx) < d) [mejor, d] = [[x, z], Math.abs(u - lx)];
  }
  if (!mejor) return aviso('Está ocupado');
  const a = { k: 0, sale: null, x: mejor[0], z: mejor[1], y: m.y, alto: m.def.asiento, yaw: Math.atan2(s, -k), de: [j.P.x + j.WR.x, j.P.z + j.WR.z] };
  SENTADOS.set(j, a);
  suena('tela', 0.6);
  j.paso = quietoSentado;
  j.P.yaw = a.yaw;
  j.AC.cro = false;
  j.AC.emo = null;
  enviar(['construir-sienta', +a.x.toFixed(2), +a.z.toFixed(2), +a.y.toFixed(2), a.alto, +a.yaw.toFixed(2)]);
}
// sentado, y no levantándose
function estaSentado() {
  const s = SENTADOS.get(JUG[0]);
  return !!s && s.sale === null;
}
function pararse() {
  const j = JUG[0],
    a = SENTADOS.get(j);
  if (!a || a.sale !== null) return;
  a.sale = 1;
  pies(j).x = undefined;
  j.P.x = a.de[0] - j.WR.x;
  j.P.z = a.de[1] - j.WR.z;
  if (j.paso === quietoSentado) j.paso = undefined;
  j.AC.fin = true;
  j.AC.rd = a.yaw;
  enviar(['construir-sienta']);
}
function quietoSentado(j, dt) {
  const a = SENTADOS.get(j),
    o = mandos(0, dt);
  if (!a || a.sale !== null) return void (j.paso = undefined);
  P.x = a.x - WR.x;
  P.z = a.z - WR.z;
  P.y = P.vx = P.vy = P.vz = 0;
  AC.ts = 0;
  animar(dt);
  CAM.c += ((CAM.fp ? 0 : CAM.d) - CAM.c) * (1 - Math.exp(-dt * 9));
  if (a.k > 0.6 && (Math.hypot(o.f, o.s) > 0.3 || P.jq)) pararse();
  P.jq = false;
}
MOTOR.mensaje('construir-sienta', (m, de) => {
  const j = porId(de);
  if (!j) return;
  if (m.length === 6 && m.slice(1).every(Number.isFinite)) SENTADOS.set(j, { k: 0, sale: null, x: m[1], z: m[2], y: clamp(m[3], -3000, 60), alto: clamp(m[4], 0.1, 1.2), yaw: m[5] });
  else if (SENTADOS.has(j)) SENTADOS.get(j).sale = 1;
});
MOTOR.cuando('saleJugador', j => SENTADOS.delete(j));
// el que entra también ve quién estaba sentado
MOTOR.cuando('bienvenida', (mandarle, id) => {
  for (const [j, a] of SENTADOS) {
    if (a.sale !== null) continue;
    const m = ['construir-sienta', +a.x.toFixed(2), +a.z.toFixed(2), +a.y.toFixed(2), a.alto, +a.yaw.toFixed(2)];
    if (j === JUG[0]) mandarle(m);
    else if (j.red && j.id !== id) mandarle(['@', j.id, m]);
  }
});
MOTOR.cuando('cuadro', dt => {
  for (const [j, a] of SENTADOS) {
    a.k = clamp(a.k + (a.sale === null ? dt : -dt) * 3.2, 0, 1);
    if (a.sale !== null && a.k <= 0) SENTADOS.delete(j);
  }
});
MOTOR.cuando('pose', (j, T) => {
  const a = SENTADOS.get(j);
  if (!a) return;
  const k = a.k * a.k * (3 - 2 * a.k);
  j.AC.by += wrap(a.yaw - j.AC.by) * k;
  MOTOR.posar(T, POSE_S, k);
  T[44] *= 1 - k;
  T[45] += (a.alto + 0.12 - T[45]) * k;
  T[46] *= 1 - k;
});

// ---------- rayos: qué hay en una dirección ----------
// la pared más cercana. corte: hasta qué altura llegan las cortadas
function rayoPared(o, d, max, corte, soloN) {
  let mejor = null;
  const y1 = o[1] + d[1] * max,
    n0 = soloN ?? Math.max(MINN, Math.floor(Math.min(o[1], y1) / H)),
    n1 = soloN ?? Math.min(NIVELES - 1, Math.floor(Math.max(o[1], y1) / H));
  // de tramo en tramo de la grilla, siguiendo el rayo
  for (const e of [0, 1]) {
    const den = e ? d[0] : d[2],
      or = e ? o[0] : o[2];
    if (Math.abs(den) < 1e-6) continue;
    const s = Math.sign(den);
    for (let k = s > 0 ? Math.floor(or) : Math.ceil(or), i = 0; i < 260; i++, k += s) {
      const t = (k - or - s * GRUESO * 0.5) / den;
      if (t > max || (mejor && t > mejor.t)) break;
      if (t < 0.01) continue;
      const u0 = e ? o[2] + d[2] * t : o[0] + d[0] * t,
        a = Math.floor(u0),
        alto = o[1] + d[1] * t,
        n = Math.floor(alto / H);
      if (n < n0 || n > n1) continue;
      const v = NIV[n].pared.get(e ? claveP(k, a, 1) : claveP(a, k, 0));
      if (!v) continue;
      const x = e ? k : a,
        z = e ? a : k,
        y = alto - n * H,
        def = PAREDES.get(v[0]);
      if (!def || y > (def.cierra && corte && estaCortada(n, x, z, e, d) ? CORTE_Y : def.alto)) continue;
      mejor = { t, n, x, z, d: e, u: u0 - a, y, lado: den < 0 ? 0 : 1, v };
      break;
    }
  }
  return mejor;
}
const estaCortada = (n, x, z, e, d) => {
  if (!ED.on || n !== ED.nivel || !corteDe()) return false;
  if (corteDe() === 2) return true;
  const v = MOTOR.ojo,
    c = v ? -(e ? v.F[0] : v.F[2]) : 0;
  return c > 0.02 ? !!(e ? habitacion(n, x - 1, z) : habitacion(n, x, z - 1)) : c < -0.02 ? !!habitacion(n, x, z) : false;
};
function rayoCaja(o, d, m, mas = 0) {
  const c = m.def.caja,
    s = Math.sin(m.a),
    k = Math.cos(m.a),
    ox = o[0] - m.x,
    oz = o[2] - m.z,
    O = [ox * k - oz * s, o[1] - m.y, ox * s + oz * k],
    D = [d[0] * k - d[2] * s, d[1], d[0] * s + d[2] * k];
  let a = 0,
    b = 1e9;
  for (let i = 0; i < 3; i++) {
    const p = c[i * 2] - mas,
      q = c[i * 2 + 1] + mas;
    if (Math.abs(D[i]) < 1e-6) {
      if (O[i] < p || O[i] > q) return null;
      continue;
    }
    let t0 = (p - O[i]) / D[i],
      t1 = (q - O[i]) / D[i];
    if (t0 > t1) [t0, t1] = [t1, t0];
    a = Math.max(a, t0);
    b = Math.min(b, t1);
    if (a > b) return null;
  }
  return a;
}
