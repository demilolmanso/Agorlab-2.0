
// ==================== el mapa, en el celular ====================
// (1/1/2027, de Demián: "el mapa mejorado que tiene este otro juego", Astrágora, "y lo de ver los detalles".) El espacio entero se gira con el dedo y
// se acerca, con sus órbitas; más lejos todavía, la galaxia, con los mundos de los demás; y cada lugar tiene su ficha.
// El planeta entero, visto de arriba: el norte siempre arriba. Se arrastra, se acerca, y tocando se marca un waypoint.
// En progresión lo que nadie recorrió está tapado por la niebla. Lo visto se guarda por casilleros de 80 m, los mismos con los que se pintó
// Va por capas, como Google Earth (27/12/2026, charlado con Demián): de cerca, plano; alejando, la bola entera; más lejos, el planeta, la luna y
// el sol. Arranca por donde uno está. cu: de cuál es el mapa. sis: se está mirando todo el espacio
const MAPA = { lon: 0, lat: 0, mpp: 6, cu: 'planeta', sis: false, sigue: true, toca: null, sucio: true, visto: null, cambio: false, gal: false, giro: 0.5, alto: 0.62, zs: 1, ficha: false },
  CUERPOS = {
    planeta: { n: 'Tierra', V: PL.VUELTA, POLO: PL.POLO, R: PL.R, r: PL.R },
    luna: { n: 'Luna', V: LUNA_M.VUELTA, POLO: LUNA_M.POLO, R: LUNA_M.RP, r: LUNA_M.R },
    domus: { n: 'Domus Vermium', V: LUNA_M.VUELTA, POLO: LUNA_M.POLO, R: LUNA_M.RP, r: LUNA_M.R },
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
  '#tel .pn.mapaG header{position:absolute;z-index:2;right:0;top:0;left:auto;margin:0;padding:8px;background:none;box-shadow:none}#tel .pn.mapaG header::before,#tel .pn.mapaG header::after{display:none}#tel .pn.mapaG header b{display:none}#tel .pn.mapaG{padding-top:0}#mpC .t{position:absolute;z-index:1;left:8px;top:8px;display:flex;gap:6px}#mpC .t .b{min-height:34px;padding:0 11px;font-size:14px}#mpC .t .b[hidden]{display:none}#mpF{position:absolute;inset:0 56px 0 0;padding:50px 14px 14px;overflow:auto;background:#0b1422e8;touch-action:pan-y;cursor:auto;scrollbar-width:thin;scrollbar-color:#36507c transparent}#mpF[hidden]{display:none}#mpF b{display:block;font-size:19px;margin-bottom:8px}#mpF dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:0;font-size:14px;line-height:1.35}#mpF dt{color:#9fb2cc}#mpF dd{margin:0}#mpC{position:relative;flex:1;min-height:150px;margin:0 -16px;touch-action:none;cursor:grab;overflow:hidden;background:#10202e}#mpC:active{cursor:grabbing}#mpC canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#mpC .z{position:absolute;right:8px;top:54px;display:flex;flex-direction:column;gap:6px}#mpC .z button{width:38px;height:38px;padding:0;font:700 20px/1 system-ui,sans-serif}#mpB{display:flex;align-items:center;gap:8px;min-height:38px;margin-bottom:-6px}#mpB p{flex:1;min-width:0}#mpB i{flex:none;width:14px;height:14px;background:var(--c);transform:rotate(45deg) scale(.8)}#mpB .b{flex:none;padding:0 12px;min-height:36px}',
);
MOTOR.seccion(
  'mapa',
  10,
  '<div id="mpC"><canvas></canvas><div class="z"><button class="b" type="button" aria-label="Acercar">+</button><button class="b" type="button" aria-label="Alejar">−</button><button class="b" type="button" aria-label="Volver a donde estoy">◎</button></div><div id="mpF" hidden></div><div class="t"><button class="b" type="button">Galaxia</button><button class="b" type="button">Sistema</button><button class="b" type="button"></button></div></div><div id="mpB"></div>',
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
  miCuerpo = () => (enLuna() ? cuL(aca()[0]) : altoAca() < 20000 ? 'planeta' : null),
  chicoM = () => Math.max(60, Math.min(mpC.clientWidth, mpC.clientHeight)),
  // hasta acá es plano; después, la bola, que en el medio tiene justo el mismo tamaño; y pasada la segunda, el espacio entero
  planoM = () => cuM().R / (chicoM() * 0.42),
  bolaM = () => planoM() * 1.9,
  esBola = () => !MAPA.sis && MAPA.mpp > planoM(),
  enCuerpo = (x, z) => (enL(x) ? [x - X_DE[cuL(x)], z] : aPlaneta(x, z)),
  // de cuál es un lugar, y si el mapa que se mira es de otro que la Tierra
  cuX = x => (enL(x) ? cuL(x) : 'planeta'),
  afueraM = () => MAPA.cu !== 'planeta',
  miLugarM = () => enCuerpo(casa.P.x + casa.WR.x, casa.P.z + casa.WR.z);
function dondeEstoyM() {
  const c = miCuerpo();
  MAPA.sigue = MAPA.sucio = true;
  MAPA.sis = !c;
  MAPA.gal = MAPA.ficha = false;
  MAPA.zs = 1;
  MAPA.cu = c || 'planeta';
  if (!c) return;
  const lejos = altoAca() > 2600;
  if (lejos) MAPA.mpp = planoM() * 1.05;
  else if (MAPA.mpp > planoM() * 0.6) MAPA.mpp = 6;
}
// pasar a mirar otro
function verCuerpo(c) {
  MAPA.sis = MAPA.gal = MAPA.ficha = false;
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
    p = enL(x) ? deLuna(G, H, x) : lugarEnPlaneta(G, H),
    c = n === 'planeta' ? [0, 0, 0] : LUGAR_L(n),
    d = deAca(G, c.map((v, i) => v - p[i]));
  return { d, l: Math.max(0, Math.hypot(...d) - CUERPOS[n].r) };
}
// a cuánto queda un lugar del suelo, aunque sea de otro astro
function lejosM(q) {
  const [x, z] = aca(),
    s = cuX(q.x) !== cuX(x) || altoAca() > 2600 ? MUNDO.verDesde({ x: q.x, y: 0, z: q.z }) : null;
  return s ? Math.hypot(s.x - x, s.y - casa.P.y - (casa.P.g || 0), s.z - z) : Math.hypot(q.x - x, q.z - z);
}

// ---------- la luna, vista de arriba ----------
// las alturas, cada 16 m, hechas una sola vez y de a poco
const FOTO_L = { w: 768, h: 384, t: null, y: 0, de: null, cu: 'luna', alto: (x, z) => alturaLuna(x, z) },
  FOTO_DM = { ...FOTO_L, cu: 'domus', alto: (x, z) => alturaDomus(x, z) };
function hacerFotoL(FOTO_L) {
  semillaP();
  if (FOTO_L.de !== MUNDO_P) Object.assign(FOTO_L, { de: MUNDO_P, y: 0, t: new Float32Array(FOTO_L.w * FOTO_L.h) });
  if (FOTO_L.y >= FOTO_L.h) return false;
  const { w, h, t } = FOTO_L,
    fin = performance.now() + (MOBILE ? 6 : 12);
  do {
    for (let i = 0, z = ((FOTO_L.y + 0.5) / h) * 2 * LUNA_M.POLO - LUNA_M.POLO; i < w; i++)
      t[FOTO_L.y * w + i] = FOTO_L.alto(X_DE[FOTO_L.cu] + ((i + 0.5) / w) * LUNA_M.VUELTA, z);
    FOTO_L.y++;
  } while (FOTO_L.y < h && performance.now() < fin);
  return true;
}
function altoL(lon, lat, FOTO_L) {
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
function colorLuna(lon, lat, paso, F = FOTO_L) {
  // de lejos, solo las formas grandes: si no, titila
  const e = Math.max(14, paso * 0.8),
    h = altoL(lon, lat, F),
    // la luz viene de arriba a la izquierda, como en cualquier mapa
    s = clamp((altoL(lon + e, lat + e, F) - altoL(lon - e, lat - e, F)) * 0.022 * Math.min(1, 26 / e), -0.3, 0.26),
    m = manta(MANTAS[1], lon * 1.7 + 300, lat * 1.7) * 0.6 + manta(MANTAS[0], lon * 2 + 4000, lat * 2) * 0.7,
    g = clamp(0.62 + Math.min(0.08, h * 0.003) - 0.17 * suaveR(-0.15, 0.2, m) + s, 0.12, 0.96) * 255;
  if (F === FOTO_DM) return (h > 9 ? [g * 1.02, g * 0.6, g * 0.44] : [g * 1.3, g * 0.84, g * 0.58]).map(c => Math.min(255, c));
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
    let d = lon - (afueraM() ? 0 : MUNDO_P.d.lon);
    d -= Math.round(d / V) * V;
    if (afueraM()) return [d + X_DE[MAPA.cu], lat];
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
    luna = afueraM(),
    { V: VU, R, POLO } = cuM(),
    V = !luna && conNiebla() ? vistoDe() : null;
  if (mpT.width !== w || mpT.height !== h) [mpT.width, mpT.height] = [w, h];
  const im = mpTG.createImageData(w, h),
    p = new Uint32Array(im.data.buffer),
    color = luna ? (lon, lat) => colorLuna(lon, lat, paso, MAPA.cu === 'domus' ? FOTO_DM : FOTO_L) : (lon, lat) => colorPlaneta(lon, lat, paso, V);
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
// Todo va alrededor del Sol, y la luna alrededor de la Tierra; la cámara gira alrededor de uno, esté donde esté (1/1/2027, de Demián: "las órbitas
// deberían ser alrededor del Sol, y la cámara del mapa debería girar alrededor tuyo"). Las distancias son las de verdad; lo único que se estira es lo
// pegado a la Tierra, que si no quedaría adentro de su dibujo
const TAM_M = { planeta: 15, luna: 7, domus: 11, sol: 19 },
  ASTROS_M = ['planeta', 'luna', 'domus', 'sol'];
// los tres ejes de la mirada, en los del planeta: derecha, arriba y hacia uno
function miradaSis() {
  const [A, B, C_] = ejesLuna(),
    [cg, sg, ct, st] = [Math.cos(MAPA.giro), Math.sin(MAPA.giro), Math.cos(MAPA.alto), Math.sin(MAPA.alto)],
    R = A.map((v, i) => C_[i] * sg - v * cg),
    V = A.map((v, i) => -v * sg - C_[i] * cg);
  return { A, B, C: C_, R, U: B.map((v, i) => v * ct - V[i] * st), V: V.map((v, i) => v * ct + B[i] * st) };
}
function lugaresSis() {
  const W = mpC.clientWidth - 52,
    H = mpC.clientHeight,
    z = MAPA.zs,
    // de cerca crecen todos, pero menos que lo que los separa
    t = z ** 0.6 * clamp(Math.min(W, H) / 230, 0.62, 1.25),
    r = Object.fromEntries(ASTROS_M.map(n => [n, TAM_M[n] * t])),
    sol = Math.max(r.planeta * 2.6, Math.min(W * 0.44, H * 0.95)) * z,
    m = miradaSis(),
    e = sol / ASTROS.sol.D,
    // hasta dónde se estira: la luna, apenas separada
    junto = r.planeta + r.luna + 13 * t,
    en = d => Math.max(d * e, Math.min(junto, r.planeta + ((junto - r.planeta) * Math.log(Math.max(1, d / PL.R))) / Math.log(ASTROS.luna.D / PL.R))),
    x0 = W / 2,
    y0 = H / 2 + 6,
    crudo = (p, k) => [dot(p, m.R) * k, -dot(p, m.U) * k, dot(p, m.V) * k],
    // un lugar del espacio (en los ejes del planeta), contado desde la Tierra: [x, y, qué tan adelante]
    deT = p => {
      const d = Math.hypot(...p) || 1;
      return crudo(p, en(d) / d);
    },
    L = { r, m, e, crudo };
  for (const n of ['luna', 'domus', 'sol']) L['p_' + n] = LUGAR_L(n);
  // primero con la Tierra en el medio, para saber dónde queda uno; y después se corre todo para que el medio sea uno
  L.cx = L.cy = L.cz = 0;
  L.de = p => {
    const q = deT(p);
    return [x0 + q[0] - L.cx, y0 + q[1] - L.cy, q[2] - L.cz];
  };
  const pone = () => {
    L.planeta = [x0 - L.cx, y0 - L.cy, -L.cz];
    for (const n of ['luna', 'domus', 'sol']) L[n] = L.de(L['p_' + n]);
  };
  pone();
  const yo = enSistema(L, lugarDeM(casa));
  [L.cx, L.cy, L.cz] = [yo[0] - x0, yo[1] - y0, yo[2]];
  pone();
  return L;
}
// dónde va alguien que está en { x, y: su altura, z }
function enSistema(L, q) {
  const p = enL(q.x) ? deLuna(marcoLuna(q.x, q.z), q.y, q.x) : lugarEnPlaneta(marcoEn(q.x, q.z), q.y),
    P = L.de(p),
    // al lado de una luna, se cuenta desde ella
    [n, r] = ['luna', 'domus'].map(n => [n, p.map((v, i) => v - L['p_' + n][i])]).sort((a, b) => Math.hypot(...a[1]) - Math.hypot(...b[1]))[0],
    l = Math.hypot(...r),
    k = suaveR(16000, 5000, l - LUNA_M.R);
  if (k <= 0) return P;
  const e = (L.r[n] + 3 + 22 * clamp((l - LUNA_M.R) / 16000, 0, 1)) / l,
    c = [L[n][0] + dot(r, L.m.R) * e, L[n][1] - dot(r, L.m.U) * e, L[n][2] + dot(r, L.m.V) * e];
  return P.map((v, i) => v + (c[i] - v) * k);
}
// por dónde da la vuelta cada uno: la Tierra y Domus alrededor del Sol, y la luna alrededor de la Tierra
function orbitaM(L, n) {
  const c = n === 'luna' ? [0, 0, 0] : L.p_sol,
    h = (n === 'planeta' ? [0, 0, 0] : L['p_' + n]).map((v, i) => v - c[i]),
    l = Math.hypot(...h),
    // para el otro lado, acostada sobre el plano en el que gira todo
    t = norm(cruz(L.m.B, h)).map(v => v * l),
    N = n === 'luna' ? 48 : 220;
  return Array.from({ length: N }, (_, i) => {
    const a = (i / N) * 6.2831853,
      p = h.map((v, k) => c[k] + v * Math.cos(a) + t[k] * Math.sin(a));
    if (n === 'luna') return L.de(p);
    const q = L.crudo(p, L.e),
      o = L.planeta;
    return [o[0] + q[0], o[1] + q[1], o[2] + q[2]];
  });
}
function pintarSistema(p, w, h) {
  const corre = Math.round(MAPA.giro * 60),
    e = LADO_PX;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) p[i] = estrellaM(x + corre + 4000, y);
  if (MAPA.gal) return;
  const L = lugaresSis(),
    { R, U, V, A, B, C: C_ } = L.m,
    aba = U.map(v => -v),
    // los mismos ejes, contados como los cuenta el suelo de una luna
    suyos = [R, aba, V].map(q => [dot(q, A), dot(q, B), dot(q, C_)]);
  // las órbitas, de puntitos: lo de atrás más apagado
  for (const n of ['planeta', 'domus', 'luna'])
    for (const [i, [x, y, z]] of orbitaM(L, n).entries()) {
      const X = Math.round(x / e),
        Y = Math.round(y / e);
      if ((n === 'luna' && i % 2) || X < 0 || Y < 0 || X >= w || Y >= h) continue;
      p[Y * w + X] = z > L.sol[2] ? 0xff8a7252 : 0xff4f4030;
    }
  for (const n of [...ASTROS_M].sort((a, b) => L[a][2] - L[b][2])) {
    const [X, Y] = L[n].map(v => v / e),
      r = L.r[n] / e;
    if (n === 'sol') {
      for (let y = Math.max(0, Math.floor(Y - r * 2.6)); y < Math.min(h, Y + r * 2.6); y++)
        for (let x = Math.max(0, Math.floor(X - r * 2.6)); x < Math.min(w, X + r * 2.6); x++) {
          const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y),
            i = y * w + x;
          if (d < r) p[i] = d < r * 0.72 ? 0xffd8f4ff : 0xff8cd6ff;
          else if (d < r * 2.6) {
            // el resplandor, en escalones
            const k = Math.round((1 - (d - r) / (r * 1.6)) ** 2 * 5) / 5;
            if (k) p[i] = 0xff000000 | (Math.max((p[i] >> 16) & 255, 22 + 50 * k) << 16) | (Math.max((p[i] >> 8) & 255, 16 + 100 * k) << 8) | Math.max(p[i] & 255, 11 + 150 * k);
          }
        }
    } else if (n === 'planeta') bolaEn(p, w, h, X, Y, r, [R, aba, V], A, (a, b) => colorPlaneta(modulo(a * PL.R, PL.VUELTA), b * PL.R, 400 / Math.max(1, MAPA.zs), null));
    else bolaEn(p, w, h, X, Y, r, suyos, norm([A, B, C_].map(q => dot(q, L.p_sol.map((v, i) => v - L['p_' + n][i])))), (a, b) => colorLuna(modulo(a * LUNA_M.RP, LUNA_M.VUELTA), b * LUNA_M.RP, 480 / Math.max(1, MAPA.zs), n === 'domus' ? FOTO_DM : FOTO_L));
  }
}
// ---------- la galaxia: los mundos de los demás ----------
const hayGalaxia = () => !!window.UNIVERSO?.abierto;
function lugaresGal() {
  const U = window.UNIVERSO,
    { casa: CA, sis } = U.ver(),
    yo = U.yo(),
    l = U.todos().map(f => ({ id: f.id, f, p: f.lugar })),
    W = mpC.clientWidth - 52,
    H = mpC.clientHeight,
    d = q => q.map((v, i) => v - yo[i]),
    lejos = Math.max(4e6, ...l.map(q => Math.hypot(...d(q.p)))),
    e = ((Math.min(W * 0.5, H * 0.85) - 18) / lejos) * MAPA.zs,
    [cg, sg, ct, st] = [Math.cos(MAPA.giro), Math.sin(MAPA.giro), Math.cos(MAPA.alto), Math.sin(MAPA.alto)],
    de = q => {
      const [x, y, z] = d(q),
        X = x * cg - z * sg,
        Z = x * sg + z * cg;
      return [W / 2 + X * e, H / 2 + 6 + (Z * st - y * ct) * e, Z * ct + y * st, Z * st * e];
    };
  for (const q of l) q.a = de(q.p);
  return { l, yo: de(yo), casa: CA.id, sis };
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
  const N = window.NAVE?.de(j);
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
  const en = (a, b, f) => {
      if (a < -40 || b < -40 || a > w + 40 || b > h + 40) return;
      g.save();
      g.translate(a, b);
      g.scale(e, e);
      f();
      g.restore();
    },
    // cada mapa muestra lo suyo
    pon = (x, z, f) => cuX(x) === MAPA.cu && en(...aPantalla(...enCuerpo(x, z)), f),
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
  const aro = (r, c) => {
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.lineWidth = 2;
    g.strokeStyle = c;
    g.stroke();
  };
  if (MAPA.gal) {
    if (!hayGalaxia()) return;
    const L = lugaresGal(),
      fijo = window.NAVE?.fijo?.();
    en(L.yo[0] * e, L.yo[1] * e, () => rotulo('Vos', -14));
    for (const { id, f, a } of L.l.sort((p, q) => p.a[2] - q.a[2])) {
      const c = window.UNIVERSO.color(f),
        toca = MAPA.toca?.mundo === id;
      // un hilito hasta el plano, para entender si está arriba o abajo
      en(a[0] * e, a[1] * e, () => {
        g.globalAlpha = 0.4;
        g.fillStyle = c;
        const y = L.yo[1] + a[3] - a[1];
        g.fillRect(-0.75, Math.min(0, y), 1.5, Math.abs(y));
        g.globalAlpha = 1;
        if (toca || fijo === '*' + id) aro(13, toca ? '#fff' : '#ffc56b');
        g.globalAlpha = 0.25;
        g.beginPath();
        g.arc(0, 0, 9, 0, 7);
        g.fill();
        g.globalAlpha = f.cod || id === L.casa ? 1 : 0.55;
        borde(c, () => g.arc(0, 0, 5, 0, 7));
        g.globalAlpha = 1;
        rotulo(id === L.casa ? 'Tu mundo' : f.nombre, 22);
      });
    }
    en(L.yo[0] * e, L.yo[1] * e, () => aro(9 + Math.sin(performance.now() / 300) * 1.5, '#ffc56b'));
    return;
  }
  if (MAPA.sis) {
    const L = lugaresSis();
    // los que juegan: un puntito. Uno va primero, así su nombre siempre tiene lugar
    for (const j of JUG) {
      const yo = j === casa,
        [x, y] = enSistema(L, lugarDeM(j));
      en(x * e, y * e, () => {
        borde(yo ? '#ffc56b' : '#7fe0ff', () => g.arc(0, 0, yo ? 4.5 : 3.5, 0, 7));
        rotulo(yo ? 'Vos' : j.nom || '', -10);
      });
    }
    // los nombres de los astros: abajo, y si ahí ya hay otro, al costado o arriba
    for (const n of ASTROS_M) {
      const [x, y] = L[n],
        r = L.r[n],
        l = CUERPOS[n].n.length * 3.6 + 8;
      en(x * e, y * e, () => (MAPA.toca?.astro === n || RUMBO.a === n) && aro(r + 6, RUMBO.a === n ? '#ffc56b' : '#fff'));
      for (const [dx, dy] of [[0, r + 17], [r + l, 4], [-r - l, 4], [0, -r - 9], [r + l * 0.7, r + 15], [-r - l * 0.7, r + 15], [0, r + 31]]) {
        const antes = puestos.length;
        en((x + dx) * e, (y + dy) * e, () => rotulo(CUERPOS[n].n, 0));
        if (puestos.length > antes) break;
      }
    }
    return;
  }
  if (MAPA.mpp < 5) {
    mirarPisos();
    const l = Math.max(1.5, 1 / MAPA.mpp) * e;
    g.fillStyle = '#7a5a40';
    for (const [x, z] of pisosM) {
      if (cuX(x) !== MAPA.cu) continue;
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
  for (const m of window.TELEP?.todos() || [])
    pon(m.x, m.z, () => {
      borde('#57c8f2', () => g.arc(0, 0, 6, 0, 7));
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(0, 0, 2.5, 0, 7);
      g.fill();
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
  const [c, s] = afueraM() ? [1, 0] : RUMBOS[MUNDO_P.d.k],
    x = Math.sin(a),
    z = Math.cos(a);
  return Math.atan2(x * c - z * s, -(x * s + z * c));
}
const distM = d => (d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(d < 10000 ? 1 : 0).replace('.', ',') + ' km');
const lejosU = f => {
    const l = Math.hypot(...f.lugar.map((v, i) => v - window.UNIVERSO.yo()[i]));
    return l < 1e6 ? distM(l) : (l / 1e6).toFixed(1).replace('.', ',') + ' mil km';
  },
  tabsM = (mpC.closest('.pn')?.classList.add('mapaG'), mpC.querySelectorAll('.t button')),
  mpF = $('mpF');
function pestañas() {
  const en = MAPA.gal ? 0 : MAPA.sis ? 1 : 2;
  tabsM[0].hidden = !hayGalaxia();
  tabsM[2].textContent = CUERPOS[MAPA.cu].n;
  tabsM.forEach((b, i) => b.setAttribute('aria-pressed', i === en));
}
tabsM.forEach((b, i) =>
  b.addEventListener('click', () => {
    b.blur();
    if (i === 2) return verCuerpo(MAPA.cu);
    Object.assign(MAPA, { sis: true, gal: i === 0, toca: null, ficha: false, zs: 1, sucio: true });
  }),
);
// ---------- la ficha: cómo es cada lugar ----------
const numM = (v, d = 0) => v.toFixed(d).replace('.', ',');
function datosM(n) {
  const f = MAPA.gal && window.UNIVERSO?.todos().find(f => f.id === n);
  if (f) {
    const mio = window.UNIVERSO.ver().casa.id === f.id;
    return [mio ? 'Tu mundo' : 'Mundo de ' + f.nombre, [
      ['De quién es', mio ? 'tuyo' : f.nombre],
      ['Ahora', mio ? 'abierto: los demás te pueden visitar' : f.cod ? 'está en su mundo' + (f.n > 1 ? ', con ' + (f.n - 1) + ' más' : '') : 'no está en su mundo'],
      ['Queda a', lejosU(f)],
      ['Cómo se llega', 'volando con la camioneta: se toca Ir y la trompa lo sigue sola'],
    ]];
  }
  const c = CUERPOS[n],
    // quiénes andan por ahí
    gente = JUG.filter(j => { const q = lugarDeM(j); return n === 'sol' ? false : enL(q.x) ? cuL(q.x) === n : n === 'planeta' && q.y < 20000; }).map(j => (j === casa ? 'vos' : j.nom || 'alguien')),
    ya = miCuerpo() === n,
    alSol = n === 'planeta' ? ASTROS.sol.D : Math.hypot(...LUGAR_L('sol').map((v, i) => v - (n === 'sol' ? 0 : LUGAR_L(n)[i]))),
    sol = () => { const [x, z] = aca(), a = MUNDO.alturaSolEn(x, z); return a > 0.5 ? 'el sol está alto' : a > 0.05 ? 'el sol está bajo' : a > -0.08 ? 'está por salir o por irse el sol' : 'es de noche'; },
    l = {
      planeta: [
        ['Clima', 'templado, con lluvias y tormentas'],
        ['Suelo', 'playa, bosques y sierras'],
        ['Gravedad', '1 g, la de siempre'],
        ['Aire', 'sí, con nubes'],
        ['Mar', 'sí, con peces'],
        ['Tiene', 'árboles para talar, rocas para picar y cosas que deja la mañana'],
      ],
      luna: [
        ['Clima', 'no tiene'],
        ['Suelo', 'llanos grises y cráteres'],
        ['Gravedad', '0,4 g: se salta alto y se cae despacio'],
        ['Aire', 'no tiene: el cielo es negro'],
        ['Mar', 'no tiene'],
        ['Día y noche', 'un lado siempre de día y el otro siempre de noche'],
        ['Tiene', 'piedras que brillan en los cráteres, y valen mucho'],
      ],
      domus: [
        ['Su nombre', 'quiere decir «la casa de los gusanos»'],
        ['Clima', 'seco, con viento'],
        ['Suelo', 'arenales con dunas, mesetas y cañones'],
        ['Gravedad', '1 g, como en la Tierra'],
        ['Aire', 'sí: el cielo es anaranjado'],
        ['Mar', 'no tiene'],
        ['Día y noche', 'un lado siempre de día y el otro siempre de noche'],
        ['Peligro', 'gusanos gigantes abajo de la arena, del lado de día. En la roca y al lado de la camioneta no llegan'],
        ['Tiene', 'las escamas y los colmillos que dejan, que se venden'],
      ],
      sol: [['Qué es', 'una estrella: da la luz de todo esto'], ['Suelo', 'no se puede pisar']],
    }[n];
  l.push(['Tamaño', distM(c.r * 2) + ' de ancho']);
  if (n !== 'sol') l.push(['Distancia al sol', distM(alSol)]);
  l.push(['Queda a', ya ? 'estás acá, y ' + sol() : distM(haciaAstro(n).l)]);
  if (n === 'planeta' && conNiebla()) l.push(['Recorriste', numM((vistoDe().reduce((a, v) => a + v, 0) / vistoDe().length) * 100, 1) + ' %']);
  if (gente.length) l.push(['Ahora hay', gente.join(', ')]);
  return [c.n, l];
}
let fichaDe = null;
function verFicha(n) {
  mpF.hidden = !n;
  if (!n) return void (fichaDe = null);
  const [t, l] = datosM(n),
    d = nodo('dl');
  for (const [a, b] of l) d.append(nodo('dt', '', a), nodo('dd', '', b));
  mpF.replaceChildren(nodo('b', '', t), d);
  if (fichaDe !== n) mpF.scrollTop = 0;
  fichaDe = n;
}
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
  pestañas();
  const queF = MAPA.gal ? q?.mundo : MAPA.sis ? q?.astro : q ? null : MAPA.cu,
    ficha = () => boton(MAPA.ficha ? 'Cerrar ficha' : 'Ver ficha', () => ((MAPA.ficha = !MAPA.ficha), pintarBarraM()));
  if (!queF) MAPA.ficha = false;
  verFicha(MAPA.ficha ? queF : null);
  if (q?.mundo) {
    const f = window.UNIVERSO?.todos().find(f => f.id === q.mundo);
    if (!f) return ((MAPA.toca = null), pintarBarraM());
    const aca_ = window.UNIVERSO.ver().sis === f.id,
      va = window.NAVE?.fijo?.() === '*' + f.id,
      vuela = window.NAVE?.pilotando?.();
    mpB.append(nodo('p', '', (window.UNIVERSO.ver().casa.id === f.id ? 'Tu mundo' : 'Mundo de ' + f.nombre) + ' · ' + (aca_ ? 'estás acá' : lejosU(f))), ficha());
    if (!aca_) {
      const b = boton(vuela ? (va ? 'Dejar de ir' : 'Ir') : 'Subite a la camioneta', () => (NAVE.fijar(va ? null : '*' + f.id), pintarBarraM()), va || !vuela ? 'b' : 'b g');
      b.disabled = !vuela;
      mpB.append(b);
    }
    return;
  }
  if (!q) {
    if (MAPA.gal) return void mpB.append(nodo('p', '', (window.UNIVERSO?.todos().length > 1 ? 'Cada estrella es el mundo de alguien. Tocá una.' : 'Por ahora, el único mundo abierto es el tuyo.') + ' Arrastrando se gira.'));
    if (MAPA.sis) return void mpB.append(nodo('p', '', 'Arrastrá para girar. Tocá un astro para conocerlo o marcar el rumbo.'));
    let t = 'Arrastrá para mirar y tocá un lugar para marcarlo.';
    if (conNiebla() && MAPA.cu === 'planeta') {
      const V = vistoDe();
      let n = 0;
      for (let i = 0; i < V.length; i++) n += V[i];
      const pc = (n / V.length) * 100;
      t += ' Recorriste el ' + (pc < 10 ? pc.toFixed(1).replace('.', ',') : Math.round(pc)) + ' % del planeta.';
    }
    return void mpB.append(nodo('p', '', t), ficha());
  }
  if (q.astro) {
    const n = q.astro,
      aqui = miCuerpo() === n;
    mpB.append(nodo('p', '', CUERPOS[n].n + ' · ' + (aqui ? 'estás acá' : distM(haciaAstro(n).l))));
    mpB.append(ficha());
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
  for (const F of [FOTO_L, FOTO_DM]) if ((MAPA.sis || MAPA.cu === F.cu) && hacerFotoL(F) && (F.y >= F.h || !(F.y & 31))) terrenoDe = '';
  const fijo = v => Math.round(v / (MAPA.mpp * 0.5)),
    como = [MAPA.sis ? 'sis' + (MAPA.gal ? 'g' : Math.round(HOUR * 20)) + [Math.round(MAPA.giro * 120), Math.round(MAPA.alto * 120), MAPA.zs.toFixed(2)] : MAPA.cu + fijo(MAPA.lon) + ',' + fijo(MAPA.lat) + ',' + MAPA.mpp.toFixed(3) + (esBola() ? Math.round(HOUR * 10) : ''), mpC.clientWidth, mpC.clientHeight].join();
  if (MAPA.sucio) pintarBarraM();
  if (como !== terrenoDe || MAPA.sucio) {
    terrenoDe = como;
    MAPA.sucio = false;
    pintarTerreno();
    mapaT = 0;
  }
  if ((mapaT -= dt) > 0) return;
  mapaT = MAPA.sis ? 0.05 : 0.12;
  if (MAPA.gal && !hayGalaxia()) MAPA.gal = false;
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
  // si el dedo cae en dos a la vez, el que está adelante
  let z = -1e9;
  for (const q of ASTROS_M) {
    if (sinSol && q === 'sol') continue;
    const l = Math.hypot(L[q][0] - p[0], L[q][1] - p[1]) - L.r[q];
    if (l <= 3 ? m > 3 || L[q][2] > z : l < m) [n, m, z] = [q, l, L[q][2]];
  }
  return n;
}
// acercar dejando quieto el lugar que se señala. Pasándose, cambia de capa
let acumM = 0;
function acercarM(k, px, py) {
  if (MAPA.sis) {
    // primero se acerca el dibujo; pasándose, se entra al mapa del que se señala. Y alejándose del todo, la galaxia
    const z = MAPA.zs / k;
    MAPA.zs = clamp(z, MAPA.gal ? 0.7 : 0.35, MAPA.gal ? 8 : 4);
    acumM = z === MAPA.zs ? 0 : acumM + Math.log(k);
    if (MAPA.gal ? acumM > -0.4 : Math.abs(acumM) < 0.3) return;
    if (MAPA.gal || acumM > 0) {
      const gal = acumM > 0;
      acumM = 0;
      if (gal && !hayGalaxia()) return;
      return void Object.assign(MAPA, { gal, zs: 1, toca: null, ficha: false, sucio: true });
    }
    acumM = 0;
    const t = MAPA.toca?.astro;
    return verCuerpo((px !== undefined && astroEn([px, py], 1e9, true)) || (t && t !== 'sol' ? t : miCuerpo() || 'planeta'));
  }
  const antes = MAPA.mpp,
    { V, POLO } = cuM(),
    [dx, dy] = px === undefined ? [0, 0] : [px - mpC.clientWidth / 2, py - mpC.clientHeight / 2];
  if (antes * k > bolaM() && k > 1) {
    Object.assign(MAPA, { sis: true, gal: false, zs: 1.6, ficha: false, sucio: true, toca: null });
    acumM = 0;
    return;
  }
  MAPA.mpp = clamp(antes * k, 0.6, bolaM());
  if (MAPA.sigue || esBola()) return;
  MAPA.lon = modulo(MAPA.lon + dx * (antes - MAPA.mpp), V);
  MAPA.lat = clamp(MAPA.lat + dy * (antes - MAPA.mpp), -POLO, POLO);
}
mpC.addEventListener('pointerdown', e => {
  if (e.target.closest('button,#mpF') || !MUNDO_P) return;
  e.preventDefault();
  try {
    mpC.setPointerCapture(e.pointerId);
  } catch (_) {}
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
  if (MAPA.sis) {
    MAPA.giro = modulo(MAPA.giro + (p[0] - antes[0]) * 0.008, 6.2831853);
    MAPA.alto = clamp(MAPA.alto + (p[1] - antes[1]) * 0.006, -0.25, 1.5);
    mapaT = 0;
    return;
  }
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
  if (MAPA.gal) {
    const q = hayGalaxia() ? lugaresGal().l.map(q => [Math.hypot(q.a[0] - p[0], q.a[1] - p[1]), q.id]).sort((a, b) => a[0] - b[0])[0] : null;
    MAPA.toca = q && q[0] < 26 ? { mundo: q[1] } : null;
    return pintarBarraM();
  }
  if (MAPA.sis) {
    const n = astroEn(p, 16);
    MAPA.toca = n ? { astro: n } : null;
    return pintarBarraM();
  }
  // un toque: el waypoint más cerca del dedo, o un lugar nuevo
  let cual = null,
    mejor = 18;
  for (const w of window.WAYPOINTS?.lista() || []) {
    if (cuX(w.x) !== MAPA.cu) continue;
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
    if (e.target.closest('#mpF')) return void e.stopPropagation();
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
MOTOR.ayuda(133, 'M abre el mapa. Alejando se ve el planeta entero, después el sistema, que se gira, y después la galaxia');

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
