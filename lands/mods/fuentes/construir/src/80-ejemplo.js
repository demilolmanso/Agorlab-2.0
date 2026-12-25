// ==================== 8. la casa de ejemplo ====================
// Se escribe con un dibujante chiquito, en metros desde su esquina. Se apoya en el pasto, del lado para donde se mira, con el frente a la ruta
function planoEjemplo(X, Z, S) {
  // S: 1 si la casa queda a la derecha de la ruta (el frente mira a - x) o -1 si queda a la izquierda. Adentro se dibuja siempre como si fuera 1
  const W = 11,
    ops = new Map(),
    ex = u => (S > 0 ? X + u : X - u),
    muro = (n, x0, z0, x1, z1, a, b, t = 'entera') => {
      // a: la cara de + x o + z de adentro del plano; b: la otra
      const d = x0 === x1 ? 1 : 0;
      for (let i = 0; i < (d ? z1 - z0 : x1 - x0); i++) {
        const u = d ? x0 : x0 + i,
          v = d ? z0 + i : z0,
          px = d ? ex(u) : S > 0 ? X + u : X - u - 1,
          [f, g] = d && S < 0 ? [b, a] : [a, b];
        ops.set(`p|${n}|${px}|${Z + v}|${d}`, [t, f[0], f[1] || 0, g[0], g[1] || 0]);
      }
    },
    ab = (n, tipo, x, z, d, color = 0, giro = 0) => {
      const an = ABERTURAS.get(tipo).ancho,
        px = d ? ex(x) : S > 0 ? X + x : X - x - an;
      ops.set(`a|${n}|${px}|${Z + z}|${d}`, [tipo, color, giro ^ (d && S < 0 ? 1 : 0)]);
    },
    piso = (n, x0, z0, x1, z1, f, c = 0) => {
      for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) ops.set(`s|${n}|${S > 0 ? X + x : X - x - 1}|${Z + z}`, [f, c]);
    };
  let i = 0;
  const id = nuevoId();
  // r: hacia dónde mira el frente: 0 es + z, 2 es + x, 4 es - z, 6 es - x
  const mu = (n, tipo, x, z, r = 0, color = 0, y = n ? altoDe(n) : PISO0, w = 0) => {
    const g = S > 0 ? r : (8 - r) % 8;
    ops.set(`m|${id}${(i++).toString(36)}`, [tipo, n, +(S > 0 ? X + x : X - x).toFixed(3), +y.toFixed(3), +(Z + z).toFixed(3), g, color, 0, w]);
  };
  // colgado: en la pared que va por (x, z) con sentido d; lado 0 es la cara de + x o + z
  const cuelga = (n, tipo, x, z, d, u, lado, color = 0) => {
    const s = d && S < 0 ? 1 - lado : lado,
      q = GRUESO / 2 - MUEBLES.get(tipo).caja[4] + 0.004,
      k = s ? -1 : 1,
      px = d ? ex(x) + k * q : S > 0 ? X + x + u : X - x - u,
      pz = d ? Z + z + u : Z + z + k * q,
      ax = d ? ex(x) : Math.floor(px),
      az = d ? Math.floor(pz) : Z + z;
    ops.set(`m|${id}${(i++).toString(36)}`, [tipo, n, +px.toFixed(3), n ? altoDe(n) : PISO0, +pz.toFixed(3), d ? (s ? 6 : 2) : s ? 4 : 0, color, 0, claveP(ax, az, d)]);
  };
  const FUERA = ['revoque', '#f1ece0'],
    LADR = ['ladrillo', '#b5583c'],
    CREMA = ['liso', '#f4efe4'],
    VERDE_ = ['liso', '#8fa89a'],
    AZUL = ['liso', '#6f8aa3'],
    AZU = ['azulejo', '#a8cdd0'],
    TER = ['liso', '#c98f6b'];
  // ---- planta baja: 11 de ancho por 9 de fondo ----
  muro(0, 0, 0, 0, 9, CREMA, LADR);
  muro(0, W, 0, W, 9, CREMA, FUERA);
  muro(0, W, 0, W, 5, FUERA, CREMA);
  muro(0, W, 5, W, 9, FUERA, AZU);
  muro(0, 0, 0, 7, 0, CREMA, FUERA);
  muro(0, 7, 0, W, 0, CREMA, FUERA);
  muro(0, 0, 9, 7, 9, FUERA, TER);
  muro(0, 7, 9, W, 9, FUERA, AZU);
  muro(0, 7, 5, W, 5, AZU, CREMA);
  muro(0, 7, 5, 7, 9, AZU, CREMA);
  piso(0, 0, 0, W, 9, 'parquet');
  piso(0, 7, 5, W, 9, 'ceramica', '#e9e6df');
  piso(0, -3, 1, 0, 8, 'deck');
  ab(0, 'doble', 0, 4, 1, '#7a4d30', 0);
  ab(0, 'ventanal', 0, 1, 1);
  ab(0, 'ventanal1', 0, 7, 1);
  ab(0, 'doble2', 2, 0, 0);
  ab(0, 'doble2', 8, 0, 0);
  ab(0, 'corrediza', W, 1, 1);
  ab(0, 'arcodoble', 7, 6, 1);
  ab(0, 'corrida', 2, 9, 0);
  ab(0, 'alta', 9, 9, 0);
  ab(0, 'vidriada', W, 7, 1);
  // ---- arriba: dos cuartos, baño y pasillo ----
  muro(1, 0, 0, 0, 9, CREMA, FUERA);
  muro(1, W, 0, W, 9, FUERA, CREMA);
  muro(1, 0, 0, W, 0, CREMA, FUERA);
  muro(1, 0, 9, W, 9, FUERA, CREMA);
  muro(1, 0, 4, 5, 4, CREMA, VERDE_);
  muro(1, 5, 0, 5, 4, CREMA, VERDE_);
  muro(1, 7, 5, W, 5, AZU, AZUL);
  muro(1, 7, 0, 7, 5, AZUL, CREMA);
  muro(1, 7, 5, 7, 9, AZU, CREMA);
  for (let z = 0; z < 4; z++) for (const k of [`p|1|${ex(0)}|${Z + z}|1`]) ops.get(k) && ops.set(k, S > 0 ? ['entera', ...VERDE_, ...FUERA] : ['entera', ...FUERA, ...VERDE_]);
  piso(1, 0, 0, W, 9, 'parquet', '#d9b184');
  piso(1, 7, 5, W, 9, 'damero', '#a9c4cc');
  ab(1, 'balcon', 0, 1, 1);
  ab(1, 'doble2', 0, 6, 1);
  ab(1, 'doble2', 8, 0, 0);
  ab(1, 'simple1', W, 2, 1);
  ab(1, 'altalarga', 8, 9, 0);
  ab(1, 'simple1', 5, 0, 0);
  ab(1, 'simple', 3, 4, 0, '#f3efe6');
  ab(1, 'simple', 7, 3, 1, '#f3efe6');
  ab(1, 'simple', 7, 7, 1, '#f3efe6');
  // el balcón, sobre el deck
  piso(1, -3, 0, 0, 5, 'deck');
  muro(1, -3, 0, -3, 5, ['liso'], ['liso'], 'vidrio');
  muro(1, -3, 0, 0, 0, ['liso'], ['liso'], 'vidrio');
  muro(1, -3, 5, 0, 5, ['liso'], ['liso'], 'vidrio');
  // la escalera sube pegada a la pared del fondo
  const rumbo = S > 0 ? 0 : 2;
  ops.set(`e|0|${S > 0 ? X + 2 : X - 3}|${Z + 7}`, [rumbo, 'parquet', 0]);
  const tx = S > 0 ? [X, X + W] : [X - W, X];
  ops.set(`t|1|${tx[0]}|${Z}|${tx[1]}|${Z + 9}`, ['aguas2', 'tejas', 0, 0, 0.6]);
  // ---- living y comedor ----
  mu(0, 'alfombra', 2.6, 2.6, 2, '#c9a227');
  mu(0, 'tele', 2.6, 0.31, 0);
  mu(0, 'sofa', 2.6, 4.2, 4, '#4a5568');
  mu(0, 'ratona', 2.6, 2.5, 0);
  mu(0, 'butaca', 4.7, 2.6, 6, '#c9a227');
  mu(0, 'planta', 0.6, 0.6, 0);
  mu(0, 'lamparapie', 4.4, 4.2, 0);
  mu(0, 'biblioteca', 6.4, 0.25, 0);
  mu(0, 'mesa', 8.9, 2.6, 0);
  for (const [x, z, r] of [[8.3, 1.8, 0], [9.5, 1.8, 0], [8.3, 3.4, 4], [9.5, 3.4, 4]]) mu(0, 'silla', x, z, r);
  mu(0, 'colgante', 8.9, 2.6, 0, 0, 0);
  mu(0, 'plafon', 2.75, 2.75, 0, 0, 0);
  mu(0, 'aparador', 8.6, 4.65, 4);
  mu(0, 'jarron', 8.6, 4.65, 0, 0, PISO0 + 0.8);
  mu(0, 'velas', 8.9, 2.6, 0, 0, PISO0 + 0.75);
  cuelga(0, 'cuadro', 7, 5, 0, 0.75, 1);
  // ---- cocina ----
  mu(0, 'heladera', 7.45, 8.52, 4);
  mu(0, 'cocina', 8.25, 8.58, 4);
  mu(0, 'pileta', 9.1, 8.61, 4);
  mu(0, 'mesada', 10.3, 8.61, 4);
  mu(0, 'isla', 9, 6.6, 0);
  mu(0, 'maceta', 9.5, 6.6, 0, 0, PISO0 + 0.92);
  mu(0, 'plafon', 9, 7, 0, 0, 0);
  cuelga(0, 'alacena', 10, 9, 0, 0.25, 1);
  // ---- entrada y pasillo ----
  mu(0, 'perchero', 0.5, 6.4, 0);
  mu(0, 'plafon', 1, 6, 0, 0, 0);
  // ---- cuarto grande ----
  mu(1, 'cama2', 2.6, 2, 0, '#8fa89a');
  mu(1, 'mesaluz', 1.2, 0.35, 0);
  mu(1, 'mesaluz', 4, 0.35, 0);
  mu(1, 'velas', 1.2, 0.35, 0, 0, altoDe(1) + 0.6);
  mu(1, 'plafon', 2.5, 2, 0, 0, H);
  // ---- escritorio ----
  mu(1, 'escritorio', 9.5, 0.4, 0);
  mu(1, 'compu', 9.5, 0.36, 0, 0, altoDe(1) + 0.75);
  mu(1, 'sillaoficina', 9.5, 1.15, 4);
  mu(1, 'cama1', 7.65, 3.9, 0, '#4a5568');
  mu(1, 'cubos', 10.3, 4.7, 4);
  mu(1, 'lampara', 7.5, 0.5, 0);
  // ---- baño ----
  mu(1, 'bañadera', 9.9, 8.5, 4);
  mu(1, 'inodoro', 10.5, 5.5, 0);
  mu(1, 'lavatorio', 9.4, 5.35, 0);
  mu(1, 'plafon', 9, 7, 0, 0, H);
  cuelga(1, 'botiquin', 9, 5, 0, 0.4, 0);
  // ---- pasillo ----
  mu(1, 'sillon2', 1.2, 5, 0, '#c98f6b');
  mu(1, 'palmera', 0.6, 8.3, 0);
  mu(1, 'plafon', 4, 5.5, 0, 0, H);
  // ---- afuera ----
  mu(0, 'reposera', -1.8, 6.4, 2, 0, PISO0);
  mu(0, 'maceta', -0.4, 3.5, 0, 0, PISO0);
  mu(0, 'maceta', -0.4, 6.5, 0, 0, PISO0);
  mu(0, 'arbol', -3.5, 11.5, 0, 0, 0);
  mu(0, 'arbol', 13.5, -1.5, 3, 0, 0);
  mu(0, 'pileton', 14, 5, 2, 0, 0);
  mu(0, 'arbusto', -0.6, -0.8, 0, 0, 0);
  mu(0, 'rosal', 1.4, -0.7, 0, 0, 0);
  mu(0, 'rosal', 2.4, -0.7, 0, 0, 0);
  mu(0, 'farol', -4, 2, 0, 0, 0);
  mu(0, 'buzon', -4, 4, 6, '#a8483d', 0);
  return [...ops];
}
function casaDeEjemplo() {
  const j = JUG[0],
    x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z;
  // del lado para donde mira, a 13 m del medio de la ruta
  const S = Math.sin(j.P.yaw) >= 0 ? 1 : -1,
    cerca = Math.abs(x) < 40 ? 13 * S : Math.round(x) + 5 * S,
    X = Math.round(cerca),
    Z = Math.round(z) - 5,
    ops = planoEjemplo(X, Z, S);
  for (const [k, v] of DATOS) {
    const r = k[0] !== 'l' && k[0] !== 'c' && lugarDe(k, v);
    if (r && r[2] > Math.min(X - 5, X + 16 * S) && r[0] < Math.max(X + 5, X + 16 * S) && r[3] > Z - 2 && r[1] < Z + 11) return aviso('Ahí ya hay algo construido. Caminá un poco más y probá de nuevo');
  }
  if (hacer(ops)) {
    aviso('Lista: tenés la casa ' + (S > 0 ? 'a la derecha' : 'a la izquierda') + ' de la ruta');
    j.P.yaw = (Math.PI / 2) * S;
  }
}
