// ==================== 3d. desde adentro, qué se ve de afuera ====================
// Metido en un cuarto, casi todo lo de afuera queda atrás de una pared, y el teléfono igual lo dibujaba entero: el pasto, el bosque, el mar.
// Se mira desde el ojo por cada puerta, ventana o pared de vidrio, de un cuarto a otro, y queda hacia qué lados se llega a ver afuera.
// Va a lo ancho nada más, sin contar la altura: de más puede dejar algo, de menos no.
const TAPAN = new Set(['simple', 'centrada', 'doble', 'garage']); // cerradas, no se ve nada a través
let cambiosV = 0; // sube con cada cosa que se pone o se saca
// por dónde se mira desde un cuarto: { s: [x0, z0, x1, z1], a: el cuarto de al lado (0: afuera), o: la puerta }. null: no se puede saber
function mirasDe(q) {
  if (q.mirasV === cambiosV + catalogoV * 1e6) return q.miras;
  q.mirasV = cambiosV + catalogoV * 1e6;
  q.miras = null;
  const l = [],
    N = NIV[q.n],
    A = NIV[q.n + 1],
    B = NIV[q.n - 1],
    pisos = new Set();
  for (const [x, z] of q.celdas) {
    const c = claveC(x, z);
    if (N.piso.get(c)?.f === 'cristal' || A?.piso.get(c)?.f === 'cristal' || (q.n < 0 && enMar(q.n, x, z)) || N.pil.has(c) || N.pozo.has(c)) return null;
    // una escalera o un ascensor: por ahí se sigue al cuarto de arriba o al de abajo
    if (N.escC.has(c) || N.agujero.has(c) || N.tubo.has(c) || A?.agujero.has(c) || A?.tubo.has(c) || A?.pil.has(c))
      for (const [M, d] of [
        [A, 1],
        [B, -1],
      ]) {
        if (!M || (d < 0 ? !N.agujero.has(c) && !N.tubo.has(c) : !A.agujero.has(c) && !A.tubo.has(c) && !A.pil.has(c))) continue;
        const a = M.cuarto.get(c);
        if (!a) return null;
        pisos.add(a);
      }
    for (const [X, Z, d, i, j] of [
      [x, z, 0, x, z - 1],
      [x, z, 1, x - 1, z],
      [x + 1, z, 1, x + 1, z],
      [x, z + 1, 0, x, z + 1],
    ]) {
      const a = N.cuarto.get(claveC(i, j)) || 0;
      if (a === q.id) continue;
      const k = claveP(X, Z, d),
        h = N.hueco.get(k),
        def = PAREDES.get(N.pared.get(k)?.[0]);
      if (h) {
        const [u0, u1] = huecoDe(h.o),
          b0 = Math.max(0, u0 - h.i),
          b1 = Math.min(1, u1 - h.i);
        if (b1 > b0) l.push({ s: d ? [X, Z + b0, X, Z + b1] : [X + b0, Z, X + b1, Z], a, o: h.o });
      } else if (!def || def.dibujar || def.alto < H) l.push({ s: d ? [X, Z, X, Z + 1] : [X, Z, X + 1, Z], a });
    }
  }
  for (const a of pisos) l.push({ a });
  return (q.miras = l);
}
const vuelta = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
// null: se está afuera o no se puede saber, va todo. Si no, [centro, medio ancho] de cada lado por el que se ve afuera, visto desde (x, z)
function ladosDeAfuera(n, x, z) {
  const q0 = CUARTOS.get(habitacion(n, Math.floor(x), Math.floor(z)));
  if (!q0) return null;
  const L = [],
    camino = new Set();
  let pasos = 0;
  const ir = (q, c, m) => {
    const l = mirasDe(q);
    if (!l || ++pasos > 400) return false;
    camino.add(q);
    for (const { s, a, o } of l) {
      let c1 = c,
        m1 = m;
      if (o && o.abre < 0.02 && TAPAN.has(o.def.id)) continue;
      if (s) {
        const ax = s[0] - x,
          az = s[1] - z,
          bx = s[2] - x,
          bz = s[3] - z,
          t = clamp(-(ax * (bx - ax) + az * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1);
        // pegado al hueco, o pasando por él, se ve todo
        if (Math.hypot(ax + (bx - ax) * t, az + (bz - az) * t) > 0.45) {
          const p = Math.atan2(az, ax),
            e = vuelta(Math.atan2(bz, bx) - p) / 2,
            cs = p + e,
            ms = Math.abs(e) + 0.015;
          if (m > 3) (c1 = cs), (m1 = ms);
          else {
            // lo que tienen en común los dos lados
            const k = vuelta(cs - c),
              i = Math.max(-m, k - ms),
              f = Math.min(m, k + ms);
            if (f <= i) continue;
            c1 = c + (i + f) / 2;
            m1 = (f - i) / 2;
          }
        }
      }
      if (!a) L.push([c1, m1]);
      else {
        const r = CUARTOS.get(a);
        if (!r) return false;
        if (!camino.has(r) && !ir(r, c1, m1)) return false;
      }
    }
    camino.delete(q);
    return true;
  };
  return ir(q0, 0, 4) ? L : null;
}
// para los demás dibujos: MUNDO.desdeAdentro(x, y, z) con el ojo en el mundo. null: va todo. Si no, { nada, ve(x, z, radio) }
const AFUERA = { x: 1e9, y: 0, z: 0, t: 0, v: null };
function desdeAdentro(x, y, z) {
  if (!HAY || ED.on) return null;
  const t = performance.now();
  if (AFUERA.x === x && AFUERA.y === y && AFUERA.z === z && t - AFUERA.t < 60) return AFUERA.v;
  Object.assign(AFUERA, { x, y, z, t, v: null });
  const n = Math.floor(y / H);
  // casi en el piso o en el techo, la cámara puede estar asomada al otro lado
  if (!NIV[n] || y - n * H < 0.05 || y - n * H > H - LOSA) return null;
  let [gx, gz] = [x, z],
    G = null;
  for (const g of cercaG(x, z)) {
    const q = aLaCasaG(g, x, z);
    if (habitacion(n, Math.floor(q[0]), Math.floor(q[1]))) ([gx, gz] = q), (G = g);
  }
  const L = ladosDeAfuera(n, gx, gz);
  if (!L) return null;
  return (AFUERA.v = {
    nada: !L.length,
    lados: L,
    ve(px, pz, r) {
      const [dx, dz] = G ? dirG(G, [px - x, 0, pz - z]).filter((_, i) => i !== 1) : [px - x, pz - z],
        d = Math.hypot(dx, dz);
      if (d <= r * 1.05) return true;
      const a = Math.atan2(dz, dx),
        m = Math.asin(r / d);
      for (const [c, w] of L) if (Math.abs(vuelta(a - c)) < w + m) return true;
      return false;
    },
  });
}
MUNDO.desdeAdentro = desdeAdentro;
// ¿desde esta mirada no entra en la pantalla nada de afuera? Adentro y mirando una pared, aunque haya una ventana atrás. v: la vista del cuadro
MUNDO.nadaAfuera = v => {
  const x = v.eye[0] + WR.x,
    z = v.eye[2] + WR.z,
    A = desdeAdentro(x, v.eye[1], z);
  if (!A) return false;
  if (A.nada) return true;
  // hasta dónde abre la pantalla hacia los costados: mirando muy para arriba o para abajo, para todos lados
  const l = Math.hypot(v.F[0], v.F[2]);
  if (l < 0.3 || !(v.a > 0) || !(v.b > 0)) return false;
  const fx = v.F[0] / l,
    fz = v.F[2] / l;
  let m = 0;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const dx = v.F[0] + (v.R[0] * i) / v.a + (v.U[0] * j) / v.b,
        dz = v.F[2] + (v.R[2] * i) / v.a + (v.U[2] * j) / v.b,
        f = dx * fx + dz * fz;
      if (f < 0.05) return false;
      m = Math.max(m, Math.abs(Math.atan2(dx * fz - dz * fx, f)));
    }
  // ve() con un punto bien lejos: qué tan ancho es el pedazo que se mira
  const D = 1000;
  return m < 1.5 && !A.ve(x + fx * D, z + fz * D, D * Math.sin(m + 0.03));
};
