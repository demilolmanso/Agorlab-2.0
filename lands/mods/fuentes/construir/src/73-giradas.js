// ==================== 6c. casas giradas: verlas y ponerlas ====================
const porM = (A, B) => {
    const M = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) M[i * 4 + j] = A[j] * B[i * 4] + A[4 + j] * B[i * 4 + 1] + A[8 + j] * B[i * 4 + 2] + A[12 + j] * B[i * 4 + 3];
    return M;
  },
  // de su grilla (contada desde su base) a un lugar contado desde (ox, oz)
  matrizG = (G, ox, oz) => [G.c, 0, -G.n, 0, 0, 1, 0, 0, G.n, 0, G.c, 0, G.x - GIRO_C * (G.c + G.n) - ox, 0, G.z - GIRO_C * (G.c - G.n) - oz, 1];
// sus propios mapas de luz y de qué es adentro
function ventanasGiradas() {
  if (!GIRADAS.size && !girosViejos) return;
  const [cx, cz] = centro();
  let toco = false;
  for (const G of giradas().values()) {
    if (Math.hypot(G.x - cx, G.z - cz) > G.r + 110) continue;
    if (!G.W) {
      const nueva = (u, l, f, F, T, m) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + u);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, f, l, l);
        for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, m);
        for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.REPEAT);
        return t;
      };
      G.W = { casillas: casillas0(), tapa: nueva(U_TAPA, 256, gl.RGBA32F, 0, 0, gl.NEAREST), af: nueva(U_AFUERA, LA, gl.RGBA8, 0, 0, gl.LINEAR) };
      for (let i = 0; i < 64; i++) (G.W.casillas[i].bx = G.bx / TR + (i & 7)), (G.W.casillas[i].bz = i >> 3);
      toco = true;
    }
    const viejas = G.W.casillas.filter(c => c.tapa || c.luz);
    if (!viejas.length) continue;
    toco = true;
    ponerMapas(G.W.tapa, G.W.af);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    for (const c of viejas) {
      if (c.tapa) hacerTapa(c);
      if (c.luz) hacerAfuera(c);
      c.tapa = c.luz = false;
    }
    G.W.luz = G.W.casillas.some(c => c.conLuz);
  }
  if (toco) ponerMapas(TX_TAPA, TX_AF);
}
function ponerMapas(tapa, af) {
  gl.activeTexture(gl.TEXTURE0 + U_TAPA);
  gl.bindTexture(gl.TEXTURE_2D, tapa);
  gl.activeTexture(gl.TEXTURE0 + U_AFUERA);
  gl.bindTexture(gl.TEXTURE_2D, af);
}
// deja listo qué se dibuja de una: sus trozos que entran en la pantalla, y los muebles
function listarG(G, VP, ojo, lejos, chico) {
  planosDe(VP);
  VISTOS.length = 0;
  for (const T of G.trozos) {
    if (T.sucioM && T.muebles.size + T.datos.length) T.b = null;
    if (ED.on && lejos < 1e8 && T.n > ED.nivel + 1) continue;
    const x0 = T.cx * TR - G.bx,
      z0 = T.cz * TR,
      c = T.malla ? T.malla.caja : [x0, 0, z0, x0, 0, z0],
      b = [Math.min(x0 - 1, c[0]), Math.min(T.n * H - 0.3, c[1]), Math.min(z0 - 1, c[2]), Math.max(x0 + TR + 1, c[3]), Math.max(T.n * H + 5, c[4]), Math.max(z0 + TR + 1, c[5])];
    if (entra_(...b)) VISTOS.push([T, ojo ? Math.hypot(...[0, 1, 2].map(i => Math.max(b[i] - ojo[i], 0, ojo[i] - b[i + 3]))) : 0]);
  }
  VISTOS.sort((a, b) => a[1] - b[1]);
  juntarCopias(G.bx + (ojo ? ojo[0] : GIRO_C), ojo ? ojo[1] : 0, ojo ? ojo[2] : GIRO_C, lejos, chico);
}
function sombraGiradas(M) {
  if (!GIRADAS.size) return;
  for (const G of giradas().values()) {
    if (Math.hypot(G.x - CS[0], G.z - CS[1]) > G.r + RADIO_S * 1.6) continue;
    const V = porM(M, matrizG(G, ORIGEN[0], ORIGEN[1]));
    listarG(G, V, null, 1e9, 0);
    gl.useProgram(P_SOMBRA.p);
    gl.uniformMatrix4fv(P_SOMBRA.u.uVP, false, V);
    dibujarTrozos(null, false);
    dibujarCopias(null, false);
  }
}
// el shader de la casa no sabe que está girada: se le gira el resto del mundo al revés (el ojo, el sol, las sombras y las luces sueltas)
const FO_G = new Float32Array(16);
function cargarG(G, p, u, v) {
  const m = matrizG(G, WR.x, WR.z),
    aca = q => { const [x, z] = aLaCasaG(G, q[0] + WR.x, q[2] + WR.z); return [x - G.bx, q[1], z]; },
    w = { ...v, VP: porM(v.VP, m), eye: aca(v.eye), F: dirG(G, v.F), R: dirG(G, v.R), U: dirG(G, v.U) };
  cargarCasa(u, w);
  gl.uniform3f(u.uOf, 0, 0, 0);
  gl.uniform3fv(u.uSun, dirG(G, LD));
  gl.uniform4f(u.uGi, G.c - 1, G.n, m[12], m[14]);
  if (u.uImN) gl.uniform1i(u.uImN, 0);
  gl.uniformMatrix4fv(u.uCoL, false, porM(CO.L, m));
  gl.uniform4f(u.uCoC, GIRO_C, GIRO_C, G.W?.luz ? 1 : 0, G.W ? 1 : 0);
  if (u.uFoN && FO_N) {
    FO_G.set(FO_P);
    for (let i = 0; i < FO_N; i++) FO_G.set(aca(FO_P.subarray(i * 4, i * 4 + 3)), i * 4);
    gl.uniform4fv(u.uFoP, FO_G);
  }
  return w;
}
function pasarGiradas(v, vidrio) {
  if (!CO.listo || !GIRADAS.size) return;
  let puso = false;
  for (const G of giradas().values()) {
    if (Math.hypot(G.x - WR.x - v.eye[0], G.z - WR.z - v.eye[2]) > G.r + 700) continue;
    const VP = porM(v.VP, matrizG(G, WR.x, WR.z)),
      [x, z] = aLaCasaG(G, v.eye[0] + WR.x, v.eye[2] + WR.z);
    listarG(G, VP, [x - G.bx, v.eye[1], z], VER_MUEBLES, 0.0032);
    if (!VISTOS.length) continue;
    if (!vidrio) pasarFondo(VP, [0, 0, 0], v, x, z);
    const { p, u } = vidrio ? P_VIDRIO() : ED.on ? P_CASA() : P_CASA_J();
    gl.useProgram(p);
    cargarG(G, p, u, v);
    if (G.W) (puso = true), ponerMapas(G.W.tapa, G.W.af);
    if (u.uCorte) gl.uniform1f(u.uCorte, 0);
    if (vidrio) {
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      gl.depthMask(false);
    }
    dibujarTrozos(u, vidrio);
    dibujarCopias(u, vidrio);
    if (vidrio) {
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    } else {
      pasarDibujos(v, G);
      pasarPies(VP, [0, 0]);
    }
    gl.bindVertexArray(null);
  }
  if (puso) ponerMapas(TX_TAPA, TX_AF);
}
// antes que lo derecho, que arma la lista de nuevo; y los vidrios, después de los suyos
MOTOR.pase('construccion girada', 202.9, v => pasarGiradas(v, false));
MOTOR.pase('construccion girada vidrios', 309.6, v => pasarGiradas(v, true));

// ---------- construir adentro de una girada ----------
// Al señalar una, lo que se apunta pasa a su grilla: todas las herramientas andan igual, sin saber nada
let MG = null; // en cuál se está trabajando
function aGiradaP(p) {
  MG = null;
  if (CARGA || !p || (!GIRADAS.size && !girosViejos)) return p;
  let G = null;
  if (arr?.que === 'usa' && 'G' in arr) G = arr.G && giradas().get(arr.G.s);
  else {
    let t = p.t ?? 1e9;
    for (const g of giradas().values()) {
      const [ox, oz] = aLaCasaG(g, p.o[0], p.o[2]),
        d = dirG(g, p.d),
        o = [ox, p.o[1], oz],
        b = rayoPared(o, d, Math.min(t, 250), 1, ED.nivel);
      if (b && b.t < t) (G = g), (t = b.t);
      else if (p.t && p.t <= t) {
        const [x, z] = aLaCasaG(g, p.x, p.z);
        if (x > g.caja[0] - 0.6 && z > g.caja[1] - 0.6 && x < g.caja[2] + 0.6 && z < g.caja[3] + 0.6) G = g;
      }
    }
  }
  if (!G) return p;
  MG = G;
  const [ox, oz] = aLaCasaG(G, p.o[0], p.o[2]);
  Object.assign(p, { o: [ox, p.o[1], oz], d: dirG(G, p.d), G });
  if (p.t) [p.x, p.z] = aLaCasaG(G, p.x, p.z);
  return p;
}
// ---------- llevar una casa y dejarla en cualquier ángulo ----------
const VUELTA_4 = Math.PI / 2,
  GRADOS_5 = Math.PI / 36;
// de a 5 grados. Al quedar derecha, vuelve a la grilla de siempre
function torcerCarga(n) {
  const C = CARGA;
  C.ang = wrap(Math.round(((C.ang || 0) + n * GRADOS_5) / GRADOS_5) * GRADOS_5);
  C.k = '';
  fanAntes = '';
  pintarBarra();
}
const derecha = a => Math.abs(a / VUELTA_4 - Math.round(a / VUELTA_4)) < 1e-3;
function llevarGirada(p) {
  const C = CARGA,
    x = +(Math.round(p.x * 10) / 10).toFixed(1),
    z = +(Math.round(p.z * 10) / 10).toFixed(1),
    a = +(C.ang || 0).toFixed(5),
    k = ['g', C.id, x, z, a, version, copiando()].join();
  if (C.k === k) return C.va;
  let mal = '';
  const de = C.q.G ? C.q.G.s : null;
  // el lugar apartado: el que ya tenía, si se va entera
  let s = de;
  if (de === null || copiando() || C.queda) {
    if (C.nuevo === undefined || DATOS.has('g|' + C.nuevo)) do C.nuevo = Math.floor(Math.random() * GIRO_MAX); while (DATOS.has('g|' + C.nuevo));
    s = C.nuevo;
  }
  const c = C.q.caja,
    bx = baseGiro(s) + GIRO_C,
    ops = new Map([['g|' + s, [x, z, a]]]),
    ids = new Map();
  if (Math.max(c[2] - c[0], c[3] - c[1]) > 110) mal = 'Es demasiado grande para girarla: hasta 110 metros';
  if (!copiando()) {
    if (de !== null && de !== s && !C.queda) ops.set('g|' + de, null);
    for (const o of C.q.claves) ops.set(o, null);
  }
  G_PRUEBA = marcoG(s, [x, z, a]);
  NATU.clear();
  try {
    for (const o of C.ops) {
      let [q, v] = correr(...o, bx, GIRO_C);
      if (q[0] === 'm' || q[0] === 'd') {
        if (copiando()) q = q[0] + '|' + (ids.get(q) || ids.set(q, nuevoId()).get(q));
      } else {
        const w = partir(q);
        if (w[1] < 0 || q[0] === 'q' || q[0] === 'u') mal ||= 'Con sótano o pileta no se puede girar: dejala derecha';
        // a ras empareja la arena, y eso solo se puede derecho: va con pilotes
        if (q[0] === 's' && !w[1] && (!v[2] || v[2] === 3)) v = conApoyo([v[0], v[1]], w[2], w[3], 0);
        if (q[0] === 's' && v[2] === 3) v = [v[0], v[1], 1];
      }
      ops.set(q, v);
    }
  } finally {
    G_PRUEBA = null;
    NATU.clear();
  }
  C.k = k;
  return (C.va = { lleva: [x, z], ang: a, ops: [...ops], mal, clave: 'lleva' + k });
}
MOTOR.ayuda(125.5, 'Construyendo, con Alt: los muebles van fuera de la grilla, y con Alt y la rueda (o , y .) giran de a 5 grados, igual que una casa entera al moverla');
