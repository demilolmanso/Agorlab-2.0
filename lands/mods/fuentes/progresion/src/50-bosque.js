
// ==================== los biomas: el bosque ====================
// El primero de los cinco. Todo sale del lugar del planeta y de un azar fijo: dos que juegan juntos ven los mismos árboles sin mandarse nada,
// y no se guarda nada. Donde hay algo construido no crece. Solo en los planetas: el mundo con ruta queda como estaba.
// Una mata, un árbol o una piedra por casillero de 6,4 m (6400 casilleros dan justo la vuelta al planeta)
const BOS = { C: 6.4, VER: 200, T: 8, faltan: 0 };
const semillaP = () => {
  if (BOS.de !== MUNDO_P) {
    BOS.de = MUNDO_P;
    let h = 7;
    for (const c of MUNDO_P.d.t) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
    BOS.sem = h >>> 0;
    PARCELAS_B.clear();
    BOS.v = (BOS.v || 0) + 1;
  }
  return BOS.sem;
};
const PARCELAS_B = new Map(), // "i,k" -> lo que hay en 8 x 8 casilleros
  azB = (i, k, n) => {
    let h = Math.imul(i + 1013, 374761393) ^ Math.imul(k + 7919, 668265263) ^ Math.imul(n + 3, 2147483629) ^ BOS.sem;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = Math.imul(h ^ (h >>> 16), 2246822519);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  },
  // ruido suave de 0 a 1 que da la vuelta entera sin costura. lado: divide justo a 40960
  ruB = (lon, lat, lado, n) => {
    const w = PL.VUELTA / lado,
      u = lon / lado,
      v = lat / lado + 400,
      i = Math.floor(u),
      k = Math.floor(v),
      s = t => t * t * (3 - 2 * t),
      a = s(u - i),
      b = s(v - k),
      q = x => ((x % w) + w) % w,
      A = azB(q(i), k, n),
      B = azB(q(i + 1), k, n),
      C = azB(q(i), k + 1, n),
      D = azB(q(i + 1), k + 1, n);
    return (A * (1 - a) + B * a) * (1 - b) + (C * (1 - a) + D * a) * b;
  };
// cuánto bosque hay en un lugar del mundo, de 0 a 1. Con borde: [bosque, cuánto borde], la franja de afuera donde hay arbustos y árboles jóvenes
function bosqueEn(x, z, borde) {
  if (!MUNDO_P || enL(x)) return borde ? [0, 0] : 0;
  semillaP();
  const d = -AGUA.costa(x, z) - AGUA.anchoEn(x, z); // metros tierra adentro desde donde termina la arena
  if (d < 5) return borde ? [0, 0] : 0;
  const [lon, lat] = aPlaneta(x, z);
  let m = ruB(lon, lat, 640, 1) * 0.7 + ruB(lon, lat, 160, 2) * 0.3;
  // cerca del campamento siempre hay uno, para tener leña a mano y algo lindo a la vista
  const r = Math.hypot(x - ANCLA[0] + 270, z - ANCLA[1] - 20) / 260;
  if (r < 1) m = Math.max(m, 0.78 - 0.4 * r * r);
  // los claros
  m -= Math.max(0, ruB(lon, lat, 80, 3) * 0.75 + ruB(lon, lat, 20, 7) * 0.25 - 0.56) * 2;
  // en el campo, bosquecitos: nunca un árbol suelto en el medio de la nada
  const isla = ruB(lon, lat, 80, 8);
  if (isla > 0.74) m = Math.max(m, 0.36 + (isla - 0.74) * 1.5);
  // al pie de las montañas, el bosque sube por la ladera
  const mo = d > 60 ? montesEn(x, z, d, (l, n) => ruB(lon, lat, l, n)) : 0;
  if (mo > 0.04 && mo < 0.7) m = Math.max(m, 0.4 + 0.2 * suaveR(0.04, 0.3, mo) - 0.6 * suaveR(0.45, 0.7, mo) - 0.3 * ruB(lon, lat, 160, 9) * ruB(lon, lat, 40, 12));
  if (mo > 0.5) m -= suaveR(0.5, 0.75, mo); // arriba ya no crece nada
  const k = clamp((d - 5) / 16, 0, 1),
    b = clamp((m - 0.47) / 0.13, 0, 1) * k;
  return borde ? [b, b > 0 ? 0 : clamp((m - 0.33) / 0.14, 0, 1) * k] : b;
}
// ---- lo construido: ahí no crece nada ----
let OCUPA = new Set(),
  ocupaDe = '';
const marcarB = (x, z) => {
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) OCUPA.add(Math.floor(x / 2) + a + ',' + (Math.floor(z / 2) + b));
};
// ---- los que se talaron ----
// árbol -> el día en que cayó. Queda el tocón, y desde el cuarto día vuelve a crecer; en doce es el de antes
const TALADOS = new Map(),
  SIN_TOC = new Set(), // de los talados, a cuáles también se les sacó el tocón: ahí ya no vuelve a crecer
  creceA = id => {
    const d = DIA.n - TALADOS.get(id);
    return d < 4 || SIN_TOC.has(id) ? 0 : clamp(0.15 + ((d - 4) / 8) * 0.85, 0, 1);
  },
  faltaArbol = id => TALADOS.has(id) && creceA(id) < 0.35;
function leerTala(l, suma) {
  if (!suma) (TALADOS.clear(), LADO_TA.clear(), SIN_TOC.clear());
  for (const q of Array.isArray(l) ? l : []) if (Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1])) (TALADOS.set(q[0], q[1]), LADO_TA.set(q[0], Number.isFinite(q[2]) ? q[2] : 0), q[3] && SIN_TOC.add(q[0]));
  for (const p of PARCELAS_B.values()) sacarObras(p);
}
const guardarTala = () => [...TALADOS].filter(([i, d]) => DIA.n - d < 12 || SIN_TOC.has(i)).map(([i, d]) => [i, d, LADO_TA.get(i) || 0, SIN_TOC.has(i) ? 1 : 0]).slice(-4000);
// de todo lo que crecería en una parcela, lo que queda
const sacarObras = l => {
  l.length = 0;
  l.tocones = [];
  for (const q of l.todo) {
    if (OCUPA.has(Math.floor(q[1] / 2) + ',' + Math.floor(q[2] / 2))) continue;
    q[7] = relieve(q[1], q[2]);
    if (TALADOS.size && q[9] !== undefined && TALADOS.has(q[9])) {
      const k = creceA(q[9]);
      if (k < 0.35 && !SIN_TOC.has(q[9])) l.tocones.push(q);
      if (k > 0) {
        const c = q.slice();
        c[3] *= k;
        l.push(c);
      }
      continue;
    }
    l.push(q);
  }
  return l;
};
// lo suelto que se deja en el piso no es una obra: alrededor sigue creciendo todo
const SUELTO_B = /^progresion:(nave|troncos|leno|atado|hacha|pico|revolver|hallado|motorav)$/;
function mirarObras(ya) {
  const t = CONSTRUIR.exportar(),
    // una casa girada que se corre no cambia el largo
    h = t.length + t.slice(-60) + CONSTRUIR.cuartos() + (t.match(/\["g\|[^\]]*\]/g) || ''),
    l = () => (CONSTRUIR.obras ? CONSTRUIR.obras() : JSON.parse(t));
  if (h === ocupaDe && !ya) return;
  ocupaDe = h;
  const obras = l();
  obrasRelieve(obras);
  const antes = OCUPA;
  OCUPA = new Set();
  for (const [k, v] of obras) {
    const q = k.split('|');
    if (q[0] === 'm') SUELTO_B.test(v[0]) || marcarB(+v[2], +v[4]);
    else if (q[0] === 't') {
      for (let x = +q[2]; x <= +q[4]; x += 2) for (let z = +q[3]; z <= +q[5]; z += 2) marcarB(x, z);
    } else if (q.length >= 4 && isFinite(+q[2]) && isFinite(+q[3])) marcarB(+q[2], +q[3]);
  }
  if (antes.size !== OCUPA.size || [...OCUPA].some(c => !antes.has(c))) {
    for (const l of PARCELAS_B.values()) sacarObras(l);
    BOS.v++;
  }
}
// ¿va un árbol en ese casillero? Apretados en unos lados y sueltos en otros
function vaArbol(u, v, m) {
  const w = PL.VUELTA / BOS.C,
    x = (u + 0.5) * BOS.C,
    z = (v + 0.5) * BOS.C;
  m ??= bosqueEn(x, z);
  return m > 0 && azB(((u % w) + w) % w, ((v % w) + w) % w, 10) < (0.12 + 0.55 * m) * (0.25 + 1.5 * ruB(...aPlaneta(x, z), 20, 6));
}
// los grandes nunca van solos: tiene que haber varios más al lado
function acompanado(u, v) {
  let n = 0;
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((a || b) && vaArbol(u + a, v + b) && ++n > 2) return true;
  return false;
}
// ---- qué hay en cada parcela: [forma, x, z, tamaño, giro, claridad, amarillo] ----
const MATAS_R = { pinito: 0.6, mata: 0.75, mataflor: 0.75 }, // los que se rompen a mano, y su ancho
  FORMAS_B = {}; // forma -> { tronco: radio para chocar, hasta: a cuántos metros se deja de ver, l: [cerca, medio, lejos] }
function parcelaB(i, k) {
  const c = i + ',' + k;
  let l = PARCELAS_B.get(c);
  if (l) return l;
  if (BOS.faltan-- <= 0) return null;
  l = [];
  const w = PL.VUELTA / BOS.C;
  for (let a = 0; a < BOS.T; a++)
    for (let b = 0; b < BOS.T; b++) {
      const u = i * BOS.T + a,
        v = k * BOS.T + b,
        p = ((u % w) + w) % w,
        q = ((v % w) + w) % w,
        poner = (f, n, e) => {
          if (roca > 0.25 || (alto > 130 && azB(p, q, 71) < (alto - 130) / 70)) return;
          const x = (u + 0.03 + azB(p, q, n) * 0.94) * BOS.C,
            z = (v + 0.03 + azB(p, q, n + 1) * 0.94) * BOS.C;
          l.push([f, x, z, n === 20 ? e * clamp(1.35 - alto / 220, 0.55, 1) : e, azB(p, q, n + 2) * 6.283, 0.86 + azB(p, q, n + 3) * 0.26, azB(p, q, n + 4)]);
          // los árboles llevan su número: el casillero donde están, dando la vuelta al planeta
          if (n === 20 && FORMAS_B[f].tronco && !f.startsWith('roca')) l.at(-1)[9] = p * 8000 + q + 1;
          // y los arbustos y pinitos sin tronco también, para poder romperlos: hay hasta cuatro por casillero
          else if (MATAS_R[f]) l.at(-1)[9] = (n === 20 ? 4 : (n - 40) / 6 + 1) * 1e8 + p * 8000 + q + 1;
          // y las piedras, para picarlas (57-mineria): la del árbol, la suelta, y abajo la de la montaña
          else if (f.startsWith('roca')) l.at(-1)[9] = 2e9 + (n === 20 ? 0 : 1e8) + p * 8000 + q + 1;
        },
        [m, borde] = bosqueEn((u + 0.5) * BOS.C, (v + 0.5) * BOS.C, true),
        roca = relieve((u + 0.5) * BOS.C, (v + 0.5) * BOS.C, 2),
        alto = relieve((u + 0.5) * BOS.C, (v + 0.5) * BOS.C),
        r = azB(p, q, 10),
        t = azB(p, q, 11);
      // piedras sueltas por la montaña, casi todas chicas y cada tanto un peñasco, medio enterradas
      if ((roca > 0.12 || alto > 60) && azB(p, q, 72) < (roca > 0.12 ? 0.13 : 0.035)) {
        const x = (u + 0.1 + azB(p, q, 73) * 0.8) * BOS.C,
          z = (v + 0.1 + azB(p, q, 74) * 0.8) * BOS.C,
          e = 0.5 + azB(p, q, 75) ** 4 * 3.2,
          s = Math.hypot(relieve(x + 1, z) - relieve(x - 1, z), relieve(x, z + 1) - relieve(x, z - 1)) / 2;
        l.push(['roca' + Math.floor(azB(p, q, 76) * 3), x, z, e, azB(p, q, 77) * 6.283, 0.8 + azB(p, q, 78) * 0.25, 0.4, 0, e * (0.32 + 0.6 * Math.min(1.3, s)), 2.2e9 + p * 8000 + q + 1]);
      }
      const cual = (l, n) => l[Math.floor(azB(p, q, n) * l.length)],
        dt = -AGUA.costa((u + 0.5) * BOS.C, (v + 0.5) * BOS.C);
      if (m <= 0) {
        if (dt < 60) continue;
        // el borde: lo que crece a la orilla de un bosque, cada vez más ralo y más bajo a medida que uno se aleja
        if (borde > 0) {
          for (let n = 0; n < 3; n++)
            if (azB(p, q, 31 + n) < borde * borde * 0.75) {
              const c = azB(p, q, 34 + n);
              poner(c < 0.4 ? 'pinito' : c < 0.52 && borde > 0.45 ? 'pinito1' : c < 0.76 ? 'mata' : c < 0.86 ? 'mataflor' : 'helecho', 40 + n * 6, (0.45 + 0.6 * borde) * (0.75 + 0.5 * azB(p, q, 37 + n)));
            }
          continue;
        }
        // en el campo abierto, muy cada tanto unas piedras, o un manchón de flores
        if (r < 0.003) poner(cual(['roca0', 'roca2'], 21), 20, 0.6 + t * 0.6);
        const f = ruB(...aPlaneta((u + 0.5) * BOS.C, (v + 0.5) * BOS.C), 20, 5);
        if (azB(p, q, 29) < 0.05) poner('guijarros', 30, 0.7 + t * 0.6);
        if (f > 0.7) for (let n = 0; n < 2; n++) if (azB(p, q, 24 + n) < 0.6) poner(cual(['florA', 'florB', 'florB', 'trebol'], 26 + n), 40 + n * 6, 0.8 + azB(p, q, 60 + n) * 0.5);
        continue;
      }
      // los pinos van juntos, en sus propios manchones. En el borde ralos y más chicos; adentro, altos y juntos
      const pinar = alto > 28 || ruB(...aPlaneta((u + 0.5) * BOS.C, (v + 0.5) * BOS.C), 80, 4) > 0.56,
        ta = (0.68 + 0.5 * azB(p, q, 12)) * (0.55 + 0.45 * Math.sqrt(m)),
        // apretados en unos lados y sueltos en otros
        junto = ruB(...aPlaneta((u + 0.5) * BOS.C, (v + 0.5) * BOS.C), 20, 6);
      if (vaArbol(u, v, m)) {
        if (m < 0.9 && !acompanado(u, v)) poner(t < 0.6 ? 'pinito' : 'mata', 20, 0.8 + 0.4 * t);
        else if (t < 0.005) poner('rojo', 20, 0.85 + 0.3 * ta);
        else if (t < 0.025) poner('seco', 20, ta);
        else if (m < 0.35 && t < 0.62) poner(cual(['pinito1', 'pinito1', 'abedul1', 'pinito1', 'mata'], 21), 20, 0.7 + 0.5 * azB(p, q, 12));
        else poner(cual(pinar !== t > 0.93 ? ['pino0', 'pino1', 'pino2', 'pino0', 'pino1', 'abedul0', 'pino2', 'pinito1'] : ['arbol1', 'abedul0', 'pino1', 'abedul1', 'arbol0', 'pino0', 'abedul0', 'pinito1', 'pino2'], 21), 20, ta);
      }
      if (azB(p, q, 13) < 0.06) poner(cual(['roca0', 'roca1', 'roca2'], 22), 30, 0.45 + azB(p, q, 14) ** 3 * 1.7);
      else if (azB(p, q, 13) < 0.1) poner('guijarros', 30, 0.7 + t * 0.6);
      else if (azB(p, q, 13) < 0.135) poner('caido', 30, 0.75 + t * 0.45);
      if (azB(p, q, 28) < 0.3) poner('ramitas', 34, 0.8 + t * 0.5);
      // abajo crece más donde los árboles dejan pasar la luz
      const o = (0.8 * m + 0.12) * (1.35 - junto * 0.9);
      for (let n = 0; n < 3; n++)
        if (azB(p, q, 15 + n) < o) poner(cual(pinar ? ['helecho', 'helecho', 'helecho', 'pinito', 'hongo', 'helecho'] : ['helecho', 'helecho', 'mata', 'pinito', 'trebol', 'helecho', 'hongo', 'mata'], 18 + n), 40 + n * 6, 0.85 + azB(p, q, 60 + n) * 0.75);
    }
  l.todo = l.slice();
  sacarObras(l);
  PARCELAS_B.set(c, l);
  if (PARCELAS_B.size > 700) PARCELAS_B.delete(PARCELAS_B.keys().next().value);
  return l;
}
// ==================== las formas ====================
// Son de Quaternius (Stylized Nature MegaKit, CC0), pasadas por horno/bosque.py: de cada una hay tres versiones, según la distancia.
// Todas usan la misma imagen, así cada forma se dibuja de una sola vez
/*BOSQUE*/
{
  const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)),
    // forma: [radio para chocar, sombra, hasta dónde se ve]
    D = {
arbol0: [0.3, 2.6, 999], arbol1: [0.26, 2.3, 999],
      pino0: [0.5, 3.4, 999], pino1: [0.42, 3, 999], pino2: [0.58, 3.6, 999], pinito: [0, 0.9, 120], pinito1: [0.15, 1.5, 999],
      rojo: [0.6, 4.4, 999], seco: [0.3, 1.2, 160], caido: [0, 0, 120], ramitas: [0, 0, 28],
      mata: [0, 0.9, 100], mataflor: [0, 0.9, 90], helecho: [0, 0, 48], hoja: [0, 0, 42], trebol: [0, 0, 30], florA: [0, 0, 42], florB: [0, 0, 42], hongo: [0, 0, 26],
      roca0: [0.8, 1.1, 170], roca1: [0.8, 1.1, 170], roca2: [0.8, 1.2, 170],
      abedul0: [0.2, 1.9, 999], abedul1: [0.16, 1.6, 999], guijarros: [0, 0, 45],
    };
  for (const id in D)
    FORMAS_B[id] = {
      tronco: D[id][0],
      sombra: D[id][1],
      hasta: D[id][2],
      l: BOSQUE.f[id].map(({ e, v, i }) => {
        const V = bytes(v),
          I = bytes(i),
          a = gl.createVertexArray();
        gl.bindVertexArray(a);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
        // lugar y viento, imagen, para dónde mira, color
        [[0, 4, gl.SHORT, 0], [1, 2, gl.UNSIGNED_SHORT, 8], [2, 4, gl.BYTE, 12], [5, 4, gl.UNSIGNED_BYTE, 16]].forEach(([k, n, t, o]) => (gl.enableVertexAttribArray(k), gl.vertexAttribPointer(k, n, t, true, 20, o)));
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        [[3, 0], [4, 16]].forEach(([k, o]) => (gl.enableVertexAttribArray(k), gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, o), gl.vertexAttribDivisor(k, 1)));
        gl.bindVertexArray(null);
        return { v: a, b, e, n: I.length / 2, l: [] };
      }),
    };
  BOS.tx = gl.createTexture();
  abrirIm(BOSQUE.im).then(im => {
    gl.activeTexture(gl.TEXTURE14);
    gl.bindTexture(gl.TEXTURE_2D, BOS.tx);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 4);
    BOS.im = true;
  });
}
// ==================== la luz de adentro ====================
// Abajo de las copas está oscuro, con manchas de sol que cambian con la hora y, si hay bruma, rayos. Una foto chica (un punto cada 4 m) dice
// cuánto bosque hay alrededor de quien mira, y la leen el suelo, el pasto, los personajes, los árboles y el aire
const FB = { n: 96, c: 4, U: 27, b: new Float32Array(96 * 96 * 2), fila: 96, x: 1e9, z: 1e9, t: gl.createTexture() };
const GLSL_BOS = `uniform highp sampler2D uBq,uBr;uniform highp vec4 uBc;highp float boH=0.; // a qué altura está el suelo ahí
float boD(highp vec3 w){if(uBc.w<.5)return 0.;highp vec2 q=textureLod(uBq,(w.xz-uBc.xy)*uBc.z+.5,0.).rg;boH=q.g;return q.r;}
// el sol que pasa entre las copas, de 0 a 1. Las manchas salen de donde la luz cruza los 12 m de alto
float boSol(highp vec3 w,float b){if(b<.02)return 1.;highp vec2 q=w.xz+uSunK.xz*(12.-w.y+boH);float n=textureLod(uBr,q*.0052,0.).r*.45+textureLod(uBr,q*.021+.3,0.).r*.38+textureLod(uBr,q*.062+.7,0.).r*.17;
 return mix(1.,mix(.20+1.*smoothstep(.53,.60,n),1.,smoothstep(7.,17.,w.y-boH)),b);}
`;
gl.activeTexture(gl.TEXTURE0 + FB.U);
gl.bindTexture(gl.TEXTURE_2D, FB.t);
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, 96, 96, 0, gl.RG, gl.FLOAT, FB.b);
for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
gl.activeTexture(gl.TEXTURE0);
MOTOR.pase('', 99, v => {
  if (!MUNDO_P || v.vi || v.eye[1] - AGUA.relieve(v.eye[0] + WR.x, v.eye[2] + WR.z) > 300) return;
  semillaP();
  const x = Math.round((v.eye[0] + WR.x) / 32) * 32,
    z = Math.round((v.eye[2] + WR.z) / 32) * 32,
    lejos = Math.max(Math.abs(x - FB.x), Math.abs(z - FB.z));
  if (FB.fila >= FB.n && (lejos >= 32 || FB.v !== BOS.v)) [FB.sx, FB.sz, FB.fila, FB.sv] = [x, z, 0, BOS.v];
  if (FB.fila >= FB.n) return;
  // de a poco, para que no se trabe; de golpe solo al aparecer en otro lado
  const n = FB.n,
    h = lejos > 150 ? n : FB.fila + 5;
  for (; FB.fila < Math.min(n, h); FB.fila++)
    for (let i = 0; i < n; i++) {
      const borde = i === 0 || i === n - 1 || FB.fila === 0 || FB.fila === n - 1,
        X = FB.sx + (i + 0.5 - n / 2) * FB.c,
        Z = FB.sz + (FB.fila + 0.5 - n / 2) * FB.c;
      FB.b[(FB.fila * n + i) * 2] = borde || OCUPA.has(Math.floor(X / 2) + ',' + Math.floor(Z / 2)) ? 0 : bosqueEn(X, Z) * clamp((200 - AGUA.relieve(X, Z)) / 70, 0, 1); // donde no hay árboles tampoco hay sombra de copas
      FB.b[(FB.fila * n + i) * 2 + 1] = AGUA.relieve(X, Z);
    }
  if (FB.fila < n) return;
  [FB.x, FB.z, FB.v] = [FB.sx, FB.sz, FB.sv];
  gl.activeTexture(gl.TEXTURE0 + FB.U);
  gl.bindTexture(gl.TEXTURE_2D, FB.t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RG, gl.FLOAT, FB.b);
  gl.activeTexture(gl.TEXTURE0);
});
MOTOR.luz(u => {
  if (!u.uBc) return;
  gl.uniform1i(u.uBq, FB.U);
  if (u.uBr) gl.uniform1i(u.uBr, 2);
  gl.uniform4f(u.uBc, FB.x - WR.x, FB.z - WR.z, 1 / (FB.n * FB.c), MUNDO_P && FB.x < 1e8 ? 1 : 0);
});
{
  const NUBE = /float cloudSun\(vec3 w\)\{return ([^;]+);\}/,
    CUERPO = /cl=mix\(\.3,1\.,texture\(uCS,\(vW\.xz-uSunK\.xz\*vW\.y-uCM\.xy\)\*uCM\.z\+\.5\)\.r\)/;
  MOTOR.shader('*', ({ vs, fs }) => {
    if (fs.includes('uBq')) return {};
    if (NUBE.test(fs)) return { vs, fs: fs.replace(NUBE, (_, q) => GLSL_BOS + 'float cloudSun(vec3 w){return ' + q + '*boSol(w,boD(w));}') };
    if (CUERPO.test(fs)) return { vs, fs: fs.replace(/void main\(\) ?\{/, m => GLSL_BOS + m).replace(CUERPO, m => m + '*boSol(vW,boD(vW))') };
    return {};
  });
  // los rayos: adentro del bosque el aire tiene más bruma, y se ilumina solo donde pasa el sol
  MOTOR.shader('rayos', ({ fs }) => {
    const a = '(.55+.45*exp(-w.y/277.)',
      b = /float k=exp\(-dt\*/;
    if (!fs.includes(a) || !b.test(fs) || fs.includes('uBq')) return {};
    // adentro del bosque, más pasos cerca y menos lejos: con los de siempre caían cuatro o cinco entre los árboles, y los rayos salían a cuadraditos
    const PASO = 'float t1=L*a*sqrt(a)',
      CUANTOS = 'clamp(ceil(8.+L*.06)';
    if (!fs.includes(PASO) || !fs.includes(CUANTOS)) throw new Error('bosque: cambió el shader de los rayos');
    fs = fs.replace(PASO, 'float t1=L*pow(a,pB)').replace('float NS=' + CUANTOS, 'float bE=max(boD(uEye),boD(uEye+d*min(L,35.))),pB=mix(1.5,3.6,bE*smoothstep(90.,500.,L));float NS=clamp(ceil(8.+L*.06+bE*7.)');
    return { fs: fs.replace(/void main\(\) ?\{/, m => GLSL_BOS + m).replace(b, m => 'float bq=t<90.?boD(w)*(1.-smoothstep(9.,18.,w.y-boH))*(1.-smoothstep(50.,90.,t)):0.;v*=boSol(w,bq);' + m).replace(a, () => a + '+bq*46.*smoothstep(.02,.2,uSun.y)') };
  });
}
// ==================== emparejar los rayos ====================
// Los rayos se calculan en una imagen de la mitad, con pocos pasos y un punteado de 4 x 4 que después se borra. Con los rayos largos (en la cima
// son 2600 m) no alcanzaba: quedaban cuadraditos en el cielo. Acá se empareja esa imagen chica, primero a lo ancho y después a lo alto, sin
// mezclar lo de cerca con lo de lejos. Los pesos (,5 1 1 1 ,5 dos veces) cuentan igual los 16 puntos del punteado
const P_EMP = prog(
    VQ,
    `#version 300 es
precision highp float;uniform sampler2D uV,uD;uniform ivec2 uPa;uniform vec2 uNF;uniform float uGr;out vec4 o;
float lz(ivec2 c){float z=texelFetch(uD,min(c*2,textureSize(uD,0)-1),0).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(uV,0)-1;float z0=lz(c),W=0.;vec4 A=vec4(0.);const float w[5]=float[5](4.,3.5,2.5,1.5,.5);
 for(int i=-4;i<5;i++){ivec2 u=c+uPa*i;if(any(lessThan(u,ivec2(0)))||any(greaterThan(u,m)))continue;float k=w[abs(i)]*(abs(lz(u)-z0)<z0*.12?1.:.004);A+=texelFetch(uV,u,0)*k;W+=k;}
 o=A/W+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*uGr;}`,
    'emparejar rayos',
  ),
  EMP = { w: 0, h: 0, t: null, f: null };
MOTOR.reemplazar('rayos', antes => v => {
  antes(v);
  if (!MUNDO_P || liviano() || !VO) return;
  gl.activeTexture(gl.TEXTURE14);
  if (EMP.w !== VO.w || EMP.h !== VO.h) {
    if (EMP.t) (gl.deleteTexture(EMP.t), gl.deleteFramebuffer(EMP.f));
    const fino = !!gl.getExtension('EXT_color_buffer_float');
    Object.assign(EMP, { w: VO.w, h: VO.h, t: gl.createTexture(), f: gl.createFramebuffer() });
    gl.bindTexture(gl.TEXTURE_2D, EMP.t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, fino ? gl.RGBA16F : gl.RGBA8, VO.w, VO.h);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, EMP.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, EMP.t, 0);
  }
  const { p, u } = P_EMP;
  gl.useProgram(p);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(VAO_PANTALLA);
  gl.viewport(0, 0, VO.w, VO.h);
  gl.uniform1i(u.uD, 6);
  gl.uniform2f(u.uNF, v.n, v.f);
  // a lo ancho, de la imagen de siempre a la otra; a lo alto, de vuelta
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, EMP.f);
  gl.uniform1i(u.uV, 7);
  gl.uniform2i(u.uPa, 1, 0);
  gl.uniform1f(u.uGr, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, VO.f);
  gl.bindTexture(gl.TEXTURE_2D, EMP.t);
  gl.uniform1i(u.uV, 14);
  gl.uniform2i(u.uPa, 0, 1);
  gl.uniform1f(u.uGr, 1 / 255);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.activeTexture(gl.TEXTURE0);
});
// ==================== el dibujo ====================
// La luz se calcula por punta y no por punto de la pantalla: con miles de hojas chicas no se nota, y pesa mucho menos
const BOS_V = `#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0) in vec4 aP;layout(location=1) in vec2 aU;layout(location=2) in vec4 aN;layout(location=5) in vec4 aC;layout(location=3) in vec4 aL;layout(location=4) in vec4 aG;
uniform mat4 uVP;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform float uT,uE,uVer,uFp,uAi;uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;uniform vec2 uWr;out mediump vec3 vC;out mediump vec4 vF;out vec2 vU;out mediump float vD;flat out mediump float vK;
${GLSL.aire}${GLSL_BOS}${GLSL_RE}void main(){
 float s=aG.x,c=aG.y,kq=floor(aG.z*.25),cl0=aG.z-kq*4.;vK=mix(.36,1.02,kq*.05);if(aL.y<0.)vK=-vK;vec3 q=aP.xyz*uE*aL.w,n=normalize(vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s)),p=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s);
 // cada uno crece torcido a su manera (aL.y), y unos más estirados que otros
 p.y*=.88+.3*fract(aG.w*7.);if(aL.y<0.)p.y+=aL.y;else p.xz+=vec2(s,-c)*aL.y*p.y;
 /*TAJO*/
 p.xz+=aL.xz;p.y+=reH(aL.xz);
 vec2 w=aL.xz+uWr;float f=sin(uT*1.3+dot(w,vec2(.8,.45))*.22)*.5+.5;
 p.xz+=vec2(.8,.45)*aP.w*.5*(f*f*1.8+.45*sin(uT*2.7+q.x*2.1+q.y*1.3+aL.x));
 // la corteza con musgo también es verdosa, pero no es hoja: se la reconoce por su lugar en la imagen
 bool ho=aC.g>aC.r*1.05&&!(aU.x>.495&&aU.y>.495);vec3 al=aC.rgb*2.*cl0;if(ho)al*=mix(vec3(.94,1.,1.),vec3(1.14,1.02,.88),aG.w);
 if(aL.y<0.)al=mix(al,vec3(1.75,1.8,1.9),smoothstep(195.,225.,p.y)*smoothstep(.3,.75,n.y));
 float cl=mix(.3,1.,textureLod(uCS,(p.xz-uSunK.xz*p.y-uCM.xy)*uCM.z+.5,0.).r),l=dot(n,uSun),d=length(p-uEye);
 float bq=boD(p),bs=boSol(p,bq*.9);al*=1.-.16*bq*(1.-smoothstep(5.,15.,p.y-boH));cl*=bs;
 vec3 lu=vec3(0.);/*FOCO lu;vec3(1.);p*/
 vC=al*(lu+uAmb*(.78+.22*n.y)+uSunC*mix(.55,1.,smoothstep(0.,.5,uSun.y))*cl*(.2+.8*smoothstep(-.4,1.,l)));
 vF=vec4(hz(p-uEye)*mix(1.,.88,smoothstep(40.,160.,d)),max(clamp((d-24.)/265.,0.,1.),smoothstep(uVer*.22,uVer*.95,d))*.80*uAi);vU=aU;vD=ho?d:9.;
 gl_Position=uVP*vec4(p,1.);
}`,
  BOS_F = `#version 300 es
precision mediump float;in vec3 vC;in vec4 vF;in highp vec2 vU;in float vD;flat in float vK;uniform sampler2D uIm;out vec4 o;
void main(){vec4 t=texture(uIm,vU,-.6);if(t.a<vK)discard;
 // al pasar de una versión a la otra, el tronco y las ramas también se deshacen de a puntos: si no, se iban de golpe al final
 if(vK>.4){ivec2 b=ivec2(gl_FragCoord.xy),e=b&1,g=(b>>1)&1;if(float(((e.x^e.y)*2+e.y)*4+(g.x^g.y)*2+g.y)*.0625+.03>(1.06-vK)*1.5)discard;}
 if(vK<0.)t.rgb=dot(t.rgb,vec3(.4,.35,.25))*vec3(1.12,1.06,.98);
 // las hojas que quedan pegadas a la cámara no van, para no taparlo a uno
 if(vD<2.)discard;o=vec4(mix(min(vC*t.rgb,1.),vF.rgb,vF.a),1.);}`,
  P_BOS = prog(BOS_V, BOS_F, 'bosque');
// Dos cosas en el suelo: la tierra oscura alrededor del tronco (y = 0), y la sombra que tira cada árbol: su silueta acostada para el lado
// contrario al sol, tan larga como corresponde a la hora. y: el alto del árbol, más 100 si la copa es redonda
const ALTO_B = { pino0: 25, pino1: 21, pino2: 28, pinito: 3, pinito1: 6.5, abedul0: 117, abedul1: 113.5, arbol0: 109.6, arbol1: 112.3, rojo: 114, seco: 107, mata: 101.4, mataflor: 101.4 },
  P_BOS_S = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec2 aP;layout(location=1) in vec4 aL;uniform mat4 uVP;uniform vec2 uK;uniform highp vec3 uEye;out vec3 vP;out vec2 vQ;
${GLSL_RE}void main(){float H=aL.y>=100.?aL.y-100.:aL.y,l=length(uK);vec2 d=l>.01?uK/l:vec2(1.,0.),q=H>0.?uK*H*(aP.x*.5+.5)*1.02+vec2(-d.y,d.x)*aP.y*aL.w:aP*aL.w;vec3 p=vec3(aL.x+q.x,0.,aL.z+q.y);p.y=reH(p.xz)+.05+.0035*length(p-uEye);
 vP=vec3(aP,1.-smoothstep(60.,130.,length(p-uEye)));vQ=vec2(H>0.?aL.y>=100.?2.:1.:0.,.35/aL.w);gl_Position=uVP*vec4(p,1.);}`,
    `#version 300 es
precision mediump float;in vec3 vP;in vec2 vQ;uniform float uA;out vec4 o;
void main(){if(vQ.x<.5){float r=length(vP.xy);o=vec4(mix(vec3(1.),vec3(.50,.43,.34),(1.-smoothstep(.3,1.,r))*.8*vP.z),1.);return;}
 float t=vP.x*.5+.5,y=abs(vP.y),j=abs(fract(t*11.)*2.-1.),c=vQ.x<1.5?(t<.27?0.:(1.-(t-.27)/.73)*(.72+.28*j)):t<.36?0.:sqrt(max(0.,1.-pow((t-.68)/.32,2.)))*(.86+.14*j);
 float a=max(1.-smoothstep(vQ.y*.6,vQ.y*1.1,y)*1.,(1.-smoothstep(c*.78,c+.02,y))*step(.001,c)*.92);o=vec4(mix(vec3(1.),vec3(.46,.50,.60),a*uA*vP.z*(1.-.35*t)),1.);}`,
    'sombra del bosque',
  ),
  SOM_B = (() => {
    const v = vao(Array.from({ length: 9 }, (_, i) => [i / 4 - 1, -1, i / 4 - 1, 1]).flat(), 2),
      b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);
    return { v, b, l: [] };
  })();
const inclinar = (f, g, hu) => {
  const a = (g * 5.7) % 1;
  return f[0] === 'r' && f !== 'rojo' && f !== 'ramitas' ? -(hu || 0) : a > 0.93 ? 0.15 : a * 0.09;
};
MOTOR.pase('bosque', 218, v => {
  SOM_B.l.length = 0;
  if (!MUNDO_P || !BOS.im || v.eye[1] - AGUA.relieve(v.eye[0] + WR.x, v.eye[2] + WR.z) > 300) return;
  semillaP();
  BOS.faltan = 5;
  const ex = v.eye[0] + WR.x,
    ez = v.eye[2] + WR.z,
    L = BOS.C * BOS.T,
    liv = enLiviano(),
    ver = liv ? 130 : BOS.VER,
    adentro = MUNDO.desdeAdentro?.(ex, v.eye[1], ez), // metido en una casa, solo lo que se ve por las aberturas; la sombra sí, que cae para cualquier lado
    lx = Math.hypot(1 / v.a, 1),
    Q = [],
    ATRAS = [];
  for (let i = Math.floor((ex - ver) / L); i <= Math.floor((ex + ver) / L); i++)
    for (let k = Math.floor((ez - ver) / L); k <= Math.floor((ez + ver) / L); k++) {
      const x = (i + 0.5) * L - ex,
        z = (k + 0.5) * L - ez,
        d = Math.hypot(x, z);
      if (d < ver + L * 0.71) (d > L && x * v.F[0] + z * v.F[2] < -L ? ATRAS : Q).push([d, i, k]);
    }
  Q.sort((a, b) => a[0] - b[0]);
  for (const [, i, k] of Q)
    for (let [f, x, z, e, g, cl, am, al, hu, id] of parcelaB(i, k) || []) {
      const F = FORMAS_B[f],
        hasta = Math.min(F.hasta, ver),
        X = x - ex,
        Z = z - ez,
        d = Math.hypot(X, Z);
      if (d > hasta || (RE.corte && al > RE.corte[2] + 0.4 && Math.max(Math.abs(x - RE.corte[0]), Math.abs(z - RE.corte[1])) < 46)) continue;
      // un tronco justo donde está la cámara de atrás no se dibuja: si no, se lo ve cortado al medio
      if (F.tronco && f[0] !== 'r' && CAM.c > 0.75 && d < 0.9 + F.tronco * e) continue;
      const r = F.tronco ? (f === 'rojo' ? 8 : 4.5) * e : f === 'caido' ? 5 : 1.3,
        alto = F.hasta > 900 ? 12 * e : 1, // el medio del árbol: mirando para abajo, la copa de los de cerca igual cuenta
        fz = X * v.F[0] + (al - v.eye[1]) * v.F[1] + Z * v.F[2];
      if (fz < -r - alto * Math.abs(v.F[1]) || (Math.abs(X * v.R[0] + (al - v.eye[1]) * v.R[1] + Z * v.R[2]) - (Math.max(0, fz) + alto * Math.abs(v.F[1])) / v.a) / lx > r) continue;
      // los árboles se pierden en la bruma antes de donde se cortan; lo chico aparece creciendo
      const s = e * clamp((hasta - d) / (hasta * (F.hasta < ver ? 0.14 : 0.12)), 0, 1),
        // de una versión a la otra se pasa de a poco: en esa franja van las dos, y las hojas de una se achican mientras crecen las de la otra
        // En liviano no va la de cerca, y el cambio cae más lejos: a 26 m y de golpe se notaba muchísimo (28/12/2026)
        D = liv ? [0, F.tronco ? (MOBILE ? 32 : 50) : MOBILE ? 15 : 24] : F.tronco ? [26, 74] : [11, 34],
        n = d < D[0] ? 0 : d < D[1] ? 1 : 2,
        paso = n ? (d / D[n - 1] - 1) * 3 : 1; // de 0 a 1 en la franja
      // el que se está talando lo dibuja 52-talar, con el tronco comido
      const tapado = adentro && !adentro.ve(x, z, r + 1);
      const herido = HERIDOS.size && d < 60 && HERIDOS.has(id);
      if (paso < 1 && F.hasta > 60 && !herido && !tapado) {
        const quita = k => Math.round(clamp(k, 0, 1) * 20) * 4;
        F.l[n - 1].l.push(x - WR.x, F.tronco ? inclinar(f, g, hu) : 0, z - WR.z, s, Math.sin(g), Math.cos(g), cl + quita(paso * 2 - 1), am);
        cl += quita(1 - paso * 2);
      }
      if (!herido && !tapado) F.l[n].l.push(x - WR.x, 0, z - WR.z, s, Math.sin(g), Math.cos(g), cl, am);
      // casi todos un poco; uno de cada tantos, algo más (0,15 son unos 9 grados: con 20 le pareció demasiado). Lo chico, en cualquier posición
if (!herido && !tapado && (F.tronco || F.hasta < 60)) { const q = F.l[n].l; q[q.length - 7] = inclinar(f, g, hu); }
      if (ALTO_B[f] && d < 130) SOM_B.l.push(x - WR.x, (ALTO_B[f] % 100) * s * (0.88 + 0.3 * ((am * 7) % 1)) + (ALTO_B[f] > 100 ? 100 : 0), z - WR.z, F.sombra * s);
      if (F.sombra && d < 130) SOM_B.l.push(x - WR.x, 0, z - WR.z, F.sombra * s * (F.tronco ? 0.62 : 1));
    }
  // con lo que sobra se van preparando los de atrás, para que al girar ya estén
  if (BOS.faltan > 0) {
    BOS.faltan = Math.min(BOS.faltan, 2);
    for (const [, i, k] of ATRAS.sort((a, b) => a[0] - b[0])) if (BOS.faltan <= 0) break; else parcelaB(i, k);
  }
  const { p, u } = P_BOS;
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1f(u.uT, v.t % 1000);
  gl.uniform1f(u.uVer, ver);
  gl.uniform1f(u.uAi, 1 - 0.62 * suaveR(25, 100, v.eye[1] - AGUA.relieve(ex, ez))); // desde el aire hay menos bruma para abajo: igual que en el suelo
  gl.uniform1f(u.uFp, CAM.c < 0.75 ? 1 : 0); // en primera persona uno se puede acercar a un tronco y tiene que verlo
  gl.uniform2f(u.uWr, WR.x % 4096, WR.z % 4096);
  gl.uniform1i(u.uIm, 14);
  gl.activeTexture(gl.TEXTURE14);
  gl.bindTexture(gl.TEXTURE_2D, BOS.tx);
  // primero lo de cerca: lo que queda tapado atrás ya no se pinta
  for (let n = 0; n < 3; n++)
    for (const f in FORMAS_B) {
      const m = FORMAS_B[f].l[n];
      if (!m.l.length) continue;
      gl.bindVertexArray(m.v);
      gl.uniform1f(u.uE, m.e);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.l), gl.STREAM_DRAW);
      gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, m.l.length / 8);
      BOS.tri = (BOS.tri || 0) + (m.n / 3) * (m.l.length / 8);
      m.l.length = 0;
    }
  dibujarTajos(v, ver);
  gl.bindVertexArray(null);
});
MOTOR.pase('sombra del bosque', 236, v => {
  if (!SOM_B.l.length) return;
  const { p, u } = P_BOS_S,
    l = Math.min(1, 3 / (Math.hypot(SUNK[0], SUNK[2]) || 1));
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  luz(u);
  gl.uniform3fv(u.uEye, v.eye);
  gl.uniform2f(u.uK, SUNK[0] * l, SUNK[2] * l);
  gl.uniform1f(u.uA, 0.9 * clamp(Math.max(...SUNC) * 1.1, 0, 1) * (1 - 0.8 * (window.CLIMA?.tormenta || 0)) * (/cubierto|tormenta|electrica/.test(window.CLIMA?.cielo) ? 0.15 : 1)); // nublado del todo, no hay sombras
  gl.enable(gl.BLEND);
  // tierra oscura y hojas secas, además de la sombra
  gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.bindVertexArray(SOM_B.v);
  gl.bindBuffer(gl.ARRAY_BUFFER, SOM_B.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SOM_B.l), gl.STREAM_DRAW);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 18, SOM_B.l.length / 4);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
});
// ---- en los planetas el pasto es más natural: tonos más apagados, corto en unos lados y alto en otros, y con peladuras de tierra ----
// uSr (25-planeta) vale 99 en un planeta y 0 en el mundo con ruta, que queda como estaba
{
  const PELADO = 'float boPel(vec2 b){return smoothstep(.60,.70,vn(b*.21+20.)*.55+vn(b*.83+3.)*.45);}\nvec3 boTono(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(vec3(l),c,.72)*vec3(1.06,.97,.92),step(50.,uSr));}\n',
    antesDe = (t, que, algo) => t.replace(que, m => algo + m);
  // adentro del bosque, ralo; y de lejos o desde arriba, del color del piso: las matas sueltas quedaban como puntitos amarillos
  const RALEA = q => `float boB=boD(vec3(bp.x,0.,bp.y));float boN=smoothstep(.58,.70,vn(bq*.9+17.));if(fract(sd*7.13)<boB*mix(.99,.42,boN)){gl_Position=vec4(2.,2.,2.,1.);return;}float boL=smoothstep(3.,18.,length(vec3(bp.x,boH,bp.y)-${q}));`,
    PISO = 'gg=mix(gg,mix(vec3(.40,.41,.19),vec3(.33,.275,.165),boL),boB*(.6+.36*boL));';
  MOTOR.shader('pasto liviano', ({ vs }) => {
    const a = 'vec2 bq=mod(bp,4096.);',
      b = 'float ao=mix(';
    if (!vs.includes(a) || !vs.includes(b)) return {};
    return { vs: antesDe(vs, /void main\(\) ?\{/, GLSL_BOS).replace(a, () => a + RALEA('uEyeL')).replace(b, () => PISO + b) };
  });
  MOTOR.shader('pasto', ({ vs }) => {
    const a = 'h *= sqrt(fe);',
      b = 'vC = mix(gg, ';
    if (!vs.includes('uSr') || !vs.includes(a) || !vs.includes(b)) return {};
    return {
      vs: antesDe(vs, /void main\(\) ?\{/, GLSL_BOS + PELADO)
        .replace('vec2 bq = mod(bp, 4096.);', m => m + RALEA('uEyeP'))
        .replace(a, () => a + ' if (uSr > 50.) h *= (.34 + .72 * smoothstep(.38, .68, vn(bq * .55 + 7.))) * (.7 + .6 * sd) * (1. - boPel(bq));')
        .replace('float w = (.035 + sd * .02)', 'float w = (uSr > 50. ? .72 : 1.) * (.035 + sd * .02)')
        .replace(b, () => 'gg = boTono(gg); ' + PISO + b),
    };
  });
  for (const n of ['suelo', 'suelo liviano'])
    MOTOR.shader(n, ({ fs }) => {
      const c = fs.includes('highp vec3 nR=') ? 'highp vec3 nR=' : n === 'suelo' ? 'base*=chAo(vW)' : 'mediump float ch=1.;'; // la roca y la nieve van arriba de la hojarasca
      if (!fs.includes('uSr') || !fs.includes(c)) return {};
      if (!fs.includes('uBq')) fs = antesDe(fs, /void main\(\) ?\{/, GLSL_BOS);
      const v = n === 'suelo' ? 'base' : 'c';
      return { fs: antesDe(fs, /void main\(\) ?\{/, PELADO).replace(c, () => `if(uSr>50.){${v}=boTono(${v});${v}=mix(${v},vec3(.40,.335,.24)*(.78+.42*vn(bp*2.3)),boPel(bp)*.9);{float bq=boD(vW);if(bq>.01){float n6=vn(bp*.9),n7=vn(bp*4.3+5.),mu=smoothstep(.50,.62,vn(bp*.37+11.)*.7+n6*.3);vec3 ho=mix(vec3(.30,.215,.135),vec3(.47,.335,.20),n7*.7+n6*.3);float n8=fract(sin(dot(floor(bp*8.),vec2(12.9898,78.233)))*43758.5453),n9=fract(sin(dot(floor(bp*8.+.5),vec2(39.346,11.135)))*24634.63);ho*=.80+.34*n8;ho=mix(ho,vec3(.62,.44,.22),step(.93,n9)*.7);ho=mix(ho,mix(vec3(.20,.26,.09),vec3(.33,.38,.13),n7),mu);${v}=mix(${v},ho*.92,bq*.94);}}}` + c) };
    });
}
// ---- adentro del bosque el pasto es más ralo: hay menos luz, y de paso compensa lo que pesan los árboles ----
{
  const { matas, mata, matasDe } = MUNDO,
    RALO = new Map();
  let deV = -1;
  // lo mismo que lee la placa en la foto del bosque (FB): el valor en el medio de cada cuadrado de 4 m, y entre uno y otro, derecho
  const punto4 = (i, k) => {
      const c = i * 1e6 + k;
      let v = RALO.get(c);
      if (v === undefined) {
        if (RALO.size > 40000) RALO.clear();
        RALO.set(c, (v = OCUPA.has(Math.floor((i * 4 + 2) / 2) + ',' + Math.floor((k * 4 + 2) / 2)) ? 0 : bosqueEn(i * 4 + 2, k * 4 + 2)));
      }
      return v;
    },
    ralo = (x, z) => {
      if (deV !== BOS.v) (RALO.clear(), (deV = BOS.v));
      const u = x / 4 - 0.5,
        w = z / 4 - 0.5,
        i = Math.floor(u),
        k = Math.floor(w),
        a = u - i,
        b = w - k;
      return (punto4(i, k) * (1 - a) + punto4(i + 1, k) * a) * (1 - b) + (punto4(i, k + 1) * (1 - a) + punto4(i + 1, k + 1) * a) * b;
    };
  // junta en matas: donde este ruido es alto queda pasto, y en el resto casi nada. Con un margen: las dudosas las decide el dibujo
  const deja = (x, z, h, b) => {
    if (h >= b) return true;
    const u = (((x % 4096) + 4096) % 4096) * 0.9 + 16.5,
      w = (((z % 4096) + 4096) % 4096) * 0.9 + 16.5,
      i = Math.floor(u),
      k = Math.floor(w),
      f = u - i,
      g = w - k,
      q = (a, c) => nz[((c & 63) << 6) | (a & 63)] / 255,
      n = clamp(((q(i, k) * (1 - f) + q(i + 1, k) * f) * (1 - g) + (q(i, k + 1) * (1 - f) + q(i + 1, k + 1) * f) * g - 0.58) / 0.12, 0, 1);
    return h >= b * (0.99 - 0.57 * n * n * (3 - 2 * n)) - 0.06;
  };
  if (matas) {
    MUNDO.matasDe = () => matasDe() + ',' + (MUNDO_P ? BOS.v : 0);
    MUNDO.matas = (x, z, C) => matas(x, z, C) || (!!MUNDO_P && C <= 4 && ralo(x + WR.x + C / 2, z + WR.z + C / 2) > 0.1);
    // Cuál crece y cuál no lo decide el dibujo ("pasto", más abajo) desde el primer cuadro. Acá solo se sacan de la lista las que seguro que no.
    // Antes lo decidía solo esta lista, que se arma de a poco: se veía pasto que desaparecía al caminar
    MUNDO.mata = (x, z, sd) => (!MUNDO_P || deja(x, z, (sd * 7.13) % 1, ralo(x + WR.x, z + WR.z))) && mata(x, z, sd);
  }
}
// ---- los troncos y las piedras no se atraviesan ----
MOTOR.cuando(
  'paso',
  () => {
    if (!MUNDO_P || P.y > 3 || AGUA.nada(casa)) return;
    const x = P.x + WR.x,
      z = P.z + WR.z,
      L = BOS.C * BOS.T;
    for (let i = Math.floor((x - 2) / L); i <= Math.floor((x + 2) / L); i++)
      for (let k = Math.floor((z - 2) / L); k <= Math.floor((z + 2) / L); k++)
        for (const [f, a, b, e] of PARCELAS_B.get(i + ',' + k) || []) {
          const t = FORMAS_B[f].tronco;
          if (!t) continue;
          const r = t * e + 0.3,
            X = P.x + WR.x - a,
            Z = P.z + WR.z - b,
            d = Math.hypot(X, Z);
          if (d >= r) continue;
          const s = d > 0.001 ? r / d : 0;
          P.x = a - WR.x + (s ? X * s : r);
          P.z = b - WR.z + Z * s;
        }
  },
  24,
);
// para lo que no es un jugador: cuánto se mete un círculo de radio r en un tronco o una piedra
window.BOSQUE_CHOCA = (x, z, y, r) => {
  if (!MUNDO_P || y - AGUA.piso(x, z) > 6) return 0;
  const L = BOS.C * BOS.T;
  let n = 0;
  for (let i = Math.floor((x - 2) / L); i <= Math.floor((x + 2) / L); i++)
    for (let k = Math.floor((z - 2) / L); k <= Math.floor((z + 2) / L); k++)
      for (const [f, a, b, e] of PARCELAS_B.get(i + ',' + k) || []) if (FORMAS_B[f].tronco) n += Math.max(0, FORMAS_B[f].tronco * e + r - Math.hypot(x - a, z - b));
  return n;
};
setInterval(() => MUNDO_P && mirarObras(), 1500);
window.BIOMAS = { bosque: bosqueEn, zona(x, z, r) { const L = BOS.C * BOS.T; BOS.faltan = 1e6; for (let i = Math.floor((x - r) / L); i <= (x + r) / L; i++) for (let k = Math.floor((z - r) / L); k <= (z + r) / L; k++) parcelaB(i, k); return this.cerca(x, z, r); }, cerca: (x, z, r) => [...PARCELAS_B.values()].flat().filter(q => Math.hypot(q[1] - x, q[2] - z) < r), get tri() { const t = BOS.tri; BOS.tri = 0; return t; } };
