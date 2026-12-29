// ==================== 5d. cómo suenan las cosas ====================
// Son grabaciones (mundo/ruidos.js y lands/sonidos/). CONSTRUIR.suena('loza', 1): qué cosa, y qué tan fuerte. Cada vez sale otra toma.
const TAU = Math.PI * 2;
function suena(que, v = 1, cuando = 0) {
  MOTOR.ruido(que, v, { cuando });
}
