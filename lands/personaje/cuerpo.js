// CUERPO: el muñeco de bloques, cómo se dibuja y qué sombra tira. Las skins se preparan en piel.js.
// Piezas del cuerpo: 0 cadera, 1 pecho, 2 cabeza, 3-4 brazo izq., 5-6 brazo der., 7-8 pierna izq., 9-10 pierna der., 11-12 pies.
MOTOR.pieza('cuerpo', ['graficos', 'hora', 'animaciones']);

const JR = [
  [0, 12],
  [0, 18],
  [0, 24],
  [5.5, 22],
  [5.5, 18],
  [-5.5, 22],
  [-5.5, 18],
  [2, 12],
  [2, 6],
  [-2, 12],
  [-2, 6],
  [2, 1.5],
  [-2, 1.5],
];
const mkPJ = AW => {
  let a_, b_, jy_, bw_;
  const V = [],
    AX = 4 + AW / 2;
  let base = 0;
  const box = (u, v, w, h, d, cx, y0, inf, a, b, jy, bw) => {
    const X = w / 2 + inf,
      Z = d / 2 + inf,
      Y = y => y0 + h / 2 + ((y - h / 2) * (h + 2 * inf)) / h;
    const pt = (x, y, z, n, tu, tv) => {
      if (a === 7 || a === 9)
        if (y < 4) {
          a_ = b;
          b_ = a === 7 ? 11 : 12;
          jy_ = 1.5;
          bw_ = 0.5;
        } else {
          a_ = a;
          b_ = b;
          jy_ = jy;
          bw_ = bw;
        }
      else {
        a_ = a;
        b_ = b;
        jy_ = jy;
        bw_ = bw;
      }
      const t = b === a ? 0 : Math.max(0, Math.min(1, 0.5 + (jy_ - y) / (2 * bw_)));
      V.push((cx + x) * PXL, y * PXL, z * PXL, n[0], n[1], n[2], tu / 64, tv / 64, a_, b_, t * t * (3 - 2 * t));
    };
    const quad = (p, n, t) => {
      for (const i of [0, 1, 2, 0, 2, 3]) pt(...p[i], n, ...t[i]);
    };
    for (let r = 0; r < h; r++) {
      const y1 = Y(h - r),
        y2 = Y(h - r - 1),
        v1 = v + d + r,
        v2 = v1 + 1;
      quad(
        [
          [-X, y1, -Z],
          [-X, y1, Z],
          [-X, y2, Z],
          [-X, y2, -Z],
        ],
        [-1, 0, 0],
        [
          [u, v1],
          [u + d, v1],
          [u + d, v2],
          [u, v2],
        ],
      );
      quad(
        [
          [-X, y1, Z],
          [X, y1, Z],
          [X, y2, Z],
          [-X, y2, Z],
        ],
        [0, 0, 1],
        [
          [u + d, v1],
          [u + d + w, v1],
          [u + d + w, v2],
          [u + d, v2],
        ],
      );
      quad(
        [
          [X, y1, Z],
          [X, y1, -Z],
          [X, y2, -Z],
          [X, y2, Z],
        ],
        [1, 0, 0],
        [
          [u + d + w, v1],
          [u + 2 * d + w, v1],
          [u + 2 * d + w, v2],
          [u + d + w, v2],
        ],
      );
      quad(
        [
          [X, y1, -Z],
          [-X, y1, -Z],
          [-X, y2, -Z],
          [X, y2, -Z],
        ],
        [0, 0, -1],
        [
          [u + 2 * d + w, v1],
          [u + 2 * d + 2 * w, v1],
          [u + 2 * d + 2 * w, v2],
          [u + 2 * d + w, v2],
        ],
      );
    }
    const T = Y(h),
      B = Y(0);
    quad(
      [
        [-X, T, -Z],
        [X, T, -Z],
        [X, T, Z],
        [-X, T, Z],
      ],
      [0, 1, 0],
      [
        [u + d, v],
        [u + d + w, v],
        [u + d + w, v + d],
        [u + d, v + d],
      ],
    );
    quad(
      [
        [-X, B, Z],
        [X, B, Z],
        [X, B, -Z],
        [-X, B, -Z],
      ],
      [0, -1, 0],
      [
        [u + d + w, v + d],
        [u + d + 2 * w, v + d],
        [u + d + 2 * w, v],
        [u + d + w, v],
      ],
    );
  };
  const all = (o, f) => {
    box(o ? 32 : 0, 0, 8, 8, 8, 0, 24, f * 2, 2, 2, 0, 1);
    box(16, o ? 32 : 16, 8, 12, 4, 0, 12, f, 1, 0, 18, 4.5);
    box(40, o ? 32 : 16, AW, 12, 4, -AX, 12, f, 5, 6, 18, 1.3);
    box(o ? 48 : 32, 48, AW, 12, 4, AX, 12, f, 3, 4, 18, 1.3);
    box(0, o ? 32 : 16, 4, 12, 4, -2, 0, f, 9, 10, 6, 1.3);
    box(o ? 0 : 16, 48, 4, 12, 4, 2, 0, f, 7, 8, 6, 1.3);
  };
  all(0, 0);
  base = V.length / 11;
  all(1, 0.25);
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
    [3, 3, 32],
  ].forEach(([i, n, o]) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o);
  });
  return { v, base, n: V.length / 11, ax: AX };
};
const PJ3 = mkPJ(3),
  PJ4 = mkPJ(4);
const SKV = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;layout(location=3) in vec3 aB;uniform vec4 uBn[39];
vec3 tr(int b,vec4 p){return vec3(dot(uBn[b*3],p),dot(uBn[b*3+1],p),dot(uBn[b*3+2],p));}
vec3 sk(vec4 p){return mix(tr(int(aB.x+.5),p),tr(int(aB.y+.5),p),aB.z);}`;
const PJS = prog(
  `#version 300 es
precision highp float;uniform mat4 uLD;${SKV}
void main(){gl_Position=uLD*vec4(sk(vec4(aP,1.)),1.);}`,
  `#version 300 es
precision highp float;void main(){}`,
  'sombra de personajes',
);
const mkPJP = (sombras, nombre) =>
  prog(
    `#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uOf;${SKV}out vec3 vW,vN;out vec2 vT;
void main(){vW=sk(vec4(aP,1.))+uOf;vN=sk(vec4(aN,0.));vT=aT;gl_Position=uVP*vec4(vW,1.);}`,
    `#version 300 es
precision highp float;precision highp sampler2D;in vec3 vW,vN;in vec2 vT;uniform sampler2D uSk;uniform vec3 uSun,uSunC,uAmb,uEye,uPp;uniform float uEm;out vec4 o;
${sombras}uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;
void main(){vec4 k=texture(uSk,vT);if(k.a<.1)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=dot(n,vW-uEye)>0.?-n:n;
 float cl=mix(.3,1.,texture(uCS,(vW.xz-uSunK.xz*vW.y-uCM.xy)*uCM.z+.5).r),d=dot(n,uSun),s=smoothstep(-.05,.65,d)*chSh(vW+n*.035);
 vec3 a=uAmb*(.90+.24*n.y)*mix(.78,1.,smoothstep(0.,.9,vW.y-uPp.y)),v=normalize(uEye-vW);float rim=pow(1.-max(dot(n,v),0.),3.)*max(dot(-v,uSun),0.);
 o=vec4(k.rgb*mix(a+uSunC*cl*(s*1.05+rim*.5),vec3(1.),uEm*step(k.a,.9)),1.);/*FOCO-N*/}`,
    nombre,
  );
const PJP = segunModo(
  () => mkPJP(GLSL.sombras, 'personaje'),
  () => mkPJP(GLSL.sombrasLiv, 'personaje liviano'),
);

// ---------- sombra: un mapa con 4 casilleros, para los 4 personajes más cercanos. Unidad 0 ----------
const SHT = tex(0, gl.DEPTH_COMPONENT24, 1024, 256, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
const SHF = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, SHF);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, SHT, 0);
gl.drawBuffers([gl.NONE]);
gl.readBuffer(gl.NONE);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
let SOM = [];
const U_L = new Float32Array(64),
  U_P = new Float32Array(12),
  U_D = new Float32Array(12);
MOTOR.luz(u => {
  gl.uniform1i(u.uShD, 0);
  if (!u.uNJ) return;
  SOM.forEach((j, i) => {
    U_L.set(j.LDM, i * 16);
    U_D[i * 3] = dx_(j);
    U_D[i * 3 + 2] = dz_(j);
    U_P[i * 3] = j.P.x + dx_(j);
    U_P[i * 3 + 1] = j.P.z + dz_(j);
    U_P[i * 3 + 2] = clamp(1 - j.P.y * 1.6, 0, 1);
  });
  gl.uniformMatrix4fv(u.uLD, false, U_L);
  gl.uniform3fv(u.uPch, U_P);
  gl.uniform3fv(u.uDf, U_D);
  gl.uniform1i(u.uNJ, SOM.length);
});
function sombras() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, SHF);
  gl.viewport(0, 0, 1024, 256);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const cerca = j => (j === JUG[0] ? -1 : Math.hypot(j.P.x - JUG[0].P.x + dx_(j), j.P.z - JUG[0].P.z + dz_(j)));
  const todos = TODOS();
  SOM =
    todos.length > 4
      ? todos
          .slice()
          .sort((a, b) => cerca(a) - cerca(b))
          .slice(0, 4)
      : todos;
  for (const j of todos)
    if (!SOM.includes(j)) {
      con(j);
      huesos(j);
    }
  SOM.forEach((j, i) => {
    con(j);
    huesos(j);
    gl.viewport(i * 256, 0, 256, 256);
    gl.useProgram(PJS.p);
    gl.uniformMatrix4fv(PJS.u.uLD, false, LDM);
    gl.uniform4fv(PJS.u.uBn, BN);
    gl.bindVertexArray(P.pj.v);
    gl.drawArrays(gl.TRIANGLES, 0, P.pj.base);
    for (const f of extraPJ) f(j, PJS.u, true);
  });
}
MOTOR.cuando('sombras', sombras);
MOTOR.cuando('saleJugador', () => (SOM = []));

// ---------- huesos: de la pose (AC.pose) a la posición de cada pieza en el mundo (BN) ----------
const TP = new Float32Array(47);
TP.pies = new Float32Array(8);
// otras piezas pueden acomodar los brazos (agarrar) y dibujar cosas junto con cada personaje (extraPJ)
let agarrar = null;
const extraPJ = [];
// B[q]: la pieza q, con su articulación (jx, jy en píxeles de la skin) puesta en J y girada Q. e: escala
const ponerHueso = (B, q, Q, J, jx, jy, e = 1) => {
  const X = qrot(Q, e, 0, 0),
    Y = qrot(Q, 0, e, 0),
    Z = qrot(Q, 0, 0, e);
  for (let i = 0; i < 3; i++) {
    const o = q * 12 + i * 4;
    B[o] = X[i];
    B[o + 1] = Y[i];
    B[o + 2] = Z[i];
    B[o + 3] = J[i] - X[i] * jx * PXL - Y[i] * jy * PXL;
  }
};
function huesos(j) {
  TP.set(AC.pose);
  TP.pies.set(AC.ft);
  const T = TP;
  if (AC.qb > 0.005) {
    const m = ANM[AC.cro ? 'crouch' : 'idle'],
      fr = ((AC.qt % m[2]) / m[2]) * (m[1] - 1),
      i0 = fr | 0,
      u = fr - i0,
      a = (m[0] + i0) * 47,
      b = (m[0] + Math.min(m[1] - 1, i0 + 1)) * 47,
      w = AC.qb * 0.88;
    for (let q = 3; q < 7; q++) {
      const k = q * 4,
        z = [0, 0, 0, 0];
      let d = 0,
        L = 0;
      for (let i = 0; i < 4; i++) {
        z[i] = AND[a + k + i] * (1 - u) + AND[b + k + i] * u;
        d += z[i] * T[k + i];
      }
      const g = d < 0 ? -1 : 1;
      for (let i = 0; i < 4; i++) {
        z[i] = T[k + i] * (1 - w) + z[i] * g * w;
        L += z[i] * z[i];
      }
      L = 1 / Math.sqrt(L);
      for (let i = 0; i < 4; i++) T[k + i] = z[i] * L;
    }
  }
  // acá cualquiera puede cambiar la pose de este cuadro: MOTOR.cuando('pose', (jugador, T) => MOTOR.posar(T, {...}))
  if (MOTOR.eventos.pose) MOTOR.avisar('pose', j, T);
  const B = [0, Math.sin((Math.PI - AC.by) / 2), 0, Math.cos((Math.PI - AC.by) / 2)],
    Q = [],
    J = [],
    add = (p, q, x, y) => {
      const r = qrot(q, x * PXL, y * PXL, 0);
      return [p[0] + r[0], p[1] + r[1], p[2] + r[2]];
    };
  const yp = (y, p) => qmul([0, Math.sin(-y / 2), 0, Math.cos(y / 2)], [Math.sin(-p / 2), 0, 0, Math.cos(p / 2)]),
    lk = yp(AC.hy, AC.hp),
    tw = yp(AC.cy, AC.cp);
  for (let q = 0; q < 11; q++) {
    let r = [T[q * 4], T[q * 4 + 1], T[q * 4 + 2], T[q * 4 + 3]];
    if (q === 2) {
      const g = r[3] < 0 ? -1 : 1,
        z = [r[0] * g * AC.hr, r[1] * g * AC.hr, r[2] * g * AC.hr, r[3] * g * AC.hr + 1 - AC.hr],
        L = Math.hypot(...z);
      r = qmul(
        lk,
        z.map(x => x / L),
      );
    } else if (q === 1 || (q > 2 && q < 7)) r = qmul(tw, r);
    Q.push(qmul(B, r));
  }
  const h = qrot(B, T[44], T[45], T[46]);
  J[0] = [P.x + h[0], P.y + P.g + h[1], P.z + h[2]];
  J[1] = add(J[0], Q[0], 0, 6);
  J[2] = add(J[1], Q[1], 0, 6);
  J[3] = add(J[1], Q[1], P.pj.ax, 4);
  J[5] = add(J[1], Q[1], -P.pj.ax, 4);
  if (agarrar) agarrar(Q, J);
  J[4] = add(J[3], Q[3], 0, -4);
  J[6] = add(J[5], Q[5], 0, -4);
  J[7] = add(J[0], Q[0], 2, 0);
  J[8] = add(J[7], Q[7], 0, -6);
  J[9] = add(J[0], Q[0], -2, 0);
  J[10] = add(J[9], Q[9], 0, -6);
  for (let q = 0; q < 2; q++) {
    const k = q * 4,
      f = T.pies;
    Q[11 + q] = qmul(B, [f[k], f[k + 1], f[k + 2], f[k + 3]]);
    J[11 + q] = add(J[8 + q * 2], Q[8 + q * 2], 0, -4.5);
  }
  for (let q = 0; q < 13; q++) {
    ponerHueso(BN, q, Q[q], J[q], q > 2 && q < 7 ? (q < 5 ? P.pj.ax : -P.pj.ax) : JR[q][0], JR[q][1]);
  }
  AC.ey = BN[2 * 12 + 5] * 28 * PXL + BN[2 * 12 + 7] - P.y - P.g - 28 * PXL;
  // cámara de la sombra: mira al personaje desde el sol (o la luna)
  const L = norm([SUNK[0], 1, SUNK[2]]),
    X = norm([L[2], 0, -L[0]]),
    Y = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]],
    C = [P.x, P.y + P.g + 0.85, P.z],
    hs = 1 / 1.35,
    zs = -1 / 24;
  for (let i = 0; i < 3; i++) {
    LDM[i * 4] = X[i] * hs;
    LDM[i * 4 + 1] = Y[i] * hs;
    LDM[i * 4 + 2] = L[i] * zs;
    LDM[i * 4 + 3] = 0;
  }
  LDM[12] = -dot(X, C) * hs;
  LDM[13] = -dot(Y, C) * hs;
  LDM[14] = -dot(L, C) * zs;
  LDM[15] = 1;
}

// ---------- dibujo ----------
const HUESOS = {
  cadera: 0,
  pecho: 1,
  cabeza: 2,
  brazoI: 3,
  antebrazoI: 4,
  brazoD: 5,
  antebrazoD: 6,
  piernaI: 7,
  pantorrillaI: 8,
  piernaD: 9,
  pantorrillaD: 10,
};
// posar(T, { brazoD: [x, y, z], ... , baja: metros }, k): cada hueso en grados, en los ejes del cuerpo (no del hueso anterior).
// x+: la punta de abajo va hacia atrás. z+: hacia la izquierda del personaje. k: de 0 (nada) a 1 (del todo)
MOTOR.posar = (T, pose, k = 1) => {
  const poner = (A, i, g) => {
    const [x, y, z] = g.map(v => (v * Math.PI) / 360),
      q = qmul(qmul([0, Math.sin(y), 0, Math.cos(y)], [0, 0, Math.sin(z), Math.cos(z)]), [Math.sin(x), 0, 0, Math.cos(x)]),
      s = A[i] * q[0] + A[i + 1] * q[1] + A[i + 2] * q[2] + A[i + 3] * q[3] < 0 ? -1 : 1;
    let l = 0;
    for (let n = 0; n < 4; n++) l += (A[i + n] = A[i + n] * (1 - k) + q[n] * s * k) ** 2;
    l = 1 / Math.sqrt(l || 1);
    for (let n = 0; n < 4; n++) A[i + n] *= l;
  };
  for (const h in pose)
    if (h in HUESOS) poner(T, HUESOS[h] * 4, pose[h]);
    else if (h === 'pieI') poner(T.pies, 0, pose[h]);
    else if (h === 'pieD') poner(T.pies, 4, pose[h]);
    else if (h === 'baja') T[45] -= pose[h] * k;
};
function verPJ(v, j) {
  const q = j.P;
  if (!q.sk || (j.P === P && CAM.c < 0.75)) return;
  const { p, u } = PJP(),
    ox = dx_(j),
    oz = dz_(j);
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.activeTexture(gl.TEXTURE14);
  gl.bindTexture(gl.TEXTURE_2D, q.tx);
  gl.uniform3f(u.uOf, ox, 0, oz);
  gl.uniform4fv(u.uBn, j.BN);
  gl.uniform1i(u.uSk, 14);
  gl.uniform3f(u.uPp, q.x + ox, q.y + q.g, q.z + oz);
  gl.bindVertexArray(q.pj.v);
  gl.drawArrays(gl.TRIANGLES, 0, q.pj.n);
  for (const f of extraPJ) f(j, u, false);
}
MOTOR.pase('personajes', 200, v => {
  for (const j of TODOS()) verPJ(v, j);
});
