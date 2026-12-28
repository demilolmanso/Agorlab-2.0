// ==================== 6b. muelles, piletas, bajadas, y borrar o mover de a mucho ====================
Object.assign(SEL, {
  apoyo: 1, // cómo se apoya un piso nuevo en la arena o el agua: 0 nada, 1 pilotes, 2 columnas, 3 a ras
  columnas: 0, // y uno de arriba
  muelle: { ancho: 3, baranda: 0, tex: ['deck', 0] },
  pileta: { hondo: 180, agua: 1, tex: ['venecita', 0] },
  bajada: 0, // color
  borra: 'cosa', // 'cosa', 'cuarto', 'casa' o 'zona'
  lleva: 'mueble', // 'mueble', 'casa' o 'zona'
  copia: false,
  vidrioP: true, // abajo del mar, las paredes de vidrio
  vidrioT: true, // y el techo
  que_: null, // qué clases de cosas agarra: null es todo
  esteNivel: false,
});
const kQ = (x, z) => `q|0|${x}|${z}`,
  kJ = (x, z, d, n = ED.nivel) => `j|${n}|${x}|${z}|${d}`;
// el valor de una baldosa nueva, con lo que la sostiene
function conApoyo(v, x, z, n = ED.nivel) {
  if (n < 0) return enMar(n, x, z) && SEL.apoyo && n * H - naturalCelda(x, z) > 0.35 ? [v[0], v[1], SEL.apoyo] : [v[0], v[1]];
  const a = n > 0 ? (SEL.columnas === 3 ? 0 : SEL.columnas) : !n && enPlaya(x + 0.5, z + 0.5) && (naturalCelda(x, z) < -0.1 || SEL.apoyo === 3) ? SEL.apoyo : 0;
  return a ? [v[0], v[1], a] : [v[0], v[1]];
}
// lo que impide poner un piso ahí
function malPiso(x, z, n = ED.nivel) {
  if (n === -1 && NIV[0].pil.has(claveC(x, z))) return 'Arriba hay una pileta';
  if (n < 0 && enPlaya(x + 0.5, z + 0.5) && naturalCelda(x, z) < -0.3 && !enMar(n, x, z)) {
    if (naturalCelda(x, z) < -1.5) return 'El fondo del mar está más arriba que esto: subí un piso con la T, o andá más adentro';
    if (bajoCelda(x, z) < -0.3) return 'Acá no hay bastante agua: andá más adentro del mar. Para un sótano, primero poné arriba un piso a ras';
  }
  if (!n && SEL.apoyo === 3 && naturalCelda(x, z) < -HONDO_MAX) return 'Acá es muy hondo para rellenar: usá pilotes';
  return '';
}
const cercaDelMar = () => !!MAR && MAR.costa(ED.fx, ED.fz) > -MAR.ancho - 25;
const filaApoyo = conNada => {
  const n = ED.nivel,
    l = [
      ['Pilotes de madera', 1],
      ['Columnas de cemento', 2],
    ];
  if ((n < 0 && !obraEnMar()) || (!n && !cercaDelMar())) return [];
  if (n <= 0) l.push([n ? 'Apoyada en el fondo' : 'A ras de la arena', 3]);
  if (conNada) l.push(['Sin nada', 0]);
  const c = n > 0 ? 'columnas' : 'apoyo';
  return [chips(n ? 'Abajo' : 'En la arena y el agua', l.map(([t, v]) => [t, SEL[c] === v, () => ((SEL[c] = v), pintarBarra())]))];
};
{
  const antes = OPCIONES_DE('piso');
  OPCIONES.piso = () => [...filaApoyo(true), ...antes()];
  OPCIONES.cuarto = () => {
    const l = filaApoyo(true);
    if (!obraEnMar()) return l;
    const f = chips('Paredes', [
      ['De vidrio', SEL.vidrioP, () => ((SEL.vidrioP = true), pintarBarra())],
      ['Comunes', !SEL.vidrioP, () => ((SEL.vidrioP = false), pintarBarra())],
    ]);
    f.append(
      ...chips('Techo', [
        ['De vidrio', SEL.vidrioT, () => ((SEL.vidrioT = true), pintarBarra())],
        ['Común', !SEL.vidrioT, () => ((SEL.vidrioT = false), pintarBarra())],
      ]).children,
    );
    return [f, ...l];
  };
  // abajo del mar, un cuarto sale cerrado y seco, con el vidrio que se haya elegido
  const C = TOOLS.cuarto,
    mirar0 = C.mirar,
    pista0 = C.pista;
  C.pista = () => (obraEnMar() ? 'Arrastrá en diagonal: sale un cuarto seco, cerrado al agua · para entrar, poné un tubo (en Escalera) o un hueco en el piso (en Pileta)' : pista0);
  C.mirar = (p, a) => {
    const q = mirar0(p, a);
    if (!q?.ops || !obraEnMar() || !a) return q;
    const n = ED.nivel,
      A = NIV[n + 1],
      ops = [];
    for (const [k, v] of q.ops) {
      if (k[0] === 'p' && SEL.vidrioP) ops.push([k, ['cristal', 'liso', 0, 'liso', 0]]);
      else ops.push([k, v]);
    }
    const [x0, z0, x1, z1] = rect(a, q.poste);
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) {
        const c = claveC(x, z);
        if (!A.piso.has(c) && !A.agujero.has(c) && !A.pil.has(c) && !A.tubo.has(c)) ops.push([kS(x, z, n + 1), SEL.vidrioT ? ['cristal', 0] : ['hormigon', 0]]);
      }
    return { ...q, ops };
  };
  const P = TOOLS.pared,
    pared0 = P.mirar;
  const pista1 = P.pista;
  P.pista = () => (obraEnMar() ? 'Arrastrá para levantar una pared · para que adentro no entre el agua tiene que quedar cerrado, con piso y techo · con Mayús, un cuarto entero' : pista1);
  P.mirar = (p, a) => {
    const q = pared0(p, a);
    if (q?.ops && ED.nivel < 0 && !q.mal) q.mal = q.ops.map(([k]) => partir(k)).map(c => malPiso(c[2], c[3])).find(Boolean) || '';
    return q;
  };
}
function OPCIONES_DE(h) {
  return OPCIONES[h];
}

// ---------- muelles ----------
TOOLS.muelle = {
  nombre: 'Muelle',
  pista: () => 'Arrastrá desde la orilla hasta donde quieras que llegue · con Ctrl, sacás lo que marques',
  arrastra: celda,
  mirar: (p, a) => {
    if (!p.t) return null;
    const M = SEL.muelle,
      c = celda(p),
      o = a || c,
      largoX = Math.abs(c[0] - o[0]) >= Math.abs(c[1] - o[1]),
      m = Math.floor((M.ancho - 1) / 2),
      r = largoX ? [Math.min(o[0], c[0]), o[1] - m, Math.max(o[0], c[0]), o[1] - m + M.ancho - 1] : [o[0] - m, Math.min(o[1], c[1]), o[0] - m + M.ancho - 1, Math.max(o[1], c[1])],
      n = ED.nivel,
      N = NIV[n],
      ops = [];
    if (n < 0) return { mal: 'Los muelles van en la planta baja o más arriba' };
    if (Math.max(r[2] - r[0], r[3] - r[1]) > 119) return { mal: 'Hasta 120 metros de una vez' };
    const cel = [];
    for (let x = r[0]; x <= r[2]; x++) for (let z = r[1]; z <= r[3]; z++) cel.push([x, z]);
    if (p.ctrl) return { borra: borrarPisos(cel) };
    const ap = SEL.apoyo === 2 ? 2 : 1;
    for (const [x, z] of cel) {
      if (N.agujero.has(claveC(x, z))) continue;
      const alto = n ? 9 : enPlaya(x + 0.5, z + 0.5) ? -naturalCelda(x, z) : 0;
      ops.push([kS(x, z), alto > 0.1 ? [...M.tex, ap] : M.tex.slice()]);
      if (!n && N.pil.has(claveC(x, z))) ops.push([kQ(x, z), null]);
    }
    if (!n) ops.push(...lucesDePileta(cel, null));
    if (M.baranda) {
      const hay = (x, z) => (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) || N.piso.has(claveC(x, z)),
        pone = (x, z, d, X, Z) => {
          if (!hay(X, Z) && !N.pared.has(claveP(x, z, d)) && !N.baja.has(claveP(x, z, d))) ops.push([kP(x, z, d), ['cerca', 'liso', M.baranda === 2 ? '#f3efe6' : '#9a6a44', 'liso', 0]]);
        };
      // la punta queda libre, para tirarse
      if (largoX) for (let x = r[0]; x <= r[2]; x++) pone(x, r[1], 0, x, r[1] - 1), pone(x, r[3] + 1, 0, x, r[3] + 1);
      else for (let z = r[1]; z <= r[3]; z++) pone(r[0], z, 1, r[0] - 1, z), pone(r[2] + 1, z, 1, r[2] + 1, z);
    }
    return { ops, medida: [r[2] - r[0] + 1, r[3] - r[1] + 1] };
  },
};
OPCIONES.muelle = () => {
  const M = SEL.muelle,
    f = chips(
      'Ancho',
      [2, 3, 4, 6].map(v => [v + ' m', M.ancho === v, () => ((M.ancho = v), pintarBarra())]),
    );
  f.append(
    ...chips('Baranda', [
      ['Sin', !M.baranda, () => ((M.baranda = 0), pintarBarra())],
      ['De madera', M.baranda === 1, () => ((M.baranda = 1), pintarBarra())],
      ['Blanca', M.baranda === 2, () => ((M.baranda = 2), pintarBarra())],
    ]).children,
    ...chips('Abajo', [
      ['Pilotes de madera', SEL.apoyo !== 2, () => ((SEL.apoyo = 1), pintarBarra())],
      ['Columnas de cemento', SEL.apoyo === 2, () => ((SEL.apoyo = 2), pintarBarra())],
    ]).children,
  );
  return [f, ...conAcabado('piso', M.tex)];
};
// sacar pisos se lleva las bajadas que tenían enganchadas
// si una parte de la pileta se va o cambia, lo que tenía puesto se va o se acomoda. hondo: null si se saca
function lucesDePileta(cel, hondo) {
  if (!NIV[0].pil.size) return [];
  const l = [],
    S = new Set(cel.map(q => claveC(...q))),
    de = (x, z) => (S.has(claveC(x, z)) ? hondo : (NIV[0].pil.get(claveC(x, z))?.[0] ?? null)),
    X = cel.map(q => q[0]),
    Z = cel.map(q => q[1]);
  for (const m of mueblesEn(0, Math.min(...X) - 1, Math.min(...Z) - 1, Math.max(...X) + 2, Math.max(...Z) + 2)) {
    const w = m.v[8];
    if (w !== EN_PILETA && w !== EN_FONDO) continue;
    const h = de(Math.floor(m.x), Math.floor(m.z)),
      pone = y => Math.abs(y - m.y) > 0.001 && l.push([m.k, [...m.v.slice(0, 3), +y.toFixed(3), ...m.v.slice(4)]]);
    if (h === null) l.push([m.k, null]);
    else if (w === EN_FONDO) pone(-h / 100);
    else {
      // atrás tiene que seguir habiendo un costado
      const s = de(Math.floor(m.x - Math.sin(m.a) * 0.3), Math.floor(m.z - Math.cos(m.a) * 0.3));
      if (s !== null && -s / 100 < m.y + m.def.caja[3]) l.push([m.k, null]);
      else pone(Math.max(m.y, -h / 100 + 0.04 - m.def.caja[2]));
    }
  }
  return l;
}
function borrarPisos(cel, n = ED.nivel) {
  const l = n ? [] : lucesDePileta(cel.filter(q => !DATOS.has(kS(...q, 0)) && NIV[0].pil.has(claveC(...q))), null);
  for (const [x, z] of cel) {
    if (DATOS.has(kS(x, z, n))) l.push([kS(x, z, n), null]);
    else if (DATOS.has(`q|${n}|${x}|${z}`)) l.push([`q|${n}|${x}|${z}`, null]);
    else continue;
    for (const e of [
      [x, z, 0],
      [x, z, 1],
      [x + 1, z, 1],
      [x, z + 1, 0],
    ])
      if (NIV[n].baja.has(claveP(...e))) l.push([kJ(...e, n), null]);
  }
  return [...new Map(l)];
}

// ---------- piletas ----------
const HONDURAS = [
  ['Para chicos', 50],
  ['Hago pie', 120],
  ['Para nadar', 180],
  ['Para tirarse', 280],
];
function pileEntera(x, z) {
  const N = NIV[0].pil,
    l = [[x, z]],
    v = new Set([claveC(x, z)]);
  for (const [X, Z] of l)
    for (const [i, j] of RUMBO) {
      const c = claveC(X + i, Z + j);
      if (!v.has(c) && N.has(c)) v.add(c), l.push([X + i, Z + j]);
    }
  return l;
}
TOOLS.pileta = {
  nombre: 'Pileta',
  pista: () => (obraEnMar() ? 'Tocá el piso de un cuarto y se abre un hueco para salir nadando al mar. El agua no sube · con Ctrl, lo tapás' : 'Arrastrá para marcar la forma, y sumale partes si querés · tocá una ya hecha para cambiarla como lo elegido · con Ctrl, la tapás'),
  arrastra: celda,
  mirar: (p, a) => {
    if (!p.t) return null;
    if (obraEnMar()) return mirarPozo(p, a);
    if (ED.nivel) return { mal: 'Las piletas van en la planta baja' };
    const c = celda(p),
      N = NIV[0],
      P = SEL.pileta,
      v = [P.hondo, P.tex[0], P.tex[1], P.agua],
      toco = (!a || (a[0] === c[0] && a[1] === c[1])) && N.pil.has(claveC(...c));
    const [x0, z0, x1, z1] = rect(a || c, c);
    if (x1 - x0 > 49 || z1 - z0 > 49) return { mal: 'Hasta 50 metros de lado' };
    const cel = [];
    if (toco && !p.ctrl) cel.push(...pileEntera(...c));
    else for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) cel.push([x, z]);
    if (p.ctrl) return { borra: borrarPisos(cel.filter(q => N.pil.has(claveC(...q)))) };
    let mal = '';
    const ops = [],
      S = new Set(cel.map(q => claveC(...q)));
    for (const [x, z] of cel) {
      const k = claveC(x, z);
      if (N.agujero.has(k) || N.escC.has(k)) mal = 'Ahí hay una escalera';
      else if (cavada(-1, k)) mal = 'Abajo hay un sótano';
      else if (enPlaya(x + 0.5, z + 0.5) && naturalCelda(x, z) < -HONDO_MAX) mal = 'Acá ya hay demasiada agua';
      else if ((S.has(claveC(x - 1, z)) && N.pared.has(claveP(x, z, 1))) || (S.has(claveC(x, z - 1)) && N.pared.has(claveP(x, z, 0)))) mal = 'La cruza una pared';
      ops.push([kQ(x, z), v]);
      if (DATOS.has(kS(x, z))) ops.push([kS(x, z), null]);
    }
    if (!mal && !toco) for (const m of mueblesEn(0, x0, z0, x1 + 1, z1 + 1)) if (m.y < 0.5 && m.def && m.def.en === 'p' && !m.v[8] && S.has(claveC(Math.floor(m.x), Math.floor(m.z)))) mal = 'Ahí hay un mueble';
    ops.push(...lucesDePileta(cel, P.hondo));
    return { ops, mal, medida: [x1 - x0 + 1, z1 - z0 + 1] };
  },
};
// el hueco en el piso de un cuarto que está abajo del mar
function mirarPozo(p, a) {
  const n = ED.nivel,
    N = NIV[n],
    c = celda(p),
    [x0, z0, x1, z1] = rect(a || c, c),
    cel = [];
  if (x1 - x0 > 9 || z1 - z0 > 9) return { mal: 'Hasta 10 metros de lado' };
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) cel.push([x, z]);
  if (p.ctrl) return { borra: cel.filter(q => N.pozo.has(claveC(...q))).map(q => [`q|${n}|${q[0]}|${q[1]}`, null]) };
  let mal = '';
  const ops = [];
  for (const [x, z] of cel) {
    const k = claveC(x, z);
    if (!N.cuarto.has(k)) mal = 'Va en el piso de un cuarto cerrado';
    else if (N.escC.has(k) || N.agujero.has(k) || N.tubo.has(k)) mal = 'Ahí hay una escalera';
    else if (NIV[n - 1]?.cuarto.has(k)) mal = 'Abajo hay otro cuarto';
    else if (N.suelo.get(k)?.[2] === 3 || n * H - altoCelda(x, z) < 1.7) mal = 'Abajo no hay lugar para nadar: la casa tiene que estar más arriba del fondo, sobre pilotes';
    ops.push([`q|${n}|${x}|${z}`, [180, 'venecita', 0, 1]]);
    if (DATOS.has(kS(x, z))) ops.push([kS(x, z), null]);
  }
  if (!mal) for (const m of mueblesEn(n, x0, z0, x1 + 1, z1 + 1)) if (m.def && m.def.en === 'p' && m.x > x0 && m.x < x1 + 1 && m.z > z0 && m.z < z1 + 1) mal = 'Ahí hay un mueble';
  return { ops, mal, medida: [x1 - x0 + 1, z1 - z0 + 1] };
}
// el tubo con escalerita: de un cuarto abajo del mar hasta arriba
function mirarTubo(p) {
  const [x, z] = celda(p),
    c = claveC(x, z),
    puesto = NIV[ED.nivel].tubo.get(c);
  if (p.ctrl) return puesto ? { borra: [[puesto.k, null]] } : null;
  let n = ED.nivel;
  if (n >= 0) {
    n = -1;
    while (n >= MINN && !NIV[n].cuarto.has(c)) n--;
    if (n < MINN) return { mal: 'Abajo tiene que haber un cuarto, en el mar' };
  }
  const ops = [],
    r = (SEL.giro >> 1) & 3,
    arriba = Math.max(0, ED.nivel);
  let mal = '';
  if (!enMar(n, x, z)) mal = 'El tubo es para las casas que están en el agua';
  else if (!NIV[n].cuarto.has(c)) mal = 'Va adentro de un cuarto cerrado';
  else if (NIV[n].pozo.has(c)) mal = 'Ahí está el hueco del piso';
  for (let m = n; m <= arriba && !mal; m++) {
    const N = NIV[m];
    if (N.escC.has(c) || N.agujero.has(c)) mal = 'Ahí hay una escalera';
    else if (N.tubo.has(c)) mal = 'Ahí ya hay un tubo';
    else if (m > n && [...mueblesEn(m, x, z, x + 1, z + 1)].some(q => q.def?.en === 'p' && Math.floor(q.x) === x && Math.floor(q.z) === z)) mal = 'Hay un mueble en el medio';
  }
  ops.push([`u|${n}|${x}|${z}`, [arriba, SEL.bajada, r]]);
  // arriba hace falta dónde pisar: si no hay nada, sale con una plataforma
  const A = NIV[arriba];
  for (let m = n + 1; m <= arriba; m++) if (DATOS.has(kS(x, z, m))) ops.push([kS(x, z, m), null]);
  if (!A.piso.has(claveC(x + RUMBO[r][0], z + RUMBO[r][1])))
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && !A.piso.has(claveC(x + i, z + j)) && !A.agujero.has(claveC(x + i, z + j))) ops.push([kS(x + i, z + j, arriba), ['deck', 0, 1]]);
  return { ops, mal };
}
OPCIONES.pileta = () => {
  if (obraEnMar()) return [];
  const P = SEL.pileta,
    f = chips(
      'Hondo',
      HONDURAS.map(([t, v]) => [`${t}, ${metros(v / 100)}`, P.hondo === v, () => ((P.hondo = v), pintarBarra())]),
    );
  f.append(
    ...chips('', [
      ['Con agua', !!P.agua, () => ((P.agua = 1), pintarBarra())],
      ['Vacía', !P.agua, () => ((P.agua = 0), pintarBarra())],
    ]).children,
  );
  return [f, ...conAcabado('piso', P.tex)];
};

// ---------- bajadas a la arena, al agua o a la pileta ----------
function mirarBorde(p, tipo) {
  const n = ED.nivel,
    N = NIV[n],
    [cx, cz] = celda(p),
    firme = (x, z) => {
      const c = claveC(x, z);
      return N.piso.has(c) || (!n && !N.pil.has(c) && !N.agujero.has(c) && mundoY(x + 0.5, z + 0.5) > -0.1);
    };
  let m = null,
    mejor = 1.3;
  for (let i = -1; i < 3; i++)
    for (let j = -1; j < 3; j++)
      for (const d of [0, 1]) {
        const x = cx + i,
          z = cz + j,
          mas = firme(x, z),
          menos_ = d ? firme(x - 1, z) : firme(x, z - 1),
          puesta = N.baja.get(claveP(x, z, d));
        if (mas === menos_ && !puesta) continue;
        const D = Math.hypot(p.x - (d ? x : x + 0.5), p.z - (d ? z + 0.5 : z));
        if (D < mejor) (mejor = D), (m = { x, z, d, lado: puesta && mas === menos_ ? puesta.v[2] : mas ? 1 : 0, puesta });
      }
  if (p.ctrl) return m && m.puesta ? { borra: [[m.puesta.k, null]] } : null;
  if (!m) return { mal: 'Va en el borde de un piso, de un muelle o de una pileta' };
  const v = [tipo, SEL.bajada, m.lado],
    ops = [[kJ(m.x, m.z, m.d), v]],
    e = { v, n, x: m.x, z: m.z, d: m.d },
    q = medidas(e),
    w = N.pared.get(claveP(m.x, m.z, m.d));
  let mal = '';
  if (w && PAREDES.get(w[0])?.dibujar) ops.push([kP(m.x, m.z, m.d), null]);
  else if (w && !N.hueco.get(claveP(m.x, m.z, m.d))?.o.def.pasa) mal = 'Ahí hay una pared: poné una puerta primero';
  if (q.y0 - q.y1 < 0.17) mal = 'Ahí no hay a dónde bajar';
  return { ops, mal };
}
{
  const E = TOOLS.escalera,
    mirar0 = E.mirar,
    pista0 = E.pista,
    op0 = OPCIONES.escalera;
  E.mirar = p => (SEL.baja === 'tubo' ? (p.t ? mirarTubo(p) : null) : typeof SEL.baja === 'string' ? (p.t ? mirarBorde(p, SEL.baja) : null) : mirar0(p));
  E.pista = () => (SEL.baja === 'tubo' ? 'Tocá adentro de un cuarto que esté abajo del mar: sale un tubo de vidrio hasta arriba, con su plataforma si hace falta · R gira la escalerita · con Ctrl, lo sacás' : typeof SEL.baja === 'string' ? 'Tocá el borde de un piso, un muelle o una pileta: baja sola hasta donde haya suelo · con Ctrl, la sacás' : pista0());
  OPCIONES.escalera = () => {
    const l = op0(),
      s = typeof SEL.baja === 'string',
      f = l[0];
    for (const [t, v] of [
      ['Escalones a la arena o al agua', 'baja'],
      ['Escalerita de mano', 'mano'],
      ['Tubo para bajar al mar', 'tubo'],
    ]) {
      const b = el('button', 'b', t, () => ((SEL.baja = v), pintarBarra()));
      b.setAttribute('aria-pressed', String(SEL.baja === v));
      f.append(b);
    }
    if (!s) return l;
    f.children[1].setAttribute('aria-pressed', 'false');
    return [f, colores(['#8a6a4a', '#a9764c', '#8f8a82', '#f3efe6', '#cfd6da', '#2f3236'], SEL.bajada || '#8a6a4a', (c, vivo) => ((SEL.bajada = c), vivo || pintarBarra()))];
  };
}

// ---------- agarrar de a mucho: una casa, un cuarto o una zona ----------
const CLASES = [
  ['Paredes', 'pa'],
  ['Pisos', 'sqju'],
  ['Techos', 't'],
  ['Muebles', 'm'],
  ['Escaleras', 'e'],
  ['Dibujos y pintura', 'dh'],
];
const ocupada = (x, z) => {
  const c = claveC(x, z);
  for (let n = MINN; n <= TOPN; n++) {
    const N = NIV[n];
    if (N.piso.has(c) || N.escC.has(c) || N.agujero.has(c) || N.cuarto.has(c) || N.pil.has(c)) return true;
  }
  for (const t of TECHOS_C.get(tc(x) + '|' + tc(z)) || []) if (x >= t.x0 && x < t.x1 && z >= t.z0 && z < t.z1) return true;
  return false;
};
const conMuro = c => {
  for (let n = MINN; n <= TOPN; n++) if (NIV[n].pared.has(c)) return true;
  return false;
};
// todo lo que está pegado, en cualquier piso: { celdas, muros }
function pegado(x, z, d) {
  const C = new Map(),
    M = new Map(),
    cola = [],
    cel = (x, z) => {
      const k = claveC(x, z);
      if (!C.has(k) && ocupada(x, z)) C.set(k, [x, z]), cola.push([x, z]);
    },
    mur = (x, z, d) => {
      const k = claveP(x, z, d);
      if (!M.has(k) && conMuro(k)) M.set(k, [x, z, d]), cola.push([x, z, d]);
    };
  d === undefined ? cel(x, z) : mur(x, z, d);
  for (const [x, z, d] of cola) {
    if (C.size + M.size > 12000) break;
    if (d === undefined) {
      for (const [i, j] of RUMBO) cel(x + i, z + j);
      mur(x, z, 0), mur(x, z, 1), mur(x + 1, z, 1), mur(x, z + 1, 0);
      continue;
    }
    cel(x, z);
    d ? cel(x - 1, z) : cel(x, z - 1);
    for (const [X, Z] of [[x, z], d ? [x, z + 1] : [x + 1, z]]) mur(X, Z, 0), mur(X - 1, Z, 0), mur(X, Z, 1), mur(X, Z - 1, 1);
  }
  return C.size + M.size ? { C, M } : null;
}
let MANOJO = null; // lo agarrado: { de: de dónde sale, claves, caja, cuantas }
// f: { C, M } o { zona: [x0, z0, x1, z1] } o { cuarto: número }. Da las claves
function juntar(f) {
  const l = [],
    ni = SEL.esteNivel || f.cuarto ? (f.n ?? ED.nivel) : null,
    q = SEL.que_,
    va = t => !q || q.includes(t),
    Z = f.zona;
  const celda_ = (x, z) => (Z ? x >= Z[0] && x < Z[2] && z >= Z[1] && z < Z[3] : f.C.has(claveC(x, z))),
    muro_ = (x, z, d) => (Z ? x >= Z[0] && z >= Z[1] && (d ? x <= Z[2] && z < Z[3] : x < Z[2] && z <= Z[3]) : f.M.has(claveP(x, z, d)));
  for (const [k, v] of DATOS) {
    const t = k[0];
    if (t === 'l' || t === 'c') continue;
    const colgado = t === 'm' ? muroDe(v[8]) : null;
    // sin su pared, lo que tiene puesto se va con ella
    if (!va(t) && !(q.includes('p') && (t === 'd' || colgado))) continue;
    const c = partir(k),
      n = t === 'm' ? v[1] : t === 'd' ? v[0] : c[1];
    if (ni !== null && n !== ni) continue;
    let si;
    if (t === 'p' || t === 'a') si = muro_(c[2], c[3], c[4]);
    else if (t === 'j') {
      const s = v[2] ? -1 : 1;
      si = celda_(c[4] ? (s > 0 ? c[2] - 1 : c[2]) : c[2], c[4] ? c[3] : s > 0 ? c[3] - 1 : c[3]) || celda_(c[2], c[3]);
    } else if (t === 'd') si = muro_(v[1], v[2], v[3]);
    else if (t === 't') si = Z ? c[2] >= Z[0] && c[4] <= Z[2] && c[3] >= Z[1] && c[5] <= Z[3] : celda_(Math.floor((c[2] + c[4]) / 2), Math.floor((c[3] + c[5]) / 2));
    else if (colgado) si = muro_(...colgado);
    else if (t === 'm') si = celda_(Math.floor(v[2]), Math.floor(v[4]));
    else si = celda_(c[2], c[3]);
    if (si) l.push(k);
  }
  return l;
}
function agarrar(f) {
  const claves = juntar(f),
    caja = [1e9, 1e9, -1e9, -1e9];
  for (const k of claves) {
    const r = lugarDe(k, DATOS.get(k));
    if (!r) continue;
    caja[0] = Math.min(caja[0], r[0]);
    caja[1] = Math.min(caja[1], r[1]);
    caja[2] = Math.max(caja[2], r[2]);
    caja[3] = Math.max(caja[3], r[3]);
  }
  return claves.length ? { de: f, claves, caja, id: ++manojos } : null;
}
let manojos = 0,
  mira = null; // lo último que se señaló, para no buscarlo de nuevo en cada cuadro
const filtroDe = () => version + '|' + SEL.que_ + '|' + SEL.esteNivel + '|' + ED.nivel;
// la casa o el cuarto que se señala
function senalado(p, modo) {
  const b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel),
    te = modo === 'casa' ? techoEn(p) : null;
  let x, z, d;
  if (te && (!b || te.t < b.t) && (!p.t || te.t < p.t)) {
    const c = partir(te.k);
    [x, z] = [Math.floor((c[2] + c[4]) / 2), Math.floor((c[3] + c[5]) / 2)];
  } else if (b && modo === 'casa') [x, z, d] = [b.x, b.z, b.d];
  else if (p.t) [x, z] = celda(p);
  else return null;
  const f = filtroDe() + modo,
    donde = d === undefined ? claveC(x, z) : claveP(x, z, d);
  if (mira && mira.f === f && (mira.C.has(donde) || mira.M.has(donde) || mira.no.has(donde))) return mira.no.has(donde) ? null : mira.q;
  let q = null,
    C = new Map(),
    M = new Map();
  if (modo === 'casa') {
    const g = pegado(x, z, d);
    if (g) (({ C, M } = g), (q = agarrar(g)));
  } else {
    const h = habitacion(ED.nivel, x, z);
    if (h) {
      const cu = CUARTOS.get(h);
      for (const c of cu.celdas) C.set(claveC(...c), c);
      // sus paredes, menos las que comparte con otro cuarto
      for (const [x, z] of cu.celdas)
        for (const [X, Z, D, i, j] of [
          [x, z, 0, x, z - 1],
          [x, z, 1, x - 1, z],
          [x + 1, z, 1, x + 1, z],
          [x, z + 1, 0, x, z + 1],
        ]) {
          const v = habitacion(ED.nivel, i, j);
          if (!v || v === h) M.set(claveP(X, Z, D), [X, Z, D]);
        }
      q = agarrar({ C, M, cuarto: h, n: ED.nivel });
    }
  }
  const no = mira && mira.f === f && !q ? mira.no : new Set();
  if (!q) no.add(donde);
  mira = { f, C, M, q, no };
  return q;
}
const tieneAdentro = (q, p) => {
  if (!q || !p.t) return false;
  return p.x >= q.caja[0] - 0.3 && p.x <= q.caja[2] + 0.3 && p.z >= q.caja[1] - 0.3 && p.z <= q.caja[3] + 0.3;
};
const enRojo = q => ({ borra: q.claves.map(k => [k, null]), clave: 'borra' + q.id });
const NOMBRES = { cuarto: 'el cuarto', casa: 'la casa', zona: 'esa zona' };
function borrarManojo() {
  const q = MANOJO;
  if (!q) return;
  MANOJO = null;
  if (hacer(q.claves.filter(k => DATOS.has(k)).map(k => [k, null]))) {
    sonar('saca');
    aviso(`Borraste ${q.claves.length === 1 ? 'una cosa' : q.claves.length + ' cosas'}${MOBILE ? '. Con la flecha de deshacer vuelve' : '. Con Ctrl Z vuelve todo'}`, 4500);
  }
  pintarBarra();
}
function soltarManojo() {
  MANOJO = null;
  CARGA = null;
  FAN.length = 0;
  fanAntes = '';
  pintarBarra();
}
// el rectángulo de la zona que se está marcando
const zonaDe = (p, a) => {
  if (!p.t) return null;
  const b = nudo(p);
  if (!a) return { poste: b };
  const r = rect(a, b);
  if (r[2] === r[0] || r[3] === r[1]) return { poste: b };
  return { poste: b, lotes: [[...r, '', '']], zona: r, medida: [r[2] - r[0], r[3] - r[1]] };
};
// las opciones de qué se agarra
const filasDe = modo => {
  const q = SEL.que_,
    cambia = f => () => {
      f();
      mira = null;
      if (MANOJO) MANOJO = agarrar(MANOJO.de);
      pintarBarra();
    },
    f = chips('Qué', [
      ['Todo', !q, cambia(() => (SEL.que_ = null))],
      ...CLASES.map(([t, c]) => [t, !!q && q.includes(c[0]), cambia(() => (SEL.que_ = !q ? c : q.includes(c[0]) ? q.replace(c, '') || null : q + c))]),
    ]);
  if (modo !== 'cuarto')
    f.append(
      ...chips('De', [
        ['Todos los pisos', !SEL.esteNivel, cambia(() => (SEL.esteNivel = false))],
        ['Solo ' + nombrePiso(ED.nivel).toLowerCase(), SEL.esteNivel, cambia(() => (SEL.esteNivel = true))],
      ]).children,
    );
  return [f];
};
{
  const M = TOOLS.maza,
    mirar0 = M.mirar;
  M.nombre = 'Borrar';
  delete M.sigue;
  Object.defineProperties(M, {
    sigue: { get: () => SEL.borra === 'cosa' },
    arrastra: { get: () => (SEL.borra === 'zona' ? nudo : undefined) },
  });
  M.pista = () =>
    MANOJO
      ? 'En rojo, lo que se va · tocalo otra vez, o apretá Supr, para borrarlo · Esc lo suelta'
      : {
          cosa: 'Tocá lo que quieras sacar, o mantené apretado y pasá por arriba para sacar varias iguales',
          cuarto: 'Tocá un cuarto para marcarlo',
          casa: 'Tocá una casa y se marca entera, con todos sus pisos',
          zona: 'Arrastrá un rectángulo: se marca todo lo que quede adentro',
        }[SEL.borra];
  M.mirar = (p, a) => {
    if (SEL.borra === 'cosa') {
      const j = bajadaEn(p);
      if (j) return { borra: [[j.k, null]] };
      const q = mirar0(p);
      if (!p.t || (q && q.borra?.[0]?.[0][0] !== 's')) return q;
      const c = celda(p),
        N = NIV[ED.nivel],
        e = N.tubo.get(claveC(...c));
      if (e) return { borra: [[e.k, null]] };
      if (q) return q;
      return N.pil.has(claveC(...c)) || N.pozo.has(claveC(...c)) ? { borra: borrarPisos([c]) } : null;
    }
    if (SEL.borra === 'zona') {
      if (a) {
        const z = zonaDe(p, a);
        if (z?.zona || !MANOJO) return z;
      }
      return MANOJO ? enRojo(MANOJO) : zonaDe(p);
    }
    if (MANOJO) return enRojo(MANOJO);
    const q = senalado(p, SEL.borra);
    return q && enRojo(q);
  };
  M.clic = (p, q) => {
    if (SEL.borra === 'cosa') return q && ponerlo(q);
    if (q?.zona) {
      MANOJO = agarrar({ zona: q.zona });
      if (!MANOJO) aviso('Ahí no hay nada para borrar');
      return pintarBarra();
    }
    if (MANOJO && tieneAdentro(MANOJO, p)) return borrarManojo();
    MANOJO = SEL.borra === 'zona' ? null : senalado(p, SEL.borra);
    pintarBarra();
  };
  OPCIONES.maza = () => {
    const f = chips(
      '',
      [
        ['Una cosa', 'cosa'],
        ['Un cuarto', 'cuarto'],
        ['Una casa', 'casa'],
        ['Una zona', 'zona'],
      ].map(([t, v]) => [t, SEL.borra === v, () => ((SEL.borra = v), (MANOJO = null), (mira = null), (FAN.length = 0), pintarBarra())]),
    );
    if (SEL.borra === 'cosa') return [f];
    const l = [f, ...filasDe(SEL.borra)];
    if (MANOJO) {
      const b = el('div', 'obF'),
        s = el('button', 'b g', `Borrar ${MANOJO.claves.length === 1 ? 'esa cosa' : 'esas ' + MANOJO.claves.length + ' cosas'}`, borrarManojo);
      s.id = 'obSi';
      b.append(s, el('button', 'b', 'Cancelar', soltarManojo));
      l.push(b);
    }
    return l;
  };
}
// la bajada que se señala
function bajadaEn(p) {
  if (!HAYB) return null;
  let m = null;
  for (const e of ELEM.values()) {
    if (e.k[0] !== 'j' || e.n !== ED.nivel) continue;
    const q = medidas(e),
      largo = Math.max(0.3, q.largo);
    // contra la caja que ocupa, de a cuatro partes para seguir la bajada
    for (let i = 0; i < 4; i++) {
      const u0 = (largo * i) / 4,
        u1 = (largo * (i + 1)) / 4,
        y1 = e.v[0] === 'mano' ? q.y0 + 0.8 : q.y0 - ((q.y0 - q.y1) * i) / 4,
        y0 = e.v[0] === 'mano' ? q.y1 : q.y0 - ((q.y0 - q.y1) * (i + 1)) / 4 - 0.2,
        X = q.dx ? [q.cx + q.dx * u0, q.cx + q.dx * u1] : [q.cx - 0.5, q.cx + 0.5],
        Z = q.dz ? [q.cz + q.dz * u0, q.cz + q.dz * u1] : [q.cz - 0.5, q.cz + 0.5];
      let a = 0,
        b = 1e9;
      [[Math.min(...X), Math.max(...X)], [y0, y1], [Math.min(...Z), Math.max(...Z)]].forEach(([l, h], c) => {
        const t0 = (l - p.o[c]) / (p.d[c] || 1e-9),
          t1 = (h - p.o[c]) / (p.d[c] || 1e-9);
        a = Math.max(a, Math.min(t0, t1));
        b = Math.min(b, Math.max(t0, t1));
      });
      if (a <= b && (!m || a < m.t) && (!p.t || a < p.t + 6)) m = { k: e.k, t: a };
    }
  }
  return m;
}

// ---------- mover y copiar una casa entera ----------
let CARGA = null; // lo que se lleva: { q: el manojo, giro, ops: girado y sin correr todavía, eje: [x, z] }
// un cuarto de vuelta alrededor del 0: lo que estaba en (x, z) pasa a (-z, x)
function girar1(k, v) {
  const c = partir(k),
    t = c[0];
  if (t === 's' || t === 'h' || t === 'q') return [[t, c[1], -c[3] - 1, c[2]].join('|'), v];
  if (t === 'e') return [[t, c[1], -c[3] - 1, c[2]].join('|'), [(v[0] + 1) & 3, ...v.slice(1)]];
  if (t === 'u') return [[t, c[1], -c[3] - 1, c[2]].join('|'), [v[0], v[1], (v[2] + 1) & 3]];
  if (t === 't') return [[t, c[1], -c[5], c[2], -c[3], c[4]].join('|'), [...v.slice(0, 3), ((v[3] + 3) & 3) | (v[3] & 4), ...v.slice(4)]];
  const muro = (x, z, d, a = 1) => (d ? [-z - a, x, 0] : [-z, x, 1]);
  if (t === 'p') return [[t, c[1], ...muro(c[2], c[3], c[4])].join('|'), c[4] ? v : [v[0], v[3], v[4], v[1], v[2]]];
  if (t === 'a') {
    const a = ABERTURAS.get(v[0])?.ancho || 1;
    return [[t, c[1], ...muro(c[2], c[3], c[4], a)].join('|'), [v[0], v[1], v[2] ^ (c[4] ? 2 : 1)]];
  }
  if (t === 'j') return [[t, c[1], ...muro(c[2], c[3], c[4])].join('|'), [v[0], v[1], c[4] ? v[2] : 1 - v[2]]];
  const w = v.slice();
  if (t === 'd') {
    [w[1], w[2], w[3]] = muro(v[1], v[2], v[3]);
    if (v[3]) w[5] = +(1 - v[5]).toFixed(3);
    else w[4] = 1 - v[4];
    return [k, w];
  }
  w[2] = +(-v[4]).toFixed(3);
  w[4] = v[2];
  w[5] = (v[5] + 6) % 8;
  if (muroDe(v[8])) w[8] = claveP(...muro(...muroDe(v[8])));
  return [k, w];
}
function correr(k, v, dx, dz) {
  const c = partir(k),
    t = c[0];
  if (t === 'm' || t === 'd') {
    const w = v.slice();
    if (t === 'd') (w[1] += dx), (w[2] += dz);
    else {
      w[2] = +(w[2] + dx).toFixed(3);
      w[4] = +(w[4] + dz).toFixed(3);
      if (muroDe(w[8])) {
        const [x, z, d] = muroDe(w[8]);
        w[8] = claveP(x + dx, z + dz, d);
      }
    }
    return [k, w];
  }
  c[2] += dx;
  c[3] += dz;
  if (t === 't') (c[4] += dx), (c[5] += dz);
  return [c.join('|'), v];
}
// ¿se pone otra igual, o se mueve la que está? Lo de un archivo siempre se pone de nuevo
const copiando = () => SEL.copia || !!CARGA?.q.piezas;
function cargar_(q, giro = 0) {
  const eje = q.piezas ? [0, 0] : [Math.round((q.caja[0] + q.caja[2]) / 2), Math.round((q.caja[1] + q.caja[3]) / 2)];
  // lo que sale de un archivo no está en el mundo todavía: trae sus piezas
  let ops = q.piezas || q.claves.map(k => correr(k, DATOS.get(k), -eje[0], -eje[1]));
  for (let i = 0; i < giro; i++) ops = ops.map(o => girar1(...o));
  // una que ya estaba girada se levanta con su ángulo
  const G = q.claves.length && enGiro(q.caja[0]) ? giradas().get(lugarGiro(q.caja[0])) : null;
  q.G = G;
  // si se levanta solo una parte, el resto se queda en su lugar
  const queda = G && [...DATOS].filter(([k, v]) => k[0] !== 'g' && k[0] !== 'l' && k[0] !== 'c' && lugarGiro((lugarDe(k, v) || [-1])[0]) === G.s).length > q.claves.length;
  CARGA = { q, giro, ops, eje, id: ++manojos, ang: CARGA?.q === q ? CARGA.ang : G ? G.a : 0, queda };
}
function llevar_(p) {
  if (!p.t) return null;
  // torcida, o con Alt fuera de la grilla
  if (p.alt || !derecha(CARGA.ang || 0)) return llevarGirada(p);
  const C = CARGA;
  if (C.ang) {
    // quedó en un cuarto de vuelta justo: va en la grilla de siempre
    const n = ((-Math.round(C.ang / VUELTA_4) % 4) + 4) % 4;
    C.ang = 0;
    return cargar_(C.q, (C.giro + n) & 3), llevar_(p);
  }
  const [x, z] = nudo(p),
    k = [C.id, x, z, version, copiando(), SEL.apoyo].join();
  if (C.k === k) return C.va;
  const suyas = new Set(C.q.claves),
    pone = new Map(),
    ids = new Map();
  let mal = '';
  if (!copiando()) for (const o of C.q.claves) pone.set(o, null);
  if (!copiando() && C.q.G && !C.queda) pone.set('g|' + C.q.G.s, null);
  for (const o of C.ops) {
    let [c, v] = correr(...o, x, z);
    if (c[0] === 'm' || c[0] === 'd') {
      if (copiando()) c = c[0] + '|' + (ids.get(c) || ids.set(c, nuevoId()).get(c));
    } else {
      const q = partir(c);
      if (DATOS.has(c) && (copiando() || !suyas.has(c)) && c[0] !== 'h') mal = 'Ahí se encima con algo construido';
      if (c[0] === 's') {
        const s = claveC(q[2], q[3]);
        if (!q[1] && NIV[0].pil.has(s) && (copiando() || !suyas.has(kQ(q[2], q[3])))) mal = 'Ahí hay una pileta';
        // al pasar del pasto a la arena hay que sostenerla con algo
        if (!q[1] && !v[2]) v = conApoyo(v, q[2], q[3], 0);
      }
      if (c[0] === 'q' && q[1] < 0 && q[1] * H - altoCelda(q[2], q[3]) < 1.7) mal ||= 'Abajo del hueco del piso no hay lugar para nadar: llevala a donde el agua sea más honda';
      if (c[0] === 'q' && !q[1] && naturalCelda(q[2], q[3]) < -HONDO_MAX) mal = 'Ahí hay demasiada agua para una pileta';
      if (q[1] < 0 && c[0] === 's') mal ||= malPiso(q[2], q[3], q[1]);
    }
    pone.set(c, v);
  }
  C.k = k;
  return (C.va = { lleva: [x, z], ops: [...pone], mal, clave: 'lleva' + k });
}
{
  const M = TOOLS.mano,
    mirar0 = M.mirar,
    clic0 = M.clic,
    pista0 = M.pista,
    op0 = OPCIONES.mano;
  Object.defineProperty(M, 'arrastra', { get: () => (SEL.lleva === 'zona' && !CARGA ? nudo : undefined) });
  M.pista = () =>
    SEL.lleva === 'mueble'
      ? pista0() + (ED.oculto ? '' : ' · con Q copiás cualquier cosa que señales')
      : CARGA
        ? `Clic para dejarla${copiando() ? ', y otra vez para poner otra igual' : ''} · R la gira, y con Alt y la rueda, de a poco · Alt la saca de la grilla · Esc la suelta`
        : SEL.lleva === 'casa'
          ? 'Tocá una casa para levantarla entera'
          : 'Arrastrá un rectángulo: se levanta todo lo que quede adentro';
  M.mirar = (p, a) => {
    if (SEL.lleva === 'mueble') return mirar0(p);
    if (CARGA) return llevar_(p);
    if (SEL.lleva === 'zona') return zonaDe(p, a);
    const q = senalado(p, 'casa');
    return q && { resalta: q.claves, clave: 'mira' + q.id, manojo: q };
  };
  M.clic = (p, q) => {
    if (SEL.lleva === 'mueble') return clic0(p, q);
    if (!q) return;
    if (q.lleva) {
      if (q.mal) return aviso(q.mal);
      const era = CARGA;
      if (!hacer(q.ops)) return;
      sonar('pone');
      era.k = '';
      if (!copiando()) soltarManojo();
      return;
    }
    const m = q.zona ? agarrar({ zona: q.zona }) : q.manojo;
    if (!m) return q.zona && aviso('Ahí no hay nada');
    const mal = !SEL.copia && m.claves.find(k => !puede([k, null], YO, admin()));
    if (mal) return aviso(porQue([mal, null]));
    cargar_(m);
    pintarBarra();
  };
  OPCIONES.mano = () => {
    if (ED.lleva) return op0();
    const f = chips(
      '',
      [
        ['Un mueble', 'mueble'],
        ['Una casa', 'casa'],
        ['Una zona', 'zona'],
      ].map(([t, v]) => [t, SEL.lleva === v, () => ((SEL.lleva = v), (mira = null), soltarManojo())]),
    );
    if (SEL.lleva === 'mueble') return [f, ...op0()];
    f.append(
      ...chips('·', [
        ['Mover', !SEL.copia, () => ((SEL.copia = false), pintarBarra())],
        ['Copiar', SEL.copia, () => ((SEL.copia = true), pintarBarra())],
      ]).children,
    );
    if (CARGA) f.append(el('button', 'b', 'Girar', () => girarCarga(1)), el('button', 'b', '↺ 5°', () => torcerCarga(1)), el('button', 'b', '↻ 5°', () => torcerCarga(-1)), el('button', 'b', 'Soltar', soltarManojo));
    return [f, ...(CARGA ? [] : filasDe(SEL.lleva)), ...filaTaller()];
  };
}
function girarCarga(n = 1) {
  cargar_(CARGA.q, (CARGA.giro + (n === 3 ? 3 : 1)) & 3);
  fanAntes = '';
}
// ---------- copiar lo que se señala: la misma pieza, con sus colores, lista para poner otra ----------
function copiarPieza() {
  const p = ED.raton && apuntar(ED.raton.x, ED.raton.y);
  if (!p) return;
  soltarMueble();
  const m = muebleEn(p),
    b = rayoPared(p.o, p.d, p.t ? p.t + 0.3 : 200, 1, ED.nivel),
    te = techoEn(p),
    es = escaleraEn(p),
    t = Math.min(m ? m.t : 1e9, b ? b.t + 0.05 : 1e9, te ? te.t : 1e9, es ? es.t : 1e9, p.t || 1e9),
    ya = structuredClone;
  const listo = (h, n) => (elegir(h), aviso('Copiado: ' + n, 1500));
  if (m && m.t <= t) {
    SEL.mueble = [m.v[0], ya(m.v[6])];
    SEL.cat = MUEBLES.get(m.v[0])?.categoria || SEL.cat;
    SEL.giro = m.v[5];
    return listo('mueble', m.def.nombre.toLowerCase());
  }
  if (es && es.t <= t) {
    const v = DATOS.get(es.k);
    SEL.baja = false;
    SEL.escalera = [v[1], v[2], v[3], v[4]];
    return listo('escalera', 'escalera');
  }
  if (te && te.t <= t) {
    const v = te.v;
    SEL.techo = [v[0], v[3] & 4 ? 1 : 0, v[1], v[2], caidaDe(partir(te.k), v), v[5] || null, v[6] || 0];
    return listo('techo', 'techo');
  }
  if (b && b.t <= t + 0.06) {
    const h = huecoEn(b.x, b.z, b.d);
    if (h) {
      const c = h.o.def.clase === 'ventana' ? 'ventana' : 'puerta';
      SEL[c] = [h.o.v[0], ya(h.o.v[1])];
      return listo(c, h.o.def.nombre.toLowerCase());
    }
    const d = PAREDES.get(b.v[0]);
    if (d.dibujar) {
      SEL.pared = [b.v[0], ya(b.v[2])];
      return listo('pared', d.nombre.toLowerCase());
    }
    const i = b.lado ? 3 : 1,
      adentro = !!habitacion(ED.nivel, ...(b.lado ? (b.d ? [b.x - 1, b.z] : [b.x, b.z - 1]) : [b.x, b.z]));
    SEL.que = adentro ? 'dentro' : 'fuera';
    SEL.pinturas[SEL.que] = [b.v[i], b.v[i + 1]];
    return listo('pintar', 'la pintura de esa pared');
  }
  if (!p.t) return;
  const c = claveC(...celda(p)),
    s = NIV[ED.nivel].suelo.get(c),
    q = !ED.nivel && NIV[0].pil.get(c);
  if (q) {
    Object.assign(SEL.pileta, { hondo: q[0], tex: [q[1], q[2]], agua: q[3] });
    return listo('pileta', 'pileta');
  }
  if (s) {
    SEL.piso = [s[0], s[1]];
    return listo('piso', 'ese piso');
  }
}
// lo marcado para borrar sigue en rojo aunque el dedo no esté en la pantalla o el mouse ande por la barra
MOTOR.cuando(
  'cuadro',
  () => {
    if (ED.on && MANOJO && !ED.raton && ED.herr === 'maza') hacerFantasma(enRojo(MANOJO));
  },
  71,
);
