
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
          const x = (u + 0.12 + azB(p, q, n) * 0.76) * BOS.C,
            z = (v + 0.12 + azB(p, q, n + 1) * 0.76) * BOS.C;
          if (!OCUPA.has(Math.floor(x / 2) + ',' + Math.floor(z / 2))) l.push([f, x, z, e, azB(p, q, n + 2) * 6.283, 0.86 + azB(p, q, n + 3) * 0.26, azB(p, q, n + 4)]);
        },
        m = bosqueEn((u + 0.5) * BOS.C, (v + 0.5) * BOS.C),
        r = azB(p, q, 10),
        t = azB(p, q, 11);
      if (m <= 0) {
        // en el campo abierto, muy de vez en cuando, un árbol solo o una piedra
        if (r < 0.006 && -AGUA.costa((u + 0.5) * BOS.C, (v + 0.5) * BOS.C) > 110) poner(t < 0.5 ? 'roble' : 'piedra', 20, 0.8 + t * 0.5);
        continue;
      }
      // en el borde ralos y más chicos; adentro, altos y juntos
      if (r < 0.15 + 0.6 * m) poner(t < 0.4 ? 'roble' : t < 0.74 ? 'alamo' : 'joven', 20, (0.9 + 0.6 * azB(p, q, 12)) * (0.65 + 0.35 * m));
      const s = azB(p, q, 13);
      if (s < 0.045) poner('piedra', 30, 0.6 + azB(p, q, 14) * 1.1);
      else if (s < 0.065) poner('caido', 30, 0.8 + azB(p, q, 14) * 0.5);
      else if (s < 0.085) poner('tocon', 30, 0.8 + azB(p, q, 14) * 0.5);
      for (let n = 0; n < 3; n++) if (azB(p, q, 15 + n) < 0.5 * m + 0.1) poner(azB(p, q, 18 + n) < 0.72 ? 'helecho' : 'arbusto', 40 + n * 6, 0.7 + azB(p, q, 60 + n) * 0.6);
    }
  PARCELAS_B.set(c, l);
  if (PARCELAS_B.size > 700) PARCELAS_B.delete(PARCELAS_B.keys().next().value);
  return l;
}
// ==================== las formas ====================
// cada punto: lugar, hacia dónde mira, color, cuánto lo mueve el viento
{
  let q = 5;
  const az = () => (q = (q * 48271) % 2147483647) / 2147483647,
    en = (a, b) => a + (b - a) * az();
  const G = () => ({ V: [], I: [] });
  const pt = (g, p, n, c, w) => (g.V.push(...p, ...n, ...c, w), g.V.length / 10 - 1);
  // un tronco o una rama, de a a b
  const palo = (g, a, b, ra, rb, lados, c) => {
    const d = norm(menos(b, a)),
      u = norm(cruz(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      v = cruz(d, u),
      i0 = g.V.length / 10;
    for (let i = 0; i < lados; i++) {
      const t = (i / lados) * 6.2832,
        n = u.map((e, k) => e * Math.cos(t) + v[k] * Math.sin(t)),
        o = 0.85 + 0.3 * az(),
        k = c.map(e => e * o);
      pt(g, a.map((e, j) => e + n[j] * ra), n, k, 0);
      pt(g, b.map((e, j) => e + n[j] * rb), n, k, 0.02 * b[1]);
    }
    for (let i = 0; i < lados; i++) {
      const s = i0 + i * 2,
        r = i0 + ((i + 1) % lados) * 2;
      g.I.push(s, s + 1, r, r, s + 1, r + 1);
    }
    // la tapa de arriba
    const t = pt(g, b, d, c.map(e => e * 1.5), 0.02 * b[1]);
    for (let i = 0; i < lados; i++) g.I.push(t, i0 + ((i + 1) % lados) * 2 + 1, i0 + i * 2 + 1);
  };
  const T = (1 + Math.sqrt(5)) / 2,
    ICO = [[-1, T, 0], [1, T, 0], [-1, -T, 0], [1, -T, 0], [0, -1, T], [0, 1, T], [0, -1, -T], [0, 1, -T], [T, 0, -1], [T, 0, 1], [-T, 0, -1], [-T, 0, 1]].map(norm),
    CAR = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  const partir = () => {
    const P = ICO.map(p => [...p]),
      I = [],
      M = new Map(),
      medio = (a, b) => {
        const k = a < b ? a + ',' + b : b + ',' + a;
        if (!M.has(k)) M.set(k, P.push(norm(P[a].map((e, i) => e + P[b][i]))) - 1);
        return M.get(k);
      };
    for (let i = 0; i < 60; i += 3) {
      const [a, b, c] = CAR.slice(i, i + 3),
        d = medio(a, b),
        e = medio(b, c),
        f = medio(c, a);
      I.push(a, d, f, d, b, e, f, e, c, d, e, f);
    }
    return [P, I];
  };
  const FINA = partir();
  // una bola despareja: el corazón de la copa, o una piedra
  const bola = (g, c, r, fina, col, w, irr) => {
    const [P, I] = fina ? FINA : [ICO, CAR],
      i0 = g.V.length / 10;
    for (const p of P) {
      const k = 1 + (az() - 0.5) * irr;
      pt(g, p.map((e, i) => c[i] + e * r[i] * k), p, col.map(e => e * (0.62 + 0.38 * (p[1] * 0.5 + 0.5))), w);
    }
    for (const i of I) g.I.push(i0 + i);
  };
  // hojas: rombos que asoman para afuera, como las matas del pasto
  const hojas = (g, c, r, n, l, col, w) => {
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        a = i * 2.39996 + az(),
        s = Math.sqrt(1 - y * y),
        d = [Math.cos(a) * s, y, Math.sin(a) * s],
        p = d.map((e, k) => c[k] + e * r[k] * en(0.86, 1.02)),
        u = norm(cruz(d, [en(-1, 1), en(-1, 1), en(-1, 1)])),
        f = norm(d.map((e, k) => e * 0.55 + cruz(d, u)[k] + (k === 1 ? -0.25 : 0))),
        L = l * en(0.7, 1.25),
        k = (0.66 + 0.4 * (y * 0.5 + 0.5)) * en(0.85, 1.18),
        C = col.map(e => e * k),
        i0 = g.V.length / 10;
      pt(g, p, d, C.map(e => e * 0.8), w);
      pt(g, p.map((e, j) => e + u[j] * L * 0.42 + f[j] * L * 0.45), d, C, w * 1.2);
      pt(g, p.map((e, j) => e + f[j] * L), d, C.map(e => e * 1.1), w * 1.5);
      pt(g, p.map((e, j) => e - u[j] * L * 0.42 + f[j] * L * 0.45), d, C, w * 1.2);
      g.I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3, i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2);
    }
  };
  const subir = g => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.V), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, o]) => (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o)));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.I), gl.STATIC_DRAW);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    [[3, 0], [4, 16]].forEach(([i, o]) => (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o), gl.vertexAttribDivisor(i, 1)));
    gl.bindVertexArray(null);
    return { v, b, n: g.I.length, l: [] };
  };
  // la misma forma, con menos detalle a medida que se aleja. hacer(g, 0 cerca | 1 medio | 2 lejos)
  const forma = (id, tronco, sombra, hasta, hacer) => {
    const s = (q = (q * 7 + 13) % 99991);
    FORMAS_B[id] = {
      tronco,
      sombra,
      hasta,
      l: [0, 1, 2].map(n => {
        q = s;
        const g = G();
        hacer(g, n);
        return subir(g);
      }),
    };
  };
  const copa = (g, n, B, col, largo, w) => {
    for (const [x, y, z, r, a] of B) {
      bola(g, [x, y, z], [r * 0.93, r * a * 0.93, r * 0.93], n < 1, col.map(e => e * (n > 1 ? 0.92 : 0.72)), w, n > 1 ? 0.35 : 0.22);
      if (n < 2) hojas(g, [x, y, z], [r, r * a, r], Math.round((n ? 16 : 62) * r), largo * (n ? 1.9 : 1), col, w);
    }
  };
  const CORT = [0.27, 0.2, 0.145];
  // copa ancha
  forma('roble', 0.3, 2.9, BOS.VER, (g, n) => {
    const L = n > 1 ? 4 : n ? 5 : 8;
    palo(g, [0, -0.1, 0], [0.12, 1.5, 0.05], 0.36, 0.25, L, CORT);
    palo(g, [0.1, 1.25, 0.04], [0.02, 3.7, -0.1], 0.275, 0.17, L, CORT);
    if (n < 2)
      for (const [a, y] of [[0.4, 2.2], [2.5, 2.6], [4.4, 2.4]]) palo(g, [0.08, y, 0], [Math.cos(a) * 1.5, y + 1.35, Math.sin(a) * 1.5], 0.12, 0.06, n ? 3 : 5, CORT);
    copa(g, n, [[0, 5.3, 0, 1.75, 0.8], [1.45, 4.3, 0.5, 1.3, 0.75], [-1.2, 4.4, 1, 1.3, 0.75], [-0.6, 4.2, -1.35, 1.35, 0.75], [0.9, 4.7, -1.1, 1.15, 0.8]], [0.27, 0.39, 0.14], 0.5, 0.07);
  });
  // alto y angosto
  forma('alamo', 0.2, 1.9, BOS.VER, (g, n) => {
    const c = [0.52, 0.49, 0.41];
    palo(g, [0, -0.1, 0], [0.05, 3.4, 0.08], 0.2, 0.14, n > 1 ? 4 : n ? 5 : 7, c);
    palo(g, [0.05, 3.2, 0.08], [0, 7.4, 0], 0.15, 0.05, n > 1 ? 3 : 5, c);
    copa(g, n, [[0, 7.6, 0, 0.8, 1.9], [0.22, 6, 0.1, 1.12, 1.6], [-0.22, 4.9, -0.15, 1.2, 1.5], [0.15, 4, 0.2, 0.95, 1.3]], [0.37, 0.47, 0.17], 0.42, 0.1);
  });
  forma('joven', 0.1, 1.1, 150, (g, n) => {
    palo(g, [0, -0.1, 0], [0.05, 2.3, 0], 0.09, 0.05, n > 1 ? 3 : 5, CORT);
    copa(g, n, [[0.05, 2.7, 0, 0.8, 1.05], [0.3, 2, 0.15, 0.55, 0.8]], [0.33, 0.46, 0.16], 0.36, 0.09);
  });
  forma('arbusto', 0, 0.9, 95, (g, n) => copa(g, n, [[0, 0.42, 0, 0.68, 0.78], [0.5, 0.3, 0.25, 0.46, 0.75], [-0.38, 0.28, 0.35, 0.44, 0.75]], [0.24, 0.35, 0.13], 0.3, 0.03));
  // las hojas salen del medio y caen en arco
  forma('helecho', 0, 0, 48, (g, n) => {
    const N = n > 1 ? 5 : n ? 7 : 11;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.283 + en(-0.2, 0.2),
        l = en(0.55, 0.85),
        d = [Math.cos(a), 0, Math.sin(a)],
        s = [-d[2], 0, d[0]],
        k = en(0.8, 1.15),
        i0 = g.V.length / 10;
      for (const [t, y, an] of [[0.02, 0, 0.02], [0.4, 0.42, 0.13], [0.78, 0.46, 0.1], [1, 0.3, 0]])
        for (const e of [-1, 1]) pt(g, [d[0] * t * l + s[0] * an * e, y * l * 1.25, d[2] * t * l + s[2] * an * e], [0, 1, 0], [0.23 * k * (0.6 + t * 0.6), 0.4 * k * (0.6 + t * 0.6), 0.13 * k], t * 0.06);
      for (let j = 0; j < 3; j++) {
        const o = i0 + j * 2;
        g.I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o, o + 2, o + 1, o + 2, o + 3, o + 1);
      }
    }
  });
  forma('piedra', 0.55, 1, 170, (g, n) => {
    bola(g, [0, 0.22, 0], [0.75, 0.55, 0.6], n < 1, [0.47, 0.46, 0.43], 0, 0.34);
    bola(g, [0.62, 0.08, 0.3], [0.36, 0.27, 0.32], false, [0.42, 0.41, 0.38], 0, 0.3);
    // el musgo de arriba
    if (n < 1) bola(g, [-0.05, 0.37, 0], [0.6, 0.44, 0.46], true, [0.26, 0.35, 0.13], 0, 0.2);
  });
  forma('tocon', 0.3, 0.5, 80, (g, n) => {
    palo(g, [0, -0.1, 0], [0, 0.5, 0], 0.36, 0.28, n ? 6 : 9, CORT);
    if (!n) hojas(g, [0, 0.12, 0], [0.36, 0.18, 0.36], 14, 0.16, [0.26, 0.36, 0.12], 0);
  });
  forma('caido', 0, 0.8, 110, (g, n) => {
    palo(g, [-1.9, 0.2, 0], [1.7, 0.27, 0.35], 0.27, 0.19, n ? 5 : 8, CORT);
    palo(g, [0.7, 0.3, 0.2], [1.1, 1, -0.35], 0.08, 0.04, n ? 3 : 5, CORT);
    if (n < 2) hojas(g, [-0.2, 0.32, 0.15], [1.2, 0.16, 0.2], n ? 12 : 34, 0.2, [0.27, 0.37, 0.12], 0);
  });
}
// ==================== el dibujo ====================
// La luz se calcula por punta y no por punto de la pantalla: con miles de hojas chicas no se nota, y pesa mucho menos
const P_BOS = prog(
  `#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;layout(location=4) in vec4 aG;
uniform mat4 uVP;uniform vec3 uSun,uSunC,uAmb,uEye,uFogC;uniform float uT;uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;uniform vec2 uWr;uniform float uVer;out mediump vec3 vC;
${GLSL.aire}void main(){
 float s=aG.x,c=aG.y;vec3 q=aP*aL.w,n=vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s),p=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s)+aL.xyz;
 vec2 w=aL.xz+uWr;float f=sin(uT*1.3+dot(w,vec2(.8,.45))*.22)*.5+.5;
 p.xz+=vec2(.8,.45)*aC.w*(f*f*1.3+.35*sin(uT*2.7+aP.x*2.1+aP.y*1.3+aL.x))*(.5+q.y*.12);
 vec3 al=aC.rgb*aG.z;if(aC.g>aC.r)al=mix(al,al*vec3(1.32,1.02,.72),aG.w);
 float cl=mix(.3,1.,textureLod(uCS,(p.xz-uSunK.xz*p.y-uCM.xy)*uCM.z+.5,0.).r),l=dot(n,uSun),d=length(p-uEye);
 vC=al*(uAmb*(.72+.28*n.y)+uSunC*mix(.55,1.,smoothstep(0.,.5,uSun.y))*cl*(.16+.84*smoothstep(-.35,1.,l)));/*FOCO vC;al;p*/
 vC=mix(vC,hz(p-uEye),max(clamp((d-24.)/265.,0.,1.),smoothstep(uVer*.38,uVer*.93,d)));
 gl_Position=uVP*vec4(p,1.);
}`,
  '#version 300 es\nprecision mediump float;in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}',
  'bosque',
);
// la sombra en el suelo, estirada para donde cae la luz
const P_BOS_S = prog(
    `#version 300 es
precision highp float;layout(location=0) in vec2 aP;layout(location=1) in vec4 aL;uniform mat4 uVP;uniform vec2 uK;uniform vec3 uEye;out vec3 vP;
void main(){float l=length(uK);vec2 d=l>.01?uK/l:vec2(1.,0.),q=d*aP.x*aL.w*(1.+l*.45)+vec2(-d.y,d.x)*aP.y*aL.w+uK*aL.y;vec3 p=vec3(aL.x+q.x,.03,aL.z+q.y);vP=vec3(aP,1.-smoothstep(60.,130.,length(p-uEye)));gl_Position=uVP*vec4(p,1.);}`,
    `#version 300 es
precision mediump float;in vec3 vP;uniform float uA;out vec4 o;void main(){float r=length(vP.xy);o=vec4(0.,0.,0.,(1.-smoothstep(.45,1.,r))*uA*vP.z);}`,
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
  if (!MUNDO_P || v.eye[1] > 300) return;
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
      const r = F.hasta > 100 ? 4.5 * e : 1.3,
        fz = X * v.F[0] + (3 - v.eye[1]) * v.F[1] + Z * v.F[2];
      if (fz < -r || (Math.abs(X * v.R[0] + (3 - v.eye[1]) * v.R[1] + Z * v.R[2]) - fz / v.a) / lx > r) continue;
      // los árboles se pierden en la bruma antes de donde se cortan; lo chico aparece creciendo
      const s = e * clamp((hasta - d) / (hasta * (F.hasta < ver ? 0.14 : 0.05)), 0, 1),
        n = d < (F.hasta > 100 ? 26 : 14) ? 0 : d < 72 ? 1 : 2;
      F.l[enLiviano() ? Math.min(2, n + 1) : n].l.push(x - WR.x, 0, z - WR.z, s, Math.sin(g), Math.cos(g), cl, am);
      if (F.sombra && d < 130) SOM_B.l.push(x - WR.x, F.tronco && F.hasta > 100 && f !== 'piedra' ? 3.4 * e : 0, z - WR.z, F.sombra * s);
    }
  const { p, u } = P_BOS;
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1f(u.uT, v.t % 1000);
  gl.uniform1f(u.uVer, ver);
  gl.uniform2f(u.uWr, WR.x % 4096, WR.z % 4096);
  gl.enable(gl.CULL_FACE);
  for (const f in FORMAS_B)
    for (const m of FORMAS_B[f].l) {
      if (!m.l.length) continue;
      gl.bindVertexArray(m.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.l), gl.STREAM_DRAW);
      gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, m.l.length / 8);
      BOS.tri = (BOS.tri || 0) + (m.n / 3) * (m.l.length / 8);
      m.l.length = 0;
    }
  gl.disable(gl.CULL_FACE);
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
  gl.uniform1f(u.uA, 0.42);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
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
    MUNDO.mata = (x, z, sd) => (sd * 7.13) % 1 >= ralo(x + WR.x, z + WR.z) * 0.84 && mata(x, z, sd);
  }
}
// ---- los troncos y las piedras no se atraviesan ----
MOTOR.cuando(
  'paso',
  () => {
    if (!MUNDO_P || (P.g || 0) + P.y > 3 || AGUA.nada(casa)) return;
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
