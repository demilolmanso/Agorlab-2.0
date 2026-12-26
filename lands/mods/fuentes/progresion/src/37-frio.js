
// ==================== la heladera y el freezer gastan luz ====================
// Se enchufan a una batería con el mismo cable que los drones. Sin energía, lo de adentro dura lo mismo que afuera.
// estado: 0 sin enchufar, 1 enchufada y andando, 2 enchufada pero sin energía. Lo escribe quien creó la partida, así todos hacen la misma cuenta
const FRIOS = { heladera: 10, heladerados: 15, 'pesca:freezer': 20 }, // watts. Un panel da unos 1.000 por día: una heladera gasta 240
  gastaLuz = () => progresion() && !!window.ELECTRICAL,
  bateriaDe = m => window.ELECTRICAL?.bateria(m.x, m.z, CABLE_D) || null,
  FRIO_V = new Map(); // clave -> { t, e, b }: para no buscar en cada cuadro
const mirarF = m => {
  let q = FRIO_V.get(m.clave);
  if (!q || performance.now() - q.t > 700 || q.e !== m.estado) FRIO_V.set(m.clave, (q = { t: performance.now(), e: m.estado, b: bateriaDe(m) }));
  return q;
};
window.PESCA.sinFrio = k => {
  if (!gastaLuz()) return false;
  const m = donde(k);
  return !!m && !!FRIOS[m.mueble] && m.estado !== 1;
};
window.PESCA.antes = {
  texto(m) {
    if (!FRIOS[m.mueble] || !gastaLuz() || m.estado === 1) return '';
    if (!m.estado && mirarF(m).b && !agachado()) return 'Enchufar a la batería';
    return !m.estado ? (mirarF(m).b ? 'Abrir' : 'No enfría: falta una batería cerca. Abrir') : mirarF(m).b ? 'No enfría: la batería está vacía. Abrir' : 'No enfría: falta la batería. Abrir';
  },
  hacer(m) {
    if (!FRIOS[m.mueble] || !gastaLuz() || m.estado || agachado()) return false;
    const b = bateriaDe(m);
    if (!b) return false;
    m.cambiar(window.ELECTRICAL.hay(b) > FRIOS[m.mueble] ? 1 : 2);
    chispaEn(b);
    return true;
  },
};
// pasaron h horas: cada una saca lo suyo de su batería. Para volver a andar tiene que haber para una hora, así no titila
function gastarFrio(h) {
  if (!gastaLuz() || visita() || !(h > 0)) return;
  for (const m of C.muebles()) {
    const w = FRIOS[m.mueble];
    if (!w || !m.estado) continue;
    const b = bateriaDe(m),
      anda = !!b && (m.estado === 1 || window.ELECTRICAL.hay(b) >= w * (h + 1)) && window.ELECTRICAL.gastar(w * h, b);
    if (m.estado !== (anda ? 1 : 2)) m.cambiar(anda ? 1 : 2);
  }
}
let frioH = null;
MOTOR.cuando('cuadro', () => {
  if (!gastaLuz() || visita() || !JUGANDO || paso_) return void (frioH = null);
  if (frioH === null || HOUR < frioH || HOUR - frioH > 1) return void (frioH = HOUR);
  if (HOUR - frioH < 0.1) return;
  gastarFrio(HOUR - frioH);
  frioH = HOUR;
});
// ---------- el cable, y una lucecita: celeste si enfría, roja que titila si no ----------
const LUZ_F = { heladera: [0, 1.806, 0.29], heladerados: [0, 1.786, 0.29], 'pesca:freezer': [0.5, 0.74, 0.345] },
  mallaLucecita = no => malla('friolus' + (no ? '-no' : ''), () => MOTOR.malla([[0, 0, 0, 0.12, 0.035, 0.03, 0]], [no ? [255, 30, 18, 1] : [110, 225, 255, 1]]));
for (const id in FRIOS)
  PARTES[id] = m => {
    if (!gastaLuz()) return [null, null, null, null];
    const { b } = mirarF(m),
      no = m.estado !== 1,
      s = Math.sin(m.giro),
      c = Math.cos(m.giro),
      [x, z] = b ? [b.x - m.x, b.z - m.z] : [0, 0],
      en = m.estado && b;
    return [
      null, // el primero lleva sombra
      en ? [mallaCable(m, b)] : null,
      en ? [mallaFicha(), x * c - z * s, b.y - m.y + 0.27, x * s + z * c] : null,
      no && performance.now() % 1100 > 500 ? null : [mallaLucecita(no), ...LUZ_F[id]],
    ];
  };
