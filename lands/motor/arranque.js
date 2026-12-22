// ARRANQUE: va último. Avisa que está todo cargado y prende el reloj.
MOTOR.pieza('arranque', ['graficos', 'camara', 'jugadores']);

const step = dt => MOTOR.avisar('paso', dt);
let T0 = 0;
function cuadro(ms) {
  if (gl.isContextLost()) return; // se cayó la placa: de esto se ocupa graficos.js
  // tope de cuadros (motor/ahorro.js)
  if (MOTOR.saltear && MOTOR.saltear(ms)) return void requestAnimationFrame(cuadro);
  const t = ms / 1000,
    dt = Math.min(0.15, T0 ? t - T0 : 0.016),
    n = Math.ceil(dt / 0.05), // si el aparato viene lento, varios pasos cortos: nadie se mueve en cámara lenta
    c0 = performance.now();
  T0 = t;
  for (let i = 0; i < n; i++) step(dt / n);
  MOTOR.avisar('cuadro', dt);
  draw(t);
  MOTOR.avisar('medir', ms, performance.now() - c0);
  requestAnimationFrame(cuadro);
}
const arrancar = () => {
  MOTOR.avisar('listo');
  requestAnimationFrame(cuadro);
};
// los mods pesados se leen aparte: si hay que esperarlos, se espera
MOTOR.esperas.length ? Promise.allSettled(MOTOR.esperas).then(arrancar) : arrancar();
