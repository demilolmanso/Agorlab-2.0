// ==================== 3. el índice: qué hay en cada lugar ====================
// El mundo va partido en trozos de 16 x 16 m por nivel. Un cambio toca solo sus trozos, y se dibujan solo los que se ven:
// da lo mismo que haya una casa o cien. Los niveles van de 0 para arriba (casas) y de -1 para abajo (sótanos, sin límite).
const TR = 16;
const nuevoNivel = () => ({
  pared: new Map(), // tramo -> valor
  hueco: new Map(), // tramo -> { o: la abertura, i: qué metro de ella }
  suelo: new Map(), // celda -> la baldosa que puso alguien
  piso: new Map(), // celda -> lo que hay para pisar, contando las losas y la tierra que salen solas
  cielo: new Map(), // celda -> la pintura del cielorraso
  cuarto: new Map(), // celda -> número de cuarto
  escC: new Map(), // celda -> la escalera que pasa por ahí
  agujero: new Map(), // celda -> la escalera que llega desde abajo
  pil: new Map(), // celda -> la pileta que hay ahí (solo en la planta baja)
  pozo: new Map(), // celda -> el hueco por donde se sale al mar
  tubo: new Map(), // celda -> el tubo que pasa por ahí
  baja: new Map(), // tramo -> la bajada enganchada en ese borde
});
let NIV = {},
  MINN = 0, // el nivel más bajo que hay en el índice
  TOPN = 0, // el nivel más alto con algo: así nadie recorre los 150
  ORIGEN = [0, 0],
  HAY = false;
const TROZOS = new Map(), // "nivel|cx|cz"
  COLUMNAS = new Map(), // "cx|cz" -> cuántos trozos hay ahí
  SUCIOS = new Set(), // los que hay que volver a armar
  TECHOS_C = new Map(), // "cx|cz" -> los techos que pasan por ahí
  MUE = new Map(), // clave -> mueble
  ELEM = new Map(), // clave -> abertura, escalera o techo
  CUARTOS = new Map(), // número -> { id, n, celdas, trozos, caja, propias, luces, bordes }
  SUELTAS = new Map(), // clave -> lámpara al aire libre
  AIRE = new Map(), // "cx|cz" -> todo lo que alumbra ahí al aire libre: las sueltas y lo que sale por puertas y ventanas
  VIEJAS = new Set(), // lámparas sueltas a las que les cambió algo que tapa
  SUEL = new Map(), // "cx|cz" -> las lámparas sueltas que llegan ahí
  PUERTAS = new Set(); // las que tienen hojas
const claveP = (x, z, d) => x + '|' + z + '|' + d,
  claveC = (x, z) => x + '|' + z,
  cierraDe = v => !!PAREDES.get(v[0])?.cierra,
  tc = v => Math.floor(v / TR);
const angulo = r => (r * Math.PI) / 4;
const asegurar = n => {
  while (MINN > n) NIV[--MINN] = nuevoNivel();
};
function vaciarIndice() {
  cambiosV++;
  for (const T of TROZOS.values()) soltarTrozo(T), soltarDibujos(T), (T.piletas = new Map()), T.agua && armarAgua(T);
  if (LLANAS.size) llanasViejas = true;
  secosV = null;
  HAYB = 0;
  for (const M of [LLANAS, BAJ_C, TROZOS, COLUMNAS, SUCIOS, TECHOS_C, MUE, ELEM, CUARTOS, SUELTAS, SUEL, AIRE, VIEJAS, PUERTAS]) M.clear();
  NIV = {};
  for (let n = 0; n <= NIVELES + 2; n++) NIV[n] = nuevoNivel();
  MINN = TOPN = 0;
  asegurar(-2);
  HAY = false;
  HAYD = 0;
}
function trozo(n, cx, cz, crear) {
  const k = n + '|' + cx + '|' + cz;
  let T = TROZOS.get(k);
  if (!T && crear) {
    T = {
      k,
      n,
      cx,
      cz,
      cierra: new Uint8Array(TR * TR), // qué bordes de cada celda tienen pared: 1 el que corre a lo largo de x, 2 el de z
      cuartos: 0, // cuántas celdas de cuarto tiene
      pisos: new Map(),
      paredes: new Map(),
      aberturas: new Set(),
      escaleras: new Set(),
      techos: new Set(),
      muebles: new Set(),
      dibujos: new Set(),
      piletas: new Map(), // celda -> [x, z, valor]
      bajadas: new Set(),
      pozos: new Map(), // celda -> [x, z, valor]
      tubos: new Set(), // celda: los tramos de tubo que pasan por acá
      agua: null,
      sucioD: false,
      malD: null,
      sucio: false,
      sucioM: true,
      sucioH: true,
      datos: [],
      hojas: [],
      malla: null,
    };
    TROZOS.set(k, T);
    TOPN = Math.max(TOPN, n);
    const c = cx + '|' + cz;
    COLUMNAS.set(c, (COLUMNAS.get(c) || 0) + 1);
    ensuciar(T);
  }
  return T;
}
const trozoEn = (n, x, z, crear) => trozo(n, tc(x), tc(z), crear);
const ensuciar = T => {
  if (T.dibujos.size) T.sucioD = true;
  if (T.sucio) return;
  T.sucio = true;
  SUCIOS.add(T);
};
// lo que se arma con esto, y lo que lo toca: las esquinas a inglete, los cantos, la sombrita
function marcar(n, x0, z0, x1, z1) {
  for (let cx = tc(x0 - 1); cx <= tc(x1 + 1); cx++)
    for (let cz = tc(z0 - 1); cz <= tc(z1 + 1); cz++)
      for (let i = n - 1; i <= n + 1; i++) {
        const T = trozo(i, cx, cz);
        if (T) ensuciar(T);
      }
  // el techo lleva la pintura y el material de las paredes que tiene abajo, y puede estar guardado lejos
  for (let cx = tc(x0 - 1); cx <= tc(x1 + 1); cx++)
    for (let cz = tc(z0 - 1); cz <= tc(z1 + 1); cz++)
      for (const t of TECHOS_C.get(cx + '|' + cz) || []) {
        const T = t.n === n && trozo(n, tc(t.x0), tc(t.z0));
        if (T) ensuciar(T);
      }
  ventanaVieja(x0 - 1, z0 - 1, x1 + 1, z1 + 1, true, false);
}
const hayCerca = (x, z) => {
  if (cercaG(x, z, 16).length) return true;
  const cx = tc(x),
    cz = tc(z);
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (COLUMNAS.has(cx + i + '|' + (cz + j))) return true;
  return false;
};
// los muebles de un nivel en un rectángulo
function* mueblesEn(n, x0, z0, x1, z1) {
  for (let cx = tc(x0); cx <= tc(x1); cx++)
    for (let cz = tc(z0); cz <= tc(z1); cz++) {
      const T = trozo(n, cx, cz);
      if (T) yield* T.muebles;
    }
}
const habitacion = (n, x, z) => NIV[n]?.cuarto.get(claveC(x, z)) || 0;
// bajo tierra, lo que no está cavado es macizo
// la tierra firme: ni cavada ni en el agua
const maciza = (n, x, z) => n < 0 && !cavada(n, claveC(x, z)) && !enMar(n, x, z);
const cavada = (n, c) => !!NIV[n] && (NIV[n].piso.has(c) || NIV[n].agujero.has(c));
// una lucecita de techo colgada de una pared es otro modelo: el mismo, acostado
// en vez de la pared de la que cuelga: las que van adentro de una pileta, en un costado o en el fondo
const EN_PILETA = 'pileta',
  EN_FONDO = 'fondo',
  muroDe = w => (w && String(w).includes('|') ? String(w).split('|').map(Number) : null);
const defDe = v => {
  const d = MUEBLES.get(v[0]);
  return (v[8] === EN_FONDO ? d?.fondo : v[8] && d?.pared) || d;
};
// el techo inclinado que tapa una celda de ese nivel, si hay
const aguasEn = (n, x, z) => {
    for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) if (t.n === n && !t.def.plano && x >= t.x0 && x < t.x1 && z >= t.z0 && z < t.z1) return t;
    return null;
  },
  // el cuarto llega hasta el techo inclinado: no hay ni losa ni un piso puesto en el medio
  abiertoArriba = (n, x, z) => (!NIV[n + 1]?.piso.has(claveC(x, z)) && aguasEn(n, x, z)) || null,
  // lo que cuelga del techo, colgado de donde esté
  colgarDe = m => {
    if (m.def?.en !== 't') return m.v[3];
    const t = abiertoArriba(m.n, Math.floor(m.x), Math.floor(m.z)),
      y = t && (t.forma ||= formaTecho(t)).alto(m.x, m.z);
    return y ? m.v[3] + y - 0.06 - (m.n + 1) * H + LOSA : m.v[3];
  };
class Mueble {
  constructor(k, v) {
    this.k = k;
    this.v = v;
    this.def = defDe(v);
    this.n = v[1];
    this.x = v[2];
    this.y = v[3];
    this.z = v[4];
    this.a = angulo(v[5]);
  }
  get hab() {
    return habitacion(this.n, Math.floor(this.x), Math.floor(this.z));
  }
}
const celdasDe = e => {
  const [dx, dz] = RUMBO[e.v[0] & 3];
  return [0, 1, 2, 3].map(i => [e.x + dx * i, e.z + dz * i]);
};

// cambios: [clave, valor de antes o null, valor nuevo o null]
function aplicarIndice(cambios) {
  const muros = new Map(), // nivel -> celdas a los lados de las paredes que aparecieron o se fueron
    celdas = new Map(), // nivel -> celdas a las que les puede haber cambiado el piso
    luces = new Set(), // cuartos a los que les cambió la luz
    cuelgan = new Set(), // lo del techo, que hay que volver a colgar
    tocar = (M, n, c) => (M.get(n) || M.set(n, new Map()).get(n)).set(claveC(...c), c),
    luzDeCelda = (n, x, z) => {
      const h = habitacion(n, x, z);
      if (h) luces.add(h);
    };
  if (!HAY && cambios.some(([k, , v]) => v && k[0] !== 'l' && k[0] !== 'c')) {
    const r = cambios.map(([k, , v]) => v && k[0] !== 'l' && k[0] !== 'c' && lugarMundo(k, v)).find(Boolean) || [0, 0];
    ORIGEN = [Math.round(r[0]), Math.round(r[1])];
    HAY = true;
  }
  cambiosV++;
  for (const [k, antes, v] of cambios) {
    const q = partir(k),
      t = q[0];
    if (t === 'g') {
      girosViejos = true;
      NATU.clear();
      // cambió el suelo que tiene abajo
      for (const T of TROZOS.values()) if (enGiro(T.cx * TR) && lugarGiro(T.cx * TR) === q[1]) ensuciar(T);
      continue;
    }
    if (GIRADAS.size || girosViejos) girosViejos ||= [antes, v].some(w => w && enGiro((lugarDe(k, w) || [0])[0]));
    if (t === 'c' || t === 'l') {
      lindesViejas = true;
      const r = [antes, v].filter(w => w && t === 'l');
      if (r.length) for (const w of r) ventanaVieja(w[0] - 1, w[1] - 1, w[2] + 1, w[3] + 1, true, false);
      else ventanaVieja(-1e9, -1e9, 1e9, 1e9, true, false);
      continue;
    }
    if (t === 'm') {
      const viejo = MUE.get(k);
      if (viejo) {
        // por dónde estaba anotado: mientras se mueve (CONSTRUIR.mover) está en otro lado
        trozoEn(viejo.n, viejo.v[2], viejo.v[4]).muebles.delete(viejo);
        MUE.delete(k);
        tocarMueble(viejo, luces);
      }
      if (v) {
        const m = new Mueble(k, v);
        asegurar(m.n - 1);
        trozoEn(m.n, m.x, m.z, true).muebles.add(m);
        MUE.set(k, m);
        if (m.def?.en === 't') cuelgan.add(m);
        tocarMueble(m, luces);
      }
      continue;
    }
    if (t === 'd') {
      for (const [w, pone] of [
        [antes, false],
        [v, true],
      ]) {
        if (!w) continue;
        asegurar(w[0] - 2);
        const T = trozoEn(w[0], w[1], w[2], true);
        for (const e of T.dibujos) if (e.k === k) T.dibujos.delete(e), HAYD--;
        if (pone) T.dibujos.add({ k, v: w }), HAYD++;
        T.sucioD = true;
        ensuciar(T);
      }
      continue;
    }
    const n = q[1],
      x = q[2],
      z = q[3];
    asegurar(n - 2);
    const N = NIV[n];
    if (v) trozoEn(n, x, z, true);
    for (const w of [antes, v]) if (w) marcar(n, ...lugarDe(k, w));
    const T = trozoEn(n, x, z);
    if (t === 'p' || t === 'a') seTapa(x, z);
    // un mural puede empezar lejos
    if (HAYD && (t === 'p' || t === 'a')) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (trozo(n, tc(x) + i, tc(z) + j)?.dibujos.size) trozo(n, tc(x) + i, tc(z) + j).sucioD = true;
    if (t === 'p') {
      const c = claveP(x, z, q[4]),
        ca = !!antes && cierraDe(antes),
        cb = !!v && cierraDe(v);
      if (v) {
        N.pared.set(c, v);
        T.paredes.set(c, [x, z, q[4]]);
      } else {
        N.pared.delete(c);
        T?.paredes.delete(c);
      }
      if (ca !== cb) {
        const i = (z - T.cz * TR) * TR + x - T.cx * TR,
          b = q[4] ? 2 : 1;
        T.cierra[i] = cb ? T.cierra[i] | b : T.cierra[i] & ~b;
        tocar(muros, n, [x, z]);
        tocar(muros, n, q[4] ? [x - 1, z] : [x, z - 1]);
      }
      if (antes?.[0] !== v?.[0]) olvidarAfuera(n, x, z, x + 1, z + 1);
    } else if (t === 'a') {
      const viejo = ELEM.get(k);
      if (viejo) {
        for (const c of viejo.tramos) if (N.hueco.get(c)?.o === viejo) N.hueco.delete(c);
        T.aberturas.delete(viejo);
        PUERTAS.delete(viejo);
        ELEM.delete(k);
      }
      const def = v && ABERTURAS.get(v[0]);
      if (def) {
        const o = { k, v, def, n, x, z, d: q[4], abre: viejo ? viejo.abre : 0, tramos: [] };
        for (let i = 0; i < def.ancho; i++) {
          const c = q[4] ? claveP(x, z + i, 1) : claveP(x + i, z, 0);
          o.tramos.push(c);
          N.hueco.set(c, { o, i });
        }
        T.aberturas.add(o);
        if (def.hojas.length) PUERTAS.add(o);
        ELEM.set(k, o);
      }
      T.sucioH = true;
      luzDeCelda(n, x, z);
      luzDeCelda(n, q[4] ? x - 1 : x, q[4] ? z : z - 1);
      const r = lugarDe(k, v || antes);
      olvidarAfuera(n, ...r);
    } else if (t === 's') {
      if (v) N.suelo.set(claveC(x, z), v);
      else N.suelo.delete(claveC(x, z));
      tocar(celdas, n, [x, z]);
      if (!n) fijarLlana(claveC(x, z), x, z);
      // cambiar solo en qué se apoya también se ve
      marcar(n, x, z, x + 1, z + 1);
    } else if (t === 'u') {
      // un tubo: hueco en todos los pisos que atraviesa
      const c = claveC(x, z),
        viejo = ELEM.get(k);
      const cada = (e, pone) => {
        for (let m = n; m <= e.v[0]; m++) {
          const A = NIV[m],
            S = trozoEn(m, x, z, true);
          if (pone) A.tubo.set(c, e), S.tubos.add(c);
          else A.tubo.delete(c), S.tubos.delete(c);
          tocar(celdas, m, [x, z]);
          marcar(m, x - 1, z - 1, x + 2, z + 2);
        }
      };
      if (viejo) ELEM.delete(k), cada(viejo, false);
      if (v) {
        const e = { k, v, n, x, z };
        ELEM.set(k, e);
        cada(e, true);
      }
    } else if (t === 'q' && n < 0) {
      const c = claveC(x, z);
      if (v) N.pozo.set(c, v), T.pozos.set(c, [x, z, v]);
      else N.pozo.delete(c), T?.pozos.delete(c);
      tocar(celdas, n, [x, z]);
      marcar(n, x - 1, z - 1, x + 2, z + 2);
    } else if (t === 'q') {
      const c = claveC(x, z);
      if (v) {
        N.pil.set(c, v);
        T.piletas.set(c, [x, z, v]);
      } else {
        N.pil.delete(c);
        T?.piletas.delete(c);
      }
      suelosV++;
      tocar(celdas, 0, [x, z]);
      fijarLlana(c, x, z);
      marcar(0, x - 1, z - 1, x + 2, z + 2);
    } else if (t === 'j') {
      const viejo = ELEM.get(k),
        c = claveP(x, z, q[4]),
        b = tc(x) + '|' + tc(z);
      if (viejo) {
        N.baja.delete(c);
        T.bajadas.delete(viejo);
        BAJ_C.get(b)?.delete(viejo);
        ELEM.delete(k);
        HAYB--;
      }
      if (v) {
        const e = { k, v, n, x, z, d: q[4], m: null, mv: -1 };
        N.baja.set(c, e);
        T.bajadas.add(e);
        (BAJ_C.get(b) || BAJ_C.set(b, new Set()).get(b)).add(e);
        ELEM.set(k, e);
        HAYB++;
      }
    } else if (t === 'h') {
      if (v) N.cielo.set(claveC(x, z), v);
      else N.cielo.delete(claveC(x, z));
    } else if (t === 'e') {
      const viejo = ELEM.get(k),
        A = NIV[n + 1];
      const cada = (e, f) => {
        for (const c of celdasDe(e)) {
          f(claveC(...c));
          tocar(celdas, n, c);
          tocar(celdas, n + 1, c);
          luzDeCelda(n, ...c);
          luzDeCelda(n + 1, ...c);
          trozoEn(n + 1, ...c, true);
        }
        marcar(n + 1, ...lugarDe(k, e.v));
      };
      if (viejo) {
        T.escaleras.delete(viejo);
        ELEM.delete(k);
        cada(viejo, c => {
          if (N.escC.get(c) === viejo) N.escC.delete(c);
          if (A.agujero.get(c) === viejo) A.agujero.delete(c);
        });
      }
      if (v) {
        const e = { k, v, x, z, n };
        T.escaleras.add(e);
        ELEM.set(k, e);
        cada(e, c => {
          N.escC.set(c, e);
          A.agujero.set(c, e);
        });
      }
    } else if (t === 't') {
      const viejo = ELEM.get(k),
        poner_ = (w, f) => {
          for (let cx = tc(w.x0 - 1); cx <= tc(w.x1 + 1); cx++) for (let cz = tc(w.z0 - 1); cz <= tc(w.z1 + 1); cz++) f(cx + '|' + cz);
        };
      if (viejo) {
        T.techos.delete(viejo);
        ELEM.delete(k);
        poner_(viejo, c => TECHOS_C.get(c)?.delete(viejo));
      }
      if (v) {
        const w = { k, v, x0: x, z0: z, x1: q[4], z1: q[5], n, def: TECHOS.get(v[0]) || TECHOS.get('aguas2') };
        w.forma = formaTecho(w);
        T.techos.add(w);
        ELEM.set(k, w);
        poner_(w, c => (TECHOS_C.get(c) || TECHOS_C.set(c, new Set()).get(c)).add(w));
      }
      // la losa de los cuartos que tapa aparece o se va, y lo que cuelga sube o baja
      if (n >= 0) for (let X = x; X < q[4]; X++) for (let Z = z; Z < q[5]; Z++) tocar(celdas, n + 1, [X, Z]);
      for (const m of mueblesEn(n, x, z, q[4], q[5])) if (m.def?.en === 't') cuelgan.add(m);
    }
  }
  for (const [n, M] of muros) recalcularCuartos(n, [...M.values()], (n, c) => tocar(celdas, n, c), luces);
  for (const [n, M] of celdas) for (const [c, [x, z]] of M) fijarPiso(n, c, x, z);
  for (const m of cuelgan) {
    const y = colgarDe(m);
    if (MUE.get(m.k) !== m || Math.abs(y - m.y) < 0.001) continue;
    m.y = y;
    tocarMueble(m, luces);
  }
  for (const h of luces) apagarCuarto(h);
  for (const l of VIEJAS) if (SUELTAS.get(l.k) === l) avisarSuelta(l);
  VIEJAS.clear();
}
const seTapa = (x, z) => {
  if (SUELTAS.size) for (const l of SUEL.get(tc(x) + '|' + tc(z)) || []) VIEJAS.add(l);
};
// a una celda le cambió algo: qué se pisa ahí. Todo cuarto cerrado tiene su losa arriba, y bajo tierra lo cavado tiene piso de tierra
function fijarPiso(n, c, x, z) {
  const N = NIV[n],
    puesto = N.suelo.get(c);
  let q = null;
  const e = N.tubo.get(c);
  if (N.agujero.has(c) || N.pil.has(c) || N.pozo.has(c) || (e && n > e.n)) q = null;
  else if (puesto) q = { f: puesto[0], c: puesto[1], solo: false };
  // abajo de un techo inclinado no hace falta: el cuarto llega hasta él
  else if (n > 0 && NIV[n - 1].cuarto.has(c)) q = aguasEn(n - 1, x, z) ? null : LOSA_SOLA;
  // en el agua no sale nada solo: si le falta el piso o el techo, el cuarto se inunda
  else if (n < 0 && enMar(n, x, z)) q = null;
  else if (n < 0 && (N.cuarto.has(c) || N.escC.has(c))) q = TIERRA_SOLA;
  const antes = N.piso.get(c);
  if (antes === q || (!antes && !q)) {
    // bajo tierra un hueco también cambia lo que está cavado
    if (n <= 0) marcar(n, x, z, x + 1, z + 1);
    if (n < 0 && MAR) (secosV = null), fijarLlana(c, x, z);
    return;
  }
  const T = trozoEn(n, x, z, true);
  if (q) {
    N.piso.set(c, q);
    T.pisos.set(c, [x, z]);
    if (n > MINN) trozoEn(n - 1, x, z, n > 0);
  } else {
    N.piso.delete(c);
    T.pisos.delete(c);
  }
  marcar(n, x, z, x + 1, z + 1);
  seTapa(x, z);
  suelosV++;
  if (n <= 0 && MAR) (secosV = null), fijarLlana(c, x, z);
}
const LOSA_SOLA = { f: 'membrana', c: null, solo: true },
  TIERRA_SOLA = { f: 'tierra', c: null, solo: true };

// ---------- cuartos: qué celdas quedan encerradas por paredes ----------
// Se mira solo desde las paredes que cambiaron: se llena como con agua desde cada lado, y si no se derrama es un cuarto
let numCuarto = 0;
const CUARTO_MAX = 12000;
function recalcularCuartos(n, desde, tocarCelda, luces) {
  const N = NIV[n],
    viejos = new Set(),
    afuera = new Map(); // trozo -> celdas que ya se sabe que dan afuera
  for (const [x, z] of desde) {
    const h = habitacion(n, x, z);
    if (h) viejos.add(h);
  }
  const revisar = new Set();
  for (const h of viejos) {
    const q = CUARTOS.get(h);
    avisarVecinos(q, luces);
    if (q.daba) salidaDe(q);
    for (const [x, z] of q.celdas) {
      N.cuarto.delete(claveC(x, z));
      tocarCelda(n, [x, z]);
      tocarCelda(n + 1, [x, z]);
      trozoEn(n, x, z).cuartos--;
    }
    for (const T of q.trozos) revisar.add(T);
    CUARTOS.delete(h);
    luces.delete(h);
    olvidarAfuera(n, ...q.caja);
  }
  const marca = (M, cx, cz) => {
    const k = cx * 65536 + cz;
    return M.get(k) || M.set(k, new Uint8Array(TR * TR)).get(k);
  };
  for (const [x0, z0] of desde) {
    if (N.cuarto.has(claveC(x0, z0))) continue;
    const visto = new Map(),
      lista = [x0, z0];
    let derrama = false,
      // el trozo donde se está, para no buscarlo en cada paso
      ucx = 1e9,
      ucz = 1e9,
      uT = null,
      uV = null,
      uA = null;
    const ir = (cx, cz) => {
      if (cx === ucx && cz === ucz) return;
      ucx = cx;
      ucz = cz;
      uT = trozo(n, cx, cz) || null;
      uV = marca(visto, cx, cz);
      uA = marca(afuera, cx, cz);
    };
    const cierra = (x, z, b) => {
      const cx = x >> 4,
        cz = z >> 4;
      ir(cx, cz);
      return !!uT && (uT.cierra[(z & 15) * TR + (x & 15)] & b) !== 0;
    };
    const entrar = (x, z) => {
      ir(x >> 4, z >> 4);
      const i = (z & 15) * TR + (x & 15);
      if (uA[i]) derrama = true;
      if (uV[i]) return;
      uV[i] = 1;
      lista.push(x, z);
    };
    ir(x0 >> 4, z0 >> 4);
    {
      const i = (z0 & 15) * TR + (x0 & 15);
      if (uA[i]) continue;
      uV[i] = 1;
    }
    for (let i = 0; i < lista.length && !derrama; i += 2) {
      const x = lista[i],
        z = lista[i + 1];
      if (!cierra(x + 1, z, 2)) entrar(x + 1, z);
      if (!cierra(x, z, 2)) entrar(x - 1, z);
      if (!cierra(x, z + 1, 1)) entrar(x, z + 1);
      if (!cierra(x, z, 1)) entrar(x, z - 1);
      if (lista.length > CUARTO_MAX * 2) derrama = true;
    }
    if (derrama) {
      for (let i = 0; i < lista.length; i += 2) marca(afuera, lista[i] >> 4, lista[i + 1] >> 4)[(lista[i + 1] & 15) * TR + (lista[i] & 15)] = 1;
      continue;
    }
    const q = { id: ++numCuarto, n, celdas: [], trozos: new Set(), caja: [1e9, 1e9, -1e9, -1e9], propias: null, luces: null, bordes: null };
    CUARTOS.set(q.id, q);
    if (n < 0) secosV = null;
    for (let i = 0; i < lista.length; i += 2) {
      const x = lista[i],
        z = lista[i + 1],
        T = trozoEn(n, x, z, true);
      q.celdas.push([x, z]);
      N.cuarto.set(claveC(x, z), q.id);
      T.cuartos++;
      q.trozos.add(T);
      revisar.add(T);
      q.caja = [Math.min(q.caja[0], x), Math.min(q.caja[1], z), Math.max(q.caja[2], x + 1), Math.max(q.caja[3], z + 1)];
      tocarCelda(n, [x, z]);
      tocarCelda(n + 1, [x, z]);
    }
    for (const T of q.trozos) ensuciar(T);
    luces.add(q.id);
    olvidarAfuera(n, ...q.caja);
    ventanaVieja(...q.caja, true, false);
  }
  // una lámpara que quedó adentro, o afuera
  for (const T of revisar) {
    ensuciar(T);
    T.sucioM = T.sucioH = true;
    for (const m of T.muebles) if (esLampara(m)) ponerSuelta(m);
  }
}

// ---------- lámparas: iluminan solo su cuarto, sin pasar las paredes. Se calcula cuando algo cambia, no en cada cuadro ----------
const COLOR_LUZ = { fuego: [1, 0.5, 0.18], tele: [0.45, 0.62, 1], agua: [0.3, 0.75, 0.9] },
  TIBIA = [1, 0.74, 0.44];
let deNoche = false;
const esLampara = m => !!m.def && (m.def.luz !== undefined || !!m.def.prende);
// prendido: 0 solo (de noche, o en un sótano), 1 sí, 2 no
const prendidoDe = m => (m.def?.luz === undefined ? m.v[7] === 1 : m.v[7] === 1 || (m.v[7] === 0 && (deNoche || m.n < 0)));
function lamparaDe(m) {
  const d = m.def;
  if (!esLampara(m) || !prendidoDe(m)) return null;
  // las del techo se miden desde el cielorraso
  const alto = d.luz === undefined ? (d.prende === 'fuego' ? 0.5 : 0.7) : d.luz < 0 ? H - LOSA + d.luz : d.luz + (d.en === 'w' ? d.alto || 0 : 0),
    propia = parteDe(m.v[6], 'luz')[0] || d.colorLuz;
  const fuego = d.prende ? d.caja[5] * 0.6 : d.en === 'w' ? 0.18 : 0; // el fuego y lo colgado alumbran desde adelante
  return {
    k: m.k,
    n: m.n,
    x: m.x + Math.sin(m.a) * fuego,
    z: m.z + Math.cos(m.a) * fuego,
    y: m.y + alto,
    col: propia ? rgb(propia).map(q => q / 255) : COLOR_LUZ[d.prende] || TIBIA,
    f: d.fuerza || (d.id === 'farol' ? 1.35 : 0) || (d.prende === 'tele' ? 0.6 : d.prende === 'agua' ? 0.5 : d.id === 'velas' ? 0.5 : d.en === 't' || d.cielo ? 1.15 : 0.95),
    r: Math.min(TR, d.alcance || (d.id === 'farol' ? 13 : 0) || (d.id === 'velas' ? 4 : 8)),
  };
}
const firmaLuz = l => (l ? [l.x, l.y, l.z, l.r, l.f, ...l.col].join() : '');
// apareció, se fue o cambió un mueble
function tocarMueble(m, luces) {
  const T = trozoEn(m.n, m.x, m.z, true);
  T.sucioM = true;
  if (m.def && !m.n && m.y < 0.2) ventanaVieja(m.x - 5, m.z - 5, m.x + 5, m.z + 5, true, false);
  if (esLampara(m)) {
    if (m.hab) luces.add(m.hab);
    ponerSuelta(m);
  }
}
// las que están al aire libre alumbran lo que tienen enfrente, en cualquier nivel. Al piso llegan por el mapa de afuera
function ponerSuelta(m) {
  const viejo = SUELTAS.get(m.k),
    l = MUE.get(m.k) === m && !m.hab ? lamparaDe(m) : null;
  if (firmaLuz(viejo) === firmaLuz(l)) return;
  for (const [q, pone] of [
    [viejo, false],
    [l, true],
  ]) {
    if (!q) continue;
    for (let cx = tc(q.x - q.r); cx <= tc(q.x + q.r); cx++)
      for (let cz = tc(q.z - q.r); cz <= tc(q.z + q.r); cz++) {
        const c = cx + '|' + cz;
        if (pone) (SUEL.get(c) || SUEL.set(c, new Set()).get(c)).add(q);
        else if (SUEL.has(c)) {
          SUEL.get(c).delete(q);
          if (!SUEL.get(c).size) SUEL.delete(c);
        }
      }
    avisarSuelta(q);
  }
  if (l) SUELTAS.set(m.k, l);
  else SUELTAS.delete(m.k);
}
// hay que volver a iluminar todo lo que está a menos de r metros
function alrededor(x, z, r) {
  for (let cx = tc(x - r); cx <= tc(x + r); cx++)
    for (let cz = tc(z - r); cz <= tc(z + r); cz++) {
      AIRE.delete(cx + '|' + cz);
      if (COLUMNAS.has(cx + '|' + cz))
        for (let n = MINN; n <= TOPN; n++) {
          const T = trozo(n, cx, cz);
          if (T) {
            ensuciar(T);
            T.sucioM = T.sucioH = true;
          }
        }
    }
}
function avisarSuelta(l) {
  l.rej = l.fu = null;
  alrededor(l.x, l.z, l.r);
  // también entra por las ventanas
  for (const q of CUARTOS.values())
    if (q.n >= 0 && q.luces && q.caja[0] < l.x + l.r && q.caja[2] > l.x - l.r && q.caja[1] < l.z + l.r && q.caja[3] > l.z - l.r) {
      q.luces = null;
      for (const T of q.trozos) ensuciar(T), (T.sucioM = T.sucioH = true);
    }
  ventanaVieja(l.x - l.r, l.z - l.r, l.x + l.r, l.z + l.r, false, true);
}
// lo que un cuarto alumbra para afuera por sus aberturas
function salidaDe(q) {
  for (const o of bordesDe(q)) if (o.def && ladosDe(o).includes(0)) alrededor(o.x, o.z, 7);
}
// ---------- qué tapa la luz: de una lámpara a un punto, sin paredes ni pisos en el medio ----------
// Cada lámpara se guarda un planito de lo que tiene alrededor: 1 y 2 hay pared, 4 y 8 es una con hueco o baja, 16 hay piso, 32 tierra sin cavar
function rejillaDe(l) {
  const R = Math.ceil(l.r) + 1,
    x0 = Math.floor(l.x) - R,
    z0 = Math.floor(l.z) - R,
    w = 2 * R + 1,
    P = new Map();
  for (let n = Math.max(MINN, Math.floor((l.y - l.r) / H)); n <= Math.min(NIVELES, Math.floor((l.y + l.r) / H)); n++) {
    const A = new Uint8Array(w * w),
      N = NIV[n];
    let algo = n < 0;
    for (let cx = tc(x0); cx <= tc(x0 + w - 1); cx++)
      for (let cz = tc(z0); cz <= tc(z0 + w - 1); cz++) {
        const T = trozo(n, cx, cz);
        if (!T) continue;
        for (const [c, [x, z, d]] of T.paredes) {
          const i = x - x0,
            j = z - z0,
            def = PAREDES.get(N.pared.get(c)?.[0]);
          if (i < 0 || j < 0 || i >= w || j >= w || !def || def.dibujar) continue;
          A[j * w + i] |= (d ? 2 : 1) | (N.hueco.has(c) || def.alto < H ? (d ? 8 : 4) : 0);
          algo = true;
        }
        for (const [x, z] of T.pisos.values()) {
          const i = x - x0,
            j = z - z0;
          if (i < 0 || j < 0 || i >= w || j >= w) continue;
          A[j * w + i] |= 16;
          algo = true;
        }
      }
    if (n < 0) for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) if (maciza(n, x0 + i, z0 + j) && !(n === -1 && NIV[0].pil.has(claveC(x0 + i, z0 + j)))) A[j * w + i] |= 32;
    if (algo) P.set(n, A);
  }
  return (l.rej = { x0, z0, w, P });
}
// ¿la pared del borde (x, z, d) corta un rayo que la cruza a esa altura? s: a lo largo del borde, de 0 a 1
function cortaRayo(g, x, z, d, s, y) {
  const n = Math.floor(y / H),
    A = g.P.get(n);
  if (!A) return false;
  const i = x - g.x0,
    j = z - g.z0;
  if (i < 1 || j < 1 || i >= g.w || j >= g.w) return false;
  const q = j * g.w + i,
    b = A[q];
  if (!(b & (d ? 2 : 1))) return n < 0 && !!((A[q] | A[d ? q - 1 : q - g.w]) & 32);
  if (!(b & (d ? 8 : 4))) return true;
  const N = NIV[n],
    c = claveP(x, z, d),
    v = N.pared.get(c),
    h = N.hueco.get(c),
    yy = y - n * H;
  if (!v || (PAREDES.get(v[0])?.alto ?? H) < yy) return false;
  if (!h) return true;
  const [a, e, y0, y1] = huecoDe(h.o),
    u = s + h.i;
  return !(u > a && u < e && yy > y0 && yy < y1 && cuantoPasa(h.o) > 0.5);
}
function libre(l, bx, by, bz) {
  const g = l.rej || rejillaDe(l);
  if (!g.P.size) return true;
  const ax = l.x,
    ay = l.y,
    az = l.z,
    dx = bx - ax,
    dy = by - ay,
    dz = bz - az;
  if (dx)
    for (let k = Math.ceil(Math.min(ax, bx)), f = Math.max(ax, bx); k <= f; k++) {
      if (Math.abs(k - bx) < 0.075) continue;
      const t = (k - ax) / dx,
        z = az + dz * t,
        c = Math.floor(z);
      if (cortaRayo(g, k, c, 1, z - c, ay + dy * t)) return false;
    }
  if (dz)
    for (let k = Math.ceil(Math.min(az, bz)), f = Math.max(az, bz); k <= f; k++) {
      if (Math.abs(k - bz) < 0.075) continue;
      const t = (k - az) / dz,
        x = ax + dx * t,
        c = Math.floor(x);
      if (cortaRayo(g, c, k, 0, x - c, ay + dy * t)) return false;
    }
  if (dy)
    for (let n = Math.ceil(Math.min(ay, by) / H), f = Math.max(ay, by) / H; n <= f; n++) {
      const A = g.P.get(n),
        t = (n * H - ay) / dy;
      if (!A || Math.abs(n * H - by) < 0.02) continue;
      const i = Math.floor(ax + dx * t) - g.x0,
        j = Math.floor(az + dz * t) - g.z0;
      if (i >= 0 && j >= 0 && i < g.w && j < g.w && A[j * g.w + i] & 16) return false;
    }
  return true;
}
// lo que deja pasar una abertura: las puertas macizas, según estén abiertas o no
const cuantoPasa = o => (o.abre > 0.5 ? 1 : deja(o.def));
// lo que alumbra un pedazo del aire libre
function aireDe(cx, cz) {
  const k = cx + '|' + cz;
  let L = AIRE.get(k);
  if (L) return L;
  L = [...(SUEL.get(k) || [])];
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      if (!COLUMNAS.has(cx + i + '|' + (cz + j))) continue;
      for (let n = 0; n <= TOPN; n++) {
        const T = trozo(n, cx + i, cz + j);
        if (T) for (const o of T.aberturas) {
          const l = resplandorDe(o);
          if (!l) continue;
          // el resplandor de la abertura, y las lámparas del cuarto en lo que se ve a través de ella
          const q = CUARTOS.get(ladosDe(o).find(Boolean));
          for (const w of [l, ...propiasDe(q)])
            if (w.x > cx * TR - w.r && w.x < (cx + 1) * TR + w.r && w.z > cz * TR - w.r && w.z < (cz + 1) * TR + w.r && !L.some(e => e === w || e.de === w)) L.push(w === l ? l : { ...w, de: w });
        }
      }
    }
  AIRE.set(k, L);
  return L;
}
// una abertura que da de un cuarto con luz para afuera
function resplandorDe(o) {
  if (o.sale !== undefined) return o.sale;
  const lados = ladosDe(o),
    s = lados[0] ? 0 : 1;
  return (o.sale = lados[0] && lados[1] ? null : entraPor(o, 1 - s, CUARTOS.get(lados[s])));
}
// la luz que pasa por una abertura hacia su cara s (0 es la de + x o + z), viniendo del cuarto B, o de afuera si no hay
function entraPor(o, s, B) {
  const t = cuantoPasa(o),
    L = B ? propiasDe(B) : null;
  if (!t || (B && !L.length)) return null;
  const [a, b, y0, y1] = huecoDe(o),
    u = (a + b) / 2,
    y = o.n * H + (y0 + y1) / 2,
    x = o.d ? o.x : o.x + u,
    z = o.d ? o.z + u : o.z,
    v = s ? -1 : 1,
    dir = o.d ? [v, 0, 0] : [0, 0, v],
    p = [x - dir[0] * 0.1, y, z - dir[2] * 0.1, -dir[0], 0, -dir[2]],
    c = B ? luzEn(o.n, B.id, ...p, [0, 0, 0], L) : luzSuelta(...p, [0, 0, 0], [...(SUEL.get(tc(p[0]) + '|' + tc(p[2])) || [])]),
    m = Math.max(...c);
  return m > 0.02 ? { x: x + dir[0] * 0.1, y, z: z + dir[2] * 0.1, col: c.map(q => q / m), f: m * t * Math.min(1.1, (b - a) * (y1 - y0) * 0.32), r: 6, dir } : null;
}
// una puerta maciza que se abrió o se cerró
function cambioPuerta(o) {
  const si = o.abre > 0.5;
  if (si === !!o.paso) return;
  o.paso = si;
  if (deja(o.def) > 0.5) return;
  seTapa(o.x, o.z);
  for (const l of VIEJAS) if (SUELTAS.get(l.k) === l) avisarSuelta(l);
  VIEJAS.clear();
  const lados = ladosDe(o),
    qs = lados.map(h => CUARTOS.get(h)).filter(Boolean);
  if (!qs.some(q => propiasDe(q).length)) return;
  o.sale = undefined;
  if (lados.includes(0)) alrededor(o.x, o.z, 7);
  for (const q of qs) {
    q.luces = null;
    for (const T of q.trozos) ensuciar(T), (T.sucioM = T.sucioH = true);
  }
}
// lo que comunica un cuarto con otros: sus aberturas y las escaleras que suben o llegan
function bordesDe(q) {
  if (q.bordes) return q.bordes;
  const N = NIV[q.n],
    v = new Set();
  for (const [x, z] of q.celdas) {
    if (N.hueco.size)
      for (const c of [claveP(x, z, 0), claveP(x, z, 1), claveP(x, z + 1, 0), claveP(x + 1, z, 1)]) {
        const h = N.hueco.get(c);
        if (h) v.add(h.o);
      }
    const c = claveC(x, z);
    if (N.escC.has(c)) v.add(N.escC.get(c));
    if (N.agujero.has(c)) v.add(N.agujero.get(c));
  }
  return (q.bordes = [...v]);
}
// ¿tiene paredes sueltas adentro, que no llegan a cerrar? Entonces hacen sombra
function tabiquesDe(q) {
  if (q.tab !== undefined) return q.tab;
  q.tab = false;
  const N = NIV[q.n];
  for (const [x, z] of q.celdas)
    for (const d of [0, 1]) {
      const v = N.pared.get(claveP(x, z, d));
      if (v && !PAREDES.get(v[0])?.dibujar && habitacion(q.n, d ? x - 1 : x, d ? z : z - 1) === q.id) return (q.tab = true);
    }
  return false;
}
// los cuartos de cada lado de una abertura (la cara de + x o + z primero), o de abajo y de arriba de una escalera
const ladosDe = o => [habitacion(o.n, o.x, o.z), o.d ? habitacion(o.n, o.x - 1, o.z) : habitacion(o.n, o.x, o.z - 1)];
const medioEsc = e => {
  const [dx, dz] = RUMBO[e.v[0] & 3];
  return [e.x + 0.5 + dx * 1.5, e.z + 0.5 + dz * 1.5];
};
const ladosEsc = e => {
  const [x, z] = medioEsc(e).map(Math.floor);
  return [habitacion(e.n, x, z), habitacion(e.n + 1, x, z)];
};
function propiasDe(q) {
  if (q.propias) return q.propias;
  q.propias = [];
  for (const T of q.trozos)
    for (const m of T.muebles)
      if (esLampara(m) && m.hab === q.id) {
        const l = lamparaDe(m);
        if (l) q.propias.push(l);
      }
  return q.propias;
}
// todas las luces que se ven en un cuarto: las suyas, y lo que entra por sus aberturas y por el hueco de las escaleras
function lucesDe(h) {
  const q = CUARTOS.get(h);
  if (!q) return [];
  if (q.luces) return q.luces;
  const L = propiasDe(q).slice();
  let afuera = false;
  for (const o of bordesDe(q)) {
    if (o.def) {
      const lados = ladosDe(o),
        s = lados[0] === h ? 1 : 0, // de qué cara viene la luz
        B = CUARTOS.get(lados[s]);
      if (B === q || (!B && !SUELTAS.size)) continue;
      const l = entraPor(o, s ? 0 : 1, B);
      if (l) L.push(l);
      if (l && !B) afuera = true;
    } else {
      const lados = ladosEsc(o),
        s = lados[1] === h ? 1 : -1, // 1: sube, desde el cuarto de abajo
        B = CUARTOS.get(lados[s > 0 ? 0 : 1]);
      if (!B || B === q || !propiasDe(B).length) continue;
      const [x, z] = medioEsc(o),
        y = (o.n + 1) * H - LOSA / 2,
        c = luzEn(B.n, B.id, x, y - s * 0.3, z, 0, -s, 0, [0, 0, 0], propiasDe(B)),
        m = Math.max(...c);
      if (m > 0.02) L.push({ x, y, z, col: c.map(v => v / m), f: m, r: 6, dir: [0, s, 0] });
    }
  }
  // un farol de la calle también entra derecho por la ventana
  if (afuera) for (const l of SUELTAS.values()) if (l.x + l.r > q.caja[0] && l.x - l.r < q.caja[2] && l.z + l.r > q.caja[1] && l.z - l.r < q.caja[3]) L.push({ ...l, rayo: true });
  return (q.luces = L);
}
function avisarVecinos(q, luces) {
  for (const o of bordesDe(q)) for (const h of o.def ? ladosDe(o) : ladosEsc(o)) if (h && h !== q.id) luces.add(h);
}
// a un cuarto le cambió la luz, o por dónde se comunica
function apagarCuarto(h) {
  const q = CUARTOS.get(h);
  if (!q) return;
  // el agua de la pileta que haya en ese cuarto también cambia de luz
  if (!q.n && NIV[0].pil.size) ventanaVieja(...q.caja, false, true);
  q.bordes = q.propias = null;
  q.tab = undefined;
  const van = [q];
  for (const o of bordesDe(q)) {
    for (const g of o.def ? ladosDe(o) : ladosEsc(o)) if (g && g !== h && CUARTOS.has(g)) van.push(CUARTOS.get(g));
    // la escalera se ilumina con las lámparas de los dos pisos
    if (!o.def) {
      const T = trozoEn(o.n, o.x, o.z);
      if (T) ensuciar(T);
    }
  }
  for (const v of van) {
    v.luces = null;
    for (const T of v.trozos) {
      ensuciar(T);
      T.sucioM = T.sucioH = true;
    }
  }
  if (q.n < 0) return;
  olvidarAfuera(q.n, ...q.caja);
  const da = propiasDe(q).length > 0;
  if (da || q.daba) salidaDe(q);
  q.daba = da;
}
// se hizo de noche o de día: solo importa donde hay lámparas que se prenden solas
function cambioNoche() {
  const luces = new Set();
  for (const m of MUE.values()) if (m.def?.luz !== undefined && !m.v[7] && m.n >= 0) tocarMueble(m, luces);
  for (const h of luces) apagarCuarto(h);
}
// desde dónde se mira si algo tapa: apenas corrido hacia el medio de la cara, así una esquina no ve del otro lado de la pared
let visto = null;
const seVeDesde = (l, x, y, z) => (visto ? libre(l, visto[0], visto[1], visto[2]) : libre(l, x, y, z));
function luzSuelta(x, y, z, nx, ny, nz, s, lista) {
  const L = lista || (y > -0.3 || (NIV[0].pil.size && y > -4 && NIV[0].pil.has(claveC(Math.floor(x), Math.floor(z)))) ? aireDe(tc(x), tc(z)) : []);
  for (const l of L) {
    const dx = l.x - x,
      dy = l.y - y,
      dz = l.z - z,
      d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > l.r) continue;
    const a = 1 - d / l.r,
      c = (dx * nx + dy * ny + dz * nz) / (d + 0.05),
      hacia = l.dir ? -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / (d + 0.05) : 1;
    if (c <= 0 || hacia <= 0) continue;
    // la de adentro, vista por la ventana: de cerca igual que adentro, y de lejos llega como en el pasto
    const k = l.de ? l.f * Math.max(a * a * (0.42 + 0.58 * c) * Math.min(1, c * 5), (clamp((d - 2.5) / 2, 0, 1) * 2.6 * Math.sqrt(c) * Math.min(1, a * 4)) / (1 + d * d * 0.2)) : hacia * l.f * a * a * (0.42 + 0.58 * c) * Math.min(1, c * 5);
    if (k < 0.004 || !seVeDesde(l, x, y, z)) continue;
    s[0] += l.col[0] * k;
    s[1] += l.col[1] * k;
    s[2] += l.col[2] * k;
  }
  return s;
}
// la luz de las lámparas en un punto que mira para (nx, ny, nz)
function luzEn(n, hab, x, y, z, nx, ny, nz, s, lista) {
  s[0] = s[1] = s[2] = 0;
  if (!hab) return luzSuelta(x, y, z, nx, ny, nz, s);
  const L = lista || lucesDe(hab);
  if (!L.length) return s;
  const q = CUARTOS.get(hab),
    tab = q && tabiquesDe(q);
  for (let i = 0; i < L.length; i++) {
    const l = L[i],
      dx = l.x - x,
      dy = l.y - y,
      dz = l.z - z,
      d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > l.r) continue;
    const a = 1 - d / l.r,
      // la que entra por una abertura alumbra para adelante
      hacia = l.dir ? Math.max(0, -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / (d + 0.05)) : 1;
    const c = (dx * nx + dy * ny + dz * nz) / (d + 0.05);
    if (l.rayo && (c <= 0 || !seVeDesde(l, x, y, z))) continue;
    let k = hacia * l.f * a * a * (0.42 + 0.58 * Math.max(0, c));
    // atrás de una pared que no cierra llega solo lo que rebota
    if (tab && !l.rayo && k > 0.004 && !seVeDesde(l, x, y, z)) k *= 0.3;
    s[0] += l.col[0] * k;
    s[1] += l.col[1] * k;
    s[2] += l.col[2] * k;
  }
  return s;
}
// ¿le llega alguna lámpara a esto? Si no, ni hace falta partir las paredes en franjas
const hayLuz = (h, x, z) => (h ? lucesDe(h).length > 0 : aireDe(tc(x), tc(z)).length > 0);
