// FLUIDEZ: cuida que el juego ande suelto en celulares lentos. En compu no hace nada.
// En liviano agranda o achica el píxel de a poco. En los otros modos, si no llega, pasa solo a liviano una vez.
MOTOR.pieza('fluidez', ['graficos', 'interfaz']);

const FLU = { n: 0, t: 0, ms: 0, piso: 0.85, sube: 0, yo: false };
// si alguien elige los gráficos a mano, se respeta
MOTOR.cuando('ajuste', id => {
  if (id !== 'gra') return;
  FLU.n = FLU.t = 0;
  if (!FLU.yo) poner('eligio-graficos', '1');
});
MOTOR.cuando('medir', ms => {
  const d = ms - FLU.ms;
  FLU.ms = ms;
  // los cuadros larguísimos son por cambiar de pestaña o por cargar algo: no cuentan
  if (!MOBILE || d <= 0 || d > 400) return;
  FLU.t += d;
  if (++FLU.n < 40 || FLU.t < 1800) return;
  const m = FLU.t / FLU.n;
  FLU.n = FLU.t = 0;
  if (!liviano()) {
    if (m < 42 || ms < 6000 || leer('eligio-graficos')) return;
    FLU.yo = true;
    MOTOR.cambiar('gra', 0);
    FLU.yo = false;
    aviso('Puse los gráficos en Liviano para que ande más fluido');
    return;
  }
  // menos de 28 cuadros por segundo: píxel más grande, y no volver a ese tamaño. Más de 45: píxel más chico
  let a = AFINE;
  if (m > 36) {
    FLU.piso = Math.max(FLU.piso, a * 1.06);
    a = Math.min(1.5, a * (m > 55 ? 1.25 : 1.12));
    FLU.sube = 0;
  } else if (m < 22 && ++FLU.sube > 1) {
    a = Math.max(FLU.piso, a / 1.08);
    FLU.sube = 0;
  }
  if (Math.abs(a - AFINE) < 0.02) return;
  AFINE = a;
  FLU.pide = true;
});
// se cambia justo antes de dibujar: si no, la pantalla queda negra un instante
MOTOR.cuando('cuadro', () => {
  if (!FLU.pide) return;
  FLU.pide = false;
  fit();
});
