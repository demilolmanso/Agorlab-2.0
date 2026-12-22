// ARRANQUE: va último. Avisa que está todo cargado y prende el reloj.
MOTOR.pieza('arranque', ['graficos', 'camara', 'jugadores']);

const step = dt => MOTOR.avisar('paso', dt);
let T0 = 0;
function cuadro(ms) {
  const t = ms / 1000,
    dt = Math.min(0.05, T0 ? t - T0 : 0.016),
    c0 = performance.now();
  T0 = t;
  step(dt);
  MOTOR.avisar('cuadro', dt);
  draw(t);
  MOTOR.avisar('medir', ms, performance.now() - c0);
  requestAnimationFrame(cuadro);
}
MOTOR.avisar('listo');
requestAnimationFrame(cuadro);
