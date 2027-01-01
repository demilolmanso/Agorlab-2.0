// ---------- la cámara de obra ----------
MOTOR.reemplazar('armarVista', antes => (t, vi, ox, oy) => {
  const q = antes(t, vi, ox, oy);
  if (!ED.on || vi || !ED.v) return q;
  const V = ED.v,
    cp = Math.cos(V.pitch),
    F = [Math.sin(V.yaw) * cp, Math.sin(V.pitch), -Math.cos(V.yaw) * cp],
    R = [Math.cos(V.yaw), 0, Math.sin(V.yaw)],
    U = [-R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1]],
    e = [V.x - F[0] * V.dist - JUG[0].WR.x, Math.max(altoDe(ED.nivel) + 0.5, V.y - F[1] * V.dist), V.z - F[2] * V.dist - JUG[0].WR.z],
    ty = Math.tan((bw / bh < 0.8 ? 58 : 42) * (Math.PI / 360)),
    asp = bw / bh,
    n = 0.2,
    f = 1500,
    a = 1 / (ty * asp),
    b = 1 / ty,
    C = (f + n) / (n - f),
    D = (2 * f * n) / (n - f);
  return Object.assign(q, {
    eye: e,
    R,
    U,
    F,
    ty,
    asp,
    a,
    b,
    n,
    f,
    VP: new Float32Array([R[0] * a, U[0] * b, -F[0] * C, F[0], R[1] * a, U[1] * b, -F[1] * C, F[1], R[2] * a, U[2] * b, -F[2] * C, F[2], -dot(R, e) * a, -dot(U, e) * b, dot(F, e) * C + D, -dot(F, e)]),
  });
});
const OBJ_J = { f: 0, s: 0 };
const TE = {}; // teclas apretadas mientras se construye
MOTOR.cuando(
  'cuadro',
  dt => {
    if (!ED.on) return;
    // OBJ_J: la palanca del teléfono (77-dedos.js)
    const f = (TE.KeyW || TE.ArrowUp ? 1 : 0) - (TE.KeyS || TE.ArrowDown ? 1 : 0) + OBJ_J.f,
      s = (TE.KeyD || TE.ArrowRight ? 1 : 0) - (TE.KeyA || TE.ArrowLeft ? 1 : 0) + OBJ_J.s,
      v = ED.dist * (TE.ShiftLeft ? 1.5 : 0.75) * dt;
    if (f || s) correrFoco(s * v, f * v);
    ED.fy += (altoDe(ED.nivel) - ED.fy) * 1;
    const k = 1 - Math.exp(-dt * 14),
      V = (ED.v ||= { x: ED.fx, y: ED.fy + 0.6, z: ED.fz, dist: ED.dist * 0.6, yaw: ED.yaw, pitch: ED.pitch });
    V.x += (ED.fx - V.x) * k;
    V.z += (ED.fz - V.z) * k;
    V.y += (ED.fy + 0.6 - V.y) * k;
    V.dist += (ED.dist - V.dist) * k;
    V.yaw += (ED.yaw - V.yaw) * k;
    V.pitch += (ED.pitch - V.pitch) * k;
    if (ED.raton && !ED.dedos) mirar(ED.raton);
  },
  70,
);
function correrFoco(s, f) {
  ED.fx += Math.cos(ED.yaw) * s + Math.sin(ED.yaw) * f;
  ED.fz += Math.sin(ED.yaw) * s - Math.cos(ED.yaw) * f;
}
const girarObra = (dx, dy) => {
  ED.yaw += dx * 0.006;
  ED.pitch = clamp(ED.pitch - dy * 0.005, -1.5, -0.12);
};
// parado mientras construye
MOTOR.mando((i, o) => {
  if (i || !ED.on) return;
  o.f = o.s = o.vel = 0;
  o.run = false;
}, 1000);

function construir(v = !ED.on) {
  if (v === ED.on) return;
  const j = JUG[0];
  if (v) {
    if (DIV) return aviso('Con la pantalla dividida no se puede construir');
    if (mundoY(j.P.x + j.WR.x, j.P.z + j.WR.z) > NIVELES * H - 1.5) return aviso('Acá arriba todavía no se puede construir');
    pararse();
    MOTOR.menu(true);
    if (document.exitPointerLock) document.exitPointerLock();
    ED.antes = { fp: j.CAM.fp, fr: j.CAM.fr };
    j.CAM.fp = j.CAM.fr = false;
    ED.fx = j.P.x + j.WR.x + Math.sin(j.P.yaw) * 4;
    ED.fz = j.P.z + j.WR.z - Math.cos(j.P.yaw) * 4;
    ED.yaw = j.P.yaw;
    // nadando se empieza por la planta baja; en una casa, por el piso en el que se está
    ED.nivel = MAR && MAR.nada(j) ? 0 : Math.min(NIVELES - 1, Math.round((j.P.g || 0) / H));
    if (ED.nivel < 0 && !cavada(ED.nivel, claveC(Math.floor(j.P.x + j.WR.x), Math.floor(j.P.z + j.WR.z)))) ED.nivel = 0;
    asegurar(ED.nivel - 2);
    ED.v = null;
    ED.on = true;
    engancharShaders();
    for (const k in TE) delete TE[k];
    if (modo()[0] && !admin() && !parcelas().some(([, q]) => esSuya(q, YO))) elegir('parcela');
    else {
      const q = MUEBLES.get(window.CONSTRUIR.porUbicar);
      window.CONSTRUIR.porUbicar = null;
      if (q) {
        SEL.cat = q.categoria;
        SEL.mueble = [q.id, 0];
        ED.idM = null;
      }
      elegir(q ? 'mueble' : ED.herr);
    }
  } else {
    soltarMueble();
    ED.on = false;
    ED.raton = ED.punto = null;
    ED.espera = ED.camara = false;
    OBJ_J.f = OBJ_J.s = 0;
    FAN.length = 0;
    Object.assign(j.CAM, ED.antes);
    guardarYa();
  }
  lindesViejas = true;
  ultimo.vista = '-';
  document.body.classList.toggle('obra', ED.on);
  BARRA.hidden = !ED.on;
  pintarBarra();
}
MOTOR.tecla('KeyB', e => {
  ED.entro = e;
  if (!(MOTOR.menuAbierto && MOTOR.menuAbierto())) construir(true);
});
MOTOR.ayuda(125, 'B construir');

// ---------- dónde apunta el mouse o el dedo ----------
function apuntar(cx, cy) {
  const v = MOTOR.ojo;
  if (!v) return null;
  const nx = (cx / innerWidth) * 2 - 1,
    ny = 1 - (cy / innerHeight) * 2,
    d = norm([0, 1, 2].map(i => v.F[i] + v.R[i] * nx * v.ty * v.asp + v.U[i] * ny * v.ty)),
    o = [v.eye[0] + JUG[0].WR.x, v.eye[1], v.eye[2] + JUG[0].WR.z],
    y = altoDe(ED.nivel),
    t = d[1] < -0.01 ? (y - o[1]) / d[1] : null,
    p = { o, d, t: t > 0 && t < 260 ? t : null };
  if (p.t) {
    p.x = o[0] + d[0] * p.t;
    p.z = o[2] + d[2] * p.t;
    // en la arena o en el fondo de una pileta, los muebles van a la altura de lo que hay abajo
    if (!ED.nivel && MAR && (ED.herr === 'mueble' || (ED.herr === 'mano' && ED.lleva)))
      for (let i = 0; i < 6; i++) {
        const t = (pisoY(0, p.x, p.z) - o[1]) / d[1];
        if (!(t > 0) || t > 260) break;
        p.t = t;
        p.x = o[0] + d[0] * t;
        p.z = o[2] + d[2] * t;
      }
  }
  return aGiradaP(p);
}
// adentro de una pileta, lo que se señala: el fondo, o un costado con las mismas cuentas que una pared. null si no hay pileta ahí
function enPileta(p) {
  if (ED.nivel || !NIV[0].pil.size || p.d[1] > -0.01) return null;
  const { o, d } = p;
  let t = -o[1] / d[1];
  if (!(t > 0) || t > 260) return null;
  let x = Math.floor(o[0] + d[0] * t),
    z = Math.floor(o[2] + d[2] * t),
    q = NIV[0].pil.get(claveC(x, z));
  if (!q) return null;
  for (let i = 0; i < 80; i++) {
    const hondo = q[0] / 100,
      tx = d[0] ? (x + (d[0] > 0 ? 1 : 0) - o[0]) / d[0] : 1e9,
      tz = d[2] ? (z + (d[2] > 0 ? 1 : 0) - o[2]) / d[2] : 1e9,
      tf = (-hondo - o[1]) / d[1];
    if (tf <= Math.min(tx, tz)) return { t: tf, fondo: true, x: o[0] + d[0] * tf, z: o[2] + d[2] * tf, hondo };
    const e = tx < tz ? 1 : 0;
    t = e ? tx : tz;
    const X = x + (e ? Math.sign(d[0]) : 0),
      Z = z + (e ? 0 : Math.sign(d[2])),
      s = NIV[0].pil.get(claveC(X, Z)),
      y = o[1] + d[1] * t;
    if (!s || y < -s[0] / 100) {
      const mas = e ? d[0] > 0 : d[2] > 0;
      return { t, y, d: e, lado: mas ? 1 : 0, x: e ? (mas ? x + 1 : x) : x, z: e ? z : mas ? z + 1 : z, u: e ? o[2] + d[2] * t - z : o[0] + d[0] * t - x, hondo, arriba: s ? -s[0] / 100 : P_AGUA - 0.03 };
    }
    [x, z, q] = [X, Z, s];
  }
  return null;
}
// una lámpara adentro de una pileta: colgada del costado o apoyada en el fondo
function ubicarEnPileta(def, q, giro, fino) {
  const red = (v, g) => Math.round(v / g) * g,
    r = { n: 0, r: giro, ok: true, por: '' };
  if (q.fondo) {
    const c = def.fondo.caja,
      g = fino ? 0.05 : 0.25,
      x = red(q.x, g),
      z = red(q.z, g),
      m = c[1] + 0.02,
      // que no se meta en el costado
      pil = (X, Z) => NIV[0].pil.get(claveC(Math.floor(X), Math.floor(Z)))?.[0] === q.hondo * 100;
    Object.assign(r, { x, z, y: -q.hondo, w: EN_FONDO });
    if (![-m, m].every(i => pil(x + i, z) && pil(x, z + i))) {
      // pegada al borde: se corre para adentro
      r.x = clamp(x, Math.floor(q.x) + m, Math.floor(q.x) + 1 - m);
      r.z = clamp(z, Math.floor(q.z) + m, Math.floor(q.z) + 1 - m);
    }
  } else {
    if (def.pared) def = def.pared;
    const c = def.caja,
      nr = q.lado ? -1 : 1,
      s = -c[4] + 0.004,
      medio = (c[2] + c[3]) / 2,
      u = red(q.u, fino ? 0.05 : 0.25),
      piso = -q.hondo + 0.04 - c[2],
      techo = q.arriba - 0.04 - c[3];
    Object.assign(r, {
      w: EN_PILETA,
      r: q.d ? (q.lado ? 6 : 2) : q.lado ? 4 : 0,
      x: q.d ? q.x + nr * s : q.x + u,
      z: q.d ? q.z + u : q.z + nr * s,
      y: clamp(red(q.y, 0.05) - medio, piso, Math.max(piso, techo)),
    });
    r.alto = r.y + medio + q.hondo;
    if (techo < piso) return { ...r, ok: false, por: 'Ahí no entra' };
  }
  for (const m of mueblesEn(0, r.x - 1, r.z - 1, r.x + 1, r.z + 1))
    if ((m.v[8] === EN_PILETA || m.v[8] === EN_FONDO) && m.k !== ED.oculto && Math.hypot(m.x - r.x, m.y - r.y, m.z - r.z) < 0.2) return { ...r, ok: false, por: 'Ahí ya hay una' };
  return r;
}
// la pared que se señala: la que toca el rayo o, si está cortada, la más cercana en el piso
function bordeEn(p) {
  const r = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel);
  if (r) return r;
  if (!p.t) return null;
  let m = null,
    e = 0.5;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++)
      for (let d = 0; d < 2; d++) {
        const x = Math.floor(p.x) + i,
          z = Math.floor(p.z) + j,
          v = NIV[ED.nivel].pared.get(claveP(x, z, d));
        if (!v) continue;
        const u = d ? p.z - z : p.x - x,
          w = d ? p.x - x : p.z - z,
          q = Math.hypot(w, Math.max(0, -u, u - 1));
        if (q < e) [m, e] = [{ n: ED.nivel, x, z, d, u: clamp(u, 0, 0.999), lado: w > 0 ? 0 : 1, v, t: p.t }, q];
      }
  return m;
}
// los muebles del piso en el que se está, alrededor de lo que se mira
const cercaDeObra = () => (MG ? mueblesEn(ED.nivel, MG.bx, 0, MG.bx + 127, 127) : mueblesEn(ED.nivel, ED.fx - 70, ED.fz - 70, ED.fx + 70, ED.fz + 70));
// el mueble que se señala
function muebleEn(p, filtro) {
  let m = null,
    t = p.t ? p.t + 0.6 : 200;
  const pil = enPileta(p);
  if (pil) t = Math.max(t, pil.t + 0.3);
  for (const q of cercaDeObra()) {
    if (!q.def || q.k === ED.oculto || (filtro && !filtro(q))) continue;
    const r = rayoCaja(p.o, p.d, q, 0.02);
    if (r !== null && r < t) [m, t] = [q, r];
  }
  return m && Object.assign(Object.create(m), { t });
}
// el techo que se señala, tal como se ve: contra sus triángulos
const TRI_T = new WeakMap();
function techoEn(p) {
  let mejor = null;
  if (p.G && !p.enG) return conOrigenG(p.o[0] > GIRO_X ? p.o[0] : p.G.bx, () => techoEn({ ...p, enG: true }));
  const o = [p.o[0] - ORIGEN[0], p.o[1], p.o[2] - ORIGEN[1]],
    d = p.d;
  for (const [{ n, techos }] of p.G ? p.G.trozos.map(T => [T]) : VISTOS) {
    if (n > ED.nivel || !seVe(n, 'techo')) continue;
    for (const t of techos) {
      let T = TRI_T.get(t);
      if (!T) {
        const M = new Malla(512);
        techo(M, t);
        T = new Float32Array(M.n * 3);
        for (let i = 0; i < M.n; i++) for (let j = 0; j < 3; j++) T[i * 3 + j] = M.F[i * 8 + j];
        TRI_T.set(t, T);
      }
      for (let i = 0; i < T.length; i += 9) {
        const ax = T[i],
          ay = T[i + 1],
          az = T[i + 2],
          ux = T[i + 3] - ax,
          uy = T[i + 4] - ay,
          uz = T[i + 5] - az,
          vx = T[i + 6] - ax,
          vy = T[i + 7] - ay,
          vz = T[i + 8] - az,
          px = d[1] * vz - d[2] * vy,
          py = d[2] * vx - d[0] * vz,
          pz = d[0] * vy - d[1] * vx,
          det = ux * px + uy * py + uz * pz;
        if (Math.abs(det) < 1e-9) continue;
        const sx = o[0] - ax,
          sy = o[1] - ay,
          sz = o[2] - az,
          a = (sx * px + sy * py + sz * pz) / det;
        if (a < 0 || a > 1) continue;
        const qx = sy * uz - sz * uy,
          qy = sz * ux - sx * uz,
          qz = sx * uy - sy * ux,
          b = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
        if (b < 0 || a + b > 1) continue;
        const l = (vx * qx + vy * qy + vz * qz) / det;
        if (l > 0.01 && (!mejor || l < mejor.t)) mejor = { t: l, k: t.k, v: t.v, n };
      }
    }
  }
  return mejor;
}
// una casa que es todo techo: cuánto sube, según la caída elegida; y la caída que sale de una que ya está
const ALTO_CASA = pe => 2.55 + 1.3 * pe,
  largoCasa = (t, c, g) => {
    const [a, b] = [c[4] - c[2], c[5] - c[3]],
      l = g & 1 ? a : b;
    return t === 'agua1' ? l * 0.6 : l / 2;
  },
  pendienteCasa = (t, c, g, pe) => +(ALTO_CASA(pe) / largoCasa(t, c, g)).toFixed(4),
  caidaDe = (c, v) => (v[3] & 4 ? +((v[4] * largoCasa(v[0], c, v[3]) - 2.55) / 1.3).toFixed(2) : v[4]);
// las puertas y ventanas tienen que entrar abajo de la pendiente
function entraEnCasa(n, x, z, d, def) {
  const t = cortaPared(n, x, z, d);
  if (!t) return true;
  const F = (t.forma ||= formaTecho(t)),
    y = n * H + def.hueco[3] - 0.02;
  return [def.hueco[0], def.hueco[1]].every(u => (F.alto(d ? x : x + u, d ? z + u : z) ?? 0) >= y);
}
// el piso, las paredes y la puerta de una casa que es todo techo
function armarCasaT(n, x0, z0, x1, z1, v, desde) {
  const ops = [],
    N = NIV[n],
    t = PAREDES.get(SEL.pared[0])?.cierra ? SEL.pared[0] : 'entera',
    muro = (x, z, d, mas) => N.pared.has(claveP(x, z, d)) || ops.push([`p|${n}|${x}|${z}|${d}`, [t, mas ? 'liso' : 'revoque', 0, mas ? 'revoque' : 'liso', 0]]);
  for (let x = x0; x < x1; x++) muro(x, z0, 0, true), muro(x, z1, 0, false);
  for (let z = z0; z < z1; z++) muro(x0, z, 1, true), muro(x1, z, 1, false);
  for (let x = x0; x < x1; x++)
    for (let z = z0; z < z1; z++) {
      const q = N.piso.get(claveC(x, z));
      if ((!q || q.solo) && !N.agujero.has(claveC(x, z)) && !N.pil.has(claveC(x, z))) ops.push([`s|${n}|${x}|${z}`, ['parquet', 0]]);
    }
  // la puerta va en el medio de un frente donde entre, del lado del que se mira
  const w = { k: '', v, n, x0, z0, x1, z1, def: TECHOS.get(v[0]) },
    F = formaTecho(w);
  let mejor = null;
  for (const id of ['doble', 'centrada', 'simple']) {
    const def = ABERTURAS.get(id);
    if (!def) continue;
    for (const [d, f] of [[1, x0], [1, x1], [0, z0], [0, z1]]) {
      const [a, b] = d ? [z0, z1] : [x0, x1];
      for (let q = a; q + def.ancho <= b; q++) {
        if (![def.hueco[0], def.hueco[1]].every(u => (F.alto(...(d ? [f, q + u] : [q + u, f])) ?? 0) >= n * H + def.hueco[3] - 0.02)) continue;
        const m = q + def.ancho / 2,
          // bien al medio, si se puede doble, y del lado del que se mira
          lejos = Math.abs(m - (a + b) / 2) * 1e4 + ['doble', 'centrada', 'simple'].indexOf(id) * 1e3 + Math.min(900, Math.hypot((d ? f : m) - desde[0], (d ? m : f) - desde[1]));
        if (!mejor || lejos < mejor[0]) mejor = [lejos, [`a|${n}|${d ? f : q}|${d ? q : f}|${d}`, [id, 0, 0]]];
      }
    }
  }
  if (mejor && ![...N.hueco.values()].some(h => h.o.x >= x0 && h.o.x <= x1 && h.o.z >= z0 && h.o.z <= z1)) ops.push(mejor[1]);
  return ops;
}
const techoElegido = () => (SEL.techoK && DATOS.has(SEL.techoK) ? SEL.techoK : null);
function elegirTecho(k) {
  if (k && !puede([k, null], YO, admin())) return aviso(porQue([k, null]));
  SEL.techoK = k;
  SEL.techoAbajo = false;
  SEL.marca = performance.now() + 700;
  if (k) {
    const v = DATOS.get(k);
    SEL.techo = [v[0], v[3] & 4 ? 1 : 0, v[1], v[2], caidaDe(partir(k), v), v[5] || null, v[6] || 0];
  }
  pintarBarra();
}
// lo que se cambia en la barra va al techo elegido
function cambiarTecho(gira = 0, vivo = false) {
  const k = techoElegido();
  if (!k) return false;
  const [t_, , f, c, pe, fa, ca] = SEL.techo,
    casa = DATOS.get(k)[3] & 4,
    t = casa && !TECHOS.get(t_)?.hastiales ? DATOS.get(k)[0] : t_;
  // girarla dejaría la puerta contra la caída
  if (casa && gira) return (aviso('Esta casa no se gira: sacala y armala para el otro lado'), true);
  const g = (DATOS.get(k)[3] + gira) & 3,
    v = [t, f, c, g | casa, casa ? pendienteCasa(t, partir(k), g, pe) : pe];
  if (fa) v.push(fa, ca || 0);
  return vivo ? enVivo([[k, v]]) : hacer([[k, v]]);
}
// ---------- cualquier otra cosa ya puesta: qué partes tiene y cómo está pintada ----------
const cosaElegida = () => (SEL.cosaK && DATOS.has(SEL.cosaK) ? SEL.cosaK : null);
function elegirCosa(k) {
  if (k && !puede([k, DATOS.get(k)], YO, admin())) return aviso(porQue([k, DATOS.get(k)]));
  SEL.cosaK = k;
  SEL.parte = '';
  SEL.marca = performance.now() + 700;
  pintarBarra();
}
const PARTES_ESC = [
  { k: '', nombre: 'Escalones', piso: true },
  { k: 'lado', nombre: 'Costados', color: aHex(CAL) },
];
// { nombre, partes, v: su pintura, poner(v): el valor nuevo }
function cosaDe(k) {
  const v = DATOS.get(k),
    con = i => q => {
      const w = v.slice();
      w[i] = q;
      return w;
    };
  if (k[0] === 'm') {
    const d = MUEBLES.get(v[0]);
    return d && { nombre: d.nombre, partes: partesDe(d), colores: d.colores, v: v[6], poner: con(6) };
  }
  if (k[0] === 'a') {
    const d = ABERTURAS.get(v[0]);
    return d && { nombre: d.nombre, partes: partesDe(d), colores: d.colores, v: v[1], poner: con(1) };
  }
  if (k[0] === 'p') {
    const d = PAREDES.get(v[0]);
    return d && { nombre: d.nombre, partes: partesDe(d), colores: d.colores, v: v[2], poner: con(2) };
  }
  if (k[0] === 'e')
    return {
      nombre: 'Escalera',
      claves: escaleraEntera(k), // las que están pegadas se pintan juntas
      partes: PARTES_ESC.map(q => (q.piso ? { ...q, color: acab('piso', v[1]).colores[0] } : q)),
      colores: acab('piso', v[1]).colores,
      v: [v[2] || 0, v[1], ...(v[3] ? ['lado', v[4] || 0, v[3]] : [])],
      poner: q => {
        const [c, f] = parteDe(q, ''),
          [cl, fl] = parteDe(q, 'lado');
        return [v[0], f || v[1], c || 0, ...(cl || fl ? [fl || 'liso', cl || aHex(CAL)] : [])];
      },
    };
  return null;
}
// lo que se señala: el mueble, la puerta o ventana, la baranda o la escalera
function cosaEn(p) {
  const m = muebleEn(p),
    b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel),
    e = escaleraEn(p),
    t = Math.min(b ? b.t + 0.05 : 1e9, e ? e.t : 1e9);
  if (m && m.t < t) return m.k;
  if (e && e.t <= t) return e.k;
  if (!b) return null;
  return huecoEn(b.x, b.z, b.d)?.o.k || (PAREDES.get(b.v[0])?.dibujar ? kP(b.x, b.z, b.d) : null);
}
// la escalera que se señala, escalón por escalón
function escaleraEn(p) {
  let mejor = null;
  const y0 = altoDe(ED.nivel),
    alto = altoDe(ED.nivel + 1) - y0;
  for (const [T] of VISTOS) if (T.n === ED.nivel) for (const e of T.escaleras) {
    const [dx, dz] = RUMBO[e.v[0] & 3];
    for (let i = 0; i < ESCALONES; i++) {
      const a = (i * 4) / ESCALONES,
        b = a + 4 / ESCALONES,
        y = y0 + ((i + 1) * alto) / ESCALONES,
        X = dx > 0 ? [e.x + a, e.x + b] : dx < 0 ? [e.x + 1 - b, e.x + 1 - a] : [e.x, e.x + 1],
        Z = dz > 0 ? [e.z + a, e.z + b] : dz < 0 ? [e.z + 1 - b, e.z + 1 - a] : [e.z, e.z + 1];
      let n = 0,
        f = 1e9;
      [X, [y - 0.5, y], Z].forEach(([q, w], c) => {
        const t0 = (q - p.o[c]) / (p.d[c] || 1e-9),
          t1 = (w - p.o[c]) / (p.d[c] || 1e-9);
        n = Math.max(n, Math.min(t0, t1));
        f = Math.min(f, Math.max(t0, t1));
      });
      if (n <= f && (!mejor || n < mejor.t)) mejor = { k: e.k, t: n };
    }
  }
  return mejor;
}
function borrarTecho() {
  finVivo();
  const k = techoElegido();
  SEL.techoK = null;
  if (k && hacer([[k, null]])) sonar('saca');
}
const kP = (x, z, d, n = ED.nivel) => `p|${n}|${x}|${z}|${d}`,
  kA = (x, z, d, n = ED.nivel) => `a|${n}|${x}|${z}|${d}`,
  kS = (x, z, n = ED.nivel) => `s|${n}|${x}|${z}`;
const huecoEn = (x, z, d) => NIV[ED.nivel].hueco.get(claveP(x, z, d));
// borrar una pared se lleva su puerta, su ventana y lo que tenga colgado
function borrarPared(x, z, d) {
  const l = [[kP(x, z, d), null]],
    h = huecoEn(x, z, d);
  if (h) l.push([h.o.k, null]);
  for (const m of mueblesEn(ED.nivel, x - 2, z - 2, x + 2, z + 2)) if (m.v[8] === claveP(x, z, d)) l.push([m.k, null]);
  for (const q of trozoEn(ED.nivel, x, z)?.dibujos || []) if (q.v[1] === x && q.v[2] === z && q.v[3] === d) l.push([q.k, null]);
  return l;
}
// una lista de tramos en línea recta entre dos puntos de la grilla
function tramos(a, b) {
  const l = [],
    dx = b[0] - a[0],
    dz = b[1] - a[1];
  if (Math.abs(dx) >= Math.abs(dz)) for (let x = Math.min(a[0], b[0]); x < Math.max(a[0], b[0]); x++) l.push([x, a[1], 0]);
  else for (let z = Math.min(a[1], b[1]); z < Math.max(a[1], b[1]); z++) l.push([a[0], z, 1]);
  return l.slice(0, 80);
}
const rect = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
const paredNueva = (x, z, d) => {
  const [t, c] = SEL.pared,
    def = PAREDES.get(t);
  if (def?.dibujar) return [t, 'liso', c, 'liso', 0];
  const lado = q => (q ? 'liso' : 'revoque'),
    A = habitacion(ED.nivel, x, z),
    B = d ? habitacion(ED.nivel, x - 1, z) : habitacion(ED.nivel, x, z - 1);
  return A || B ? [t, lado(A), 0, lado(B), 0] : [t, 'liso', 0, 'liso', 0];
};
const nudo = p => [Math.round(p.x), Math.round(p.z)],
  celda = p => [Math.floor(p.x), Math.floor(p.z)];

// ---------- los muebles: dónde quedan ----------
const pisoY = (n, x, z) => (n ? altoDe(n) : NIV[0].piso.has(claveC(Math.floor(x), Math.floor(z))) ? PISO0 : NIV[0].pil.size && pileEn(x, z) ? -pileEn(x, z)[0] / 100 : mundoY(x, z));
const esquinasDe = (c, x, z, a, mas = 0) => {
  const s = Math.sin(a),
    k = Math.cos(a);
  return [
    [c[0] + mas, c[4] + mas],
    [c[1] - mas, c[4] + mas],
    [c[1] - mas, c[5] - mas],
    [c[0] + mas, c[5] - mas],
  ].map(([u, w]) => [x + u * k + w * s, z - u * s + w * k]);
};
// dos rectángulos girados: ¿se pisan?
function sePisan(A, B) {
  for (const P of [A, B])
    for (let i = 0; i < 2; i++) {
      const ex = P[i + 1][0] - P[i][0],
        ez = P[i + 1][1] - P[i][1],
        n = [-ez, ex],
        pr = Q => Q.map(q => q[0] * n[0] + q[1] * n[1]),
        a = pr(A),
        b = pr(B);
      if (Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a)) return false;
    }
  return true;
}
// ¿se ve el cielorraso antes que la pared?
const seApuntaAlTecho = (p, b) => p.o[1] + p.d[1] * b.t > (ED.nivel + 1) * H - LOSA;
// a qué altura queda algo colgado: donde se apunta, o la que se eligió en la barra. Se acomoda sola a la de siempre y a la de lo que tiene al lado
function alturaEn(def, p, b, r, base, fino) {
  const c = def.caja,
    medio = (c[2] + c[3]) / 2,
    tope = (habitacion(r.n, Math.floor(r.x + Math.sin(angulo(r.r)) * 0.3), Math.floor(r.z + Math.cos(angulo(r.r)) * 0.3)) ? H - LOSA : H) - 0.02,
    comun = def.pared || def.cielo ? 2.45 - medio : 0;
  let y = comun;
  if (SEL.altura !== null) y = SEL.altura - medio;
  else if (b.t !== p.t) {
    y = p.o[1] + p.d[1] * b.t - base - medio;
    if (!fino) {
      const l = [comun];
      for (const m of mueblesEn(r.n, r.x - 5, r.z - 5, r.x + 5, r.z + 5)) if (m.def?.en === 'w' && m.k !== ED.oculto) l.push(m.y + (m.def.caja[2] + m.def.caja[3]) / 2 - base - medio);
      const cerca = l.reduce((a, q) => (Math.abs(q - y) < Math.abs(a - y) ? q : a));
      y = Math.abs(cerca - y) < 0.09 ? cerca : Math.round((y + medio) * 20) / 20 - medio;
    }
  }
  return base + clamp(y, 0.02 - c[2], Math.max(0.02 - c[2], tope - c[3]));
}
function ubicar(def, p, giro, fino) {
  // las luces también van adentro de una pileta
  if (def.pared || (def.en === 'w' && def.luz !== undefined)) {
    const q = enPileta(p);
    if (q && !(q.fondo && !def.fondo) && !rayoPared(p.o, p.d, q.t, 1, 0)) return ubicarEnPileta(def, q, giro, fino);
  }
  // una luz chica de techo va en la pared si es lo que se señala
  if (def.pared) {
    const b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel);
    if (b && cierraDe(b.v) && !seApuntaAlTecho(p, b)) def = def.pared;
  }
  const n = ED.nivel,
    c = def.caja,
    red = (v, q) => Math.round(v / q) * q;
  let r = { n, x: 0, y: 0, z: 0, r: giro, w: 0, ok: true, por: '' };
  if (def.en === 'w') {
    const b = bordeEn(p);
    if (!b || !cierraDe(b.v)) {
      if (!p.t) return null;
      return { ...r, x: p.x, z: p.z, y: pisoY(n, p.x, p.z), ok: false, por: 'Va colgado de una pared' };
    }
    const u = red(b.u, fino ? 0.05 : 0.25),
      nr = b.lado ? -1 : 1,
      q = GRUESO / 2 - c[4] + 0.004;
    r = { ...r, w: claveP(b.x, b.z, b.d), r: b.d ? (b.lado ? 6 : 2) : b.lado ? 4 : 0 };
    r.x = b.d ? b.x + nr * q : b.x + u;
    r.z = b.d ? b.z + u : b.z + nr * q;
    const piso = n * H + (n ? 0 : pisoY(n, b.x + (b.d ? nr * 0.5 : 0.5), b.z + (b.d ? 0.5 : nr * 0.5)));
    r.y = alturaEn(def, p, b, r, piso, fino);
    r.alto = r.y - piso + (c[2] + c[3]) / 2;
    // en el aire de una puerta o una ventana no se puede colgar nada; una cortina, que la pasa, sí
    const o = huecoEn(b.x, b.z, b.d),
      g = o && huecoDe(o.o),
      e = u + o?.i,
      m = (c[1] - c[0]) / 2;
    if (g && e - m > g[0] && e + m < g[1] && r.y - n * H + c[2] > g[2] && r.y - n * H + c[3] < g[3]) return { ...r, ok: false, por: 'Ahí hay una ' + o.o.def.clase };
  } else {
    if (!p.t) return null;
    let x = p.x,
      z = p.z,
      y = null;
    if (def.en === 's') {
      // arriba de una mesa, una mesada, una repisa...
      let t = 1e9;
      for (const m of cercaDeObra()) {
        if (!m.def?.sup || m.n !== n || m.k === ED.oculto) continue;
        const q = (m.y + m.def.sup - p.o[1]) / p.d[1],
          X = p.o[0] + p.d[0] * q,
          Z = p.o[2] + p.d[2] * q;
        if (q > 0 && q < t && distanciaA(m, X, Z) === 0) [t, x, z, y] = [q, X, Z, m.y + m.def.sup];
      }
    }
    const g = fino || y !== null ? 0.05 : 0.25,
      par = giro % 4 === 2,
      ancho = par ? c[5] - c[4] : c[1] - c[0],
      hondo = par ? c[1] - c[0] : c[5] - c[4],
      // el borde, y no el centro, es el que cae en la grilla
      cae = (v, l) => (giro % 2 || fino || y !== null || def.en === 't' ? red(v, def.en === 't' ? 0.25 : g) : red(v - l / 2, 0.25) + l / 2);
    r.x = cae(x, Math.round(ancho * 4) / 4);
    r.z = cae(z, Math.round(hondo * 4) / 4);
    r.y = y ?? pisoY(n, r.x, r.z);
    if (def.en === 't') r.y = n * H;
    if (y === null && !(giro % 2) && def.en !== 't') arrimar(r, c);
  }
  if (n && def.en !== 'w' && !NIV[n].piso.has(claveC(Math.floor(r.x), Math.floor(r.z)))) {
    // en una loma, en la montaña o en otro planeta el suelo está a la altura de un piso: se apoya en la tierra, sin tener que construir antes
    const g = def.en === 't' ? 0 : AGUA.relieve?.(r.x, r.z) || 0;
    if (g < 0.3 || Math.abs(g - n * H) > H) return { ...r, ok: false, por: 'Ahí no hay piso' };
    r.y = g;
  }
  if (!fino) {
    const e = esquinasDe(c, r.x, r.z, angulo(r.r), 0.03),
      y0 = r.y + c[2],
      y1 = r.y + c[3];
    if (def.en !== 'a')
      for (const m of mueblesEn(n, r.x - 6, r.z - 6, r.x + 6, r.z + 6)) {
        if (!m.def || m.def.en === 'a' || m.k === ED.oculto || Math.abs(m.x - r.x) > 6 || Math.abs(m.z - r.z) > 6) continue;
        const d = m.def.caja;
        if (m.y + d[2] > y1 - 0.02 || m.y + d[3] < y0 + 0.02) continue;
        // lo que va arriba de un mueble alto con adornos igual entra
        if (def.en === 's' && m.def.sup && Math.abs(m.y + m.def.sup - r.y) < 0.02) continue;
        if (sePisan(e, esquinasDe(d, m.x, m.z, m.a, 0.03))) return { ...r, ok: false, por: 'Choca con ' + m.def.nombre.toLowerCase() };
      }
    if (def.en !== 'w' && def.en !== 't') {
      const X = e.map(q => q[0]),
        Z = e.map(q => q[1]);
      for (let i = Math.floor(Math.min(...X)); i <= Math.ceil(Math.max(...X)); i++)
        for (let k = Math.floor(Math.min(...Z)); k <= Math.ceil(Math.max(...Z)); k++)
          for (let d = 0; d < 2; d++) {
            const v = NIV[n].pared.get(claveP(i, k, d));
            if (!v || (PAREDES.get(v[0])?.alto || H) + n * H < y0) continue;
            const w = 0.03,
              q = d ? [[i - w, k], [i + w, k], [i + w, k + 1], [i - w, k + 1]] : [[i, k - w], [i + 1, k - w], [i + 1, k + w], [i, k + w]];
            if (sePisan(e, q)) return { ...r, ok: false, por: 'Hay una pared' };
          }
    }
  }
  return r;
}
// si quedó a centímetros de una pared, se apoya en ella
function arrimar(r, c) {
  const e = esquinasDe(c, r.x, r.z, angulo(r.r)),
    x0 = Math.min(...e.map(q => q[0])),
    x1 = Math.max(...e.map(q => q[0])),
    z0 = Math.min(...e.map(q => q[1])),
    z1 = Math.max(...e.map(q => q[1])),
    N = NIV[r.n],
    hay = (x, z, d) => {
      const v = N.pared.get(claveP(x, z, d));
      return v && !PAREDES.get(v[0])?.dibujar;
    },
    m = GRUESO / 2 + 0.006,
    cx = Math.floor((x0 + x1) / 2),
    cz = Math.floor((z0 + z1) / 2);
  const mejor = (bordes, d, otro) => {
    let s = 0,
      q = 0.24;
    for (const [borde, lado] of bordes)
      for (const l of [Math.round(borde)]) {
        if (!(d ? hay(l, otro, 1) : hay(otro, l, 0))) continue;
        const dif = l + lado * m - borde;
        if (Math.abs(dif) < q) [s, q] = [dif, Math.abs(dif)];
      }
    return s;
  };
  r.x += mejor([[x0, 1], [x1, -1]], 1, cz);
  r.z += mejor([[z0, 1], [z1, -1]], 0, cx);
}
const valorMueble = (id, color, r, estado = 0) => [id, r.n, +r.x.toFixed(3), +r.y.toFixed(3), +r.z.toFixed(3), r.r, color || 0, estado, r.w || 0];
function soltarMueble() {
  if (!ED.oculto) return;
  ED.oculto = null;
  ED.lleva = null;
}
// lo apoyado encima de un mueble
const encimaDe = m =>
  !m.def?.sup ? [] : [...mueblesEn(m.n, m.x - 5, m.z - 5, m.x + 5, m.z + 5)].filter(q => q.k !== m.k && q.def?.en === 's' && q.n === m.n && Math.abs(q.y - m.y - m.def.sup) < 0.03 && distanciaA(m, q.x, q.z) < 0.05);

// lo que se tiene levantado se va, con lo que tenga encima: se borra, o vuelve al inventario si otro mod lleva la cuenta
function sacarLevantado() {
  if (!ED.oculto) return;
  const l = [[ED.oculto, null], ...ED.lleva.encima.map(o => [o.k, null])];
  const era = [ED.oculto, ED.lleva];
  soltarMueble();
  // si no se puede, sigue levantado
  if (hacer(l) === false) [ED.oculto, ED.lleva] = era;
  pintarBarra();
}

// ---------- las herramientas ----------
// cada una: mirar(p) dice qué haría ahora, sin hacerlo: { ops, mal } ; el clic lo hace. "arrastra": se aprieta en un punto y se suelta en otro
const TOOLS = {
  mano: {
    nombre: 'Mover',
    pista: () => (ED.oculto ? `Clic para dejarlo · R lo gira · Supr lo ${window.CONSTRUIR.caja?.guarda?.() ? 'guarda en el inventario' : 'borra'} · Esc lo devuelve` : 'Tocá un mueble para levantarlo'),
    mirar: p => {
      if (ED.lleva) return (ED.va = colocar(p, MUEBLES.get(ED.lleva.v[0]), ED.lleva.v[6], ED.lleva));
      const m = muebleEn(p),
        di = dibujoEn(p);
      if (di && (!m || di.t < m.t)) return { resalta: [di.k], toma: di };
      return m && { resalta: [m.k], tono: 'ambar', levanta: m };
    },
    clic: (p, q) => {
      if (ED.lleva) {
        if (!q || q.mal) return q && aviso(q.mal);
        const l = q.ops,
          e = ED.lleva;
        ED.oculto = ED.lleva = null;
        // lo que tenía encima va con él
        const [, v] = l[0],
          g = angulo(v[5]) - e.a,
          s = Math.sin(g),
          k = Math.cos(g);
        for (const o of e.encima) {
          const dx = o.x - e.x,
            dz = o.z - e.z,
            w = o.v.slice();
          w[1] = v[1];
          w[2] = +(v[2] + dx * k + dz * s).toFixed(3);
          w[3] = +(v[3] + o.y - e.y).toFixed(3);
          w[4] = +(v[4] - dx * s + dz * k).toFixed(3);
          w[5] = (((o.v[5] + v[5] - e.v[5]) % 8) + 8) % 8;
          l.push([o.k, w]);
        }
        // y lo que otro mod quiera que lo siga
        for (const o of window.CONSTRUIR.alMover?.(contextoDe(e), v, angulo(v[5])) || []) if (!l.some(q => q[0] === o[0])) l.push(o);
        hacer(l);
        pintarBarra();
        return;
      }
      if (q?.toma) {
        elegir('dibujo');
        return tomarDibujo(q.toma);
      }
      if (!q?.levanta) return;
      const m = q.levanta;
      if (!puede([m.k, null], YO, admin())) return aviso(porQue([m.k, null]));
      ED.oculto = m.k;
      ED.lleva = Object.assign(Object.create(m), { encima: encimaDe(m) });
      ED.va = null;
      SEL.giro = m.v[5];
      pintarBarra();
        },
  },
  pared: {
    nombre: 'Pared',
    pista: 'Arrastrá para levantar una pared · con Mayús, un cuarto entero · con Ctrl, la borrás',
    arrastra: nudo,
    mirar: (p, a) => {
      if (!p.t) return null;
      if (p.mayus && a) return TOOLS.cuarto.mirar(p, a);
      const b = nudo(p);
      if (!a) return { poste: b };
      const l = tramos(a, b);
      if (p.ctrl) return { borra: l.filter(([x, z, d]) => NIV[ED.nivel].pared.has(claveP(x, z, d))).flatMap(q => borrarPared(...q)), poste: b };
      return { ops: l.filter(([x, z, d]) => NIV[ED.nivel].pared.get(claveP(x, z, d))?.[0] !== SEL.pared[0]).map(q => [kP(...q), paredNueva(...q)]), poste: b, largo: l.length };
    },
  },
  cuarto: {
    nombre: 'Cuarto',
    pista: 'Arrastrá en diagonal y sale un cuarto con piso y cielorraso',
    arrastra: nudo,
    mirar: (p, a) => {
      if (!p.t) return null;
      const b = nudo(p);
      if (!a) return { poste: b };
      const [x0, z0, x1, z1] = rect(a, b);
      if (x1 === x0 || z1 === z0) return { poste: b };
      if (x1 - x0 > 40 || z1 - z0 > 40) return { poste: b, mal: 'Hasta 40 metros de lado' };
      let mal = '';
      const ops = [],
        N = NIV[ED.nivel],
        t = PAREDES.get(SEL.pared[0])?.cierra ? SEL.pared[0] : 'entera',
        muro = (x, z, d, adentroA) => {
          if (N.pared.has(claveP(x, z, d))) return;
          const A = adentroA || habitacion(ED.nivel, x, z),
            B = !adentroA || (d ? habitacion(ED.nivel, x - 1, z) : habitacion(ED.nivel, x, z - 1));
          ops.push([kP(x, z, d), [t, A ? 'liso' : 'revoque', 0, B ? 'liso' : 'revoque', 0]]);
        };
      for (let x = x0; x < x1; x++) {
        muro(x, z0, 0, true);
        muro(x, z1, 0, false);
      }
      for (let z = z0; z < z1; z++) {
        muro(x0, z, 1, true);
        muro(x1, z, 1, false);
      }
      for (let x = x0; x < x1; x++)
        for (let z = z0; z < z1; z++) {
          const q = N.piso.get(claveC(x, z));
          mal ||= malPiso(x, z);
          if ((!q || q.solo) && !N.agujero.has(claveC(x, z)) && !N.pil.has(claveC(x, z))) ops.push([kS(x, z), conApoyo(['parquet', 0], x, z)]);
        }
      return { ops, mal, poste: b, medida: [x1 - x0, z1 - z0] };
    },
  },
  puerta: { nombre: 'Puertas', pista: 'Tocá una pared para ponerla · R cambia para dónde abre · con Ctrl, la sacás', mirar: p => mirarAbertura(p, 'puerta') },
  ventana: { nombre: 'Ventanas', pista: 'Tocá una pared para ponerla · con Ctrl, la sacás', mirar: p => mirarAbertura(p, 'ventana'), sigue: true },
  piso: {
    nombre: 'Pisos',
    pista: 'Arrastrá para poner piso · con Mayús, todo el cuarto · con Ctrl, lo sacás',
    arrastra: celda,
    mirar: (p, a) => {
      if (!p.t) return null;
      const c = celda(p),
        l = [];
      if (p.mayus) {
        const h = habitacion(ED.nivel, ...c);
        if (h) for (const q of CUARTOS.get(h).celdas) l.push(q);
        else l.push(c);
      } else {
        const [x0, z0, x1, z1] = rect(a || c, c);
        for (let x = x0; x <= Math.min(x1, x0 + 60); x++) for (let z = z0; z <= Math.min(z1, z0 + 60); z++) l.push([x, z]);
      }
      const N = NIV[ED.nivel];
      if (p.ctrl) return { borra: borrarPisos(l.filter(q => DATOS.has(kS(...q)))) };
      return {
        ops: l.filter(q => !N.agujero.has(claveC(...q))).flatMap(q => [[kS(...q), conApoyo(SEL.piso, ...q)], ...(!ED.nivel && N.pil.has(claveC(...q)) ? [[kQ(...q), null]] : [])]).concat(ED.nivel ? [] : lucesDePileta(l, null)),
        mal: l.map(q => malPiso(...q)).find(Boolean) || '',
        pinta: true,
      };
    },
  },
  pintar: {
    nombre: 'Pintar',
    pista: () => PISTA_PINTAR[SEL.que] + (SEL.que === 'cosa' ? '' : ' · con Ctrl, copiás su pintura'),
    sigue: true,
    mirar: p => {
      if (SEL.que === 'cosa') {
        const k = cosaEn(p);
        return k ? { toca: k, resalta: k === SEL.cosaK ? [] : k[0] === 'e' ? escaleraEntera(k) : [k] } : { suelta: true };
      }
      const pin = SEL.pinturas[SEL.que];
      if (SEL.que === 'cielo') return mirarCielo(p, pin);
      const te = SEL.que !== 'dentro' && techoEn(p);
      if (SEL.que === 'techo') {
        if (!te) return null;
        if (p.ctrl) return { copia: [te.v[1], te.v[2]], resalta: [te.k] };
        const v = te.v.slice();
        [v[1], v[2]] = pin;
        return { ops: [[te.k, v]], pinta: true };
      }
      const b = bordeEn(p);
      if (!b || PAREDES.get(b.v[0])?.dibujar || (te && te.t < b.t)) return null;
      // la cara que se pidió, sin importar de qué lado se la toque
      const A = !!habitacion(ED.nivel, b.x, b.z),
        B = !!(b.d ? habitacion(ED.nivel, b.x - 1, b.z) : habitacion(ED.nivel, b.x, b.z - 1));
      if (SEL.que === 'fuera' && A && B) return { mal: 'Esa pared tiene un cuarto de cada lado: pintala con "Paredes de adentro"', resalta: [kP(b.x, b.z, b.d)] };
      if (A !== B) b.lado = (SEL.que === 'dentro') === A ? 0 : 1;
      const i = b.lado ? 3 : 1;
      if (p.ctrl) return { copia: [b.v[i], b.v[i + 1]], resalta: [kP(b.x, b.z, b.d)], tono: 'ambar' };
      const l = p.mayus || SEL.todo ? contorno(b) : [[b.x, b.z, b.d, b.lado]],
        m = new Map();
      for (const [x, z, d, s] of l) {
        const k = kP(x, z, d),
          v = (m.get(k) || NIV[ED.nivel].pared.get(claveP(x, z, d))).slice();
        [v[s ? 3 : 1], v[s ? 4 : 2]] = pin;
        m.set(k, v);
      }
      return { ops: [...m], pinta: true };
    },
    clic: (p, q) => {
      if (SEL.que === 'cosa') {
        // arrastrando no se va cambiando de cosa
        if (arr && arr.hechas.size > 1) return;
        return q && elegirCosa(q.toca && q.toca !== SEL.cosaK ? q.toca : null);
      }
      if (q?.copia) {
        SEL.pinturas[SEL.que] = [q.copia[0], q.copia[1]];
        pintarBarra();
      } else if (q?.mal) aviso(q.mal);
      else if (q?.ops) hacer(q.ops);
    },
  },
  escalera: {
    nombre: 'Escalera',
    pista: () => (SEL.baja ? 'Clic para cavar: baja al sótano desde donde tocás · R la gira · con G vas al piso de abajo' : 'Clic para ponerla: abre sola el hueco en el piso de arriba · R la gira'),
    mirar: p => {
      if (!p.t) return null;
      if (SEL.baja) return mirarBajada(p);
      if (ED.nivel >= NIVELES - 1) return { mal: 'Es el último piso' };
      const c = celda(p),
        r = (SEL.giro >> 1) & 3,
        ops = [[`e|${ED.nivel}|${c[0]}|${c[1]}`, [r, ...pinturaEsc()]]];
      let mal = '';
      for (let i = 0; i < 4; i++) {
        const x = c[0] + RUMBO[r][0] * i,
          z = c[1] + RUMBO[r][1] * i;
        if (i) {
          const e = RUMBO[r][0] ? claveP(RUMBO[r][0] > 0 ? x : x + 1, z, 1) : claveP(x, RUMBO[r][1] > 0 ? z : z + 1, 0);
          if (NIV[ED.nivel].pared.has(e)) mal = 'La cruza una pared';
        }
        if (NIV[ED.nivel].agujero.has(claveC(x, z))) mal = 'Ahí llega otra escalera';
      }
      return { ops, mal };
    },
  },
  techo: {
    nombre: 'Techo',
    pista: () =>
      techoElegido()
        ? 'Elegí otra forma, tejas o color y cambia solo · R lo gira · Supr lo borra · Esc lo suelta'
        : SEL.techo[1] && ED.nivel >= 0
          ? 'Arrastrá de esquina a esquina y sale una casa que es todo techo, con piso y puerta · R cambia el frente · con Ctrl, la sacás'
          : 'Arrastrá sobre la casa, de esquina a esquina · tocá un techo para cambiarlo · con Ctrl, lo sacás',
    arrastra: p => Object.assign(nudo(p), { te: techoEn(p)?.k }),
    mirar: (p, a) => {
      const b = p.t ? nudo(p) : null;
      // sin arrastrar, se toca el que ya está
      if (!a || (b && a[0] === b[0] && a[1] === b[1])) {
        const k = a ? a.te : techoEn(p)?.k;
        if (k && DATOS.has(k)) return p.ctrl ? { borra: [[k, null]] } : { toca: k, resalta: k === SEL.techoK ? [] : [k], poste: b };
        return { poste: b, suelta: true };
      }
      if (!b) return null;
      const [x0, z0, x1, z1] = rect(a, b);
      if (x1 === x0 || z1 === z0) return { poste: b };
      if (x1 - x0 > 60 || z1 - z0 > 60) return { poste: b, mal: 'Hasta 60 metros de lado' };
      const [t_, enPiso, f, c, pe, fa, ca] = SEL.techo,
        g = ((x1 - x0 >= z1 - z0 ? 0 : 1) + (SEL.giro >> 1)) & 3;
      if (enPiso && ED.nivel >= 0) {
        const t = TECHOS.get(t_)?.hastiales ? t_ : 'aguas2',
          l = g & 1 ? x1 - x0 : z1 - z0;
        if (l < 3) return { poste: b, mal: 'Para que se pueda estar adentro, al menos 3 metros de ancho' };
        const k = `t|${ED.nivel}|${x0}|${z0}|${x1}|${z1}`,
          v = [t, f, c, g | 4, pendienteCasa(t, partir(k), g, pe), ...(fa ? [fa, ca || 0] : [])];
        let mal = '';
        for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) mal ||= malPiso(x, z);
        return { ops: [[k, v], ...armarCasaT(ED.nivel, x0, z0, x1, z1, v, [p.o[0], p.o[2]])], mal, poste: b, medida: [x1 - x0, z1 - z0] };
      }
      const t = t_,
        ops = [[`t|${ED.nivel}|${x0}|${z0}|${x1}|${z1}`, [t, f, c, g, pe, ...(fa ? [fa, ca || 0] : [])]]];
      return { ops, poste: b, medida: [x1 - x0, z1 - z0] };
    },
    clic: (p, q) => {
      if (!q) return;
      if (q.toca) return elegirTecho(q.toca === SEL.techoK ? null : q.toca);
      if (q.suelta || q.ops) SEL.techoK = null;
      if (q.suelta) return pintarBarra();
      // con un techo inclinado, el cuarto llega hasta arriba: el piso que hubiera en el medio se va
      const te = q.ops && !q.mal && q.ops[0],
        [, n, x0, z0, x1, z1] = te ? partir(te[0]) : [];
      ponerlo(te && !TECHOS.get(te[1][0])?.plano ? { ...q, ops: [...q.ops, ...entrepisoDe({ n, x0, z0, x1, z1 })] } : q);
    },
  },
  mueble: {
    nombre: 'Muebles',
    pista: () => {
      const d = MUEBLES.get(SEL.mueble[0]);
      return d?.en === 'w' ? 'Clic en la pared, a la altura que quieras · con Alt va fino y se puede encimar' : d?.pared ? 'Clic en el piso y va en el techo, o en una pared a la altura que quieras. También adentro de una pileta' : 'Clic para ponerlo · R lo gira · con Alt va fino y se puede encimar';
    },
    mirar: p => {
      const def = MUEBLES.get(SEL.mueble[0]);
      return def && (ED.pone = colocar(p, def, SEL.mueble[1]));
    },
  },
  maza: {
    nombre: 'Demoler',
    pista: () => 'Tocá lo que quieras sacar' + (corteDe() && VISTOS.some(([T]) => T.n <= ED.nivel && T.techos.size) ? ' · con V aparecen los techos' : ''),
    mirar: p => {
      const m = muebleEn(p),
        b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel),
        te = techoEn(p),
        es = escaleraEn(p);
      // siempre lo primero que se ve
      if (es && es.t < Math.min(m ? m.t : 1e9, b ? b.t : 1e9, te ? te.t : 1e9)) return { borra: [[es.k, null]] };
      if (te && te.t < Math.min(m ? m.t : 1e9, b ? b.t : 1e9, p.t && te.n < ED.nivel && NIV[ED.nivel].piso.has(claveC(...celda(p))) ? p.t : 1e9)) return { borra: [[te.k, null]] };
      if (m && (!b || m.t < b.t + 0.05)) {
        // lo que tenía encima queda en el piso
        const l = [[m.k, null]];
        for (const o of encimaDe(m)) {
          const w = o.v.slice();
          w[3] = m.y;
          l.push([o.k, w]);
        }
        return { borra: l };
      }
      const di = b && dibujoEn(p);
      if (di) return { borra: [[di.k, null]] };
      const e = b || (p.t && bordeEn(p));
      if (e) {
        const h = huecoEn(e.x, e.z, e.d);
        if (h) {
          const a = h.o.v[2] & 2 ? h.o.def.ancho - h.o.def.hueco[1] : h.o.def.hueco[0],
            c = h.o.v[2] & 2 ? h.o.def.ancho - h.o.def.hueco[0] : h.o.def.hueco[1];
          if (e.u + h.i > a && e.u + h.i < c) return { borra: [[h.o.k, null]] };
        }
        return { borra: borrarPared(e.x, e.z, e.d) };
      }
      if (!p.t) return null;
      const [x, z] = celda(p);
      return DATOS.has(kS(x, z)) ? { borra: borrarPisos([[x, z]]) } : null;
    },
  },
  parcela: {
    nombre: 'Parcelas',
    pista: () => (admin() ? 'Arrastrá para marcar una parcela nueva · tocá una para elegirla' : 'Tocá una parcela para ver de quién es'),
    arrastra: nudo,
    mirar: (p, a) => {
      if (!p.t) return null;
      const b = nudo(p),
        dentro = parcelaEn(p.x, p.z);
      if (!a || (a[0] === b[0] && a[1] === b[1])) return dentro ? { elige: dentro[0], lotes: [dentro[1]] } : { poste: b, elige: null };
      if (!admin()) return { elige: dentro?.[0] ?? null };
      const [x0, z0, x1, z1] = rect(a, b);
      if (x1 - x0 < 4 || z1 - z0 < 4) return { poste: b, lotes: [[x0, z0, x1, z1, '', '']], mal: 'Por lo menos de 4 por 4', medida: [x1 - x0, z1 - z0] };
      if (x1 - x0 > 120 || z1 - z0 > 120) return { poste: b, mal: 'Hasta 120 metros de lado' };
      const choca = parcelas().find(([, v]) => x0 < v[2] && x1 > v[0] && z0 < v[3] && z1 > v[1]),
        id = 'l|nueva';
      return { nueva: [x0, z0, x1, z1], lotes: [[x0, z0, x1, z1, '', '']], poste: b, medida: [x1 - x0, z1 - z0], mal: choca ? 'Se encima con otra' : '', id };
    },
    clic: (p, q) => {
      if (!q) return;
      if (q.nueva) {
        const id = 'l|' + nuevoId(),
          ops = [[id, [...q.nueva, 'Parcela ' + (parcelas().length + 1), '', '', [], []]]];
        if (!modo()[0]) ops.unshift(['c|modo', [1, modo()[1]]]);
        if (hacer(ops)) SEL.parcela = id;
      } else if ('elige' in q) SEL.parcela = q.elige;
          pintarBarra();
    },
  },
};
function colocar(p, def, color, llevado) {
  const giro = def.en === 'w' ? 0 : SEL.giro,
    r = ubicar(def, p, giro, p.alt);
  if (!r) return null;
  return { ops: [[llevado ? llevado.k : 'm|' + (ED.idM ||= nuevoId()), valorMueble(def.id, color, r, llevado ? llevado.v[7] : 0)]], mal: r.ok ? '' : r.por, mueble: true, alto: r.alto };
}
const pinturaEsc = () => [SEL.escalera[0], SEL.escalera[1], ...(SEL.escalera[2] || SEL.escalera[3] ? [SEL.escalera[2] || 'liso', SEL.escalera[3] || aHex(CAL)] : [])];
// una escalera que baja: se entra por donde se toca y sale cuatro metros más allá, un piso más abajo
function mirarBajada(p) {
  const n = ED.nivel - 1,
    c = celda(p),
    r = (SEL.giro >> 1) & 3,
    [dx, dz] = RUMBO[r],
    ops = [[`e|${n}|${c[0] + dx * 3}|${c[1] + dz * 3}`, [(r + 2) & 3, ...pinturaEsc()]]],
    borde = (x, z) => (dx ? claveP(dx > 0 ? x : x + 1, z, 1) : claveP(x, dz > 0 ? z : z + 1, 0));
  if (n < FONDO_MIN + 3) return { mal: 'Más abajo ya no se puede' };
  asegurar(n - 1);
  let mal = '';
  for (let i = 0; i < 4; i++) mal ||= n < 0 ? malPiso(c[0] + dx * i, c[1] + dz * i, n) : '';
  for (let i = 0; i < 4; i++) {
    const x = c[0] + dx * i,
      z = c[1] + dz * i,
      q = claveC(x, z);
    if (i && (NIV[n].pared.has(borde(x, z)) || NIV[n + 1].pared.has(borde(x, z)))) mal = 'La cruza una pared';
    if (NIV[n].escC.has(q) || NIV[n].agujero.has(q)) mal = 'Ahí abajo ya hay otra escalera';
    if (NIV[n + 1].agujero.has(q) || NIV[n + 1].escC.has(q)) mal = 'Ahí ya hay otra escalera';
  }
  // el piso que había ahí se saca, y los muebles no pueden quedar en el aire
  for (let i = 0; i < 4; i++) for (const m of mueblesEn(n + 1, c[0] + dx * i, c[1] + dz * i, c[0] + dx * i, c[1] + dz * i)) if (m.def?.en === 'p' && Math.floor(m.x) === c[0] + dx * i && Math.floor(m.z) === c[1] + dz * i) mal ||= 'Hay un mueble en el medio';
  return { ops, mal };
}
function mirarAbertura(p, clase) {
  const b = bordeEn(p);
  if (!b) return null;
  const h = huecoEn(b.x, b.z, b.d);
  if (p.ctrl) return h ? { borra: [[h.o.k, null]] } : null;
  const def = ABERTURAS.get(SEL[clase][0]);
  if (!def) return null;
  // con el mouse en el medio
  const c = Math.floor((b.d ? b.z : b.x) + b.u - (def.ancho - 1) / 2),
    x = b.d ? b.x : c,
    z = b.d ? c : b.z,
    ops = [[kA(x, z, b.d), [def.id, SEL[clase][1], (SEL.giro >> 1) & 3]]],
    sacar = new Set();
  let mal = '';
  for (let i = 0; i < def.ancho; i++) {
    const X = b.d ? x : x + i,
      Z = b.d ? z + i : z,
      v = NIV[ED.nivel].pared.get(claveP(X, Z, b.d)),
      q = huecoEn(X, Z, b.d);
    if (!v) mal = 'No entra: la pared es más corta';
    else if (!cierraDe(v)) mal = 'Va en una pared entera';
    if (q && q.o.k !== ops[0][0]) sacar.add(q.o.k);
  }
  if (!mal && !entraEnCasa(ED.nivel, x, z, b.d, def)) mal = 'Ahí el techo está muy bajo para esa';
  for (const k of sacar) ops.push([k, null]);
  return { ops, mal };
}
const PISTA_PINTAR = {
  dentro: 'Tocá una pared y se pinta por adentro · con Mayús, todo el cuarto',
  fuera: 'Tocá una pared y se pinta por afuera · con Mayús, todo el frente',
  cielo: 'Tocá un cuarto y se pinta su techo por adentro',
  techo: 'Tocá un techo y se pinta por afuera',
  cosa: 'Tocá un mueble, una puerta, una ventana, una baranda o una escalera y elegí sus colores',
};
// el cielorraso: el de todo el cuarto, el de abajo de un balcón o, si no hay ninguno, la parte de abajo del techo
function mirarCielo(p, pin) {
  const n = ED.nivel,
    q = ((n + 1) * H - LOSA - p.o[1]) / p.d[1],
    arriba = NIV[n + 1].piso,
    lugares = [];
  if (q > 0 && q < 260) lugares.push([Math.floor(p.o[0] + p.d[0] * q), Math.floor(p.o[2] + p.d[2] * q)]);
  if (p.t) lugares.push(celda(p));
  // el techo inclinado está más arriba: se sigue la mirada hasta tocarlo
  for (let s = 0, antes = 0; s < 200; s += 0.2) {
    const x = p.o[0] + p.d[0] * s,
      y = p.o[1] + p.d[1] * s,
      z = p.o[2] + p.d[2] * s,
      te = y < n * H || y > (n + 1) * H + 40 ? null : aguasEn(n, Math.floor(x), Math.floor(z)),
      lado = te ? Math.sign(y - te.forma.alto(x, z)) || 1 : 0;
    // cruzó de un lado al otro, o entró por un costado
    if (lado && antes && lado !== antes && habitacion(n, Math.floor(x), Math.floor(z))) {
      lugares.unshift([Math.floor(x), Math.floor(z)]);
      break;
    }
    antes = lado || (y > n * H ? Math.sign(-p.d[1]) || 1 : 0);
  }
  for (const [x, z] of lugares) {
    const h = habitacion(n, x, z);
    let l = null;
    if (h) l = CUARTOS.get(h).celdas.map(c => claveC(...c)).filter(c => (n < 0 ? !NIV[n + 1].agujero.has(c) : arriba.has(c)));
    else if (arriba.has(claveC(x, z))) {
      l = [claveC(x, z)];
      const visto = new Set(l);
      for (const c of l) {
        if (l.length > 1500) break;
        const [X, Z] = c.split('|').map(Number);
        for (const [i, j] of RUMBO) {
          const k = claveC(X + i, Z + j);
          if (!visto.has(k) && arriba.has(k) && !habitacion(n, X + i, Z + j)) visto.add(k), l.push(k);
        }
      }
    }
    // los techos inclinados a los que llega ese cuarto: se pinta el lado de adentro
    const te = new Set();
    if (h) for (const c of CUARTOS.get(h).celdas) te.add(abiertoArriba(n, ...c));
    else te.add(abiertoArriba(n, x, z));
    te.delete(null);
    if (te.size) {
      const [t] = te;
      if (p.ctrl) return { copia: t.v[5] ? [t.v[5], t.v[6]] : ['liso', 0], resalta: [...te].map(q => q.k) };
      return { ops: [...[...te].map(q => [q.k, [...q.v.slice(0, 5), pin[0], pin[1] || 0]]), ...(l || []).map(c => [`h|${n}|${c}`, [pin[0], pin[1]]])], pinta: true };
    }
    if (l?.length) {
      if (p.ctrl) return { copia: NIV[n].cielo.get(claveC(x, z)) || ['liso', 0], resalta: l.map(c => `h|${n}|${c}`) };
      return { ops: l.map(c => [`h|${n}|${c}`, [pin[0], pin[1]]]), pinta: true };
    }
  }
  return null;
}
// las caras que siguen a una: todo el cuarto si es de adentro, o todo el frente de la casa si es de afuera
function contorno(b) {
  const n = ED.nivel,
    N = NIV[n],
    celdaDe = (x, z, d, s) => (d ? [s ? x - 1 : x, z] : [x, s ? z - 1 : z]),
    h = habitacion(n, ...celdaDe(b.x, b.z, b.d, b.lado)),
    l = [];
  if (h) {
    for (const [c, v] of N.pared) {
      if (PAREDES.get(v[0])?.dibujar) continue;
      const [x, z, d] = c.split('|').map(Number);
      for (const s of [0, 1]) if (habitacion(n, ...celdaDe(x, z, d, s)) === h) l.push([x, z, d, s]);
    }
    return l;
  }
  // de afuera: las paredes enganchadas entre sí
  const visto = new Set([claveP(b.x, b.z, b.d)]),
    cola = [[b.x, b.z, b.d]];
  for (const [x, z, d] of cola) {
    for (const s of [0, 1]) if (!habitacion(n, ...celdaDe(x, z, d, s))) l.push([x, z, d, s]);
    for (const [X, Z] of [
      [x, z],
      d ? [x, z + 1] : [x + 1, z],
    ])
      for (const q of [
        [X, Z, 0],
        [X - 1, Z, 0],
        [X, Z, 1],
        [X, Z - 1, 1],
      ]) {
        const k = claveP(...q),
          v = N.pared.get(k);
        if (visto.has(k) || !v || PAREDES.get(v[0])?.dibujar) continue;
        visto.add(k);
        cola.push(q);
      }
  }
  return l;
}

// ---------- el mouse, los dedos y las teclas ----------
const leerMod = e => ({ mayus: !!(e.shiftKey || ED.fijoMayus), ctrl: !!(e.ctrlKey || e.metaKey || ED.fijoCtrl), alt: e.altKey });
function mirar(e) {
  const p = apuntar(e.x, e.y);
  if (!p) return;
  Object.assign(p, e.m);
  const T = TOOLS[ED.herr];
  let q = null;
  try {
    q = T.mirar(p, ED.desde);
  } catch (err) {
    console.error(err);
  }
  ED.punto = p;
  ED.va = q;
  // al apretar y mover un mueble, mira hacia donde se arrastra
  hacerFantasma(q);
}
function terminar(p, q) {
  const T = TOOLS[ED.herr];
  if (T.clic) T.clic(p, q);
  else if (q) ponerlo(q);
}
function ponerlo(q) {
  const l = q.borra || q.ops;
  if (q.mal) aviso(q.mal);
  else if (l?.length && hacer(l)) {
    ED.idM = null;
    sonar(q.borra ? 'saca' : 'pone');
  }
}
const DEDOS = new Map();
let arr = null; // lo que se está arrastrando: 'gira', 'corre' o 'usa'
const enObra = e => ED.on && e.target === cv;
addEventListener(
  'pointerdown',
  e => {
    if (!enObra(e)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (document.activeElement?.blur) document.activeElement.blur();
    if (e.pointerType !== 'mouse' && copiarConDedo(e)) return;
    const m = leerMod(e);
    if (e.pointerType !== 'mouse') {
      DEDOS.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (DEDOS.size > 1) {
        // con dos dedos se mueve la cámara, y lo que se había empezado se deja
        arr = null;
        ED.desde = null;
        ED.dedos = true;
        FAN.length = 0;
        return;
      }
    }
    if (e.button === 2 || ED.camara) return void (arr = { que: 'gira', id: e.pointerId, x: e.clientX, y: e.clientY });
    if (e.button === 1) return void (arr = { que: 'corre', id: e.pointerId, x: e.clientX, y: e.clientY });
    ED.raton = { x: e.clientX, y: e.clientY, m };
    // con el dedo, lo que se pone de a uno se acomoda primero y se confirma con el botón: arrastrar solo lo mueve
    if (e.pointerType !== 'mouse') plegarCat(true);
    if (e.pointerType !== 'mouse' && conConfirmar()) {
      ED.raton.y -= ALZA;
      ED.espera = true;
      arr = { que: 'lleva', id: e.pointerId };
      return mirar(ED.raton);
    }
    mirar(ED.raton);
    const T = TOOLS[ED.herr];
    arr = { que: 'usa', id: e.pointerId, hechas: new Set(), G: ED.punto?.G || null };
    if (T.arrastra && ED.punto?.t) {
      ED.desde = T.arrastra(ED.punto);
      mirar(ED.raton);
    } else if (T.sigue && e.pointerType === 'mouse') seguir();
  },
  true,
);
// pintar, demoler: se hace sobre la marcha mientras se arrastra
function seguir() {
  const q = ED.va,
    k = JSON.stringify(q?.ops || q?.borra || q?.copia || '');
  if (!q || arr.hechas.has(k)) return;
  // borrando sin soltar: solo cosas de la misma clase, y recién al mover el mouse. Así atrás de una pared no se va también lo que había
  if (ED.herr === 'maza') {
    const t = q.borra?.[0]?.[0][0];
    if (!t || (arr.clase && (t !== arr.clase || Math.hypot(ED.raton.x - arr.x, ED.raton.y - arr.y) < 9))) return;
    arr.clase = t;
    arr.x = ED.raton.x;
    arr.y = ED.raton.y;
  }
  arr.hechas.add(k);
  if (!q.mal || arr.hechas.size === 1) terminar(ED.punto, q);
}
addEventListener(
  'pointermove',
  e => {
    if (!ED.on) return;
    if (DEDOS.has(e.pointerId)) {
      const d = DEDOS.get(e.pointerId);
      if (DEDOS.size > 1) {
        const [a, b] = [...DEDOS.values()],
          l0 = Math.hypot(a.x - b.x, a.y - b.y),
          an0 = Math.atan2(b.y - a.y, b.x - a.x),
          mx = (a.x + b.x) / 2,
          my = (a.y + b.y) / 2;
        d.x = e.clientX;
        d.y = e.clientY;
        const l1 = Math.hypot(a.x - b.x, a.y - b.y),
          k = (ED.dist * 1.1) / innerHeight;
        ED.dist = clamp((ED.dist * l0) / Math.max(20, l1), 3, 70);
        ED.yaw += wrap(Math.atan2(b.y - a.y, b.x - a.x) - an0) * -1;
        correrFoco(-((a.x + b.x) / 2 - mx) * k, ((a.y + b.y) / 2 - my) * k * 1.3);
        return;
      }
      d.x = e.clientX;
      d.y = e.clientY;
    }
    if (arr?.que === 'lleva') {
      if (arr.id === e.pointerId && !ED.dedos) ED.raton = { x: e.clientX, y: e.clientY - ALZA, m: leerMod(e) };
      return;
    }
    if (arr && arr.id === e.pointerId && arr.que !== 'usa') {
      const dx = e.clientX - arr.x,
        dy = e.clientY - arr.y;
      arr.x = e.clientX;
      arr.y = e.clientY;
      if (arr.que === 'gira') girarObra(dx, dy);
      else correrFoco((-dx * ED.dist * 0.9) / innerHeight, (dy * ED.dist * 1.2) / innerHeight);
      return;
    }
    if (e.target !== cv && !arr) {
      if (ED.raton) {
        ED.raton = null;
        FAN.length = 0;
      }
      return;
    }
    if (ED.dedos) return;
    ED.raton = { x: e.clientX, y: e.clientY, m: leerMod(e) };
    if (arr?.que === 'usa' && TOOLS[ED.herr].sigue && e.pointerType === 'mouse') {
      mirar(ED.raton);
      seguir();
    }
  },
  true,
);
const soltar = e => {
  if (!ED.on) return;
  DEDOS.delete(e.pointerId);
  if (ED.dedos) {
    if (!DEDOS.size) {
      ED.dedos = false;
      if (!ED.espera) ED.raton = null;
    }
    return;
  }
  if (!arr || arr.id !== e.pointerId) return;
  const a = arr;
  arr = null;
  if (a.que !== 'usa') return;
  const dedo = e.pointerType !== 'mouse';
  if (e.type === 'pointerup') {
    ED.raton = { x: e.clientX, y: e.clientY, m: leerMod(e) };
    mirar(ED.raton);
    if (!(TOOLS[ED.herr].sigue && e.pointerType === 'mouse')) terminar(ED.punto, ED.va);
  }
  ED.desde = null;
  // recién levantado: queda ahí mismo, listo para correrlo
  if (dedo && conConfirmar()) return void (ED.espera = !!ED.raton);
  if (dedo) {
    ED.raton = null;
    FAN.length = 0;
  }
};
addEventListener('pointerup', soltar, true);
addEventListener('pointercancel', soltar, true);
addEventListener('contextmenu', e => ED.on && e.preventDefault(), true);
addEventListener('auxclick', e => ED.on && e.preventDefault(), true);
addEventListener(
  'wheel',
  e => {
    if (!enObra(e)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (e.altKey && (CARGA || ED.herr === 'mueble' || ED.lleva)) return void girarPieza(e.deltaY > 0 ? 1 : -1, true);
    ED.dist = clamp(ED.dist * Math.exp(e.deltaY * 0.001), 3, 70);
  },
  { capture: true, passive: false },
);
// fino: de a 5 grados en vez de 45, o de 90 si es una casa
const girarPieza = (n, fino) => {
  if (CARGA) return fino ? torcerCarga(-n) : girarCarga(n > 0 ? 1 : 3);
  if (ED.herr === 'dibujo') return girarDibujo(1);
  if (ED.herr === 'techo' && techoElegido() && !ED.desde) return void cambiarTecho(n > 0 ? 1 : 3);
  if (!fino) SEL.giro = Math.round(SEL.giro);
  SEL.giro = +((((SEL.giro + (fino ? n / 9 : n)) % 8) + 8) % 8).toFixed(4);
  if (SEL.giro > 7.999) SEL.giro = 0;
};
const subirPiso = n => {
  ED.nivel = clamp(ED.nivel + n, FONDO_MIN + 3, NIVELES - 1);
  asegurar(ED.nivel - 2);
  ED.desde = null;
  SEL.techoK = SEL.cosaK = null;
  mira = null;
  pintarBarra();
};
addEventListener(
  'keydown',
  e => {
    if (!ED.on || e === ED.entro || escribiendo(e)) return;
    const c = e.code;
    TE[c] = true;
    if (c === 'F5' || c === 'F12' || c === 'F11' || (e.ctrlKey && /Key[RSTWCV]/.test(c) && c !== 'KeyS')) return;
    e.stopImmediatePropagation();
    if (c !== 'Tab') e.preventDefault();
    if (ED.raton) ED.raton.m = leerMod(e);
    if (e.ctrlKey || e.metaKey) {
      delete TE[c];
      if (c === 'KeyZ') e.shiftKey ? rehacer() : deshacer();
      else if (c === 'KeyY') rehacer();
      return;
    }
    if (ED.herr === 'dibujo') {
      if (c === 'KeyR') girarDibujo(e.shiftKey ? -1 : 1);
      else if (c === 'Comma') girarDibujo(1);
      else if (c === 'Period') girarDibujo(-1);
      else if (/^[+=]$/.test(e.key)) agrandarDibujo(1.1);
      else if (/^[-_]$/.test(e.key)) agrandarDibujo(1 / 1.1);
    } else if (c === 'KeyR') girarPieza(e.shiftKey ? 1 : 2);
    else if (c === 'Comma') girarPieza(-1, e.altKey);
    else if (c === 'Period') girarPieza(1, e.altKey);
    if (e.repeat) return;
    if (c === 'KeyB') construir(false);
    else if (c === 'Escape') {
      if (ED.desde) ED.desde = arr = null;
      else if (MANOJO || CARGA) soltarManojo();
      else if (ED.oculto) (soltarMueble(), pintarBarra());
      else if (ED.herr === 'dibujo' && ED.idM && DATOS.has('d|' + ED.idM)) (ED.idM = null), pintarBarra();
      else if (techoElegido()) elegirTecho(null);
      else if (cosaElegida()) elegirCosa(null);
      else if (ED.herr !== 'mano') elegir('mano');
      else construir(false);
    } else if (c === 'PageUp' || c === 'KeyT') subirPiso(1);
    else if (c === 'PageDown' || c === 'KeyG') subirPiso(-1);
    else if (c === 'KeyV') {
      ED.corte = (ED.corte + 2) % 3;
      pintarBarra();
    } else if (c === 'KeyQ') copiarPieza();
    else if (c === 'Enter' && MANOJO) borrarManojo();
    else if (c === 'Delete' || c === 'Backspace') {
      if (MANOJO) borrarManojo();
      else if (CARGA && !copiando()) {
        const l = CARGA.q.claves;
        soltarManojo();
        hacer(l.map(k => [k, null]));
      } else if (ED.oculto) sacarLevantado();
      else if (ED.herr === 'dibujo' && ED.idM && DATOS.has('d|' + ED.idM)) borrarDibujo();
      else if (techoElegido()) borrarTecho();
      else elegir('maza');
    } else if (/^Digit[1-9]$/.test(c)) elegir(ORDEN[+c[5] - 1]);
  },
  true,
);
addEventListener(
  'keyup',
  e => {
    delete TE[e.code];
    if (ED.on && ED.raton) ED.raton.m = leerMod(e);
  },
  true,
);
addEventListener('blur', () => {
  for (const k in TE) delete TE[k];
});
function elegir(h) {
  if (!TOOLS[h]) return;
  if (h !== ED.herr) {
    soltarMueble();
    ED.fijoMayus = ED.fijoCtrl = false;
  }
  ED.herr = h;
  ED.desde = null;
  MANOJO = CARGA = mira = null;
  SEL.techoK = SEL.cosaK = null;
  SEL.parte = '';
  SEL.verTex = false;
  ED.idM = null;
  FAN.length = 0;
  lindesViejas = true;
  ED.espera = false;
  if (MOBILE) ED.raton = null;
  plegarCat(false);
  pintarBarra();
}

// ---------- lo que se ve antes de soltar ----------
const FAN = [], // { pila } o { m, inst }, con su color
  F_PONE = [pila(), pila()],
  F_SACA = [pila(), pila()],
  F_ELIGE = [pila(), pila()],
  F_LLEVA = [pila(), pila()],
  F_POSTE = pila();
const VERDE = [0.55, 1, 0.65, 0.16],
  ROJO = [0.95, 0.25, 0.2, 0.55],
  AMBAR = [1, 0.77, 0.42, 0.4];
let fanAntes = '',
  FAN_E = [], // el techo elegido queda marcado aunque el mouse esté en la barra
  eligeAntes = '';
function hacerFantasma(q) {
  const clave = q?.clave ? q.clave + '|' + q.mal : JSON.stringify(q ? [q.ops, q.borra, q.resalta, q.mal, q.poste, q.lotes, version, SEL.giro] : '');
  if (clave === fanAntes && FAN.length) return;
  fanAntes = clave;
  FAN.length = 0;
  MEDIDA = q?.medida || (q?.largo ? [q.largo] : q?.alto ? (q.tam ? metros(q.tam[0]).slice(0, -2) + ' × ' + metros(q.tam[1]) + ', ' : '') + 'a ' + metros(q.alto) : null);
  if (!q) return;
  if (q.lleva) return fantasmaCarga(q);
  const no = q.mal || (q.ops && q.ops.length && !q.ops.every(o => puede(o, YO, admin())));
  if (q.ops) mallaDeOps(q.ops.filter(o => o[1]), F_PONE, no ? ROJO : q.pinta ? [1, 1, 1, 0.1] : VERDE);
  if (q.borra) mallaDeOps(q.borra.map(([k]) => [k, DATOS.get(k)]).filter(o => o[1]), F_SACA, ROJO);
  if (q.resalta) mallaDeOps(q.resalta.map(k => [k, DATOS.get(k)]).filter(o => o[1]), F_SACA, AMBAR);
  if (q.poste || q.lotes) {
    const M = new Malla(256),
      e = { capa: 255, col: [255, 197, 107], m1: 64, m2: 0, n: 0, hab: 0 },
      y = altoDe(ED.nivel);
    if (q.poste) {
      const [x, z] = q.poste;
      M.caja(x - 0.05, x + 0.05, y, y + 0.7, z - 0.05, z + 0.05, e);
      M.caja(x - 0.3, x + 0.3, y, y + 0.03, z - 0.03, z + 0.03, e);
      M.caja(x - 0.03, x + 0.03, y, y + 0.03, z - 0.3, z + 0.3, e);
    }
    for (const l of q.lotes || []) borde(M, l, true);
    subir(F_POSTE, M);
    FAN.push({ pila: F_POSTE, c: q.mal ? ROJO : [0, 0, 0, 0] });
  }
}
// lo que se lleva se arma una sola vez, y después se corre
function fantasmaCarga(q) {
  const C = CARGA,
    ox = Math.round(ORIGEN[0]),
    oz = Math.round(ORIGEN[1]);
  if (C.fanId !== C.id) {
    C.fanId = C.id;
    C.fan = [];
    mallaDeOps(C.ops.map(o => correr(...o, ox, oz)), F_LLEVA, VERDE, C.fan);
    C.fan = C.fan.filter(f => !f.dib);
  }
  // girada, se arma alrededor del 0 y se dibuja torcida
  if (q.ang !== undefined) {
    const G = { ...marcoG(0, [...q.lleva, q.ang]), suelta: [ORIGEN[0] - ox, ORIGEN[1] - oz] };
    for (const f of C.fan) FAN.push({ ...f, c: q.mal ? ROJO : [0.55, 1, 0.65, 0.22], G });
    return;
  }
  for (const f of C.fan) FAN.push({ ...f, c: q.mal ? ROJO : [0.55, 1, 0.65, 0.22], of: [q.lleva[0] - ox, q.lleva[1] - oz] });
}
let F_DIB = null;
function mallaDeOps(ops, P, c, FAN_ = FAN) {
  // lo de una casa girada se arma contado desde su lugar, y se dibuja con su giro
  const r = ops.map(o => o[1] && lugarDe(...o)).find(Boolean),
    G = r && enGiro(r[0]) && ORIGEN[0] !== baseGiro(lugarGiro(r[0])) && casaG(lugarGiro(r[0]));
  if (G) {
    const i = FAN_.length;
    conOrigenG(r[0], () => mallaDeOps(ops, P, c, FAN_));
    for (const f of FAN_.slice(i)) f.G = G;
    return;
  }
  APOYO_F = new Map();
  for (const [k, v] of ops) if (k[0] === 's' && v[2] && v[2] < 3) APOYO_F.set(k.slice(2), v[2]);
  // una casa que es todo techo: sus paredes se muestran ya cortadas
  const te = ops.find(([k, v]) => k[0] === 't' && v && v[3] & 4);
  if (te) {
    const q = partir(te[0]);
    FANTASMA_T = { k: te[0], v: te[1], n: q[1], x0: q[2], z0: q[3], x1: q[4], z1: q[5], def: TECHOS.get(te[1][0]) || TECHOS.get('aguas2') };
  }
  try {
    return mallaDeOps_(ops, P, c, FAN_);
  } finally {
    FANTASMA_T = null;
    APOYO_F = null;
  }
}
function mallaDeOps_(ops, P, c, FAN_) {
  const M = new Malla(1024),
    V = new Malla(128);
  for (const [k, v] of ops) {
    const q = partir(k);
    if (q[0] === 'd') {
      armarDibujos((F_DIB ||= nuevaMallaD()), [v]);
      FAN_.push({ dib: F_DIB, c: c === VERDE ? [0, 0, 0, 0] : c });
    } else if (q[0] === 'p') pared(M, V, q[1], q[2], q[3], q[4], v, !NIV[q[1]].pared.has(claveP(q[2], q[3], q[4])));
    else if (q[0] === 'h') {
      const f = acab('pared', v[0]),
        y = (q[1] + 1) * H - LOSA + 0.012;
      for (const Y of [y, y - 0.024])
        M.poli([[q[2], Y, q[3]], [q[2], Y, q[3] + 1], [q[2] + 1, Y, q[3] + 1], [q[2] + 1, Y, q[3]]], [0, Y === y ? 1 : -1, 0], { capa: f.capa, col: rgb(v[1] || f.colores[0]), m1: 0, m2: 0, n: q[1], hab: 0 }, p => uvDe(p[0], p[2]));
    } else if (q[0] === 's') {
      baldosa(M, q[1], q[2], q[3], { f: v[0], c: v[1] }, true);
      if (v[2] && v[2] < 3) apoyos(M, q[1], q[2], q[3]);
    } else if (q[0] === 'q') {
      // de una pileta se marca la boca: el pozo todavía no se ve
      baldosa(M, 0, q[2], q[3], { f: v[1], c: v[2] }, true);
    } else if (q[0] === 'u') {
      for (let m = q[1]; m <= v[0]; m++) tubo(M, V, m, q[2], q[3], { v, n: q[1] });
    } else if (q[0] === 'j') bajada(M, { v, n: q[1], x: q[2], z: q[3], d: q[4] });
    else if (q[0] === 'e') escalera(M, q[1], q[2], q[3], v);
    else if (q[0] === 't') {
      const w = { k, v, n: q[1], x0: q[2], z0: q[3], x1: q[4], z1: q[5], def: TECHOS.get(v[0]) || TECHOS.get('aguas2') },
        nada = new Malla(64);
      // pintando por adentro se muestra solo ese lado
      pintaDe() === 'cielo' && DATOS.has(k) ? techo(nada, w, false, nada, M) : techo(M, w, !DATOS.has(k));
    } else if (q[0] === 'a') {
      const def = ABERTURAS.get(v[0]);
      if (!def) continue;
      const o = { v, def, n: q[1], x: q[2], z: q[3], d: q[4] },
        lapiz = parte => lapizDe(M, V, q[1], q[2], q[3], q[4], v[2], def.ancho, v[1], 0, q[1] * H, def.colores[0], parte),
        B = lapiz('');
      if (def.dibujar) def.dibujar(B);
      const Bh = lapiz('hoja');
      for (const h of def.hojas) h.dibujar((a, b, ...r) => (h.reves ? Bh(h.eje - b, h.eje - a, ...r) : Bh(h.eje + a, h.eje + b, ...r)));
      if (!def.dibujar && !def.hojas.length) B(def.hueco[0], def.hueco[1], def.hueco[2], def.hueco[3], -0.08, 0.08, 'c');
      void o;
    } else if (q[0] === 'm') {
      const def = defDe(v),
        m = def && modelo((def.molde || def.id) + firmaDe(v[6]), def, ropaDe(v[6]));
      if (m) FAN_.push({ m, c, p: [v[2] - ORIGEN[0], v[3], v[4] - ORIGEN[1], angulo(v[5])], col: rgb(colorDe(v[6]) || def.colores[0]) });
    }
  }
  subir(P[0], M);
  subir(P[1], V);
  if (M.n) FAN_.push({ pila: P[0], c });
  if (V.n) FAN_.push({ pila: P[1], c });
}
MOTOR.pase('construccion fantasma', 304, v => {
  if (!ED.on || !CO.listo || v.vi) return;
  // se marca un momento, y después se lo ve con sus colores de verdad
  const k = performance.now() < SEL.marca ? techoElegido() || cosaElegida() : null,
    clave = k && [k, version, catalogoV].join();
  if (clave !== eligeAntes) {
    eligeAntes = clave;
    FAN_E = [];
    if (k) mallaDeOps((k[0] === 'e' ? escaleraEntera(k) : [k]).map(q => [q, DATOS.get(q)]), F_ELIGE, [1, 0.77, 0.42, 0.2], FAN_E);
  }
  const { p, u } = P_CASA();
  gl.useProgram(p);
  cargarCasa(u, v);
  if (u.uImN) gl.uniform1i(u.uImN, 0);
  gl.uniform1f(u.uCorte, 0);
  gl.uniform1f(u.uBase, ED.nivel * H);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(-1.5, -3);
  const calla = imprimiendoAca();
  let torcido = false;
  for (const f of [...FAN_E, ...(calla ? [] : FAN)]) {
    if (f.dib) continue;
    gl.uniform4fv(u.uFan, f.c);
    if (f.G) {
      const s = f.G.suelta;
      cargarG({ ...f.G, W: null }, p, u, v);
      if (u.uImN) gl.uniform1i(u.uImN, 0);
      gl.uniform1f(u.uCorte, 0);
      gl.uniform1f(u.uBase, ED.nivel * H);
      gl.uniform4fv(u.uFan, f.c);
      if (s) gl.uniform3f(u.uOf, s[0] + GIRO_C, 0, s[1] + GIRO_C);
      torcido = true;
    } else {
      if (torcido) {
        cargarCasa(u, v);
        if (u.uImN) gl.uniform1i(u.uImN, 0);
        gl.uniform1f(u.uCorte, 0);
        gl.uniform1f(u.uBase, ED.nivel * H);
        gl.uniform4fv(u.uFan, f.c);
        torcido = false;
      }
      gl.uniform3f(u.uOf, ORIGEN[0] - WR.x + (f.of ? f.of[0] : 0), 0, ORIGEN[1] - WR.z + (f.of ? f.of[1] : 0));
    }
    if (f.pila) {
      gl.vertexAttrib4f(7, 0, 0, 0, 0);
      gl.vertexAttrib4f(8, 1, 1, 1, 1);
      gl.bindVertexArray(f.pila.v);
      gl.drawArrays(gl.TRIANGLES, 0, f.pila.n);
      continue;
    }
    gl.bindVertexArray(f.m.v);
    for (const i of [6, 7, 8, 9]) gl.disableVertexAttribArray(i);
    gl.vertexAttrib4f(7, ...f.p);
    gl.vertexAttrib4f(8, f.col[0] / 255, f.col[1] / 255, f.col[2] / 255, 1);
    gl.vertexAttrib4f(6, 0.08, 0.08, 0.08, 0);
    gl.drawElements(gl.TRIANGLES, f.m.macizos + f.m.vidrios, gl.UNSIGNED_SHORT, 0);
    for (const i of [6, 7, 8, 9]) gl.enableVertexAttribArray(i);
  }
  if (FAN.some(f => f.dib)) {
    const u = empezarDibujos(v);
    gl.uniform1f(u.uBase, ED.nivel * H);
    gl.uniform1f(u.uCorte, corteDe());
    for (const f of FAN) {
      if (!f.dib?.n) continue;
      gl.uniform4fv(u.uFan, f.c);
      gl.bindVertexArray(f.dib.v);
      gl.drawArrays(gl.TRIANGLES, 0, f.dib.n);
    }
    terminarDibujos();
  }
  gl.polygonOffset(0, 0);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindVertexArray(null);
});
// ---------- la grilla ----------
const P_GRILLA = prog(
  `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uC;uniform vec2 uW;out vec2 vP,vQ;void main(){vQ=aP*uC.w;vP=uC.xz+vQ;gl_Position=uVP*vec4(vP.x-uW.x,uC.y,vP.y-uW.y,1.);}`,
  `#version 300 es
precision highp float;in vec2 vP,vQ;uniform vec4 uC;uniform float uA;out vec4 o;
void main(){vec2 w=fwidth(vP),g=abs(fract(vP-.5)-.5)/w,k=abs(fract(vP/4.-.5)-.5)*4./w;float a=(1.-min(min(g.x,g.y),1.))*.34*(1.-smoothstep(.2,.7,max(w.x,w.y))),b=(1.-min(min(k.x,k.y)/1.4,1.))*.30;
 a=max(a,b)*(1.-smoothstep(uC.w*.45,uC.w,length(vQ)))*uA;if(a<.01)discard;o=vec4(vec3(1.)*a,a);}`,
  'construir grilla',
);
// construyendo en el mar, abajo de la planta baja: el agua se saca, para ver el fondo
const mirandoMar = () => !!MAR && enPlaya(ED.fx, ED.fz) && MAR.natural(ED.fx, ED.fz) < -1.2;
function obraEnMar() {
  return ED.on && ED.nivel < 0 && mirandoMar();
}
let obraMar = false;
MOTOR.cuando(
  'cuadro',
  () => {
    if (!MAR) return;
    const v = obraEnMar();
    MAR.drenar = v;
    if (v !== obraMar) (obraMar = v), cambioVista(), pintarBarra();
  },
  72,
);
// bajo tierra no se ve el campo: en su lugar, la tierra a la altura del sótano en el que se está
const cavando = () => ED.on && ED.nivel < 0 && CO.listo && !obraEnMar();
for (const n of ['suelo', 'ruta', 'pasto', 'sombra de cosas']) if (MOTOR.pases.some(q => q.nombre === n)) MOTOR.reemplazar(n, antes => v => cavando() || antes(v));
const P_TIERRA = prog(
  `#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uC;uniform vec2 uW;out vec2 vP,vQ;void main(){vQ=aP*uC.w;vP=uC.xz+vQ;gl_Position=uVP*vec4(vP.x-uW.x,uC.y,vP.y-uW.y,1.);}`,
  `#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 vP,vQ;uniform sampler2DArray uTx;uniform float uK;uniform vec4 uC;out vec4 o;
void main(){vec3 a=texture(uTx,vec3(vP,uK)).rgb,b=texture(uTx,vec3(vP*.31+.4,uK)).rgb;o=vec4(vec3(.30,.215,.15)*(.35+a*.5+b*.45)*mix(1.,.45,smoothstep(uC.w*.15,uC.w,length(vQ))),1.);}`,
  'construir tierra',
);
MOTOR.pase('construccion tierra', 201, v => {
  if (!cavando() || v.vi) return;
  const { p, u } = P_TIERRA;
  gl.useProgram(p);
  gl.uniformMatrix4fv(u.uVP, false, v.VP);
  gl.uniform4f(u.uC, ED.v ? ED.v.x : ED.fx, ED.nivel * H - 0.006, ED.v ? ED.v.z : ED.fz, 400);
  gl.uniform2f(u.uW, WR.x, WR.z);
  gl.uniform1i(u.uTx, U_TX);
  gl.activeTexture(gl.TEXTURE0 + U_TX);
  gl.uniform1f(u.uK, acab('piso', 'tierra').capa);
  gl.bindVertexArray(V_GRILLA);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
});
const V_GRILLA = vao([-1, -1, 1, -1, -1, 1, 1, 1], 2);
MOTOR.pase('construccion grilla', 305, v => {
  if (!ED.on || v.vi) return;
  const { p, u } = P_GRILLA;
  gl.useProgram(p);
  // señalando una casa girada, la grilla es la de ella
  if (MG && ED.punto?.G) {
    const [x, z] = aLaCasaG(MG, ED.v ? ED.v.x : ED.fx, ED.v ? ED.v.z : ED.fz);
    gl.uniformMatrix4fv(u.uVP, false, porM(v.VP, matrizG(MG, WR.x, WR.z)));
    gl.uniform4f(u.uC, x - MG.bx, altoDe(ED.nivel) + 0.014, z, 34);
    gl.uniform2f(u.uW, 0, 0);
  } else {
    gl.uniformMatrix4fv(u.uVP, false, v.VP);
    gl.uniform4f(u.uC, ED.v ? ED.v.x : ED.fx, altoDe(ED.nivel) + 0.014, ED.v ? ED.v.z : ED.fz, 34);
    gl.uniform2f(u.uW, WR.x, WR.z);
  }
  gl.uniform1f(u.uA, ED.nivel ? 1 : 0.85);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.depthMask(false);
  gl.bindVertexArray(V_GRILLA);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
});

// ---------- dos golpecitos: poner y sacar ----------
function sonar(que) {
  if (que === 'pone' && IMP.length) {
    suena('imprime', 0.8);
    suena('pesado', 0.7, IMP[IMP.length - 1].dura);
  } else suena(que === 'pone' ? 'pesado' : 'madera', que === 'pone' ? 0.9 : 0.6);
}

// El entrepiso de un techo inclinado: un piso puesto a mano que tapa todo el cuarto por abajo del techo y que nadie usa.
// Si tiene una escalera, una pared o algo apoyado, o si tapa solo una parte (un altillo), es a propósito y se queda. Devuelve los cambios que lo sacan
function entrepisoDe({ n, x0, z0, x1, z1 }) {
  const A = NIV[n + 1],
    cuartos = new Map(), // cuarto -> sus metros abajo de este techo
    l = [];
  if (n < 0 || !A) return l;
  for (let x = x0; x < x1; x++)
    for (let z = z0; z < z1; z++) {
      const h = habitacion(n, x, z);
      if (h) (cuartos.get(h) || cuartos.set(h, []).get(h)).push([x, z]);
    }
  if (!cuartos.size) return l;
  const usadas = new Set();
  for (const m of mueblesEn(n + 1, x0, z0, x1, z1)) usadas.add(claveC(Math.floor(m.x), Math.floor(m.z)));
  for (const cel of cuartos.values()) {
    const sobra = cel.every(([x, z]) => {
      const c = claveC(x, z);
      return A.suelo.has(c) && !A.agujero.has(c) && !A.tubo.has(c) && !A.escC.has(c) && !usadas.has(c) && ![[x, z, 0], [x, z, 1], [x + 1, z, 1], [x, z + 1, 0]].some(e => A.pared.has(claveP(...e)));
    });
    if (sobra) for (const [x, z] of cel) l.push([kS(x, z, n + 1), null]);
  }
  return l;
}
// los que ya estaban, al salir de construir
let entreT = 0,
  entreV = -1;
MOTOR.cuando('cuadro', dt => {
  if ((entreT -= dt) > 0 || ED.on || sucio || !HAY || !admin() || entreV === version) return;
  entreT = 2;
  entreV = version;
  const ops = new Map();
  for (const l of TECHOS_C.values()) for (const w of l) if (!w.def.plano) for (const o of entrepisoDe(w)) ops.set(...o);
  if (ops.size && hacer([...ops], { recordar: false, callado: true, gratis: true })) aviso('Se fue el entrepiso que había abajo del techo. Si querés un altillo, ponele una escalera o algo arriba y se queda');
});

// Antes, para tener un techo al ras del piso había que ponerlo desde el subsuelo, sin nada abajo. Al salir de construir pasa a ser una casa de verdad
let casaT = 0;
MOTOR.cuando('cuadro', dt => {
  if ((casaT -= dt) > 0 || ED.on || sucio || !HAY || !admin()) return;
  casaT = 2;
  for (const l of TECHOS_C.values())
    for (const w of l) {
      if (w.n !== -1 || !w.def.hastiales || (w.v[3] & 4)) continue;
      const k = `t|0|${w.x0}|${w.z0}|${w.x1}|${w.z1}`;
      let algo = DATOS.has(k);
      for (let x = w.x0; x < w.x1 && !algo; x++) for (let z = w.z0; z < w.z1 && !algo; z++) algo = cavada(-1, claveC(x, z)) || NIV[0].pared.has(claveP(x, z, 0)) || NIV[0].pared.has(claveP(x, z, 1)) || enMar(-1, x, z);
      if (algo) continue;
      const v = [...w.v.slice(0, 3), w.v[3] | 4, ...w.v.slice(4)];
      hacer([[w.k, null], [k, v], ...armarCasaT(0, w.x0, w.z0, w.x1, w.z1, v, [JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z])], { recordar: false, callado: true, gratis: true });
      return;
    }
});
