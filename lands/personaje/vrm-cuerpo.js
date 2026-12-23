// CUERPO VRM: mueve y dibuja un personaje VRM en lugar del muñeco de bloques, con sus mismas animaciones. También pelo, ropa, parpadeo y boca.
// j.vrm es lo que lleva puesto cada jugador. Da: armarModelo, cuerpoDe(modelo), posarVRM(j, cuerpo, dt), piezas(u, cuerpo, detalle, espejo).
MOTOR.pieza('vrm-cuerpo', ['vrm', 'graficos', 'hora', 'cuerpo', 'jugadores', 'sostener', 'nubes']);

// ---------- a la placa de video ----------
const U_HU = 23,
  U_EM = 24;
const lisa = c => {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + U_EM);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(c));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  return t;
};
const BLANCA = lisa([255, 255, 255, 255]);
// todos quedan tan altos como el muñeco de bloques (32 píxeles de skin), vengan con la altura que vengan.
// Se hace al abrirlo, así también vale para los que ya estaban guardados y los que llegan de otros jugadores
function emparejar(c, verts) {
  const cab = c.huesos.findIndex(h => h[1] === COD.head),
    y = c.huesos[cab][3],
    d = new DataView(verts.buffer, verts.byteOffset, verts.byteLength);
  // la coronilla: lo más alto que va pegado a la cabeza, sin dejarse engañar por orejas, moños o sombreros
  let top = 0;
  for (let i = 0; i < c.nv; i++) {
    const o = i * VERT;
    if (d.getUint8(o + 16) === cab && d.getUint8(o + 20) > 127) top = Math.max(top, (d.getInt16(o + 2, true) / 32767) * c.ep);
  }
  const e = (32 * PXL) / clamp(top, y * 1.1, y * 1.24),
    por = (l, a, z) => {
      for (let i = a; i < z; i++) l[i] *= e;
    };
  if (!(e > 0.2 && e < 5)) return 1;
  c.ep *= e;
  c.eg *= e;
  for (const h of c.huesos) por(h, 2, 5);
  for (const p of c.planta) por(p, 0, 6);
  for (const r of c.resortes) {
    por(r, 1, 8);
    r[9] *= e;
  }
  for (const q of c.choques) {
    por(q.a, 0, 3);
    if (q.z) por(q.z, 0, 3);
    q.r *= e;
  }
  return e;
}
async function armarModelo(id, datos, hechas = []) {
  const { c, verts, ind, tex } = await abrirCocido(datos),
    agranda = emparejar(c, verts),
    m = { agranda, id, c, n: c.n, nb: c.huesos.length, ti: c.ti === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, tex: [] };
  // texturas primero: así el muñeco aparece entero
  const tope = MOBILE ? 256 : 512;
  for (const b of tex) {
    if (hechas[m.tex.length]) {
      m.tex.push(hechas[m.tex.length]);
      continue;
    }
    let t = BLANCA;
    try {
      const im = await aImagen(b),
        [l] = enLienzo(im, tope);
      if (im.close) im.close();
      t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + U_EM);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    } catch (_) {}
    m.tex.push(t);
    await respiro();
  }
  m.v = gl.createVertexArray();
  gl.bindVertexArray(m.v);
  m.vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  [
    [3, gl.SHORT, true, 0],
    [3, gl.BYTE, true, 8],
    [2, gl.SHORT, true, 12],
    [4, gl.UNSIGNED_BYTE, false, 16],
    [4, gl.UNSIGNED_BYTE, true, 20],
    [3, gl.BYTE, true, 24],
    [3, gl.BYTE, true, 28],
  ].forEach(([n, t, z, o], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, t, z, VERT, o);
  });
  m.ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  prepararHuesos(m);
  return m;
}
function soltarModelo(m) {
  for (const t of m.tex) if (t !== BLANCA) gl.deleteTexture(t);
  gl.deleteBuffer(m.vb);
  gl.deleteBuffer(m.ib);
  gl.deleteVertexArray(m.v);
}
// de dónde saca su giro cada hueso
function prepararHuesos(m) {
  const n = m.nb,
    h = m.c.huesos,
    de = {};
  m.padre = new Int16Array(n);
  m.cod = new Int16Array(n);
  m.lugar = new Float32Array(n * 3);
  m.brazo = new Float32Array(n * 3); // desde el hueso de arriba
  m.corr = new Float32Array(n * 4); // corrección: del brazo en cruz del VRM al brazo colgando de las animaciones
  h.forEach(([p, c, x, y, z], i) => {
    m.padre[i] = p;
    m.cod[i] = c;
    m.lugar.set([x, y, z], i * 3);
    if (p >= 0) m.brazo.set([x - h[p][2], y - h[p][3], z - h[p][4]], i * 3);
    m.corr[i * 4 + 3] = 1;
    if (c >= 0) de[NOMBRES[c]] = i;
  });
  m.de = de;
  const L = i => m.lugar.subarray(i * 3, i * 3 + 3);
  const dir = (a, b) => norm([0, 1, 2].map(k => L(b)[k] - L(a)[k]));
  m.dir = {};
  m.largo = {};
  for (const [l, s] of [
    ['left', 1],
    ['right', -1],
  ]) {
    const [a, b, c] = ['UpperArm', 'LowerArm', 'Hand'].map(x => de[l + x]),
      ab = 0.09 * s, // apenas abiertos, para no atravesar la cadera
      k = Math.hypot(ab, 1),
      d1 = dir(a, b),
      d2 = dir(b, c),
      q = new Float32Array(4);
    desdeHasta(q, 0, ...d1, ab / k, -1 / k, 0);
    m.corr.set(q, a * 4);
    desdeHasta(q, 0, ...d2, ab / k, -1 / k, 0);
    m.corr.set(q, b * 4);
    m.dir[l] = [d1, d2];
    m.largo[l] = [Math.hypot(...m.brazo.subarray(b * 3, b * 3 + 3)), Math.hypot(...m.brazo.subarray(c * 3, c * 3 + 3))];
    // dedos sueltos, un poco cerrados
    DEDOS.forEach((d, i) =>
      ['Proximal', 'Intermediate', 'Distal'].forEach((f, j) => {
        const x = de[l + d + f];
        if (x === undefined) return;
        const g = i ? [0.2, 0.36, 0.3][j] + i * 0.045 : 0.1,
          e = i ? [0, 0, -Math.sin((g * s) / 2)] : [0, (Math.sin(g / 2) * s) / 1, 0];
        m.corr.set([...e, Math.cos(g / 2)], x * 4);
      }),
    );
  }
  m.alto = m.lugar[de.head * 3 + 1];
  m.pierna = m.lugar[1];
  m.tronco = ['spine', 'chest', 'upperChest'].filter(x => de[x] !== undefined);
  m.res = new Map(m.c.resortes.map((r, i) => [r[0], i]));
  m.largoR = m.c.resortes.map(r => Math.max(1e-4, Math.hypot(r[1], r[2], r[3])));
}

// ---------- la pose de cada cuadro ----------
const QP = new Float32Array(13 * 4), // giro de cada pieza del muñeco de bloques
  JP = new Float32Array(13 * 3), // y dónde está su articulación
  t4 = new Float32Array(4),
  s4 = new Float32Array(4),
  t3 = new Float32Array(3),
  s3 = new Float32Array(3);
function leerPiezas(B, ax) {
  for (let q = 0; q < 13; q++) {
    const o = q * 12,
      m00 = B[o],
      m01 = B[o + 1],
      m02 = B[o + 2],
      m10 = B[o + 4],
      m11 = B[o + 5],
      m12 = B[o + 6],
      m20 = B[o + 8],
      m21 = B[o + 9],
      m22 = B[o + 10],
      e = 1 / (Math.sqrt(m00 * m00 + m10 * m10 + m20 * m20) || 1),
      t = (m00 + m11 + m22) * e;
    let x, y, z, w;
    if (t > 0) {
      const s = Math.sqrt(t + 1) * 2;
      w = s / 4;
      x = ((m21 - m12) * e) / s;
      y = ((m02 - m20) * e) / s;
      z = ((m10 - m01) * e) / s;
    } else if (m00 > m11 && m00 > m22) {
      const s = Math.sqrt(1 + (m00 - m11 - m22) * e) * 2;
      w = ((m21 - m12) * e) / s;
      x = s / 4;
      y = ((m01 + m10) * e) / s;
      z = ((m02 + m20) * e) / s;
    } else if (m11 > m22) {
      const s = Math.sqrt(1 + (m11 - m00 - m22) * e) * 2;
      w = ((m02 - m20) * e) / s;
      x = ((m01 + m10) * e) / s;
      y = s / 4;
      z = ((m12 + m21) * e) / s;
    } else {
      const s = Math.sqrt(1 + (m22 - m00 - m11) * e) * 2;
      w = ((m10 - m01) * e) / s;
      x = ((m02 + m20) * e) / s;
      y = ((m12 + m21) * e) / s;
      z = s / 4;
    }
    QP[q * 4] = x;
    QP[q * 4 + 1] = y;
    QP[q * 4 + 2] = z;
    QP[q * 4 + 3] = w;
    const jx = (q > 2 && q < 7 ? (q < 5 ? ax : -ax) : JR[q][0]) * PXL,
      jy = JR[q][1] * PXL;
    for (let k = 0; k < 3; k++) JP[q * 3 + k] = B[o + k * 4] * jx + B[o + k * 4 + 1] * jy + B[o + k * 4 + 3];
  }
}
const CODI = { left: [3, 7, 11], right: [5, 9, 12] },
  LADOS = ['left', 'right'];
// giros de los huesos del cuerpo que no dependen de dónde están
function giros(m, D) {
  const { de, corr } = m,
    pon = (n, q) => {
      if (de[n] !== undefined) D.set(QP.subarray(q * 4, q * 4 + 4), de[n] * 4);
    };
  pon('hips', 0);
  m.tronco.forEach((n, i) =>
    mezclaQ(D, de[n] * 4, QP, 0, QP, 4, m.tronco.length === 1 ? 1 : [0.4, 0.75, 1][i + 3 - m.tronco.length]),
  );
  if (de.neck !== undefined) mezclaQ(D, de.neck * 4, QP, 4, QP, 8, 0.5);
  pon('head', 2);
  for (const l of LADOS) {
    const [a, p, f] = CODI[l];
    pon(l + 'Shoulder', 1);
    mulQ(D, de[l + 'UpperArm'] * 4, QP, a * 4, corr, de[l + 'UpperArm'] * 4);
    mulQ(D, de[l + 'LowerArm'] * 4, QP, a * 4 + 4, corr, de[l + 'LowerArm'] * 4);
    pon(l + 'UpperLeg', p);
    pon(l + 'LowerLeg', p + 1);
    pon(l + 'Foot', f);
  }
}
// la suela más baja: del muñeco de bloques y del VRM, para que pise igual
function altura(m, D, X0) {
  let a = 1e9,
    b = 1e9;
  LADOS.forEach((l, s) => {
    const [, p, f] = CODI[l],
      q = f * 4;
    for (const z of [-2, 2]) {
      girarV(t3, 0, QP, q, 0, -1.5 * PXL, z * PXL);
      a = Math.min(a, JP[f * 3 + 1] + t3[1]);
    }
    let y = 0;
    for (const [i, h] of [
      ['UpperLeg', 'hips'],
      ['LowerLeg', 'UpperLeg'],
      ['Foot', 'LowerLeg'],
    ]) {
      const k = m.de[l + i],
        r = m.de[h === 'hips' ? h : l + h];
      for (let c = 0; c < 3; c++) s3[c] = m.lugar[k * 3 + c] - m.lugar[r * 3 + c];
      girarV(t3, 0, D, r * 4, s3[0], s3[1], s3[2]);
      y += t3[1];
    }
    const P = m.c.planta[s];
    for (const k of [0, 3]) {
      girarV(t3, 0, D, m.de[l + 'Foot'] * 4, P[k], P[k + 1], P[k + 2]);
      b = Math.min(b, y + t3[1]);
    }
  });
  // parado o caminando manda el pie; sentado o tirado manda la cadera
  const k = clamp(((JP[1] - a) / 0.76 - 0.4) / 0.35, 0, 1);
  X0[0] = JP[0];
  X0[1] = JP[1] * (1 - k) + (a - b) * k;
  X0[2] = JP[2];
}
// brazo que tiene que llegar a un lugar (agarrar algo): S hombro, W muñeca, C hacia dónde va el codo
function estirarBrazo(m, l, D, S, W, C, k) {
  const a = m.de[l + 'UpperArm'],
    b = m.de[l + 'LowerArm'],
    [L1, L2] = m.largo[l],
    d = menos(W, S),
    R = Math.min(Math.hypot(...d), (L1 + L2) * 0.998),
    n = norm(d),
    x = (L1 * L1 - L2 * L2 + R * R) / (2 * R),
    h = Math.sqrt(Math.max(0, L1 * L1 - x * x)),
    c = norm(mas(C, n, -dot(C, n))),
    E = mas(mas(S, n, x), c, h);
  for (const [i, v, r] of [
    [a, norm(menos(E, S)), m.dir[l][0]],
    [b, norm(menos(mas(S, n, R), E)), m.dir[l][1]],
  ]) {
    girarV(t3, 0, D, i * 4, r[0], r[1], r[2]);
    desdeHasta(t4, 0, t3[0], t3[1], t3[2], v[0], v[1], v[2]);
    mulQ(s4, 0, t4, 0, D, i * 4);
    mezclaQ(D, i * 4, D.slice(i * 4, i * 4 + 4), 0, s4, 0, k);
  }
}
const cuerpoDe = m => ({
  m,
  D: new Float32Array(m.nb * 4),
  X: new Float32Array(m.nb * 3),
  T: new Float32Array(Math.ceil(m.nb) * 12),
  cola: new Float32Array(m.c.resortes.length * 3),
  colaA: new Float32Array(m.c.resortes.length * 3),
  ch: new Float32Array(m.c.choques.length * 6),
  tx: null,
  nuevo: true,
  ax: 0,
  az: 0,
  ay: 0,
  t: 0,
  ojo: 0,
  prox: 1 + Math.random() * 3,
  boca: 0,
});
function posarVRM(j, C, dt) {
  const { m, D, X } = C,
    nb = m.nb;
  leerPiezas(j.BN, j.P.pj.ax);
  giros(m, D);
  altura(m, D, X);
  const pie = m.c.resortes.length;
  // los resortes se calculan alrededor del personaje: si no, a 300 km/h el pelo no vuelve más
  const gx = j.P.x + j.WR.x,
    gz = j.P.z + j.WR.z,
    gy = j.P.y;
  let vx = gx - C.ax,
    vy = gy - C.ay,
    vz = gz - C.az;
  C.ax = gx;
  C.ay = gy;
  C.az = gz;
  const r = Math.hypot(vx, vy, vz);
  if (r > 40) vx = vy = vz = 0;
  const top = 6.5 * dt,
    f = r > top ? top / r : 1,
    hacer = dt > 0;
  vx *= f;
  vy *= f;
  vz *= f;
  C.t += dt;
  const flameo = dt ? clamp((r / dt - 5) / 20, 0, 1) : 0; // a mucha velocidad el pelo flamea
  const ex = [
    [3, 4, 'left'],
    [5, 6, 'right'],
  ];
  const lk = j.AC.lk > 0.002 && OBJETOS[j.AC.obj] ? j.AC.lk * j.AC.lk * (3 - 2 * j.AC.lk) : 0;
  let nr = -1;
  for (let i = 0; i < nb; i++) {
    const p = m.padre[i],
      c = m.cod[i],
      i3 = i * 3,
      i4 = i * 4;
    if (p >= 0) {
      const p3 = p * 3;
      girarV(X, i3, D, p * 4, m.brazo[i3], m.brazo[i3 + 1], m.brazo[i3 + 2]);
      X[i3] += X[p3];
      X[i3 + 1] += X[p3 + 1];
      X[i3 + 2] += X[p3 + 2];
    }
    if (c >= 0) {
      const n = NOMBRES[c];
      if (lk && (n === 'leftUpperArm' || n === 'rightUpperArm')) {
        const [a, b, l] = ex[+(n[0] === 'r')],
          u = [JP[b * 3], JP[b * 3 + 1], JP[b * 3 + 2]],
          d = qrot(QP.subarray(b * 4, b * 4 + 4), 0, -1, 0),
          S0 = [JP[a * 3], JP[a * 3 + 1], JP[a * 3 + 2]],
          mano = mas(u, d, 6 * PXL),
          S = [X[i3], X[i3 + 1], X[i3 + 2]];
        estirarBrazo(m, l, D, S, mas(mano, d, -0.05), menos(u, mas(S0, menos(mano, S0), 0.5)), lk);
      }
      if (m.corr[i4 + 3] < 1 && c > 5 && !/Arm$/.test(n)) mulQ(D, i4, D, p * 4, m.corr, i4);
      else if (/Hand$|Toes$/.test(n)) for (let k = 0; k < 4; k++) D[i4 + k] = D[p * 4 + k];
      else if (/Thumb|Index|Middle|Ring|Little/.test(n)) for (let k = 0; k < 4; k++) D[i4 + k] = D[p * 4 + k];
      continue;
    }
    nr = m.res.get(i);
    if (nr === undefined) {
      for (let k = 0; k < 4; k++) D[i4 + k] = D[p * 4 + k];
      continue;
    }
    // ---- resorte ----
    const R = m.c.resortes[nr],
      L = m.largoR[nr],
      n3 = nr * 3;
    girarV(t3, 0, D, p * 4, R[1], R[2], R[3]);
    const hx = X[i3] - j.P.x,
      hy = X[i3 + 1] - j.P.y,
      hz = X[i3 + 2] - j.P.z;
    if (C.nuevo) {
      for (let k = 0; k < 3; k++) C.cola[n3 + k] = C.colaA[n3 + k] = [hx, hy, hz][k] + t3[k];
    }
    let x = C.cola[n3],
      y = C.cola[n3 + 1],
      z = C.cola[n3 + 2];
    if (hacer) {
      const s = Math.min(1, dt * 60),
        q = 1 - R[8],
        du = (R[4] * dt) / L,
        // una brisa apenas, para que nunca quede duro
        b = (Math.sin(C.t * 1.7 + i * 0.7) * 0.035 + Math.sin(C.t * 17 + i * 2.1) * 0.25 * flameo) * dt,
        nx = x + (x - C.colaA[n3]) * q * s + t3[0] * du + R[5] * dt - vx + b,
        ny = y + (y - C.colaA[n3 + 1]) * q * s + t3[1] * du + R[6] * dt - vy,
        nz = z + (z - C.colaA[n3 + 2]) * q * s + t3[2] * du + R[7] * dt - vz + b;
      C.colaA[n3] = x - vx;
      C.colaA[n3 + 1] = y - vy;
      C.colaA[n3 + 2] = z - vz;
      x = nx;
      y = ny;
      z = nz;
    }
    const largo = () => {
      const a = x - hx,
        b = y - hy,
        c = z - hz,
        l = L / (Math.sqrt(a * a + b * b + c * c) || 1);
      x = hx + a * l;
      y = hy + b * l;
      z = hz + c * l;
    };
    largo();
    for (let q = 10; q < R.length; q++) {
      const K = m.c.choques[R[q]],
        g = K.b * 3;
      if (K.b >= i) continue;
      girarV(t3, 0, D, K.b * 4, K.a[0] - m.lugar[g], K.a[1] - m.lugar[g + 1], K.a[2] - m.lugar[g + 2]);
      let a = X[g] - j.P.x + t3[0],
        b = X[g + 1] - j.P.y + t3[1],
        c = X[g + 2] - j.P.z + t3[2];
      if (K.z) {
        girarV(t3, 0, D, K.b * 4, K.z[0] - K.a[0], K.z[1] - K.a[1], K.z[2] - K.a[2]);
        const w = clamp(
          ((x - a) * t3[0] + (y - b) * t3[1] + (z - c) * t3[2]) / (t3[0] ** 2 + t3[1] ** 2 + t3[2] ** 2 || 1),
          0,
          1,
        );
        a += t3[0] * w;
        b += t3[1] * w;
        c += t3[2] * w;
      }
      const u = x - a,
        v = y - b,
        w = z - c,
        s = K.r + R[9],
        l = Math.sqrt(u * u + v * v + w * w);
      if (l < s && l > 1e-5) {
        x = a + (u / l) * s;
        y = b + (v / l) * s;
        z = c + (w / l) * s;
        largo();
      }
    }
    if (!(Math.abs(x) + Math.abs(y) + Math.abs(z) < 1e4)) {
      girarV(t3, 0, D, p * 4, R[1], R[2], R[3]);
      x = hx + t3[0];
      y = hy + t3[1];
      z = hz + t3[2];
      C.colaA[n3] = x;
      C.colaA[n3 + 1] = y;
      C.colaA[n3 + 2] = z;
    }
    C.cola[n3] = x;
    C.cola[n3 + 1] = y;
    C.cola[n3 + 2] = z;
    girarV(t3, 0, D, p * 4, R[1] / L, R[2] / L, R[3] / L);
    desdeHasta(t4, 0, t3[0], t3[1], t3[2], (x - hx) / L, (y - hy) / L, (z - hz) / L);
    mulQ(D, i4, t4, 0, D, p * 4);
  }
  C.nuevo = false;
  subirHuesos(C);
}
// de giros y lugares a la textura que lee el shader: 3 renglones por hueso
function subirHuesos(C) {
  const { m, D, X, T } = C;
  for (let i = 0; i < m.nb; i++) {
    const q = i * 4,
      o = i * 12,
      e = C.esc ? C.esc[i] : 1,
      x = D[q],
      y = D[q + 1],
      z = D[q + 2],
      w = D[q + 3],
      a = m.lugar[i * 3],
      b = m.lugar[i * 3 + 1],
      c = m.lugar[i * 3 + 2];
    T[o] = (1 - 2 * (y * y + z * z)) * e;
    T[o + 1] = 2 * (x * y - z * w) * e;
    T[o + 2] = 2 * (x * z + y * w) * e;
    T[o + 4] = 2 * (x * y + z * w) * e;
    T[o + 5] = (1 - 2 * (x * x + z * z)) * e;
    T[o + 6] = 2 * (y * z - x * w) * e;
    T[o + 8] = 2 * (x * z - y * w) * e;
    T[o + 9] = 2 * (y * z + x * w) * e;
    T[o + 10] = (1 - 2 * (x * x + y * y)) * e;
    for (let k = 0; k < 3; k++) T[o + k * 4 + 3] = X[i * 3 + k] - T[o + k * 4] * a - T[o + k * 4 + 1] * b - T[o + k * 4 + 2] * c;
  }
  gl.activeTexture(gl.TEXTURE0 + U_HU);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  if (!C.tx) {
    C.tx = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, C.tx);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, m.nb, 0, gl.RGBA, gl.FLOAT, T);
  } else {
    gl.bindTexture(gl.TEXTURE_2D, C.tx);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, m.nb, gl.RGBA, gl.FLOAT, T);
  }
}

// ---------- dibujarlo: sombreado de dibujito (luz y sombra bien separadas), sin contorno ----------
const VS_HU = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;layout(location=3) in vec4 aJ;layout(location=4) in vec4 aW;layout(location=5) in vec3 aG;layout(location=6) in vec3 aH;
uniform highp sampler2D uHu;uniform vec4 uEs;vec4 f0,f1,f2;
void hu(){f0=f1=f2=vec4(0.);for(int i=0;i<4;i++){float w=aW[i];if(w<=0.)continue;int b=int(aJ[i]+.5);f0+=texelFetch(uHu,ivec2(0,b),0)*w;f1+=texelFetch(uHu,ivec2(1,b),0)*w;f2+=texelFetch(uHu,ivec2(2,b),0)*w;}}
vec3 pt(vec4 p){return vec3(dot(f0,p),dot(f1,p),dot(f2,p));}
vec4 lugar(){return vec4(aP*uEs.x+(aG*uEs.z+aH*uEs.w)*uEs.y,1.);}`;
const PVS = prog(
  `#version 300 es
precision highp float;uniform mat4 uLD;${VS_HU}
void main(){hu();gl_Position=uLD*vec4(pt(lugar()),1.);}`,
  `#version 300 es
precision highp float;void main(){}`,
  'sombra de vrm',
);
const VS_V = `#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uOf;${VS_HU}
out vec3 vW,vN;out vec2 vT;void main(){hu();vW=pt(lugar())+uOf;vN=pt(vec4(aN,0.));vT=aT*8.;gl_Position=uVP*vec4(vW,1.);}`;
// uBa: color. uSo: color de la sombra. uMo: desde qué transparencia se ve, hasta cuál, y cuánto se corre la sombra
const mkPV = (sombras, nombre) =>
  prog(
    VS_V,
    `#version 300 es
precision highp float;precision highp sampler2D;in vec3 vW,vN;in vec2 vT;uniform sampler2D uSk,uET;uniform vec4 uBa;uniform vec3 uSo,uMo,uEF;uniform vec3 uSun,uSunC,uAmb,uEye,uPp;out vec4 o;
${sombras}uniform sampler2D uCS;uniform vec4 uCM;uniform vec3 uSunK;
void main(){vec4 k=texture(uSk,vT);k.rgb/=max(k.a,.004);k*=uBa;if(k.a<uMo.x||k.a>uMo.y)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float cl=mix(.3,1.,texture(uCS,(vW.xz-uSunK.xz*vW.y-uCM.xy)*uCM.z+.5).r),s=smoothstep(-.03,.11,dot(n,uSun)+uMo.z)*chSh(vW+n*.05);
 vec3 a=uAmb*(.98+.12*n.y)*mix(.8,1.,smoothstep(0.,.9,vW.y-uPp.y)),v=normalize(uEye-vW);float rim=smoothstep(.62,.8,1.-max(dot(n,v),0.))*max(dot(-v,uSun),0.);
 vec3 l=mix(uSo,vec3(1.),s)*(a+uSunC*cl*(s*.98+rim*.35));l*=min(1.,1./max(l.r,max(l.g,l.b)));o=vec4(k.rgb*l,k.a);if(uEF.x+uEF.y+uEF.z>0.)o.rgb+=texture(uET,vT).rgb*uEF;/*FOCO-N*/}`,
    nombre,
  );
const PROGV = segunModo(
  () => mkPV(GLSL.sombras, 'vrm'),
  () => mkPV(GLSL.sombrasLiv, 'vrm liviano'),
);
// para el retrato del guardarropa: siempre la misma luz
const PVR = prog(
  VS_V,
  `#version 300 es
precision highp float;in vec3 vW,vN;in vec2 vT;uniform sampler2D uSk,uET;uniform vec4 uBa;uniform vec3 uSo,uMo,uEF;out vec4 o;
void main(){vec4 k=texture(uSk,vT);k.rgb/=max(k.a,.004);k*=uBa;if(k.a<uMo.x||k.a>uMo.y)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float s=smoothstep(-.03,.11,dot(n,vec3(.35,.45,.82))+uMo.z);o=vec4(k.rgb*mix(uSo*.92,vec3(1.),s)+texture(uET,vT).rgb*uEF,k.a);}`,
  'retrato vrm',
);
function piezas(u, C, lod, espejo) {
  const { m } = C,
    c = m.c;
  gl.uniform1i(u.uHu, U_HU);
  gl.activeTexture(gl.TEXTURE0 + U_HU);
  gl.bindTexture(gl.TEXTURE_2D, C.tx);
  gl.uniform4f(u.uEs, c.ep, c.eg, C.ojo, C.boca);
  gl.bindVertexArray(m.v);
  const T = c.lods[lod];
  gl.uniform1i(u.uSk, 14);
  gl.uniform1i(u.uET, U_EM);
  gl.frontFace(espejo ? gl.CW : gl.CCW);
  for (const mezcla of [false, true]) {
    let algo = false;
    for (let i = 0; i < c.mats.length; i++) {
      const q = c.mats[i],
        [a, n] = T[i];
      if (!n || (mezcla && q.modo !== 2)) continue;
      if (mezcla && !algo) {
        algo = true;
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.depthMask(false);
      }
      gl.uniform4fv(u.uBa, q.b);
      gl.uniform3fv(u.uSo, q.s);
      gl.uniform3fv(u.uEF, q.e);
      // lo casi opaco se dibuja firme (y tapa); lo transparente, en una segunda vuelta por encima
      const lim = 0.62;
      gl.uniform3f(u.uMo, q.modo === 0 ? -1 : q.modo === 1 ? q.corte : mezcla ? 0.02 : lim, mezcla ? lim : 9, q.corre * 0.5);
      gl.activeTexture(gl.TEXTURE14);
      gl.bindTexture(gl.TEXTURE_2D, q.t < 0 ? BLANCA : m.tex[q.t]);
      if (q.e[0] + q.e[1] + q.e[2] > 0) {
        gl.activeTexture(gl.TEXTURE0 + U_EM);
        gl.bindTexture(gl.TEXTURE_2D, q.et < 0 ? BLANCA : m.tex[q.et]);
      }
      if (q.doble) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      gl.drawElements(gl.TRIANGLES, n, m.ti, a * c.ti);
    }
    if (algo) {
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
  }
  gl.disable(gl.CULL_FACE);
  gl.frontFace(gl.CCW);
}
// mayor que cero si la vista es un espejo (los reflejos del mod Clima): ahí los triángulos quedan al revés
const espejada = V =>
  V[0] * (V[5] * V[11] - V[9] * V[7]) - V[4] * (V[1] * V[11] - V[9] * V[3]) + V[8] * (V[1] * V[7] - V[5] * V[3]);
const puesto = j => j.vrm && j.vrm.tx && j.vrm;
function verVRM(v, j) {
  const q = j.P,
    C = j.vrm;
  if (!q.sk || (q === P && CAM.c < 0.75)) return;
  const ox = dx_(j),
    oz = dz_(j),
    x = q.x + ox,
    y = q.y + q.g + 0.9,
    z = q.z + oz,
    V = v.VP,
    w = V[3] * x + V[7] * y + V[11] * z + V[15];
  if (w < -2) return;
  const px = V[0] * x + V[4] * y + V[8] * z + V[12],
    r = 3 * Math.hypot(V[0], V[4], V[8]);
  if (Math.abs(px) > w + r + 2) return;
  const { p, u } = PROGV(),
    d = Math.hypot(x - v.eye[0], y - v.eye[1], z - v.eye[2]),
    lod = d > 45 ? 2 : d > (MOBILE ? 5 : 16) ? 1 : 0;
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform3f(u.uOf, ox, 0, oz);
  gl.uniform3f(u.uPp, x, y - 0.9, z);
  piezas(u, C, lod, espejada(V) > 0);
  otrasCosas(v, j, ox, oz);
}
// lo que otras piezas dibujan junto con el personaje: lo que lleva en la mano, y así
function otrasCosas(v, j, ox, oz) {
  if (!extraPJ.length) return;
  const { p, u } = PJP();
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform3f(u.uOf, ox, 0, oz);
  gl.uniform4fv(u.uBn, j.BN);
  gl.uniform1i(u.uSk, 14);
  gl.uniform3f(u.uPp, j.P.x + ox, j.P.y + j.P.g, j.P.z + oz);
  for (const f of extraPJ) f(j, u, false);
}
MOTOR.reemplazar('verPJ', antes => (v, j) => (puesto(j) ? verVRM(v, j) : antes(v, j)));

// los huesos se acomodan una vez por cuadro, después de los del muñeco de bloques, y ahí mismo va la sombra
let antesT = 0;
MOTOR.cuando(
  'sombras',
  () => {
    const t = performance.now(),
      dt = clamp((t - antesT) / 1000, 0, 0.05);
    antesT = t;
    const hay = TODOS().filter(j => j.vrm);
    if (!hay.length) return;
    for (const j of hay) {
      const C = j.vrm;
      if (j.P.pj.base) j.P.pj = Object.assign({}, j.P.pj, { base: 0 });
      gestos(j, C, dt);
      posarVRM(j, C, dt);
    }
    gl.useProgram(PVS.p);
    SOM.forEach((j, i) => {
      const C = puesto(j);
      if (!C) return;
      const m = C.m;
      gl.viewport(i * 256, 0, 256, 256);
      gl.uniformMatrix4fv(PVS.u.uLD, false, j.LDM);
      gl.uniform1i(PVS.u.uHu, U_HU);
      gl.activeTexture(gl.TEXTURE0 + U_HU);
      gl.bindTexture(gl.TEXTURE_2D, C.tx);
      gl.uniform4f(PVS.u.uEs, m.c.ep, m.c.eg, 0, 0);
      gl.bindVertexArray(m.v);
      m.c.lods[1].forEach(([a, n], k) => n && m.c.mats[k].modo !== 2 && gl.drawElements(gl.TRIANGLES, n, m.ti, a * m.c.ti));
    });
  },
  60,
);

// ---------- parpadear, y mover la boca con la voz ----------
const OIDOS = new WeakMap(),
  OLA = new Uint8Array(256);
function nivel(st) {
  if (!st) return 0;
  let e = OIDOS.get(st);
  if (!e) {
    e = {};
    OIDOS.set(st, e);
    try {
      const A = MOTOR.audio();
      e.a = A.createAnalyser();
      e.a.fftSize = 256;
      e.s = A.createMediaStreamSource(st);
      e.s.connect(e.a);
    } catch (_) {
      e.a = null;
    }
  }
  if (!e.a) return 0;
  e.a.getByteTimeDomainData(OLA);
  let s = 0;
  for (const x of OLA) s += (x - 128) ** 2;
  return clamp(Math.sqrt(s / 256) / 18 - 0.12, 0, 1);
}
function gestos(j, C, dt) {
  C.prox -= dt;
  if (C.prox < -0.16) C.prox = 1.5 + Math.random() * 4;
  C.ojo = C.prox < 0 ? Math.sin((-C.prox / 0.16) * Math.PI) ** 0.6 : 0;
  if (j.AC.rag || (j.vida && j.vida.rag)) C.ojo = 1;
  let b = 0;
  if (typeof VOZ === 'object') {
    const e = j.red ? VOZ.ent.get(j.id) : null;
    b = nivel(e ? e.a.srcObject : j === JUG[0] ? VOZ.mic : null);
  }
  C.boca += (b - C.boca) * Math.min(1, dt * 22);
}

// ---------- en primera persona, con algo en la mano: los brazos del VRM ----------
let MANOSV = null;
MOTOR.reemplazar('brazosEnMano', antes => (v, o, M, manos, hombros, pulgares, ejes) => {
  const j = JUG.find(x => x.P === P),
    C0 = j && puesto(j);
  if (!C0) return antes(v, o, M, manos, hombros, pulgares, ejes);
  const m = C0.m;
  if (!MANOSV || MANOSV.m !== m) {
    if (MANOSV && MANOSV.tx) gl.deleteTexture(MANOSV.tx);
    MANOSV = cuerpoDe(m);
    MANOSV.esc = new Float32Array(m.nb);
  }
  const C = MANOSV,
    e = 0.74 / m.agranda; // las manos, del mismo tamaño que antes de emparejar la altura
  // todo el cuerpo se achica a un punto, menos los dos brazos
  C.esc.fill(0);
  C.D.fill(0);
  const ancla = mas(mas([0, 0, 0], v.eye, 1), v.F, -0.6);
  for (let i = 0; i < m.nb; i++) {
    C.X.set(ancla, i * 3);
    C.D[i * 4 + 3] = 1;
  }
  const largos = m.largo;
  m.largo = { left: largos.left.map(x => x * e), right: largos.right.map(x => x * e) };
  LADOS.forEach((l, s) => {
    const k = s ? 0 : 1, // manos y hombros vienen [derecha, izquierda]
      a = m.de[l + 'UpperArm'],
      b = m.de[l + 'LowerArm'],
      h = m.de[l + 'Hand'],
      S = hombros[k],
      base = giroDe(
        v.R.map(x => -x),
        v.U,
        v.F.map(x => x),
      ),
      Q = new Float32Array(base);
    mulQ(C.D, a * 4, Q, 0, m.corr, a * 4);
    mulQ(C.D, b * 4, Q, 0, m.corr, b * 4);
    const W = manos[k],
      haciaS = norm(menos(S, W));
    estirarBrazo(m, l, C.D, S, mas(W, haciaS, 0.045), mas(mas([0, 0, 0], v.U, -1), v.R, s ? 0.7 : -0.7), 1);
    C.X.set(S, a * 3);
    // hombro: pegado al brazo, para que la manga no se estire
    const sh = m.de[l + 'Shoulder'];
    if (sh !== undefined) C.X.set(S, sh * 3);
    for (let i = a; i < m.nb; i++) {
      let r = i,
        cuelga = i === a;
      while (!cuelga && r > a) cuelga = (r = m.padre[r]) === a;
      if (!cuelga) continue;
      C.esc[i] = e;
      if (i === a) continue;
      const p = m.padre[i];
      girarV(t3, 0, C.D, p * 4, m.brazo[i * 3] * e, m.brazo[i * 3 + 1] * e, m.brazo[i * 3 + 2] * e);
      for (let q = 0; q < 3; q++) C.X[i * 3 + q] = C.X[p * 3 + q] + t3[q];
      if (i !== b) mulQ(C.D, i * 4, C.D, p * 4, m.corr, i * 4);
    }
  });
  m.largo = largos;
  subirHuesos(C);
  const { p, u } = PROGV();
  gl.useProgram(p);
  cargarLuz(u, v);
  gl.uniform1i(u.uNJ, 0);
  gl.uniform3f(u.uAmb, AMB[0] * 0.9 + 0.05, AMB[1] * 0.9 + 0.06, AMB[2] * 0.9 + 0.08);
  gl.uniform3f(u.uOf, 0, 0, 0);
  gl.uniform3f(u.uPp, P.x, P.y + P.g, P.z);
  piezas(u, C, 0, false);
  const w = PJP();
  gl.useProgram(w.p);
  cargarLuz(w.u, v);
  gl.uniform1i(w.u.uNJ, 0);
  gl.uniform3f(w.u.uOf, 0, 0, 0);
  gl.uniform1i(w.u.uSk, 14);
  gl.uniform3f(w.u.uPp, P.x, P.y + P.g, P.z);
  dibujarObjeto(o, w.u, M, false);
});
