// ARRANQUE: va último. Avisa que está todo cargado y prende el reloj.
MOTOR.pieza('arranque', ['graficos', 'camara', 'jugadores']);

// la pantalla de carga se va recién cuando ya se puede mostrar algo: el menú principal, o el mundo con unos cuadros dibujados
let faltanCuadros = 8;
function sacarCarga(ya) {
  const c = document.getElementById('carga');
  if (!c || (!ya && faltanCuadros-- > 0)) return;
  c.removeAttribute('id');
  c.remove();
}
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
  if (faltanCuadros >= 0) sacarCarga();
  MOTOR.avisar('medir', ms, performance.now() - c0);
  requestAnimationFrame(cuadro);
}
const arrancar = () => {
  MOTOR.avisar('listo');
  // con el menú principal puesto, el mundo todavía no se dibuja
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.getElementById('prIni')?.hidden === false && sacarCarga(true)),
  );
  requestAnimationFrame(cuadro);
};
// los mods pesados se leen aparte: si hay que esperarlos, se espera
MOTOR.esperas.length ? Promise.allSettled(MOTOR.esperas).then(arrancar) : arrancar();
