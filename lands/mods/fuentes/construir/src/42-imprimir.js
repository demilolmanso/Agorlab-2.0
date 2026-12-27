// ==================== 4c. la impresora del Gremio ====================
// Pedido el 27/12/2026: que construir tenga una explicación. Lo que se pone lo imprime el Gremio Orbital de Comercio en el lugar:
// sale de abajo para arriba en menos de un segundo, con una línea de luz donde se está haciendo. Es solo para ver: apenas se pone ya está,
// se camina, se choca y se sigue construyendo sin esperar.
const IMP = [], // cajas del mundo: { x0, z0, x1, z1, y0, y1, t, dura }
  IMP_N = 8, // cuántas a la vez; tiene que ser igual en el shader
  IMP_A = new Float32Array(IMP_N * 4),
  IMP_B = new Float32Array(IMP_N * 4);
let impN = 0,
  impRaton = null;
function cajaDeOp(k, v) {
  const q = partir(k),
    t = q[0],
    r = lugarDe(k, v);
  if (!r || !'psateuhj'.includes(t)) {
    if (t !== 'm' || !v) return null;
    const def = defDe(v),
      c = def && def.caja;
    if (!c) return null;
    const a = angulo(v[5]),
      co = Math.abs(Math.cos(a)),
      si = Math.abs(Math.sin(a)),
      // la caja puede no estar centrada: se toma lo más lejos que llega para cada lado
      w = Math.max(Math.abs(c[0]), Math.abs(c[1])),
      d = Math.max(Math.abs(c[4]), Math.abs(c[5])),
      X = co * w + si * d + 0.03,
      Z = si * w + co * d + 0.03;
    return { t, x0: v[2] - X, x1: v[2] + X, z0: v[4] - Z, z1: v[4] + Z, y0: v[3] + c[2] - 0.01, y1: v[3] + c[3] + 0.03 };
  }
  const y = altoDe(q[1]);
  let y0 = y - LOSA,
    y1 = y + H;
  if (t === 's') y1 = y + 0.03;
  else if (t === 'h') (y0 = y + H - LOSA - 0.05), (y1 = y + H);
  else if (t === 't') {
    // apoyado en las paredes, lo de abajo no se toca; el que es toda la casa sale desde el piso
    y0 = v[3] & 4 ? y : y + H - 0.3;
    y1 = y0 + 0.9 + Math.min(r[2] - r[0], r[3] - r[1], 12) * 0.5;
  }
  else if (t === 'p') y1 = y + (PAREDES.get(v[0])?.alto ?? H);
  else if (t === 'a') y0 = y;
  const m = t === 't' ? 0.7 : t === 'p' || t === 'a' ? 0.16 : 0.01;
  return { t, x0: r[0] - m, z0: r[1] - m, x1: r[2] + m, z1: r[3] + m, y0, y1 };
}
// cajas pegadas, de lo mismo y a la misma altura, son una sola: una pared larga, un piso entero
function juntarCajas(l) {
  for (let otra = true; otra; ) {
    otra = false;
    for (let i = 0; i < l.length; i++)
      for (let j = l.length - 1; j > i; j--) {
        const a = l[i],
          b = l[j];
        if (a.t !== b.t || Math.abs(a.y0 - b.y0) > 0.01 || Math.abs(a.y1 - b.y1) > 0.01) continue;
        const enX = Math.abs(a.z0 - b.z0) < 0.01 && Math.abs(a.z1 - b.z1) < 0.01 && a.x0 <= b.x1 + 0.03 && b.x0 <= a.x1 + 0.03,
          enZ = Math.abs(a.x0 - b.x0) < 0.01 && Math.abs(a.x1 - b.x1) < 0.01 && a.z0 <= b.z1 + 0.03 && b.z0 <= a.z1 + 0.03;
        if (!enX && !enZ) continue;
        a.x0 = Math.min(a.x0, b.x0);
        a.x1 = Math.max(a.x1, b.x1);
        a.z0 = Math.min(a.z0, b.z0);
        a.z1 = Math.max(a.z1, b.z1);
        l.splice(j, 1);
        otra = true;
      }
  }
  return l;
}
// nuevas: [clave, valor] de lo que antes no estaba. Lo que se cambia o se pinta no se imprime de nuevo
function imprimir(nuevas) {
  if (!nuevas.length || nuevas.length > 900) return false;
  const [cx, cz] = centro();
  let l = nuevas.map(([k, v]) => cajaDeOp(k, v)).filter(c => c && Math.abs(c.x0 - cx) < 60 && Math.abs(c.z0 - cz) < 60);
  // la puerta que viene con su pared ya entra en la caja de la pared
  if (l.some(c => c.t === 'p')) l = l.filter(c => c.t !== 'a');
  l = juntarCajas(l);
  if (!l.length || l.length > IMP_N) return false;
  while (IMP.length + l.length > IMP_N) IMP.shift();
  for (const c of l) IMP.push({ ...c, t: 0, dura: clamp(0.34 + (c.y1 - c.y0) * 0.12, 0.4, 0.85) });
  impRaton = ED.raton && [ED.raton.x, ED.raton.y];
  return true;
}
MOTOR.cuando(
  'cuadro',
  dt => {
    impN = 0;
    for (let i = IMP.length - 1; i >= 0; i--) if ((IMP[i].t += Math.min(dt, 0.05)) > IMP[i].dura + 0.3) IMP.splice(i, 1);
    for (const c of IMP) {
      const k = Math.min(1, c.t / c.dura),
        i = impN++ * 4;
      IMP_A.set([c.x0 - JUG[0].WR.x, c.z0 - JUG[0].WR.z, c.x1 - JUG[0].WR.x, c.z1 - JUG[0].WR.z], i);
      // por dónde va la línea, y cuánto brilla todavía lo recién hecho
      IMP_B.set([c.y0, c.y1, k < 1 ? c.y0 + (c.y1 - c.y0) * k : 1e4, 1 - clamp((c.t - c.dura) / 0.3, 0, 1)], i);
    }
  },
  80,
);
function cargarImp(u) {
  if (!u.uImN) return;
  gl.uniform1i(u.uImN, impN);
  if (!impN) return;
  gl.uniform4fv(u.uImA || u['uImA[0]'], IMP_A);
  gl.uniform4fv(u.uImB || u['uImB[0]'], IMP_B);
}
// el verde de lo que se va a poner no tapa lo que se está imprimiendo, hasta mover el mouse
const imprimiendoAca = () => IMP.length > 0 && !!impRaton && !!ED.raton && Math.hypot(ED.raton.x - impRaton[0], ED.raton.y - impRaton[1]) < 6;
