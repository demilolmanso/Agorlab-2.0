// MULTIJUGADOR: solo el panel (tecla J). Lo que tiene adentro lo ponen las piezas: nombres, guardarropa, dividida, red, hora.
MOTOR.pieza('multijugador', ['interfaz']);

MOTOR.panel('p2', {
  titulo: 'Multijugador',
  tecla: 'KeyJ',
  boton: 'hj',
  orden: 40,
  icono: [
    '...........',
    '..##...##..',
    '.####.####.',
    '.####.####.',
    '..##...##..',
    '...........',
    '.####.####.',
    '###########',
    '###########',
    '###########',
    '...........',
  ],
  centro: true,
  alAbrir: () => MOTOR.avisar('panelMulti', true),
  alCerrar: () => MOTOR.avisar('panelMulti', false),
});
MOTOR.ayuda(110, 'J multijugador');
