// ==================== minería ====================
// En la Tierra se pican las piedras sueltas del bosque, el campo y la montaña (las dibuja 50-bosque): dan piedras, más cuanto más grandes, y todas
// valen lo mismo (29/12/2026, pedido por él). Su número va arriba de 2e9. En la luna:
// (29/12/2026, charlado con Demián.) En los cráteres hay rocas con mineral, que brilla un poco. Con el pico se rompen y quedan los pedazos en el
// suelo: hierro lunar en todos, y cristal lunar solo en los cráteres grandes. Cada pedazo pesa 2 kilos: en el baúl de la camioneta entran 80.
// Se vende como lo demás que se junta, al lado de cualquier baúl o contenedor, también uno puesto en la luna.
// Dónde hay rocas sale de la misma cuenta que los cráteres (CRATERES, en 55-luna), así que para todos son las mismas. Las que ya se rompieron van
// en TALADOS y SIN_TOC, como los tocones, con número arriba de 1e9: se guardan y se mandan con eso, y no vuelven
const ROCAS_V = 170, // hasta dónde se ven
  DE_ROCA = 1e9,
  DE_TIERRA = 2e9,
  golpesR = r => (r.tierra ? 3 + Math.round(2.2 * r.e) : r.raro ? 8 : 5),
  GOLPES_R = new Map(), // roca -> cuántos lleva
  CRATER_R = new Map(), // cráter -> sus rocas
  // qué deja: el raro viene en una roca con hierro alrededor
  dejaR = r => (r.tierra ? 'N'.repeat(clamp(Math.round(1.2 + 2.6 * r.e ** 1.5), 2, 24)) : r.raro ? 'CC' + 'F'.repeat(1 + (r.n % 2)) : 'F'.repeat(4 + (r.n % 3)));
function rocasDe(c, i, k) {
  const id = c + '|' + i + '|' + k;
  let l = CRATER_R.get(id);
  if (l && l.sem === BOS.sem) return l;
  l = [];
  l.sem = BOS.sem;
  const [C_, r0, r1, hay, n] = CRATERES[c],
    w = LUNA_M.VUELTA / C_,
    q = ((i % w) + w) % w;
  if (azB(q, k, n) <= hay) {
    const r = r0 + (r1 - r0) * azB(q, k, n + 10) ** 2,
      x0 = LUNA_M.X + (i + 0.25 + 0.5 * azB(q, k, n + 20)) * C_,
      z0 = (k + 0.25 + 0.5 * azB(q, k, n + 30)) * C_,
      cuantas = c === 0 ? 8 + Math.floor(r / 20) : c === 1 ? 2 + Math.floor(r / 14) : azB(q, k, n + 40) < 0.5 ? 1 : 0;
    for (let j = 0; j < cuantas; j++) {
      const m = 100 + n * 40 + j * 5,
        a = azB(q, k, m) * 6.2832,
        d = Math.sqrt(azB(q, k, m + 1)) * 0.72 * r,
        x = x0 + Math.cos(a) * d,
        z = z0 + Math.sin(a) * d;
      if (Math.abs(z) > LUNA_M.POLO - 60) continue;
      const u = azB(q, k, m + 2);
      l.push({ id: DE_ROCA + ((c * 128 + q) * 128 + k + 64) * 32 + j, x, z, y: AGUA.relieve(x, z), raro: c === 0 && u < 0.16, n: Math.floor(azB(q, k, m + 3) * 60), e: 0.85 + 0.45 * azB(q, k, m + 4), giro: a * 7 });
    }
  }
  CRATER_R.set(id, l);
  if (CRATER_R.size > 900) CRATER_R.delete(CRATER_R.keys().next().value);
  return l;
}
// las que siguen enteras a menos de R de ahí
function rocasEn(x, z, R) {
  const s = [];
  if (!MUNDO_P) return s;
  if (!enL(x)) {
    const L = BOS.C * BOS.T;
    for (let i = Math.floor((x - R) / L); i <= Math.floor((x + R) / L); i++)
      for (let k = Math.floor((z - R) / L); k <= Math.floor((z + R) / L); k++)
        for (const q of PARCELAS_B.get(i + ',' + k) || []) if (q[9] >= DE_TIERRA && Math.hypot(q[1] - x, q[2] - z) < R) s.push({ id: q[9], x: q[1], z: q[2], y: q[7], tierra: true, e: q[3], q });
    return s;
  }
  if (enD(x)) return s; // en domus no hay
  semillaP();
  CRATERES.forEach(([C_, , r1], c) => {
    const M = R + r1;
    for (let i = Math.floor((x - LUNA_M.X - M) / C_); i <= Math.floor((x - LUNA_M.X + M) / C_); i++)
      for (let k = Math.floor((z - M) / C_); k <= Math.floor((z + M) / C_); k++) for (const r of rocasDe(c, i, k)) if (Math.hypot(r.x - x, r.z - z) < R && !SIN_TOC.has(r.id)) s.push(r);
  });
  return s;
}

// ---------- cómo son ----------
const LUZ_R = { F: '#ffb45a', C: '#d27bff' },
  // el color con media transparencia brilla solo
  alumbra = t => (a, b, c, col, d) => t(a, b, c, col.slice(0, 7) + '80', d),
  { bola: bolaR, palo: paloR, tono: tonoR, az: azR } = HACER_H;
// lo que se lleva en la mano: un cascote con la veta que brilla
for (const [c, base] of [['F', '#6b6763'], ['C', '#5d5a68']])
  FORMA_H[c] = t => {
    bolaR(t, [0, 0.036, 0], [0.066, 0.042, 0.056], (i, k) => tonoR(base, 0.82 + 0.36 * azR(i * 5 + k * 3)), d => 0.84 + 0.3 * azR(Math.round(d[0] * 3 + 9) * 7 + Math.round(d[2] * 3)), 8, 5);
    for (let i = 0; i < (c === 'C' ? 5 : 4); i++) {
      const a = i * 1.7 + 0.4,
        A = [Math.cos(a) * 0.034, 0.046, Math.sin(a) * 0.03],
        l = c === 'C' ? 0.05 + 0.03 * azR(i) : 0.026;
      paloR(alumbra(t), A, [A[0] * 1.5, A[1] + l, A[2] * 1.5], c === 'C' ? 0.011 : 0.017, c === 'C' ? 0 : 0.009, LUZ_R[c], 5);
    }
  };
// y la piedra común: un cascote gris
FORMA_H.N = t => bolaR(t, [0, 0.04, 0], [0.07, 0.046, 0.06], (i, k) => tonoR('#8b8984', 0.78 + 0.36 * azR(i * 5 + k * 3 + 2)), d => 0.8 + 0.36 * azR(Math.round(d[0] * 3 + 9) * 7 + Math.round(d[2] * 3) + 5), 8, 5);
const CARAS_R = new Map(); // las caras de cada una sin las vetas: por ahí van las grietas
const mallaRoca = (raro, v) =>
  malla('roca' + (raro ? 'C' : 'F') + v, () => {
    const l = [],
      t = (a, b, c, col) => l.push([[a, b, c], col]),
      s = v * 31 + (raro ? 7 : 0),
      piedra = (c, r, k) => bolaR(t, c, r, (i, e) => tonoR('#7d7b78', 0.74 + 0.4 * azR(i * 5 + e * 3 + k + s)), d => 0.8 + 0.36 * azR(Math.round(d[0] * 2 + 9) * 7 + Math.round(d[1] * 2 + 5) * 3 + Math.round(d[2] * 2) + k + s), 9, 6);
    piedra([0, 0.3, 0], [0.62, 0.5, 0.55], 0);
    piedra([0.5, 0.12, 0.25], [0.28, 0.24, 0.26], 40);
    piedra([-0.42, 0.1, -0.36], [0.24, 0.2, 0.26], 80);
    CARAS_R.set((raro ? 'C' : 'F') + v, l.map(q => q[0]));
    // las vetas asoman por todos lados, para que se vean desde donde se venga
    for (let i = 0; i < (raro ? 11 : 10); i++) {
      const a = i * 2.4 + s,
        h = 0.2 + 0.62 * azR(i + s),
        q = Math.sqrt(Math.max(0.05, 1 - ((h - 0.3) / 0.56) ** 2)),
        d = norm([Math.cos(a) * q, (h - 0.3) * 1.5, Math.sin(a) * q]),
        A = [Math.cos(a) * 0.5 * q, h, Math.sin(a) * 0.44 * q],
        L = raro ? 0.16 + 0.2 * azR(i + 9 + s) : 0.09 + 0.05 * azR(i + 9 + s),
        r = raro ? 0.04 + 0.025 * azR(i + 4) : 0.06 + 0.035 * azR(i + 4);
      paloR(alumbra(t), A, A.map((p, e) => p + d[e] * L), r, raro ? 0 : r * 0.55, LUZ_R[raro ? 'C' : 'F'], 5);
    }
    return mallaCaras(l);
  });
// las que se ven, y la luz de las dos más cercanas
const COSAS_R = new Map(),
  FOCOS_R = [];
let rocasT = 9;
MOTOR.cuando('cuadro', dt => {
  if ((rocasT += dt) > 0.4) {
    rocasT = 0;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z,
      l = enLuna() && altoAca() < 420 ? rocasEn(x, z, ROCAS_V).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 40) : [],
      van = new Set(l.map(r => r.id));
    for (const [id, c] of COSAS_R) if (!van.has(id)) (c.quitar(), COSAS_R.delete(id));
    for (const r of l)
      if (!COSAS_R.has(r.id)) {
        r.y = AGUA.relieve(r.x, r.z);
        COSAS_R.set(r.id, MOTOR.cosa({ malla: mallaRoca(r.raro, r.n % 3), sombra: false, proyecta: true, x: r.x, y: r.y - 0.06, z: r.z, giro: r.giro, escala: r.e }));
      }
    for (let i = 0; i < 2; i++) {
      const r = l[i];
      if (!r && !FOCOS_R[i]) continue;
      const f = (FOCOS_R[i] ||= MOTOR.foco({ alcance: 5, fuerza: 0 }));
      f.fuerza = r ? 0.55 : 0;
      if (r) Object.assign(f, { x: r.x, y: r.y + 1, z: r.z, color: r.raro ? [0.82, 0.48, 1] : [1, 0.7, 0.35] });
    }
  }
});
// no se atraviesan, ni a pie ni con la camioneta
const radioR = r => (r.tierra ? 0.8 : 0.62) * r.e;
MOTOR.cuando(
  'paso',
  () => {
    if (!COSAS_R.size || casa.paso) return;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z;
    for (const r of rocasEn(x, z, 2)) {
      const d = Math.hypot(x - r.x, z - r.z),
        a = radioR(r) + 0.28;
      if (d >= a || d < 0.001 || (casa.P.g || 0) + casa.P.y > r.y + 0.85 * r.e) continue;
      casa.P.x = r.x - casa.WR.x + ((x - r.x) * a) / d;
      casa.P.z = r.z - casa.WR.z + ((z - r.z) * a) / d;
    }
  },
  24.1,
);
{
  const antes = window.BOSQUE_CHOCA;
  window.BOSQUE_CHOCA = (x, z, y, r) => (MUNDO_P && enL(x) ? (y - AGUA.relieve(x, z) > 2 ? 0 : rocasEn(x, z, 3).reduce((n, q) => n + Math.max(0, radioR(q) + r - Math.hypot(x - q.x, z - q.z)), 0)) : antes(x, z, y, r));
}

// ---------- las grietas ----------
// (29/12/2026, pedido por él: "debería irse agrietando hasta que se rompa", como el árbol.) Del lugar donde pega la punta salen rajaduras que con cada
// golpe llegan más lejos, se abren y se dividen, hasta dar la vuelta. Van dibujadas pegadas a la piedra: el camino se busca una sola vez, tirando
// rayos desde afuera hacia el medio, y después se dibuja el pedazo que corresponde a los golpes que lleva
const GRIETAS = new Map(), // roca -> { r, caras, centro, golpes: [para dónde], ramas, k, meta, v, b, n }
  VECES_G = 3; // rajaduras que ya se ven con el primer golpe
{
  const bytesG = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
    { cruz: crG } = BOS.ik,
    P_GR = prog(
      `#version 300 es
precision highp float;layout(location=0) in vec4 aP;uniform mat4 uVP;uniform vec3 uO;out float vT;void main(){vT=aP.w;gl_Position=uVP*vec4(aP.xyz+uO,1.);}`,
      `#version 300 es
precision mediump float;in float vT;uniform vec3 uLu;out vec4 o;void main(){o=vec4(min(mix(vec3(.045,.042,.040),vec3(.62,.60,.57),vT)*uLu,1.),1.);}`,
      'grietas',
    );
  // las caras de esa roca, ya giradas y del tamaño que tiene, contando desde donde está apoyada
  function carasG(r) {
    const o = [],
      pone = (x, y, z, e, ey, g, dy) => o.push(x * e * Math.cos(g) + z * e * Math.sin(g), y * ey + dy, z * e * Math.cos(g) - x * e * Math.sin(g));
    if (r.tierra) {
      const [f, , , e, g, , am, , hu] = r.q,
        { e: E, v, i } = BOSQUE.f[f][enLiviano() ? 1 : 0],
        D = new DataView(bytesG(v).buffer);
      // igual que en el dibujo del bosque
      for (const n of new Uint16Array(bytesG(i).buffer)) {
        const [x, y, z] = [0, 2, 4].map(k => Math.max(-1, D.getInt16(n * 20 + k, true) / 32767));
        pone(x, y, z, E * e, E * e * (0.88 + 0.3 * ((am * 7) % 1)), g, -(hu || 0));
      }
    } else {
      mallaRoca(r.raro, r.n % 3);
      for (const c of CARAS_R.get((r.raro ? 'C' : 'F') + (r.n % 3)) || []) for (const [x, y, z] of c) pone(x, y, z, r.e, r.e, r.giro, -0.06);
    }
    return new Float32Array(o);
  }
  // dónde toca la piedra lo que viene de afuera hacia el medio (o desde o, yendo para el otro lado de d)
  function tocaG(G, d, o) {
    const { caras: C_, centro: c, R } = G;
    let t = o ? 6 : R,
      m = -1;
    o ||= c.map((q, i) => q + d[i] * R);
    for (let k = 0; k < C_.length; k += 9) {
      const ax = C_[k] - o[0], ay = C_[k + 1] - o[1], az_ = C_[k + 2] - o[2],
        ux = C_[k + 3] - C_[k], uy = C_[k + 4] - C_[k + 1], uz = C_[k + 5] - C_[k + 2],
        vx = C_[k + 6] - C_[k], vy = C_[k + 7] - C_[k + 1], vz = C_[k + 8] - C_[k + 2],
        nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx,
        q = -(nx * d[0] + ny * d[1] + nz * d[2]);
      if (Math.abs(q) < 1e-9) continue;
      const s = (nx * ax + ny * ay + nz * az_) / q;
      if (s < 0 || s >= t) continue;
      const px = -d[0] * s - ax, py = -d[1] * s - ay, pz = -d[2] * s - az_,
        nn = nx * nx + ny * ny + nz * nz,
        b = ((uy * pz - uz * py) * nx + (uz * px - ux * pz) * ny + (ux * py - uy * px) * nz) / nn,
        a = ((py * vz - pz * vy) * nx + (pz * vx - px * vz) * ny + (px * vy - py * vx) * nz) / nn;
      if (a < -1e-4 || b < -1e-4 || a + b > 1.0001) continue;
      ((t = s), (m = k));
    }
    if (m < 0) return null;
    const u = [0, 1, 2].map(i => C_[m + 3 + i] - C_[m + i]),
      v = [0, 1, 2].map(i => C_[m + 6 + i] - C_[m + i]);
    let n = norm(crG(u, v));
    if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0) n = n.map(q => -q);
    return { p: o.map((q, i) => q - d[i] * t), n };
  }
  // las rajaduras que salen de un golpe
  function estrellaG(G, d0, sem) {
    const u = norm(Math.abs(d0[1]) > 0.9 ? crG([1, 0, 0], d0) : crG([0, 1, 0], d0)),
      v = crG(d0, u),
      PASO = 0.085,
      az_ = i => azR(i * 1.7 + sem),
      camino = (d, t, largo, desde, w, s, hijas) => {
        const pts = [];
        for (let i = 0; i <= largo; i++) {
          const q = tocaG(G, d);
          if (!q) break;
          q.i = i;
          q.d = d;
          // si dobla de una cara a otra, unos puntos más en el medio: derecho, la cinta se metía adentro de la piedra
          const an = pts.at(-1);
          if (an && an.n[0] * q.n[0] + an.n[1] * q.n[1] + an.n[2] * q.n[2] < 0.96)
            for (const k of [0.33, 0.67]) {
              const m = tocaG(G, norm(an.d.map((z, e) => z + (d[e] - z) * k)));
              if (m) (Object.assign(m, { i: i - 1 + k, d }), pts.push(m));
            }
          pts.push(q);
          if (hijas && i > 2 && i % 5 === 3 + (s % 2)) {
            const l = az_(s + i * 3) < 0.5 ? -1 : 1,
              x = crG(d, t),
              a = 0.7 + 0.5 * az_(s + i);
            camino(d, norm(t.map((q, e) => q * Math.cos(a) + x[e] * Math.sin(a) * l)), 5 + Math.floor(az_(s + i * 7) * 6), desde + ((1 - desde) * i) / largo + 0.06, w * 0.62, s + i * 31, false);
          }
          // en zigzag, desparejo
          const x = crG(d, t),
            a = (i % 2 ? 1 : -1) * (0.25 + 0.75 * az_(s + i * 11)) + (az_(s + i * 5) - 0.5) * 0.5,
            r = norm(t.map((q, e) => q * Math.cos(a) + x[e] * Math.sin(a))),
            D = norm(d.map((q, e) => q * Math.cos(PASO) + r[e] * Math.sin(PASO)));
          // sigue para donde venía: el quiebre es de ese tramo solo
          const k = t[0] * D[0] + t[1] * D[1] + t[2] * D[2];
          t = norm(t.map((q, e) => q - D[e] * k));
          d = D;
        }
        if (pts.length > 1) G.ramas.push({ pts, desde, w, s });
      };
    for (let i = 0; i < 8; i++) {
      const a = ((i * 3) % 8) * 0.785 + (az_(i + 3) - 0.5) * 0.55;
      camino(d0, norm(u.map((q, e) => q * Math.cos(a) + v[e] * Math.sin(a))), 16 + Math.floor(az_(i + 20) * 14), i < VECES_G ? -0.2 : (i - VECES_G) * 0.15 + 0.08, 0.8 + 0.4 * az_(i + 40), i * 97 + 5, true);
    }
  }
  // la cinta de cada una, hasta donde llegó
  function cintaG(G) {
    const V = [],
      { k, esc } = G;
    for (const { pts, desde, w, s } of G.ramas) {
      const f = clamp((k - desde) / Math.max(0.12, 1 - desde), 0, 1);
      if (f <= 0) continue;
      const largo = Math.max(1.2, pts.at(-1).i * Math.min(1, f * 1.08)),
        n0 = pts.findIndex(q => q.i >= largo),
        n = n0 < 0 ? pts.length - 1 : n0,
        l = [];
      for (let i = 0; i <= n; i++) {
        const q = pts[i],
          a = pts[Math.max(0, i - 1)].p,
          b = pts[Math.min(n, i + 1)].p,
          t = [0, 1, 2].map(e => b[e] - a[e]),
          x = norm(crG(q.n, t)),
          // la punta termina en nada, y se abre con los golpes
          g = i === n ? 0 : esc * w * (0.005 + 0.014 * k) * Math.max(0, 1 - q.i / largo) ** 0.6 * (0.7 + 0.6 * azR(Math.round(q.i) * 3 + s)),
          e_ = i && q.i > largo ? (largo - pts[i - 1].i) / (q.i - pts[i - 1].i) : 1,
          p = q.p.map((z, e) => (i ? pts[i - 1].p[e] + (z - pts[i - 1].p[e]) * e_ : z) + q.n[e] * 0.006);
        l.push([p, x, g]);
      }
      const en = (i, m) => l[i][0].map((z, e) => z + l[i][1][e] * l[i][2] * m),
        tira = (i, a, b, c, d) => V.push(...en(i, a), c, ...en(i, b), d, ...en(i + 1, b), d, ...en(i, a), c, ...en(i + 1, b), d, ...en(i + 1, a), c);
      for (let i = 0; i < n; i++) {
        // donde pasa de un bulto a otro, se corta
        if (Math.hypot(...[0, 1, 2].map(e => l[i][0][e] - l[i + 1][0][e])) > G.R * 0.22) continue;
        tira(i, -1, 1, 0, 0);
        // el borde saltado, más claro, de un solo lado
        tira(i, 1, 1.55 + 0.5 * azR(Math.round(pts[i].i) + s), 0.75, 0.75);
      }
    }
    G.n = V.length / 4;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW);
  }
  // un golpe más. punto: dónde pegó, y ojo: desde dónde, en el mundo. Devuelve el lugar justo de la piedra
  window.AGRIETAR = (r, punto, n, ojo) => {
    let G = GRIETAS.get(r.id);
    if (!G) {
      const caras = carasG(r),
        m = [1e9, 1e9, 1e9],
        M = [-1e9, -1e9, -1e9];
      if (!caras.length) return;
      for (let i = 0; i < caras.length; i++) ((m[i % 3] = Math.min(m[i % 3], caras[i])), (M[i % 3] = Math.max(M[i % 3], caras[i])));
      G = { r, y: r.tierra ? r.y : AGUA.relieve(r.x, r.z), caras, R: Math.hypot(...M.map((q, i) => q - m[i])), centro: M.map((q, i) => (q + Math.max(m[i], i === 1 ? 0 : -1e9)) / 2), dirs: [], ramas: [], k: 0, meta: 0, esc: clamp((M[0] - m[0] + M[2] - m[2]) / 2.4, 0.7, 2), v: gl.createVertexArray(), b: gl.createBuffer(), n: 0 };
      gl.bindVertexArray(G.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.b);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      GRIETAS.set(r.id, G);
    }
    // las hay muy desparejas: el punto podía quedar adentro, o del otro lado del medio. Se busca por dónde entra la punta viniendo de quien pica
    const o = [r.x, G.y, r.z],
      ya = tocaG(G, norm(ojo.map((q, i) => q - punto[i])), ojo.map((q, i) => q - o[i])),
      en = ya ? ya.p : punto.map((q, i) => q - o[i]),
      d = norm(en.map((q, i) => q - G.centro[i]));
    // si le pegan de otro lado, ahí también se raja. Hasta tres
    if (G.dirs.length < 3 && !G.dirs.some(q => q[0] * d[0] + q[1] * d[1] + q[2] * d[2] > 0.55)) (G.dirs.push(d), estrellaG(G, d, (r.id % 997) + G.dirs.length * 41));
    G.meta = clamp(n / golpesR(r), 0, 1);
    return en.map((q, i) => q + o[i]);
  };
  window.SIN_GRIETAS = id => {
    const G = GRIETAS.get(id);
    if (!G) return;
    (gl.deleteVertexArray(G.v), gl.deleteBuffer(G.b), GRIETAS.delete(id));
  };
  MOTOR.pase('', 218.5, v => {
    if (!GRIETAS.size) return;
    const { p, u } = P_GR;
    let ya = false;
    for (const G of GRIETAS.values()) {
      const x = G.r.x - WR.x,
        z = G.r.z - WR.z;
      if (Math.hypot(x - v.eye[0], z - v.eye[2]) > 45 || enL(G.r.x) !== enL(v.eye[0] + WR.x)) continue;
      // se raja de golpe, pero se ve correr
      if (G.k < G.meta) ((G.k = Math.min(G.meta, G.k + Math.max(0.012, (G.meta - G.k) * 0.4))), cintaG(G));
      if (!G.n) continue;
      if (!ya) {
        ya = true;
        gl.useProgram(p);
        gl.uniformMatrix4fv(u.uVP, false, v.VP);
        gl.uniform3f(u.uLu, ...[0, 1, 2].map(i => AMB[i] * 0.95 + SUNC[i] * 0.45));
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-3, -6);
      }
      gl.uniform3f(u.uO, x, G.y, z);
      gl.bindVertexArray(G.v);
      gl.drawArrays(gl.TRIANGLES, 0, G.n);
    }
    if (!ya) return;
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindVertexArray(null);
  });
}

// ---------- el pico ----------
// como el hacha: la mano va en el cero, el hierro arriba, y la punta mira a +z
const PICO = pegar(
    cajaB([0, 0.2, 0], [0.036, 0.98, 0.036], 0.011, '#a87846'),
    cajaB([0, 0.68, 0], [0.056, 0.09, 0.07], 0.012, '#4c5357'),
    ...[-1, 1].flatMap(s => [
      cajaB([0, 0.69, s * 0.08], [0.042, 0.05, 0.12], 0.008, '#5f686d'),
      cajaB([0, 0.675, s * 0.17], [0.034, 0.04, 0.1], 0.007, '#747d83'),
      cajaB([0, 0.652, s * 0.245], [0.024, 0.03, 0.08], 0.005, '#8f989d'),
      cajaB([0, 0.63, s * 0.3], [0.013, 0.018, 0.05], 0.003, '#c3cbcf'),
    ]),
  ),
  mallaPico = () => malla('pico', () => conColores(PICO)),
  conPico = () => [1, 0].find(i => manos()[i] && manos()[i][0] === 'pico');
mueble({ id: 'pico', nombre: 'Pico', pasa: true, modelo: acostar(PICO), caja: [-0.1, 0.1, 0, 0.5, -0.5, 0.52], usos: AGARRAR });
window.PESCA.llevar('pico', { mueble: 'progresion:pico', nombre: 'Pico', usa: 2.5, radio: 0.3, enMano: () => ({ mover() {}, quitar() {} }) }); // lo dibuja el pase del hacha
PRECIOS['progresion:pico'] = 150;
DE_MANO['progresion:pico'] = 'pico';
QUE_HACE['progresion:pico'] = 'Rompe piedras: las rocas de la Tierra, y las que brillan en la luna. Con el pico en la mano y la otra libre, apuntale a una. Lo que sale se vende al lado de un baúl o de un contenedor, y pesa 2 kilos por pedazo. ';
// ---------- picar ----------
let CLIC_P = false,
  SOLO_P = null; // con la E o el dedo sigue solo, hasta que se rompe o uno se mueve
const puedePicar = () => conPico() !== undefined && !casa.paso && !C.ocupado && !document.body.classList.contains('obra') && !MOTOR.menuAbierto?.() && !(casa.AC.roll > 0),
  otraLibreP = () => !manos()[conPico() ? 0 : 1];
addEventListener('pointerdown', e => e.pointerType === 'mouse' && e.button === 0 && document.pointerLockElement && puedePicar() && otraLibreP() && (CLIC_P = true), true);
addEventListener('pointerup', e => e.button === 0 && (CLIC_P = false), true);
addEventListener('blur', () => (CLIC_P = false));
if (MOTOR.tiene('tactil'))
  MOTOR.accion?.({ orden: 30, nombre: 'Picar', icono: ['...#####...', '.#########.', '###.###.###', '##...##..##', '#...##....#', '...##......', '...##......', '..##.......', '..##.......', '.##........', '.##........'], puede: () => puedePicar() && otraLibreP(), baja: () => ((SOLO_P = null), (CLIC_P = true)), suelta: () => (CLIC_P = false) });
// la roca que se tiene adelante
function rocaAdelante(lejos = 1.5) {
  const x = casa.P.x + casa.WR.x,
    z = casa.P.z + casa.WR.z,
    a = casa.P.yaw;
  let m = null;
  for (const r of rocasEn(x, z, 5.5)) {
    const dx = r.x - x,
      dz = r.z - z,
      d = Math.hypot(dx, dz) - radioR(r);
    if (dx * Math.sin(a) - dz * Math.cos(a) < 0 || Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) > radioR(r) + 0.25 || d > lejos || Math.abs(r.y - (casa.P.g || 0)) > 1.6) continue;
    if (!m || d < m.d) m = { r, d };
  }
  return m;
}
C.blancos.push(r => {
  if (casa.paso || C.ocupado || SOLO_P || CLIC_P || AGUA.nada(casa)) return null;
  const con = conPico() !== undefined,
    a = rocaAdelante();
  // en la Tierra hay piedras por todos lados: sin el pico no dice nada, así no molesta
  if (!a || (a.r.tierra && !con)) return null;
  return {
    t: Math.min(1.5, r.tapa - 0.1),
    margen: 0.2,
    texto: !con ? 'Necesitás el pico' : otraLibreP() ? 'Picar' : 'Necesitás la otra mano libre',
    nombre: a.r.tierra ? 'Roca' : HALLAZGOS[a.r.raro ? 'C' : 'F'][0],
    hacer() {
      if (!con || !otraLibreP() || !puedePicar()) return suena('sordo', 0.5);
      SOLO_P = { id: a.r.id };
    },
  };
});
MOTOR.tecla('KeyE', e => (SOLO_P && !(e && e.repeat) ? ((SOLO_P = null), 'alto') : undefined), 1);
// dónde pega: en la cara que mira al que pica
const golpeEn = (r, j) => {
  const dx = j.P.x + j.WR.x - r.x,
    dz = j.P.z + j.WR.z - r.z,
    d = Math.hypot(dx, dz) || 1;
  // las grandes son más anchas de lo que chocan
  const R = r.tierra ? radioR(r) - 0.12 + Math.max(0, r.e - 1) * 0.2 : radioR(r) * 0.62;
  return [r.x + (dx / d) * R, r.y + (r.tierra ? clamp(0.46 * r.e, 0.25, 0.8) : 0.46 * r.e), r.z + (dz / d) * R];
};
const picar = (j, r) => Object.assign(golpeDe(j), { t: 0, pego: false, dist: 1, a: { suelo: golpeEn(r, j), roca: r } });
MOTOR.cuando(
  'paso',
  () => {
    if (SOLO_P) {
      const a = rocaAdelante(1.9);
      if (!puedePicar() || !otraLibreP() || !a || a.r.id !== SOLO_P.id || Math.hypot(casa.P.vx || 0, casa.P.vz || 0) > 1.4) SOLO_P = null;
    }
    if (conPico() === undefined) return void (CLIC_P = false);
    if (!(CLIC_P || SOLO_P) || !puedePicar() || !otraLibreP() || golpeDe(casa).t < 1) return;
    const a = rocaAdelante(1.9);
    if (!a) return void Object.assign(golpeDe(casa), { t: 0, pego: false, dist: 1.1, a: null });
    picar(casa, a.r);
    enviar(['progresion-pica', a.r.id, num(a.r.x), num(a.r.z)]);
  },
  26.7,
);
const rocaPorId = (id, x, z) => ([id, x, z].every(Number.isFinite) && id >= DE_ROCA ? rocasEn(x, z, 3).find(r => r.id === id) : null);
MOTOR.mensaje('progresion-pica', (m, id) => {
  const j = porId(id),
    r = rocaPorId(m[1], m[2], m[3]);
  if (j && j !== casa && r) picar(j, r);
});
// la punta llegó a la roca
function pegaPico(j, g) {
  const r = g.a.roca;
  let [x, y, z] = g.a.suelo;
  const
    v = oigo(x, z, 50),
    n = (GOLPES_R.get(r.id) || 0) + 1;
  if (SIN_TOC.has(r.id)) return;
  GOLPES_R.set(r.id, n);
  [x, y, z] = AGRIETAR(r, g.a.suelo, n, [j.P.x + j.WR.x, (j.P.g || 0) + j.P.y + 1.3, j.P.z + j.WR.z]) || [x, y, z];
  ruidoT('pico', 0.8 * v);
  const dx = j.P.x + j.WR.x - r.x,
    dz = j.P.z + j.WR.z - r.z,
    d = Math.hypot(dx, dz) || 1,
    luz = r.raro ? [215, 130, 255] : r.tierra ? [255, 226, 150] : [255, 185, 95];
  MOTOR.chispas({ x, y, z, cuantas: 9, brilla: false, color: [150, 147, 143], color2: [96, 94, 92], vel: 2, dir: [(dx / d) * 0.8, 0.8, (dz / d) * 0.8], abre: 0.7, vida: 1.5, tam: 0.045, peso: 3.6 });
  MOTOR.chispas({ x, y, z, cuantas: 4, color: luz, color2: luz, vel: 2.4, dir: [(dx / d) * 0.8, 0.8, (dz / d) * 0.8], abre: 0.7, vida: 0.7, tam: 0.03, peso: 3.6 });
  if (j === casa && n >= golpesR(r)) (pedir('roca', r.id, num(r.x), num(r.z)), (SOLO_P = null));
}
PEDIDOS.roca = (id, x, z) => {
  // por si quien lleva la cuenta está lejos y no tenía ese pedazo de bosque
  if (id >= DE_TIERRA && MUNDO_P && Number.isFinite(x) && Number.isFinite(z)) {
    BOS.faltan = Math.max(BOS.faltan, 4);
    parcelaB(Math.floor(x / (BOS.C * BOS.T)), Math.floor(z / (BOS.C * BOS.T)));
  }
  const r = rocaPorId(id, x, z);
  if (!r) return;
  romperRoca(r);
  if (!decido()) return;
  enviar(['progresion-roca', id, x, z]);
  // la clave no puede empezar con h: esas son las que trae la mañana, y las que quedan lejos se van
  const k = 'm|r' + Math.random().toString(36).slice(2, 12);
  anotarT(k, dejaR(r));
  C.cambiar([[k, ['progresion:hallado', Math.max(0, Math.round(r.y / 3)), num(r.x), +AGUA.piso(r.x, r.z).toFixed(3), num(r.z), 1, 0, 0, 0]]]);
  contarCuenta();
  miraT = 0;
};
MOTOR.mensaje('progresion-roca', m => {
  if (!visita() || ![m[1], m[2], m[3]].every(Number.isFinite) || m[1] < DE_ROCA) return;
  const r = rocaPorId(m[1], m[2], m[3]);
  if (r) romperRoca(r);
  // si está lejos y no la tiene, igual la anota
  else (TALADOS.set(m[1], DIA.n), SIN_TOC.add(m[1]));
}, { permiso: () => false });
function romperRoca(r) {
  const v = oigo(r.x, r.z, 60),
    luz = r.raro ? [215, 130, 255] : [255, 185, 95];
  TALADOS.set(r.id, DIA.n);
  SIN_TOC.add(r.id);
  GOLPES_R.delete(r.id);
  SIN_GRIETAS(r.id);
  COSAS_R.get(r.id)?.quitar();
  COSAS_R.delete(r.id);
  rocasT = 9;
  ruidoT('piedra', 0.9 * v);
  if (r.tierra) {
    for (const p of PARCELAS_B.values()) if (p.todo.some(o => o[9] === r.id)) sacarObras(p);
    return MOTOR.chispas({ x: r.x, y: r.y + 0.35 * r.e, z: r.z, cuantas: Math.round(24 + 14 * r.e), disperso: 0.45 * r.e, brilla: false, color: [142, 139, 131], color2: [98, 97, 90], vel: 1.8 + 0.4 * r.e, dir: [0, 0.9, 0], abre: 1, vida: 1.6, tam: 0.07 + 0.015 * r.e, peso: 5 });
  }
  MOTOR.chispas({ x: r.x, y: r.y + 0.4, z: r.z, cuantas: 34, disperso: 0.4, brilla: false, color: [150, 147, 143], color2: [92, 90, 88], vel: 2.2, dir: [0, 0.9, 0], abre: 1, vida: 2, tam: 0.075, peso: 3.6 });
  MOTOR.chispas({ x: r.x, y: r.y + 0.4, z: r.z, cuantas: 12, disperso: 0.3, color: luz, color2: luz, vel: 2, dir: [0, 1, 0], abre: 1, vida: 1.1, tam: 0.035, peso: 3 });
}
// en las partidas de antes, el pico aparece al lado del fogón
let picoT = 0;
MOTOR.cuando('cuadro', dt => {
  if (!progresion() || visita() || !JUGANDO || CUENTA.piD || (picoT += dt) < 3) return;
  const M = C.muebles(),
    f = M.find(m => m.mueble === 'progresion:fogon') || M.find(m => m.mueble === 'progresion:carpa');
  if (!f) return;
  CUENTA.piD = 1;
  if (!M.some(m => m.mueble === 'progresion:pico') && conPico() === undefined) {
    const [x, , z] = alMundo(f, -1.3, 0, 1.4);
    C.cambiar([[claveNueva(), ['progresion:pico', f.nivel, num(x), +Math.max(AGUA.piso(x, z), f.nivel ? f.y : -9).toFixed(3), num(z), 1, 0, 0, 0]]]);
  }
  contarCuenta();
});
// la foto de cada cosa que se junta, para el baúl de la camioneta
const FOTOS_HL = {};
for (const c in HALLAZGOS) HECHOS['h' + c] = () => ({ l: [[mallaHallado(c)]], mira: [0.35, 0.65, 0.8] });
function fotoHallado(c) {
  if (FOTOS_HL[c] === undefined && HALLAZGOS[c]) {
    FOTOS_HL[c] = null;
    retrato('h' + c).then(r => (FOTOS_HL[c] = r.toDataURL ? r.toDataURL() : r.src || r), () => (FOTOS_HL[c] = undefined));
  }
  return FOTOS_HL[c];
}
window.MINERIA = { grietas: GRIETAS, rocas: rocasEn, crater: rocasDe, golpes: golpesR, deja: dejaR };
