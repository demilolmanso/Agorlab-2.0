// PIEZA DE EJEMPLO: con la tecla B saludás y los demás se enteran. Sirve de molde para hacer una pieza nueva.
// Para probarla: agregar 'ejemplo/pieza-ejemplo' en juego/juego.js, antes de 'motor/arranque'.

// 1. presentarse, y decir qué piezas necesita tener cargadas antes
MOTOR.pieza('ejemplo', ['jugadores', 'interfaz']);

// 2. un ajuste: aparece solo en el panel de Ajustes, se guarda, y se lee como AJ.saludos
MOTOR.ajuste({ id: 'saludos', orden: 100, texto: 'Mostrar saludos', tipo: 'si', original: true });

// 3. una tecla, un botón en la barra y un texto en la ayuda
let descanso = 0;
function saludar() {
  if (descanso > 0) return;
  descanso = 2;
  aviso('¡Saludaste!');
  enviar(['saludo']); // si no hay partida en línea, no hace nada
}
MOTOR.tecla('KeyB', saludar);
MOTOR.boton({ id: 'bSaludo', texto: 'Saludar', orden: 75, tocar: saludar });
MOTOR.ayuda(125, 'B saludar', '');

// 4. una app en el teléfono, con su dibujo de 11x11
let cuantos = 0;
MOTOR.panel('saludos', {
  titulo: 'Saludos',
  orden: 70,
  icono: [
    '...........',
    '...#.#.#...',
    '...#.#.#.#.',
    '...#.#.#.#.',
    '...#######.',
    '.#.#######.',
    '.#########.',
    '..########.',
    '...######..',
    '....####...',
    '...........',
  ],
});
MOTOR.seccion('saludos', 10, '<p></p>', () => {
  PANELES.saludos.el.querySelector('p').textContent = 'Te saludaron ' + cuantos + ' veces.';
});

// 5. algo que pasa en cada cuadro. dt: segundos desde el anterior
MOTOR.cuando('paso', dt => (descanso = Math.max(0, descanso - dt)));

// 6. qué hacer cuando llega el saludo de otro. de: su número
MOTOR.mensaje('saludo', (m, de) => {
  const j = porId(de);
  cuantos++;
  MOTOR.pintar('saludos');
  if (j && AJ.saludos) aviso(quien(j) + ' te saluda');
});
