// ==================== talar: la pesca de quien prefiere la tierra ====================
// Pedido el 27/12/2026. Con el hacha se corta cualquier árbol del bosque: cae de verdad, y quedan los troncos en el suelo. Se llevan a mano o
// en la carretilla, y lo que quede al lado de un baúl o contenedor se lo lleva la camioneta. También sirven para el fuego.
// Qué árboles faltan lo sabe quien creó la partida (TALADOS, en 50-bosque) y se guarda con el día. Qué hay en cada montón: CUENTA.tro
const MADERAS = {
    // [nombre, créditos por tronco, tinte de la corteza, color de adentro]
    p: ['pino', 20, '#a98a6c', '#d8b27c'],
    a: ['pino de montaña', 30, '#8f8078', '#c98f5e'],
    b: ['abedul', 22, '', '#ecd9b0'],
    r: ['roble', 40, '#8b7763', '#b9824c'],
    c: ['arce rojo', 100, '#7d5548', '#b5523a'],
    s: ['madera seca', 10, '#b3aba0', '#c9b795'],
  },
  ESPECIES = Object.keys(MADERAS),
  LARGO_T = 1,
  RADIO_T = 0.125,
  EN_MANO = 4, // por mano, uno arriba del otro
  EN_CARRO = 16,
  EN_PILA = 30,
  MADERA_CERCA = 6, // a cuánto de un baúl o contenedor se lo lleva la camioneta
  HA = new Map(), // jugador -> cómo va su golpe
  HERIDOS = new Map(), // árbol -> { n: golpes, k: cuánto va comido, t }
  LADO_TA = new Map(), // árbol talado -> de qué lado se le pegó
  CAEN_A = [], // los que están cayendo
  LARGO_H = 0.66; // de la mano de arriba al filo
const especieDe = (f, x, z) => (/^pin/.test(f) ? (AGUA.relieve(x, z) > 28 ? 'a' : 'p') : f[0] === 'b' || /^abedul/.test(f) ? 'b' : f === 'rojo' ? 'c' : f === 'seco' ? 's' : 'r'),
  altoArbol = q => (ALTO_B[q[0]] % 100) * q[3],
  // el ancho del tronco a la altura del corte
  radioArbol = q => Math.max(0.09, { pino0: 0.5, pino1: 0.45, pino2: 0.57, abedul0: 0.235, abedul1: 0.185, arbol0: 0.53, arbol1: 0.51, rojo: 1, seco: 0.46, pinito1: 0.21 }[q[0]] * q[3]),
  corteDeA = r => 0.78 + 0.28 * Math.min(r, 0.8),
  troncosDe = q => {
    const h = altoArbol(q);
    return h < 5 ? 1 : h < 9 ? 2 : h < 13 ? 3 : h < 18 ? 4 : h < 23 ? 5 : 6;
  },
  golpesDe = q => [4, 5, 6, 7, 9, 11][troncosDe(q) - 1],
  golpesTocon = q => 3 + (troncosDe(q) >> 1),
  tieneHacha = j => [1, 0].find(i => (MANOS.get(j) || [])[i] && MANOS.get(j)[i][0] === 'hacha'),
  maderaDe = k => CUENTA.tro[k] || (k === '_va' && CUENTA.den[VA_]?.at(-1)) || '',
  // en qué mano entra uno más: la libre, o la que lleve menos
  manoTronco = () => {
    const h = manos(),
      l = [1, 0].filter(i => (h[i] ? h[i][0] === 'troncos' && maderaDe(h[i][1]).length < EN_MANO : T.manoLibre()));
    return conCarro() ? undefined : l.sort((a, b) => (h[a] ? maderaDe(h[a][1]).length : 0) - (h[b] ? maderaDe(h[b][1]).length : 0))[0];
  },
  // la azada se lleva y se mueve como el hacha
  conMango = j => tieneHacha(j) ?? [1, 0].find(i => (MANOS.get(j) || [])[i] && /^(azada|pico)$/.test(MANOS.get(j)[i][0])),
  enManoT = () => [1, 0].find(i => manos()[i] && manos()[i][0] === 'troncos'),
  conCarro = () => manos()[0] && manos()[0][0] === 'carretilla',
  valeMadera = s => [...s].reduce((n, c) => n + (MADERAS[c] || HALLAZGOS[c])[1], 0),
  nombreMadera = s => (s.length === 1 ? 'Tronco de ' + MADERAS[s][0] : s.length + ' troncos');

// ---------- cómo se ven ----------
// Una imagen con una franja por madera: la corteza (la misma que tienen los árboles) y, en la punta, los anillos
const MADERA_IM = document.createElement('canvas');
let maderaLista = false;
MADERA_IM.width = 256;
MADERA_IM.height = 64 * ESPECIES.length;
abrirIm(BOSQUE.im).then(im => {
  const g = MADERA_IM.getContext('2d');
  ESPECIES.forEach((e, i) => {
    const [, , tinte, adentro] = MADERAS[e],
      y = i * 64;
    g.drawImage(im, e === 'b' ? 256 : 384, e === 'b' ? 384 : 256, 128, 128, 0, y, 190, 64);
    if (tinte) {
      g.globalCompositeOperation = 'soft-light';
      g.fillStyle = tinte;
      g.fillRect(0, y, 190, 64);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.35;
      g.fillRect(0, y, 190, 64);
      g.globalAlpha = 1;
    }
    g.fillStyle = e === 'b' ? '#d9d4c6' : '#5d4a3a';
    g.fillRect(190, y, 66, 64);
    g.fillStyle = adentro;
    g.beginPath();
    g.arc(224, y + 32, 28, 0, 7);
    g.fill();
    // los anillos, desparejos
    g.strokeStyle = '#6b431f';
    for (let k = 0; k < 8; k++) {
      g.globalAlpha = 0.18 + 0.22 * ((k * 7) % 3 === 0);
      g.lineWidth = 0.8 + ((k * 5) % 3) * 0.4;
      g.beginPath();
      for (let a = 0; a <= 24; a++) {
        const t = (a / 24) * 6.283,
          r = 2.5 + k * 3.4 + Math.sin(t * 2 + k) * 0.5 + Math.sin(t * 5 + i) * 0.35;
        g.lineTo(224 + Math.cos(t) * r, y + 32 + Math.sin(t) * r * 0.96);
      }
      g.stroke();
    }
    g.globalAlpha = 0.35;
    for (const a of [0.4, 2.7, 4.4]) (g.beginPath(), g.moveTo(224, y + 32), g.lineTo(224 + Math.cos(a) * 20, y + 32 + Math.sin(a) * 20), g.stroke());
    g.globalAlpha = 1;
  });
  maderaLista = true;
});
// un rollo de madera: va de A a B, con r0 y r1 de radio. Las puntas muestran los anillos
function rollo(o, e, A, B, r0, r1, giro = 0, lados = 10, tapas = [1, 1]) {
  const d = norm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]),
    u = norm(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : BOS.ik.cruz([0, 1, 0], d)),
    w = BOS.ik.cruz(d, u),
    fila = ESPECIES.indexOf(e),
    V = v => (fila * 64 + 1.5 + v * 61) / MADERA_IM.height,
    p = (C, r, a) => [0, 1, 2].map(k => C[k] + (u[k] * Math.cos(a) + w[k] * Math.sin(a)) * r),
    n = a => [0, 1, 2].map(k => u[k] * Math.cos(a) + w[k] * Math.sin(a)),
    pon = (q, N, s, t) => (o.puntos.push(...q), o.normales.push(...N), o.uv.push(s, t));
  for (let i = 0; i < lados; i++) {
    const a = giro + (i / lados) * 6.2832,
      b = giro + ((i + 1) / lados) * 6.2832,
      // la corteza está dibujada de arriba para abajo: a lo largo del tronco va la altura de la franja
      U = [((i / lados) * 186 + 2) / 256, (((i + 1) / lados) * 186 + 2) / 256];
    pon(p(A, r0, a), n(a), U[0], V(1)), pon(p(A, r0, b), n(b), U[1], V(1)), pon(p(B, r1, b), n(b), U[1], V(0));
    pon(p(A, r0, a), n(a), U[0], V(1)), pon(p(B, r1, b), n(b), U[1], V(0)), pon(p(B, r1, a), n(a), U[0], V(0));
    for (const [C, r, s, si] of [[A, r0, -1, tapas[0]], [B, r1, 1, tapas[1]]]) {
      if (!si) continue;
      const N = d.map(v => v * s),
        q = a => [(224 + Math.cos(a) * 30) / 256, (fila * 64 + 32 + Math.sin(a) * 30) / MADERA_IM.height],
        l = s > 0 ? [a, b] : [b, a];
      pon(C, N, 224 / 256, (fila * 64 + 32) / MADERA_IM.height);
      for (const k of l) pon(p(C, r, k), N, ...q(k));
    }
  }
  return o;
}
const vacioT = () => ({ puntos: [], normales: [], uv: [] });
// un montón: los troncos acostados a lo largo de z, en filas cada vez más cortas
const mallaTroncos = (s, ancho) =>
  malla('troncos' + (ancho || '') + s, () => {
    const o = vacioT(),
      paso = RADIO_T * 2.04;
    let base = ancho || 1;
    if (!ancho) while ((base * (base + 1)) / 2 < s.length || base * 1.45 < s.length / 3) base++;
    let i = 0;
    for (let f = 0, n = Math.min(base, s.length); i < s.length; f++, n = Math.max(1, Math.min(n - (ancho && f % 2 ? 0 : 1), s.length - i)))
      for (let k = 0; k < n && i < s.length; k++, i++) {
        const x = (k - (n - 1) / 2) * paso,
          y = RADIO_T + f * paso * 0.87,
          h = Math.sin(i * 12.9) * 0.05,
          r = RADIO_T * (0.94 + 0.1 * Math.abs(Math.sin(i * 7.3))),
          L = LARGO_T / 2;
        rollo(o, s[i], [x, y, h - L], [x, y, h + L], r, r * 0.97, i * 1.7);
      }
    return MOTOR.modelo({ ...o, imagen: MADERA_IM });
  });
// ---------- el tronco que se va comiendo ----------
// Idea suya (27/12/2026): donde se pega, el árbol se va haciendo más fino, hasta que no queda nada y la parte de arriba cae.
// Es el mismo árbol, con el tronco partido en rodajas alrededor del corte (tajoDe) para que se pueda deformar, y un shader que lo afina.
// Primero va la parte de abajo y después la de arriba: el que cae usa la segunda, y el tocón, la primera
const P_TAJO = prog(
    BOS_V.replace('out mediump vec3 vC;', 'uniform vec4 uCa,uTj,uTc;uniform vec3 uT2;uniform vec2 uTd;out highp vec3 vW,vL;out mediump vec3 vLu;out mediump float vT;out mediump vec3 vC;')
      .replace(' /*TAJO*/', () => ` float tj=(p.y-uTj.x)/uTj.y;vec2 ct=uTc.xy+uTc.zw*(p.y-uTj.x),aj=p.xz-ct;vT=0.;vL=vec3(aj,p.y-uTj.x);
 // uTj: a qué altura, medio alto de la herida, cuánto va comido (1 es todo) y el radio. uTd: de qué lado se pega, que se come más
 if(abs(tj)<1.&&uTj.z>0.&&aU.x>.495&&aU.y>.495&&length(aj)<uTj.w*2.2){float f=1.-abs(tj),az=atan(aj.y,aj.x),D=uTj.z*pow(f,.8);D=clamp(D+(sin(az*5.+tj*8.)+sin(az*9.-tj*15.))*.09*f*(1.-f)*uTj.z*2.,0.,1.);
  p.xz=ct+aj*(1.-D)-uTd*uTj.w*.42*D;n=normalize(vec3(n.x,(tj<0.?.9:-.9)*uTj.z*uTj.w/uTj.y,n.z));vT=D;}
 // y el tocón, por la base: uT2, lo mismo que uTj pero abajo
 float tk=(p.y-uT2.x)/uT2.y;
 if(uT2.z>0.&&abs(tk)<1.){vec2 c2=ct-uTd*uTj.w*.42*vT,a2=p.xz-c2;float f=1.-abs(tk),az=atan(a2.y,a2.x),D=clamp(uT2.z*pow(f,.8)+(sin(az*5.+tk*8.)+sin(az*9.-tk*15.))*.18*f*(1.-f)*uT2.z,0.,1.);
  p.xz=c2+a2*(1.-D);n=normalize(vec3(n.x,(tk<0.?.9:-.9)*uT2.z,n.z));vT=max(vT,D);}
 // el que está cayendo gira desde el corte: uCa = para dónde, y el seno y el coseno de cuánto
 if(uCa.z!=0.){float a6=dot(p.xz-uTc.xy,uCa.xy),y6=p.y-uTj.x,n6=dot(n.xz,uCa.xy);p.xz+=uCa.xy*(a6*uCa.w+y6*uCa.z-a6);p.y=uTj.x+y6*uCa.w-a6*uCa.z;n.xz+=uCa.xy*(n6*uCa.w+n.y*uCa.z-n6);n.y=n.y*uCa.w-n6*uCa.z;}`)
      .replace(' gl_Position=', ' vLu=vC/max(al,vec3(.02));vW=p-uEye;\n gl_Position='),
    BOS_F.replace('in vec3 vC;', 'in vec3 vC,vLu;in highp vec3 vW,vL;in float vT;uniform vec3 uMa;')
      // adentro es madera: clara contra la corteza y más oscura en el medio, con la veta y las marcas de los golpes
      .replace('{vec4 t=', '{highp vec3 N=cross(dFdx(vW),dFdy(vW));vec4 t=')
      .replace(' // las hojas', () => ` vec3 cj=vC*t.rgb;if(vT>.012){N=normalize(N+1e-9);N*=-sign(dot(N,vW));highp float az=atan(vL.y,vL.x);float fi=sin(az*37.+sin(vL.z*21.)*1.3)+sin(az*83.+vL.z*9.),go=sin(vL.z*64.+sin(az*4.)*2.4+az*3.);
  vec3 m=mix(uMa*1.1,uMa*vec3(.88,.74,.62),smoothstep(.3,.95,vT))*(.96+.045*fi-.09*smoothstep(.5,.9,go));m*=mix(vec3(.40,.33,.28),vec3(1.),smoothstep(.015,.07,vT));cj=vLu*m*(.84+.26*dot(N,vec3(.33,.80,.5)));}
 // las hojas`)
      .replace('vC*t.rgb,1.)', 'cj,1.)'),
    'bosque',
  ),
  TAJOS = new Map(), // árbol -> su malla en rodajas
  TAJ_C = [[0, 4, 0], [1, 2, 4], [2, 4, 6], [5, 4, 10]];
function tajoDe(q, r) {
  let t = TAJOS.get(q[9]);
  if (t) return ((t.t = 0), t);
  const [f, , , e, g, , am] = q,
    { e: E, v, i } = BOSQUE.f[f][enLiviano() ? 1 : 0],
    bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
    D = new DataView(bytes(v).buffer),
    I = new Uint16Array(bytes(i).buffer),
    // del modelo al mundo, igual que en el shader
    ky = E * e * (0.88 + 0.3 * ((am * 7) % 1)),
    kx = E * e,
    yc = corteDeA(r),
    H = clamp(r * 0.95, 0.15, 0.5),
    base = [-0.02, 0.05, 0.11, 0.15, 0.18, 0.21, 0.25, 0.31, 0.38].map(y => y / ky), // para poder talar también el tocón
    P_ = [];
  for (let k = 0; k < D.byteLength; k += 20) {
    const p = [];
    for (let j = 0; j < 4; j++) p.push(Math.max(-1, D.getInt16(k + j * 2, true) / 32767));
    for (let j = 0; j < 2; j++) p.push(D.getUint16(k + 8 + j * 2, true) / 65535);
    for (let j = 0; j < 4; j++) p.push(Math.max(-1, D.getInt8(k + 12 + j) / 127));
    for (let j = 0; j < 4; j++) p.push(D.getUint8(k + 16 + j) / 255);
    P_.push(p);
  }
  const planos = [-1, -0.8, -0.62, -0.45, -0.3, -0.17, -0.07, 0, 0.07, 0.17, 0.3, 0.45, 0.62, 0.8, 1].map(k => (yc + H * k) / ky),
    todos = base.filter(y => y < planos[0] - 0.02 / ky).concat(planos),
    U = todos.length,
    entre = (a, b, k) => a.map((n, j) => n + (b[j] - n) * k),
    hoja = p => !(p[4] > 0.495 && p[5] > 0.495),
    abajo = [],
    arriba = [],
    // el medio del tronco en el corte y en las puntas de la herida: los hay torcidos
    medio = y => {
      let x = 0,
        z = 0,
        n = 0,
        R = 0;
      const l = [];
      for (let k = 0; k < I.length; k += 3)
        for (let j = 0; j < 3; j++) {
          const a = P_[I[k + j]],
            b = P_[I[k + ((j + 1) % 3)]];
          if (hoja(a) || a[1] > y === b[1] > y) continue;
          const c = entre(a, b, (y - a[1]) / (b[1] - a[1]));
          if (Math.hypot(c[0], c[2]) * kx < r * 1.9) l.push(c);
        }
      for (const c of l) ((x += c[0]), (z += c[2]), n++);
      if (!n) return [0, 0, r / kx];
      ((x /= n), (z /= n));
      for (const c of l) R += Math.hypot(c[0] - x, c[2] - z) / n;
      return [x, z, R];
    },
    C0 = medio(planos[7]),
    C1 = medio(planos[0]),
    C2 = medio(planos[14]),
    pone = (a, b, c) => {
      const m = (a[1] + b[1] + c[1]) / 3;
      (m < planos[7] && !hoja(a) ? abajo : arriba).push(...a, ...b, ...c);
    },
    // los lados largos se parten al medio, así la herida queda redonda y despareja
    fino = (a, b, c, n) => {
      const L = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]) * kx > 0.1,
        [x, y, z] = [L(a, b), L(b, c), L(c, a)];
      if (!n || !(x || y || z)) return pone(a, b, c);
      const M = (p, q) => entre(p, q, 0.5),
        ab = x && M(a, b),
        bc = y && M(b, c),
        ca = z && M(c, a);
      if (x && y && z) return (fino(a, ab, ca, n - 1), fino(ab, b, bc, n - 1), fino(ca, bc, c, n - 1), fino(ab, bc, ca, n - 1));
      if (x && y) return (fino(a, ab, c, n - 1), fino(ab, bc, c, n - 1), fino(ab, b, bc, n - 1));
      if (y && z) return (fino(b, bc, a, n - 1), fino(bc, ca, a, n - 1), fino(bc, c, ca, n - 1));
      if (z && x) return (fino(c, ca, b, n - 1), fino(ca, ab, b, n - 1), fino(ca, a, ab, n - 1));
      if (x) return (fino(a, ab, c, n - 1), fino(ab, b, c, n - 1));
      if (y) return (fino(b, bc, a, n - 1), fino(bc, c, a, n - 1));
      return (fino(c, ca, b, n - 1), fino(ca, a, b, n - 1));
    };
  for (let k = 0; k < I.length; k += 3) {
    const T3 = [P_[I[k]], P_[I[k + 1]], P_[I[k + 2]]],
      y0 = Math.min(T3[0][1], T3[1][1], T3[2][1]),
      y1 = Math.max(T3[0][1], T3[1][1], T3[2][1]);
    if (y0 >= planos[14] || y1 <= todos[0] || hoja(T3[0]) || Math.min(...T3.map(p => Math.hypot(p[0], p[2]) * kx)) > r * 2.5) {
      pone(...T3);
      continue;
    }
    let resto = T3;
    for (let s = 0; s <= U && resto.length > 2; s++) {
      // lo que queda abajo de este plano sale, y se sigue con lo de arriba
      if (s === U) {
        for (let j = 1; j + 1 < resto.length; j++) pone(resto[0], resto[j], resto[j + 1]);
        break;
      }
      const ab = [],
        ar = [];
      for (let j = 0; j < resto.length; j++) {
        const a = resto[j],
          b = resto[(j + 1) % resto.length],
          A = a[1] - todos[s],
          B = b[1] - todos[s];
        if (A <= 1e-7) ab.push(a);
        if (A >= -1e-7) ar.push(a);
        if ((A < -1e-7 && B > 1e-7) || (A > 1e-7 && B < -1e-7)) {
          // siempre de la misma punta a la otra: si no, los vecinos no coinciden y queda una rendija
          const c = A < B ? entre(a, b, A / (A - B)) : entre(b, a, B / (B - A));
          c[1] = todos[s];
          (ab.push(c), ar.push(c));
        }
      }
      for (let j = 1; j + 1 < ab.length; j++) s ? fino(ab[0], ab[j], ab[j + 1], 2) : pone(ab[0], ab[j], ab[j + 1]);
      resto = ar;
    }
  }
  const va = gl.createVertexArray(),
    b0 = gl.createBuffer(),
    b = gl.createBuffer();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, b0);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(abajo.concat(arriba)), gl.STATIC_DRAW);
  for (const [k, n, o] of TAJ_C) (gl.enableVertexAttribArray(k), gl.vertexAttribPointer(k, n, gl.FLOAT, false, 56, o * 4));
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  for (const [k, o] of [[3, 0], [4, 16]]) (gl.enableVertexAttribArray(k), gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, o), gl.vertexAttribDivisor(k, 1));
  gl.bindVertexArray(null);
  const s = Math.sin(g),
    c = Math.cos(g),
    lean = inclinar(f, g, 0),
    al = ([x, z], y) => [kx * (x * c + z * s) + s * lean * y, kx * (z * c - x * s) - c * lean * y],
    m = al(C0, yc),
    p0 = al(C1, yc - H),
    p1 = al(C2, yc + H);
  t = { v: va, b, b0, abajo: abajo.length / 14, total: (abajo.length + arriba.length) / 14, E, yc, H, R: Math.max(0.06, C0[2] * kx), c: [m[0], m[1], (p1[0] - p0[0]) / (2 * H), (p1[1] - p0[1]) / (2 * H)], ma: MADERAS[especieDe(f, q[1], q[2])][3].match(/\w\w/g).map(h => parseInt(h, 16) / 255), t: 0 };
  TAJOS.set(q[9], t);
  return t;
}
// que: 0 el árbol entero, 1 lo de abajo, 2 lo de arriba. d: de qué lado se pegó
function unTajo(u, q, r, k, d, que, c, k2 = 0) {
  const t = tajoDe(q, r),
    [f, x, z, e, g, cl, am] = q;
  gl.bindVertexArray(t.v);
  gl.uniform1f(u.uE, t.E);
  gl.uniform4f(u.uTj, t.yc, t.H * (0.45 + 0.55 * Math.min(1, k)), k, t.R);
  gl.uniform3f(u.uT2, 0.18, 0.2, k2);
  gl.uniform4f(u.uTc, ...t.c);
  gl.uniform2f(u.uTd, Math.sin(d), Math.cos(d));
  gl.uniform3f(u.uMa, ...t.ma);
  gl.uniform4f(u.uCa, c ? c.dx : 0, c ? c.dz : 0, c ? Math.sin(c.th) : 0, c ? Math.cos(c.th) : 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, t.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x - WR.x, inclinar(f, g, 0), z - WR.z, e, Math.sin(g), Math.cos(g), cl + (c ? Math.round(c.quita * 20) * 4 : 0), am]), gl.STREAM_DRAW);
  const a = que === 2 ? t.abajo : 0;
  gl.drawArraysInstanced(gl.TRIANGLES, a, (que === 1 ? t.abajo : t.total) - a, 1);
}
// lo llama el pase del bosque, con la imagen de los árboles ya puesta
function dibujarTajos(v, ver) {
  if (!HERIDOS.size && !CAEN_A.length && !TOCONES.size) return;
  const { p, u } = P_TAJO,
    ex = v.eye[0] + WR.x,
    ez = v.eye[2] + WR.z;
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1f(u.uT, v.t % 1000);
  gl.uniform1f(u.uVer, ver);
  gl.uniform1f(u.uAi, 1 - 0.62 * suaveR(25, 100, v.eye[1] - AGUA.relieve(ex, ez)));
  gl.uniform1f(u.uFp, CAM.c < 0.75 ? 1 : 0);
  gl.uniform2f(u.uWr, WR.x % 4096, WR.z % 4096);
  gl.uniform1i(u.uIm, 14);
  for (const H of HERIDOS.values()) if (Math.hypot(H.q[1] - ex, H.q[2] - ez) < 60) unTajo(u, H.q, H.r, H.k, H.g, 0);
  for (const c of CAEN_A) if (c.quita < 1) unTajo(u, c.q, c.r, c.k, c.lado, 2, c);
  for (const t of TOCONES.values()) if ((t.x - ex) * v.F[0] + (t.z - ez) * v.F[2] > -3) unTajo(u, t.q, t.r, t.k, t.lado, 1, null, t.k2);
}
// las astillas que van quedando en el piso, más del lado de donde se pega
const mallaAstillas = (e, r, k) =>
  malla('astillas' + e + Math.round(r * 10) + '-' + k, () => {
    const puntos = [],
      colores = [],
      az = i => Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1,
      base = MADERAS[e][3].match(/\w\w/g).map(h => parseInt(h, 16)),
      R = Math.round(r * 10) / 10;
    for (let i = 0; i < k * 11; i++) {
      const a = (az(i) + az(i + 50) - 1) * 2.1,
        d = R * 1.15 + 0.06 + az(i + 90) ** 1.5 * 0.95,
        g = az(i + 130) * 6.3,
        l = 0.025 + az(i + 170) * 0.05,
        w = l * (0.35 + 0.35 * az(i + 210)),
        y = 0.012 + az(i + 250) * 0.012,
        s = (az(i + 290) - 0.5) * 0.03,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d,
        p = (u, v, h) => [x + u * Math.cos(g) - v * Math.sin(g), y + h, z + u * Math.sin(g) + v * Math.cos(g)],
        A = p(-l, -w * 0.6, 0),
        B = p(l * 0.8, -w, s),
        C_ = p(l, w * 0.7, s + 0.012),
        D = p(-l * 0.7, w, 0.012),
        t = 0.78 + az(i + 330) * 0.28,
        col = '#' + base.map(c => Math.min(255, Math.round(c * t)).toString(16).padStart(2, '0')).join('');
      puntos.push(...A, ...C_, ...B, ...A, ...D, ...C_);
      colores.push(col, col);
    }
    return conColores({ puntos, colores });
  });
function ponerAstillas(o, k) {
  if (o.ka === k) return;
  o.ka = k;
  o.ast?.quitar();
  const [, x, z] = o.q,
    X = AGUA.relieve(x + 0.7, z) - AGUA.relieve(x - 0.7, z),
    Z = AGUA.relieve(x, z + 0.7) - AGUA.relieve(x, z - 0.7),
    s = Math.sin(o.lado),
    c = Math.cos(o.lado);
  // acostadas como está el suelo
  o.ast = MOTOR.cosa({ malla: mallaAstillas(especieDe(o.q[0], x, z), o.r, k), sombra: false, x, y: o.q[7] + 0.01, z, giro: o.lado, cabeceo: -Math.atan((X * s + Z * c) / 1.4), vuelco: Math.atan((X * c - Z * s) / 1.4) });
}
// el hacha: el mango va para arriba, y el filo mira a +z
/*HACHA*/
const mallaHacha = () => malla('hacha', () => conColores({ puntos: HACHA_M.t.flatMap(i => HACHA_M.v[i]), colores: HACHA_M.k.map(k => HACHA_M.c[k]) }));
const FOTO_HACHA = (() => {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = 160;
  c.height = 120;
  g.translate(80, 62);
  g.rotate(0.8);
  g.lineCap = 'round';
  for (const [w, col] of [[10, '#7d5328'], [7, '#b07c47']]) ((g.strokeStyle = col), (g.lineWidth = w), g.beginPath(), g.moveTo(0, 58), g.quadraticCurveTo(-4, 10, 0, -50), g.stroke());
  g.fillStyle = '#5f666b';
  g.beginPath();
  g.moveTo(-12, -52), g.lineTo(12, -52), g.quadraticCurveTo(24, -56, 34, -64), g.quadraticCurveTo(40, -42, 34, -20), g.quadraticCurveTo(24, -30, 12, -33), g.lineTo(-12, -33), g.closePath(), g.fill();
  g.strokeStyle = '#dfe5e7';
  g.lineWidth = 4;
  g.beginPath(), g.moveTo(34, -62), g.quadraticCurveTo(39, -42, 34, -22), g.stroke();
  return c.toDataURL();
})();
// ---------- las cosas ----------
for (const [id, nombre] of [['hacha', 'Hacha'], ['troncos', 'Troncos']]) mueble({ id, nombre, pasa: true, caja: id === 'hacha' ? [-0.12, 0.12, 0, 0.1, -0.4, 0.5] : [-0.35, 0.35, 0, 0.45, -0.52, 0.52], usos: [id === 'hacha' ? AGARRAR[0] : { texto: m => textoTroncos(m), hacer: m => usarTroncos(m) }] });
PARTES['progresion:hacha'] = () => [[mallaHacha(), 0, 0.03, -0.22, 0, Math.PI / 2 - 0.04]];
PARTES['progresion:troncos'] = m => {
  const s = maderaDe(m.clave);
  if (!s || !maderaLista) return [null];
  // acostados como está el suelo
  const e = 0.45,
    dx = Math.sin(m.giro) * e,
    dz = Math.cos(m.giro) * e,
    h = AGUA.piso(m.x, m.z);
  let c = 0;
  if (Math.abs(h - m.y) < 0.3) c = -Math.atan((AGUA.piso(m.x + dx, m.z + dz) - AGUA.piso(m.x - dx, m.z - dz)) / (2 * e));
  return [[mallaTroncos(s), 0, -0.02, 0, 0, c]];
};
window.PESCA.llevar('hacha', { mueble: 'progresion:hacha', nombre: 'Hacha', usa: 2, foto: FOTO_HACHA?.src || FOTO_HACHA, radio: 0.3, enMano: () => ({ mover() {}, quitar() {} }) }); // la dibuja moverHachas
// si el montón va en la batea de alguien, y no en la mano
const conC = k => JUG.some(j => (MANOS.get(j) || [])[0]?.[0] === 'carretilla' && MANOS.get(j)[1]?.[1] === k);
window.PESCA.llevar('troncos', {
  mueble: 'progresion:troncos',
  nombre: 'Troncos',
  afuera: true,
  radio: 0.4,
  enMano(k) {
    let c = null,
      de = '';
    return {
      mover(x, y, z, giro) {
        const s = maderaDe(k);
        if (!maderaLista || !s) return;
        if (de !== s) (c?.quitar(), (c = MOTOR.cosa({ malla: mallaTroncos(s, !conC(k) ? 1 : s.length > 8 ? 4 : 3), sombra: false })), (de = s));
        // en primera persona cuelgan más abajo, para que dejen ver
        Object.assign(c, { x, y: y - (conC(k) ? 0.06 : 0.02 + (s.length - 1) * (manos().some(q => q && q[1] === k) && CAM.c < 0.75 ? 0.235 : 0.1)), z, giro });
      },
      quitar: () => c?.quitar(),
    };
  },
});
VALE.troncos = 4;
PRECIOS['progresion:hacha'] = 150;
DE_MANO['progresion:hacha'] = 'hacha';
QUE_HACE['progresion:hacha'] = 'Para talar. Con el hacha en la mano y la otra libre, apuntale a un árbol. Los troncos se venden al lado del baúl o de un contenedor, y también sirven para el fuego. ';
DIBUJADAS.set('progresion:hacha', FOTO_HACHA);
// ---------- agarrar, apilar y cargar ----------
function textoTroncos(m) {
  const s = maderaDe(m.clave),
    i = enManoT();
  if (!s) return '';
  if (conCarro()) {
    const l = manos()[1];
    if (l && l[0] !== 'troncos') return 'Bajá primero lo que llevás en la carretilla';
    return l && maderaDe(l[1]).length >= EN_CARRO ? 'La carretilla está llena' : 'Cargar en la carretilla';
  }
  if (i !== undefined && (manoTronco() === undefined || agachado())) return s.length + maderaDe(manos()[i][1]).length > EN_PILA ? 'No entran más' : 'Apilar';
  return manoTronco() !== undefined ? 'Agarrar uno de ' + MADERAS[s.at(-1)][0] : 'Tenés las manos ocupadas';
}
// pasa n troncos de un montón a otro. Quien lo hace saca el mueble si quedó vacío
PEDIDOS.pasaT = (de, a, n) => {
  const s = CUENTA.tro[de];
  if (typeof s !== 'string' || typeof a !== 'string' || !/^m\|[a-z0-9]{4,24}$/.test(a) || !(n > 0)) return;
  const v = s.slice(-n),
    q = s.slice(0, -n);
  CUENTA.tro[a] = ((CUENTA.tro[a] || '') + v).slice(0, 60);
  if (q) CUENTA.tro[de] = q;
  else delete CUENTA.tro[de];
};
PEDIDOS.quemaT = k => void (typeof k === 'string' && delete CUENTA.tro[k]);
function usarTroncos(m) {
  const s = maderaDe(m.clave),
    h = manos().slice();
  if (!s) return;
  const sacar = n => {
    if (n >= s.length) C.cambiar([[m.clave, null]]);
    T.mirarMuebles();
    miraT = 0;
  };
  if (conCarro()) {
    const l = h[1];
    if (l && l[0] !== 'troncos') return suena('sordo', 0.5);
    const n = Math.min(s.length, EN_CARRO - (l ? maderaDe(l[1]).length : 0));
    if (n <= 0) return suena('sordo', 0.5);
    const k = l ? l[1] : claveNueva();
    pedir('pasaT', m.clave, k, n);
    sacar(n);
    if (!l) T.cambiarManos(casa, [h[0], ['troncos', k]]);
    for (let i = 0; i < Math.min(n, 5); i++) suena('madera', 0.9, i * 0.11);
    return;
  }
  const i = enManoT(),
    d = manoTronco();
  if (i !== undefined && (d === undefined || agachado())) {
    const n = maderaDe(h[i][1]).length;
    if (s.length + n > EN_PILA) return suena('sordo', 0.5);
    pedir('pasaT', h[i][1], m.clave, 60);
    h[i] = 0;
    T.cambiarManos(casa, h);
    miraT = 0;
    for (let k = 0; k < n; k++) (suena('madera', 0.9, k * 0.11), suena('sordo', 0.5, k * 0.11));
    return;
  }
  if (d === undefined) return suena('sordo', 0.5);
  const k = h[d] ? h[d][1] : claveNueva();
  pedir('pasaT', m.clave, k, 1);
  sacar(1);
  if (!h[d]) ((h[d] = ['troncos', k]), T.cambiarManos(casa, [h[0] || 0, h[1] || 0]));
  suena('mano', 0.5);
  suena('madera', 0.6);
}
// al costado de un baúl o contenedor, a la vista (pedido el 27/12/2026: atrás el baúl los tapaba): ahí los junta la camioneta.
// Cualquiera de los dos lados. Si hay una carpa, una pared o lo que sea, se busca más allá, y recién al final atrás o adelante. [x, z] desde el medio del mueble
const COSTADOS = (b, que) => {
  const w = b.caja[1] + 0.5,
    f = que === 'troncos' ? [-w - 0.1, w + 0.1] : que === 'hallado' ? [w, -w] : [w + 0.9, -w - 1.15, w + 0.2, -w - 0.2],
    l = f.map(x => [x, 0]);
  for (const e of [0.9, 1.8]) for (const x of f) l.push([x + Math.sign(x) * e, 0]);
  for (const z of [-1.3, 1.3, -2.4]) for (const x of [...f, 0]) if (x || z < 0) l.push([x, z]);
  return l;
};
// ¿entra algo de ese radio ahí, sin meterse en un mueble ni en una pared? Devuelve la altura del piso, o null. salvo: los muebles que no molestan
function huecoAl(b, x, z, r, salvo) {
  const y = b.nivel ? C.suelo(x, z, b.y + 0.3) : AGUA.piso(x, z);
  if (!(Math.abs(y - b.y) < 0.6) || (!b.nivel && y < AGUA.nivel + 0.05)) return null;
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * 6.2832,
      R = i < 8 ? r : 0;
    for (const h of [0.25, 1]) if (CONSTRUIR.solido(x + Math.cos(a) * R, y + h, z + Math.sin(a) * R)) return null;
  }
  // del otro lado de una pared tampoco
  const L = Math.hypot(x - b.x, z - b.z);
  if (CONSTRUIR.hayPared([b.x, b.y + 0.4, b.z], [(x - b.x) / L, 0, (z - b.z) / L], L + r) !== null) return null;
  for (const m of C.muebles()) {
    if (m.clave === b.clave || salvo?.(m) || Math.abs(m.y - y) > 2.5) continue;
    const dx = x - m.x,
      dz = z - m.z;
    if (Math.hypot(dx, dz) > 8) continue;
    // la distancia a su caja, girada como está
    const S = Math.sin(m.giro),
      K = Math.cos(m.giro),
      u = dx * K - dz * S,
      w = dx * S + dz * K,
      q = m.caja || [-0.3, 0.3, 0, 1, -0.3, 0.3];
    if (m.y + q[3] < y + 0.02 || m.y + q[2] > y + 1) continue;
    if (Math.hypot(Math.max(q[0] - u, 0, u - q[1]), Math.max(q[4] - w, 0, w - q[5])) < r) return null;
  }
  return y;
}
function lugarMadera(b, n, que = 'progresion:troncos') {
  const cerca = C.muebles().filter(m => m.mueble === que && Math.hypot(m.x - b.x, m.z - b.z) < MADERA_CERCA - 1.5 && maderaDe(m.clave).length + n <= EN_PILA);
  if (cerca.length) return { m: cerca[0] };
  for (const [u, w] of COSTADOS(b, que.slice(11))) {
    const [x, , z] = alMundo(b, u, 0, w),
      y = huecoAl(b, x, z, 0.4);
    if (y !== null) return { x, y, z };
  }
  return null;
}
// los atados de ramas de la orilla: de a uno, en filas de tres, una arriba de la otra. Devuelve el primer lugar libre
const VALE_RAMAS = 10; // pedido el 27/12/2026
function lugarRamas(b) {
  const M = C.muebles(),
    atado = m => m.mueble === 'progresion:atado';
  for (const [u, w] of COSTADOS(b, 'atado')) {
    const [x0, , z0] = alMundo(b, u, 0, w),
      y0 = huecoAl(b, x0, z0, 0.38, atado);
    if (y0 === null) continue;
    for (let i = 0; i < 24; i++) {
      const [x, , z] = alMundo(b, u, 0, w + ((i % 3) - 1) * 0.26),
        y = (b.nivel ? y0 : AGUA.piso(x, z)) + Math.floor(i / 3) * 0.13;
      if (!M.some(m => atado(m) && Math.hypot(m.x - x, m.z - z) < 0.13 && Math.abs(m.y - y) < 0.06)) return { x, y, z };
    }
  }
  return null;
}
// frente al baúl o a un contenedor, con algo que se vende en la mano: el cartel dice cuánto pagan (pedido el 27/12/2026). Agachado, se abre
C.blancos.push(r => {
  if (agachado() || casa.paso) return null;
  const i = [1, 0].find(k => valeMano(manos()[k]) > 0);
  if (i === undefined) return null;
  const h = Math.hypot(r.F[0], r.F[2]) || 1,
    b = C.muebles()
      .filter(esBaul)
      .map(m => [Math.hypot(m.x - r.x, m.z - r.z), m])
      .filter(([d, m]) => d < 3 && ((m.x - r.x) * r.F[0] + (m.z - r.z) * r.F[2]) / (h * (d || 1)) > 0.6 && Math.abs(m.y - r.y) < 1.5)
      .sort((a, c) => a[0] - c[0])[0];
  if (!b) return null;
  const q = manos()[i],
    que = q[0],
    pesca = que === 'pez' || que === 'balde' || que === 'carretilla',
    no = pesca && T.porQueNo(b[1], q),
    s = que === 'troncos' || que === 'hallado' ? maderaDe(q[1]) : 'x',
    n = pesca && que !== 'pez' ? window.PESCA.adentro(q[1]).length : 1;
  return {
    t: Math.max(0.2, Math.min(b[0], r.tapa - 0.1)),
    margen: 9,
    texto: no || 'Vender por ' + valeMano(q).toLocaleString('es-AR'),
    nombre: que === 'troncos' ? nombreMadera(s) : que === 'hallado' ? nombreHallado(s) : que === 'atado' ? 'Atado de ramas' : que === 'pez' ? T.nombrePieza(q[2]).replace(/^./, c => c.toUpperCase()) : n + (n > 1 ? ' pescados' : ' pescado'),
    hacer() {
      if (no) return suena('sordo', 0.5);
      if (pesca) return void T.guardarDeMano(b[1], i);
      const l = que === 'atado' ? lugarRamas(b[1]) : lugarMadera(b[1], s.length, 'progresion:' + que),
        h = manos().slice(),
        k = q[1];
      if (!l) return aviso('No hay lugar al lado para dejarlo', 2500);
      if (l.m) pedir('pasaT', k, l.m.clave, 60);
      else if (C.cambiar([[k, ['progresion:' + que, b[1].nivel, num(l.x), +l.y.toFixed(3), num(l.z), (Math.round(b[1].giro / (Math.PI / 4)) + 8) % 8, 0, 0, 0]]]) === false) return aviso('Acá no se puede', 2500);
      h[i] = 0;
      T.cambiarManos(casa, h);
      T.mirarMuebles();
      miraT = 0;
      if (que === 'hallado') return suena('loza', 0.5);
      for (let n = 0; n < Math.min(5, s.length); n++) (suena('madera', 0.9, n * 0.12), suena('sordo', 0.5, n * 0.12));
    },
  };
});
// al soltar la carretilla, la carga no se puede tener en una mano: queda en el piso
MOTOR.cuando('cuadro', () => {
  const i = enManoT();
  if (i !== undefined && !conCarro() && maderaDe(manos()[i][1]).length > EN_MANO && !casa.paso && !AGUA.nada(casa)) {
    const h = manos().slice(),
      [, k] = h[i],
      x = casa.P.x + casa.WR.x + Math.cos(casa.P.yaw) * 1.15,
      z = casa.P.z + casa.WR.z + Math.sin(casa.P.yaw) * 1.15,
      y = casa.P.g || 0;
    if (C.cambiar([[k, ['progresion:troncos', Math.max(0, Math.round(y / 3)), num(x), +(Math.abs(AGUA.piso(x, z) - y) < 0.8 ? AGUA.piso(x, z) : y).toFixed(3), num(z), ((Math.round(-casa.P.yaw / (Math.PI / 4)) % 8) + 8) % 8, 0, 0, 0]]]) === false) return;
    h[i] = 0;
    T.cambiarManos(casa, h);
    T.mirarMuebles();
    miraT = 0;
    for (let n = 0; n < 4; n++) (suena('madera', 0.9, n * 0.1), suena('sordo', 0.5, n * 0.1));
  }
});
// lo que se lleva la camioneta: los montones que haya al lado de lo que carga. Lo usa vender()
function maderaDeLosDe(b) {
  let n = 0,
    c = 0;
  const ops = [];
  for (const m of C.muebles()) {
    if (Math.hypot(m.x - b.x, m.z - b.z) > MADERA_CERCA) continue;
    if (m.mueble === 'progresion:atado') {
      n++;
      c += VALE_RAMAS;
      ops.push([m.clave, null]);
    }
    if (m.mueble !== 'progresion:troncos' && m.mueble !== 'progresion:hallado') continue;
    const s = maderaDe(m.clave);
    n += s.length;
    c += valeMadera(s);
    delete CUENTA.tro[m.clave];
    ops.push([m.clave, null]);
  }
  if (ops.length) C.cambiar(ops);
  return [n, c];
}
// al mover un baúl o contenedor con Construir, lo que se vende y está al lado va con él (29/12/2026, pedido por él: lo corría para talar más cerca, y los
// troncos que ya había dejado quedaban lejos). Lo que tiene otro baúl a mano se queda: la camioneta se lo lleva igual
C.alMover = (b, v, giro) => {
  if (!esBaul(b)) return [];
  const M = C.muebles(),
    cerca = (m, q) => Math.hypot(m.x - q.x, m.z - q.z) <= MADERA_CERCA,
    otros = M.filter(m => m.clave !== b.clave && esBaul(m)),
    van = M.filter(m => /^progresion:(troncos|hallado|atado)$/.test(m.mueble) && !/^m\|h.$/.test(m.clave) && cerca(m, b) && !otros.some(o => cerca(m, o))).sort((p, q) => p.y - q.y),
    claves = new Set(van.map(m => m.clave)),
    salvo = m => claves.has(m.clave),
    n = { ...b, nivel: v[1], x: v[2], y: v[3], z: v[4], giro },
    datos = new Map(van.length ? JSON.parse(C.exportar()) : []),
    piso = (q, x, z) => (q.nivel ? q.y : AGUA.piso(x, z)),
    S = Math.sin(giro - b.giro),
    K = Math.cos(giro - b.giro),
    puestos = [],
    ops = [];
  for (const m of van) {
    const d = datos.get(m.clave)?.slice();
    if (!d) continue;
    const dx = m.x - b.x,
      dz = m.z - b.z,
      alto = Math.max(0, m.y - piso(b, m.x, m.z)),
      libre = (x, z) => !puestos.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.7);
    let x = n.x + dx * K + dz * S,
      z = n.z - dx * S + dz * K,
      y = huecoAl(n, x, z, 0.35, salvo),
      h = alto;
    // si ahí hay algo, o es agua, al costado como cuando se deja a mano
    if (y === null)
      for (const [u, w] of COSTADOS(n, m.mueble.slice(11))) {
        const [a, , c] = alMundo(n, u, 0, w),
          q = libre(a, c) ? huecoAl(n, a, c, 0.35, salvo) : null;
        if (q === null) continue;
        [x, y, z, h] = [a, q, c, 0];
        break;
      }
    if (y === null) y = piso(n, x, z);
    puestos.push([x, z]);
    d[1] = n.nivel;
    [d[2], d[3], d[4]] = [num(x), +(y + h).toFixed(3), num(z)];
    d[5] = (((d[5] + Math.round((giro - b.giro) / (Math.PI / 4))) % 8) + 8) % 8;
    ops.push([m.clave, d]);
  }
  return ops;
};
// ---------- los ruidos ----------
// el golpe del hacha, la madera que cruje cuando empieza a ceder, y el árbol contra el suelo
const RUIDOS_T = {};
function ruidoT(que, v, cuando = 0) {
  if (!(v > 0.01)) return;
  try {
    const a = MOTOR.audio(),
      sr = a.sampleRate,
      az = () => Math.random() * 2 - 1;
    if (!RUIDOS_T[que]) {
      const d = new Float32Array(sr * { golpe: 0.5, cruje: 3.2, cae: 2.6, rama: 0.6, pico: 0.45, piedra: 1.1 }[que]),
        tono = (t0, f, k, dura) => {
          const i0 = Math.floor(t0 * sr);
          for (let i = 0; i + i0 < d.length && i < dura * 7 * sr; i++) d[i + i0] += Math.sin((6.283 * f * i) / sr) * k * Math.exp(-i / (dura * sr)) * Math.min(1, i / 40);
        },
        soplo = (t0, dura, corte, k, forma) => {
          const i0 = Math.floor(t0 * sr),
            n = dura * sr;
          let b = 0,
            c = 0;
          for (let i = 0; i < n && i + i0 < d.length; i++) {
            const g = 1 - Math.exp((-6.283 * corte) / sr);
            b += (az() - b) * g;
            c += (b - c) * g;
            d[i + i0] += c * k * forma(i / n);
          }
        };
      if (que === 'golpe') {
        for (const [f, k, s] of [[92, 0.7, 0.05], [168, 0.55, 0.045], [289, 0.4, 0.032], [476, 0.24, 0.02], [820, 0.13, 0.012]]) tono(0.001, f, k, s);
        soplo(0, 0.02, 5200, 1.6, t => (1 - t) ** 2);
        soplo(0.003, 0.09, 1300, 1.1, t => (1 - t) ** 2.5);
      } else if (que === 'cruje') {
        // chasquidos de fibras que se cortan, cada vez más seguidos
        for (let t = 0.05; t < 3; t += (0.03 + Math.random() * 0.3) * (1.1 - t * 0.3)) {
          const f = 240 + Math.random() * 900;
          tono(t, f, 0.2 + 0.25 * Math.random(), 0.006 + Math.random() * 0.014);
          soplo(t, 0.012 + Math.random() * 0.03, 2600, 0.8 * Math.random() + 0.3, q => (1 - q) ** 2);
        }
        let f = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / d.length;
          f += (6.283 * (62 + 26 * Math.sin(t * 9) + 9 * Math.sin(t * 61))) / sr;
          d[i] += Math.sign(Math.sin(f)) * Math.max(0, Math.sin(f * 0.5)) ** 8 * 0.1 * Math.sin(Math.PI * t);
        }
      } else if (que === 'pico') {
        // el hierro contra la piedra: un tintineo corto y el golpe seco
        for (const [f, k, s] of [[1730, 0.5, 0.035], [2890, 0.34, 0.026], [4410, 0.2, 0.016], [210, 0.5, 0.03]]) tono(0.001, f, k, s);
        soplo(0, 0.05, 3400, 1.5, t => (1 - t) ** 2.4);
      } else if (que === 'piedra') {
        // se parte, y los cascotes caen
        for (const [f, k, s] of [[74, 0.8, 0.09], [131, 0.6, 0.07], [263, 0.35, 0.04]]) tono(0.001, f, k, s);
        soplo(0, 0.3, 1500, 2.2, t => (1 - t) ** 2.2);
        for (let i = 0; i < 16; i++) {
          const t = 0.08 + Math.random() ** 1.4 * 0.8;
          (tono(t, 380 + Math.random() * 900, 0.2 * (1.1 - t), 0.008), soplo(t, 0.03, 2400, 0.8 * (1.1 - t), q => (1 - q) ** 2));
        }
      } else if (que === 'rama') {
        // dos o tres ramitas que se quiebran, y las hojas
        for (const t of [0.004, 0.06, 0.15]) {
          for (const [f, k] of [[610, 0.4], [1130, 0.3], [1870, 0.2]]) tono(t, f * (0.9 + Math.random() * 0.25), k * (1 - t * 3), 0.007);
          soplo(t, 0.03, 4200, 1.5 * (1 - t * 3), q => (1 - q) ** 2);
        }
        soplo(0, 0.5, 6500, 0.5, t => Math.min(1, t * 12) * (1 - t) ** 2 * (0.5 + 0.5 * Math.random()));
      } else {
        for (const [f, k, s] of [[38, 0.9, 0.16], [57, 0.7, 0.12], [83, 0.4, 0.08]]) tono(0.01, f, k, s);
        soplo(0, 0.5, 420, 3.4, t => (1 - t) ** 2.2);
        soplo(0, 1.5, 3800, 0.75, t => Math.min(1, t * 20) * (1 - t) ** 2.4 * (0.6 + 0.4 * Math.random()));
        tono(0.24, 47, 0.4, 0.1);
        for (let i = 0; i < 26; i++) soplo(0.02 + Math.random() ** 1.6 * 1.1, 0.01 + Math.random() * 0.03, 3000, 0.9 * Math.random(), q => (1 - q) ** 2);
      }
      const mx = d.reduce((m, q) => Math.max(m, Math.abs(q)), 0.01);
      for (let i = 0; i < d.length; i++) d[i] *= (0.85 / mx) * Math.min(1, (d.length - i) / 600);
      (RUIDOS_T[que] = a.createBuffer(1, d.length, sr)).copyToChannel(d, 0);
    }
    const s = a.createBufferSource(),
      g = a.createGain();
    s.buffer = RUIDOS_T[que];
    s.playbackRate.value = 0.92 + Math.random() * 0.14;
    g.gain.value = Math.min(1, v);
    s.connect(g).connect(a.destination);
    s.start(a.currentTime + cuando);
  } catch (_) {}
}
const oigo = (x, z, r) => clamp(1 - Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z) / r, 0, 1) ** 1.6;
// ---------- el árbol que se tiene adelante ----------
function arbolAdelante(j, lejos = 1.7) {
  const x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z,
    a = j === casa ? j.P.yaw : j.AC.by,
    L = BOS.C * BOS.T;
  let mejor = null;
  if (!MUNDO_P) return null;
  for (let i = Math.floor((x - 4) / L); i <= Math.floor((x + 4) / L); i++)
    for (let k = Math.floor((z - 4) / L); k <= Math.floor((z + 4) / L); k++)
      for (const q of (PARCELAS_B.get(i + ',' + k) || []).concat(PARCELAS_B.get(i + ',' + k)?.tocones || [])) {
        if (q[9] === undefined || q[9] > 1e8 || (TALADOS.has(q[9]) && creceA(q[9]) < 0.35 && !(TOCONES.get(q[9])?.k >= 1)) || !FORMAS_B[q[0]].tronco || Math.abs(q[1] - x) > 4 || Math.abs(q[2] - z) > 4) continue;
        const r = radioArbol(q),
          dx = q[1] - x,
          dz = q[2] - z,
          ad = dx * Math.sin(a) - dz * Math.cos(a),
          la = Math.abs(dx * Math.cos(a) + dz * Math.sin(a)),
          d = Math.hypot(dx, dz) - r;
        if (ad < 0 || la > r + 0.3 || d > lejos || Math.abs(q[7] - (j.P.g || 0)) > 1.6) continue;
        if (!mejor || d < mejor.d) mejor = { q, r, d, dx, dz, toc: TOCONES.get(q[9]) };
      }
  return mejor;
}
// ---------- los arbustos ----------
// (29/12/2026, pedido por él: que los arbustos y arbolitos que no dan tronco "den ramitas" y se rompan fácil, "por si no querés que estorbe").
// A mano o con el hacha. Dejan un atado de ramas y no vuelven a crecer: van en la misma lista que los árboles a los que se les sacó el tocón
const GOLPES_M = new Map(), // arbusto -> cuántos lleva
  altoMata = q => (ALTO_B[q[0]] % 100) * q[3],
  golpesMata = q => (altoMata(q) > 2.4 ? 2 : 1),
  esMata = id => id > 1e8 && id < 1e9; // de ahí para arriba son las rocas (57-mineria)
function matasCerca(x, z, r) {
  const L = BOS.C * BOS.T,
    s = [];
  if (MUNDO_P)
    for (let i = Math.floor((x - r) / L); i <= Math.floor((x + r) / L); i++)
      for (let k = Math.floor((z - r) / L); k <= Math.floor((z + r) / L); k++) for (const q of PARCELAS_B.get(i + ',' + k) || []) if (esMata(q[9]) && Math.hypot(q[1] - x, q[2] - z) < r) s.push(q);
  return s;
}
const hojasDe = (q, n) => MOTOR.chispas({ x: q[1], y: q[7] + altoMata(q) * 0.5, z: q[2], cuantas: n, disperso: 0.3 + altoMata(q) * 0.25, brilla: false, color: q[0] === 'pinito' ? [70, 100, 58] : [104, 128, 58], color2: [120, 92, 58], vel: 1.5, dir: [0, 0.8, 0], abre: 1, vida: 1.1, tam: 0.05, peso: 4, roce: 1.4 });
function golpeMata(q) {
  const n = (GOLPES_M.get(q[9]) || 0) + 1;
  if (n < golpesMata(q)) return (GOLPES_M.set(q[9], n), ruidoT('rama', 0.5), hojasDe(q, 10));
  GOLPES_M.delete(q[9]);
  pedir('mata', q[9], num(q[1]), num(q[2]));
}
PEDIDOS.mata = (id, x, z) => {
  if (![id, x, z].every(Number.isFinite) || !esMata(id) || TALADOS.has(id)) return;
  romperMata(id, x, z);
  if (visita()) return;
  enviar(['progresion-mata', id, x, z]);
  const y = AGUA.piso(x, z);
  C.cambiar([[claveNueva(), ['progresion:atado', Math.max(0, Math.round(y / 3)), num(x), +y.toFixed(3), num(z), Math.floor(Math.random() * 8), 0, 0, 0]]]);
};
MOTOR.mensaje('progresion-mata', m => visita() && m.slice(1, 4).every(Number.isFinite) && esMata(m[1]) && !TALADOS.has(m[1]) && romperMata(m[1], m[2], m[3]), { permiso: () => false });
function romperMata(id, x, z) {
  const q = matasCerca(x, z, 2).find(q => q[9] === id);
  TALADOS.set(id, DIA.n);
  SIN_TOC.add(id);
  if (q) (hojasDe(q, 26), ruidoT('rama', 0.9 * oigo(x, z, 40)));
  for (const p of PARCELAS_B.values()) if (p.todo.some(o => o[9] === id)) sacarObras(p);
}
C.blancos.push(r => {
  if (casa.paso || AGUA.nada(casa) || C.ocupado || CLIC_H || SOLO_H) return null;
  let m = null;
  for (const q of matasCerca(r.x, r.z, 2.3)) {
    const h = altoMata(q),
      R = Math.min(0.9, MATAS_R[q[0]] * q[3]),
      // el puntito, contra un cilindro: a lo ancho y a lo alto
      p = [q[1] - r.o[0], q[2] - r.o[2]],
      f = Math.hypot(r.F[0], r.F[2]) || 1e-6,
      a = (p[0] * r.F[0] + p[1] * r.F[2]) / (f * f),
      y = r.o[1] + r.F[1] * a - q[7];
    if (a <= r.desde || Math.abs(p[0] * r.F[2] - p[1] * r.F[0]) / f > R || y < -0.6 || y > h + 0.15 || Math.abs(q[7] - (casa.P.g || 0)) > 1.6 || a - R > r.tapa) continue;
    if (!m || a < m.a) m = { q, a };
  }
  return m && { t: Math.max(r.desde, Math.min(m.a, r.tapa - 0.05)), margen: 0, texto: 'Romper', nombre: m.q[0] === 'pinito' ? 'Pinito' : 'Arbusto', hacer: () => golpeMata(m.q) };
});
// el hacha también los corta, si no hay un árbol adelante
function hachaMata() {
  const x = P.x + WR.x,
    z = P.z + WR.z,
    q = matasCerca(x, z, 1.9)
      .filter(q => (q[1] - x) * Math.sin(P.yaw) - (q[2] - z) * Math.cos(P.yaw) > 0 && Math.abs((q[1] - x) * Math.cos(P.yaw) + (q[2] - z) * Math.sin(P.yaw)) < 0.7)
      .sort((a, b) => Math.hypot(a[1] - x, a[2] - z) - Math.hypot(b[1] - x, b[2] - z))[0];
  if (q) golpeMata(q);
  return !!q;
}
// ---------- los golpes ----------
const DURA_G = 0.85, // segundos por golpe
  PEGA = 0.6; // en qué parte del golpe llega el filo
const golpeDe = j => {
  let g = HA.get(j);
  if (!g) HA.set(j, (g = { t: 1, on: 0, k: 0, pego: true, dist: 1 }));
  return g;
};
let CLIC_H = false,
  SOLO_H = null; // con la E o el dedo sigue solo, hasta que cae o uno se mueve
const puedeTalar = () => tieneHacha(casa) !== undefined && !casa.paso && !AGUA.nada(casa) && !C.ocupado && !document.body.classList.contains('obra') && !MOTOR.menuAbierto?.() && !(AC.roll > 0),
  otraLibre = () => !manos()[tieneHacha(casa) ? 0 : 1];
addEventListener('pointerdown', e => e.pointerType === 'mouse' && e.button === 0 && document.pointerLockElement && puedeTalar() && otraLibre() && (CLIC_H = true), true);
addEventListener('pointerup', e => e.button === 0 && (CLIC_H = false), true);
addEventListener('blur', () => (CLIC_H = false));
C.blancos.push(r => {
  if (!puedeTalar() || SOLO_H || CLIC_H) return null;
  const a = arbolAdelante(casa);
  if (!a) return null;
  return {
    t: Math.min(1.5, r.tapa - 0.1),
    margen: 0.2,
    texto: otraLibre() ? 'Talar' : 'Necesitás la otra mano libre',
    nombre: a.toc ? 'Tocón' : MADERAS[especieDe(a.q[0], a.q[1], a.q[2])][0].replace(/^./, c => c.toUpperCase()),
    hacer() {
      if (!otraLibre()) return suena('sordo', 0.5);
      SOLO_H = { id: a.q[9], x: casa.P.x + casa.WR.x, z: casa.P.z + casa.WR.z };
    },
  };
});
// la E de nuevo, y para
MOTOR.tecla('KeyE', e => (SOLO_H && !(e && e.repeat) ? ((SOLO_H = null), 'alto') : undefined), 1);
MOTOR.cuando(
  'paso',
  dt => {
    const g = HA.get(casa);
    if (SOLO_H) {
      const a = arbolAdelante(casa, 2.2);
      if (!puedeTalar() || !otraLibre() || !a || a.q[9] !== SOLO_H.id || Math.hypot(P.vx || 0, P.vz || 0) > 1.4) SOLO_H = null;
    }
    if (tieneHacha(casa) === undefined) return void (CLIC_H = false);
    const quiere = (CLIC_H || SOLO_H) && puedeTalar() && otraLibre();
    if (quiere && (!g || g.t >= 1)) {
      const n = golpeDe(casa),
        a = arbolAdelante(casa, 2.2);
      n.t = 0;
      n.pego = false;
      n.a = a;
      n.dist = a ? clamp(a.d, 0.6, 1.25) : 1.1;
      enviar(['progresion-hacha', a ? a.q[9] : 0, num(n.dist)]);
    }
  },
  26.6,
);
// va antes de que Construir acomode los pies (25): lo que se mueve después, se deshace
MOTOR.cuando(
  'paso',
  dt => {
    const g = HA.get(casa);
    // se acomoda a la distancia justa: ni encima del tronco ni estirado
    if (g && g.a && !g.a.suelo && g.t < 1) {
      const { q, r } = g.a,
        dx = q[1] - P.x - WR.x,
        dz = q[2] - P.z - WR.z,
        d = Math.hypot(dx, dz) || 1,
        // a medida que se come el tronco, un pasito más cerca
        ideal = r + (g.a.toc ? 0.95 : Math.max(0.42, 0.76 - comido(g.a))),
        va = clamp(d - ideal, -1.3 * dt, 1.3 * dt);
      if (Math.abs(d - ideal) > 0.02) ((P.x += (dx / d) * va), (P.z += (dz / d) * va));
      g.dist = clamp(d - r, 0.6, 1.25);
      // y se pone de frente
      if (AC.L && Math.hypot(P.vx, P.vz) < 0.5) {
        const st = AC.L.body.state;
        st.heading += wrap(Math.PI - Math.atan2(dx, -dz) - st.facingOffset - st.heading) * (1 - Math.exp(-dt * 10));
      }
    }
  },
  24.2,
);
MOTOR.mensaje('progresion-hacha', (m, id) => {
  const j = porId(id);
  if (!j || j === casa || !Number.isFinite(m[1]) || !Number.isFinite(m[2])) return;
  const g = golpeDe(j);
  Object.assign(g, { t: 0, pego: false, dist: clamp(m[2], 0.6, 1.25), a: m[1] ? arbolPorId(m[1], j.P.x + j.WR.x, j.P.z + j.WR.z) : null });
});
function arbolPorId(id, x, z) {
  const L = BOS.C * BOS.T;
  for (let i = Math.floor((x - 9) / L); i <= Math.floor((x + 9) / L); i++)
    for (let k = Math.floor((z - 9) / L); k <= Math.floor((z + 9) / L); k++) {
      const l = PARCELAS_B.get(i + ',' + k),
        q = l && (l.find(q => q[9] === id) || l.tocones.find(q => q[9] === id));
      if (q) return { q, r: radioArbol(q), d: 1, dx: q[1] - x, dz: q[2] - z, toc: TOCONES.get(id) };
    }
  return null;
}
// cuánto se metió la herida del lado de quien corta, en metros
const comido = a => (a.toc ? Math.min(1, a.toc.k2 || 0) * a.r : Math.min(1, HERIDOS.get(a.q[9])?.k || 0) * a.r * 1.42);
// el filo llegó: astillas, ruido, la boca que se agranda, y si era el último, se cae
function pegar_(j, g) {
  g.pego = true;
  if (g.a?.roca) return pegaPico(j, g);
  if (g.a?.suelo) return pegaAzada(j, g);
  if (!g.a) return j === casa && !hachaMata() && T.ruido(0.16, 700, 0.05, 0.06);
  const { q, r } = g.a,
    e = especieDe(q[0], q[1], q[2]),
    x = j.P.x + j.WR.x,
    z = j.P.z + j.WR.z,
    d = Math.hypot(q[1] - x, q[2] - z) || 1,
    // pega del lado derecho de quien corta
    nx = (x - q[1]) / d,
    nz = (z - q[2]) / d,
    y = q[7] + (g.a.toc ? 0.2 : corteDeA(r)),
    v = oigo(q[1], q[2], 60);
  if (g.a.toc) {
    const t = g.a.toc;
    if (SIN_TOC.has(q[9])) return;
    t.n = (t.n || 0) + 1;
    ruidoT('golpe', 0.8 * v);
    saltan(q[1] + nx * r, y, q[2] + nz * r, nx, nz);
    if (j === casa && t.n >= golpesTocon(q)) (pedir('tocon', q[9], num(q[1]), num(q[2]), num(Math.atan2(nx, nz))), (SOLO_H = null));
    return;
  }
  let H = HERIDOS.get(q[9]);
  if (!H) HERIDOS.set(q[9], (H = { n: 0, k: 0, q, r, g: Math.atan2(nx, nz), lado: Math.atan2(nx, nz) }));
  H.n++;
  H.t = 0;
  ruidoT('golpe', 0.85 * v);
  saltan(q[1] + nx * r, y, q[2] + nz * r, nx, nz);
  // de vez en cuando cae alguna hoja
  if (Math.random() < 0.6) MOTOR.chispas({ x: q[1], y: q[7] + 3.4, z: q[2], cuantas: 3, disperso: 3, brilla: false, color: e === 'c' ? [190, 70, 35] : [96, 118, 52], vel: 0.4, dir: [0, -1, 0], abre: 0.9, vida: 2.4, tam: 0.05, peso: 1.1, roce: 1.6 });
  ponerAstillas(H, clamp(Math.ceil((H.n / golpesDe(q)) * 3), 1, 3));
  if (H.n === golpesDe(q) - 2) ruidoT('cruje', 0.35 * v);
  if (j === casa && H.n >= golpesDe(q)) {
    // para el otro lado de quien corta, y si hay pendiente, más bien para abajo
    const [gx, gz] = window.ESCALAR.cuesta(q[1], q[2], 3),
      a = Math.atan2(-nx - gx * 1.1 + (Math.random() - 0.5) * 0.3, -nz - gz * 1.1 + (Math.random() - 0.5) * 0.3);
    pedir('tala', q[9], num(q[1]), num(q[2]), num(a), num(H.g));
    SOLO_H = null;
  }
}
const saltan = (x, y, z, nx, nz) => MOTOR.chispas({ x, y, z, cuantas: 9, brilla: false, color: [225, 185, 130], color2: [190, 145, 95], vel: 2.4, dir: [nx * 0.8, 0.7, nz * 0.8], abre: 0.6, vida: 0.9, tam: 0.032, peso: 9 });
// el tocón: se afina por la base igual que el árbol, y cuando se suelta queda un tronco más. Ahí ya no vuelve a crecer
PEDIDOS.tocon = (id, x, z, a) => {
  if (![id, x, z, a].every(Number.isFinite) || !TALADOS.has(id) || SIN_TOC.has(id)) return;
  if (!visita()) {
    const A = arbolPorId(id, x, z);
    enviar(['progresion-sin', id]);
    if (A) unTronco(especieDe(...A.q), x + Math.sin(a + 0.9) * 0.35, z + Math.cos(a + 0.9) * 0.35, a + 1.2);
  }
  sacarTocon(id);
};
MOTOR.mensaje('progresion-sin', m => visita() && Number.isFinite(m[1]) && TALADOS.has(m[1]) && sacarTocon(m[1]), { permiso: () => false });
function sacarTocon(id) {
  const t = TOCONES.get(id);
  SIN_TOC.add(id);
  tocT = 0;
  if (t) ruidoT('golpe', 0.7 * oigo(t.x, t.z, 60));
  for (const p of PARCELAS_B.values()) if (p.todo.some(o => o[9] === id)) sacarObras(p);
}
function unTronco(e, X, Z, a) {
  const y = AGUA.piso(X, Z),
    k = claveNueva();
  CUENTA.tro[k] = e;
  C.cambiar([[k, ['progresion:troncos', Math.max(0, Math.round(y / 3)), num(X), +y.toFixed(3), num(Z), ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, 0, 0, 0]]]);
  contarCuenta();
  miraT = 0;
}
PEDIDOS.tala = (id, x, z, a, g = 0) => {
  if (![id, x, z, a, g].every(Number.isFinite) || faltaArbol(id)) return;
  // lo hace caer quien lo cortó en el momento, y los demás cuando avisa quien lleva la cuenta
  empezarCaida(id, x, z, a, !visita(), g);
  if (!visita()) enviar(['progresion-cae', id, x, z, a, g]);
};
MOTOR.mensaje('progresion-cae', m => visita() && m.slice(1, 6).every(Number.isFinite) && (faltaArbol(m[1]) || empezarCaida(m[1], m[2], m[3], m[4], false, m[5])), { permiso: () => false });
function empezarCaida(id, x, z, a, dueno, lado) {
  BOS.faltan = Math.max(BOS.faltan, 4);
  const L = BOS.C * BOS.T;
  parcelaB(Math.floor(x / L), Math.floor(z / L)); // por si quien lleva la cuenta está lejos y no la tenía
  const A = arbolPorId(id, x, z);
  const H = HERIDOS.get(id);
  TALADOS.set(id, DIA.n);
  LADO_TA.set(id, lado);
  H?.ast?.quitar();
  HERIDOS.delete(id);
  if (!A) return;
  const q = A.q.slice(),
    dx = Math.sin(a),
    dz = Math.cos(a),
    l = Math.min(12, altoArbol(q) * 0.7),
    h = corteDeA(A.r),
    // hasta dónde llega: acostado en el suelo que haya de ese lado
    fin = clamp(Math.PI / 2 - Math.atan2(AGUA.relieve(q[1] + dx * l, q[2] + dz * l) - q[7] - h + A.r * 0.6, l), 0.5, 2.3);
  CAEN_A.push({ id, q, r: A.r, e: especieDe(q[0], q[1], q[2]), dx, dz, a, h, th: 0.004, om: 0.05, fin, quita: 0, lado, k: H ? H.k : 0.8, t: 0, toco: 0, dueno, alto: altoArbol(q) });
  for (const p of PARCELAS_B.values()) if (p.todo.some(o => o[9] === id)) sacarObras(p);
  tocT = 0;
  verTocones(0); // ya mismo: si no, por un cuadro no está ni el árbol ni el tocón
  ruidoT('cruje', 0.9 * oigo(x, z, 90));
}
function moverCaidas(dt) {
  for (let i = CAEN_A.length - 1; i >= 0; i--) {
    const c = CAEN_A[i],
      [, x, z] = c.q;
    c.t += dt;
    // lo último que lo sostenía se corta, y recién ahí se empieza a ir
    c.k = Math.min(1.06, c.k + dt * 1.6);
    if (c.k < 1) continue;
    if (!c.toco || c.om) {
      // un palo parado que se va de costado: arranca lento y termina rápido. Los altos tardan más
      c.om += Math.sin(Math.max(c.th, 0.03)) * (34 / Math.max(6, c.alto)) * dt;
      c.th += c.om * dt;
      if (c.th >= c.fin) {
        c.th = c.fin;
        if (!c.toco) {
          c.toco = c.t;
          const v = oigo(x + c.dx * 6, z + c.dz * 6, 130);
          ruidoT('cae', v);
          for (let k = 1; k < 8; k++) {
            const d = (c.alto * k) / 8,
              X = x + c.dx * d,
              Z = z + c.dz * d,
              y = AGUA.relieve(X, Z) + 0.3;
            MOTOR.chispas({ x: X, y, z: Z, cuantas: 7, disperso: 2.2, brilla: false, color: [150, 128, 98], vel: 1.5, dir: [0, 1, 0], abre: 0.9, vida: 1.5, tam: 0.07, peso: 1.5, roce: 2 });
            if (k > 2) MOTOR.chispas({ x: X, y: y + 0.8, z: Z, cuantas: 12, disperso: 3.4, brilla: false, color: c.e === 'c' ? [196, 72, 34] : c.e === 'b' ? [150, 158, 62] : [86, 108, 50], vel: 1.6, dir: [0, 1, 0], abre: 1, vida: 2.6, tam: 0.06, peso: 1.6, roce: 1.7 });
          }
        }
        c.om = c.om > 0.25 ? -c.om * 0.13 : 0;
      }
    }
    // un ratito acostado, y después las ramas se deshacen y quedan los troncos
    const s = c.toco ? c.t - c.toco : 0;
    c.quita = clamp((s - 1.1) / 1.5, 0, 1);
    if (c.toco && !c.dejo && s > 2.35) {
      c.dejo = true;
      if (c.dueno) dejarTroncos(c);
    }
    if (s > 2.7) CAEN_A.splice(i, 1);
  }
}
function dejarTroncos(c) {
  const [, x, z] = c.q,
    n = troncosDe(c.q),
    ops = [];
  for (let i = 0; i < n; i++) {
    const d = 1.1 + i * 1.22,
      la = (Math.random() - 0.5) * 0.5,
      X = x + c.dx * d + c.dz * la,
      Z = z + c.dz * d - c.dx * la,
      y = AGUA.piso(X, Z),
      k = claveNueva();
    CUENTA.tro[k] = c.e;
    ops.push([k, ['progresion:troncos', Math.max(0, Math.round(y / 3)), num(X), +y.toFixed(3), num(Z), ((Math.round(c.a / (Math.PI / 4)) % 8) + 8) % 8, 0, 0, 0]]);
  }
  C.cambiar(ops);
  contarCuenta();
  miraT = 0;
}
// ---------- los tocones ----------
const TOCONES = new Map();
let tocT = 0;
function verTocones(dt) {
  for (const t of TOCONES.values()) {
    t.k = Math.min(1.06, t.k + dt * 1.6);
    t.k2 += (0.92 * Math.min(1, (t.n || 0) / golpesTocon(t.q)) - t.k2) * (1 - Math.exp(-dt * 13));
  }
  if ((tocT -= dt) > 0) return;
  tocT = 0.4;
  const hay = new Set(),
    x = casa.P.x + casa.WR.x,
    z = casa.P.z + casa.WR.z,
    L = BOS.C * BOS.T;
  if (MUNDO_P && TALADOS.size)
    for (let i = Math.floor((x - 90) / L); i <= Math.floor((x + 90) / L); i++)
      for (let k = Math.floor((z - 90) / L); k <= Math.floor((z + 90) / L); k++)
        for (const q of PARCELAS_B.get(i + ',' + k)?.tocones || []) {
          hay.add(q[9]);
          if (TOCONES.has(q[9])) continue;
          const r = radioArbol(q);
          const cae = CAEN_A.find(c => c.id === q[9]),
            t = { q, r, x: q[1], z: q[2], y: q[7], lado: LADO_TA.get(q[9]) || 0, k: cae ? cae.k : 1.06, k2: 0 };
          ponerAstillas(t, 3);
          TOCONES.set(q[9], t);
        }
  for (const [k, t] of TOCONES) if (!hay.has(k)) (t.ast.quitar(), TOCONES.delete(k));
  // las mallas que ya nadie usa
  for (const [k, t] of TAJOS) if ((t.t += 0.4) > 6 && !HERIDOS.has(k) && !TOCONES.has(k) && !CAEN_A.some(c => c.id === k)) (gl.deleteVertexArray(t.v), gl.deleteBuffer(t.b), gl.deleteBuffer(t.b0), TAJOS.delete(k));
}
MOTOR.cuando(
  'paso',
  () => {
    for (const t of TOCONES.values()) {
      const X = P.x + WR.x - t.x,
        Z = P.z + WR.z - t.z,
        d = Math.hypot(X, Z),
        r = t.r + 0.22;
      if (d >= r || (P.g || 0) + P.y > t.y + corteDeA(t.r) - 0.1 || d < 0.001) continue;
      P.x = t.x - WR.x + (X * r) / d;
      P.z = t.z - WR.z + (Z * r) / d;
    }
  },
  24,
);
// ---------- el cuerpo y el hacha ----------
// Rehecho el 27/12/2026 ("el movimiento era poco natural"). Todo en los ejes del cuerpo: x a la izquierda, y arriba, z adelante, desde
// los pies. Cada momento: [mango donde va la mano izquierda], [para dónde va el mango], [para dónde mira el filo], torso, dónde agarra la derecha.
// La llevada es la misma en primera y en tercera: adelante, a la derecha. El golpe no depende de para dónde se mira: el filo va al corte
const HACHA_P = {
    lleva: [[-0.25, 0.96, 0.3], [0.1, 0.84, 0.5], [0.12, -0.5, 0.84], 0, 0.02],
    lista: [[0.0, 0.98, 0.34], [-0.42, 0.62, 0.62], [0.5, -0.35, 0.72], -0.12, 0.16],
    atras: [[-0.13, 1.2, 0.2], [-0.62, 0.72, -0.3], [-0.05, 0.42, 0.9], -0.8, 0.33],
  },
  FILO_H = 0.3, // del mango al filo
  mezclaV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
  mezclaP = (a, b, k) => [mezclaV(a[0], b[0], k), norm(mezclaV(a[1], b[1], k)), norm(mezclaV(a[2], b[2], k)), a[3] + (b[3] - a[3]) * k, a[4] + (b[4] - a[4]) * k];
// el punto donde tiene que llegar el filo, en los ejes del cuerpo
function puntoH(j, g) {
  if (!g.a) return [0.02, 0.95, 1];
  if (g.a.suelo) {
    // la tierra que se está arando
    const [X, Y, Z] = g.a.suelo,
      a = j === casa && CAM.c < 0.75 ? j.P.yaw : j.AC.by,
      dx = X - j.P.x - j.WR.x,
      dz = Z - j.P.z - j.WR.z,
      l = clamp(Math.hypot(dx, dz), 0.55, 1.3) / (Math.hypot(dx, dz) || 1);
    return [-(dx * l * Math.cos(a) + dz * l * Math.sin(a)), Y - (j.P.g || 0) - j.P.y + 0.03, dx * l * Math.sin(a) - dz * l * Math.cos(a)];
  }
  const { q, r, toc } = g.a,
    a = j === casa && CAM.c < 0.75 ? j.P.yaw : j.AC.by,
    dx = q[1] - j.P.x - j.WR.x,
    dz = q[2] - j.P.z - j.WR.z,
    d = Math.hypot(dx, dz) || 1,
    l = clamp(d - r + comido(g.a) + 0.05, 0.3, 1.35) / d,
    X = dx * l,
    Z = dz * l;
  return [-(X * Math.cos(a) + Z * Math.sin(a)), q[7] + (toc ? 0.2 : corteDeA(r)) - (j.P.g || 0) - j.P.y, X * Math.sin(a) - Z * Math.cos(a)];
}
// cómo queda el cuerpo en el momento del golpe, para que el filo caiga justo ahí
function pegaEn(E) {
  // al tocón, de arriba para abajo; a un árbol, de costado
  const F = E[1] < 0.6 ? norm([0.3, -0.62, 0.72]) : norm([0.66, -0.3, 0.69]);
  let D = norm([-0.6, 0.02, 0.62]),
    m = null;
  for (let i = 0; i < 3; i++) {
    m = [0, 1, 2].map(k => E[k] - F[k] * FILO_H - D[k] * LARGO_H);
    // las manos no bajan de la cintura ni se van lejos: lo que falta lo pone el mango
    const c = [clamp(m[0], -0.05, 0.26), clamp(m[1], 0.74, 1.15), clamp(m[2], 0.22, 0.5)];
    D = norm([0, 1, 2].map(k => E[k] - F[k] * FILO_H - c[k]));
    m = c;
  }
  m = [0, 1, 2].map(k => E[k] - F[k] * FILO_H - D[k] * LARGO_H);
  return [m, D, F, 0.3, 0.06];
}
function momentoDe(j, g) {
  const { lista, atras } = HACHA_P,
    t = g.t;
  // sube despacio, frena arriba y baja con todo
  if (t < 0.44) return mezclaP(g.t0 || lista, atras, suaveR(0, 1, t / 0.44));
  const pega = pegaEn(puntoH(j, g));
  if (t < PEGA) {
    const k = (t - 0.44) / (PEGA - 0.44),
      q = mezclaP(atras, pega, k ** 2.1);
    // el torso arranca antes que los brazos, y las manos hacen una curva: no van derecho
    q[3] = atras[3] + (pega[3] - atras[3]) * Math.sin((k * Math.PI) / 2);
    const s = Math.sin(Math.PI * k ** 2.1);
    ((q[0][0] -= 0.07 * s), (q[0][2] += 0.05 * s));
    return q;
  }
  // un instante clavada, un tironcito para sacarla, y vuelve
  const s = suaveR(0.7, 0.8, t);
  if (t < 0.8) {
    const q = [pega[0].slice(), pega[1], pega[2], pega[3] - 0.08 * s, pega[4]];
    for (let k = 0; k < 3; k++) q[0][k] -= pega[2][k] * 0.13 * s;
    return q;
  }
  const q = mezclaP(pega, lista, suaveR(0, 1, (t - 0.8) / 0.2));
  for (let k = 0; k < 3; k++) q[0][k] -= pega[2][k] * 0.13 * (1 - suaveR(0, 1, (t - 0.8) / 0.2));
  return q;
}
function llevarHacha(j, g, dt) {
  if (g.t < 1) {
    if (!g.t) g.t0 = g.q;
    g.t = Math.min(1, g.t + dt / DURA_G);
    g.quieta = 0;
  } else g.quieta = (g.quieta || 0) + dt;
  const meta = g.t < 1 ? momentoDe(j, g) : mezclaP(HACHA_P.lista, HACHA_P.lleva, suaveR(0.25, 0.9, g.quieta));
  g.q = g.t < 1 ? meta : g.q ? mezclaP(g.q, meta, 1 - Math.exp(-dt * 12)) : HACHA_P.lleva;
}
MOTOR.cuando('pose', (j, Q) => {
  const g = HA.get(j);
  if (!g || !g.q || !g.ver) return;
  const { giroDe, codoDe, sumaV, menosV } = BOS.ik,
    [m, dir, , tor, sube] = g.q,
    trabaja = 1 - suaveR(0.25, 0.9, g.quieta || 0),
    // para pegar abajo se dobla; al levantarla se endereza
    dobla = trabaja * (0.1 + clamp(1.12 - m[1], 0, 0.45) * 0.9),
    parado = trabaja > 0.3 && Math.hypot(j.P.vx || 0, j.P.vz || 0) < 0.6 && !(j.P.y > 0.05),
    cad = parado ? [0, 12 * PXL - 0.025, 0] : [Q[44], Q[45], Q[46]],
    s = Math.sin(tor),
    c = Math.cos(tor),
    xh = [c, 0, s],
    yh = norm([-s * 0.12, 1, dobla]),
    cin = sumaV([cad, 1], [trabaja > 0.02 ? yh : [0, 1, 0], 6 * PXL]),
    poner = (i, q) => {
      for (let k = 0; k < 4; k++) Q[i * 4 + k] = q[k];
    };
  if (trabaja > 0.02) {
    poner(1, giroDe(xh, yh));
  }
  if (parado) {
    // bien plantado: el pie izquierdo adelante, el derecho atrás. Si no, seguía con la pose de estar aburrido
    for (let k = 0; k < 3; k++) Q[44 + k] = cad[k];
    poner(0, giroDe([1, 0, 0], [0, 1, 0]));
    for (const i of [7, 8]) poner(i, giroDe([1, 0, 0.1], norm([-0.1, 0.67, -0.15])));
    for (const i of [9, 10]) poner(i, giroDe([1, 0, 0.3], norm([0.1, 0.67, 0.13])));
  }
  const pie = [0, parado ? 0 : Q[45] - 12 * PXL, 0],
    izquierda = sumaV([m, 1], [dir, -0.1], [pie, 1]),
    derecha = sumaV([m, 1], [dir, sube], [pie, 1]);
  for (const i of trabaja > 0.25 ? [0, 1] : [1]) {
    const l = i ? -1 : 1,
      S = sumaV([cin, 1], [trabaja > 0.02 ? xh : [1, 0, 0], 5.5 * PXL * l], [trabaja > 0.02 ? yh : [0, 1, 0], 4 * PXL]),
      [k, f] = codoDe(S, i ? derecha : izquierda, 4 * PXL, 6 * PXL, [0.6 * l, -0.8, -0.3]);
    poner(3 + i * 2, giroDe(xh, menosV(S, k)));
    poner(4 + i * 2, giroDe(xh, menosV(k, f)));
    if (i) g.parado = parado;
    if (i) g.mano = sumaV([f, 1], [dir, -sube]);
  }
});
// el hacha se dibuja recién al final, cuando ya se sabe dónde quedaron las manos y la cámara
let hachaDt = 0;
MOTOR.cuando('cuadro', dt => {
  hachaDt += dt;
  moverCaidas(dt);
  verTocones(dt);
  // creció, o cambió el día
  if (BOS.dia !== DIA.n) {
    BOS.dia = DIA.n;
    if (TALADOS.size) for (const p of PARCELAS_B.values()) sacarObras(p);
  }
  // un árbol a medio cortar que quedó lejos se olvida
  for (const [k, h] of HERIDOS) {
    h.k += (0.94 * Math.min(1, h.n / golpesDe(h.q)) - h.k) * (1 - Math.exp(-dt * 13));
    if ((h.t += dt) > 240) (h.ast?.quitar(), HERIDOS.delete(k));
  }
  for (const j of JUG) {
    const con = conMango(j) !== undefined && !(j.AC.roll > 0) && !AGUA.nada(j) && (j.red ? !/Otro$/.test(j.paso?.name || '') : !j.paso);
    if (!con) {
      const g = HA.get(j);
      if (g) (g.cosa?.quitar(), HA.delete(j));
      continue;
    }
    P_TAJO.p; // se prepara al agarrar el hacha, y no en el primer golpe
    const g = golpeDe(j),
      a = g.t;
    // empujando la carretilla, el hacha va en la batea
    g.ver = MANOS.get(j)?.[0]?.[0] !== 'carretilla';
    llevarHacha(j, g, dt);
    if (!g.pego && a < PEGA && g.t >= PEGA) pegar_(j, g);
  }
  for (const [j, g] of HA) if (!JUG.includes(j)) (g.cosa?.quitar(), HA.delete(j));
});
MOTOR.pase('', 1.2, v => {
  if (v.vi) return;
  for (const [j, g] of HA) {
    if (!g.q) continue;
    g.cosa ||= MOTOR.cosa({ malla: mallaHacha(), sombra: false });
    const que = g.a?.roca && g.t < 1 ? 'pico' : g.a?.suelo && g.t < 1 ? 'azada' : MANOS.get(j)?.[conMango(j)]?.[0];
    g.cosa.malla = que === 'pico' ? mallaPico() : que === 'azada' ? mallaAzada() : mallaHacha();
    const primera = j === casa && CAM.c < 0.75;
    let [m, dir, filo] = g.q,
      o,
      X,
      Y,
      Z;
    if (!g.ver) {
      const a = j.AC.by;
      Object.assign(g.cosa, { x: j.P.x + j.WR.x + Math.sin(a) * 1.05, y: (j.P.g || 0) + j.P.y + 0.5, z: j.P.z + j.WR.z - Math.cos(a) * 1.05, giro: Math.PI - a, cabeceo: Math.PI / 2, vuelco: 0 });
      continue;
    }
    const des = suaveR(0.25, 0.9, g.quieta || 0);
    // trabajando, los ejes son los del cuerpo también en primera persona: el hacha va al corte aunque uno mire para arriba.
    // Descansando acompaña a la cámara, para que se la vea
    const a = primera ? j.P.yaw : j.AC.by;
    X = [-Math.cos(a), 0, -Math.sin(a)];
    Y = [0, 1, 0];
    Z = [Math.sin(a), 0, -Math.cos(a)];
    o = [j.P.x + j.WR.x, (j.P.g || 0) + j.P.y, j.P.z + j.WR.z];
    if (primera && des > 0) {
      const e = [v.eye[0] + WR.x, v.eye[1], v.eye[2] + WR.z].map((q, k) => q - v.U[k] * 1.42 + v.F[k] * 0.12);
      X = norm(mezclaV(X, v.R.map(q => -q), des));
      Y = norm(mezclaV(Y, v.U, des));
      Z = norm(mezclaV(Z, v.F, des));
      o = mezclaV(o, e, des);
    } else if (!primera && g.mano) m = g.mano;
    const al = q => [0, 1, 2].map(k => X[k] * q[0] + Y[k] * q[1] + Z[k] * q[2]),
      p = al(m),
      ey = norm(al(dir)),
      f = al(filo),
      ez = norm(f.map((q, k) => q - ey[k] * (f[0] * ey[0] + f[1] * ey[1] + f[2] * ey[2]))),
      ex = BOS.ik.cruz(ey, ez);
    Object.assign(g.cosa, { x: o[0] + p[0], y: o[1] + p[1], z: o[2] + p[2], giro: Math.atan2(ez[0], ez[2]), cabeceo: -Math.asin(clamp(ez[1], -1, 1)), vuelco: Math.atan2(ex[1], ey[1]) });
  }
});
// ---------- en línea ----------
MOTOR.cuando('bienvenida', mandarle => {
  const l = guardarTala();
  for (let i = 0; i < l.length || !i; i += 400) mandarle(['progresion-talados', i ? 0 : 1, l.slice(i, i + 400)]);
});
MOTOR.mensaje(
  'progresion-talados',
  m => {
    if (!visita() || !Array.isArray(m[2])) return;
    leerTala(m[2], !m[1]);
  },
  { permiso: () => false },
);
window.TALAR = { matas: matasCerca, arbol: () => arbolAdelante(casa), heridos: HERIDOS, talados: TALADOS, caen: CAEN_A, tocones: TOCONES, hacha: HA, maderas: MADERAS, golpes: golpesDe, da: troncosDe, cuenta: CUENTA };
