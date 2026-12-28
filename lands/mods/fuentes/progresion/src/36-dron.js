
// ==================== el dron ====================
// Vacía las trampas solo. Cada tres horas sale de su base, pasa por las que tienen algo, junta hasta donde le da y lo deja en el contenedor más vacío.
// Si quedó pescado, sale de nuevo.
// De noche no sale: lo que junte se pasaría antes del mediodía, y en la trampa sigue vivo. El viaje lo arma quien creó la partida y se lo cuenta
// a los demás; dónde está sale de la hora, como la camioneta. Dormido, los viajes se hacen de un saque
/*DRON*/
const SALE = [1, 4, 7, 10, 13, 16],
  LLEVA = 15, // kilos por viaje
  LEJOS_D = 500, // metros
  EN_TRAMPA = 4.2, // segundos en cada una, y abajo cuándo agarra
  AGARRA = 2.6,
  GASTA_D = 80, // lo que gasta un viaje, en watts por minuto. Un panel da unos 1.000 por día: alcanza para un dron a pleno
  DR = 'progresion:dron';
const mallaD = (n, brilla, falta) =>
    malla('dron-' + n + (falta ? '-falta' : ''), () => {
      const I = new Int16Array(Uint8Array.from(atob(DRON.t[n]), c => c.charCodeAt(0)).buffer),
        puntos = [],
        uv = [];
      for (let i = 0; i < I.length; i += 5) {
        puntos.push(I[i] / 10000, I[i + 1] / 10000, I[i + 2] / 10000);
        uv.push(I[i + 3] / 30000, I[i + 4] / 30000);
      }
      return MOTOR.modelo(brilla ? { puntos, color: falta ? [255, 40, 24] : [130, 222, 255], brilla: 1 } : { puntos, uv, imagen: DRON.im });
    }),
  tonosD = () => {
    const puntos = [],
      colores = [];
    for (const [n, x, y, z] of [['base', 0, 0, 0], ['dron', 0, 0.06, 0], ...DRON.he.map(q => ['helice', q[0], DRON.hy + 0.06, q[1]])]) {
      const I = new Int16Array(Uint8Array.from(atob(DRON.t[n]), c => c.charCodeAt(0)).buffer),
        c = Uint8Array.from(atob(DRON.c[n]), c => c.charCodeAt(0));
      for (let i = 0; i < I.length; i += 5) puntos.push(I[i] / 10000 + x, I[i + 1] / 10000 + y, I[i + 2] / 10000 + z);
      for (let i = 0; i < c.length; i += 3) colores.push('#' + [0, 1, 2].map(e => c[i + e].toString(16).padStart(2, '0')).join(''));
    }
    return { puntos, colores };
  };
// clave de la base -> { ini: a qué hora salió, van: [trampas], a: contenedor, lleva: [pescados], hizo: cuántas paradas }
const VIAJES = new Map();
const pesoD = l => l.reduce((s, q) => s + q[1], 0),
  // uno enorme entra si va vacío, como en un balde
  cabeD = (l, q) => !l.length || pesoD(l) + q[1] <= LLEVA,
  donde = k => C.muebles().find(m => m.clave === k);
// La base se enchufa a una batería del mod Electrical (estado 1: enchufada) y el dron se carga ahí, solo, cada vez que vuelve.
// Sin ese mod no hay de dónde sacarla, y andan sin nada
const CABLE_D = 20, // metros de cable
  CARGA_D = 0.25, // cuánto tarda en cargarse, en horas del juego
  VOLVIO = new Map(), // dron -> [a qué hora volvió, y en qué segundo]
  enchufe = d => (window.ELECTRICAL && d.estado === 1 ? window.ELECTRICAL.bateria(d.x, d.z, CABLE_D) : null),
  luzD = d => {
    if (!window.ELECTRICAL) return 1e9;
    const b = enchufe(d);
    return b ? window.ELECTRICAL.hay(b) : 0;
  },
  redD = d => {
    const b = enchufe(d);
    return b ? window.ELECTRICAL.red(b) : '';
  },
  pagarLuz = k => {
    const d = donde(k),
      b = d && enchufe(d);
    if (b) window.ELECTRICAL.gastar(GASTA_D, b);
  },
  cargando = k => VOLVIO.has(k) && performance.now() - VOLVIO.get(k)[1] < CARGA_D * 60000,
  ARO_D = [0.468, 0.41], // el círculo de la base: de afuera y de adentro
  MIRADA = new Map(); // dron -> { t, no: le falta energía, b: su batería, cerca: hay una para enchufar }
const mirarD = m => {
  let q = MIRADA.get(m.clave);
  if (!q || performance.now() - q.t > 700 || q.e !== m.estado) {
    const b = enchufe(m);
    MIRADA.set(m.clave, (q = { t: performance.now(), e: m.estado, b, no: luzD(m) < GASTA_D, cerca: !b && !!window.ELECTRICAL?.bateria(m.x, m.z, CABLE_D) }));
  }
  return q;
};
// el cable, por el piso, de la base a la batería. Los puntos, vistos desde la base
function mallaCable(m, b) {
  return malla(['cable', m.x, m.z, m.giro, b.x, b.y, b.z].join(' '), () => {
    const s = Math.sin(m.giro),
      c = Math.cos(m.giro),
      dx = b.x - m.x,
      dz = b.z - m.z,
      largo = Math.hypot(dx, dz) || 1,
      N = Math.max(8, Math.ceil(largo * 3)),
      // los dos en la tierra: sigue el piso. Si no, derecho
      suelo = Math.abs(m.y - AGUA.piso(m.x, m.z)) < 0.35 && Math.abs(b.y - AGUA.piso(b.x, b.z)) < 0.35,
      P = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        // no va derechito: hace una onda, como cualquier cable tirado
        w = Math.sin(u * Math.PI) * Math.sin(u * 7 + largo) * Math.min(0.35, largo * 0.08),
        x = m.x + dx * u - (dz / largo) * w,
        z = m.z + dz * u + (dx / largo) * w,
        recto = m.y + (b.y - m.y) * u;
      let y = (suelo ? AGUA.piso(x, z) : recto) + 0.018;
      if (i === N) y = b.y + 0.24;
      else if (i === N - 1) y = b.y + 0.05;
      const X = x - m.x,
        Z = z - m.z;
      P.push([X * c - Z * s, y - m.y, X * s + Z * c]);
    }
    const puntos = [],
      L = 5,
      R = 0.016,
      aro = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          q = P[Math.min(N, i + 1)],
          d = [q[0] - a[0], q[1] - a[1], q[2] - a[2]],
          l = Math.hypot(...d) || 1,
          h = Math.hypot(d[0], d[2]) || 1,
          A = [d[2] / h, 0, -d[0] / h],
          B = [(d[1] * A[2] - 0 * d[2]) / l, (d[2] * A[0] - d[0] * A[2]) / l, (0 * d[0] - d[1] * A[0]) / l];
        return Array.from({ length: L }, (_, k) => {
          const t = (k / L) * Math.PI * 2;
          return [0, 1, 2].map(e => p[e] + (A[e] * Math.cos(t) + B[e] * Math.sin(t)) * R);
        });
      });
    for (let i = 0; i < N; i++)
      for (let k = 0; k < L; k++) {
        const [a, b_, d, e] = [aro[i][k], aro[i][(k + 1) % L], aro[i + 1][(k + 1) % L], aro[i + 1][k]];
        puntos.push(...a, ...d, ...b_, ...a, ...e, ...d);
      }
    return MOTOR.modelo({ puntos, color: [38, 40, 44] });
  });
}
// el faro del poste y el círculo de la base, que se ven de lejos
// cual: 'si' celeste, 'no' roja, 'nada' apagada
const mallaFaro = cual =>
  malla('dronfaro-' + cual, () => {
    const puntos = [],
      N = 28,
      p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r],
      cara = (a, b, c, d) => puntos.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832,
        b = ((i + 1) / N) * 6.2832;
      cara(p(a, ARO_D[0], 0.066), p(b, ARO_D[0], 0.066), p(b, ARO_D[1], 0.066), p(a, ARO_D[1], 0.066));
    }
    const [x, y, z, r, h] = [-0.56, 0.7, -0.56, 0.05, 0.1];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832,
        b = ((i + 1) / 8) * 6.2832,
        q = (t, k, e) => [x + Math.cos(t) * r * k, y + e, z + Math.sin(t) * r * k];
      cara(q(b, 1, 0), q(a, 1, 0), q(a, 1, h * 0.6), q(b, 1, h * 0.6));
      cara(q(b, 1, h * 0.6), q(a, 1, h * 0.6), q(a, 0.5, h), q(b, 0.5, h));
      puntos.push(...q(b, 0.5, h), ...q(a, 0.5, h), x, y + h, z);
    }
    return MOTOR.modelo({ puntos, color: { si: [110, 225, 255], no: [255, 30, 18], nada: [44, 50, 56] }[cual], brilla: cual === 'nada' ? 0 : 1 });
  });
const mallaFicha = () => malla('dronficha', () => conColores(pegar(cajaB([0, 0, 0], [0.075, 0.1, 0.06], 0.012, '#23262a'), cajaB([0, 0.03, 0], [0.079, 0.018, 0.064], 0.004, '#3f93bd'))));
function enchufar(m) {
  const b = window.ELECTRICAL?.bateria(m.x, m.z, CABLE_D);
  if (!b) return suena('sordo', 0.4);
  m.cambiar(1);
  MIRADA.delete(m.clave);
  chispaEn(b);
}
function chispaEn(b) {
  C.suena?.('interruptor', 0.9);
  MOTOR.chispas?.({ x: b.x, y: b.y + 0.24, z: b.z, cuantas: 5, color: [150, 225, 255], color2: [80, 160, 255], vel: 0.8, vida: 0.35, tam: 0.02 });
}

// ---------- el mueble: la base con el dron arriba ----------
window.PESCA.llevar('dron', {
  mueble: DR,
  nombre: 'Dron',
  radio: 0.6,
  enMano: () => {
    const l = [mallaD('dron'), mallaD('luz', true)].map(malla => MOTOR.cosa({ malla, sombra: false, escala: 0.62 })),
      h = DRON.he.map(() => MOTOR.cosa({ malla: mallaD('helice'), sombra: false, escala: 0.62 }));
    return {
      mover(x, y, z, giro) {
        const s = Math.sin(giro),
          c = Math.cos(giro);
        for (const q of l) Object.assign(q, { x, y: y - 0.16, z, giro });
        h.forEach((q, i) => {
          const [a, b] = DRON.he[i].map(e => e * 0.62);
          Object.assign(q, { x: x + a * c + b * s, y: y - 0.16 + DRON.hy * 0.62, z: z - a * s + b * c, giro });
        });
      },
      quitar: () => [...l, ...h].forEach(q => q.quitar()),
    };
  },
});
window.DRONES_VIAJAN = k => VIAJES.has(k);
mueble({
  id: 'dron',
  nombre: 'Dron',
  suelto: true,
  modelo: tonosD(),
  caja: [-0.62, 0.62, 0, 0.5, -0.62, 0.62],
  usos: [
    {
      // sin enchufar, la E enchufa y agachado se agarra. Ya enchufada, la E agarra
      texto: m => {
        if (VIAJES.has(m.clave)) return 'Está juntando';
        const q = mirarD(m),
          mano = T.manoLibre();
        if (q.cerca && !agachado()) return 'Enchufar a la batería';
        const falta = !q.no ? '' : q.b ? 'La batería está vacía' : 'Sin enchufar: poné una batería cerca';
        return mano ? (falta ? falta + '. Agarrar' : 'Agarrar') : falta;
      },
      hacer(m) {
        if (VIAJES.has(m.clave)) return suena('sordo', 0.4);
        if (mirarD(m).cerca && !agachado()) return enchufar(m);
        T.manoLibre() ? T.tomar(m) : suena('sordo', 0.4);
      },
    },
  ],
});
PARTES[DR] = m => {
  const en = !VIAJES.has(m.clave),
    q = mirarD(m),
    t = performance.now(),
    // las lucecitas: celestes si está listo, celestes y lentas mientras se carga, rojas que titilan si no tiene energía
    no = q.no && en,
    luz = no ? t % 1100 < 500 : !(en && cargando(m.clave)) || t % 1600 < 1000,
    [ex, ez] = q.b ? [q.b.x - m.x, q.b.z - m.z] : [0, 0],
    gs = Math.sin(m.giro),
    gc = Math.cos(m.giro);
  return [
    [mallaD('base')],
    luz ? [mallaD('baseluz', true, no)] : null,
    [mallaFaro(!luz ? 'nada' : no ? 'no' : 'si')],
    en ? [mallaD('dron'), 0, 0.06, 0] : null,
    en && luz ? [mallaD('luz', true, no), 0, 0.06, 0] : null,
    ...DRON.he.map(([x, z], i) => (en ? [mallaD('helice'), x, DRON.hy + 0.06, z, i * 0.7] : null)),
    q.b ? [mallaCable(m, q.b)] : null,
    q.b ? [mallaFicha(), ex * gc - ez * gs, q.b.y - m.y + 0.27, ex * gs + ez * gc] : null,
  ];
};

// ---------- el viaje ----------
// a qué contenedor va: al más vacío de la fila, donde pasa la camioneta, así cada dron termina con el suyo y se llenan parejos.
// Si la fila está llena, a cualquier otro. saco: lo que ya le prometieron los otros drones. d: el dron, que en un empate va al más cerca
function haceLugar(l, saco = new Map(), d = null, cerca = d) {
  const M = C.muebles(),
    // la fila de su base; las de otras costas, no
    f = cerca ? filaCerca(M, cerca) : [],
    elegir = L => {
      let mejor = null,
        menos = 1e9;
      for (const m of L) {
        const [n, kg] = m.mueble === 'progresion:contenedor' ? [160, 160] : [40, 120],
          t = [...window.PESCA.adentro(m.clave), ...(saco.get(m.clave) || [])];
        if (t.length + l.length > n - 4 || pesoD(t) + pesoD(l) > kg) continue;
        const v = Math.max(t.length / n, pesoD(t) / kg) + (d ? Math.hypot(m.x - d.x, m.z - d.z) * 1e-5 : 0);
        if (v < menos) [mejor, menos] = [m, v];
      }
      return mejor;
    };
  return elegir(f) || elegir(M.filter(m => esBaul(m) && !f.includes(m) && (!cerca || Math.hypot(m.x - cerca.x, m.z - cerca.z) < LEJOS_D)));
}
// menos: con cuántos kilos vale la pena salir. puede: a quién le toca, y si le da el tiempo para ese viaje
function repartir(menos = 0, puede = () => true) {
  const M = C.muebles(),
    hay = new Map(M.filter(m => m.mueble === TRAPS[1]).map(m => [m.clave, window.PESCA.adentro(m.clave)])),
    saco = new Map(),
    promete = (k, l) => saco.set(k, [...(saco.get(k) || []), ...l]),
    // lo que entra de una trampa, que deja de estar para los demás
    sacar = (l, k) => {
      const no = [];
      let n = 0;
      for (const q of hay.get(k) || []) cabeD(l, q) ? (l.push(q), n++) : no.push(q);
      if (n) hay.set(k, no);
      return n;
    },
    sale = [];
  const gasto = new Map(); // batería -> la energía que ya usan los que salen ahora
  // lo que van a juntar los que ya están en el aire
  for (const v of VIAJES.values()) {
    const l = v.lleva.slice();
    v.van.slice(v.hizo).forEach(k => sacar(l, k));
    if (v.hizo <= v.van.length) promete(v.a, l);
  }
  for (const d of M) {
    if (d.mueble !== DR || VIAJES.has(d.clave) ) continue;
    const red = redD(d);
    if (luzD(d) - (gasto.get(red) || 0) < GASTA_D) continue;
    let [x, z] = [d.x, d.z];
    const van = [],
      l = [],
      antes = new Map(hay),
      quedan = M.filter(m => hay.get(m.clave)?.length && Math.hypot(m.x - d.x, m.z - d.z) < LEJOS_D);
    // siempre a la que tenga más cerca
    while (quedan.length && pesoD(l) < LLEVA - 0.3) {
      quedan.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      const m = quedan.shift();
      if (!sacar(l, m.clave)) continue;
      van.push(m.clave);
      [x, z] = [m.x, m.z];
    }
    const a = l.length && pesoD(l) >= menos && haceLugar(l, saco, d);
    if (!a || !puede(d.clave, { van, a: a.clave })) {
      for (const [k, q] of antes) hay.set(k, q);
      continue;
    }
    promete(a.clave, l);
    gasto.set(red, (gasto.get(red) || 0) + GASTA_D);
    sale.push([d.clave, { van, a: a.clave }]);
  }
  return sale;
}
// cuántas horas del juego tarda un viaje
const tardaD = (k, q) => (ruta(k, { ...q, ruta: null })?.at(-1).llega ?? 1e9) / 60;
// hasta qué hora trabajan: antes de cada pasada de la camioneta. De noche esperan, para que el pescado no se pase
const TURNOS = [
    [1, 11.8],
    [13, 19.8],
  ],
  finTurno = h => TURNOS.find(([a, b]) => h >= a && h < b)?.[1] ?? 0,
  OTRO = 8; // con cuántos kilos esperando sale de nuevo, sin que sea la hora
function juntarDelDron(v, k) {
  const no = [];
  let n = 0;
  for (const q of window.PESCA.adentro(k)) cabeD(v.lleva, q) ? (v.lleva.push(q), n++) : no.push(q);
  if (n) window.PESCA.poner(k, no);
}
function dejar(v) {
  const a = [donde(v.a), haceLugar(v.lleva, undefined, null, donde(v.van[0]))].find(m => m && esBaul(m));
  // si se quedó sin dónde dejarlo, vuelve a la trampa, vivo
  const k = a ? a.clave : v.van.find(donde);
  if (k && v.lleva.length) window.PESCA.poner(k, [...window.PESCA.adentro(k), ...v.lleva]);
  v.lleva = [];
}
// lo que falte del viaje, de una vez
function terminarViajes() {
  for (const [k, v] of VIAJES) {
    v.van.slice(v.hizo).forEach(q => juntarDelDron(v, q));
    dejar(v);
    VIAJES.delete(k);
    enviar(['progresion-dron', k, 0]);
  }
}
// h: a qué hora salen. Vuelven a salir mientras quede para juntar y les dé el tiempo
function viajesDormido(h) {
  const hasta = Math.min(SALE.find(q => q > h) ?? 24, finTurno(h)),
    va = new Map(); // dron -> cuántas horas lleva volando
  for (let n = 0; n < 40; n++) {
    const l = repartir(n ? OTRO : 0, (k, q) => !n || h + (va.get(k) || 0) + tardaD(k, q) <= hasta);
    if (!l.length) break;
    for (const [k, q] of l) {
      const v = { ...q, lleva: [], hizo: 0 };
      va.set(k, (va.get(k) || 0) + tardaD(k, q) + CARGA_D);
      v.van.forEach(q => juntarDelDron(v, q));
      dejar(v);
      pagarLuz(k);
    }
  }
}
const contarViaje = (k, v) => enviar(['progresion-dron', k, v.ini, v.van, v.a, v.lleva, v.hizo]);
function salenDrones(h, menos = 0) {
  repartir(menos, (k, q) => !menos || (h + tardaD(k, q) <= finTurno(h) && !(VOLVIO.has(k) && h >= VOLVIO.get(k)[0] && h - VOLVIO.get(k)[0] < CARGA_D))).forEach(([k, q], i) => {
    // el segundo sale un rato después, para no ir uno arriba del otro
    const v = { ...q, ini: h + (i * 5) / 60, lleva: [], hizo: 0 };
    VIAJES.set(k, v);
    pagarLuz(k);
    contarViaje(k, v);
  });
}
MOTOR.mensaje(
  'progresion-dron',
  m => {
    const [, k, ini, van, a, lleva, hizo] = m;
    if (typeof k !== 'string') return;
    if (!ini) return VIAJES.has(k) && VOLVIO.set(k, [horaDron(), performance.now()]), void VIAJES.delete(k);
    if (![ini, hizo].every(Number.isFinite) || !Array.isArray(van) || van.length > 400 || !Array.isArray(lleva) || lleva.length > 200) return;
    const v = VIAJES.get(k);
    if (v && v.ini === ini) Object.assign(v, { lleva, hizo });
    else VIAJES.set(k, { ini, van, a, lleva, hizo });
  },
  { permiso: () => false },
);
MOTOR.cuando('bienvenida', mandarle => {
  for (const [k, v] of VIAJES) mandarle(['progresion-dron', k, v.ini, v.van, v.a, v.lleva, v.hizo]);
});

// ---------- por dónde vuela ----------
const suaveD = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
// las paradas y a qué segundo llega y se va de cada una
function ruta(k, v) {
  if (v.ruta) return v.ruta;
  const b = donde(k),
    a = donde(v.a);
  if (!b || !a) return null;
  const P = [{ p: [b.x, b.y + 0.06, b.z], q: 0 }];
  for (const t of v.van) {
    const m = donde(t);
    if (!m) {
      P.push({ p: P.at(-1).p, q: 0, k: t });
      continue;
    }
    const { x, z } = colgada(m);
    P.push({ p: [x, m.y + 0.75, z], q: EN_TRAMPA, k: t });
  }
  P.push({ p: [a.x, a.y + 1.75, a.z], q: EN_TRAMPA, k: v.a }, { p: [b.x, b.y + 0.06, b.z], q: 0 });
  let t = 0;
  P.forEach((o, i) => {
    if (i) {
      const d = Math.hypot(o.p[0] - P[i - 1].p[0], o.p[2] - P[i - 1].p[2]);
      o.d = d;
      t += 1.5 + d / 9 + (i === 1 || i === P.length - 1 ? 1 : 0);
    }
    o.llega = t;
    t += o.q;
    o.va = t;
  });
  return (v.ruta = P);
}
function volarD(P, s) {
  const i = P.findIndex(o => s < o.va);
  if (i < 0) return null;
  const o = P[i];
  if (!i || s >= o.llega) return { p: o.p, i, en: s - o.llega, anda: 0 };
  const a = P[i - 1],
    u = clamp((s - a.va) / (o.llega - a.va), 0, 1),
    h = suaveD(0.14, 0.86, u),
    // sube, va y baja
    alto = Math.max(a.p[1], o.p[1]) + Math.min(6, 0.6 + o.d * 0.3),
    y = u < 0.5 ? a.p[1] + (alto - a.p[1]) * suaveD(0, 0.42, u) : o.p[1] + (alto - o.p[1]) * (1 - suaveD(0.58, 1, u));
  return { p: [a.p[0] + (o.p[0] - a.p[0]) * h, y, a.p[2] + (o.p[2] - a.p[2]) * h], i, en: -1, anda: o.d > 1 ? Math.sin(Math.PI * u) : 0, giro: o.d > 0.5 ? Math.atan2(o.p[0] - a.p[0], o.p[2] - a.p[2]) : undefined };
}
// ---------- verlo ----------
const VUELO = new Map(); // clave -> lo que se dibuja
let ZUMBA = null,
  focoD = null;
function dibujarDron(k, v, w, dt) {
  let c = VUELO.get(k);
  if (!c) {
    const b = donde(k);
    VUELO.set(k, (c = { l: [MOTOR.cosa({ malla: mallaD('dron') }), MOTOR.cosa({ malla: mallaD('luz', true), sombra: false })], h: DRON.he.map(() => MOTOR.cosa({ malla: mallaD('helice'), sombra: false })), f: [], giro: b ? b.giro : 0, t: Math.random() * 9, n: 0, abrio: -1, cab: 0 }));
  }
  c.t += dt;
  if (w.giro !== undefined) c.giro += Math.atan2(Math.sin(w.giro - c.giro), Math.cos(w.giro - c.giro)) * Math.min(1, dt * 3.2);
  c.cab += (w.anda * 0.24 - c.cab) * Math.min(1, dt * 4);
  // en el aire se hamaca apenas
  const vivo = clamp((w.p[1] - (donde(k)?.y ?? -99)) * 2, 0, 1),
    x = w.p[0] + Math.sin(c.t * 1.3) * 0.03 * vivo,
    y = w.p[1] + Math.sin(c.t * 2.1) * 0.035 * vivo,
    z = w.p[2] + Math.cos(c.t * 1.1) * 0.03 * vivo,
    q = qmul([0, Math.sin(c.giro / 2), 0, Math.cos(c.giro / 2)], [Math.sin(c.cab / 2), 0, 0, Math.cos(c.cab / 2)]);
  for (const o of c.l) Object.assign(o, { x, y, z, giro: c.giro, cabeceo: c.cab });
  c.h.forEach((o, i) => {
    const [a, b, d] = qrot(q, DRON.he[i][0], DRON.hy, DRON.he[i][1]);
    Object.assign(o, { x: x + a, y: y + b, z: z + d, giro: c.giro + c.t * (i === 0 || i === 3 ? 31 : -31), cabeceo: c.cab });
  });
  // los pescados en la canasta
  const l = v.lleva.slice(0, 5);
  l.forEach((p, i) => {
    const t = T.trozo(p[0], -0.5, 0.5);
    if (!t) return;
    const e = Math.min(T.largoPez(p[0], p[1]), 0.5),
      o = (c.f[i] ||= MOTOR.cosa({ malla: t.malla, sombra: false })),
      [a, b, d] = qrot(q, [-0.07, 0.07, 0, -0.04, 0.05][i], 0.075 + i * 0.035 - t.caja.y0 * e, [0.02, -0.03, 0.03, -0.02, 0][i]);
    Object.assign(o, { malla: t.malla, visible: true, x: x + a, y: y + b, z: z + d, giro: c.giro + Math.PI / 2 + (i - 2) * 0.12, vuelco: 0, escala: e });
  });
  for (let i = l.length; i < c.f.length; i++) if (c.f[i]) c.f[i].visible = false;
  // llega a una trampa y la levanta; a un contenedor, y lo abre
  const P = v.ruta;
  if (w.en > 0.3 && P[w.i].q && c.abrio !== w.i) {
    c.abrio = w.i;
    MOTOR.mensajes['pesca-tapa']?.recibir(['pesca-tapa', P[w.i].k, EN_TRAMPA - 1, -1]);
  }
  // lo que pasa de un lado al otro
  if (v.lleva.length !== c.n) {
    const sube = v.lleva.length > c.n,
      m = donde(P[w.i]?.k),
      cerca = Math.hypot(x - casa.P.x - casa.WR.x, z - casa.P.z - casa.WR.z) < 60;
    if (m && cerca)
      (sube ? v.lleva.slice(c.n) : c.tenia || []).slice(0, 4).forEach((p, i) => {
        const t = T.trozo(p[0], -0.5, 0.5),
          e = t && Math.min(T.largoPez(p[0], p[1]), 0.6),
          abajo = sube ? [w.p[0], m.y - 0.25, w.p[2]] : [m.x, m.y + 0.35, m.z],
          arriba = [x, y + 0.1, z],
          [de, a] = sube ? [abajo, arriba] : [arriba, abajo];
        if (t) T.volarA(MOTOR.cosa({ malla: t.malla, sombra: false, escala: e, x: de[0], y: de[1], z: de[2], giro: c.giro + i }), a, i * 0.25);
      });
    c.n = v.lleva.length;
  }
  c.tenia = v.lleva.slice();
  return Math.hypot(x - casa.P.x - casa.WR.x, y - casa.P.y, z - casa.P.z - casa.WR.z);
}
function sacarDron(k) {
  const c = VUELO.get(k);
  if (!c) return;
  for (const o of [...c.l, ...c.h, ...c.f]) o && o.quitar();
  VUELO.delete(k);
}
// el zumbido de las cuatro hélices, del que esté más cerca
function zumbar(v) {
  try {
    if (!ZUMBA) {
      if (!v) return;
      const a = MOTOR.audio(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      f.type = 'lowpass';
      f.frequency.value = 1300;
      g.gain.value = 0;
      for (const h of [171, 176, 183, 187, 352]) {
        const o = a.createOscillator(),
          w = a.createGain();
        o.type = 'sawtooth';
        o.frequency.value = h;
        w.gain.value = h > 300 ? 0.1 : 0.2;
        o.connect(w).connect(f);
        o.start();
      }
      f.connect(g).connect(a.destination);
      ZUMBA = { a, g, v: 0 };
    }
    if (!v && !ZUMBA.v) return;
    ZUMBA.v = v;
    ZUMBA.g.gain.setTargetAtTime(v * 0.05, ZUMBA.a.currentTime, 0.1);
  } catch (_) {}
}
let antesD = null,
  dronAca = null,
  dronT = -1e9;
// los drones trabajan con la hora de donde están enchufados
function horaDron() {
  if (!MUNDO_P) return HOUR;
  if (performance.now() - dronT > 2000) {
    dronT = performance.now();
    dronAca = C.muebles().find(m => m.mueble === 'progresion:dron');
  }
  return dronAca ? horaEn(dronAca.x, dronAca.z) : HOUR;
}
MOTOR.cuando('cuadro', dt => {
  if (!progresion()) {
    for (const k of [...VUELO.keys()]) sacarDron(k);
    VIAJES.clear();
    antesD = null;
    return zumbar(0);
  }
  const h_ = horaDron(),
    mando = !visita() && JUGANDO && !paso_;
  if (mando) {
    if (antesD !== null && h_ > antesD && h_ - antesD < 1) {
      const h = SALE.find(h => antesD < h && h_ >= h);
      if (h !== undefined) salenDrones(h);
      // y cada cuarto de hora, el que ya volvió sale otra vez si quedó para juntar
      else if (finTurno(h_) && Math.floor(h_ * 4) > Math.floor(antesD * 4)) salenDrones(h_, OTRO);
    }
    antesD = h_;
  } else if (paso_) antesD = null;
  let cerca = 1e9,
    luz = null;
  for (const [k, v] of VIAJES) {
    const P = ruta(k, v),
      s = (h_ - v.ini) * 60;
    // todavía no salió
    if (P && s < 0 && s > -60) {
      const w = { p: P[0].p, i: 0, en: -1, anda: 0 };
      dibujarDron(k, v, w, dt);
      continue;
    }
    const w = P && s >= 0 && volarD(P, s);
    if (mando) {
      // lo que ya hizo, según la hora
      const n = v.van.length;
      if (!P) {
        dejar(v);
        VIAJES.delete(k);
        enviar(['progresion-dron', k, 0]);
      } else
        while (v.hizo <= n && s >= P[v.hizo + 1].llega + Math.min(AGARRA, P[v.hizo + 1].q)) {
          v.hizo < n ? juntarDelDron(v, v.van[v.hizo]) : dejar(v);
          v.hizo++;
          contarViaje(k, v);
        }
    }
    if (!w) {
      sacarDron(k);
      if (VIAJES.has(k)) VOLVIO.set(k, [horaDron(), performance.now()]);
      if (mando && VIAJES.has(k)) {
        VIAJES.delete(k);
        enviar(['progresion-dron', k, 0]);
      } else if (visita()) VIAJES.delete(k);
      continue;
    }
    const d = dibujarDron(k, v, w, dt);
    if (d < cerca) [cerca, luz] = [d, VUELO.get(k).l[0]];
  }
  for (const k of [...VUELO.keys()]) if (!VIAJES.has(k)) sacarDron(k);
  zumbar(JUGANDO || visita() ? clamp(1 - cerca / 55, 0, 1) ** 2 : 0);
  // de noche alumbra apenas lo que tiene abajo
  if (luz && cerca < 70 && NIGHT > 0.15) {
    focoD ||= MOTOR.foco({ color: [0.45, 0.8, 1], alcance: 6, fuerza: 0 });
    [focoD.x, focoD.y, focoD.z] = [luz.x, luz.y + 0.1, luz.z];
    focoD.fuerza = 1.1 * NIGHT;
  } else if (focoD) focoD = (focoD.quitar(), null);
});
