// TECLADO Y MOUSE: WASD, Shift, Espacio, C, R, y mirar con el mouse.
MOTOR.pieza('teclado', ['andar', 'camara', 'interfaz']);

MOTOR.mando((i, o) => {
  if (i !== 0) return;
  const solo = !DIV; // con pantalla dividida las flechas son del jugador 2
  o.f += (K.KeyW || (solo && K.ArrowUp) ? 1 : 0) - (K.KeyS || (solo && K.ArrowDown) ? 1 : 0);
  o.s += (K.KeyD || (solo && K.ArrowRight) ? 1 : 0) - (K.KeyA || (solo && K.ArrowLeft) ? 1 : 0);
  o.run = o.run || !!(K.ShiftLeft || (solo && K.ShiftRight));
});
addEventListener('keydown', e => {
  if (e.code === 'Space') JUG[0].P.jq = true;
}); // con la tecla apretada sigue saltando
MOTOR.tecla('KeyC', () => (AC.cro = !AC.cro));
MOTOR.tecla('KeyR', rodar);

// mouse: con un clic se toma el cursor; si el navegador no deja, se mira arrastrando
let arrastre = null;
cv.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return;
  try {
    const r = cv.requestPointerLock();
    if (r && r.catch) r.catch(() => {});
  } catch (_) {}
  arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
addEventListener('mousemove', e => {
  if (document.pointerLockElement === cv) girar(e.movementX, e.movementY, 0.0024);
});
addEventListener('pointermove', e => {
  if (!arrastre || e.pointerId !== arrastre.id || document.pointerLockElement === cv) return;
  girar(e.clientX - arrastre.x, e.clientY - arrastre.y, 0.005);
  arrastre.x = e.clientX;
  arrastre.y = e.clientY;
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, e => {
    if (arrastre && e.pointerId === arrastre.id) arrastre = null;
  });
addEventListener(
  'wheel',
  e => {
    if (e.target === cv) zoom(Math.exp(e.deltaY * 0.0012));
  },
  { passive: true },
);

// al cerrar el celular, la pausa, un mueble o Construir, el mouse vuelve solo al juego: no hay que hacer otro clic
const hayMenu = () =>
  !!(MOTOR.menuAbierto && MOTOR.menuAbierto()) ||
  Object.values(PANELES).some(p => p.abierto) ||
  !!(window.CONSTRUIR && CONSTRUIR.ocupado) ||
  /\b(obra|creando)\b/.test(document.body.className) ||
  ['cotvsalir', 'prIni', 'prPau'].some(id => document.getElementById(id)?.hidden === false);
let habiaMenu = false,
  tomaT = 0; // mientras sea más que cero, se sigue pidiendo
MOTOR.cuando('cuadro', dt => {
  if (MOBILE) return;
  const hay = hayMenu();
  if (habiaMenu && !hay) tomaT = 1.6;
  habiaMenu = hay;
  if (hay || document.pointerLockElement || !document.hasFocus() || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) tomaT = 0;
  if (tomaT <= 0) return;
  const antes = tomaT;
  tomaT -= dt;
  // apenas se cierra, y una vez más por si el navegador todavía no dejaba
  if (antes === 1.6 || (antes > 0.2 && tomaT <= 0.2))
    try {
      cv.requestPointerLock()?.catch?.(() => {});
    } catch (_) {}
});

MOTOR.ayuda(10, 'Clic para mirar');
MOTOR.ayuda(20, 'WASD para caminar');
MOTOR.ayuda(30, 'Shift para correr');
MOTOR.ayuda(40, 'Espacio para saltar');
MOTOR.ayuda(50, 'C agacharse');
MOTOR.ayuda(60, 'R rodar');
MOTOR.ayuda(90, 'Rueda acerca o aleja');
