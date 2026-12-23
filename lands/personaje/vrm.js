// VRM: abre archivos .vrm (personajes tipo anime) y los deja en un formato propio, liviano, listo para dibujar y para mandar en línea.
// Da: cocinar(datos, nombre), abrirCocido(datos), juntarCerca, achicar, apretar.
MOTOR.pieza('vrm', ['nucleo', 'piel']);

// Cómo funciona: al subir un .vrm se lo "cocina" una sola vez. Queda una versión liviana (de 10 o 20 MB a 1 o 2) con el muñeco ya
// parado, a escala y mirando al frente, y las texturas achicadas. Eso es lo que se guarda en el navegador y lo que viaja en línea.
// Cada cuadro se copian los giros de las 13 piezas del muñeco de bloques (BN) a los huesos del VRM, así anda con cualquier animación.

const TOPE_MB = 80,
  TOPE_COCIDO = 9e6,
  VERT = 32, // bytes por vértice
  UVE = 8, // las texturas pueden repetirse hasta 8 veces
  LODS = [0, 0.016, 0.04],
  CARAS = 70000; // más que esto se simplifica al cocinar

// ---------- cuentas con giros (cuaterniones) sobre listas largas, sin crear nada ----------
const mulQ = (o, i, a, j, b, k) => {
    const ax = a[j],
      ay = a[j + 1],
      az = a[j + 2],
      aw = a[j + 3],
      bx = b[k],
      by = b[k + 1],
      bz = b[k + 2],
      bw = b[k + 3];
    o[i] = aw * bx + ax * bw + ay * bz - az * by;
    o[i + 1] = aw * by - ax * bz + ay * bw + az * bx;
    o[i + 2] = aw * bz + ax * by - ay * bx + az * bw;
    o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
  },
  girarV = (o, i, q, j, x, y, z) => {
    const a = q[j],
      b = q[j + 1],
      c = q[j + 2],
      w = q[j + 3],
      tx = 2 * (b * z - c * y),
      ty = 2 * (c * x - a * z),
      tz = 2 * (a * y - b * x);
    o[i] = x + w * tx + b * tz - c * ty;
    o[i + 1] = y + w * ty + c * tx - a * tz;
    o[i + 2] = z + w * tz + a * ty - b * tx;
  },
  mezclaQ = (o, i, a, j, b, k, t) => {
    const g = a[j] * b[k] + a[j + 1] * b[k + 1] + a[j + 2] * b[k + 2] + a[j + 3] * b[k + 3] < 0 ? -1 : 1;
    let l = 0;
    for (let n = 0; n < 4; n++) l += (o[i + n] = a[j + n] * (1 - t) + b[k + n] * g * t) ** 2;
    l = 1 / Math.sqrt(l || 1);
    for (let n = 0; n < 4; n++) o[i + n] *= l;
  },
  // el giro más corto que lleva la dirección a hasta la b (las dos de largo 1)
  desdeHasta = (o, i, ax, ay, az, bx, by, bz) => {
    const w = 1 + ax * bx + ay * by + az * bz;
    if (w < 1e-5) {
      o[i] = Math.abs(ax) > 0.9 ? 0 : 1;
      o[i + 1] = Math.abs(ax) > 0.9 ? 1 : 0;
      o[i + 2] = o[i + 3] = 0;
      return;
    }
    const x = ay * bz - az * by,
      y = az * bx - ax * bz,
      z = ax * by - ay * bx,
      l = 1 / Math.sqrt(x * x + y * y + z * z + w * w);
    o[i] = x * l;
    o[i + 1] = y * l;
    o[i + 2] = z * l;
    o[i + 3] = w * l;
  };
// matrices de 4x4, por columnas
const M4 = {
  mul(a, b) {
    const o = new Float64Array(16);
    for (let c = 0; c < 4; c++)
      for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) o[c * 4 + f] += a[k * 4 + f] * b[c * 4 + k];
    return o;
  },
  trs([x, y, z] = [0, 0, 0], [a, b, c, w] = [0, 0, 0, 1], [e, f, g] = [1, 1, 1]) {
    return [
      (1 - 2 * (b * b + c * c)) * e,
      2 * (a * b + c * w) * e,
      2 * (a * c - b * w) * e,
      0,
      2 * (a * b - c * w) * f,
      (1 - 2 * (a * a + c * c)) * f,
      2 * (b * c + a * w) * f,
      0,
      2 * (a * c + b * w) * g,
      2 * (b * c - a * w) * g,
      (1 - 2 * (a * a + b * b)) * g,
      0,
      x,
      y,
      z,
      1,
    ];
  },
  punto: (m, [x, y, z]) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]),
};

// ---------- los huesos con nombre ----------
const DEDOS = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'],
  NOMBRES = 'hips spine chest upperChest neck head'.split(' ');
for (const l of ['left', 'right']) {
  for (const n of 'Shoulder UpperArm LowerArm Hand UpperLeg LowerLeg Foot Toes'.split(' ')) NOMBRES.push(l + n);
  for (const d of DEDOS) for (const n of ['Proximal', 'Intermediate', 'Distal']) NOMBRES.push(l + d + n);
}
const COD = Object.fromEntries(NOMBRES.map((n, i) => [n, i])),
  HACEN_FALTA =
    'hips spine head leftUpperArm leftLowerArm leftHand rightUpperArm rightLowerArm rightHand leftUpperLeg leftLowerLeg leftFoot rightUpperLeg rightLowerLeg rightFoot'.split(
      ' ',
    );

// ---------- leer el .vrm ----------
function abrirVRM(buf) {
  const d = new DataView(buf);
  if (buf.byteLength < 20 || d.getUint32(0, true) !== 0x46546c67) throw 'Ese archivo no es un personaje VRM';
  if (d.getUint32(8, true) > buf.byteLength) throw 'Ese archivo está cortado: volvé a bajarlo';
  let G = null,
    bin = null;
  for (let p = 12; p + 8 <= buf.byteLength;) {
    const n = d.getUint32(p, true),
      t = d.getUint32(p + 4, true);
    if (t === 0x4e4f534a) G = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, p + 8, n)));
    else if (t === 0x004e4942 && !bin) bin = new Uint8Array(buf, p + 8, Math.min(n, buf.byteLength - p - 8));
    p += 8 + n + ((4 - (n % 4)) % 4);
  }
  if (!G || !bin) throw 'Ese archivo está incompleto';
  const e = G.extensions || {},
    v1 = e.VRMC_vrm,
    v0 = e.VRM;
  if (!v1 && !v0) throw 'Es un modelo 3D, pero no un personaje VRM: le falta el esqueleto';
  const raras = (G.extensionsRequired || []).filter(x => /draco|meshopt|basisu/i.test(x));
  if (raras.length) throw 'Ese VRM está comprimido de una forma que no puedo abrir: guardalo sin comprimir';
  const H = {};
  if (v1) for (const n in v1.humanoid.humanBones) H[n] = v1.humanoid.humanBones[n].node;
  else for (const h of v0.humanoid.humanBones) H[h.bone] = h.node;
  // en la versión vieja los huesos del pulgar se llaman corridos: da igual, acá se doblan los tres
  const faltan = HACEN_FALTA.filter(n => !(H[n] >= 0));
  if (faltan.length) throw 'A ese VRM le faltan huesos del cuerpo';
  return { G, bin, v0, v1, H };
}
const TIPOS = {
    5120: [Int8Array, 127],
    5121: [Uint8Array, 255],
    5122: [Int16Array, 32767],
    5123: [Uint16Array, 65535],
    5125: [Uint32Array, 1],
    5126: [Float32Array, 1],
  },
  CUANTOS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function lector({ G, bin }) {
  const hechos = new Map();
  const sueltos = (bv, off, tipo, n, c) => {
    const [T] = TIPOS[tipo],
      v = G.bufferViews[bv],
      z = T.BYTES_PER_ELEMENT,
      paso = v.byteStride || z * c,
      ini = bin.byteOffset + (v.byteOffset || 0) + (off || 0);
    if (paso === z * c && ini % z === 0) return new T(bin.buffer, ini, n * c);
    const o = new T(n * c),
      b = new Uint8Array(o.buffer);
    for (let i = 0; i < n; i++) b.set(new Uint8Array(bin.buffer, ini + i * paso, z * c), i * z * c);
    return o;
  };
  // crudo: sin pasar los enteros a 0..1
  return (i, crudo) => {
    const k = i + (crudo ? 'c' : '');
    if (hechos.has(k)) return hechos.get(k);
    const a = G.accessors[i],
      c = CUANTOS[a.type],
      [T, m] = TIPOS[a.componentType];
    let o = a.bufferView === undefined ? new T(a.count * c) : sueltos(a.bufferView, a.byteOffset, a.componentType, a.count, c);
    if (a.sparse) {
      o = o.slice();
      const s = a.sparse,
        q = sueltos(s.indices.bufferView, s.indices.byteOffset, s.indices.componentType, s.count, 1),
        w = sueltos(s.values.bufferView, s.values.byteOffset, a.componentType, s.count, c);
      for (let n = 0; n < s.count; n++) for (let r = 0; r < c; r++) o[q[n] * c + r] = w[n * c + r];
    }
    if (!crudo && a.normalized && m > 1) o = Float32Array.from(o, x => Math.max(-1, x / m));
    hechos.set(k, o);
    return o;
  };
}

// ---------- cocinarlo ----------
function juntarCerca(L, z, nv, P, N, T) {
  const c = new Map(),
    cual = new Int32Array(nv).fill(-1),
    o = [];
  const de = i => {
    if (cual[i] >= 0) return cual[i];
    const k =
      [0, 1, 2].map(a => Math.round(P[i * 3 + a] / z)).join() +
      [0, 1, 2].map(a => (N[i * 3 + a] > 0.35 ? 'a' : N[i * 3 + a] < -0.35 ? 'b' : 'c')).join('') +
      [0, 1].map(a => Math.round(T[i * 2 + a] * 12)).join();
    let r = c.get(k);
    if (r === undefined) c.set(k, (r = i));
    return (cual[i] = r);
  };
  for (let i = 0; i < L.length; i += 3) {
    const a = de(L[i]),
      b = de(L[i + 1]),
      d = de(L[i + 2]);
    if (a !== b && b !== d && a !== d) o.push(a, b, d);
  }
  return o;
}
const respiro = () => new Promise(r => setTimeout(r));
// op.pieza: es una parte suelta del creador (guarda los nombres y no se simplifica). op.nor: la escala, que sale del cuerpo
async function cocinar(buf, archivo, op = {}) {
  const A = abrirVRM(buf),
    { G, bin, v0, v1, H } = A,
    leerA = lector(A),
    N = G.nodes;
  // de dónde cuelga cada hueso y dónde está parado
  const padre = new Int32Array(N.length).fill(-1);
  N.forEach((n, i) => (n.children || []).forEach(c => (padre[c] = i)));
  const mundo = [],
    orden = [];
  const bajar = (i, m) => {
    const n = N[i];
    mundo[i] = M4.mul(m, n.matrix || M4.trs(n.translation, n.rotation, n.scale));
    orden.push(i);
    for (const c of n.children || []) bajar(c, mundo[i]);
  };
  const I = M4.trs();
  N.forEach((_, i) => padre[i] < 0 && bajar(i, I));
  const lugar = i => [mundo[i][12], mundo[i][13], mundo[i][14]];

  // que mire al frente (los VRM viejos miran para atrás) y quede a la altura del juego
  const vuelta = lugar(H.leftUpperArm)[0] < lugar(H.rightUpperArm)[0] ? -1 : 1,
    cad = lugar(H.hips),
    esc = { e: 1, y: 0 },
    norma = ([x, y, z]) => [(x - cad[0]) * vuelta * esc.e, (y - esc.y) * esc.e, (z - cad[2]) * vuelta * esc.e];

  // ---- resortes: pelo, polleras, orejas ----
  const resortes = [],
    choques = [],
    muelles = []; // {n: nodo, cola: [x,y,z] en el mundo, du, gr, fr, ra, ch}
  if (v1 && G.extensions.VRMC_springBone) {
    const S = G.extensions.VRMC_springBone;
    for (const c of S.colliders || []) {
      const s = c.shape.sphere || c.shape.capsule || { offset: [0, 0, 0], radius: 0 };
      choques.push({
        n: c.node,
        a: M4.punto(mundo[c.node], s.offset || [0, 0, 0]),
        b: s.tail ? M4.punto(mundo[c.node], s.tail) : null,
        r: s.radius || 0,
      });
    }
    for (const s of S.springs || []) {
      const ch = [...new Set((s.colliderGroups || []).flatMap(g => S.colliderGroups[g].colliders))];
      s.joints.forEach((q, i) => {
        const sig = s.joints[i + 1];
        if (!sig) return;
        const g = q.gravityPower || 0,
          d = q.gravityDir || [0, -1, 0];
        muelles.push({
          n: q.node,
          cola: lugar(sig.node),
          du: q.stiffness ?? 1,
          gr: d.map(x => x * g),
          fr: q.dragForce ?? 0.5,
          ra: q.hitRadius || 0,
          ch,
        });
      });
    }
  } else if (v0 && v0.secondaryAnimation) {
    const S = v0.secondaryAnimation,
      gr = (S.colliderGroups || []).map(g =>
        g.colliders.map(c => {
          const o = c.offset || { x: 0, y: 0, z: 0 };
          return (
            choques.push({
              n: g.node,
              a: M4.punto(mundo[g.node], [o.x || 0, o.y || 0, -(o.z || 0)]),
              b: null,
              r: c.radius || 0,
            }) - 1
          );
        }),
      );
    for (const s of S.boneGroups || []) {
      const ch = [...new Set((s.colliderGroups || []).flatMap(g => gr[g] || []))],
        d = s.gravityDir || { x: 0, y: -1, z: 0 },
        g = s.gravityPower || 0;
      const meter = i => {
        const h = N[i].children || [],
          a = lugar(i);
        let cola;
        if (h.length) cola = lugar(h[0]);
        else {
          const p = padre[i] >= 0 ? lugar(padre[i]) : [a[0], a[1] + 1, a[2]],
            l = Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) || 1;
          cola = a.map((x, k) => x + ((x - p[k]) / l) * 0.07);
        }
        muelles.push({
          n: i,
          cola,
          du: s.stiffiness ?? s.stiffness ?? 1,
          gr: [(d.x || 0) * g, (d.y || 0) * g, -(d.z || 0) * g],
          fr: s.dragForce ?? 0.4,
          ra: s.hitRadius || 0,
          ch,
        });
        h.forEach(meter);
      };
      (s.bones || []).filter(b => b >= 0).forEach(meter);
    }
  }

  // ---- qué huesos quedan: los del cuerpo y los de los resortes. Los demás se pegan al de arriba ----
  const esHueso = new Map();
  for (const n in H) if (n in COD) esHueso.set(H[n], COD[n]);
  const conResorte = new Map();
  for (const m of muelles) {
    if (esHueso.has(m.n) || conResorte.has(m.n) || conResorte.size + esHueso.size >= 240) continue;
    conResorte.set(m.n, m);
  }
  // huesos de ayuda que miran a otro (los de las mangas): van con el brazo o la pierna que acompañan
  const sigue = new Map();
  N.forEach((n, i) => {
    const c = n.extensions && n.extensions.VRMC_node_constraint && n.extensions.VRMC_node_constraint.constraint,
      f = c && (c.aim || c.rotation);
    if (f && N[f.source] && !esHueso.has(i)) sigue.set(i, c.aim ? padre[f.source] : f.source);
  });
  const vale = i => esHueso.has(i) || conResorte.has(i),
    dueño = (i, v = 0) => (i < 0 || v > 400 ? H.hips : vale(i) ? i : dueño(sigue.has(i) ? sigue.get(i) : padre[i], v + 1)),
    B = [],
    hijos = new Map(),
    cual = new Map();
  for (const i of orden) {
    if (!vale(i) || i === H.hips) continue;
    const p = dueño(padre[i]);
    if (!hijos.has(p)) hijos.set(p, []);
    hijos.get(p).push(i);
  }
  const colgar = (i, p) => {
    if (cual.has(i)) return;
    cual.set(i, B.length);
    B.push({ p, c: esHueso.has(i) ? esHueso.get(i) : -1, n: i });
    const yo = B.length - 1;
    for (const h of hijos.get(i) || []) colgar(h, yo);
  };
  colgar(H.hips, -1);
  // primero todo el cuerpo y después los resortes: así el pelo y la ropa chocan con el cuerpo ya acomodado
  const fila = [...B.keys()].sort((a, b) => (B[a].c < 0) - (B[b].c < 0) || a - b),
    va = new Map(fila.map((v, i) => [v, i])),
    subir = p => {
      while (p > 0 && B[p].c < 0) p = B[p].p;
      return p;
    };
  const B2 = fila.map(i => ({ p: B[i].p < 0 ? -1 : va.get(B[i].c < 0 ? B[i].p : subir(B[i].p)), c: B[i].c, n: B[i].n }));
  B.splice(0, B.length, ...B2);
  const nuevo = N.map((_, i) => va.get(cual.get(dueño(i)) ?? 0));

  // ---- la malla ----
  const caras = (tipo0, tipo1) => {
    // [nodo o malla, forma, cuánto]
    if (v1) {
      const p = (v1.expressions && v1.expressions.preset) || {},
        x = p[tipo1] || {};
      let l = x.morphTargetBinds || [];
      if (!l.length && tipo1 === 'blink') l = ['blinkLeft', 'blinkRight'].flatMap(k => (p[k] && p[k].morphTargetBinds) || []);
      return l.map(b => ({ nodo: b.node, i: b.index, w: b.weight ?? 1 }));
    }
    const g = ((v0.blendShapeMaster && v0.blendShapeMaster.blendShapeGroups) || []).filter(
      x => (x.presetName || '').toLowerCase() === tipo0,
    )[0];
    return ((g && g.binds) || []).map(b => ({ malla: b.mesh, i: b.index, w: (b.weight ?? 100) / 100 }));
  };
  const GES = [caras('blink', 'blink'), caras('a', 'aa')],
    ocultos = new Set(
      ((v1 && v1.firstPerson && v1.firstPerson.meshAnnotations) || []).filter(m => m.type === 'firstPersonOnly').map(m => m.node),
    );
  const V = { p: [], n: [], t: [], j: [], w: [], g: [], h: [] },
    porMat = new Map();
  let nv = 0;
  for (const ni of orden) {
    const nodo = N[ni];
    if (nodo.mesh === undefined || ocultos.has(ni)) continue;
    await respiro();
    const malla = G.meshes[nodo.mesh],
      piel = nodo.skin !== undefined ? G.skins[nodo.skin] : null;
    let MJ, BJ;
    if (piel) {
      const inv = piel.inverseBindMatrices !== undefined ? leerA(piel.inverseBindMatrices) : null;
      MJ = piel.joints.map((j, k) => (inv ? M4.mul(mundo[j], inv.subarray(k * 16, k * 16 + 16)) : mundo[j]));
      BJ = piel.joints.map(j => nuevo[j]);
    } else {
      MJ = [mundo[ni]];
      BJ = [nuevo[ni]];
    }
    for (const pr of malla.primitives) {
      const a = pr.attributes;
      if ((pr.mode ?? 4) !== 4 || a.POSITION === undefined) continue;
      const P0 = leerA(a.POSITION),
        n = P0.length / 3,
        N0 = a.NORMAL !== undefined ? leerA(a.NORMAL) : null,
        T0 = a.TEXCOORD_0 !== undefined ? leerA(a.TEXCOORD_0) : null,
        J = [],
        ix = pr.indices !== undefined ? leerA(pr.indices, true) : Uint32Array.from({ length: n }, (_, i) => i);
      if (piel)
        for (const s of [0, 1])
          if (a['JOINTS_' + s] !== undefined) J.push([leerA(a['JOINTS_' + s], true), leerA(a['WEIGHTS_' + s])]);
      // formas de la cara: las que vienen puestas y las dos que usamos (parpadear y abrir la boca)
      const fijas = nodo.weights || malla.weights || [],
        formas = [[], [], []];
      (pr.targets || []).forEach((t, i) => {
        if (t.POSITION === undefined) return;
        if (fijas[i]) formas[0].push([t.POSITION, fijas[i]]);
        GES.forEach((l, k) => {
          for (const b of l) if (b.i === i && (b.nodo === ni || b.malla === nodo.mesh)) formas[k + 1].push([t.POSITION, b.w]);
        });
      });
      const F = formas.map(l => l.map(([i, w]) => [leerA(i), w])),
        mapa = new Int32Array(n).fill(-1),
        ip = malla.primitives.indexOf(pr),
        // las partes del creador se separan por nombre, como las llama el proyecto de donde vienen
        nombreM =
          malla.primitives.length > 1
            ? (malla.name || '').replace(/\s/g, '_').replace(/[[\].:/]/g, '') + (ip ? '_' + ip : '')
            : nodo.name || malla.name || '',
        mt = op.pieza ? (pr.material ?? -1) + '|' + nombreM : (pr.material ?? -1);
      let L = porMat.get(mt);
      if (!L) porMat.set(mt, (L = []));
      const q = new Float64Array(16);
      for (let x = 0; x < ix.length; x++) {
        const i = ix[x];
        if (mapa[i] < 0) {
          mapa[i] = nv++;
          // cuánto lo mueve cada hueso
          const pesos = new Map();
          q.fill(0);
          let suma = 0;
          for (const [jj, ww] of J)
            for (let k = 0; k < 4; k++) {
              const w = ww[i * 4 + k],
                b = jj[i * 4 + k];
              if (!(w > 0) || !MJ[b]) continue;
              suma += w;
              for (let r = 0; r < 16; r++) q[r] += MJ[b][r] * w;
              pesos.set(BJ[b], (pesos.get(BJ[b]) || 0) + w);
            }
          if (!suma) {
            q.set(MJ[0]);
            pesos.set(BJ[0], 1);
          } else for (let r = 0; r < 16; r++) q[r] /= suma;
          const s = (f, x, y, z) => [
              f[0] * x + f[4] * y + f[8] * z,
              f[1] * x + f[5] * y + f[9] * z,
              f[2] * x + f[6] * y + f[10] * z,
            ],
            forma = l => {
              let o = [0, 0, 0];
              for (const [t, w] of l) for (let k = 0; k < 3; k++) o[k] += t[i * 3 + k] * w;
              return o;
            },
            d0 = forma(F[0]),
            p = s(q, P0[i * 3] + d0[0], P0[i * 3 + 1] + d0[1], P0[i * 3 + 2] + d0[2]);
          V.p.push(p[0] + q[12], p[1] + q[13], p[2] + q[14]);
          const m = N0 ? s(q, N0[i * 3], N0[i * 3 + 1], N0[i * 3 + 2]) : [0, 1, 0],
            l = Math.hypot(...m) || 1;
          V.n.push((m[0] / l) * vuelta, m[1] / l, (m[2] / l) * vuelta);
          V.t.push(T0 ? T0[i * 2] : 0, T0 ? T0[i * 2 + 1] : 0);
          for (const [k, o] of [
            [1, V.g],
            [2, V.h],
          ]) {
            const e = F[k].length ? s(q, ...forma(F[k])) : [0, 0, 0];
            o.push(e[0] * vuelta, e[1], e[2] * vuelta);
          }
          const c = [...pesos].sort((a, b) => b[1] - a[1]).slice(0, 4),
            t = c.reduce((a, b) => a + b[1], 0);
          for (let k = 0; k < 4; k++) {
            V.j.push(c[k] ? c[k][0] : 0);
            V.w.push(c[k] ? c[k][1] / t : 0);
          }
        }
        L.push(mapa[i]);
      }
    }
  }
  if (!nv) throw 'Ese VRM no tiene cuerpo para dibujar';

  // ---- altura: del piso (la suela) a la cabeza ----
  const pies = new Set(['leftFoot', 'rightFoot', 'leftToes', 'rightToes'].filter(n => H[n] >= 0).map(n => nuevo[H[n]]));
  let suela = 1e9;
  for (let i = 0; i < nv; i++) if (pies.has(V.j[i * 4])) suela = Math.min(suela, V.p[i * 3 + 1]);
  if (suela > 1e8) suela = Math.min(lugar(H.leftFoot)[1], lugar(H.rightFoot)[1]) - 0.07;
  const alto = Math.max(0.05, (lugar(H.head)[1] - suela) * 1.15);
  esc.y = suela;
  esc.e = clamp(alto, 1.35, 1.95) / alto;
  if (op.nor) Object.assign(esc, op.nor);
  for (let i = 0; i < nv; i++) {
    const p = norma([V.p[i * 3], V.p[i * 3 + 1], V.p[i * 3 + 2]]);
    for (let k = 0; k < 3; k++) V.p[i * 3 + k] = p[k];
  }
  for (const l of [V.g, V.h]) for (let i = 0; i < l.length; i++) l[i] *= esc.e;
  // la cara se ilumina pareja, como una pelota: si no, la nariz y las cejas se la llenan de manchas de sombra
  {
    const c = nuevo[H.head],
      [cx, cy, cz] = norma(lugar(H.head)),
      r = 0.09 * esc.e;
    for (let i = 0; i < nv; i++) {
      if (V.j[i * 4] !== c || V.w[i * 4] < 0.6) continue;
      const o = i * 3,
        a = norm([V.p[o] - cx, (V.p[o + 1] - cy - r) * 0.35, V.p[o + 2] - cz]),
        n = norm([V.n[o] * 0.3 + a[0], V.n[o + 1] * 0.1 + a[1], V.n[o + 2] * 0.3 + a[2]]);
      for (let k = 0; k < 3; k++) V.n[o + k] = n[k];
    }
  }
  // la punta y el talón de cada pie: con eso se apoya justo en el piso
  const planta = ['left', 'right'].map(l => {
    const b = nuevo[H[l + 'Foot']],
      t = H[l + 'Toes'] >= 0 ? nuevo[H[l + 'Toes']] : b,
      T = norma(lugar(H[l + 'Foot'])),
      R = [
        [T[0], 1e9, T[2] - 0.04],
        [T[0], 1e9, T[2] + 0.1],
      ];
    for (let i = 0; i < nv; i++) {
      if (V.j[i * 4] !== b && V.j[i * 4] !== t) continue;
      const z = V.p[i * 3 + 2] - T[2],
        k = z < 0.02 ? 0 : z > 0.05 ? 1 : -1;
      if (k >= 0 && V.p[i * 3 + 1] < R[k][1]) R[k] = [V.p[i * 3], V.p[i * 3 + 1], V.p[i * 3 + 2]];
    }
    return R.flatMap(r => [r[0] - T[0], (r[1] > 1e8 ? 0 : r[1]) - T[1], r[2] - T[2]]);
  });

  // ---- materiales ----
  const gama = c => Math.pow(clamp(c, 0, 1), 1 / 2.2),
    imagenes = [],
    deImagen = new Map();
  const foto = t => {
    const s = t && G.textures && G.textures[t.index],
      i = s && (s.source ?? (s.extensions && s.extensions.EXT_texture_webp && s.extensions.EXT_texture_webp.source));
    if (i === undefined || i === null || !G.images[i]) return -1;
    if (!deImagen.has(i)) deImagen.set(i, imagenes.push(i) - 1);
    return deImagen.get(i);
  };
  const MT = [],
    GR = [];
  for (const [llave, L] of porMat) {
    const mi = op.pieza ? +llave.split('|')[0] : llave;
    const m = (G.materials && G.materials[mi]) || {},
      x = m.extensions || {},
      pb = m.pbrMetallicRoughness || {},
      mt = x.VRMC_materials_mtoon,
      v = v0 && v0.materialProperties && v0.materialProperties[mi],
      toon0 = v && /MToon/i.test(v.shader || ''),
      f = pb.baseColorFactor || [1, 1, 1, 1];
    let modo = { OPAQUE: 0, MASK: 1, BLEND: 2 }[m.alphaMode || 'OPAQUE'] ?? 0,
      base = [gama(f[0]), gama(f[1]), gama(f[2]), f[3] ?? 1],
      sombra = [0.72, 0.68, 0.74],
      corte = m.alphaCutoff ?? 0.5,
      doble = !!m.doubleSided,
      corre = 0;
    if (mt && mt.shadeColorFactor) {
      sombra = mt.shadeColorFactor.map(gama);
      corre = mt.shadingShiftFactor || 0;
    } else if (toon0) {
      const c = v.vectorProperties || {},
        g = v.floatProperties || {};
      if (c._Color) base = [...c._Color.slice(0, 3), c._Color[3] ?? 1];
      if (c._ShadeColor) sombra = c._ShadeColor.slice(0, 3);
      modo = [0, 1, 2, 2][g._BlendMode ?? modo] ?? modo;
      corte = g._Cutoff ?? corte;
      if (g._CullMode !== undefined) doble = g._CullMode === 0;
      corre = g._ShadeShift || 0;
    }
    // el color de la sombra va relativo al de la luz, y nunca tan oscuro que se pierda el dibujo
    sombra = sombra.map((s, i) => clamp(s / Math.max(0.05, base[i]), 0.5, 1));
    const et = foto(m.emissiveTexture),
      ef = (m.emissiveFactor || [0, 0, 0]).map(gama),
      bt = foto(pb.baseColorTexture);
    // en los MToon viejos el "brillo" suele venir en negro
    if (modo === 2 && base[3] < 0.02) continue;
    MT.push({ b: base, s: sombra, t: bt, e: ef, et, modo, corte, doble: +doble, corre: clamp(corre, -0.5, 0.5) });
    if (op.pieza) MT[MT.length - 1].m = llave.slice(llave.indexOf('|') + 1);
    GR.push(L);
  }

  // ---- versiones simplificadas: se juntan los vértices que caen en el mismo cubito ----
  const juntar = (L, z) => juntarCerca(L, z, nv, V.p, V.n, V.t);
  const IX = [],
    rangos = [];
  let total = GR.reduce((a, l) => a + l.length, 0) / 3;
  const orig = total;
  for (let z = 0.004; !op.pieza && total > CARAS && z < 0.03; z *= 1.5) {
    await respiro();
    for (let i = 0; i < GR.length; i++) GR[i] = juntar(GR[i], z);
    total = GR.reduce((a, l) => a + l.length, 0) / 3;
  }
  for (const z of LODS) {
    if (op.pieza && rangos.length) {
      rangos.push(rangos[0]);
      continue;
    }
    await respiro();
    rangos.push(
      GR.map(L => {
        const l = z ? juntar(L, z) : L,
          r = [IX.length, l.length];
        for (let i = 0; i < l.length; i++) IX.push(l[i]);
        return r;
      }),
    );
  }
  // si se simplificó, sobran vértices: se sacan
  const queda = new Int32Array(nv).fill(-1),
    usados = [];
  for (let i = 0; i < IX.length; i++) {
    const v = IX[i];
    if (queda[v] < 0) queda[v] = usados.push(v) - 1;
    IX[i] = queda[v];
  }
  const n = usados.length;

  // ---- guardar los vértices en 32 bytes ----
  const maxi = (l, m) => {
    let x = m;
    for (let i = 0; i < l.length; i++) x = Math.max(x, Math.abs(l[i]));
    return x;
  };
  const ep = maxi(V.p, 0.5),
    eg = maxi(V.h, maxi(V.g, 1e-4)),
    vb = new ArrayBuffer(n * VERT),
    s16 = new Int16Array(vb),
    s8 = new Int8Array(vb),
    u8 = new Uint8Array(vb);
  for (let o = 0; o < n; o++) {
    const i = usados[o],
      b = o * VERT;
    // si la textura se repite, se corre a números chicos
    for (let k = 0; k < 3; k++) {
      s16[b / 2 + k] = Math.round((V.p[i * 3 + k] / ep) * 32767);
      s8[b + 8 + k] = Math.round(clamp(V.n[i * 3 + k], -1, 1) * 127);
      s8[b + 24 + k] = Math.round((V.g[i * 3 + k] / eg) * 127);
      s8[b + 28 + k] = Math.round((V.h[i * 3 + k] / eg) * 127);
    }
    for (let k = 0; k < 2; k++) s16[b / 2 + 6 + k] = Math.round((clamp(V.t[i * 2 + k], -UVE, UVE) / UVE) * 32767);
    let r = 255;
    for (let k = 3; k >= 0; k--) {
      const w = k ? Math.round(V.w[i * 4 + k] * 255) : r;
      r -= w;
      u8[b + 16 + k] = V.j[i * 4 + k];
      u8[b + 20 + k] = Math.max(0, w);
    }
  }
  const ib = n > 65535 ? new Uint32Array(IX) : new Uint16Array(IX);

  // ---- texturas: a 512 como mucho ----
  const TX = [];
  for (const i of imagenes) {
    const im = G.images[i],
      bv = im.bufferView !== undefined ? G.bufferViews[im.bufferView] : null;
    let b = null;
    try {
      const o = bv
        ? new Blob([bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength)], { type: im.mimeType || 'image/png' })
        : /^data:image\//.test(im.uri || '')
          ? await (await fetch(im.uri)).blob()
          : null;
      if (o) b = await achicar(o, 512);
    } catch (_) {}
    TX.push(b || new Uint8Array(0));
    await respiro();
  }

  // ---- los huesos, ya a escala ----
  const D = B.map(b => {
      const [x, y, z] = norma(lugar(b.n));
      return [b.p, b.c, x, y, z].map(v => +v.toFixed(5));
    }),
    ch = choques.map(c => ({ b: nuevo[c.n], a: norma(c.a), z: c.b ? norma(c.b) : null, r: c.r * esc.e }));
  for (const [i, m] of conResorte) {
    const c = norma(m.cola),
      h = norma(lugar(i));
    resortes.push([
      nuevo[i],
      ...c.map((v, k) => v - h[k]),
      m.du,
      m.gr[0] * vuelta,
      m.gr[1],
      m.gr[2] * vuelta,
      m.fr,
      m.ra * esc.e,
      ...m.ch.slice(0, 24),
    ]);
  }
  resortes.sort((a, b) => a[0] - b[0]);
  const me = (v1 ? v1.meta : v0.meta) || {},
    texto = (s, l) => (typeof s === 'string' ? s.trim().slice(0, l) : ''),
    cab = {
      v: 1,
      n: texto(v1 ? me.name : me.title, 24) || texto(archivo.replace(/\.vrm$/i, '').replace(/[-_]+/g, ' '), 24) || 'Personaje',
      autor: texto(v1 ? (me.authors || []).join(', ') : me.author, 60),
      nv: n,
      ni: ib.length,
      ti: ib.BYTES_PER_ELEMENT,
      ep,
      eg,
      huesos: D,
      planta,
      resortes,
      choques: ch,
      mats: MT,
      lods: rangos,
      tex: TX.map(t => t.length),
      gestos: GES.map(l => +(l.length > 0)),
      caras: Math.round(orig),
    };
  if (op.pieza) Object.assign(cab, { nombres: B.map(b => N[b.n].name || ''), nor: { e: esc.e, y: esc.y } });
  return { cab, datos: await apretar(envolverCocido(cab, u8, ib, TX)) };
}
function envolverCocido(cab, u8, ib, TX) {
  const js = new TextEncoder().encode(JSON.stringify(cab)),
    al4 = x => (x + 3) & ~3,
    sale = new Uint8Array(8 + al4(js.length) + u8.length + al4(ib.byteLength) + TX.reduce((a, t) => a + t.length, 0));
  new DataView(sale.buffer).setUint32(0, 0x31524d56, true);
  new DataView(sale.buffer).setUint32(4, js.length, true);
  let p = 8;
  sale.set(js, p);
  p += al4(js.length);
  sale.set(u8, p);
  p += u8.length;
  sale.set(new Uint8Array(ib.buffer), p);
  p += al4(ib.byteLength);
  for (const t of TX) {
    sale.set(t, p);
    p += t.length;
  }
  return sale;
}
async function aImagen(b) {
  if (window.createImageBitmap)
    try {
      return await createImageBitmap(b);
    } catch (_) {}
  const u = URL.createObjectURL(b);
  try {
    return await abrirIm(u);
  } finally {
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
}
function enLienzo(im, tope) {
  const w = im.naturalWidth || im.width,
    h = im.naturalHeight || im.height,
    c = document.createElement('canvas'),
    pot = x => Math.min(tope, 2 ** Math.round(Math.log2(Math.max(4, x))));
  c.width = pot(w);
  c.height = pot(h);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, 0, 0, c.width, c.height);
  return [c, g];
}
async function achicar(blob, tope) {
  const im = await aImagen(blob),
    [c, g] = enLienzo(im, tope);
  if (im.close) im.close();
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let lisa = true;
  for (let i = 3; i < d.length && lisa; i += 4) lisa = d[i] > 250;
  const a = t => new Promise(r => c.toBlob(r, t, 0.88));
  let b = await a('image/webp');
  // hay navegadores que no saben guardar en webp
  if (!b || b.type !== 'image/webp') b = await a(lisa ? 'image/jpeg' : 'image/png');
  return new Uint8Array(await b.arrayBuffer());
}
// ---------- apretar y soltar ----------
const pasar = async (b, S, tope) => {
  const r = new Blob([b]).stream().pipeThrough(S).getReader(),
    l = [];
  let n = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    n += value.length;
    if (n > tope) {
      r.cancel();
      throw 'Ese personaje es demasiado pesado';
    }
    l.push(value);
  }
  const o = new Uint8Array(n);
  let p = 0;
  for (const x of l) {
    o.set(x, p);
    p += x.length;
  }
  return o;
};
const apretar = async b => (window.CompressionStream ? pasar(b, new CompressionStream('deflate'), 2e8) : b);

// ---------- abrir uno cocido. Puede venir de otro jugador: se revisa todo antes de usarlo ----------
async function abrirCocido(datos) {
  let b = datos;
  const marca = b => b.length > 8 && new DataView(b.buffer, b.byteOffset).getUint32(0, true) === 0x31524d56;
  if (!marca(b)) {
    if (!window.DecompressionStream) throw 'Este navegador es muy viejo para abrir ese personaje';
    b = await pasar(b, new DecompressionStream('deflate'), 6e7);
  }
  if (b.byteOffset % 4) b = b.slice();
  const mal = () => {
    throw 'Ese personaje llegó roto';
  };
  if (!marca(b)) mal();
  const nj = new DataView(b.buffer, b.byteOffset).getUint32(4, true);
  if (nj > 4e6 || 8 + nj > b.length) mal();
  const c = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + nj))),
    ent = (x, a, z) => Number.isInteger(x) && x >= a && x <= z,
    num = (x, m) => typeof x === 'number' && Math.abs(x) <= m,
    nums = (l, n, m) => Array.isArray(l) && l.length === n && l.every(x => num(x, m)),
    nb = Array.isArray(c.huesos) ? c.huesos.length : 0;
  if (c.v !== 1 || !ent(c.nv, 3, 4e5) || !ent(c.ni, 3, 2e6) || !(c.ti === 2 || c.ti === 4) || !ent(nb, 15, 250)) mal();
  if (!num(c.ep, 50) || !num(c.eg, 50)) mal();
  if (!c.huesos.every((h, i) => nums(h, 5, 1e3) && (i ? ent(h[0], 0, i - 1) : h[0] === -1) && ent(h[1], -1, NOMBRES.length - 1)))
    mal();
  const cods = new Set(c.huesos.map(h => h[1]));
  if (!HACEN_FALTA.every(n => cods.has(COD[n]))) mal();
  if (!Array.isArray(c.planta) || c.planta.length !== 2 || !c.planta.every(p => nums(p, 6, 50))) mal();
  if (
    !Array.isArray(c.choques) ||
    !c.choques.every(q => ent(q.b, 0, nb - 1) && nums(q.a, 3, 1e3) && (!q.z || nums(q.z, 3, 1e3)) && num(q.r, 50))
  )
    mal();
  if (
    !Array.isArray(c.resortes) ||
    !c.resortes.every(
      r =>
        Array.isArray(r) &&
        r.length >= 10 &&
        r.every(x => num(x, 1e4)) &&
        ent(r[0], 1, nb - 1) &&
        r.slice(10).every(i => ent(i, 0, c.choques.length - 1)),
    )
  )
    mal();
  if (!Array.isArray(c.tex) || c.tex.length > 64 || !c.tex.every(t => ent(t, 0, 1e7))) mal();
  if (
    !Array.isArray(c.mats) ||
    !ent(c.mats.length, 1, 128) ||
    !c.mats.every(
      m =>
        nums(m.b, 4, 64) &&
        nums(m.s, 3, 64) &&
        nums(m.e, 3, 64) &&
        ent(m.t, -1, c.tex.length - 1) &&
        ent(m.et, -1, c.tex.length - 1) &&
        ent(m.modo, 0, 2) &&
        num(m.corte, 2) &&
        num(m.corre, 1),
    )
  )
    mal();
  if (
    !Array.isArray(c.lods) ||
    c.lods.length !== 3 ||
    !c.lods.every(l => l.length === c.mats.length && l.every(([a, n]) => ent(a, 0, c.ni) && ent(n, 0, c.ni - a)))
  )
    mal();
  let p = 8 + ((nj + 3) & ~3);
  const fin = p + c.nv * VERT + ((c.ni * c.ti + 3) & ~3) + c.tex.reduce((a, t) => a + t, 0);
  if (fin > b.length) mal();
  const o = b.byteOffset,
    verts = new Uint8Array(b.buffer, o + p, c.nv * VERT);
  p += c.nv * VERT;
  const ind = new (c.ti === 4 ? Uint32Array : Uint16Array)(b.buffer, o + p, c.ni);
  p += (c.ni * c.ti + 3) & ~3;
  for (let i = 0; i < c.ni; i++) if (ind[i] >= c.nv) mal();
  for (let i = 0; i < c.nv; i++) for (let k = 16; k < 20; k++) if (verts[i * VERT + k] >= nb) mal();
  const tex = c.tex.map(t => new Blob([b.subarray(p, (p += t))]));
  c.n = String(c.n || 'Personaje').slice(0, 24);
  c.autor = String(c.autor || '').slice(0, 60);
  return { c, verts, ind, tex };
}
