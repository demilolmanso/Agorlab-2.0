// ==================== minería ====================
// En la Tierra se pican las piedras sueltas del bosque, el campo y la montaña (las dibuja 50-bosque): dan piedras, más cuanto más grandes, y todas
// valen lo mismo (29/12/2026, pedido por él). Su número va arriba de 2e9. En la luna:
// (29/12/2026, charlado con Demián.) En los cráteres hay rocas con mineral, que brilla un poco. Con el pico se rompen y quedan los pedazos en el
// suelo: hierro lunar en todos, y cristal lunar solo en los cráteres grandes. Cada pedazo pesa 2 kilos: en el baúl de la camioneta entran 80.
// Se vende como lo demás que se junta, al lado de cualquier baúl o contenedor, también uno puesto en la luna.
// Dónde hay rocas sale de la misma cuenta que los cráteres (CRATERES, en 55-luna), así que para todos son las mismas. Las que ya se rompieron van
// en TALADOS y SIN_TOC, como los tocones, con número arriba de 1e9: se guardan y se mandan con eso, y no vuelven
const ROCAS_V = 170, // hasta dónde se ven
  DE_ROCA = 1e9,
  DE_TIERRA = 2e9,
  golpesR = r => (r.tierra ? 3 + Math.round(2.2 * r.e) : r.raro ? 8 : 5),
  GOLPES_R = new Map(), // roca -> cuántos lleva
  CRATER_R = new Map(), // cráter -> sus rocas
  // qué deja: el raro viene en una roca con hierro alrededor
  dejaR = r => (r.tierra ? 'N'.repeat(clamp(Math.round(1.2 + 2.6 * r.e ** 1.5), 2, 24)) : r.raro ? 'CC' + 'F'.repeat(1 + (r.n % 2)) : 'F'.repeat(4 + (r.n % 3)));
function rocasDe(c, i, k) {
  const id = c + '|' + i + '|' + k;
  let l = CRATER_R.get(id);
  if (l && l.sem === BOS.sem) return l;
  l = [];
  l.sem = BOS.sem;
  const [C_, r0, r1, hay, n] = CRATERES[c],
    w = LUNA_M.VUELTA / C_,
    q = ((i % w) + w) % w;
  if (azB(q, k, n) <= hay) {
    const r = r0 + (r1 - r0) * azB(q, k, n + 10) ** 2,
      x0 = LUNA_M.X + (i + 0.25 + 0.5 * azB(q, k, n + 20)) * C_,
      z0 = (k + 0.25 + 0.5 * azB(q, k, n + 30)) * C_,
      cuantas = c === 0 ? 8 + Math.floor(r / 20) : c === 1 ? 2 + Math.floor(r / 14) : azB(q, k, n + 40) < 0.5 ? 1 : 0;
    for (let j = 0; j < cuantas; j++) {
      const m = 100 + n * 40 + j * 5,
        a = azB(q, k, m) * 6.2832,
        d = Math.sqrt(azB(q, k, m + 1)) * 0.72 * r,
        x = x0 + Math.cos(a) * d,
        z = z0 + Math.sin(a) * d;
      if (Math.abs(z) > LUNA_M.POLO - 60) continue;
      const u = azB(q, k, m + 2);
      l.push({ id: DE_ROCA + ((c * 128 + q) * 128 + k + 64) * 32 + j, x, z, y: AGUA.relieve(x, z), raro: c === 0 && u < 0.16, n: Math.floor(azB(q, k, m + 3) * 60), e: 0.85 + 0.45 * azB(q, k, m + 4), giro: a * 7 });
    }
  }
  CRATER_R.set(id, l);
  if (CRATER_R.size > 900) CRATER_R.delete(CRATER_R.keys().next().value);
  return l;
}
// las que siguen enteras a menos de R de ahí
function rocasEn(x, z, R) {
  const s = [];
  if (!MUNDO_P) return s;
  if (!enL(x)) {
    const L = BOS.C * BOS.T;
    for (let i = Math.floor((x - R) / L); i <= Math.floor((x + R) / L); i++)
      for (let k = Math.floor((z - R) / L); k <= Math.floor((z + R) / L); k++)
        for (const q of PARCELAS_B.get(i + ',' + k) || []) if (q[9] >= DE_TIERRA && Math.hypot(q[1] - x, q[2] - z) < R) s.push({ id: q[9], x: q[1], z: q[2], y: q[7], tierra: true, e: q[3] });
    return s;
  }
  semillaP();
  CRATERES.forEach(([C_, , r1], c) => {
    const M = R + r1;
    for (let i = Math.floor((x - LUNA_M.X - M) / C_); i <= Math.floor((x - LUNA_M.X + M) / C_); i++)
      for (let k = Math.floor((z - M) / C_); k <= Math.floor((z + M) / C_); k++) for (const r of rocasDe(c, i, k)) if (Math.hypot(r.x - x, r.z - z) < R && !SIN_TOC.has(r.id)) s.push(r);
  });
  return s;
}

// ---------- cómo son ----------
const LUZ_R = { F: '#ffb45a', C: '#d27bff' },
  // el color con media transparencia brilla solo
  alumbra = t => (a, b, c, col, d) => t(a, b, c, col.slice(0, 7) + '80', d),
  { bola: bolaR, palo: paloR, tono: tonoR, az: azR } = HACER_H;
// lo que se lleva en la mano: un cascote con la veta que brilla
for (const [c, base] of [['F', '#6b6763'], ['C', '#5d5a68']])
  FORMA_H[c] = t => {
    bolaR(t, [0, 0.036, 0], [0.066, 0.042, 0.056], (i, k) => tonoR(base, 0.82 + 0.36 * azR(i * 5 + k * 3)), d => 0.84 + 0.3 * azR(Math.round(d[0] * 3 + 9) * 7 + Math.round(d[2] * 3)), 8, 5);
    for (let i = 0; i < (c === 'C' ? 5 : 4); i++) {
      const a = i * 1.7 + 0.4,
        A = [Math.cos(a) * 0.034, 0.046, Math.sin(a) * 0.03],
        l = c === 'C' ? 0.05 + 0.03 * azR(i) : 0.026;
      paloR(alumbra(t), A, [A[0] * 1.5, A[1] + l, A[2] * 1.5], c === 'C' ? 0.011 : 0.017, c === 'C' ? 0 : 0.009, LUZ_R[c], 5);
    }
  };
// y la piedra común: un cascote gris
FORMA_H.N = t => bolaR(t, [0, 0.04, 0], [0.07, 0.046, 0.06], (i, k) => tonoR('#8b8984', 0.78 + 0.36 * azR(i * 5 + k * 3 + 2)), d => 0.8 + 0.36 * azR(Math.round(d[0] * 3 + 9) * 7 + Math.round(d[2] * 3) + 5), 8, 5);
const mallaRoca = (raro, v) =>
  malla('roca' + (raro ? 'C' : 'F') + v, () => {
    const l = [],
      t = (a, b, c, col) => l.push([[a, b, c], col]),
      s = v * 31 + (raro ? 7 : 0),
      piedra = (c, r, k) => bolaR(t, c, r, (i, e) => tonoR('#7d7b78', 0.74 + 0.4 * azR(i * 5 + e * 3 + k + s)), d => 0.8 + 0.36 * azR(Math.round(d[0] * 2 + 9) * 7 + Math.round(d[1] * 2 + 5) * 3 + Math.round(d[2] * 2) + k + s), 9, 6);
    piedra([0, 0.3, 0], [0.62, 0.5, 0.55], 0);
    piedra([0.5, 0.12, 0.25], [0.28, 0.24, 0.26], 40);
    piedra([-0.42, 0.1, -0.36], [0.24, 0.2, 0.26], 80);
    // las vetas asoman por todos lados, para que se vean desde donde se venga
    for (let i = 0; i < (raro ? 11 : 10); i++) {
      const a = i * 2.4 + s,
        h = 0.2 + 0.62 * azR(i + s),
        q = Math.sqrt(Math.max(0.05, 1 - ((h - 0.3) / 0.56) ** 2)),
        d = norm([Math.cos(a) * q, (h - 0.3) * 1.5, Math.sin(a) * q]),
        A = [Math.cos(a) * 0.5 * q, h, Math.sin(a) * 0.44 * q],
        L = raro ? 0.16 + 0.2 * azR(i + 9 + s) : 0.09 + 0.05 * azR(i + 9 + s),
        r = raro ? 0.04 + 0.025 * azR(i + 4) : 0.06 + 0.035 * azR(i + 4);
      paloR(alumbra(t), A, A.map((p, e) => p + d[e] * L), r, raro ? 0 : r * 0.55, LUZ_R[raro ? 'C' : 'F'], 5);
    }
    return mallaCaras(l);
  });
// las que se ven, y la luz de las dos más cercanas
const COSAS_R = new Map(),
  FOCOS_R = [];
let rocasT = 9;
MOTOR.cuando('cuadro', dt => {
  if ((rocasT += dt) > 0.4) {
    rocasT = 0;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z,
      l = enLuna() && altoAca() < 420 ? rocasEn(x, z, ROCAS_V).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 40) : [],
      van = new Set(l.map(r => r.id));
    for (const [id, c] of COSAS_R) if (!van.has(id)) (c.quitar(), COSAS_R.delete(id));
    for (const r of l)
      if (!COSAS_R.has(r.id)) {
        r.y = AGUA.relieve(r.x, r.z);
        COSAS_R.set(r.id, MOTOR.cosa({ malla: mallaRoca(r.raro, r.n % 3), sombra: false, proyecta: true, x: r.x, y: r.y - 0.06, z: r.z, giro: r.giro, escala: r.e }));
      }
    for (let i = 0; i < 2; i++) {
      const r = l[i];
      if (!r && !FOCOS_R[i]) continue;
      const f = (FOCOS_R[i] ||= MOTOR.foco({ alcance: 5, fuerza: 0 }));
      f.fuerza = r ? 0.55 : 0;
      if (r) Object.assign(f, { x: r.x, y: r.y + 1, z: r.z, color: r.raro ? [0.82, 0.48, 1] : [1, 0.7, 0.35] });
    }
  }
  // cada golpe la achica un poco
  for (const [id, n] of GOLPES_R) {
    const c = COSAS_R.get(id);
    if (c) c.golpe = (c.golpe || 0) + ((c.golpe || 0) < n ? Math.min(dt * 8, n - (c.golpe || 0)) : 0);
  }
  for (const [id, c] of COSAS_R) if (c.golpe) c.escala = (c.e0 ||= c.escala) * (1 - 0.035 * c.golpe);
});
// no se atraviesan, ni a pie ni con la camioneta
const radioR = r => (r.tierra ? 0.8 : 0.62) * r.e;
MOTOR.cuando(
  'paso',
  () => {
    if (!COSAS_R.size || casa.paso) return;
    const x = casa.P.x + casa.WR.x,
      z = casa.P.z + casa.WR.z;
    for (const r of rocasEn(x, z, 2)) {
      const d = Math.hypot(x - r.x, z - r.z),
        a = radioR(r) + 0.28;
      if (d >= a || d < 0.001 || (casa.P.g || 0) + casa.P.y > r.y + 0.85 * r.e) continue;
      casa.P.x = r.x - casa.WR.x + ((x - r.x) * a) / d;
      casa.P.z = r.z - casa.WR.z + ((z - r.z) * a) / d;
    }
  },
  24.1,
);
{
  const antes = window.BOSQUE_CHOCA;
  window.BOSQUE_CHOCA = (x, z, y, r) => (MUNDO_P && enL(x) ? (y - AGUA.relieve(x, z) > 2 ? 0 : rocasEn(x, z, 3).reduce((n, q) => n + Math.max(0, radioR(q) + r - Math.hypot(x - q.x, z - q.z)), 0)) : antes(x, z, y, r));
}

// ---------- el pico ----------
// como el hacha: la mano va en el cero, el hierro arriba, y la punta mira a +z
const PICO = pegar(
    cajaB([0, 0.2, 0], [0.036, 0.98, 0.036], 0.011, '#a87846'),
    cajaB([0, 0.68, 0], [0.056, 0.09, 0.07], 0.012, '#4c5357'),
    ...[-1, 1].flatMap(s => [
      cajaB([0, 0.69, s * 0.08], [0.042, 0.05, 0.12], 0.008, '#5f686d'),
      cajaB([0, 0.675, s * 0.17], [0.034, 0.04, 0.1], 0.007, '#747d83'),
      cajaB([0, 0.652, s * 0.245], [0.024, 0.03, 0.08], 0.005, '#8f989d'),
      cajaB([0, 0.63, s * 0.3], [0.013, 0.018, 0.05], 0.003, '#c3cbcf'),
    ]),
  ),
  mallaPico = () => malla('pico', () => conColores(PICO)),
  conPico = () => [1, 0].find(i => manos()[i] && manos()[i][0] === 'pico');
mueble({ id: 'pico', nombre: 'Pico', pasa: true, modelo: acostar(PICO), caja: [-0.1, 0.1, 0, 0.5, -0.5, 0.52], usos: AGARRAR });
window.PESCA.llevar('pico', { mueble: 'progresion:pico', nombre: 'Pico', usa: 2.5, radio: 0.3, enMano: () => ({ mover() {}, quitar() {} }) }); // lo dibuja el pase del hacha
PRECIOS['progresion:pico'] = 150;
DE_MANO['progresion:pico'] = 'pico';
QUE_HACE['progresion:pico'] = 'Rompe piedras: las rocas de la Tierra, y las que brillan en la luna. Con el pico en la mano y la otra libre, apuntale a una. Lo que sale se vende al lado de un baúl o de un contenedor, y pesa 2 kilos por pedazo. ';
// ---------- picar ----------
let CLIC_P = false,
  SOLO_P = null; // con la E o el dedo sigue solo, hasta que se rompe o uno se mueve
const puedePicar = () => conPico() !== undefined && !casa.paso && !C.ocupado && !document.body.classList.contains('obra') && !MOTOR.menuAbierto?.() && !(casa.AC.roll > 0),
  otraLibreP = () => !manos()[conPico() ? 0 : 1];
addEventListener('pointerdown', e => e.pointerType === 'mouse' && e.button === 0 && document.pointerLockElement && puedePicar() && otraLibreP() && (CLIC_P = true), true);
addEventListener('pointerup', e => e.button === 0 && (CLIC_P = false), true);
addEventListener('blur', () => (CLIC_P = false));
// la roca que se tiene adelante
function rocaAdelante(lejos = 1.5) {
  const x = casa.P.x + casa.WR.x,
    z = casa.P.z + casa.WR.z,
    a = casa.P.yaw;
  let m = null;
  for (const r of rocasEn(x, z, 5.5)) {
    const dx = r.x - x,
      dz = r.z - z,
      d = Math.hypot(dx, dz) - radioR(r);
    if (dx * Math.sin(a) - dz * Math.cos(a) < 0 || Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) > radioR(r) + 0.25 || d > lejos || Math.abs(r.y - (casa.P.g || 0)) > 1.6) continue;
    if (!m || d < m.d) m = { r, d };
  }
  return m;
}
C.blancos.push(r => {
  if (casa.paso || C.ocupado || SOLO_P || CLIC_P || AGUA.nada(casa)) return null;
  const con = conPico() !== undefined,
    a = rocaAdelante();
  // en la Tierra hay piedras por todos lados: sin el pico no dice nada, así no molesta
  if (!a || (a.r.tierra && !con)) return null;
  return {
    t: Math.min(1.5, r.tapa - 0.1),
    margen: 0.2,
    texto: !con ? 'Necesitás el pico' : otraLibreP() ? 'Picar' : 'Necesitás la otra mano libre',
    nombre: a.r.tierra ? 'Roca' : HALLAZGOS[a.r.raro ? 'C' : 'F'][0],
    hacer() {
      if (!con || !otraLibreP() || !puedePicar()) return suena('sordo', 0.5);
      SOLO_P = { id: a.r.id };
    },
  };
});
MOTOR.tecla('KeyE', e => (SOLO_P && !(e && e.repeat) ? ((SOLO_P = null), 'alto') : undefined), 1);
// dónde pega: en la cara que mira al que pica
const golpeEn = (r, j) => {
  const dx = j.P.x + j.WR.x - r.x,
    dz = j.P.z + j.WR.z - r.z,
    d = Math.hypot(dx, dz) || 1;
  // las grandes son más anchas de lo que chocan
  const R = r.tierra ? radioR(r) - 0.12 + Math.max(0, r.e - 1) * 0.2 : radioR(r) * 0.62;
  return [r.x + (dx / d) * R, r.y + (r.tierra ? clamp(0.46 * r.e, 0.25, 0.8) : 0.46 * r.e), r.z + (dz / d) * R];
};
const picar = (j, r) => Object.assign(golpeDe(j), { t: 0, pego: false, dist: 1, a: { suelo: golpeEn(r, j), roca: r } });
MOTOR.cuando(
  'paso',
  () => {
    if (SOLO_P) {
      const a = rocaAdelante(1.9);
      if (!puedePicar() || !otraLibreP() || !a || a.r.id !== SOLO_P.id || Math.hypot(casa.P.vx || 0, casa.P.vz || 0) > 1.4) SOLO_P = null;
    }
    if (conPico() === undefined) return void (CLIC_P = false);
    if (!(CLIC_P || SOLO_P) || !puedePicar() || !otraLibreP() || golpeDe(casa).t < 1) return;
    const a = rocaAdelante(1.9);
    if (!a) return void Object.assign(golpeDe(casa), { t: 0, pego: false, dist: 1.1, a: null });
    picar(casa, a.r);
    enviar(['progresion-pica', a.r.id, num(a.r.x), num(a.r.z)]);
  },
  26.7,
);
const rocaPorId = (id, x, z) => ([id, x, z].every(Number.isFinite) && id >= DE_ROCA ? rocasEn(x, z, 3).find(r => r.id === id) : null);
MOTOR.mensaje('progresion-pica', (m, id) => {
  const j = porId(id),
    r = rocaPorId(m[1], m[2], m[3]);
  if (j && j !== casa && r) picar(j, r);
});
// la punta llegó a la roca
function pegaPico(j, g) {
  const r = g.a.roca,
    [x, y, z] = g.a.suelo,
    v = oigo(x, z, 50),
    n = (GOLPES_R.get(r.id) || 0) + 1;
  if (SIN_TOC.has(r.id)) return;
  GOLPES_R.set(r.id, n);
  ruidoT('pico', 0.8 * v);
  const dx = j.P.x + j.WR.x - r.x,
    dz = j.P.z + j.WR.z - r.z,
    d = Math.hypot(dx, dz) || 1,
    luz = r.raro ? [215, 130, 255] : r.tierra ? [255, 226, 150] : [255, 185, 95];
  MOTOR.chispas({ x, y, z, cuantas: 9, brilla: false, color: [150, 147, 143], color2: [96, 94, 92], vel: 2, dir: [(dx / d) * 0.8, 0.8, (dz / d) * 0.8], abre: 0.7, vida: 1.5, tam: 0.045, peso: 3.6 });
  MOTOR.chispas({ x, y, z, cuantas: 4, color: luz, color2: luz, vel: 2.4, dir: [(dx / d) * 0.8, 0.8, (dz / d) * 0.8], abre: 0.7, vida: 0.7, tam: 0.03, peso: 3.6 });
  if (j === casa && n >= golpesR(r)) (pedir('roca', r.id, num(r.x), num(r.z)), (SOLO_P = null));
}
PEDIDOS.roca = (id, x, z) => {
  // por si quien lleva la cuenta está lejos y no tenía ese pedazo de bosque
  if (id >= DE_TIERRA && MUNDO_P && Number.isFinite(x) && Number.isFinite(z)) {
    BOS.faltan = Math.max(BOS.faltan, 4);
    parcelaB(Math.floor(x / (BOS.C * BOS.T)), Math.floor(z / (BOS.C * BOS.T)));
  }
  const r = rocaPorId(id, x, z);
  if (!r) return;
  romperRoca(r);
  if (visita()) return;
  enviar(['progresion-roca', id, x, z]);
  // la clave no puede empezar con h: esas son las que trae la mañana, y las que quedan lejos se van
  const k = 'm|r' + Math.random().toString(36).slice(2, 12);
  CUENTA.tro[k] = dejaR(r);
  C.cambiar([[k, ['progresion:hallado', Math.max(0, Math.round(r.y / 3)), num(r.x), +AGUA.piso(r.x, r.z).toFixed(3), num(r.z), 1, 0, 0, 0]]]);
  contarCuenta();
  miraT = 0;
};
MOTOR.mensaje('progresion-roca', m => {
  if (!visita() || ![m[1], m[2], m[3]].every(Number.isFinite) || m[1] < DE_ROCA) return;
  const r = rocaPorId(m[1], m[2], m[3]);
  if (r) romperRoca(r);
  // si está lejos y no la tiene, igual la anota
  else (TALADOS.set(m[1], DIA.n), SIN_TOC.add(m[1]));
}, { permiso: () => false });
function romperRoca(r) {
  const v = oigo(r.x, r.z, 60),
    luz = r.raro ? [215, 130, 255] : [255, 185, 95];
  TALADOS.set(r.id, DIA.n);
  SIN_TOC.add(r.id);
  GOLPES_R.delete(r.id);
  COSAS_R.get(r.id)?.quitar();
  COSAS_R.delete(r.id);
  rocasT = 9;
  ruidoT('piedra', 0.9 * v);
  if (r.tierra) {
    for (const p of PARCELAS_B.values()) if (p.todo.some(o => o[9] === r.id)) sacarObras(p);
    return MOTOR.chispas({ x: r.x, y: r.y + 0.35 * r.e, z: r.z, cuantas: Math.round(24 + 14 * r.e), disperso: 0.45 * r.e, brilla: false, color: [142, 139, 131], color2: [98, 97, 90], vel: 1.8 + 0.4 * r.e, dir: [0, 0.9, 0], abre: 1, vida: 1.6, tam: 0.07 + 0.015 * r.e, peso: 5 });
  }
  MOTOR.chispas({ x: r.x, y: r.y + 0.4, z: r.z, cuantas: 34, disperso: 0.4, brilla: false, color: [150, 147, 143], color2: [92, 90, 88], vel: 2.2, dir: [0, 0.9, 0], abre: 1, vida: 2, tam: 0.075, peso: 3.6 });
  MOTOR.chispas({ x: r.x, y: r.y + 0.4, z: r.z, cuantas: 12, disperso: 0.3, color: luz, color2: luz, vel: 2, dir: [0, 1, 0], abre: 1, vida: 1.1, tam: 0.035, peso: 3 });
}
// en las partidas de antes, el pico aparece al lado del fogón
let picoT = 0;
MOTOR.cuando('cuadro', dt => {
  if (!progresion() || visita() || !JUGANDO || CUENTA.piD || (picoT += dt) < 3) return;
  const M = C.muebles(),
    f = M.find(m => m.mueble === 'progresion:fogon') || M.find(m => m.mueble === 'progresion:carpa');
  if (!f) return;
  CUENTA.piD = 1;
  if (!M.some(m => m.mueble === 'progresion:pico') && conPico() === undefined) {
    const [x, , z] = alMundo(f, -1.3, 0, 1.4);
    C.cambiar([[claveNueva(), ['progresion:pico', f.nivel, num(x), +Math.max(AGUA.piso(x, z), f.nivel ? f.y : -9).toFixed(3), num(z), 1, 0, 0, 0]]]);
  }
  contarCuenta();
});
// la foto de cada cosa que se junta, para el baúl de la camioneta
const FOTOS_HL = {};
for (const c in HALLAZGOS) HECHOS['h' + c] = () => ({ l: [[mallaHallado(c)]], mira: [0.35, 0.65, 0.8] });
function fotoHallado(c) {
  if (FOTOS_HL[c] === undefined && HALLAZGOS[c]) {
    FOTOS_HL[c] = null;
    retrato('h' + c).then(r => (FOTOS_HL[c] = r.toDataURL ? r.toDataURL() : r.src || r), () => (FOTOS_HL[c] = undefined));
  }
  return FOTOS_HL[c];
}
window.MINERIA = { rocas: rocasEn, crater: rocasDe, golpes: golpesR, deja: dejaR };
