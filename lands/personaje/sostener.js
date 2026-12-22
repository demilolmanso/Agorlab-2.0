// SOSTENER: cosas que el personaje lleva en las manos. AC.lleva = 'nombre' lo agarra, null lo suelta.
// Los demás también lo ven. MOTOR.objeto('nombre', {...}) suma uno nuevo; el celular está en pantalla/telefono.js.
MOTOR.pieza('sostener', ['cuerpo', 'jugadores', 'andar', 'animar']);

const OBJETOS = {};
// malla: de mallaCajas. ancho: en metros. lugar: [alto, adelante] desde el pecho, en píxeles de skin. manos: separación
MOTOR.objeto = (id, o) => (OBJETOS[id] = o);

// ---------- malla de cajas de colores: [centro x,y,z, ancho, alto, fondo, color]. La "pantalla" usa el dibujo ----------
// El ancho total es 1. La textura es de 32x32: arriba los colores (uno por píxel) y desde la fila 8 el dibujo de 32x16
function mallaCajas(cajas, pantalla, colores, dibujo) {
  const V = [],
    cara = (p, n, uv) => {
      for (const i of [0, 1, 2, 0, 2, 3]) V.push(...p[i], ...n, ...uv[i], 0, 0, 0);
    };
  for (const [x, y, z, w, h, d, c] of cajas) {
    const t = [(c + 0.5) / 32, 0.5 / 32],
      T = [t, t, t, t],
      a = x - w / 2,
      b = x + w / 2,
      e = y - h / 2,
      f = y + h / 2,
      g = z - d / 2,
      i = z + d / 2;
    cara(
      [
        [a, f, i],
        [b, f, i],
        [b, e, i],
        [a, e, i],
      ],
      [0, 0, 1],
      T,
    );
    cara(
      [
        [b, f, g],
        [a, f, g],
        [a, e, g],
        [b, e, g],
      ],
      [0, 0, -1],
      T,
    );
    cara(
      [
        [a, f, g],
        [a, f, i],
        [a, e, i],
        [a, e, g],
      ],
      [-1, 0, 0],
      T,
    );
    cara(
      [
        [b, f, i],
        [b, f, g],
        [b, e, g],
        [b, e, i],
      ],
      [1, 0, 0],
      T,
    );
    cara(
      [
        [a, f, g],
        [b, f, g],
        [b, f, i],
        [a, f, i],
      ],
      [0, 1, 0],
      T,
    );
    cara(
      [
        [a, e, i],
        [b, e, i],
        [b, e, g],
        [a, e, g],
      ],
      [0, -1, 0],
      T,
    );
  }
  if (pantalla) {
    const [x, y, z, w, h] = pantalla;
    cara(
      [
        [x - w / 2, y + h / 2, z],
        [x + w / 2, y + h / 2, z],
        [x + w / 2, y - h / 2, z],
        [x - w / 2, y - h / 2, z],
      ],
      [0, 0, 1],
      [
        [0, 0.25],
        [1, 0.25],
        [1, 0.75],
        [0, 0.75],
      ],
    );
  }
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
  const px = new Uint8Array(32 * 32 * 4);
  colores.forEach(([r, g, b, brilla], i) => px.set([r, g, b, brilla ? 128 : 255], i * 4));
  // lo que brilla solo (la pantalla) va con media transparencia
  if (dibujo) for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) px.set([...dibujo(x, y), 128], ((y + 8) * 32 + x) * 4);
  const tx = gl.createTexture();
  gl.activeTexture(gl.TEXTURE14);
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  for (const [p, q] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
  ])
    gl.texParameteri(gl.TEXTURE_2D, p, q);
  return { v, n: V.length / 11, tx };
}

// ---------- brazos: del hombro a la mano, doblando el codo ----------
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  mas = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
// giro (cuaternión) a partir de los ejes
function giroDe(X, Y, Z) {
  const t = X[0] + Y[1] + Z[2];
  let q;
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    q = [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, s / 4];
  } else if (X[0] > Y[1] && X[0] > Z[2]) {
    const s = Math.sqrt(1 + X[0] - Y[1] - Z[2]) * 2;
    q = [s / 4, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s];
  } else if (Y[1] > Z[2]) {
    const s = Math.sqrt(1 + Y[1] - X[0] - Z[2]) * 2;
    q = [(Y[0] + X[1]) / s, s / 4, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s];
  } else {
    const s = Math.sqrt(1 + Z[2] - X[0] - Y[1]) * 2;
    q = [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, s / 4, (X[1] - Y[0]) / s];
  }
  return q;
}
// S hombro, W mano, codo: hacia dónde se dobla, eje: hacia dónde mira el costado del brazo. Devuelve [giro de arriba, giro de abajo, codo]
function doblarBrazo(S, W, codo, eje, e = 1) {
  const L1 = 4 * PXL * e,
    L2 = 6 * PXL * e,
    d = menos(W, S),
    D = Math.min(Math.hypot(...d), (L1 + L2) * 0.998),
    n = norm(d),
    a = (L1 * L1 - L2 * L2 + D * D) / (2 * D),
    h = Math.sqrt(Math.max(0, L1 * L1 - a * a)),
    E = mas(mas(S, n, a), norm(mas(codo, n, -dot(codo, n))), h),
    hueso = (p, q) => {
      const Y = norm(menos(p, q)),
        X = norm(mas(eje, Y, -dot(eje, Y)));
      return giroDe(X, Y, cruz(X, Y));
    };
  return [hueso(S, E), hueso(E, mas(S, n, D)), E];
}
const entre = (a, b, k) => {
  const g = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1,
    r = a.map((v, i) => v * (1 - k) + b[i] * g * k),
    l = Math.hypot(...r);
  return r.map(v => v / l);
};

// ---------- el personaje, visto de afuera ----------
// El pecho se balancea con cada paso y al respirar. El objeto no: sigue al cuerpo despacio y los brazos compensan,
// como cuando uno camina mirando algo. Si el cuerpo cambia de verdad (se agacha, corre inclinado), lo alcanza rápido
function pulso(Qp, Jp) {
  const B = [0, Math.sin((Math.PI - AC.by) / 2), 0, Math.cos((Math.PI - AC.by) / 2)],
    X = qrot(B, 1, 0, 0),
    Z = qrot(B, 0, 0, 1),
    d = menos(Jp, [P.x, P.y + P.g, P.z]),
    y = qrot(Qp, 0, 1, 0),
    v = [dot(d, X), d[1], dot(d, Z), Math.atan2(dot(y, Z), y[1])],
    t = performance.now(),
    e = AC.firme;
  if (!e || AC.lk < 0.05 || t - e.t > 500) AC.firme = { v, t };
  else {
    const dt = (t - e.t) / 1000;
    e.t = t;
    // v: costado, alto, adelante (metros) e inclinación (radianes). Los cambios chicos casi no se siguen
    e.v = e.v.map(
      (a, i) => a + (v[i] - a) * (1 - Math.exp(-dt * (0.5 + Math.max(0, Math.abs(v[i] - a) - (i > 2 ? 0.2 : 0.09)) * 60))),
    );
  }
  const [a, b, c, g] = AC.firme.v,
    s = Math.sin(g),
    k = Math.cos(g);
  return {
    J: [P.x + X[0] * a + Z[0] * c, P.y + P.g + b, P.z + X[2] * a + Z[2] * c],
    X,
    Y: [Z[0] * s, k, Z[2] * s],
    Z: [Z[0] * k, -s, Z[2] * k],
  };
}
agarrar = (Q, J) => {
  const o = OBJETOS[AC.obj];
  if (!o || AC.lk < 0.002) return;
  const k = AC.lk * AC.lk * (3 - 2 * AC.lk),
    { J: pecho, X, Y, Z } = pulso(Q[1], J[1]),
    [alto, lejos] = o.lugar,
    C = mas(mas(pecho, Y, (alto - 4 * (1 - k)) * PXL), Z, lejos * PXL),
    ojos = mas(mas(pecho, Y, 11 * PXL), Z, 3 * PXL),
    N = norm(menos(ojos, C)),
    U = norm(mas(Y, N, -dot(Y, N))),
    R = cruz(U, N),
    s = dot(R, X) < 0 ? -1 : 1;
  for (const [q, l] of [
    [3, 1],
    [5, -1],
  ]) {
    const W = mas(mas(mas(C, R, s * l * (o.ancho * 0.5 + o.manos * PXL)), U, -1 * PXL), N, -0.4 * PXL),
      [a, b] = doblarBrazo(
        J[q],
        W,
        mas(mas(Y, X, -l * 0.5), Z, 0.25).map(v => -v),
        X,
      );
    Q[q] = entre(Q[q], a, k);
    Q[q + 1] = entre(Q[q + 1], b, k);
  }
  AC.objM ||= new Float32Array(156);
  const e = o.ancho * clamp(k * 2 - 0.6, 0.001, 1);
  for (let i = 0; i < 3; i++) AC.objM.set([R[i] * e, U[i] * e, N[i] * e, C[i]], i * 4);
};
extraPJ.push((j, u, sombra) => {
  const o = OBJETOS[j.AC.obj];
  if (!o || !j.AC.objM || j.AC.lk < 0.35) return;
  dibujarObjeto(o, u, j.AC.objM, sombra);
});
function dibujarObjeto(o, u, M, sombra) {
  gl.uniform4fv(u.uBn, M);
  if (!sombra) {
    gl.activeTexture(gl.TEXTURE14);
    gl.bindTexture(gl.TEXTURE_2D, o.malla.tx);
    gl.uniform1f(u.uEm, 1);
  }
  gl.bindVertexArray(o.malla.v);
  gl.drawArrays(gl.TRIANGLES, 0, o.malla.n);
  if (!sombra) gl.uniform1f(u.uEm, 0);
}
MOTOR.cuando(
  'paso',
  dt => {
    for (const { AC: a } of JUG) {
      const q = a.lleva && OBJETOS[a.lleva] && !(a.roll > 0) ? 1 : 0;
      if (q) a.obj = a.lleva;
      a.lk += clamp(q - a.lk, -dt * 4.5, dt * 4.5);
    }
  },
  45,
);

// ---------- en primera persona: los brazos y el objeto, pegados a la cámara ----------
// M: matriz de 3 filas del objeto. manos, hombros y pulgares: [derecha, izquierda] en el mundo. ejes: los del objeto
// el pulgar: un bloquecito con el color de la mano (los píxeles de abajo del brazo en la skin)
const mallaPulgar = [
  [46, 30],
  [38, 62],
].map(([a, b]) => {
  const m = mallaCajas([[0, 0, 0, 1, 1, 1, 0]], null, [], null);
  gl.bindVertexArray(m.v);
  const V = [];
  // mismas caras que una caja de mallaCajas, pero mirando a la skin
  for (const [n, p] of [
    [
      [0, 0, 1],
      [
        [-1, 1, 1],
        [1, 1, 1],
        [1, -1, 1],
        [-1, -1, 1],
      ],
    ],
    [
      [-1, 0, 0],
      [
        [-1, 1, -1],
        [-1, 1, 1],
        [-1, -1, 1],
        [-1, -1, -1],
      ],
    ],
    [
      [1, 0, 0],
      [
        [1, 1, 1],
        [1, 1, -1],
        [1, -1, -1],
        [1, -1, 1],
      ],
    ],
    [
      [0, 1, 0],
      [
        [-1, 1, -1],
        [1, 1, -1],
        [1, 1, 1],
        [-1, 1, 1],
      ],
    ],
    [
      [0, -1, 0],
      [
        [-1, -1, 1],
        [1, -1, 1],
        [1, -1, -1],
        [-1, -1, -1],
      ],
    ],
  ])
    for (const i of [0, 1, 2, 0, 2, 3])
      V.push(
        ...p[i].map(q => q / 2),
        ...n,
        (a + (p[i][0] > 0 ? 0.98 : 0.02)) / 64,
        (b + (p[i][1] > 0 ? 0.02 : 1.98)) / 64,
        0,
        0,
        0,
      );
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
    [3, 3, 32],
  ].forEach(([i, n, o]) => gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o));
  return { v: m.v, n: V.length / 11 };
});
const BV = new Float32Array(156),
  ESC_MANO = 0.74; // tan cerca de los ojos, a tamaño real taparían todo
function brazosEnMano(v, o, M, manos, hombros, pulgares, ejes) {
  const { p, u } = PJP(),
    q = P;
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNJ, 0); // la sombra del propio cuerpo mancharía las manos
  // los brazos van apenas más oscuros, para que el objeto se despegue; y todo recibe un poco de luz de la pantalla
  const luces = e => {
    gl.uniform3f(u.uAmb, AMB[0] * e + 0.05, AMB[1] * e + 0.06, AMB[2] * e + 0.08);
    gl.uniform3f(u.uSunC, SUNC[0] * e, SUNC[1] * e, SUNC[2] * e);
  };
  luces(0.7);
  gl.uniform3f(u.uOf, 0, 0, 0);
  gl.uniform1i(u.uSk, 14);
  gl.uniform3f(u.uPp, q.x, q.y + q.g, q.z);
  gl.activeTexture(gl.TEXTURE14);
  gl.bindTexture(gl.TEXTURE_2D, q.tx);
  BV.fill(0);
  for (const [i, l] of [
    [3, 1],
    [5, -1],
  ]) {
    const k = l > 0 ? 1 : 0,
      S = hombros[k],
      eje = v.R.map(x => -x),
      [a, b, E] = doblarBrazo(S, manos[k], mas(mas([0, 0, 0], v.U, -1), v.R, -l * 0.7), eje, ESC_MANO);
    ponerHueso(BV, i, a, S, l * q.pj.ax, JR[i][1], ESC_MANO);
    ponerHueso(BV, i + 1, b, E, l * q.pj.ax, JR[i + 1][1], ESC_MANO);
  }
  gl.uniform4fv(u.uBn, BV);
  gl.bindVertexArray(q.pj.v);
  gl.drawArrays(gl.TRIANGLES, 0, q.pj.n);
  luces(0.86);
  const t = [1.5, 1.35, 0.75].map(x => x * PXL);
  pulgares.forEach((c, l) => {
    for (let i = 0; i < 3; i++) BV.set([ejes[0][i] * t[0], ejes[1][i] * t[1], ejes[2][i] * t[2], c[i]], i * 4);
    gl.uniform4fv(u.uBn, BV);
    gl.bindVertexArray(mallaPulgar[l].v);
    gl.drawArrays(gl.TRIANGLES, 0, mallaPulgar[l].n);
  });
  luces(1);
  dibujarObjeto(o, u, M, false);
}

// ---------- en línea ----------
let llevaba = null;
MOTOR.cuando('cuadro', () => {
  const l = JUG[0].AC.lleva;
  if (l === llevaba) return;
  llevaba = l;
  if (NET.on) enviar(['ll', l || '']);
});
MOTOR.cuando('conectado', () => enviar(['ll', JUG[0].AC.lleva || '']));
MOTOR.cuando('bienvenida', (mandarle, id) => {
  mandarle(['ll', JUG[0].AC.lleva || '']);
  for (const j of JUG) if (j.red && j.id !== id && j.AC.lleva) mandarle(['@', j.id, ['ll', j.AC.lleva]]);
});
MOTOR.mensaje('ll', (m, de) => {
  const j = entra(de);
  if (j) j.AC.lleva = typeof m[1] === 'string' && Object.hasOwn(OBJETOS, m[1]) ? m[1] : null;
});
