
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
// cuánto bosque hay en un lugar del mundo, de 0 a 1
function bosqueEn(x, z) {
  if (!MUNDO_P) return 0;
  semillaP();
  const d = -AGUA.costa(x, z) - AGUA.anchoEn(x, z); // metros tierra adentro desde donde termina la arena
  if (d < 14) return 0;
  const [lon, lat] = aPlaneta(x, z);
  let m = ruB(lon, lat, 640, 1) * 0.7 + ruB(lon, lat, 160, 2) * 0.3;
  // cerca del campamento siempre hay uno, para tener leña a mano y algo lindo a la vista
  const r = Math.hypot(x - ANCLA[0] + 300, z - ANCLA[1] - 20) / 190;
  if (r < 1) m = Math.max(m, 0.78 - 0.4 * r * r);
  // los claros
  m -= Math.max(0, ruB(lon, lat, 40, 3) - 0.62) * 1.5;
  return clamp((m - 0.47) / 0.13, 0, 1) * clamp((d - 14) / 26, 0, 1);
}
// ---- lo construido: ahí no crece nada ----
let OCUPA = new Set(),
  ocupaDe = '';
const marcarB = (x, z) => {
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) OCUPA.add(Math.floor(x / 2) + a + ',' + (Math.floor(z / 2) + b));
};
function mirarObras() {
  const t = CONSTRUIR.exportar(),
    h = t.length + t.slice(-60);
  if (h === ocupaDe) return;
  ocupaDe = h;
  const antes = OCUPA;
  OCUPA = new Set();
  for (const [k, v] of JSON.parse(t)) {
    const q = k.split('|');
    if (q[0] === 'm') marcarB(+v[2], +v[4]);
    else if (q[0] === 't') {
      for (let x = +q[2]; x <= +q[4]; x += 2) for (let z = +q[3]; z <= +q[5]; z += 2) marcarB(x, z);
    } else if (q.length >= 4 && isFinite(+q[2]) && isFinite(+q[3])) marcarB(+q[2], +q[3]);
  }
  if (antes.size !== OCUPA.size || [...OCUPA].some(c => !antes.has(c))) {
    PARCELAS_B.clear();
    BOS.v++;
  }
}
// ---- qué hay en cada parcela: [forma, x, z, tamaño, giro, claridad, amarillo] ----
const FORMAS_B = {}; // forma -> { tronco: radio para chocar, hasta: a cuántos metros se deja de ver, l: [cerca, medio, lejos] }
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
          const x = (u + 0.03 + azB(p, q, n) * 0.94) * BOS.C,
            z = (v + 0.03 + azB(p, q, n + 1) * 0.94) * BOS.C;
          if (!OCUPA.has(Math.floor(x / 2) + ',' + Math.floor(z / 2))) l.push([f, x, z, e, azB(p, q, n + 2) * 6.283, 0.86 + azB(p, q, n + 3) * 0.26, azB(p, q, n + 4)]);
        },
        m = bosqueEn((u + 0.5) * BOS.C, (v + 0.5) * BOS.C),
        r = azB(p, q, 10),
        t = azB(p, q, 11);
      const cual = (l, n) => l[Math.floor(azB(p, q, n) * l.length)],
        dt = -AGUA.costa((u + 0.5) * BOS.C, (v + 0.5) * BOS.C);
      if (m <= 0) {
        // en el campo abierto, cada tanto, un árbol solo, unas piedras o un manchón de flores
        if (dt < 90) continue;
        if (r < 0.007) poner(cual(['arbol0', 'arbol1', 'arbol2', 'roca0', 'roca2'], 21), 20, 0.8 + t * 0.5);
        const f = ruB(...aPlaneta((u + 0.5) * BOS.C, (v + 0.5) * BOS.C), 20, 5);
        if (f > 0.7) for (let n = 0; n < 2; n++) if (azB(p, q, 24 + n) < 0.6) poner(cual(['florA', 'florB', 'florB', 'trebol'], 26 + n), 40 + n * 6, 0.8 + azB(p, q, 60 + n) * 0.5);
        continue;
      }
      // los pinos van juntos, en sus propios manchones. En el borde ralos y más chicos; adentro, altos y juntos
      const pinar = ruB(...aPlaneta((u + 0.5) * BOS.C, (v + 0.5) * BOS.C), 80, 4) > 0.56,
        ta = (0.5 + 0.85 * azB(p, q, 12) ** 0.8) * (0.7 + 0.3 * m),
        // apretados en unos lados y sueltos en otros
        junto = ruB(...aPlaneta((u + 0.5) * BOS.C, (v + 0.5) * BOS.C), 20, 6);
      if (r < (0.12 + 0.55 * m) * (0.25 + 1.5 * junto)) {
        if (t < 0.012) poner('rojo', 20, 0.85 + 0.3 * ta);
        else if (t < 0.035) poner('seco', 20, ta);
        else poner(cual(pinar !== t > 0.93 ? ['pino0', 'pino1', 'pino2'] : ['arbol0', 'arbol1', 'arbol2'], 21), 20, ta);
      }
      if (azB(p, q, 13) < 0.06) poner(cual(['roca0', 'roca1', 'roca2'], 22), 30, 0.45 + azB(p, q, 14) ** 3 * 1.7);
      // abajo crece más donde los árboles dejan pasar la luz
      const o = (0.62 * m + 0.12) * (1.35 - junto * 0.9);
      for (let n = 0; n < 3; n++)
        if (azB(p, q, 15 + n) < o) poner(cual(pinar ? ['helecho', 'helecho', 'hongo', 'hoja', 'mata'] : ['helecho', 'mata', 'mataflor', 'trebol', 'florA', 'hoja', 'hongo', 'florB'], 18 + n), 40 + n * 6, 0.75 + azB(p, q, 60 + n) * 0.55);
    }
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
      arbol0: [0.3, 2.6, 999], arbol1: [0.26, 2.5, 999], arbol2: [0.24, 2, 999],
      pino0: [0.24, 2.4, 999], pino1: [0.3, 2.8, 999], pino2: [0.24, 2.8, 999],
      rojo: [0.6, 5, 999], seco: [0.3, 1.2, 160],
      mata: [0, 0.9, 100], mataflor: [0, 0.9, 90], helecho: [0, 0, 48], hoja: [0, 0, 42], trebol: [0, 0, 30], florA: [0, 0, 42], florB: [0, 0, 42], hongo: [0, 0, 26],
      roca0: [0.8, 1.1, 170], roca1: [0.8, 1.1, 170], roca2: [0.8, 1.2, 170],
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
// ==================== el dibujo ====================
// La luz se calcula por punta y no por punto de la pantalla: con miles de hojas chicas no se nota, y pesa mucho menos
const P_BOS = prog(
  `#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0) in vec4 aP;layout(location=1) in vec2 aU;layout(location=2) in vec4 aN;layout(location=5) in vec4 aC;layout(location=3) in vec4 aL;layout(location=4) in vec4 aG;
uniform mat4 uVP;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform float uT,uE,uVer;uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;uniform vec2 uWr;out mediump vec3 vC;out mediump vec4 vF;out vec2 vU;
${GLSL.aire}void main(){
 float s=aG.x,c=aG.y;vec3 q=aP.xyz*uE*aL.w,n=normalize(vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s)),p=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s);
 // cada uno crece torcido a su manera (aL.y), y unos más estirados que otros
 p.y*=.88+.3*fract(aG.w*7.);p.xz+=vec2(s,-c)*aL.y*p.y;p.xz+=aL.xz;
 vec2 w=aL.xz+uWr;float f=sin(uT*1.3+dot(w,vec2(.8,.45))*.22)*.5+.5;
 p.xz+=vec2(.8,.45)*aP.w*.5*(f*f*1.8+.45*sin(uT*2.7+q.x*2.1+q.y*1.3+aL.x));
 vec3 al=aC.rgb*2.*aG.z;if(aC.g>aC.r*1.1)al*=mix(vec3(1.),vec3(1.28,1.03,.8),aG.w);
 float cl=mix(.3,1.,textureLod(uCS,(p.xz-uSunK.xz*p.y-uCM.xy)*uCM.z+.5,0.).r),l=dot(n,uSun),d=length(p-uEye);
 vec3 lu=vec3(0.);/*FOCO lu;vec3(1.);p*/
 vC=al*(lu+uAmb*(.78+.22*n.y)+uSunC*mix(.55,1.,smoothstep(0.,.5,uSun.y))*cl*(.2+.8*smoothstep(-.4,1.,l)));
 vF=vec4(hz(p-uEye),max(clamp((d-24.)/265.,0.,1.),smoothstep(uVer*.38,uVer*.93,d)));vU=aU;
 gl_Position=uVP*vec4(p,1.);
}`,
  `#version 300 es
precision mediump float;in vec3 vC;in vec4 vF;in highp vec2 vU;uniform sampler2D uIm;out vec4 o;
void main(){vec4 t=texture(uIm,vU);if(t.a<.42)discard;o=vec4(mix(min(vC*t.rgb,1.),vF.rgb,vF.a),1.);}`,
  'bosque',
);
// la sombra en el suelo, estirada para donde cae la luz
const P_BOS_S = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec2 aP;layout(location=1) in vec4 aL;uniform mat4 uVP;uniform vec2 uK;uniform vec3 uEye;out vec3 vP;
void main(){float l=length(uK);vec2 d=l>.01?uK/l:vec2(1.,0.),q=d*aP.x*aL.w*(1.+l*.45)+vec2(-d.y,d.x)*aP.y*aL.w+uK*aL.y;vec3 p=vec3(aL.x+q.x,.03,aL.z+q.y);vP=vec3(aP,1.-smoothstep(60.,130.,length(p-uEye)));gl_Position=uVP*vec4(p,1.);}`,
    `#version 300 es
precision mediump float;in vec3 vP;uniform float uA;out vec4 o;void main(){float r=length(vP.xy);o=vec4(mix(vec3(1.),vec3(.50,.43,.34),(1.-smoothstep(.3,1.,r))*uA*vP.z),1.);}`,
    'sombra del bosque',
  ),
  SOM_B = (() => {
    const v = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2),
      b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);
    return { v, b, l: [] };
  })();
MOTOR.pase('bosque', 218, v => {
  SOM_B.l.length = 0;
  if (!MUNDO_P || !BOS.im || v.eye[1] > 300) return;
  semillaP();
  BOS.faltan = 5;
  const ex = v.eye[0] + WR.x,
    ez = v.eye[2] + WR.z,
    L = BOS.C * BOS.T,
    ver = enLiviano() ? 130 : BOS.VER,
    lx = Math.hypot(1 / v.a, 1),
    Q = [];
  for (let i = Math.floor((ex - ver) / L); i <= Math.floor((ex + ver) / L); i++)
    for (let k = Math.floor((ez - ver) / L); k <= Math.floor((ez + ver) / L); k++) {
      const x = (i + 0.5) * L - ex,
        z = (k + 0.5) * L - ez,
        d = Math.hypot(x, z);
      if (d < ver + L * 0.71 && !(d > L && x * v.F[0] + z * v.F[2] < -L)) Q.push([d, i, k]);
    }
  Q.sort((a, b) => a[0] - b[0]);
  for (const [, i, k] of Q)
    for (const [f, x, z, e, g, cl, am] of parcelaB(i, k) || []) {
      const F = FORMAS_B[f],
        hasta = Math.min(F.hasta, ver),
        X = x - ex,
        Z = z - ez,
        d = Math.hypot(X, Z);
      if (d > hasta) continue;
      const r = F.tronco ? (f === 'rojo' ? 8 : 4.5) * e : 1.3,
        fz = X * v.F[0] + (3 - v.eye[1]) * v.F[1] + Z * v.F[2];
      if (fz < -r || (Math.abs(X * v.R[0] + (3 - v.eye[1]) * v.R[1] + Z * v.R[2]) - fz / v.a) / lx > r) continue;
      // los árboles se pierden en la bruma antes de donde se cortan; lo chico aparece creciendo
      const s = e * clamp((hasta - d) / (hasta * (F.hasta < ver ? 0.14 : 0.05)), 0, 1),
        n = d < (F.tronco ? 22 : 10) ? 0 : d < (F.tronco ? 65 : 30) ? 1 : 2;
      F.l[enLiviano() ? Math.min(2, n + 1) : n].l.push(x - WR.x, 0, z - WR.z, s, Math.sin(g), Math.cos(g), cl, am);
      // casi todos un poco; uno de cada tantos, algo más (0,15 son unos 9 grados: con 20 le pareció demasiado). Lo chico, en cualquier posición
      if (F.tronco || F.hasta < 60) { const q = F.l[enLiviano() ? Math.min(2, n + 1) : n].l, a = (g * 5.7) % 1; q[q.length - 7] = f[0] === 'r' && f !== 'rojo' ? 0 : a > 0.93 ? 0.15 : a * 0.09; }
      if (F.sombra && d < 130) SOM_B.l.push(x - WR.x, F.hasta > 900 ? 3.4 * e : 0, z - WR.z, F.sombra * s);
    }
  const { p, u } = P_BOS;
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1f(u.uT, v.t % 1000);
  gl.uniform1f(u.uVer, ver);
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
  gl.bindVertexArray(null);
});
MOTOR.pase('sombra del bosque', 236, v => {
  if (!SOM_B.l.length) return;
  const { p, u } = P_BOS_S,
    l = Math.min(1, 2 / (Math.hypot(SUNK[0], SUNK[2]) || 1));
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  gl.uniform3fv(u.uEye, v.eye);
  gl.uniform2f(u.uK, SUNK[0] * l, SUNK[2] * l);
  gl.uniform1f(u.uA, 0.85);
  gl.enable(gl.BLEND);
  // tierra oscura y hojas secas, además de la sombra
  gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.bindVertexArray(SOM_B.v);
  gl.bindBuffer(gl.ARRAY_BUFFER, SOM_B.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SOM_B.l), gl.STREAM_DRAW);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, SOM_B.l.length / 4);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
});
// ---- adentro del bosque el pasto es más ralo: hay menos luz, y de paso compensa lo que pesan los árboles ----
{
  const { matas, mata, matasDe } = MUNDO,
    RALO = new Map();
  let deV = -1;
  const ralo = (x, z) => {
    if (!MUNDO_P) return 0;
    if (deV !== BOS.v) (RALO.clear(), (deV = BOS.v));
    const i = Math.floor(x / 4),
      k = Math.floor(z / 4),
      c = i * 1e6 + k;
    let r = RALO.get(c);
    if (r === undefined) {
      if (RALO.size > 9000) RALO.clear();
      RALO.set(c, (r = bosqueEn(i * 4 + 2, k * 4 + 2)));
    }
    return r;
  };
  if (matas) {
    MUNDO.matasDe = () => matasDe() + ',' + (MUNDO_P ? BOS.v : 0);
    MUNDO.matas = (x, z, C) => matas(x, z, C) || (C <= 4 && ralo(x + WR.x + C / 2, z + WR.z + C / 2) > 0.1);
    MUNDO.mata = (x, z, sd) => (sd * 7.13) % 1 >= ralo(x + WR.x, z + WR.z) * 0.92 && mata(x, z, sd);
  }
}
// ---- los troncos y las piedras no se atraviesan ----
MOTOR.cuando(
  'paso',
  () => {
    if (!MUNDO_P || (P.g || 0) + P.y > 1.2 || AGUA.nada(casa)) return;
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
setInterval(() => MUNDO_P && mirarObras(), 1500);
window.BIOMAS = { bosque: bosqueEn, cerca: (x, z, r) => [...PARCELAS_B.values()].flat().filter(q => Math.hypot(q[1] - x, q[2] - z) < r), get tri() { const t = BOS.tri; BOS.tri = 0; return t; } };
