// JOYSTICK: control de consola. Maneja al jugador 1, o al 2 si la pantalla está dividida.
MOTOR.pieza('joystick', ['andar', 'camara']);

const eje = v => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84);
MOTOR.mando((i, o, dt) => {
  if (i !== (DIV ? 1 : 0)) return;
  const g = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(x => x && x.connected);
  if (!g) return;
  const b = n => !!(g.buttons[n] && g.buttons[n].pressed),
    antes = P.pb || {},
    n = {},
    recien = q => n[q] && !antes[q];
  o.s += eje(g.axes[0] || 0);
  o.f -= eje(g.axes[1] || 0);
  P.yaw += eje(g.axes[2] || 0) * 2.8 * AJ.sen * dt;
  P.pitch = clamp(P.pitch - eje(g.axes[3] || 0) * 1.9 * AJ.sen * (AJ.inv ? -1 : 1) * dt, -1.4, 1.4);
  o.run = o.run || b(7) || b(5) || b(10);
  for (const q of [0, 1, 2, 3, 9, 12]) n[q] = b(q);
  if (recien(0)) P.jq = true;
  if (recien(1)) AC.cro = !AC.cro;
  if (recien(2)) rodar();
  if (recien(3)) AC.emo = AC.emo ? null : GESTOS[0].id;
  if (recien(9) || recien(12)) camara();
  P.pb = n;
});
