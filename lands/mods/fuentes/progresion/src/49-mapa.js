
// ==================== el mapa, en el celular ====================
// El planeta entero, visto de arriba: el norte siempre arriba. Se arrastra, se acerca, y tocando se marca un waypoint.
// En progresión lo que nadie recorrió está tapado por la niebla. Lo visto se guarda por casilleros de 80 m, los mismos con los que se pintó
// Va por capas, como Google Earth (27/12/2026, charlado con Demián): de cerca, plano; alejando, la bola entera; más lejos, el planeta, la luna y
// el sol. Arranca por donde uno está. cu: de cuál es el mapa. sis: se está mirando todo el espacio
const MAPA = { lon: 0, lat: 0, mpp: 6, cu: 'planeta', sis: false, sigue: true, toca: null, sucio: true, visto: null, cambio: false },
  CUERPOS = {
    planeta: { n: 'Planeta', V: PL.VUELTA, POLO: PL.POLO, R: PL.R, r: PL.R },
    luna: { n: 'Luna', V: LUNA_M.VUELTA, POLO: LUNA_M.POLO, R: LUNA_M.RP, r: LUNA_M.R },
    sol: { n: 'Sol', r: ASTROS.sol.R },
  },
  LADO_PX = 3, // cada puntito del dibujo, en pantalla
  VE_M = 5; // cuántos casilleros a la redonda se descubren caminando
MOTOR.panel('mapa', {
  titulo: 'Mapa',
  orden: 2,
  icono: ['....###....', '...#####...', '..##...##..', '..##...##..', '..##...##..', '...#####...', '....###....', '.#...#...#.', '##.......##', '###########', '...........'],
  alAbrir() {
    MAPA.toca = null;
    dondeEstoyM();
  },
});
MOTOR.estilo(
  '#mpC{position:relative;flex:1;min-height:150px;margin:0 -16px;touch-action:none;cursor:grab;overflow:hidden;background:#10202e}#mpC:active{cursor:grabbing}#mpC canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#mpC .z{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}#mpC .z button{width:38px;height:38px;padding:0;font:700 20px/1 system-ui,sans-serif}#mpB{display:flex;align-items:center;gap:8px;min-height:38px;margin-bottom:-6px}#mpB p{flex:1;min-width:0}#mpB i{flex:none;width:14px;height:14px;background:var(--c);transform:rotate(45deg) scale(.8)}#mpB .b{flex:none;padding:0 12px;min-height:36px}',
);
MOTOR.seccion(
  'mapa',
  10,
  '<div id="mpC"><canvas></canvas><div class="z"><button class="b" type="button" aria-label="Acercar">+</button><button class="b" type="button" aria-label="Alejar">−</button><button class="b" type="button" aria-label="Volver a donde estoy">◎</button></div></div><div id="mpB"></div>',
  () => (MAPA.sucio = true),
);
const mpC = $('mpC'),
  mpK = mpC.firstChild,
  mpG = mpK.getContext('2d'),
  mpT = document.createElement('canvas'), // el terreno, chiquito
  mpTG = mpT.getContext('2d'),
  mpB = $('mpB'),
  modulo = (v, n) => ((v % n) + n) % n;

// ---------- lo que ya se vio ----------
const conNiebla = () => progresion();
function vistoDe() {
  if (MAPA.visto) return MAPA.visto;
  let m = null;
  // en lo de otro no se usa lo de uno
  if (!visita() && !PRESTADO)
    try {
      const t = guardadoDe('mapa');
      if (t) m = estirar(t);
    } catch (_) {}
  MAPA.visto = m || new Uint8Array(PL.AN * PL.AL);
  // una partida de antes del mapa: lo que rodea las bases, los waypoints y los barcos ya se conoce
  if (!m) for (const p of [...(window.WAYPOINTS?.lista() || []), ...BARCOS.values()]) if (!enL(p.x)) descubrir(...aPlaneta(p.x, p.z), VE_M);
  return MAPA.visto;
}
function descubrir(lon, lat, r) {
  const i = Math.floor(modulo(lon, PL.VUELTA) / PL.C),
    k = Math.floor((lat + PL.POLO) / PL.C),
    V = MAPA.visto;
  for (let b = -r; b <= r; b++)
    for (let a = -r; a <= r; a++) {
      if (a * a + b * b > (r + 0.4) ** 2 || k + b < 0 || k + b >= PL.AL) continue;
      const q = (k + b) * PL.AN + modulo(i + a, PL.AN);
      if (!V[q]) V[q] = MAPA.cambio = MAPA.sucio = 1;
    }
}
let jugandoT = 0,
  vistoEn = '',
  vistoT = 0,
  guardaT = 0,
  eraVisita = null;
MOTOR.cuando('cuadro', dt => {
  // recién abierto, uno todavía no está en su lugar
  jugandoT = MUNDO_P && $('prIni')?.hidden !== false ? jugandoT + dt : 0;
  if (jugandoT < 3 || (vistoT -= dt) > 0) return;
  vistoT = 0.5;
  if (eraVisita !== visita()) {
    eraVisita = visita();
    MAPA.visto = null;
    vistoEn = '';
  }
  if (enLuna()) return;
  const [lon, lat] = aPlaneta(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z),
    i = Math.floor(modulo(lon, PL.VUELTA) / PL.C),
    k = Math.floor((lat + PL.POLO) / PL.C),
    // de más arriba se ve más lejos
    r = VE_M + Math.min(30, Math.floor(Math.max(0, casa.P.y - 40) / 60)),
    en = i + '|' + k + '|' + r;
  if (en !== vistoEn) {
    vistoEn = en;
    vistoDe();
    descubrir(lon, lat, r);
  }
  if ((guardaT -= 0.5) <= 0 && MAPA.cambio && !visita() && !PRESTADO) {
    guardaT = 10;
    MAPA.cambio = false;
    poner('mapa', apretar(vistoDe()));
  }
});
// cuánto se ve un lugar, de 0 a 1, suave entre casilleros
function seVio(V, lon, lat) {
  const u = lon / PL.C - 0.5,
    v = (lat + PL.POLO) / PL.C - 0.5,
    i = Math.floor(u),
    k = Math.floor(v),
    a = u - i,
    b = v - k,
    x0 = modulo(i, PL.AN),
    x1 = modulo(i + 1, PL.AN),
    y0 = clamp(k, 0, PL.AL - 1) * PL.AN,
    y1 = clamp(k + 1, 0, PL.AL - 1) * PL.AN;
  return (V[y0 + x0] * (1 - a) + V[y0 + x1] * a) * (1 - b) + (V[y1 + x0] * (1 - a) + V[y1 + x1] * a) * b;
}

// ---------- de cuál es, y a qué distancia ----------
const cuM = () => CUERPOS[MAPA.cu],
  // qué astro se está pisando (o sobrevolando de cerca). null en el espacio
  miCuerpo = () => (enLuna() ? 'luna' : altoAca() < 20000 ? 'planeta' : null),
  chicoM = () => Math.max(60, Math.min(mpC.clientWidth, mpC.clientHeight)),
  // hasta acá es plano; después, la bola, que en el medio tiene justo el mismo tamaño; y pasada la segunda, el espacio entero
  planoM = () => cuM().R / (chicoM() * 0.42),
  bolaM = () => planoM() * 1.9,
  esBola = () => !MAPA.sis && MAPA.mpp > planoM(),
  enCuerpo = (x, z) => (enL(x) ? [x - LUNA_M.X, z] : aPlaneta(x, z)),
  miLugarM = () => enCuerpo(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z);
function dondeEstoyM() {
  const c = miCuerpo();
  MAPA.sigue = MAPA.sucio = true;
  MAPA.sis = !c;
  MAPA.cu = c || 'planeta';
  if (!c) return;
  const lejos = altoAca() > 2600;
  if (lejos) MAPA.mpp = planoM() * 1.05;
  else if (MAPA.mpp > planoM() * 0.6) MAPA.mpp = 6;
}
// pasar a mirar otro
function verCuerpo(c) {
  MAPA.sis = false;
  MAPA.sucio = true;
  MAPA.cu = c;
  MAPA.mpp = bolaM() * 0.9;
  MAPA.toca = null;
  MAPA.sigue = miCuerpo() === c;
  // de la luna, primero el lado de día; del planeta, donde está la base
  if (MAPA.sigue) return;
  const b = c === 'planeta' && camaBase();
  [MAPA.lon, MAPA.lat] = b && !enL(b.x) ? enCuerpo(b.x, b.z) : [0, 0];
}
// hacia dónde queda un astro desde donde uno está (en metros, como lo ve uno), y cuánto falta hasta su suelo
function haciaAstro(n) {
  const [x, z] = aca(),
    H = altoAca(),
    G = enL(x) ? marcoLuna(x, z) : marcoEn(x, z),
    p = enL(x) ? deLuna(G, H) : lugarEnPlaneta(G, H),
    c = n === 'planeta' ? [0, 0, 0] : LUGAR_L(n),
    d = deAca(G, c.map((v, i) => v - p[i]));
  return { d, l: Math.max(0, Math.hypot(...d) - CUERPOS[n].r) };
}
// a cuánto queda un lugar del suelo, aunque sea de otro astro
function lejosM(q) {
  const [x, z] = aca(),
    s = enL(q.x) !== enL(x) || altoAca() > 2600 ? MUNDO.verDesde({ x: q.x, y: 0, z: q.z }) : null;
  return s ? Math.hypot(s.x - x, s.y - casa.P.y - (casa.P.g || 0), s.z - z) : Math.hypot(q.x - x, q.z - z);
}

// ---------- la luna, vista de arriba ----------
// las alturas, cada 16 m, hechas una sola vez y de a poco
const FOTO_L = { w: 768, h: 384, t: null, y: 0, de: null };
function hacerFotoL() {
  semillaP();
  if (FOTO_L.de !== MUNDO_P) Object.assign(FOTO_L, { de: MUNDO_P, y: 0, t: new Float32Array(FOTO_L.w * FOTO_L.h) });
  if (FOTO_L.y >= FOTO_L.h) return false;
  const { w, h, t } = FOTO_L,
    fin = performance.now() + (MOBILE ? 6 : 12);
  do {
    for (let i = 0, z = ((FOTO_L.y + 0.5) / h) * 2 * LUNA_M.POLO - LUNA_M.POLO; i < w; i++)
      t[FOTO_L.y * w + i] = alturaLuna(LUNA_M.X + ((i + 0.5) / w) * LUNA_M.VUELTA, z);
    FOTO_L.y++;
  } while (FOTO_L.y < h && performance.now() < fin);
  return true;
}
function altoL(lon, lat) {
  const { w, h, t } = FOTO_L,
    u = (lon / LUNA_M.VUELTA) * w - 0.5,
    v = ((lat + LUNA_M.POLO) / (2 * LUNA_M.POLO)) * h - 0.5,
    i = Math.floor(u),
    k = Math.floor(v),
    a = u - i,
    b = v - k,
    x0 = modulo(i, w),
    x1 = modulo(i + 1, w),
    y0 = clamp(k, 0, h - 1) * w,
    y1 = clamp(k + 1, 0, h - 1) * w;
  return (t[y0 + x0] * (1 - a) + t[y0 + x1] * a) * (1 - b) + (t[y1 + x0] * (1 - a) + t[y1 + x1] * a) * b;
}
function colorLuna(lon, lat, paso) {
  // de lejos, solo las formas grandes: si no, titila
  const e = Math.max(14, paso * 0.8),
    h = altoL(lon, lat),
    // la luz viene de arriba a la izquierda, como en cualquier mapa
    s = clamp((altoL(lon + e, lat + e) - altoL(lon - e, lat - e)) * 0.022 * Math.min(1, 26 / e), -0.3, 0.26),
    m = manta(MANTAS[1], lon * 1.7 + 300, lat * 1.7) * 0.6 + manta(MANTAS[0], lon * 2 + 4000, lat * 2) * 0.7,
    g = clamp(0.62 + Math.min(0.08, h * 0.003) - 0.17 * suaveR(-0.15, 0.2, m) + s, 0.12, 0.96) * 255;
  return [g, g * 1.005, g * 1.03];
}
function colorPlaneta(lon, lat, paso, V) {
  const ve = V ? seVio(V, lon, lat) : 1,
    n = manta(MANTAS[0], lon + 700, lat) * 0.6 + manta(MANTAS[1], lon, lat) * 0.4;
  if (ve < 0.5 + n * 0.18) {
    // la niebla: nubes grises, más claras en el borde
    const k = Math.round((0.5 + 0.5 * n + ve * 0.9) * 5) / 5;
    return [58 + 34 * k, 72 + 38 * k, 90 + 42 * k];
  }
  const d = MUNDO_P.pl.en(lon, lat, paso < 120);
  if (d < -paso * 0.5 - 40) {
    const k = n > 0.22 ? 1 : n > 0.02 ? 0.5 : 0;
    return [86 + 62 * k, 132 + 20 * k, 58 + 28 * k];
  }
  if (d < -paso * 0.35) return [226, 204, 150];
  if (d < paso * 0.35) return [246, 240, 218];
  if (d < 60 + paso * 0.6) return [96, 190, 190];
  if (d < 220 + n * 60) return [58, 150, 172];
  if (d < 700 + n * 260) return [40, 116, 154];
  return [30, 90, 134];
}

// ---------- dibujarlo ----------
// los tres ejes de una bola mirada de frente a un lugar: derecha, abajo, y hacia uno
const ejesBola = (lon, lat, R) => {
    const a = lon / R,
      b = lat / R,
      ca = Math.cos(a),
      sa = Math.sin(a),
      cb = Math.cos(b),
      sb = Math.sin(b);
    return [[-sa, 0, ca], [-sb * ca, cb, -sb * sa], [cb * ca, sb, cb * sa]];
  },
  // del planeta a la pantalla, por el lado más corto
  aPantalla = (lon, lat) => {
    const { V, R } = cuM(),
      x0 = mpK.width / 2,
      y0 = mpK.height / 2;
    if (esBola()) {
      const u = ejesBola(lon, lat, R)[2],
        [E, S, U] = ejesBola(MAPA.lon, MAPA.lat, R),
        r = (R / MAPA.mpp) * MAPA.e;
      return dot(u, U) < 0.05 ? [-9999, -9999] : [x0 + dot(u, E) * r, y0 + dot(u, S) * r];
    }
    let d = lon - MAPA.lon;
    d -= Math.round(d / V) * V;
    return [x0 + (d / MAPA.mpp) * MAPA.e, y0 + ((lat - MAPA.lat) / MAPA.mpp) * MAPA.e];
  },
  // de un lugar del dibujo (en puntos de la página) al mundo. null afuera
  alMundoM = (px, py) => {
    const { V, R, POLO } = cuM(),
      dx = px - mpC.clientWidth / 2,
      dy = py - mpC.clientHeight / 2;
    let lon = MAPA.lon + dx * MAPA.mpp,
      lat = MAPA.lat + dy * MAPA.mpp;
    if (esBola()) {
      const q = deBola(dx * MAPA.mpp / R, (dy * MAPA.mpp) / R, ejesBola(MAPA.lon, MAPA.lat, R));
      if (!q) return null;
      [lon, lat] = [q[0] * R, q[1] * R];
    }
    if (Math.abs(lat) > POLO) return null;
    let d = lon - (MAPA.cu === 'luna' ? 0 : MUNDO_P.d.lon);
    d -= Math.round(d / V) * V;
    if (MAPA.cu === 'luna') return [d + LUNA_M.X, lat];
    const [a, b] = deCorrida(d, lat - MUNDO_P.d.lat);
    return [a + ANCLA[0], b + ANCLA[1]];
  };
// un punto del disco (de -1 a 1) a [longitud, latitud, x, y, z] en la bola. null afuera
function deBola(x, y, [E, S, U]) {
  const q = 1 - x * x - y * y;
  if (q <= 0) return null;
  const z = Math.sqrt(q),
    p = [0, 1, 2].map(i => E[i] * x + S[i] * y + U[i] * z);
  return [Math.atan2(p[2], p[0]), Math.asin(clamp(p[1], -1, 1)), ...p];
}
const FONDO_M = 0xff16100b,
  // las estrellas del fondo: siempre las mismas
  estrellaM = (x, y) => {
    const h = Math.imul(x * 7919 + y * 104729 + 13, 1274126177) >>> 0;
    return h % 211 ? FONDO_M : h & 4096 ? 0xffb8a89a : 0xff6a5a4e;
  },
  solEnPlaneta = () => alPlaneta(marcoCampo(), solDe(HOUR));
// una bola, en el dibujo chiquito. luz: hacia dónde le da el sol
function bolaEn(p, w, h, X, Y, r, ejes, luz, color) {
  for (let y = Math.max(0, Math.floor(Y - r)); y <= Math.min(h - 1, Y + r); y++)
    for (let x = Math.max(0, Math.floor(X - r)); x <= Math.min(w - 1, X + r); x++) {
      const q = deBola((x + 0.5 - X) / r, (y + 0.5 - Y) / r, ejes);
      if (!q) continue;
      const s = 0.3 + 0.75 * clamp((q[2] * luz[0] + q[3] * luz[1] + q[4] * luz[2] + 0.12) * 2.2, 0, 1),
        [a, b, c] = color(q[0], q[1]).map(v => Math.min(255, v * s));
      p[y * w + x] = 0xff000000 | (c << 16) | (b << 8) | a;
    }
}
function pintarTerreno() {
  const w = Math.max(8, Math.ceil(mpC.clientWidth / LADO_PX)),
    h = Math.max(8, Math.ceil(mpC.clientHeight / LADO_PX)),
    paso = MAPA.mpp * LADO_PX,
    luna = MAPA.cu === 'luna',
    { V: VU, R, POLO } = cuM(),
    V = !luna && conNiebla() ? vistoDe() : null;
  if (mpT.width !== w || mpT.height !== h) [mpT.width, mpT.height] = [w, h];
  const im = mpTG.createImageData(w, h),
    p = new Uint32Array(im.data.buffer),
    color = luna ? (lon, lat) => colorLuna(lon, lat, paso) : (lon, lat) => colorPlaneta(lon, lat, paso, V);
  if (MAPA.sis) pintarSistema(p, w, h);
  else if (esBola()) {
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) p[i] = estrellaM(x, y);
    bolaEn(p, w, h, w / 2, h / 2, R / paso, ejesBola(MAPA.lon, MAPA.lat, R), luna ? [1, 0, 0] : solEnPlaneta(), (a, b) => color(modulo(a * R, VU), b * R));
  } else
    for (let y = 0, i = 0; y < h; y++) {
      const lat = MAPA.lat + (y + 0.5 - h / 2) * paso;
      for (let x = 0; x < w; x++, i++) {
        if (Math.abs(lat) > POLO) {
          p[i] = FONDO_M;
          continue;
        }
        const [r, g, b] = color(modulo(MAPA.lon + (x + 0.5 - w / 2) * paso, VU), lat);
        p[i] = 0xff000000 | (b << 16) | (g << 8) | r;
      }
    }
  mpTG.putImageData(im, 0, 0);
}
// ---------- el espacio entero ----------
// Es un esquema: el sol siempre a la izquierda y la luna a la derecha, como quedan de verdad. Las distancias van achicadas cuanto más lejos
const TAM_M = { planeta: 26, luna: 12, sol: 21 };
function lugaresSis() {
  // a la derecha están los botones
  const W = mpC.clientWidth - 52,
    rP = TAM_M.planeta,
    k = Math.log(ASTROS.luna.D / PL.R) / Math.log(ASTROS.sol.D / PL.R),
    ca = Math.cos(LADO_LUNA),
    sol = Math.min(330, (W - 84 - ca * rP * (1 - k)) / (1 + ca * k)),
    lu = rP + k * (sol - rP),
    x = (W - (sol + ca * lu)) / 2 + sol,
    y = mpC.clientHeight / 2 + 14;
  return { sol, planeta: [x, y], solP: [x - sol, y], luna: [x + ca * lu, y - Math.sin(LADO_LUNA) * lu], en: d => rP + ((sol - rP) * Math.log(Math.max(1, d / PL.R))) / Math.log(ASTROS.sol.D / PL.R) };
}
const lugarAstro = (L, n) => (n === 'sol' ? L.solP : L[n]);
// dónde va alguien que está en { x, y: su altura, z }
function enSistema(L, q) {
  const l = enL(q.x),
    p = l ? deLuna(marcoLuna(q.x, q.z), q.y) : lugarEnPlaneta(marcoEn(q.x, q.z), q.y),
    [A, B] = ejesLuna(),
    a = Math.atan2(dot(p, B), dot(p, A)),
    d = L.en(Math.hypot(...p)),
    P = [L.planeta[0] - Math.cos(a) * d, L.planeta[1] - Math.sin(a) * d],
    // al lado de la luna, se cuenta desde ella
    r = p.map((v, i) => v - LUGAR_L('luna')[i]),
    s = Math.hypot(...r) - LUNA_M.R,
    k = suaveR(16000, 5000, s);
  if (k <= 0) return P;
  const c = Math.atan2(dot(r, B), dot(r, A)),
    e = TAM_M.luna + 4 + 22 * clamp(s / 16000, 0, 1);
  return [L.luna[0] - Math.cos(c) * e, L.luna[1] - Math.sin(c) * e].map((v, i) => P[i] + (v - P[i]) * k);
}
function pintarSistema(p, w, h) {
  const L = lugaresSis(),
    e = LADO_PX,
    [A, B, C_] = ejesLuna(),
    S = L.solP.map(v => v / e),
    rs = TAM_M.sol / e;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      p[i] = estrellaM(x, y);
      const d = Math.hypot(x + 0.5 - S[0], y + 0.5 - S[1]);
      if (d < rs) p[i] = d < rs * 0.72 ? 0xffd8f4ff : 0xff8cd6ff;
      else if (d < rs * 2.6) {
        // el resplandor, en escalones
        const k = Math.round((1 - (d - rs) / (rs * 1.6)) ** 2 * 5) / 5;
        p[i] = 0xff000000 | ((22 + 50 * k) << 16) | ((16 + 100 * k) << 8) | (11 + 150 * k);
      }
    }
  // mirado con el sol a la izquierda y el norte arriba
  const ejes = [A.map(v => -v), B.map(v => -v), C_.map(v => -v)],
    R = PL.R;
  bolaEn(p, w, h, L.planeta[0] / e, L.planeta[1] / e, TAM_M.planeta / e, ejes, A, (a, b) => colorPlaneta(modulo(a * R, PL.VUELTA), b * R, 400, null));
  bolaEn(p, w, h, L.luna[0] / e, L.luna[1] / e, TAM_M.luna / e, [[-1, 0, 0], [0, -1, 0], [0, 0, -1]], [1, 0, 0], (a, b) => colorLuna(modulo(a * LUNA_M.RP, LUNA_M.VUELTA), b * LUNA_M.RP, 480));
}
let pisosM = [],
  pisosMT = 0;
// lo construido en la planta baja, de cerca
function mirarPisos() {
  if (performance.now() < pisosMT) return;
  pisosMT = performance.now() + 4000;
  pisosM = [];
  for (const [k] of C.obras ? C.obras() : JSON.parse(C.exportar())) {
    if (k[0] !== 's') continue;
    const q = k.split('|');
    if (+q[1] === 0) pisosM.push([+q[2] + 0.5, +q[3] + 0.5]);
  }
}
// dónde está cada uno, también arriba de la nave: { x, y, z }
function lugarDeM(j) {
  if (j === casa) return { x: aca()[0], y: altoAca(), z: aca()[1] };
  const N = window.NAVE?.todas().find(n => n.piloto === j || n.acomp === j);
  return N ? { x: N.x, y: N.y, z: N.z } : { x: j.P.x + j.WR.x, y: j.P.y + (j.P.g || 0), z: j.P.z + j.WR.z };
}
function pintarMapa() {
  const e = (MAPA.e = Math.min(2, window.devicePixelRatio || 1)),
    w = Math.round(mpC.clientWidth * e),
    h = Math.round(mpC.clientHeight * e),
    g = mpG;
  if (!w || !h) return;
  if (mpK.width !== w || mpK.height !== h) [mpK.width, mpK.height] = [w, h];
  g.imageSmoothingEnabled = false;
  g.drawImage(mpT, 0, 0, mpT.width * LADO_PX * e, mpT.height * LADO_PX * e);
  const luna = MAPA.cu === 'luna',
    en = (a, b, f) => {
      if (a < -40 || b < -40 || a > w + 40 || b > h + 40) return;
      g.save();
      g.translate(a, b);
      g.scale(e, e);
      f();
      g.restore();
    },
    // cada mapa muestra lo suyo
    pon = (x, z, f) => enL(x) === luna && en(...aPantalla(...enCuerpo(x, z)), f),
    borde = (color, f) => {
      g.beginPath();
      f();
      g.closePath();
      g.lineJoin = 'round';
      g.lineWidth = 3;
      g.strokeStyle = '#0e1622';
      g.stroke();
      g.fillStyle = color;
      g.fill();
    },
    puestos = [],
    // sin encimarse: el primero que llega se queda con el lugar
    rotulo = (t, y) => {
      const m = g.getTransform(),
        l = t.length * 3.6 + 5;
      if (puestos.some(q => Math.abs(q[0] - m.e / e) < q[2] + l && Math.abs(q[1] - m.f / e - y) < 14)) return;
      puestos.push([m.e / e, m.f / e + y, l]);
      g.font = '700 12px system-ui,sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 3.5;
      g.strokeStyle = '#0e1622d0';
      g.strokeText(t, 0, y);
      g.fillStyle = '#fff';
      g.fillText(t, 0, y);
    };
  if (MAPA.sis) {
    const L = lugaresSis();
    for (const n of ['planeta', 'luna', 'sol']) {
      const [x, y] = lugarAstro(L, n);
      en(x * e, y * e, () => {
        if (MAPA.toca?.astro === n || RUMBO.a === n) {
          g.beginPath();
          g.arc(0, 0, TAM_M[n] + 6, 0, 7);
          g.lineWidth = 2;
          g.strokeStyle = RUMBO.a === n ? '#ffc56b' : '#fff';
          g.stroke();
        }
        rotulo(CUERPOS[n].n, TAM_M[n] + 19);
      });
    }
    // los que juegan: un puntito
    for (const j of JUG.slice().reverse()) {
      const yo = j === casa,
        [x, y] = enSistema(L, lugarDeM(j));
      en(x * e, y * e, () => {
        borde(yo ? '#ffc56b' : '#7fe0ff', () => g.arc(0, 0, yo ? 4.5 : 3.5, 0, 7));
        rotulo(yo ? 'Vos' : j.nom || '', -10);
      });
    }
    return;
  }
  if (MAPA.mpp < 5) {
    mirarPisos();
    const l = Math.max(1.5, 1 / MAPA.mpp) * e;
    g.fillStyle = '#7a5a40';
    for (const [x, z] of pisosM) {
      if (enL(x) !== luna) continue;
      const [a, b] = aPantalla(...enCuerpo(x, z));
      if (a > -l && b > -l && a < w + l && b < h + l) g.fillRect(a - l / 2, b - l / 2, l + 0.6, l + 0.6);
    }
  }
  // los barcos y las camionetas estacionadas
  for (const B of BARCOS.values())
    pon(B.x, B.z, () => {
      g.rotate(rumboM(B.giro));
      borde('#f3f6f6', () => (g.moveTo(0, -9), g.quadraticCurveTo(6, -3, 5, 7), g.lineTo(-5, 7), g.quadraticCurveTo(-6, -3, 0, -9)));
    });
  for (const N of window.NAVE?.todas() || [])
    if (!N.piloto && N.y < 2600)
      pon(N.x, N.z, () => {
        g.rotate(rumboM(N.giro));
        borde('#e8563f', () => g.rect(-4.5, -8, 9, 16));
        g.fillStyle = '#f3f6f6';
        g.fillRect(-3, -2, 6, 7);
      });
  // los waypoints, y las bases con su casita
  for (const p of (window.WAYPOINTS?.lista() || []).sort((a, b) => (b.id === MAPA.toca?.id) - (a.id === MAPA.toca?.id) || b.b - a.b))
    pon(p.x, p.z, () => {
      g.globalAlpha = p.v ? 1 : 0.5;
      if (p.b) borde(p.c, () => (g.moveTo(0, -9), g.lineTo(9, -1), g.lineTo(6, -1), g.lineTo(6, 7), g.lineTo(-6, 7), g.lineTo(-6, -1), g.lineTo(-9, -1)));
      else borde(p.c, () => (g.moveTo(0, -7), g.lineTo(7, 0), g.lineTo(0, 7), g.lineTo(-7, 0)));
      rotulo(p.n, 21);
    });
  // el que se está por marcar
  if (MAPA.toca && !MAPA.toca.id && !MAPA.toca.astro)
    pon(MAPA.toca.x, MAPA.toca.z, () => {
      g.strokeStyle = '#0e1622';
      g.lineWidth = 5;
      const cruz = () => {
        g.beginPath();
        for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) (g.moveTo(a * 4, b * 4), g.lineTo(a * 11, b * 11));
        g.stroke();
      };
      cruz();
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      cruz();
    });
  // los que juegan. Uno va último, arriba de todo. El que anda por el espacio no está en ningún mapa
  for (const j of JUG.slice().reverse()) {
    const q = lugarDeM(j);
    if (q.y > 20000) continue;
    pon(q.x, q.z, () => {
      const yo = j === casa;
      g.save();
      g.rotate(rumboM(Math.PI - (yo ? j.P.yaw : j.AC.by)));
      borde(yo ? '#ffc56b' : '#7fe0ff', () => (g.moveTo(0, -11), g.lineTo(8, 9), g.lineTo(0, 4.5), g.lineTo(-8, 9)));
      g.restore();
      if (!yo && j.nom) rotulo(j.nom, 24);
    });
  }
}
// para dónde apunta en la pantalla algo que en el mundo mira para (sin a, cos a): 0 es para arriba
function rumboM(a) {
  const [c, s] = MAPA.cu === 'luna' ? [1, 0] : RUMBOS[MUNDO_P.d.k],
    x = Math.sin(a),
    z = Math.cos(a);
  return Math.atan2(x * c - z * s, -(x * s + z * c));
}
const distM = d => (d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(d < 10000 ? 1 : 0).replace('.', ',') + ' km');
function pintarBarraM() {
  const q = MAPA.toca,
    boton = (t, f, cl = 'b') => {
      const b = nodo('button', '', t);
      b.type = 'button';
      b.className = cl;
      b.addEventListener('click', () => (b.blur(), f()));
      return b;
    };
  mpB.textContent = '';
  if (!q) {
    if (MAPA.sis) return void mpB.append(nodo('p', '', 'Tocá un astro para ver su mapa o marcar el rumbo.'));
    let t = 'Arrastrá para mirar y tocá un lugar para marcarlo.';
    if (conNiebla() && MAPA.cu === 'planeta') {
      const V = vistoDe();
      let n = 0;
      for (let i = 0; i < V.length; i++) n += V[i];
      const pc = (n / V.length) * 100;
      t += ' Recorriste el ' + (pc < 10 ? pc.toFixed(1).replace('.', ',') : Math.round(pc)) + ' % del planeta.';
    }
    return void mpB.append(nodo('p', '', t));
  }
  if (q.astro) {
    const n = q.astro,
      aqui = miCuerpo() === n;
    mpB.append(nodo('p', '', CUERPOS[n].n + ' · ' + (aqui ? 'estás acá' : distM(haciaAstro(n).l))));
    if (!aqui) mpB.append(boton(RUMBO.a === n ? 'Sacar' : 'Marcar', () => ((RUMBO.a = RUMBO.a === n ? null : n), pintarBarraM()), RUMBO.a === n ? 'b' : 'b g'));
    if (n !== 'sol') mpB.append(boton('Ver mapa', () => verCuerpo(n)));
    return;
  }
  const lejos = distM(lejosM(q)),
    p = q.id && window.WAYPOINTS.lista().find(p => p.id === q.id);
  if (q.id && !p) return ((MAPA.toca = null), pintarBarraM());
  if (!p) {
    mpB.append(
      nodo('p', '', 'A ' + lejos),
      boton(
        'Marcar acá',
        () => {
          const w = window.WAYPOINTS.marcar(q.x, Math.max(enL(q.x) ? 0 : AGUA.nivel, AGUA.piso(q.x, q.z)), q.z);
          MAPA.toca = w ? { id: w.id, x: w.x, z: w.z } : null;
          pintarBarraM();
          MAPA.sucio = true;
        },
        'b g',
      ),
    );
    return;
  }
  const i = nodo('i');
  i.style.setProperty('--c', p.c);
  mpB.append(
    i,
    nodo('p', '', p.n + ' · ' + lejos),
    boton('Color', () => {
      const l = window.WAYPOINTS.COLORES;
      window.WAYPOINTS.cambiar(p.id, { c: l[(l.indexOf(p.c) + 1) % l.length] });
      pintarBarraM();
    }),
    boton(p.v ? 'Esconder' : 'Mostrar', () => (window.WAYPOINTS.cambiar(p.id, { v: !p.v }), pintarBarraM())),
  );
  if (!p.b) mpB.append(boton('Borrar', () => (window.WAYPOINTS.sacar(p.id), (MAPA.toca = null), pintarBarraM())));
}
let mapaT = 0,
  terrenoDe = '';
MOTOR.cuando('cuadro', dt => {
  if (!MUNDO_P || !PANELES.mapa.abierto) return;
  if (MAPA.sigue && !MAPA.sis && miCuerpo() === MAPA.cu) [MAPA.lon, MAPA.lat] = miLugarM();
  // la luna se dibuja de a poco, la primera vez
  if ((MAPA.sis || MAPA.cu === 'luna') && hacerFotoL() && (FOTO_L.y >= FOTO_L.h || !(FOTO_L.y & 31))) terrenoDe = '';
  const fijo = v => Math.round(v / (MAPA.mpp * 0.5)),
    como = [MAPA.sis ? 'sis' + Math.round(HOUR * 20) : MAPA.cu + fijo(MAPA.lon) + ',' + fijo(MAPA.lat) + ',' + MAPA.mpp.toFixed(3) + (esBola() ? Math.round(HOUR * 10) : ''), mpC.clientWidth, mpC.clientHeight].join();
  if (MAPA.sucio) pintarBarraM();
  if (como !== terrenoDe || MAPA.sucio) {
    terrenoDe = como;
    MAPA.sucio = false;
    pintarTerreno();
    mapaT = 0;
  }
  if ((mapaT -= dt) > 0) return;
  mapaT = 0.12;
  pintarMapa();
});

// ---------- moverlo ----------
const DEDOS = new Map(); // dedo -> [x, y]
let dedoIni = null, // { x, y, movio }
  pellizco = 0;
const lugarM = e => {
  const c = mpC.getBoundingClientRect();
  // el celular puede estar agrandado o achicado en la pantalla
  return [((e.clientX - c.left) * mpC.clientWidth) / (c.width || 1), ((e.clientY - c.top) * mpC.clientHeight) / (c.height || 1)];
};
// el astro que se señala en el espacio entero
function astroEn(p, cuanto, sinSol) {
  const L = lugaresSis();
  let n = null,
    m = cuanto;
  for (const q of ['planeta', 'luna', 'sol']) {
    const [x, y] = lugarAstro(L, q),
      l = Math.hypot(x - p[0], y - p[1]) - TAM_M[q];
    if (l < m && !(sinSol && q === 'sol')) [n, m] = [q, l];
  }
  return n;
}
// acercar dejando quieto el lugar que se señala. Pasándose, cambia de capa
let acumM = 0;
function acercarM(k, px, py) {
  if (MAPA.sis) {
    acumM = k < 1 ? acumM + Math.log(k) : 0;
    if (acumM > -0.2) return;
    acumM = 0;
    const t = MAPA.toca?.astro;
    return verCuerpo((px !== undefined && astroEn([px, py], 1e9, true)) || (t && t !== 'sol' ? t : miCuerpo() || 'planeta'));
  }
  const antes = MAPA.mpp,
    { V, POLO } = cuM(),
    [dx, dy] = px === undefined ? [0, 0] : [px - mpC.clientWidth / 2, py - mpC.clientHeight / 2];
  if (antes * k > bolaM() && k > 1) {
    Object.assign(MAPA, { sis: true, sucio: true, toca: null });
    acumM = 0;
    return;
  }
  MAPA.mpp = clamp(antes * k, 0.6, bolaM());
  if (MAPA.sigue || esBola()) return;
  MAPA.lon = modulo(MAPA.lon + dx * (antes - MAPA.mpp), V);
  MAPA.lat = clamp(MAPA.lat + dy * (antes - MAPA.mpp), -POLO, POLO);
}
mpC.addEventListener('pointerdown', e => {
  if (e.target.closest('button') || !MUNDO_P) return;
  e.preventDefault();
  mpC.setPointerCapture?.(e.pointerId);
  DEDOS.set(e.pointerId, lugarM(e));
  if (DEDOS.size === 1) dedoIni = { p: lugarM(e), movio: false };
  else if (dedoIni) dedoIni.movio = true;
  pellizco = 0;
});
mpC.addEventListener('pointermove', e => {
  const antes = DEDOS.get(e.pointerId);
  if (!antes || !dedoIni) return;
  const p = lugarM(e);
  if (!dedoIni.movio && Math.hypot(p[0] - dedoIni.p[0], p[1] - dedoIni.p[1]) < 7) return;
  dedoIni.movio = true;
  DEDOS.set(e.pointerId, p);
  if (DEDOS.size > 1) {
    const [a, b] = [...DEDOS.values()],
      l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pellizco) acercarM(pellizco / Math.max(8, l), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    pellizco = l;
    return;
  }
  if (MAPA.sis) return;
  MAPA.sigue = false;
  const { V, POLO, R } = cuM();
  MAPA.lon = modulo(MAPA.lon - ((p[0] - antes[0]) * MAPA.mpp) / (esBola() ? Math.max(0.3, Math.cos(MAPA.lat / R)) : 1), V);
  MAPA.lat = clamp(MAPA.lat - (p[1] - antes[1]) * MAPA.mpp, -POLO, POLO);
});
const sueltaM = e => {
  if (!DEDOS.delete(e.pointerId)) return;
  pellizco = 0;
  if (DEDOS.size || !dedoIni) return;
  const { p, movio } = dedoIni;
  dedoIni = null;
  if (movio || e.type === 'pointercancel') return;
  mapaT = 0;
  if (MAPA.sis) {
    const n = astroEn(p, 16);
    MAPA.toca = n ? { astro: n } : null;
    return pintarBarraM();
  }
  // un toque: el waypoint más cerca del dedo, o un lugar nuevo
  let cual = null,
    mejor = 18;
  for (const w of window.WAYPOINTS?.lista() || []) {
    if (enL(w.x) !== (MAPA.cu === 'luna')) continue;
    const [a, b] = aPantalla(...enCuerpo(w.x, w.z)),
      l = Math.hypot(a / MAPA.e - p[0], b / MAPA.e - p[1]);
    if (l < mejor) [cual, mejor] = [w, l];
  }
  const q = alMundoM(...p);
  MAPA.toca = cual ? { id: cual.id, x: cual.x, z: cual.z } : q && window.WAYPOINTS ? { x: q[0], z: q[1] } : null;
  pintarBarraM();
};
mpC.addEventListener('pointerup', sueltaM);
mpC.addEventListener('pointercancel', sueltaM);
mpC.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    e.stopPropagation();
    acercarM(Math.exp(clamp(e.deltaY, -120, 120) * 0.0022), ...lugarM(e));
  },
  { passive: false },
);
{
  const [mas, menos, yo] = mpC.querySelectorAll('.z button');
  mas.addEventListener('click', () => (mas.blur(), acercarM(0.6)));
  menos.addEventListener('click', () => (menos.blur(), acercarM(1 / 0.6)));
  yo.addEventListener('click', () => (yo.blur(), (MAPA.toca = null), dondeEstoyM()));
}
MOTOR.tecla('KeyM', e => {
  if ((e && e.repeat) || !MUNDO_P) return;
  PANELES.mapa.abierto ? MOTOR.menu(true) : PANELES.mapa.abrir();
});
MOTOR.ayuda(133, 'M abre el mapa. Alejando se ve el planeta entero, y después la luna y el sol');

// ==================== el rumbo marcado ====================
// Una marca chiquita sobre el astro que se eligió en el mapa. Si queda fuera de la pantalla, una flecha en el borde dice para dónde girar
const RUMBO = { a: null },
  rbE = MOTOR.html('<div id="rumboA" aria-hidden="true" hidden><i></i><span></span></div>');
MOTOR.estilo(
  '#rumboA{position:fixed;left:0;top:0;z-index:1;pointer-events:none;color:#ffc56b;font:600 12px/1 system-ui,sans-serif;text-shadow:0 0 4px #000,0 1px 2px #000;will-change:transform}#rumboA[hidden]{display:none}#rumboA i{position:absolute;left:-8px;top:-8px;width:16px;height:16px;box-sizing:border-box;border:2px solid #ffc56b;border-radius:50%;filter:drop-shadow(0 0 2px #000)}#rumboA.f i{border-radius:0;border-width:0 5px 17px;border-color:#0000 #0000 #ffc56b;width:0;height:0;left:-5px;top:-9px}#rumboA span{position:absolute;bottom:14px;left:0;transform:translateX(-50%);white-space:nowrap}',
);
const rbI = rbE.firstChild,
  rbT = rbE.lastChild;
MOTOR.cuando(
  'cuadro',
  () => {
    const n = RUMBO.a,
      v = MOTOR.ojo;
    if (n && MUNDO_P && (miCuerpo() === n ? n !== 'planeta' || altoAca() < 2600 : n === 'sol' && haciaAstro(n).l < 30000)) RUMBO.a = null; // llegó
    const ver = !!RUMBO.a && MUNDO_P && v && !MOTOR.menuAbierto?.();
    if (rbE.hidden === ver) rbE.hidden = !ver;
    if (!ver) return;
    const { d, l } = haciaAstro(n),
      m = Math.hypot(...d),
      [x, y, z] = [v.R, v.U, v.F].map(e => dot(d, e) / m),
      W = innerWidth / 2,
      H = innerHeight / 2,
      a = x / v.ty / v.asp / Math.max(1e-3, Math.abs(z)),
      b = -y / v.ty / Math.max(1e-3, Math.abs(z)),
      afuera = z <= 0.02 || Math.abs(a) * W > W - 40 || Math.abs(b) * H > H - 60;
    let X = a * W,
      Y = b * H;
    if (afuera) {
      const k = Math.min((W - 40) / Math.max(1e-6, Math.abs(X)), (H - 80) / Math.max(1e-6, Math.abs(Y)));
      X *= k;
      Y *= k;
    }
    rbE.classList.toggle('f', afuera);
    rbI.style.transform = afuera ? `rotate(${(Math.atan2(X, -Y) * 180) / Math.PI}deg)` : '';
    rbE.style.transform = `translate(${(W + X).toFixed(1)}px,${(H + Y).toFixed(1)}px)`;
    const t = CUERPOS[n].n + ' ' + distM(l);
    if (rbT.textContent !== t) rbT.textContent = t;
  },
  60,
);
