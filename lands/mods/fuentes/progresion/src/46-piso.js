
// ==================== la arena firme ====================
// En lo alto de los médanos, si no había nada construido, el motor bajaba al personaje de a poco y lo subía de golpe, muchas veces por
// segundo: temblaba todo. Acá, si nadie más decidió la altura en este paso, se queda en la arena
{
  const ANTES = new Map();
  MOTOR.cuando('paso', () => JUG.forEach(j => ANTES.set(j, j.P.g || 0)), 19.5);
  MOTOR.cuando(
    'paso',
    dt => {
      for (const j of JUG) {
        const g = ANTES.get(j) || 0,
          P = j.P;
        if (g <= 0 || (j === casa && window.ICARO?.volando) || AGUA.nada(j) || DUERMEN.has(j)) continue;
        // es justo lo que baja el motor cuando nadie dice nada
        if (Math.abs(P.g - (g - g * Math.min(1, dt * 14))) > 1e-9) continue;
        const y = AGUA.natural(P.x + j.WR.x, P.z + j.WR.z);
        if (y > 0.04) P.g = P.y > 0.05 && !j.icaro ? g : y;
      }
    },
    25.5,
  );
}
